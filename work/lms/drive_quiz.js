const check01 = [
  ['Chức năng của thị trường tài chính là gì?',[
    'Dẫn vốn từ nơi thừa vốn sang nơi thiếu vốn','Hình thành giá và tạo tính thanh khoản cho tài sản tài chính',
    'Giảm chi phí tìm kiếm, chi phí thông tin và điều hòa lưu thông tiền tệ','Tất cả các phương án trên'],3,'Cả ba nhóm chức năng đều có trong bài giảng.'],
  ['Đâu không phải nguyên tắc hoạt động của thị trường tài chính theo đề?',[
    'Đấu giá','Bí mật thông tin','Trung gian mua bán','Cạnh tranh tự do'],1,'Đề phân biệt nguyên tắc công khai thông tin với việc giữ bí mật thông tin.'],
  ['Nhà phát hành chứng khoán bao gồm những ai?',[
    'Cá nhân','Cá nhân và doanh nghiệp','Chính phủ, chính quyền địa phương và doanh nghiệp','Cá nhân, doanh nghiệp và Chính phủ'],2,'Theo nhóm chủ thể trong bài giảng, nhà phát hành gồm khu vực công và các doanh nghiệp.'],
  ['Công cụ nào trên thị trường mở là công cụ dài hạn?',[
    'Tín phiếu kho bạc','Trái phiếu','Chứng chỉ tiền gửi','Tín phiếu ngân hàng trung ương'],1,'Trong các nhóm của đề, trái phiếu là phương án chỉ công cụ nợ dài hạn.'],
  ['Thị trường chứng khoán sơ cấp có chức năng gì đối với doanh nghiệp?',[
    'Làm tăng vốn đầu tư cho nền kinh tế','Là kênh phát hành chứng khoán để doanh nghiệp thu hút vốn',
    'Là kênh phát hành trái phiếu cho các dự án thực hiện chiến lược phát triển kinh tế quốc dân','Tất cả đều đúng'],1,'Câu hỏi đứng ở góc độ doanh nghiệp phát hành. Đây cũng là đáp án hiện trên bản xem trước.'],
  ['Đâu không phải đặc trưng của thị trường chứng khoán?',[
    'Tài trợ trực tiếp','Về cơ bản là thị trường hoạt động liên tục','Tài trợ gián tiếp','Gần với thị trường cạnh tranh hoàn hảo'],2,'Nhà đầu tư mua giấy tờ của tổ chức phát hành theo hình thức tài trợ trực tiếp.'],
  ['Bộ phận nào của thị trường chứng khoán hoạt động liên tục?',[
    'Thị trường chứng khoán sơ cấp','Thị trường chứng khoán thứ cấp','Thị trường phát hành trái phiếu','Thị trường phát hành cổ phiếu'],1,'Thị trường thứ cấp là nơi nhà đầu tư mua bán lại chứng khoán đang lưu hành.'],
  ['Chủ thể có vốn, bỏ vốn vào chứng khoán để tìm kiếm lợi nhuận là ai?',[
    'Nhà đầu tư','Nhà phát hành','Công ty chứng khoán','Hiệp hội các nhà tài trợ chứng khoán'],0,'Đây là định nghĩa của nhà đầu tư.'],
  ['Theo cách phân loại của đề, thị trường chứng khoán không giao dịch công cụ nào?',[
    'Trái phiếu Chính phủ','Cổ phiếu công ty ANZ','Hợp đồng tương lai chỉ số VN30','Tín phiếu Kho bạc'],3,'Tín phiếu Kho bạc thuộc nhóm công cụ ngắn hạn của thị trường tiền tệ trong bài giảng.'],
  ['Thị trường vốn là nơi giao dịch những công cụ nào?',[
    'Tiền tệ','Công cụ tài chính ngắn hạn','Công cụ tài chính trung và dài hạn','Tất cả các công cụ kể trên'],2,'Tiêu chí được hỏi là thời hạn của vốn.'],
  ['Trong cách chia “vai trò” và “chức năng” của bài giảng, đâu không được xếp vào vai trò của thị trường tài chính?',[
    'Huy động và phân bổ vốn hiệu quả','Chia sẻ và phân tán rủi ro','Tạo tính thanh khoản cho chứng khoán',
    'Nâng cao hiệu quả sử dụng các nguồn lực tài chính'],2,'Bài giảng xếp thanh khoản vào nhóm chức năng. Đọc đúng nhóm mà câu hỏi yêu cầu.'],
  ['Điều nào không phải chức năng của thị trường chứng khoán theo đề?',[
    'Cung cấp chỉ báo kinh tế','Cung cấp môi trường đầu tư cho công chúng','Cung cấp thanh khoản cho chứng khoán',
    'Đáp ứng nhu cầu vốn ngắn hạn của các chủ thể trên thị trường'],3,'Vốn ngắn hạn là chức năng được nhấn mạnh khi học thị trường tiền tệ.'],
  ['Trong các cặp dưới đây, công cụ đứng trước ở cặp nào thường rủi ro cao hơn công cụ đứng sau?',[
    'Trái phiếu doanh nghiệp so với trái phiếu Chính phủ','Tín phiếu Kho bạc so với chứng khoán phái sinh',
    'Tiền gửi tiết kiệm so với trái phiếu doanh nghiệp','Tín phiếu Kho bạc so với trái phiếu doanh nghiệp'],0,'Đề so sánh rủi ro tín dụng điển hình giữa doanh nghiệp và Chính phủ.'],
  ['Việc chia thị trường nợ và thị trường vốn cổ phần dựa vào căn cứ nào?',[
    'Thời hạn luân chuyển vốn','Tính chất luân chuyển vốn','Cách thức huy động vốn','Không có đáp án đúng'],2,'Một bên huy động dưới dạng nợ, bên còn lại huy động vốn góp. Đây là cách thức huy động vốn.'],
  ['Điều nào không phải ưu thế của chứng khoán phi vật chất?',[
    'Thuận tiện giao dịch','Tiết kiệm chi phí','Giá chứng khoán tăng mạnh hơn','Tăng tính an toàn và bảo mật'],2,'Hình thức ghi nhận chứng khoán không quyết định giá thị trường tăng hay giảm.'],
  ['Thị trường nào không phải bộ phận của thị trường chứng khoán trong bài?',[
    'Thị trường cổ phiếu','Thị trường tiền tệ','Thị trường trái phiếu','Thị trường chứng khoán phái sinh'],1,'Giáo trình trình bày thị trường tiền tệ như một bộ phận của thị trường tài chính.'],
  ['Đặc điểm nào không áp dụng chung cho chứng khoán?',[
    'Có tính thanh khoản','Ngắn hạn','Có khả năng sinh lời','Gắn với rủi ro'],1,'Chứng khoán có thể có kỳ hạn dài hoặc không có ngày đáo hạn như cổ phiếu thường.'],
  ['Bộ phận nào tạo thanh khoản cho các chứng khoán đã phát hành?',[
    'Thị trường chứng khoán sơ cấp','Thị trường chứng khoán thứ cấp','Không có thị trường nào','Cả hai bộ phận kể trên'],1,'Khả năng mua bán lại trên thị trường thứ cấp tạo thanh khoản cho chứng khoán.'],
  ['Căn cứ thời gian luân chuyển vốn, thị trường tài chính gồm hai bộ phận nào?',[
    'Thị trường hối đoái và thị trường liên ngân hàng','Thị trường tiền tệ và thị trường vốn',
    'Thị trường giao ngay và thị trường giao sau','Thị trường sơ cấp và thị trường thứ cấp'],1,'Căn cứ là kỳ hạn ngắn so với trung và dài hạn.'],
];

