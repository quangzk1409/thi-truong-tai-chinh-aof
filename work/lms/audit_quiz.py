"""Compare independently recognized choice questions against both LMS quiz indexes."""

from collections import Counter, defaultdict
from difflib import SequenceMatcher
from bisect import bisect_right
from json import JSONDecoder, dumps, loads
from pathlib import Path
from re import I, M, compile, findall, search, sub
from subprocess import run
from unicodedata import normalize

from drive_materials import visible_materials


source = Path(__file__).resolve().parent
workspace = source.parents[1]
catalog = loads((source / 'drive.json').read_text(encoding='utf-8'))
documents, papers, coverage = visible_materials(source, catalog)
web = workspace / 'outputs' / 'web' / 'index.html'
html = web.read_text(encoding='utf-8')


def normalized(value):
    value = normalize('NFKD', value.lower()).replace('đ', 'd')
    value = value.encode('ascii', 'ignore').decode()
    substitutions = {
        'tttc': 'thi truong tai chinh', 'ttck': 'thi truong chung khoan', 'tttt': 'thi truong tien te',
        'nhtw': 'ngan hang trung uong', 'nhtm': 'ngan hang thuong mai', 'ck': 'chung khoan',
        'cp': 'co phieu', 'tp': 'trai phieu', 'dn': 'doanh nghiep', 'ndt': 'nha dau tu',
        'ko': 'khong', 'ctcp': 'cong ty co phan', '1': '1',
    }
    value = sub(r'[^a-z0-9%]+', ' ', value)
    return ' '.join(substitutions.get(word, word) for word in value.split())


def fingerprint(value):
    phrase = normalized(value)
    return tuple(findall(r'\d+', phrase)), tuple(sorted(findall(r'\b(?:khong|ngoai|tru|chua|sai|tang|giam|nhat)\b', phrase)))


def question_key(question):
    return normalized(question['question']), tuple(sorted(normalized(value) for _, value in question['options']))


def get_chip(name):
    declaration = search(r'const\s+'+name+r'\s*=\s*', html)
    return JSONDecoder().raw_decode(html, declaration.end())[0]


by_chapter = get_chip('uniquePacks')
by_exam = get_chip('importedDrivePacks')
# The standalone TTTC/01 exercise is emitted as JavaScript rather than as a pack.
default_exam = run(['node', '-e', '''
const fs=require("node:fs"), vm=require("node:vm");
const html=fs.readFileSync(process.argv[1],"utf8");
const snippet=html.match(/const check01 = \\[[\\s\\S]+?\\n\\];/)[0];
const data=vm.runInNewContext(snippet+"\\ncheck01");
console.log(JSON.stringify(data.map(([question,options],i)=>({number:String(i<15?i+1:i+2),question,options:options.map((v,j)=>["ABCD"[j],v])}))));
'''.replace('\\\\', '\\'), str(web)], capture_output=True, check=True, encoding='utf-8')
extra_exam = loads(default_exam.stdout)
known = []
seen = set()
for pack in [*by_chapter,*by_exam,{'id':'tttc01','choices':extra_exam}]:
    for question in pack['choices']:
        identity = question_key(question)
        if identity not in seen:
            known.append({'question':question['question'],'options':question['options'],'pack':pack['id'],
                          'number':question['number'],'key':identity})
            seen.add(identity)

words_index = defaultdict(list)
for j, row in enumerate(known):
    for token in set(row['key'][0].split()):
        if len(token)>=3:
            words_index[token].append(j)

HEADING = compile(r'(?im)(?:^|(?<=[.!?]) )(?:(?:câu|c©u)[ \t]*(\d{1,3})[ \t]*(?:[.:)]\s*|[ \t]+)|(\d{1,3})[.)][ \t]*)')
OPTION = compile(r'(?im)(?<!\S)([abcd])[.)：:][ \t]*|^[ \t]*([ABCD])[ \t]+(?=\S)')
BULLET = compile(r'(?m)^[ \t]*[•●▪○◦‣]\s*')
STOP = compile(r'(?im)(?:^|\s)(?:câu trả lời đúng|đáp án(?: đúng)?[ :]|giải thích[ :]|lời giải[ :]|chọn đáp án[ :]|lý do[ :])')
FOOTER = compile(r'(?im)^(?:#\s*[ABCD]|>.*|\d{1,3}|Downloaded by.*|lOMoARcPSD.*|Chương \d+[^?.]{0,35})\s*$')


