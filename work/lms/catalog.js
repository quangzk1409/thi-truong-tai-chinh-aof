const bookGroups = [
  {id:'tiente', title:'Thị trường tiền tệ', last:7},
  {id:'ngoaihoi', title:'Thị trường ngoại hối', last:11},
  {id:'sosach', title:'Giá trị sổ sách và cổ phiếu lưu hành', last:18},
  {id:'khop', title:'Khớp lệnh và giao dịch chứng khoán', last:31},
  {id:'traiphieu', title:'Trái phiếu', last:47},
  {id:'cophieu', title:'Cổ tức, EPS và định giá cổ phiếu', last:74},
  {id:'tonghop', title:'Bài tổng hợp', last:89},
  {id:'ruiro', title:'Mức sinh lời và rủi ro', last:101},
];

const bookPageRanges = `
17-18 18 19 19 19-20 20 20-21 21 22 22
23 23-24 24-25 25-26 26-27 28-29 29-30 30-31 31-32 32-33
33-34 34-35 36-37 37-38 38-40 40-41 41-42 42-44 44-45 45-47
47-48 48 49 49-50 50 50-51 51 51-52 52 53
53-54 54 54 55 55-56 56 57 57-58 58-59 59
59-61 61 61-62 62 62-63 63 64-65 65-66 66-67 67
68 68 69 69 70-71 71-72 72 73 74-75 75-77
77-78 78-79 80-81 81-82 82-85 85-87 87-89 89-91 91-94 94-96
96-98 98 98-99 99-100 100 100 100-101 101 101-102 103
103 103 104 104 105 105-106 106 106-107 107 108
108`.trim().split(/\s+/);

const bookAnswerRanges = `
109 109 110 110 110 110 110 110 111 111
111 111 111 111-112 112 112 112-113 113 113 113
114 114 114-115 115 115 116 116 116 117 117
117 118 118 118 118 118 118 119 119 119
119 119-120 120 120 120 120 120 120 120-121 121
121 121 121 121 121 121-122 122 122 122 122
122 123 123 123 123 123 123 123 124 124
124 124 124-125 125 125 125-126 126 126-127 127 127
127 127 127-128 128 128 128 128-129 129 129 129
129 129-130 130 130 130 130 130 130 131 131
131`.trim().split(/\s+/);