const check01Id = 'drive-1avg1AnbEQyovfAFXEjxqa5a0OSH30I9g';
const check01Exercise = byId(check01Id,'de-luyen','Đề kiểm tra TTTC 01 · Chấm theo câu',{
  source:'Đề kiểm tra TTTC 01.pdf · Bản chữ biên tập từ 5 trang xem trước',
  prompt:'Chọn một phương án cho mỗi câu. Phiên bản chấm có 19 câu.',
  notice:'Câu 16 trong bản đề hỏi công cụ nào ngoài thị trường tiền tệ và đưa cả trái phiếu Chính phủ lẫn trái phiếu doanh nghiệp nhưng không nêu kỳ hạn. Câu này có ở bản chữ tự luyện để bạn đối chiếu với cách phân loại của lớp.',
  hint:'Nhìn tiêu chí phân loại ở câu hỏi trước rồi mới so các phương án.',
  fields:check01.map(([stem,options,key,why],i)=>({...choice(`Câu ${i<15?i+1:i+2} · ${stem}`,options,options[key]),tip:why})),
  steps:check01.map(([,options,key,why],i)=>`Câu ${i<15?i+1:i+2} · ${options[key]}. ${why}`),
});
exerciseById[check01Id] = check01Exercise;
exercises.push(check01Exercise);