def clean(text):
    return ' '.join(FOOTER.sub('', text).split())


def read_pages(pages):
    offsets, strings, position = [], [], 0
    for page in pages:
        offsets.append(position)
        strings.append(page['text'])
        position += len(page['text'])+1
    text = '\n'.join(strings)
    headings = list(HEADING.finditer(text))
    for index, heading in enumerate(headings):
        end = headings[index+1].start() if index+1<len(headings) else len(text)
        body = text[heading.end():end]
        markers = list(OPTION.finditer(body))
        order = [(mark.group(1) or mark.group(2)).upper() for mark in markers]
        if sorted(order[:4])!=list('ABCD'):
            markers = list(BULLET.finditer(body))
            if len(markers)!=4:
                continue
            order = list('ABCD')
        prompt = clean(body[:markers[0].start()])
        if not 16<=len(prompt)<=750 or len(prompt.split())<5:
            continue
        options = []
        for i, mark in enumerate(markers[:4]):
            nxt = markers[i+1].start() if i+1<len(markers) else len(body)
            chunk = body[mark.end():nxt]
            explanation = STOP.search(chunk)
            if explanation:
                chunk = chunk[:explanation.start()]
            val = clean(chunk)
            if not val or len(val)>320:
                break
            options.append((order[i],val))
        if len(options)!=4 or len({normalized(val) for _,val in options})<3:
            continue
        i = bisect_right(offsets,heading.start())-1
        yield {'question':prompt,'options':sorted(options),'page':pages[i]['number'],
               'number':heading.group(1) or heading.group(2),'end_page':pages[bisect_right(offsets,end-1)-1]['number']}


def ratio(a,b):
    return SequenceMatcher(None,a,b,autojunk=False).ratio() if a!=b else 1.0


def match(question):
    identity = question_key(question)
    if identity in seen:
        return 'present', 1.0, None
    stem, options = identity
    words = set(stem.split())
    shortlist = Counter()
    for word in words:
        for j in words_index.get(word,[]):
            shortlist[j] += 1.0/(1+len(words_index[word])**.35)
    best = 0.0
    nearest = None
    for j,_ in shortlist.most_common(24):
        row = known[j]
        other, other_options = row['key']
        score = ratio(stem,other)
        if score>best:
            best,nearest = score,row
        if score>=.84 and fingerprint(stem)==fingerprint(other):
            matching_choices = sum(any(ratio(a,b)>=.80 and fingerprint(a)==fingerprint(b) for b in other_options) for a in options)
            if matching_choices==4 or (matching_choices>=3 and score>=.91):
                return 'present', score, row
    return ('candidate' if best<.81 else 'similar'),best,nearest


ids = {row['id']:row for row in loads((source/'drive-pending.json').read_text(encoding='utf-8'))}
counts = Counter()
exam_counts = defaultdict(Counter)
candidates = []
new_seen = set()
for item in [*papers,*documents]:
    pages = item.get('drivePages',item.get('textPages',[]))
    identifier = next((key for key in ids if item['id']=='drive-'+key or item['id'].startswith('drive-'+key+'-')),None)
    for question in read_pages(pages):
        identity = question_key(question)
        status,score,near = match(question)
        counts[status]+=1
        exam_counts[item['title']][status]+=1
        if status != 'present' and identity not in new_seen:
            new_seen.add(identity)
            candidates.append({**question,'source':item['title'],'id':identifier,'status':status,'score':round(score,3),
                               'nearest':{k:near[k] for k in ('question','pack','number')} if near else None})

output = {'scope':{'chapters':sum(len(x['choices']) for x in by_chapter),
                   'exam_choices':sum(len(x['choices']) for x in by_exam),
                   'standalone':len(extra_exam),'sources':len(coverage),'counts':dict(counts)},
          'by_source':{k:dict(v) for k,v in exam_counts.items()},'candidates':candidates}
(source/'quiz-audit.json').write_text(dumps(output,ensure_ascii=False,indent=2),encoding='utf-8')
print(output['scope'])
print('Distinct provisional rows:',Counter(row['status'] for row in candidates))
for name,v in sorted(exam_counts.items(),key=lambda x:-x[1]['candidate'])[:18]:
    print(name,dict(v))