const bookTitles = `
Đấu thầu tín phiếu và số tiền thanh toán
Ngân hàng trung ương mua lại tín phiếu
Định giá tín phiếu tại ngày bán
Tín phiếu trả gốc và lãi khi đáo hạn
Đấu thầu mua lại tín phiếu của hai ngân hàng
Giá trị công trái tại ngày định giá và đáo hạn
Trái phiếu chính phủ và lãi gộp
Tỷ giá chéo và cơ hội kinh doanh chênh lệch
Đổi USD sang HKD và mua GBP bằng CHF
So sánh biến động tỷ giá qua hai ngày
Thu nhập ngoại tệ của doanh nghiệp quy về VND
Trả cổ tức bằng cổ phiếu
Giá trị sổ sách có cổ phiếu ưu đãi tích lũy
Mua lại cổ phiếu và thay đổi tỷ lệ sở hữu
Giá trị sổ sách trước và sau khi chia cổ tức
Phát hành thêm và cổ tức ưu đãi còn nợ
Phát hành thêm từ lợi nhuận giữ lại
Mua lại cổ phiếu và tài sản ròng
Giá đóng cửa từ bảng lệnh ATC và LO
Giá mở cửa và khối lượng từng lệnh
Giá mở cửa và tổng giá trị giao dịch
Giá mở cửa với ATO ở hai phía sổ lệnh
Kiểm tra lệnh mua thêm của nhà đầu tư A
Khớp lệnh và số tiền nhà đầu tư phải trả
Khớp lệnh kết hợp giá trị sổ sách
Giá mở cửa và phí môi giới
Phân bổ lệnh khi khớp một phần
Giá đóng cửa và định giá cổ phiếu theo cổ tức
Mức ưu tiên giữa các lệnh cùng giá
Phân bổ lệnh tổng hợp của hai nhà đầu tư
Giá mở cửa và giao dịch của nhà đầu tư B
Tiền thu sau ba năm nắm giữ trái phiếu
Bán trái phiếu sau bốn năm
So sánh hai phương án đầu tư trái phiếu
Lãi suất hiện hành và lãi suất đáo hạn
Quyết định mua trái phiếu theo giá trị hiện tại
Định giá và sinh lời ở nhiều mốc thời gian
Hoàn vốn khi bán và giá bán trong kỳ tiếp theo
Lãi suất hiện hành và hoàn vốn theo giá bán dự kiến
Định giá trái phiếu và suất chiết khấu
Công trái trả lãi một lần cùng vốn gốc
Giá trái phiếu khi lãi suất thị trường đổi
Giữ trái phiếu đến đáo hạn rồi tái đầu tư tiền lãi
Hai người mua, ba cách tính lãi
Bán trái phiếu sau bốn năm
Trái phiếu chiết khấu
Tìm giá bán để đạt mức sinh lời
Tìm cổ tức của cổ phiếu thường
EPS, tỷ suất cổ tức và P/E
Giá ước định khi dự kiến bán sau ba năm
Cổ tức thường và giá có thể bán
Định giá cổ phiếu Quê Hương
Cổ tức ổn định và giá bán ở cuối năm thứ năm
Cổ tức tăng nhanh rồi tăng đều
Giá bán cổ phiếu sau năm năm
P/E, hệ số chi trả và tỷ suất cổ tức
Giá trị sổ sách, P/E và giá ước định
Tốc độ tăng cổ tức và sinh lời năm đầu
Hệ số chi trả, tỷ suất cổ tức và P/E
So sánh EPS của hai kế hoạch phát hành
Định giá từ EPS và tỷ lệ chi trả
Định giá sau một năm và sau bốn năm
Cổ tức tăng nhanh rồi chậm dần
So sánh giá thị trường và giá ước định
EPS sau mua lại và cổ tức ưu đãi
Nhiều giai đoạn cổ tức, hai mốc định giá
Cổ tức tăng qua ba giai đoạn
So giá thị trường và giá ước định
Ưu đãi, cổ tức thường và giá bán
Giá trị sổ sách, tỷ suất cổ tức và P/E
Cổ phiếu ưu đãi tích lũy và định giá
Tăng giá trị sổ sách và định giá cổ tức
Khớp lệnh kết hợp định giá cổ phiếu
EPS khi chuyển trái phiếu thành cổ phiếu
Khớp lệnh và suất sinh lời kỳ đầu tư
Giá đóng cửa, phí giao dịch và P/E
Lệnh mua, lệnh bán và giá cổ phiếu cuối kỳ
Giá mở cửa, giá trị sổ sách và sinh lời kỳ hạn
Giá đóng cửa và quyết định đầu tư
Lệnh bán và định giá sau hai năm
Khớp lệnh, phí giao dịch và tỷ suất cổ tức
Định giá theo EPS, ROE và P/E
Cổ tức tăng đều và giá cổ phiếu qua nhiều năm
Kỳ vọng và rủi ro theo bảng xác suất
Sinh lời khi tái đầu tư cổ tức
Sinh lời danh nghĩa và thực sau phí, thuế và lạm phát
So sánh giá và sinh lời ba trái phiếu
Sinh lời kỳ hạn có tái đầu tư coupon
Định giá cổ phiếu với suất sinh lời theo CAPM
Mức sinh lời kỳ hạn qua hai năm
Sinh lời gộp và bình quân năm
Dự báo VN-Index
Dự báo cổ phiếu ADP
Kỳ vọng khi đã có xác suất
VN-Index trong một tháng
Dự báo cổ phiếu KMLX
Độ lệch chuẩn của VN-Index
So sánh cổ phiếu P và Q
Dự báo cổ phiếu PVD
Bài loại khỏi lộ trình theo yêu cầu
So sánh FPT và SAM`.trim().split('\n');

function pageKeys(range, part) {
  const [first,end = first] = range.split('-').map(Number);
  return Array.from({length:end-first+1},(_,i)=> {
    const page = first+i;
    return part ? `${part}-${page}` : `b${page>=100?2:1}-${page}`;
  });
}

