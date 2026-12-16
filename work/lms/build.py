from base64 import b64decode, b64encode
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from io import BytesIO
from json import dumps, loads
from pathlib import Path
from re import sub
import sys

from PIL import Image

from drive_materials import visible_materials
sys.path.insert(0, str(Path(__file__).parent / 'answers'))
from groups import full


root = Path(__file__).resolve().parents[2]
source = root / 'work' / 'lms'
extracted = root / 'work' / 'extracted'
workspace_book = extracted / 'book'
inputs = root / 'work' / 'sources'
content = '\n'.join((source / file).read_text(encoding='utf-8') for file in ('steps.js', 'content.js'))
cache = source / 'offline' / 'encoded'
cache.mkdir(parents=True, exist_ok=True)
image_jobs = {}


def register(key, path, gray=False, side=None, trim_top=0):
    if key in image_jobs:
        raise ValueError(f'Duplicate source page {key}')
    if not path.is_file():
        raise FileNotFoundError(path)
    image_jobs[key] = (path, gray, side, trim_top)


def encode(job):
    key, (path, gray, side, trim_top) = job
    stat = path.stat()
    identity = f'3|{path}|{stat.st_size}|{stat.st_mtime_ns}|{gray}|{side}|{trim_top}'
    existing = cache / f'{sha256(identity.encode()).hexdigest()}.webp'
    if existing.exists():
        payload = existing.read_bytes()
        with Image.open(existing) as image:
            dimensions = image.size
    else:
        with Image.open(path) as image:
            if side is not None:
                middle = image.width // 2
                left, right = (0, middle) if side == 0 else (middle, image.width)
                image = image.crop((left, int(image.height * trim_top), right, image.height))
            image = image.convert('L' if gray else 'RGB')
            image.thumbnail((1320, 1450), Image.Resampling.LANCZOS)
            dimensions = image.size
            buffer = BytesIO()
            image.save(buffer, 'WEBP', quality=80 if gray else 85, method=3)
            payload = buffer.getvalue()
        existing.write_bytes(payload)
    return key, ('data:image/webp;base64,' + b64encode(payload).decode('ascii'), dimensions)


