from json import loads
from re import I, M, compile, fullmatch, split, sub


EXAM_HEADING = compile(r'^ĐỀ\s+(?:(?:KIỂM TRA|THI)(?:\s+SỐ)?\s+)?(\d{1,2})\s*:?\s*$', I)
QUESTION_HEADING = compile(r'^\s*(?:Câu\s*)?(\d{1,3})\s*[.:)]\s+([^\n]+)', I | M)
# Dòng “# A”: phương án được tô sẵn trong ảnh gốc. Không phải đáp án đã kiểm chứng.
MARKED = compile(r'^#\s*([ABCD])\s*$', M)
# Dòng “> …”: ghi chú viết thêm trên ảnh gốc, vẫn hiện khi đọc nhưng không thuộc phương án nào.
NOTE = compile(r'^>[ \t]*', M)
OPTION_MARKER = compile(r'(?<!\S)([ABCD])[.)]\s+', I)


def question_choices(pages):
    text = '\n'.join(page['text'] for page in pages)
    blocks = list(QUESTION_HEADING.finditer(text))
    choices = []
    numbers = {}
    for index, start in enumerate(blocks):
        end = blocks[index + 1].start() if index + 1 < len(blocks) else len(text)
        body = text[start.start(2):end]
        marked = MARKED.findall(body)
        body = compile(r'^>.*$', M).sub('', MARKED.sub('', body))
        options = list(OPTION_MARKER.finditer(body))
        order = [match.group(1).upper() for match in options]
        if sorted(order) != list('ABCD'):
            continue
        lines = [' '.join(line.split()) for line in body[:options[0].start()].splitlines() if line.strip()]
        # Bảng “a | b | c” cần giữ dòng để hiện lại thành bảng.
        prompt = ('\n' if any(' | ' in line for line in lines) else ' ').join(lines)
        values = {}
        for oi, token in enumerate(options):
            stop = options[oi+1].start() if oi+1 < len(options) else len(body)
            value = ' '.join(body[token.end():stop].split())
            values[token.group(1).upper()] = value
        if len(prompt) < 8 or any(not value or len(value)>410 for value in values.values()):
            continue
        # Số câu lặp lại (đề đánh số theo chương) nhận hậu tố để nháp của câu đầu không đổi.
        repeat = numbers[start.group(1)] = numbers.get(start.group(1), 0) + 1
        choices.append({'number':start.group(1) + (f'-{repeat}' if repeat > 1 else ''),'question':prompt,
                        'options':[[letter,values[letter]] for letter in 'ABCD'],
                        **({'marked':marked[0]} if marked else {})})
    return choices


def split_exams(chapters, can_split):
    sections = [(None,[])]
    numbers = set()
    for page in chapters:
        for line in page['text'].splitlines():
            heading = EXAM_HEADING.fullmatch(line)
            if can_split and heading and heading.group(1) not in numbers:
                numbers.add(heading.group(1))
                sections.append((heading.group(1),[]))
            section = sections[-1][1]
            if not section or section[-1]['number']!=page['number']:
                section.append({'number':page['number'],'lines':[]})
            section[-1]['lines'].append(line)
    if len(sections)<3:
        return [(None,chapters)]
    if sections[0][1]:
        # Keep the preface in the first worksheet.
        sections[1][1][0:0] = sections[0][1]
    return [(number,[{'number':page['number'],'text':'\n'.join(page['lines'])} for page in pages])
            for number,pages in sections[1:]]


def checked_pages(source):
    """Bản chữ đã đối chiếu với ảnh trang: {id tệp: {số trang: nội dung}}; trang trắng đã kiểm tra là None."""
    result = {}
    for file in sorted((source / 'ocr' / 'manual').glob('*.txt')):
        parts = split(r'(?m)^=== (\d+)( trắng)?[ \t]*$', file.read_text(encoding='utf-8'))
        pages = result[file.stem] = {}
        for number, blank, text in zip(parts[1::3], parts[2::3], parts[3::3]):
            if int(number) in pages:
                raise ValueError(f'{file.name}: trang {number} bị ghi hai lần')
            if not blank and not text.strip():
                raise ValueError(f'{file.name}: trang {number} không có chữ và chưa được đánh dấu là trắng')
            pages[int(number)] = None if blank else text.strip()
    return result


