const { readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');

const audit = JSON.parse(readFileSync(join(__dirname, 'quiz-audit.json'), 'utf8'));
const questions = audit.candidates;
const groups = [
  ['Lệnh giao dịch và thị trường thứ cấp', [147, 68, 70, 157]],
  ['Trái phiếu', [99, 100, 103, 104, 105, 109, 115, 151]],
  ['Cổ phiếu và cổ tức', [106, 110, 113, 125, 141, 146]],
  ['Mức sinh lời kỳ vọng', [136, 137]],
  ['Kiến thức nền và phát hành', [57, 58, 61, 64, 138]],
];
const rules = [30, 74, 75, 76, 77, 149, 158, 160];
const edits = {
  30: { options: { D: '14 tiếng kể từ khi sự kiện xảy ra' } },
  57: { question: 'Điều kiện nào sau đây không phải là điều kiện cơ sở ra đời thị trường tài chính?' },
  68: { question: 'Tại thị trường thứ cấp, giá cả chứng khoán do ai quyết định?' },
  70: { options: {
    A: 'Gồm tất cả các mã cổ phiếu trên cả hai sàn HOSE và HNX',
    B: 'Gồm tất cả các mã cổ phiếu trên sàn HOSE',
    C: 'Gồm 30 mã cổ phiếu tiêu biểu trên sàn HOSE',
    D: 'Gồm 30 mã cổ phiếu tiêu biểu trên sàn HNX',
  } },
  74: { options: { D: '50 đồng' } },
  75: { options: { D: '50 đồng' } },
  76: { options: { B: '50 đồng' } },
  77: { options: { B: '50 đồng' } },
  125: { question: 'Áp dụng công thức định giá cổ phiếu có cổ tức tăng đều. Nếu D₁ là 2.000 đồng/cổ phiếu, g = 10% và i = 12%, giá cổ phiếu hiện tại là bao nhiêu?' },
  136: { question: 'Cổ phiếu A có ba kịch bản. Kịch bản 1 có xác suất 20% và lợi suất −5%. Kịch bản 2 có xác suất 40% và lợi suất 15%. Kịch bản 3 có xác suất 40% và lợi suất 25%. Tỷ suất sinh lời kỳ vọng là bao nhiêu?' },
  149: { question: 'Theo quy định Việt Nam, công ty chứng khoán thuộc loại hình doanh nghiệp nào? I. Doanh nghiệp nhà nước. II. Công ty liên doanh. III. Công ty TNHH. IV. Công ty cổ phần. V. Công ty hợp danh.' },
  151: { question: 'Khoản mục nào không bị ảnh hưởng bởi việc phát hành trái phiếu dài hạn?' },
  157: { question: 'Sở giao dịch chứng khoán có đặc điểm nào? I. Thị trường giao dịch tập trung. II. Giao dịch chứng khoán niêm yết. III. Thị trường thương lượng.' },
};
const sources = {
  '1Uveyrcgu1pPnD8oQIfPENMZJhtYZazH0': 'ĐỀ TNM',
  '1TVr83vmuCeuF0t3_WhSP_H8jRUaxTQzN': 'TNM MINH TÂN',
  '1Oc5zoJoCjasJk8t1wlhDEkMUZ1_o6u9S': 'TNM TỔNG ÔN',
  '1YNQeJzEtLjsN1Fhr9MRUaDMLM5gskYNc': 'TỔNG ÔN (ĐẦY ĐỦ)',
};

function escape(value) {
  const chars = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
  return String(value).replace(/[&<>"]/g, char => chars[char]);
}

function card(index) {
  const row = questions[index];
  if (!row.id || row.options.length !== 4) throw new Error('Thiếu dữ liệu ở câu ' + index);
  const edit = edits[index] ?? {};
  const lines = row.options.map(([letter, value]) =>
    '<li>' + escape(edit.options?.[letter] ?? value) + '</li>').join('\n');
  const label = sources[row.id] ?? row.source;
  return '<article><h3>' + escape(edit.question ?? row.question) +
    '</h3><ol type="A">' + lines + '</ol><p class="source"><a href="https://drive.google.com/file/d/' +
    escape(row.id) + '/view">' + escape(label) + '</a> · Trang ' + row.page + ' · Câu ' +
    escape(row.number) + '</p></article>';
}

const total = groups.reduce((sum, [,list]) => sum + list.length, 0);
const body = groups.map(([title, list], index) => '<section id="nhom-' + index + '"><h2>' +
  escape(title) + ' <small>' + list.length + ' câu</small></h2>' + list.map(card).join('\n') +
  '</section>').join('\n');
const navigation = groups.map(([title], index) =>
  '<a href="#nhom-' + index + '">' + escape(title) + '</a>').join('');
const html = '<!doctype html>\n<html lang="vi"><head><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width, initial-scale=1">' +
  '<title>Đối chiếu câu trắc nghiệm Thị trường tài chính</title>' +
  '<style>body{font:16px/1.6 system-ui,sans-serif;background:#fbfaf7;color:#172425;margin:0}' +
  'main{max-width:800px;margin:0 auto;padding:2rem 1.1rem 4rem}h1,h2,h3{line-height:1.35}' +
  'h1{letter-spacing:-.025em;margin:.5rem 0 1rem;font-size:clamp(1.9rem,5vw,2.8rem)}' +
  'h2{margin:0 0 1rem}h3{font-size:1.05rem;margin:0}a{color:#145855;text-underline-offset:.18em}' +
  'nav{display:flex;flex-wrap:wrap;gap:.45rem 1rem;margin:1.5rem 0}article{padding:1rem 1.15rem;' +
  'margin:0 0 .75rem;border:1px solid #d9e3df;border-radius:10px;background:#fff}' +
  'section{margin-top:2.25rem;scroll-margin:1rem}small,.source{color:#4a6261;font-weight:400}' +
  '.source{font-size:.88rem;margin:.6rem 0 0}ol{margin:.5rem 0;padding-left:1.65rem}' +
  'details{margin-top:2rem}summary{cursor:pointer;font-weight:650}details article:first-of-type{margin-top:1rem}' +
  '</style></head><body><main><header><h1>Câu trắc nghiệm còn thiếu trong LMS</h1>' +
  '<p>Tìm thấy ít nhất <strong>' + total + ' câu</strong> chưa xuất hiện trong ngân hàng có thể làm của bản HTML hiện có. ' +
  'Đã đối chiếu 744 câu ôn theo chương, 1.958 lượt câu trong các bộ đề, và 19 câu của đề TTTC 01. ' +
  'Cùng một câu có thể xuất hiện ở nhiều bộ đề.</p>' +
  '<p>Kiểm tra danh mục Drive và rà bản chữ theo từng trang của 56 tệp tắt quyền tải, được ghi lại từ bản xem trước. ' +
  'Các câu đọc rõ được đối chiếu với cả những đề riêng. Các biến thể được tính khi dữ kiện làm thay đổi bài. ' +
  'Kết quả áp dụng cho bản HTML trong workspace. Bản đang chạy trên Vercel chưa xác minh được. ' +
  'Đây là số đã xác nhận qua đợt rà trắc nghiệm, chưa phải tổng số còn thiếu.</p>' +
  '<p class="source"><a href="https://drive.google.com/drive/u/6/folders/1ln_-OjNd_wyavI0NpFK1iaXWb446bx1b">Thư mục nguồn A TTTC</a></p>' +
  '<nav aria-label="Chủ đề">' + navigation + '<a href="#quy-dinh">Câu về quy định</a></nav></header>' +
  body + '<details id="quy-dinh" open><summary>' + rules.length +
  ' câu về quy định giao dịch và công bố thông tin cần xác minh mốc áp dụng</summary>' +
  '<p>Các câu dưới đây được chép từ đề cũ. Một số quy định có thể đã thay đổi theo thời điểm, loại chứng khoán hoặc phương thức giao dịch. ' +
  'Mục này chưa được tính vào ' + total + ' câu ở trên.</p>' + rules.map(card).join('\n') +
  '</details></main></body></html>\n';

writeFileSync(join(__dirname, '../../outputs/Doi-chieu-cau-trac-nghiem-TTTC.html'), html, 'utf8');
console.log(total + ' câu đã xác nhận và ' + rules.length + ' câu cần kiểm tra quy định.');
