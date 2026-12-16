from pathlib import Path
from re import MULTILINE, S, split, sub
from shutil import which
from subprocess import run
from zipfile import ZipFile
from xml.etree import ElementTree

from pypdf import PdfReader
from pptx import Presentation
from pptx.enum.shapes import MSO_SHAPE_TYPE


def pdf_pages(path, folder):
    """Keep the page layout as an image and the selectable PDF text."""
    folder.mkdir(parents=True, exist_ok=True)
    reader = PdfReader(path)
    if len(list(folder.glob('page-*.png'))) != len(reader.pages):
        converter = which('pdftoppm')
        if not converter:
            raise RuntimeError('pdftoppm is required to render the offline PDFs.')
        run([converter, '-scale-to', '1450', '-png', str(path), str(folder / 'page')], check=True)
    files = sorted(folder.glob('page-*.png'))
    if len(files) != len(reader.pages):
        raise ValueError(f'PDF page count differs from the render: {path.name}')
    return [(file, page.extract_text(extraction_mode='layout').strip()) for file, page in zip(files, reader.pages)]


def word_blocks(path):
    namespace = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
    with ZipFile(path) as archive:
        root = ElementTree.fromstring(archive.read('word/document.xml'))
        body = root.find('w:body', namespace)
        blocks = []
        for element in body:
            if element.tag.endswith('}p'):
                line = ''.join(node.text or '' for node in element.findall('.//w:t', namespace))
                if line.strip():
                    blocks.append({'text': line.strip()})
            elif element.tag.endswith('}tbl'):
                rows = []
                for row in element.findall('w:tr', namespace):
                    cells = (' '.join(t.text or '' for t in cell.findall('.//w:t', namespace))
                             for cell in row.findall('w:tc', namespace))
                    rows.append(list(cells))
                blocks.append({'rows': rows})
        return blocks


def chapter_slides(source, extracted, register):
    slides = {}
    for chapter, count in enumerate((35, 34, 22, 34, 64, 33, 68), 1):
        data = (extracted / f'chuong-{chapter}.txt').read_text(encoding='utf-8')
        items = split(r'^=== Slide (\d+) ===[^\S\n]*\n', data, flags=MULTILINE)
        words = {int(items[i]): items[i + 1].strip() for i in range(1, len(items), 2)}
        slides[str(chapter)] = []
        deck_key = f'ch{chapter}'
        slide_root = source / 'offline' / 'slides'
        fixed = slide_root / 'ch7-unicode'
        if chapter == 7 and len(list(fixed.glob('slide-*.png'))) == count:
            deck_key = fixed.name
            rendered_source = Presentation(source / 'offline' / 'chuong-7-unicode.pptx')
            words = {n: '\n'.join(shape_text(slide.shapes))
                     for n, slide in enumerate(rendered_source.slides, 1)}
        for n in range(1, count + 1):
            filename = slide_root / deck_key / f'slide-{n:03}.png'
            key = f'chapter-{chapter}-{n}'
            register(key, filename, gray=False)
            raw = words.get(n, '')
            heading = next((line.strip() for line in raw.splitlines()
                            if len(line.strip()) >= 8 and not line[:1].isdigit()), '')
            heading = sub(r'\s+', ' ', heading)
            if len(heading) > 85:
                heading = heading[:82].rstrip() + '…'
            slides[str(chapter)].append({'key': key, 'number': n, 'title': heading, 'text': raw})
    return slides


def shape_text(shapes):
    for shape in shapes:
        if shape.shape_type == MSO_SHAPE_TYPE.GROUP:
            yield from shape_text(shape.shapes)
        elif shape.has_table:
            for row in shape.table.rows:
                yield ' | '.join(cell.text.strip() for cell in row.cells)
        elif shape.has_text_frame and shape.text.strip():
            yield shape.text.strip().replace('\v', '\n')


def supporting_documents(source, inputs, catalog, register):
    documents = []
    worksheets = {}
    for identifier, local_id, title, description in (
        ('1MmqVeoq45bWqf2UMTd1Jc_PbsU2nMdXl', 'cac-dang-bai-tap', 'Các dạng bài tập TTTC',
         'Bản đầy đủ gồm phần công thức, các ví dụ mẫu, 5 đề tự luận và trang hướng dẫn.'),
        ('17ZklXSHsaFlRNj2gmwtzKWdSyXzi5shP', 'vo-ghi', 'Vở ghi Thị trường tài chính',
         'Vở ghi 46 trang về thị trường tài chính, cách giao dịch và bài tập.'),
    ):
        keys = []
        for number, (file, text) in enumerate(pdf_pages(inputs / f'{identifier}.pdf', source / 'offline' / local_id), 1):
            key = f'd-{number}' if local_id == 'cac-dang-bai-tap' else f'notes-{number}'
            register(key, file)
            keys.append({'key': key, 'number': number, 'text': text})
        documents.append({'id': local_id, 'title': title, 'description': description, 'kind': 'PDF', 'pages': keys})
        if local_id == 'cac-dang-bai-tap':
            reader = PdfReader(inputs / f'{identifier}.pdf')
            def study_text(page):
                body = page.extract_text()
                body = sub(r'^.*NGUYỄN NAM LONG.*$', '', body, flags=MULTILINE)
                body = sub(r'^\s*\d+\s*$', '', body, flags=MULTILINE)
                return body.replace('kz','kỳ').strip()
            combined = '\n'.join(study_text(reader.pages[i]) for i in range(2,7))
            examples = split(r'^VD\s*(\d+)\.\s*', combined, flags=MULTILINE)
            for index in range(1,len(examples),2):
                n = examples[index]
                text = sub(r'^\s*(?:BT tự luyện ở nhà|BT kết hợp dạng|Dạng \d).*', '', examples[index+1], flags=MULTILINE|S)
                worksheets[f'vd{n}'] = text.strip()
            for n in range(1,6):
                worksheets[f'de{n:02}'] = study_text(reader.pages[n+6])
            if len(worksheets) != 16 or any(len(text)<50 for text in worksheets.values()):
                raise ValueError('Could not extract all 16 supplementary exercise prompts.')

    docx = inputs / '1rbi0whiyFwqwfPV1alk9Gk_T-K9tg0hk.docx'
    documents.append({'id': 'de-cuong', 'title': 'Đề cương ôn Thị trường tài chính',
                      'description': 'Câu hỏi và nội dung ôn tập theo đề cương.',
                      'kind': 'Văn bản', 'blocks': word_blocks(docx)})

    deck_catalog = {entry['url'].split('/d/')[1].split('/')[0]: entry['name']
                    for entry in catalog if entry['group'] == 'Slide bài giảng'}
    for index, (file_id, title) in enumerate(deck_catalog.items(), 1):
        folder = source / 'offline' / 'slides' / file_id
        files = sorted(folder.glob('slide-*.png'))
        if not files:
            continue
        pages = []
        for file in files:
            number = int(file.stem.split('-')[-1])
            key = f'legacy-{index}-{number}'
            register(key, file, gray=False)
            pages.append({'key': key, 'number': number})
        documents.append({'id': f'slide-tham-khao-{index}', 'title': Path(title).stem.replace('-', ' '),
                          'description': 'Slide tham khảo. Quy tắc KRX của lớp nằm ở Chương 6 trong Lý thuyết.',
                          'kind': 'Slide tham khảo', 'pages': pages})
    return documents, worksheets
