"""Ghép đáp án đã giải tay (answers/src/*.txt) thành answers/answers.json theo khóa nội dung câu.

Dòng nguồn: `chỉ số|chữ|giải thích`. Chữ `B?` = nghiêng về B nhưng không chấm; `-` = đề lỗi, không chấm.
`i=j` = dùng chung đáp án với câu j. Chỉ số theo answers/index.json (chụp một lần, không tính lại).
"""
import json, re, sys
from pathlib import Path
from difflib import SequenceMatcher
from itertools import permutations
from groups import norm, packs, key, full
H = Path(__file__).parent
JUNK = [r'\s*\d*\s*\d\d/\d\d/24, .*$', r'\s*\((?:PHẦN|Trang này|Chụp|Ảnh|bỏ|THÊM).*$', r'\s*(?:CHƯƠNG \d|ĐỀ KIỂM|KIỂM TRA|Đề Kiểm|PHẦN \d|THÊM:).*$', r'\s+\d{1,3}$']
# Lời giải nhắc tới phương án (không phải nhà đầu tư A, công ty B…).
LETTERS = re.compile(r'(?:^|[.;:,] |và |nên |ở |bản này |nhưng |cả )[ABCD] (?:và [ABCD]|đúng|sai|chắc chắn|cũng|chỉ|nêu|đầy đủ|mô tả|là|lại|ghi|\(bản|.{0,20}nêu)|nằm ở [ABCD]|\([ABCD]\)|nên [ABCD] đầy đủ')
# Xếp câu vào chương theo từ khóa: điểm = tổng trọng số của các cụm xuất hiện; hòa thì lấy chương đứng trước trong bảng.
TOPICS = {
 3: 'ty gia:3 ngoai hoi:4 ngoai te:3 yet gia va:2 dong tien yet:3 dong tien dinh gia:3 forward:3 spot:3 swap:3 hoan doi:3 eur:2 gbp:2 jpy:2 ban vi vang:4 ngang gia suc mua:4 giao ngay:2 ky han ngoai:3',
 6: 'chung khoan thu cap:3 khop lenh:4 lenh:2 ato:4 atc:4 gia mo cua:4 gia dong cua:3 gia tham chieu:4 gia tran:3 gia san:3 bien do:3 niem yet:3 so giao dich:3 so gdck:3 otc:4 phi tap trung:3 vn index:2 dow jones:4 chi so gia:3 luu ky:4 bu tru:4 thu cap:2 ky quy:3 ban khong:3 don vi yet gia:4 dau gia dinh ky:4 dau gia lien tuc:4 moi gioi:1 thanh vien so:3 cong bo thong tin:2 khong huong quyen:4 ngay giao dich khong:4 nha tao lap:3 lo lon:3',
 7: 'uoc dinh:4 dinh gia co phieu:4 dinh gia trai phieu:4 ytm:4 dao han ytm:4 irr:4 hoan von:4 lai suat hien hanh:4 lai hien hanh:4 muc sinh loi:3 ty suat sinh loi:3 ky vong:2 do lech chuan:4 phuong sai:4 he so beta:4 capm:4 rui ro he thong:4 phi he thong:4 phan tich co ban:4 phan tich ky thuat:4 gia trai phieu:3 mua trai phieu:3 ban trai phieu:3 loi von:3 von goc:3 khoan tien:3 loi suat:2 lai suat thi truong:2 lai suat coupon:2 gia tri cua trai phieu:4 rui ro tin dung:2 gia ban trai phieu:3 muc gia trai phieu:3 p e:3 per:2 eps:3 thu nhap moi co phieu:3 thu nhap tren:2 tang truong co tuc:4 toc do tang co tuc:4 danh muc:2 da dang hoa:3 rui ro lai suat:3 rui ro:1 lam phat:1 he so chi tra:4 gia tri hien tai:2 lai suat thi truong tang:3 lai suat thi truong giam:3 co tuc tang:3 nam giu:1 duong trung binh:4',
 5: 'chung khoan so cap:4 so cap:3 phat hanh:1 bao lanh phat hanh:5 bao lanh:3 ban cao bach:5 ipo:4 chao ban:3 co phieu quy:5 co phieu uu dai:4 co phieu thuong:2 co phieu pho thong:2 co dong:2 menh gia:1 so sach:5 tach co phieu:5 gop co phieu:5 von dieu le:3 trai phieu chuyen doi:4 trai phieu:1 chung quyen:4 quyen mua:3 chung chi quy:4 quy dau tu:3 quy dong:4 quy mo:2 phai sinh:2 hop dong tuong lai:2 quyen chon:2 luu hanh:2 trai chu:3 lai suat danh nghia:1 coupon:1 riêng le:2 co tuc bang co phieu:4 ngan sach:1 zero coupon:3',
 2: 'tien te:2 thi truong tien te:4 tin phieu:4 lien ngan hang:5 thi truong mo:5 nghiep vu thi truong mo:5 thuong phieu:5 hoi phieu:4 chung chi tien gui:5 repo:4 mua lai:1 ngan hang trung uong:3 nhtw:3 kho bac:3 dau thau:2 ngan han:2 cong cu chiet khau:4 chiet khau:1 giay to co gia:4',
 4: 'chuc nang cua ttck:4 thi truong chung khoan:2 nguyen tac:2 cong ty chung khoan:3 tu doanh:4 moi gioi:2 tu van dau tu:3 uy ban chung khoan:4 ubck:4 nha phat hanh:2 nha dau tu to chuc:3 nha dau tu ca nhan:3 noi gian:4 giam sat:3 chung khoan la:2 quan ly quy:2 cong khai:2 trung gian mua ban:4 chung khoan:1 hang hoa:1 ghi danh:3 vo danh:3 dac trung:1',
 1: 'thi truong tai chinh:4 tai chinh truc tiep:4 tai chinh gian tiep:4 truc tiep:1 gian tiep:2 dan von:4 thi truong von:2 thi truong no:3 thua von:3 thieu von:3 trung gian tai chinh:4 cong cu tai chinh:2 cau truc:2 phan bo von:3 tai san tai chinh:3 bat doi xung:3 thong tin bat:3'}