def script_data(value):
    return dumps(value, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')


for page in range(17, 132):
    part = 1 if page < 100 else 2
    spread = page // 2 + 1 if part == 1 else (page - 100) // 2 + 1
    # Bài 100 shares this page with Bài 101. Show the latter in the exercise view.
    register(f'b{part}-{page}', workspace_book / f'book{part}-{spread:02}.jpg',
             gray=True, side=page % 2, trim_top=.217 if page == 108 else 0)

for number in range(3, 13):
    register(f'd-{number}', source / 'offline' / 'cac-dang-bai-tap' / f'page-{number:02}.png')

drive_catalog = loads((source / 'drive.json').read_text(encoding='utf-8'))
answers = loads((source / 'answers' / 'answers.json').read_text(encoding='utf-8'))
tables = loads((source / 'answers' / 'tables.json').read_text(encoding='utf-8'))
# Chữ lẫn vào phương án: đầu trang in, ghi chú chép, tiêu đề phần sau, lời giải của tài liệu gốc, số trang.
JUNK = [r'\s*\d*\s*\d\d/\d\d/24, .*$', r'\s*\((?:PHẦN|Trang này|Chụp|Ảnh|THÊM|câu này đáp án|Bảng tính).*?(?:\)|$)',
        r'(?<=\w)[ .]*(?:ĐỀ KIỂM TRA|Đề Kiểm Tra|KIỂM TRA|LẦN KIỂM|CHƯƠNG \d|Chương 1 \+|Nguyễn Thị Hoài Thu|Câu \d+:$).*$',
        r'(?<=\w) (?:Bán tại mức giá|Áp dụng công thức|Khối lượng Cp x|Trong chương 4|Tính giá trị cổ tức|Tính lãi suất hoàn|Công ty phát hành thêm cổ phiếu và|Loại hình doanh nghiệp được phép phát hành chứng khoán:|Chỉ số giá cổ phiếu là|Môi giới CK|Luật Doanh nghiệp 2014|Khoản 7 điều 4|Rủi ro lãi suất là|Công ty đánh giá hệ số|- Trái phiếu chuyển đổi được|Khi giá cổ phiếu tăng mạnh|- Ước định giá|\+ Lợi nhuận sau|Xác định xác lệ|Giải thích:|So sánh Puđ).*$',
        r'(?<=đồng thời\))\s.*$', r'\s*:?\s*4 điểm$', r'(?<=[?:.])\s+\d{1,3}$',
        r'(?<=[^\W\d]{2}) (?<!và )(?<!là )(?<!câu )(?<!lần )(?<!số )(?<!năm )(?<!án )(?<!ngày )(?<!tháng )(?<!loại )(?<!Điều )(?<!khoảng )(?<!trên )(?<!dưới )(?<!từ )(?<!đến )(?<!bằng )\d{1,3}$', r'(?<=%)\s+\d{1,3}$', r'(?<=phương án trên)\s+\d+$']
NO_DATA = {27, 28, 341}  # bản gốc mất bảng lệnh, không tự giải được


def tidy(text):
    """Bỏ chữ lẫn từ trình duyệt và số trang khi hiển thị."""
    for junk in JUNK:
        text = sub(junk, '', text)
    return text.strip() or text


packs, by_chapter = [], {}
for pack in visible_materials(source, drive_catalog)[1]:
    choices = []
    for q in pack['choices']:
        info = answers[full(q)]
        if info['group'] in NO_DATA:
            info = {**info, 'ok': False, 'why': 'Bản gốc mất bảng lệnh của câu này nên không đủ dữ kiện để tự giải. ' + info['why']}
        shown = {'number': q['number'], 'question': tables.get(full(q)) or tidy(q['question']), 'options': [[k, tidy(v)] for k, v in q['options']],
                 **{k: info[k] for k in ('answer', 'why', 'ok', 'ch') if k in info}, **({'marked': q['marked']} if 'marked' in q else {})}
        choices.append(shown)
        if info['ok']:
            size = len(q['question']) + sum(len(v) for _, v in q['options'])
            best = by_chapter.setdefault(info['ch'], {}).get(info['group'])
            if not best or size < best[0]:
                by_chapter[info['ch']][info['group']] = (size, {**shown, 'number': str(info['group'])})
    packs.append({'id': pack['id'], 'title': pack['title'], 'choices': choices})
# Mỗi câu chấm được xuất hiện đúng một lần, xếp theo chương. Số câu = số nhóm nên không đổi giữa các lần build.
def same(q):
    flat = lambda text: sub(r'\W', '', text).lower()
    right = dict(q['options'])[q['answer']]
    return flat(q['question'].split('(Dữ kiện')[0]), tuple(sorted(flat(v) for _, v in q['options'])), flat(right)


unique_packs, seen = [], {}
for ch in sorted(by_chapter):
    kept = []
    for g in sorted(by_chapter[ch]):
        q = by_chapter[ch][g][1]
        question, options, right = same(q)
        assert seen.setdefault((question, options), right) == right, q
        if (question, options, right) not in seen:
            seen[question, options, right] = True
            kept.append({k: v for k, v in q.items() if k != 'marked'})
    unique_packs.append({'id': f'on-{ch}', 'chapter': ch, 'choices': kept})

# Câu bổ sung đã đối chiếu tay. Nối ở cuối chương để giữ nguyên ID và vị trí của câu cũ.
chapter_choices = {pack['chapter']: pack['choices'] for pack in unique_packs}
added_ids = set()
for item in loads((source / 'answers' / 'additions.json').read_text(encoding='utf-8')):
    chapter = item['ch']
    number = item['number']
    options = item['options']
    if (chapter not in chapter_choices or number in added_ids or
            any(q['number'] == number for q in chapter_choices[chapter]) or
            len(options) != 4 or len(set(options)) != 4 or not all(v.strip() for v in options) or
            item['answer'] not in tuple('ABCD') or not all(item[k].strip() for k in ('question', 'why', 'source'))):
        raise ValueError(f'Invalid added quiz question: {number}')
    question = {**item, 'ok': True, 'options': list(zip('ABCD', options))}
    question_text, option_texts, right = same(question)
    key = (question_text, option_texts)
    if key in seen:
        raise ValueError(f'Duplicate added quiz question: {number}')
    seen[key] = right
    chapter_choices[chapter].append(question)
    added_ids.add(number)

theory = {str(n): (source / 'theory' / f'{n}.md').read_text(encoding='utf-8') for n in range(1, 8)}
book_text = loads((source / 'ocr' / 'split.json').read_text(encoding='utf-8'))

with ThreadPoolExecutor(max_workers=6) as pool:
    encoded = dict(pool.map(encode, image_jobs.items()))
    page_images = {key: image for key, (image, _) in encoded.items()}
    page_sizes = {key: size for key, (_, size) in encoded.items()}

# Phông nhúng thẳng vào trang để bản ngắt mạng vẫn đúng chữ.
fonts = sub(r'url\((.+?)\)', lambda m: f"url(data:font/woff2;base64,{b64encode((source / 'fonts' / m[1]).read_bytes()).decode()})",
            (source / 'fonts' / 'fonts.css').read_text(encoding='utf-8'))
html = (source / 'shell.html').read_text(encoding='utf-8')
replacements = {
    '/* INLINE_CONTENT */': content,
    '/* INLINE_SOLVED */': '\n'.join((source / file).read_text(encoding='utf-8')
                                   for file in ('solved.js','drive_quiz.js','extra.js','solutions.js')),
    '/* INLINE_CATALOG */': (f'const importedDrivePacks = {script_data(packs)};\nconst uniquePacks = {script_data(unique_packs)};\n'
                            + (source / 'catalog.js').read_text(encoding='utf-8')),
    '/* INLINE_LIBRARY */': (
        f'const theoryText = {script_data(theory)};\n'
        f'const bookText = {script_data(book_text)};'
    ),
    '/* INLINE_THEORY */': '\n'.join((source / file).read_text(encoding='utf-8')
                                  for file in ('theory.js','lessons.js','questions.js','formulas.js','keywords.js')),
    '/* INLINE_SOURCES */': lambda images: (
        f'const sourcePages = {script_data(images)};\n'
        f'const sourceSizes = {script_data(page_sizes)};'
    ),
    '/* INLINE_APP */': '\n'.join((source / file).read_text(encoding='utf-8') for file in ('config.js','study.js','account.js','home.js','app.js')),
    '/* INLINE_STYLES */': fonts + (source / 'styles.css').read_text(encoding='utf-8'),
}


def page(images):
    result = html
    for placeholder, data in replacements.items():
        if html.count(placeholder) != 1:
            raise ValueError(f'Expected one placeholder for {placeholder}')
        result = result.replace(placeholder, data(images) if callable(data) else data)
    return result


output = root / 'outputs' / 'LMS-Thi-truong-tai-chinh.html'
output.parent.mkdir(exist_ok=True)
output.write_text(page(page_images), encoding='utf-8')
print(f'Built {output.name} with {len(page_images)} source pages ({output.stat().st_size:,} bytes)')

# Bản đưa lên Vercel: ảnh tách thành tệp riêng, chỉ tải khi mở "Đối chiếu bản in".
web = root / 'outputs' / 'web'
(web / 'anh').mkdir(parents=True, exist_ok=True)
links = {}
for key, uri in page_images.items():
    payload = b64decode(uri.split(',', 1)[1])
    links[key] = f'anh/{key}-{sha256(payload).hexdigest()[:8]}.webp'
    (web / links[key]).write_bytes(payload)
for stale in set((web / 'anh').iterdir()) - {web / link for link in links.values()}:
    stale.unlink()
(web / 'index.html').write_text(page(links), encoding='utf-8')
(web / 'vercel.json').write_text((source / 'vercel.json').read_text(encoding='utf-8'), encoding='utf-8')
print(f'Built web ({(web / "index.html").stat().st_size:,} bytes + {len(links)} images)')