const midtermId = 'drive-1jhDfrPLk2Sw57F682jwQUfq9aEHdN6fi';
const midtermSell = bondPrice(500000,60000,2,.09);
const midtermExercise = byId(midtermId,'traiphieu','Đề kiểm tra giữa kỳ TTTC · Trái phiếu',{
  source:'KTDK VIẾT.pdf · Phần tính toán',
  prompt:'Trái phiếu mệnh giá 500.000 đ, lãi danh nghĩa 12%/năm, trả cuối mỗi năm, kỳ hạn 5 năm, giá phát hành 101% mệnh giá. A mua ngay khi phát hành, đã nhận hai kỳ lãi và bán lại với giá 485.000 đ. B mua lại từ A. Lãi suất thị trường là 9%/năm.',
  notice:'Câu tự luận so sánh cổ phiếu thường với trái phiếu nằm trong bản chữ bên dưới. Phần chấm trên trang dùng cho câu tính toán.',
  hint:'Đặt riêng dòng tiền của từng người. A đã giữ hai năm. B mua khi còn ba năm và bán khi còn hai năm.',
  fields:[
    stepField('Lãi coupon hằng năm',60000,'Nhân 500.000 với 12%.'),
    percentField('IRR của A',100*irr(505000,[60000,545000]),'Dòng tiền theo thứ tự là −505.000, 60.000, và 60.000 + 485.000.'),
    stepField('Giá B có thể bán sau một năm',midtermSell,'Sau khi B nhận coupon năm thứ nhất, trái phiếu còn hai kỳ tới đáo hạn.'),
    percentField('Lãi suất hiện hành của B',100*60000/485000,'Dùng coupon hằng năm chia giá B đã mua.'),
    stepField('Mức lãi hoặc lỗ vốn của B',midtermSell-485000,'Lấy giá bán trừ giá mua.'),
    percentField('Tỷ suất sinh lời kỳ hạn một năm của B',100*(midtermSell+60000-485000)/485000,'Cộng tiền lãi và chênh lệch giá rồi chia giá mua.'),
    percentField('YTM của B nếu giữ tới đáo hạn',100*irr(485000,[60000,60000,560000]),'Tính IRR của giá mua với ba kỳ còn lại và gốc trả ở kỳ cuối.'),
  ],
  steps:[
    'Cổ phiếu thường và trái phiếu đều là công cụ đầu tư có thể mang lại thu nhập và chịu biến động giá. Cổ đông thường góp vốn sở hữu, có quyền biểu quyết theo điều lệ, nhận cổ tức tùy quyết định chi trả và hưởng phần còn lại khi thanh lý. Trái chủ cho vay, nhận lãi và gốc theo điều khoản, được thanh toán trước cổ đông thường khi thanh lý.',
    'Coupon = 500.000 × 12% = 60.000 đ. A mua ở 505.000 đ, nhận 60.000 đ cuối năm một và 545.000 đ cuối năm hai. Tìm IRR làm NPV của ba dòng tiền bằng 0.',
    `B bán sau một năm, tại thời điểm đó còn một coupon 60.000 đ và một khoản 560.000 đ cuối kỳ. Chiết khấu theo 9%, ra ${money(midtermSell)}.`,
    'Tính lãi hiện hành bằng coupon chia giá mua. Lãi vốn bằng giá bán trừ giá mua. Cộng coupon với lãi vốn trước khi chia cho giá mua để ra sinh lời một năm.',
    'Nếu B giữ đến đáo hạn, dùng ba dòng tiền sau khi mua là 60.000, 60.000 và 560.000 đ. Suất chiết khấu làm giá trị hiện tại bằng 485.000 đ là YTM.',
  ],
});
exerciseById[midtermId] = midtermExercise;
exercises.push(midtermExercise);