def visible_materials(source, catalog):
    topics = {entry['url'].split('/d/')[1].split('/')[0]: entry['group']
              for entry in catalog if '/d/' in entry['url']}
    collected = {}
    for batch in sorted(source.glob('drive-read-*.json')):
        for record in loads(batch.read_text(encoding='utf-8')):
            old = collected.get(record['id'], {})
            pages = {page['index']: page for page in old.get('pages', [])}
            for page in record.get('pages', []):
                if len(' '.join(page['lines'])) >= len(' '.join(pages.get(page['index'], {}).get('lines', []))):
                    pages[page['index']] = page
            collected[record['id']] = {**old, **record, 'pages': list(pages.values())}

    checked = checked_pages(source)
    documents, packs, coverage = [], [], []
    listing = source / 'drive-pending.json'
    if not listing.exists():
        return documents, packs, coverage
    duplicates = {}
    for entry in loads(listing.read_text(encoding='utf-8')):
        record = collected.get(entry['id'], {})
        chapters = []
        for page in sorted(record.get('pages', []), key=lambda p: p['index']):
            lines = []
            for line in page['lines']:
                line = line.replace('\u00ad','').strip()
                if not line or fullmatch(r'\d+\s*/\s*\d+(?:\s*điểm)?|[0-9.,]+\s*điểm', line, flags=I):
                    continue
                if '@' in line or line.lower().startswith(('downloaded by','lomoarcpsd')):
                    continue
                lines.append(line)
            if len(' '.join(lines)) > 60:
                chapters.append({'number':page['index'],'text':'\n'.join(lines)})

        # Giữ nguyên trang đã có bản chữ tốt, chỉ thêm trang còn thiếu.
        extra = checked.get(entry['id'], {})
        present = {page['number'] for page in chapters}
        chapters += [{'number':number,'text':text} for number, text in extra.items()
                     if text is not None and number not in present]
        chapters.sort(key=lambda page: page['number'])
        blank = sorted(number for number, text in extra.items() if text is None and number not in present)

        expected = record.get('total')
        missing = sorted(set(range(1, (expected or 0) + 1)) - {page['number'] for page in chapters} - set(blank))
        count = len(chapters) + len(blank) if chapters else 0
        unsure = sum(page['text'].count('[?') for page in chapters)
        status = 'full' if count and count == expected else ('partial' if count else 'unavailable')
        title = sub(r'(?i)\.(?:pdf|docx)$','',entry['title'].strip('* ').strip())
        source_kind = topics.get(entry['id'], 'Tài liệu')
        review = {'title':title,'folder':entry['folder'],'count':count,'total':expected,'status':status,
                  'missing':missing,'blank':blank,'unsure':unsure}
        coverage.append(review)
        if not count:
            continue

        # Ký hiệu '# A' và '> …' chỉ có nghĩa trong bản chép tay; bản chữ cũ giữ nguyên.
        def shown(page, old=present):
            return page if page['number'] in old else {**page,'text':NOTE.sub('Ghi chú: ', MARKED.sub('', page['text']))}

        item_id = 'drive-' + entry['id']
        identity = tuple(page['text'] for page in chapters)
        if identity in duplicates:
            review['duplicateOf'] = duplicates[identity]
            continue
        duplicates[identity] = title
        description = (f'Bản chữ đọc được của {count}/{expected} trang.'
                       if status=='partial' and expected else f'Bản chữ của {count} trang.')
        if unsure:
            description += f' Có {unsure} chỗ ghi [?] vì ảnh gốc chưa đọc chắc.'
        is_practice = source_kind in ('Đề luyện và trắc nghiệm','Bài tập và lời giải')
        is_practice |= bool(extra) and len(question_choices(chapters)) >= 5
        if is_practice:
            sections = split_exams(chapters, 'bộ 9 đề' in title.lower() or title.lower()=='tnm mới')
            for number, section in sections:
                packs.append({'id':item_id+('-'+number if number else ''),
                              'title':title+(f' · Đề {number}' if number else ''),'group':'drive-de','pages':[],
                              'source':description,'choices':question_choices(section),
                              'drivePages':[shown(page) for page in section]})
        else:
            documents.append({'id':item_id,'title':title,'kind':'Ghi chép Drive',
                              'description':description,
                              'textPages':[shown(page) for page in chapters]})
    return documents, packs, coverage
