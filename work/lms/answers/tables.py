"""Viết lại các câu có bảng bị bản gốc dồn thành một dòng. Khóa là full(q); chạy tệp này để tạo tables.json."""
import json, re, sys
from pathlib import Path
here = Path(__file__).parent
sys.path[:0] = [str(here), str(here.parent)]
from groups import packs, full

BOOK = 'Lũy kế mua | KL mua | SH lệnh mua | Giá | SH lệnh bán | KL bán | Lũy kế bán'
rows = lambda text: '\n'.join(' | '.join(line.split()) for line in text.strip().splitlines())
X = rows('''- 1.000 A1 ATO B1 1.500 -
5.600 1.000 A2 30.000 B2 1.200 2.700
4.600 2.300 A3 30.100 B3 2.000 4.700
2.300 1.300 A4 30.200 - - 4.700
1.000 - - 30.300 B4 2.600 7.300''')
XI = 'Cho bảng tính lũy kế cổ phiếu X trong phiên khớp lệnh định kỳ để xác định giá mở cửa:\n' + BOOK + '\n' + X + '\n'
VN = '''Chỉ số VN-Index hiện là 420 điểm. Điều tra mẫu về giá trị chỉ số sau 1 năm cho số liệu:
VN-Index sau 1 năm | Số người dự đoán
350 | 100
430 | 300
500 | 100
520 | 300
600 | 200
'''
CO = 'Một SGDCK đấu giá định kỳ để xác định giá cổ phiếu X, với các lệnh thị trường (TT) và lệnh giới hạn sau (giá tính bằng 1.000 đ):\n' + BOOK + '\n'
# (đoạn nhận diện, nội dung viết lại)
FIX = [
 ('2 20 2 900 1.200', CO + rows('''- 200 1 TT 1 300 -
1.800 500 2 20 2 900 1.200
1.300 200 3 21 3 400 1.600
1.100 900 4 22 4 600 2.200''')),
 ('2 20.1 2 900 1.200', CO + rows('''- 200 1 TT 1 300 -
2.000 500 2 20,1 2 900 1.200
1.500 200 3 20,2 3 400 1.600
1.300 900 4 20,3 4 600 2.200
400 200 5 20,4 5 300 2.500''')),
 ('x 600 1 ATO 1 900 x', 'Trong phiên khớp lệnh định kỳ, sàn nhận được các lệnh về cổ phiếu A như sau:\n' + BOOK + '\n' + rows('''- 600 1 ATO 1 900 -
11.100 3.500 2 30.000 2 1.200 2.100
7.600 2.300 3 30.100 3 2.900 5.000
5.300 3.200 4 30.200 4 500 5.500
2.100 1.500 5 30.300 5 2.100 7.600''') + '\nXác định giá khớp lệnh của cổ phiếu A?'),
 ('Các lệnh mua được thực hiện trong phiên khớp lệnh là', XI + 'Các lệnh mua được thực hiện trong phiên khớp lệnh là:'),
 ('Giá trị giao dịch cổ phiếu X trong phiên khớp lệnh trên là', XI + 'Giá trị giao dịch cổ phiếu X trong phiên khớp lệnh trên là:'),
 ('dự báo mức sinh lời kỳ vọng khi đầu tư vào VN', VN + 'Hãy dự báo mức sinh lời kỳ vọng khi đầu tư vào VN-Index.'),
 ('dự báo mức độ rủi ro khi đầu tư vào VN', VN + 'Hãy dự báo mức độ rủi ro khi đầu tư vào VN-Index.'),
 ('27.000 2.000 1 54.500 2 7.500', 'Sở giao dịch khớp lệnh định kỳ để xác định giá mở cửa cổ phiếu X, gồm lệnh ATO và lệnh giới hạn:\n' + BOOK + '\n' + rows('''27.000 2.000 1 54.500 2 7.500 10.000
25.000 4.600 5 55.000 1 1.500 11.500
20.400 - - 55.500 - - 11.500
20.400 6.500 4 56.000 5 3.500 15.000
13.900 - - 56.500 - - 15.000
13.900 8.500 2 57.000 3 5.400 20.400
- 5.400 3 ATO 4 2.500 -''') + '\nGiá đóng cửa phiên trước gần nhất là 57.000 đồng. Giá mở cửa của cổ phiếu trong phiên hôm nay là:'),
 ('Câu 149 Rủi ro xuất phát', None),
]
SECOND, FIRST, FULL = FIX[1][1], FIX[0][1], FIX[7][1]
NOTE = '\n(Dữ kiện bị mất ở bản này, lấy lại từ bản đầy đủ của cùng câu.)'
before = lambda text: lambda q: text + ' ' + q + NOTE
def after(table):
    def build(q):
        head, _, tail = q.partition('như sau')
        return head + 'như sau:\n' + table + '\n' + tail.lstrip(' :.') + NOTE
    return build
whole = lambda text: lambda q: text + NOTE
BIDS = 'Giá đặt mua | Khối lượng\n50.100 | 100\n50.200 | 200\n50.400 | 100'
ASKS = 'Lệnh bán | Giá (1.000 đ)\nN | 21\nB | 20,9\nE | 20,8\nI | 20,6'
ANPHAT = 'Công ty An Phát có lợi nhuận trước thuế 6.250 triệu đồng, thuế suất 20%, 3.000.000 cổ phiếu thường trong đó 500.000 cổ phiếu không lưu hành, hệ số chi trả cổ tức năm N là 0,8.'
CTYX = 'Công ty X có 250.000 cổ phiếu thường, 24.000 cổ phiếu ưu đãi mệnh giá 10.000 đ với cổ tức 10%, lợi nhuận trước thuế 700 triệu đồng, thuế suất 20%.'
# số nhóm câu → cách bù dữ kiện
FILL = {521: whole(SECOND), 523: whole(SECOND), 522: whole(FIRST), 4: whole(FULL), 529: whole(FULL), 3: whole(VN + 'Hãy dự báo mức sinh lời kỳ vọng khi đầu tư vào VN-Index.'),
        335: after(BIDS), 336: after(BIDS), 875: after(ASKS), 591: before(CTYX), 592: before(CTYX), 593: before(CTYX), 730: before(ANPHAT), 731: before(ANPHAT), 732: before(ANPHAT),
        2: before('Một trái phiếu có mệnh giá 100.000 đ.'), 5: before('Công ty X trả cổ tức năm N là 1.265 đ. Trong 2 năm tới cổ tức tăng 13%/năm,')}
answers = json.loads((here / 'answers.json').read_text(encoding='utf-8'))
out, used = {}, [0]*len(FIX)
for pack in packs():
    for q in pack['choices']:
        text = q['question']
        fill = FILL.get(answers[full(q)]['group'])
        if fill:
            out[full(q)] = fill(re.sub(r'^\(Ảnh cắt.*?\)\s*…?\s*', '', text))
            continue
        if ' | ' in text: continue
        for i, (mark, new) in enumerate(FIX):
            if mark in text and sum(c.isdigit() for c in text) > 60:
                out[full(q)] = new or text.split('A 1220,2')[0].strip()
                used[i] += 1
assert all(used), used
(here / 'tables.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf-8')
print(used, len(out))