if ([bookPageRanges,bookAnswerRanges,bookTitles].some(values=>values.length!==101)) {
  throw new Error('Danh mục sách phải có đủ 101 dòng nguồn.');
}

const bookCatalog = bookTitles.flatMap((name,index)=> {
  const number = index+1;
  if (number===100) return [];
  const id = String(number);
  const group = bookGroups.find(group=>number<=group.last);
  const printRange = bookPageRanges[index];
  const answerRange = bookAnswerRanges[index];
  return [{id,number,title:`Bài ${id} · ${name}`,name,group:group.id,groupTitle:group.title,
    printRange,answerRange, pages:pageKeys(printRange), answers:pageKeys(answerRange),
    selfSolve:[10,41,47,66,67,68,74,80,81].includes(number),
    automatic:Boolean(exerciseById[id]), assigned:assignedIds.includes(id),
    source:`Câu hỏi và bài tập Thị trường tài chính, tr. ${printRange}`}];
});

const practicePacks = [
  ['vd1','Ví dụ 1 · Khớp lệnh, phí và tiền thanh toán','3'],
  ['vd2','Ví dụ 2 · Giá đóng cửa và phân bổ lệnh','3-4'],
  ['vd3','Ví dụ 3 · Định giá với kỳ nắm giữ ba năm','4'],
  ['vd4','Ví dụ 4 · Cổ tức tăng đều','4'],
  ['vd5','Ví dụ 5 · Cổ tức cố định','5'],
  ['vd6','Ví dụ 6 · Cổ tức tăng theo hai giai đoạn','5'],
  ['vd7','Ví dụ 7 · Định giá bằng EPS và P/E','5'],
  ['vd8','Ví dụ 8 · Cổ tức ba giai đoạn','5'],
  ['vd9','Ví dụ 9 · Cổ phiếu thường và ưu đãi','5-6'],
  ['vd10','Ví dụ 10 · Định giá và sinh lời trái phiếu','6-7'],
  ['vd11','Ví dụ 11 · Kỳ vọng và rủi ro cổ phiếu','7'],
  ...['01','02','03','04','05'].map((number,index)=>[`de${number}`,`Đề TTTC/${number} · 90 phút`,String(index+8)]),
].map(([id,title,range])=>({id,title,group:id.startsWith('de')?'de':'vidu', printRange:range,
  source:`Các dạng bt TTTC, trang PDF ${range}`, pages:pageKeys(range,'d')}));

practicePacks.push(...[['bt26-5','sosach'],['bt26-6','khop'],['bt26-7a','cophieu'],['bt26-7b','traiphieu'],['bt26-7c','ruiro']]
  .map(([id,topic])=>({id,title:exerciseById[id].title,group:'vidu',pages:[],source:exerciseById[id].source,topic})));
for (const pack of practicePacks) {
  pack.automatic = Boolean(exerciseById[pack.id]);
  if (pack.automatic) exerciseById[pack.id].pages ??= pack.pages;
}
const chapterQuizNames = ['Tổng quan thị trường tài chính','Thị trường tiền tệ','Thị trường ngoại hối','Thị trường chứng khoán','Thị trường sơ cấp, cổ phiếu, trái phiếu','Thị trường thứ cấp và khớp lệnh','Phân tích và đầu tư'];
const quizSource = pack => `${pack.choices.length} câu${pack.choices.every(q=>q.ok)?'':` · chấm ${pack.choices.filter(q=>q.ok).length} câu`}`;
practicePacks.push(...uniquePacks.map(pack=>({...pack,group:'on',pages:[],title:`Trắc nghiệm chương ${pack.chapter} · ${chapterQuizNames[pack.chapter-1]}`,source:quizSource(pack)})));
// Bộ chỉ có bài tự luận đã được đưa vào các bài giải từng bước, không còn trang riêng.
practicePacks.push(...importedDrivePacks.filter(pack=>pack.choices.length||exerciseById[pack.id])
  .map(pack=>({...pack,group:'drive-de',pages:[],source:pack.choices.length?quizSource(pack):'Đề tự luận và trắc nghiệm',automatic:Boolean(exerciseById[pack.id])})));

const bookById = Object.fromEntries(bookCatalog.map(item=>[item.id,item]));
const packById = Object.fromEntries(practicePacks.map(item=>[item.id,item]));
