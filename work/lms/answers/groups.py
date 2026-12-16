"""Gom câu trắc nghiệm trùng nhau: nhóm = cùng các con số, cùng từ phủ định, câu hỏi và bốn phương án gần như giống hệt."""
import json, re, sys, unicodedata
from difflib import SequenceMatcher
from hashlib import sha1
from pathlib import Path
root = Path(__file__).resolve().parents[1]; sys.path.insert(0, str(root))

def norm(s):
    s = unicodedata.normalize('NFD', s.lower().replace('đ', 'd')).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9%]+', ' ', s).strip()

def key(q):
    return sha1('|'.join([norm(q['question']), *sorted(norm(o[1]) for o in q['options'])]).encode()).hexdigest()[:10]

def full(q):
    """Khóa của đúng bản in này: gồm cả thứ tự phương án và dấu < > =. answers.json dùng khóa này."""
    return key(q) + '-' + sha1(json.dumps([q['question'], q['options']], ensure_ascii=False).encode()).hexdigest()[:8]

def same(a, b):
    r = lambda x, y: x == y or SequenceMatcher(None, x, y, autojunk=False).ratio()
    qa, qb = norm(a['question']), norm(b['question'])
    guard = lambda s: (re.findall(r'\d+', s), sorted(re.findall(r'\b(?:khong|ko|sai|dung|ngoai|tru|mua|ban|tang|giam|cao|thap|lon|nho|it|nhieu|so|thu|chua|nhat)\b', s)))
    if guard(qa) != guard(qb) or r(qa, qb) < .9: return False
    oa, ob = (sorted(norm(o[1]) for o in x['options']) for x in (a, b))
    return all(guard(x) == guard(y) and r(x, y) >= .85 for x, y in zip(oa, ob))

def packs():
    from drive_materials import visible_materials
    return visible_materials(root, json.loads((root / 'drive.json').read_text(encoding='utf-8')))[1]

def groups():
    exact = {}
    for p in packs():
        for q in p['choices']: exact.setdefault(key(q), []).append((p['title'], q))
    out = []
    for k, members in exact.items():
        q = members[0][1]
        hit = next((g for g in out if same(g[0], q)), None)
        if hit: hit[1].append((k, members))
        else: out.append((q, [(k, members)]))
    return out