TOPICS = {c: [(w.rsplit(':', 1)[0], int(w.rsplit(':', 1)[1])) for w in re.findall(r'[^:]+:\d+', t)] for c, t in TOPICS.items()}
def chapter(text, why):
    t, w = f' {norm(text)} ', f' {norm(why)} '
    score = {c: sum(n for p, n in ws if f' {p.strip()} ' in t) + .4 * sum(n for p, n in ws if f' {p.strip()} ' in w) for c, ws in TOPICS.items()}
    return max(score, key=score.get) if max(score.values()) else 4
def clean(s):
    for sign, word in (('<', ' nho '), ('>', ' lon '), ('=', ' bang ')): s = s.replace(sign, word)
    for j in JUNK: s = re.sub(j, '', s)
    return s.strip()
def load():
    ans, ali = {}, {}
    for f in sorted((H/'src').glob('*.txt')):
        for l in f.read_text(encoding='utf-8').splitlines():
            if not l.strip(): continue
            if '|' in l:
                i, c, w = l.split('|', 2); ans[int(i)] = (c, w.strip()); ali.pop(int(i), None)
            else:
                i, j = map(int, l.split('='))
                if i not in ans: ali[i] = j
    return ans, ali
def main():
    snap = json.loads((H/'index.json').read_text(encoding='utf-8')); ans, ali = load(); bad = []
    byk = {}
    for p in packs():
        for q in p['choices']: byk.setdefault(key(q), {})[full(q)] = q
    out = {}
    for n, g in enumerate(snap, 1):
        i = n; seen = set()
        while i in ali and i not in seen: seen.add(i); i = ali[i]
        if i not in ans: bad.append(f'thiếu {n}'); continue
        c, w = ans[i]; src = snap[i-1]['q']; opt = dict(map(tuple, src['options']))
        L = c[0]
        if L != '-' and L not in opt: bad.append(f'{n}: không có phương án {c}'); continue
        for k in g['keys']:
          if k not in byk: bad.append(f'{n}: mất khóa {k}')
          for fk, q in byk.get(k, {}).items():
            e = {'why': w, 'ok': c in 'ABCD', 'group': n}
            # Chữ trong lời giải là của câu nguồn → đổi sang bản này bằng cách ghép một-một tốt nhất.
            R = {(x, y): SequenceMatcher(None, norm(clean(t)), norm(clean(u))).ratio() for x, t in opt.items() for y, u in q['options']}
            best = max(permutations('ABCD'), key=lambda z: sum(R[x, y] + (x == y) * 1e-6 for x, y in zip('ABCD', z)))
            mp = {x: y for x, y in zip('ABCD', best) if R[x, y] > .72}
            if L != '-':
                if L not in mp: bad.append(f'{n}->{i} {k}: không khớp phương án {L}) {opt[L][:60]} // {[o[1][:40] for o in q["options"]]}'); continue
                e['answer'] = mp[L]
            # Đổi chữ phương án trong lời giải; bỏ qua lời giải có C/P, C/M vì ở đó C là tiền lãi.
            if not re.search(r'C/[PM]|C là tiền lãi', w): e['why'] = re.sub(r'(?<!\w)[ABCD](?!\w)', lambda m: mp.get(m[0], m[0]), w) if LETTERS.search(w) else w
            e['ch'] = chapter(src['question'] + ' ' + ' '.join(opt.values()), w)
            out[fk] = e
    return out, bad, {f: q for d in byk.values() for f, q in d.items()}
if __name__ == '__main__':
    out, bad, byk = main()
    print('\n'.join(bad[:60])); print('lỗi', len(bad), 'khóa', len(out), 'chấm', sum(e['ok'] for e in out.values()))
    g = {}
    for e in out.values(): g[e['group']] = e['ok']
    print('nhóm', len(g), 'chấm', sum(g.values()))
    dif = [(k, e) for k, e in out.items() if e.get('answer') and byk[k].get('marked') and byk[k]['marked'] != e['answer']]
    for k, e in dif: print('khác bản tô', e['group'], 'ok' if e['ok'] else 'ko chấm', byk[k]['marked'], '->', e['answer'], byk[k]['question'][:90])
    (H/'answers.json').write_text(json.dumps(out, ensure_ascii=False, indent=0), encoding='utf-8')
