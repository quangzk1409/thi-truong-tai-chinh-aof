function addSolved(number, topic, title, range, fields, steps, config = {}) {
  const id = String(number);
  const [first,last = first] = String(range).split('-').map(Number);
  const pages = Array.from({length:last-first+1},(_,i)=>`b${first+i>=100?2:1}-${first+i}`);
  const item = {id,topic,title:`Bài ${id} · ${title}`,original:true,extended:true,pages,
    source:`Sách phần ${first>=100?2:1}, tr. ${range}`,fields,steps,
    prompt:config.prompt ?? 'Đọc đề ở phần ảnh bên dưới. Điền lần lượt các ô để kiểm tra từng bước tính.',
    hint:config.hint ?? 'Xác định đại lượng của ô đầu tiên, ghi đơn vị và giữ số chưa làm tròn cho các bước sau.', ...config};
  if (exerciseById[id]) throw new Error(`Bài trùng ${id}`);
  exercises.push(item);
  exerciseById[id] = item;
}

const stepField = (label,value,tip,unit='đ',digits=0,tolerance) => ({...field(label,value,unit,digits),tip,tolerance});
const pickStep = (label,options,value,tip) => ({...choice(label,options,value),tip});
const days = (a,b) => (Date.parse(b)-Date.parse(a))/86400000;
const gtSimple = (value,rate,n) => value*(1+rate*n/365);
const discountSimple = (endValue,rate,n) => endValue/(1+rate*n/365);
const billionField = (label,value,tip) => stepField(label,value,tip,'tỷ đ',4,0.001);
const percentField = (label,value,tip) => stepField(label,value,tip,'%',2);
const shareField = (label,value,tip) => stepField(label,value,tip,'CP');
const valueAtEnd = (amount,rate,n) => amount*Array.from({length:n},(_,i)=>(1+rate)**i).reduce((a,b)=>a+b,0);

const t1pay = [600,450,400];
const t1due = t1pay.map((amount,i)=>gtSimple(amount,[.07,.065,.063][i],91));
addSolved(1,'tiente','Đấu thầu tín phiếu và số tiền thanh toán','17-18',[
  ...t1pay.map((x,i)=>billionField(`${'ABC'[i]} chuyển lúc mua`,x,'Lấy đúng khối lượng trúng thầu của ngân hàng này.')),
  ...t1due.map((x,i)=>billionField(`${'ABC'[i]} nhận khi đáo hạn`,x,'Nhân số tiền mua với 1 + lãi suất riêng × 91/365.')),
],['Lô trả lãi sau. Ở ngày đầu, A chuyển 600 tỷ, B chuyển 450 tỷ và C chuyển 400 tỷ.','Ở ngày đáo hạn, cộng lãi đơn cho từng ngân hàng. Dùng 91 ngày theo quy ước đếm cả hai đầu mốc để khớp đáp số sách.',`Các khoản thu lần lượt khoảng ${t1due.map(x=>vi(x,4)).join(' / ')} tỷ đồng.`],{notice:'Bài này dùng 91 ngày theo quy ước của đáp số in. Chênh lệch lịch giữa hai ngày là 90 ngày.'});

const t2due = [gtSimple(450,.08,89),gtSimple(350,.07,89)];
const t2value = [discountSimple(t2due[0],.0775,55),discountSimple(t2due[1],.075,55)];
addSolved(2,'tiente','Ngân hàng trung ương mua lại tín phiếu',18,[
  stepField('Số ngày từ phát hành đến đáo hạn',89,'Lấy 09/10 trừ 12/07.','ngày'),
  stepField('Số ngày còn lại khi mua lại',55,'Lấy 09/10 trừ 15/08.','ngày'),
  ...t2value.map((x,i)=>billionField(`Tiền thanh toán cho ${'MN'[i]}`,x,'Tính tiền ở ngày đáo hạn theo lãi suất phát hành, sau đó chiết khấu 55 ngày theo lãi suất trúng thầu bán.')),
],['Từ ngày phát hành đến đáo hạn là 89 ngày. Từ ngày mua lại đến đáo hạn là 55 ngày.',`Giá trị đáo hạn M và N lần lượt là ${t2due.map(x=>vi(x,4)).join(' và ')} tỷ đồng.`, `Chia từng khoản cho 1 + lãi suất mua lại × 55/365, được ${t2value.map(x=>vi(x,4)).join(' và ')} tỷ đồng.`],{notice:'Bản chấm dùng số ngày chênh lệch thực tế và năm 365 ngày. Đáp số in của ngân hàng N không cùng thang với mệnh giá 350 tỷ của đề.'});

const t3 = discountSimple(300,.07,56);
addSolved(3,'tiente','Định giá tín phiếu tại ngày bán',19,[stepField('Số ngày còn lại',56,'Tính chênh lệch từ 25/10 tới 20/12.','ngày'),billionField('Giá lô tín phiếu',t3,'Lấy 300 chia cho 1 + 7% × 56/365.')],['Từ 25/10 tới 20/12 có 56 ngày. Đề không cho lãi danh nghĩa riêng nên lấy 300 tỷ làm giá trị ngày đáo hạn.',`Giá ngày bán = 300/(1 + 0,07×56/365) ≈ ${vi(t3,4)} tỷ.`]);

const t4due = gtSimple(400,.07,250);
const t4 = discountSimple(t4due,.08,163);
addSolved(4,'tiente','Tín phiếu trả gốc và lãi khi đáo hạn',19,[billionField('Giá trị khi đáo hạn',t4due,'Cộng lãi 7% theo toàn bộ 250 ngày kể từ lúc phát hành.'),stepField('Số ngày còn lại',163,'Tính 25/11 trừ 15/06.','ngày'),billionField('Giá ngày 15/06',t4,'Chiết khấu giá trị đáo hạn theo 8% trong 163 ngày.')],['Từ 20/03 đến 25/11 là 250 ngày. Giá trị đáo hạn = 400×(1 + 7%×250/365).',`Từ 15/06 đến 25/11 là 163 ngày. Chia giá trị đáo hạn cho 1 + 8%×163/365, được ${vi(t4,4)} tỷ.`]);

const t5due = [305.8603,203.7808];
const t5values = [discountSimple(t5due[0],.0725,46),discountSimple(t5due[1],.07,46)];
addSolved(5,'tiente','Định giá hai lô khi đã bổ sung dữ kiện','19-20',[
  stepField('Tổng mệnh giá hai lô',500,'Cộng mệnh giá 300 và 200.','tỷ đ'),...
  t5values.map((value,i)=>billionField(`Giá ngày mua lại của ${['BIDV','Đông Á'][i]}`,value,'Lấy giá trị đáo hạn đã bổ sung chia cho 1 + lãi suất trúng thầu × 46/365.')),
],['Ảnh đề cho mệnh giá từng lô và lãi suất mua lại. Để tính được giá trị đáo hạn độc lập còn cần lịch đáo hạn và lãi suất phát hành.',`Với dữ kiện bổ sung của bài luyện, BIDV dùng 305,8603/(1 + 7,25%×46/365) ≈ ${vi(t5values[0],4)} tỷ.`,`Đông Á dùng 203,7808/(1 + 7%×46/365) ≈ ${vi(t5values[1],4)} tỷ.`],{notice:'Bản in thiếu ngày đáo hạn và lãi suất phát hành. Ô chấm dùng dữ kiện bổ sung suy từ cặp đáp số sách, theo thang tỷ đồng: 46 ngày còn lại, giá trị đáo hạn 305,8603 tỷ và 203,7808 tỷ. Đây là một phiên bản đủ dữ kiện để luyện phép chiết khấu.'});

const t6 = 384/1.0775**(927/365);
addSolved(6,'tiente','Giá trị công trái tại ngày giao dịch',20,[billionField('Giá trị đáo hạn với lãi đơn',384,'Nhân 300 với 1 + 7%×4.'),stepField('Số ngày còn lại đến 02/05/2018',927,'Hạn 4 năm tính từ 02/05/2014. Dùng ngày mua lại 18/10/2015.','ngày'),billionField('Giá tại ngày giao dịch',t6,'Chia 384 cho (1 + 7,75%) mũ 927/365.')],['Đề mô tả trả gốc và lãi một lần và không yêu cầu nhập lãi vào gốc. Theo lãi đơn, khoản đáo hạn = 300×(1 + 0,07×4) = 384 tỷ.','Ngày đáo hạn theo kỳ hạn bốn năm là 02/05/2018. Chiết khấu khoản đáo hạn 927 ngày.',`Giá = 384/(1,0775)^(927/365) ≈ ${vi(t6,4)} tỷ.`],{notice:'Bài chấm theo ngày đáo hạn 02/05/2018 suy từ đề và phương án lãi đơn. Đáp số in có mốc chiết khấu khác.'});

const t7due = 500*1.0775**3;
const t7 = t7due/1.0825**(416/365);
addSolved(7,'tiente','Công trái lãi nhập gốc hằng năm','20-21',[billionField('Giá trị khi đáo hạn',t7due,'Dùng lãi kép ba năm theo lãi suất 7,75%.'),stepField('Số ngày từ 12/03/2016 tới 02/05/2017',416,'Đếm đến đúng ngày đáo hạn.','ngày'),billionField('Giá tại ngày giao dịch',t7,'Chiết khấu giá trị đáo hạn theo 8,25% trong 416/365 năm.')],['Giá trị đáo hạn = 500×1,0775³.',`Còn 416 ngày. Giá ngày mua lại = giá trị đáo hạn/(1,0825)^(416/365) ≈ ${vi(t7,4)} tỷ.`]);

const fx8 = {gbpBid:1.5533*1.6875,gbpAsk:1.5543*1.6885,usdBid:112.34/114.79,usdAsk:112.40/114.72};
const quoteField = (label,value,tip,digits=4) => stepField(label,value,tip,'báo giá',digits,0.00008);
addSolved(8,'ngoaihoi','Tỷ giá chéo và chênh lệch giá',21,[
  quoteField('GBP/HKD mua chéo',fx8.gbpBid,'Bán GBP sang USD theo bid; bán USD sang HKD theo bid.'),quoteField('GBP/HKD bán chéo',fx8.gbpAsk,'Để mua GBP bằng HKD, dùng hai giá bán liên tiếp.'),
  quoteField('USD/EUR mua chéo',fx8.usdBid,'Bán USD lấy JPY theo bid; mua EUR bằng JPY theo ask.'),quoteField('USD/EUR bán chéo',fx8.usdAsk,'Dùng ask USD/JPY chia bid EUR/JPY.'),
  pickStep('Ở cặp GBP/HKD, mua GBP ở đâu rẻ hơn?', ['Tuyến Mỹ – Hồng Kông','London'],'Tuyến Mỹ – Hồng Kông','So giá bán chéo với giá mua trực tiếp của London.'),
  pickStep('Ở cặp EUR/USD, mua EUR ở đâu rồi bán chéo?', ['Paris','Tuyến New York – Tokyo'],'Paris','So ask EUR/USD ở Paris với bid EUR/USD suy từ New York và Tokyo.'),
],['Hai tỷ giá nối cùng chiều thì nhân. GBP/HKD chéo = (1,5533×1,6875)/(1,5543×1,6885) ở hai phía, tức khoảng 2,6212 / 2,6244.','USD/EUR chéo = 112,34/114,79 ở phía mua và 112,40/114,72 ở phía bán. Kết quả nhỏ hơn 1. Cặp EUR/USD là nghịch đảo, đồng thời đổi chỗ hai phía.','Mua GBP qua Mỹ – Hồng Kông rồi bán tại London vì 2,6244 < 2,6250. Mua EUR tại Paris giá 1,0204 USD rồi bán chéo theo bid EUR/USD khoảng 1,0206.'],{notice:'Ô chấm theo đúng chiều USD/EUR ghi ở câu hỏi. Đáp số in 1,0206/18 tương ứng với chiều EUR/USD.'});

const fx9i = 1e5/1.2070*8.5015;
const fx9ii = 5e5/(1.7365*1.1874);
addSolved(9,'ngoaihoi','Đổi USD sang HKD và mua GBP bằng CHF',22,[
  stepField('EUR nhận được khi bán 100.000 USD',1e5/1.2070,'Dùng ask EUR/USD vì khách đang mua EUR.','EUR',2,.15),
  stepField('HKD nhận được',fx9i,'Nhân EUR nhận được với bid EUR/HKD 8,5015.','HKD',2,1),
  stepField('GBP mua được',fx9ii,'Chia 500.000 CHF cho ask USD/CHF rồi chia ask GBP/USD.','GBP',2,3),
],['USD → EUR → HKD. Mua EUR theo ask 1,2070 rồi bán EUR theo bid 8,5015.',`Thu khoảng ${vi(fx9i,2)} HKD.`, `CHF → USD → GBP. Chia lần lượt cho ask 1,1874 và 1,7365, nhận khoảng ${vi(fx9ii,2)} GBP.`]);

const fx10 = [['EUR','Giảm'],['SGD','Tăng'],['JPY','Tăng'],['GBP','Tăng'],['HKD','Tăng'],['NZD','Tăng'],['CAD','Giảm']];
addSolved(10,'ngoaihoi','Đọc chiều tỷ giá trước khi so sánh',22,fx10.map(([currency,value])=>pickStep(`${currency} theo quy ước ghi trên bài`,['Tăng','Giảm'],value,currency==='JPY'?'JPY ở mẫu của USD/JPY: số JPY đổi được giảm thì JPY mạnh lên.':'So giá giữa hai ngày theo đúng chiều niêm yết dùng trong bài.')),
['Dùng giá giữa mua và bán để so sánh. Khi mức USD trên một đơn vị ngoại tệ tăng thì ngoại tệ tăng giá theo USD.','Hàng JPY là số JPY trên một USD. Mức 111,7 giảm xuống khoảng 102,3 nghĩa là một USD đổi được ít JPY hơn, nên JPY tăng giá.','Bài luyện lần lượt đọc EUR, SGD, GBP, HKD, NZD và CAD theo chiều USD trên ngoại tệ vì bản in không ghi rõ cặp ở từng hàng. Nếu đổi quy ước yết giá của một hàng, cần đảo kết luận hàng đó.'],{notice:'Đề chỉ ghi ký hiệu từng đồng. Ô chấm công khai giả định: hàng JPY đọc theo USD/JPY; sáu hàng còn lại đọc theo số USD trên một đơn vị ngoại tệ.'});

const fx11eur = 25e6/115.65;
const fx11usd = (3.5e6+fx11eur)*1.1929-4.2e6;
addSolved(11,'ngoaihoi','Thu nhập ngoại tệ của doanh nghiệp quy về VND',23,[
  stepField('EUR đổi từ 25 triệu JPY',fx11eur,'Khách dùng JPY mua EUR: chia giá bán EUR/JPY 115,65.','EUR',2,.1),
  stepField('USD còn lại sau khoản phải trả',fx11usd,'Đổi tất cả EUR theo bid EUR/USD 1,1929, rồi trừ 4,2 triệu USD.','USD',2,.1),
  billionField('VND còn lại',fx11usd*21145/1e9,'Bán USD còn lại theo giá mua USD/VND 21.145.'),
],['JPY → EUR dùng giá bán EUR/JPY 115,65. Cộng với 3,5 triệu EUR.',`Đổi EUR sang USD theo 1,1929 rồi trả 4,2 triệu USD. Còn khoảng ${vi(fx11usd,2)} USD.`,`Bán số USD đó theo 21.145 đ, thu khoảng ${vi(fx11usd*21145/1e9,4)} tỷ đồng.`],{notice:'Đáp số in khác phép quy đổi theo đúng ba tỷ giá của đề. Các ô dùng dữ kiện gốc và chiều mua/bán được nêu trong lời giải.'});

addSolved(14,'sosach','Mua lại cổ phiếu và quyền sở hữu','25-26',[
  shareField('Số cổ phiếu còn lưu hành',475000,'Trừ 25.000 mua lại từ 500.000 đã phát hành.'),
  percentField('Tỷ lệ của A trước mua lại',.95,'Chia 4.750 cho 500.000.'),percentField('Tỷ lệ của A sau mua lại',1,'Số của A không đổi, mẫu số giảm còn 475.000.'),
  stepField('Giá trị sổ sách trước mua lại',16000,'Tài sản 11.000 triệu trừ nợ 3.000 triệu, chia số cổ phiếu trước mua lại.'),
  stepField('Giá trị sổ sách sau mua lại',7650e6/475000,'Trừ 350 triệu tiền mua lại khỏi tài sản ròng rồi chia 475.000.'),
],['Còn 500.000 − 25.000 = 475.000 cổ phiếu. A giữ nguyên 4.750 nên tỷ lệ tăng từ 0,95% lên 1%.','Trước giao dịch vốn cổ đông thường bằng 8.000 triệu. Mỗi cổ phiếu là 16.000 đ.','Sau giao dịch còn 7.650 triệu cho 475.000 cổ phiếu, khoảng 16.105 đ/CP.']);

addSolved(15,'sosach','Chia cổ tức bằng cổ phiếu','26-27',[
  shareField('Số cổ phiếu mới dùng để chia',30000,'Tính 10% của 300.000 đang lưu hành.'),
  stepField('Giá trị sổ sách trước chia',14000,'Dùng tổng vốn chủ 4.200 triệu, không chỉ vốn góp.'),
  stepField('Giá trị sổ sách sau chia',4200e6/330000,'Cổ tức bằng cổ phiếu chuyển khoản mục nội bộ, vốn chủ tổng giữ nguyên.'),
  percentField('Quyền sở hữu của A trước chia',1,'Chia 3.000 cho 300.000.'),percentField('Quyền sở hữu sau chia',1,'Cả số cổ phiếu của A và tổng số tăng cùng 10%.'),
],['300.000 × 10% = 30.000 cổ phiếu mới. Tổng sau chia là 330.000.','Vốn chủ 4.200 triệu không đổi. Mỗi cổ phiếu từ 14.000 đ giảm còn khoảng 12.727 đ.','A từ 3.000 lên 3.300 cổ phiếu, tỷ lệ vẫn 1%.']);

addSolved(16,'sosach','Phát hành thêm và cổ tức ưu đãi còn nợ','28-29',[
  shareField('Cổ phiếu ưu đãi lưu hành',25000,'Không có giao dịch mua lại cổ phiếu ưu đãi.'),shareField('Cổ phiếu thường lưu hành',450000,'Cộng 130.000 vào 320.000.'),
  stepField('Phần ưu đãi gồm vốn và cổ tức còn nợ',340,'Vốn 250 triệu + ba kỳ cổ tức 30 triệu.','triệu đ'),
  stepField('Giá trị sổ sách mỗi cổ phiếu thường',8760e6/450000,'Lấy tài sản ròng 9.100 triệu trừ 340 triệu rồi chia.'),
  percentField('Quyền sở hữu của B',100*12000/450000,'Chia 12.000 cho số cổ phiếu thường cuối kỳ.'),
],['Cổ phiếu thường cuối kỳ là 450.000, ưu đãi là 25.000. Tài sản ròng = 15.468 − 6.368 = 9.100 triệu.','Theo cách xử lý trong sách, tính 2 kỳ ưu đãi còn nợ trước N và kỳ N chưa trả. Phần ưu đãi 250 + 90 = 340 triệu.','Giá trị sổ sách là 8.760 triệu/450.000, khoảng 19.467 đ. Quyền sở hữu B khoảng 2,67%.'],{notice:'Phần chấm theo giả định của đáp số sách rằng cổ tức ưu đãi chưa trả được tích lũy.'});

addSolved(17,'sosach','Phát hành thêm từ lợi nhuận giữ lại','29-30',[
  shareField('Cổ phiếu ưu đãi lưu hành',15000,'Số ưu đãi không bị điều chỉnh bởi tỷ lệ chia cổ phiếu thường.'),shareField('Cổ phiếu thường lưu hành sau phát hành',975000,'Cứ hai cổ phiếu thường cũ có thêm một cổ phiếu.'),
  percentField('Tỷ lệ của C trước phát hành',2,'Chia 13.000 cho 650.000.'),percentField('Tỷ lệ của C sau phát hành',2,'C nhận thêm 6.500 cổ phiếu và số toàn công ty tăng cùng tỷ lệ.'),
  stepField('Giá trị sổ sách cổ phiếu thường',17308e6/975000,'Trừ 150 triệu vốn ưu đãi khỏi vốn chủ 17.458 triệu.'),
],['Phát hành thêm 325.000 cổ phiếu thường. Tổng cuối kỳ 975.000 thường và 15.000 ưu đãi.','C giữ 13.000/650.000 trước, 19.500/975.000 sau, đều 2%.','Giá trị một cổ phiếu thường = (17.458 − 150) triệu/975.000 ≈ 17.752 đ.']);

addSolved(18,'sosach','Mua lại cổ phiếu và tài sản ròng','30-31',[
  shareField('Cổ phiếu thường lưu hành sau mua lại',625000,'Trừ 75.000 đã mua lại từ 700.000.'),percentField('Tỷ lệ của A trước mua lại',.75,'5.250 chia 700.000.'),percentField('Tỷ lệ của A sau mua lại',.84,'5.250 chia số cổ phiếu cuối kỳ.'),stepField('Giá trị sổ sách ngày 30/09',14400,'Bảng cân đối đã lập sau ngày mua lại; không trừ tiền mua lại lần nữa.'),
],['700.000 − 75.000 = 625.000 cổ phiếu. A không bán nên tỷ lệ tăng từ 0,75% lên 0,84%.','Bảng ngày 30/09 cho tài sản ròng 13.000 − 4.000 = 9.000 triệu.','Chia 9.000 triệu cho 625.000, được 14.400 đ/CP.']);

function parseOrders(lines) {
  return lines.trim().split('\n').flatMap(line=>{
    const [raw, buyName, buyQty, sellName, sellQty] = line.trim().split(/\s+/);
    const price = /^(ATO|ATC)$/.test(raw) ? raw : Number(raw);
    return [buyName==='-'?null:[buyName,'buy',price,Number(buyQty)],sellName==='-'?null:[sellName,'sell',price,Number(sellQty)]].filter(Boolean);
  });
}

function addBookAuction(number,title,range,reference,lines,extra = null,options = {}) {
  const orders = parseOrders(lines);
  const result = matchBook(orders,reference,'book-only');
  const filled = (id,side='buy')=>result.fills.find(row=>row[0]===id&&row[1]===side)?.[2]??0;
  const related = extra ? extra(result,filled) : {fields:[],steps:[]};
  const label = (name,side)=>`Khối lượng ${side==='buy'?'mua':'bán'} của lệnh ${name}`;
  addSolved(number,'khop',title,range,[
    stepField('Giá khớp',result.price,'Chọn mức có min(lũy kế mua, lũy kế bán) lớn nhất. Nếu nhiều mức cùng kết quả, dùng giá tham chiếu theo cách của đề sách.'),
    shareField('Tổng số cổ phiếu khớp',result.match,'Lấy số nhỏ hơn giữa hai phía tại giá khớp.'),
    ...orders.map(([id,side])=>shareField(label(id,side),filled(id,side),side==='buy'?'Trừ phần đã cấp cho ATO/ATC và các lệnh mua giá cao hơn trước.':'Trừ phần đã cấp cho ATO/ATC và các lệnh bán giá thấp hơn trước.')),
    ...related.fields,
  ],auctionW(orders,result,reference),{prompt:'Dùng bảng dưới đây và đọc câu hỏi đầy đủ trong ảnh đề. Điền 0 cho lệnh không khớp. Các ô cuối kiểm tra yêu cầu riêng của bài.',tables:[orderBody(orders)],
    solutionTable:table(['Giá thử','Mua lũy kế','Bán lũy kế','Có thể khớp'],result.rows.map(r=>[vi(r.price),vi(r.buy),vi(r.sell),vi(r.match)])),
    notice:'Luyện theo quy ước khớp lệnh của đề sách cũ: xét các mức giá đặt trong sổ, ưu tiên ATO/ATC rồi giá và thứ tự. Chuyên đề KRX của lớp có bộ quy tắc riêng.',...options});
}

const valueOfTrade = r=>({fields:[stepField('Tổng giá trị giao dịch',r.price*r.match,'Lấy giá khớp nhân số cổ phiếu khớp. Chỉ đếm một phía.')],steps:[`Giá trị giao dịch = ${vi(r.price)} × ${vi(r.match)} = ${money(r.price*r.match)}.`]});

addBookAuction(21,'Giá mở cửa và tổng giá trị giao dịch','33-34',17100,`
ATO - 0 B1 1000
17000 A1 500 - 0
17100 A2 1200 B2 800
17200 A3 700 B3 1000
17400 A4 1600 B4 600
17500 A5 500 B5 1100
17600 A6 700 B6 700`,valueOfTrade);

addBookAuction(22,'Giá mở cửa với ATO ở hai phía','34-35',22500,`
ATO C1 300 A1 900
26000 A3 1000 D2 2000
25000 A2 700 C4 300
24000 B1 1600 B2 600
23000 - 0 A4 700
22000 C3 1000 D6 900
21000 D1 300 A7 1200
20000 C2 1200 B4 600`);

addBookAuction(23,'Kiểm tra lệnh bán của nhà đầu tư A','36-37',30100,`
ATO 1 600 1 900
30000 2 3300 2 1000
30100 3 2100 3 2500
30200 4 1200 4 700
30300 5 1700 5 2500
30400 6 1300 6 2100
30500 7 1400 7 3700`,(r,filled)=>({fields:[shareField('Số cổ phiếu nhà đầu tư A bán được',filled('2','sell'),'Lệnh bán giá 30.000 tương ứng lệnh bán số 2.')],steps:[`Lệnh bán số 2 ở 30.000 đ được xếp trước các lệnh bán giá cao hơn. Nhà đầu tư A bán được ${vi(filled('2','sell'))} cổ phiếu.`]}));

addBookAuction(24,'Khớp lệnh và tiền B phải trả','37-38',29500,`
ATO A1 5000 B2 4500
29000 A3 3500 B4 3200
29100 A2 7200 B6 3100
29200 A4 4100 B1 3900
29300 A5 2500 B3 5400
29400 A8 3200 B5 2700
29500 A7 4000 B8 4600`, (r,filled)=>({fields:[...valueOfTrade(r).fields,stepField('Số tiền B trả cho người bán',r.price*filled('A8'),'Nhân lượng khớp của A8 với giá thực hiện, chưa cộng phí.')],steps:[...valueOfTrade(r).steps,`A8 khớp ${vi(filled('A8'))} cổ phiếu, nên B trả ${money(r.price*filled('A8'))}.`]}));

addBookAuction(25,'Khớp lệnh kết hợp giá trị sổ sách','38-40',20000,`
ATO 1 1000 4 1500
20300 - 0 7 2000
20200 7 5000 1 3500
20100 4 3500 2 4000
20000 5 5500 - 0
19900 2 3000 3 6000
19800 6 9000 5 8500
19700 - 0 6 8000
19600 3 6000 - 0`,(r,filled)=>({fields:[shareField('Số cổ phiếu ông A mua được',filled('5'),'Lệnh 5 có giá giới hạn 20.000 đ và nằm trong bảng.'),stepField('Giá trị sổ sách mỗi cổ phiếu thường',(5372-1352-330)*1e6/140000,'Vốn ưu đãi 300 triệu và một kỳ nợ cổ tức 30 triệu; còn 140.000 cổ phiếu thường.')],steps:[`Mức 20.000 đ của ông A ứng với lệnh mua 5, khớp ${vi(filled('5'))} cổ phiếu.`,'Tài sản ròng 4.020 triệu. Trừ 330 triệu thuộc ưu đãi rồi chia 140.000, ra khoảng 26.357 đ/CP.']}));

addBookAuction(26,'Giá mở cửa và phí môi giới','40-41',24700,`
ATO A1 5000 B8 2000
25100 A3 2550 - 0
24900 A2 1550 B2 3050
24600 A6 1050 B4 5050
24500 A7 2300 B5 1050
24200 A5 1500 B7 1000
24700 A4 750 - 0
25200 - 0 B1 1000
24800 - 0 B6 2000
25000 - 0 B3 1050`,(r,filled)=>({fields:[...valueOfTrade(r).fields,stepField('Tiền A trả gồm phí',1000*r.price*1.004,'Giá khớp × 1.000 × (1 + 0,4%).')],steps:[...valueOfTrade(r).steps,`Lệnh của nhà đầu tư A nằm trong lượng đặt tại 25.100 đ được thực hiện. Chi phí cả phí là ${money(1000*r.price*1.004)}.`]}));

addBookAuction(27,'Phân bổ lệnh khớp một phần','41-42',15100,`
14700 1 5000 - 0
ATO 3 7000 6 5400
14900 5 5800 - 0
15200 2 3500 5 3000
15100 4 6200 3 6000
15000 6 7000 1 6600
14800 7 3250 2 5500
14600 - 0 4 4000`,valueOfTrade);

const d28 = dividendValue(1500,3,[0,0,0],.05,.10);
addBookAuction(28,'Giá đóng cửa và định giá cổ phiếu','42-44',56500,`
54500 1 2000 2 7500
ATC 3 5400 6 2500
55000 5 4600 1 1500
55500 2 3500 5 3500
57000 4 6550 4 4500
58500 6 8500 - 0
54000 7 3450 - 0
56500 - 0 3 5450`,(r,filled)=>({fields:[shareField('Khối lượng lệnh A được mua',Math.min(500,filled('4')),'A đặt mua 500 CP tại giá trong lệnh mua số 4.'),stepField('Giá trị nội tại ngày 01/01/N',d28.value,'Ba cổ tức giữ nguyên. Tính giá cuối năm 3 bằng D4/(10%−5%) rồi chiết khấu.'),pickStep('Giá thị trường so với ước định',['Cao hơn','Thấp hơn','Bằng'],r.price>d28.value?'Cao hơn':'Thấp hơn','So giá khớp với giá trị nội tại.')],steps:['A được mua đủ 500 cổ phiếu nằm trong lệnh 4.','Cổ tức các năm N, N+1, N+2 đều 1.500 đ. Dòng năm N+3 là 1.575 đ.',`Chiết khấu ba cổ tức và giá cuối năm thứ ba, được ${money(d28.value)}, thấp hơn giá thị trường.`]}));

addBookAuction(29,'Ưu tiên thời gian ở cùng giá','44-45',40500,`
ATO 1 600 1 900
40000 2 8300 2 1470
40100 3 4150 3 8570
40200 4 3200 4 1700
40300 5 6360 5 3700
40400 6 3190 6 2100
40500 7 5480 7 6700
40600 8 2010 - 0`,(r,filled)=>{
  const q=filled('5');
  return {fields:[shareField('Số lượng 5A khớp',Math.min(1700,q),'Lệnh A vào trước B và C.'),shareField('Số lượng 5B khớp',Math.min(2560,Math.max(0,q-1700)),'Trừ phần đã cấp cho 5A.'),shareField('Số lượng 5C khớp',Math.max(0,q-4260),'C chỉ nhận phần còn sau A và B.')],steps:[`Lệnh gộp số 5 khớp ${vi(q)}. Phân bổ 1.700 cho A, 2.560 cho B và 800 còn lại cho C theo giờ vào lệnh.`]};
});

addBookAuction(30,'Khớp một phần và giữ lệnh trong ngày','45-47',36600,`
ATO 1 500 1 1200
36900 2 5780 2 3690
36800 3 3500 3 7200
36700 4 3250 - 0
36500 5 9320 4 5720
36200 6 6800 5 2800
36100 7 2740 6 800
36000 8 1280 - 0`,(r,filled)=>{
  const q=filled('4');
  return {fields:[shareField('Lệnh X khớp bao nhiêu',Math.min(q,1000),'X vào lúc 9:05, trước Y.'),shareField('Lệnh Y khớp bao nhiêu',Math.max(q-1000,0),'Y chỉ nhận phần dư khi X đã khớp đủ.'),pickStep('Phần LO chưa khớp xử lý tiếp',['Giữ cho đợt khớp sau trong ngày','Hủy toàn bộ ngay'],'Giữ cho đợt khớp sau trong ngày','Đề cho LO có hiệu lực trong ngày.')],steps:[`Tại mức giá chọn, lệnh 4 khớp ${vi(q)}. X nhận phần này vì vào trước; Y chưa khớp. Phần LO còn lại chờ đợt 14:45 nếu không bị hủy.`]};
});

addBookAuction(31,'Giá mở cửa và giao dịch của B','47-48',29500,`
29000 A3 3500 B4 3200
29100 A2 7200 B6 3100
29200 A4 4100 B1 3900
29300 A5 2500 B3 5400
29400 A1 3200 B5 2700
29500 A7 4000 B2 4600
ATO - 0 B7 2500`,(r,filled)=>({fields:[...valueOfTrade(r).fields,stepField('Tiền ông B mua theo lệnh A1',r.price*filled('A1'),'Dùng giá khớp, không dùng mức giá giới hạn A1.')],steps:[...valueOfTrade(r).steps,`A1 khớp ${vi(filled('A1'))} cổ phiếu, trả ${money(r.price*filled('A1'))} trước phí.`]}));

const t34a=bondPrice(1e6,90000,5,.12)-890000;
const t34b=750000/1.12**5-410000;
addSolved(34,'traiphieu','So sánh hai phương án bằng NPV','49-50',[
  stepField('NPV của trái phiếu A',t34a,'Chiết khấu năm coupon 90.000 đ và gốc một triệu theo 12%, trừ giá 890.000 đ.'),
  stepField('NPV của trái phiếu B',t34b,'Chiết khấu 750.000 đ ở năm thứ 5, rồi trừ giá phát hành 410.000 đ.'),
  pickStep('Phương án có NPV cao hơn',['A','B'],'B','So giá trị tăng thêm so với số tiền bỏ ra, vì hai khoản đầu tư có chi phí khác nhau.'),
],['A còn 5 coupon 90.000 đ và nhận lại gốc một triệu ở kỳ cuối. B nhận một lần 750.000 đ sau 5 năm.',`Tính hiện giá theo 12% rồi trừ giá phải trả. NPV A ≈ ${money(t34a)}, NPV B ≈ ${money(t34b)}.`,`Theo tiêu chí NPV của bài, chọn B.`]);

const t37buy=bondPrice(100000,12000,3,.10), t37sale=bondPrice(100000,12000,2,.10);
addSolved(37,'traiphieu','Một năm nắm giữ khi lãi suất đổi',51,[
  percentField('YTM lúc phát hành',12,'Giá phát hành bằng mệnh giá và trả coupon hằng năm.'),stepField('Giá đầu năm thứ ba',t37buy,'Còn 3 kỳ coupon, chiết khấu 10%.'),stepField('Giá bán đầu năm thứ tư',t37sale,'Sau một năm còn 2 kỳ coupon.'),
  percentField('Lãi suất hiện hành',100*12000/t37buy,'Coupon năm chia giá mua.'),percentField('Lời hoặc lỗ vốn (%)',100*(t37sale-t37buy)/t37buy,'Lấy giá bán trừ giá mua trước khi chia giá mua.'),percentField('Lãi suất kỳ hạn (%)',100*(12000+t37sale-t37buy)/t37buy,'Cộng coupon vừa nhận vào chênh lệch giá.'),
],['Lúc phát hành giá bằng mệnh giá nên YTM bằng lãi suất coupon 12%.',`Giá còn 3 kỳ theo 10% khoảng ${money(t37buy)}. Một năm sau còn 2 kỳ, giá khoảng ${money(t37sale)}.`,`Coupon 12.000 đ chia giá mua là lãi suất hiện hành. Giá bán thấp hơn giá mua tạo lỗ vốn. Cộng coupon rồi chia giá mua cho mức sinh lời kỳ hạn 10%.`]);

const t38sale=110000/1.09;
addSolved(38,'traiphieu','Hoàn vốn của A và giá bán sau một năm của B','51-52',[
  percentField('IRR của A',percent(irr(101000,[10000,10000,106500])),'Lập các dòng tiền 10.000, 10.000, 106.500.'),stepField('Giá B bán sau khi giữ một năm',t38sale,'Người mua cuối cùng còn một dòng tiền 110.000 đ sau một năm.'),
  percentField('Lãi suất hiện hành của B',100*10000/96500,'Chia coupon cho giá B mua 96.500.'),percentField('Tỷ lệ lời vốn của B',100*(t38sale-96500)/96500,'Chỉ lấy chênh lệch giá, chia 96.500.'),percentField('Lãi suất kỳ hạn của B',100*(10000+t38sale-96500)/96500,'Cộng chênh lệch giá với coupon.'),
],['A bỏ 101.000 đ và nhận 10.000, 10.000, cuối cùng 106.500 đ. Đặt PV của ba dòng bằng giá mua để tìm IRR.',`Sau khi giữ thêm một năm, B bán trái phiếu còn đúng một kỳ. Giá bán = 110.000/1,09 ≈ ${money(t38sale)}.`,`Tách coupon 10.000 đ khỏi lời vốn ${money(t38sale-96500)}. Chia từng khoản cho 96.500 rồi cộng hai tỷ suất để ra sinh lời kỳ hạn.`]);

addSolved(39,'traiphieu','Lãi suất hiện hành và IRR theo giá bán',52,[
  stepField('Coupon hằng năm',60000,'Nhân 500.000 với 12%.'),percentField('Lãi suất hiện hành',100*60000/510000,'Chia coupon cho giá thị trường 510.000.'),percentField('IRR theo dự tính của A',percent(irr(510000,[60000,60000,585000])),'Năm thứ ba cộng coupon và 525.000 đ giá bán.'),
],['Coupon là 60.000 đ, nên lãi suất hiện hành = 60.000/510.000.','Sau ba kỳ nhận 60.000, 60.000 và 585.000 đ. Tìm lãi suất làm PV của các khoản thu bằng 510.000 đ.']);

const t40five=bondPrice(200000,24000,3,.14);
addSolved(40,'traiphieu','Định giá đầu năm 4 và đầu năm 5',53,[
  stepField('Giá đầu năm 4 tại 12%',200000,'Còn bốn kỳ và tỷ suất chiết khấu bằng tỷ suất coupon.'),stepField('Giá đầu năm 5 tại 14%',t40five,'Còn ba kỳ; cuối kỳ thứ ba cộng 200.000 đ gốc.'),pickStep('Có mua với giá 195.000 đ?',['Có','Không'],'Không','So giá ước định theo 14% với giá phải trả.'),
],['Đầu năm 4 còn bốn kỳ. Coupon 24.000 đ tương ứng 12% mệnh giá, đúng bằng suất chiết khấu, nên giá bằng 200.000 đ.',`Đầu năm 5 giảm còn ba kỳ. Chiết khấu 24.000, 24.000 và 224.000 đ theo 14% cho ${money(t40five)}. Thấp hơn giá mua 195.000 đ.`]);

addSolved(41,'traiphieu','Công trái trả toàn bộ lãi cuối kỳ','53-54',[
  stepField('Số tiền nhận khi đáo hạn',150000,'Cộng 5 năm lãi đơn vào 100.000 đ gốc.'),percentField('Lãi suất hoàn vốn năm tại lúc phát hành',100*(1.5**.2-1),'Tìm i thỏa 100.000(1+i)^5 = 150.000.'),stepField('Giá sau hai năm tại lãi suất 8%',150000/1.08**3,'Chiết khấu một khoản còn ba năm.'),
],['Theo lãi đơn, khoản nhận sau 5 năm là 100.000 × (1 + 5×10%) = 150.000 đ.','Tỷ lệ hoàn vốn hiệu dụng một năm là (150.000/100.000)^(1/5) − 1.',`Sau hai năm còn ba năm đến đáo hạn. Giá = 150.000/1,08³ ≈ ${money(150000/1.08**3)}.`],{notice:'Bản chấm dùng giả định lãi danh nghĩa được cộng theo lãi đơn vì đề chỉ cho một khoản lãi trả cuối kỳ.'});

const t43sum=valueAtEnd(10000,.08,3);
addSolved(43,'traiphieu','Giữ tới đáo hạn và tái đầu tư coupon',54,[
  stepField('Tích lũy ba khoản coupon ở ngày đáo hạn',t43sum,'Hai coupon đầu sinh thêm lãi lần lượt hai năm và một năm.'),stepField('Tổng cả gốc và lãi ở cuối kỳ',100000+t43sum,'Cộng 100.000 gốc vào số coupon đã tích lũy.'),
],['Đã trả 7 trên 10 kỳ nên còn 3 coupon, mỗi kỳ 10.000 đ.','Quy về ngày đáo hạn: 10.000 × (1,08² + 1,08 + 1) = 32.464 đ.',`Cộng 100.000 đ gốc, tổng tiền thu là ${money(100000+t43sum)}.`],{notice:'Câu hỏi yêu cầu số tiền thu. Bản chấm dùng dòng tiền đề cho; dòng đáp số in chỉ nêu YTM.'});

const ratioField=(label,value,tip)=>stepField(label,value,tip,'lần',2,.025);
const compareBuy=(value,market)=>pickStep('Có mua theo tiêu chí của bài?',['Có','Không'],value>=market?'Có':'Không','So giá ước định với giá thị trường phải trả.');
const growthPrice=(d0,fast,slow,r)=>dividendValue(d0,fast.length,fast,slow,r).value;

addSolved(48,'cophieu','Cổ tức còn lại dành cho mỗi cổ phiếu thường','57-58',[
  shareField('Cổ phiếu thường cuối kỳ',475000,'500.000 − 75.000 mua lại + 50.000 bán khỏi cổ phiếu quỹ.'),stepField('Tổng cổ tức ưu đãi',50,'50.000 × 10.000 × 10%.','triệu đ'),stepField('Cổ tức mỗi cổ phiếu thường',2000,'Trừ 50 triệu khỏi một tỷ cổ tức rồi chia số cổ phiếu thường.'),
],['Số cổ phiếu thường đang lưu hành là 475.000.','Cổ đông ưu đãi nhận 50 triệu từ ngân sách cổ tức một tỷ. Cổ đông thường còn 950 triệu.','950 triệu/475.000 = 2.000 đ/cổ phiếu.']);

const eps49=3100;
addSolved(49,'cophieu','EPS, tỷ suất lợi tức và P/E','58-59',[
  stepField('EPS',eps49,'Lợi nhuận sau thuế trừ cổ tức ưu đãi, chia 50.000 cổ phiếu thường.'),percentField('Tỷ suất lợi tức cổ phần',100*1860/27000,'Cổ tức là 60% của EPS rồi chia cho giá 27.000.'),ratioField('P/E',27000/eps49,'Lấy 27.000 chia EPS, không chia cổ tức.'),
],['250 triệu × 80% = 200 triệu sau thuế. Ưu đãi nhận 22.500 × 10.000 × 20% = 45 triệu.','155 triệu/50.000 = 3.100 đ EPS. Cổ tức thường = 1.860 đ.','Tỷ suất cổ tức là 1.860/27.000; P/E là 27.000/3.100.']);

const d50=[2000*1.09,2000*1.09**2,2000*1.09**2*1.06];
const p50=pv(.16,[d50[0],d50[1],d50[2]+37000]);
addSolved(50,'cophieu','Giá hiện tại khi dự kiến bán sau ba năm',59,[stepField('Cổ tức năm thứ ba',d50[2],'Hai năm đầu tăng 9%, năm thứ ba tăng 6%.'),stepField('Giá cổ phiếu ước định',p50,'Chiết khấu D1, D2 và D3 + giá bán.'),compareBuy(p50,26000)],['Cổ tức 2.000 đ vừa trả là D₀. Hai năm đầu nhân 1,09 và năm thứ ba nhân 1,06.',`Năm 3 nhận cả cổ tức và 37.000 đ giá bán. Chiết khấu về hiện tại theo 16%, ra ${money(p50)}.`, 'Giá ước định cao hơn thị giá 26.000 đ theo giả định của bài.']);

const d51=1744,p51=d51*1.08/.05;
addSolved(51,'cophieu','Từ lợi nhuận đến cổ tức và giá bán','59-61',[
  stepField('Cổ tức thường của năm N',d51,'Tính 60% của lợi nhuận sau thuế còn lại sau 20 triệu ưu đãi.'),stepField('Giá ước định mỗi cổ phiếu',p51,'Dùng D1 = D0 × 1,08; chia 13%−8%.','đ',0,6),stepField('Giá trị ước định của 2.000 cổ phiếu',2000*p51,'Giá mỗi cổ phiếu nhân số cổ phiếu của nhà đầu tư.','đ',0,12000),
],['570 × 80% = 456 triệu đ. Trừ 20 triệu ưu đãi; cổ tức thường = 436 triệu × 0,6 /150.000 = 1.744 đ.','Tại mốc đầu năm sau, lấy D₁ = 1.744×1,08. Dùng mô hình Gordon với r 13%, g 8%.',`Giá một cổ phiếu ${money(p51)}. Giá trị 2.000 cổ phiếu ${money(2000*p51)}. Chấm có dung sai nhỏ cho số làm tròn trong sách.`]);

const p52=growthPrice(1500,[.05,.05,.05],.09,.15);
addSolved(52,'cophieu','Định giá cổ phiếu Quê Hương',61,[stepField('Cổ tức năm N+2',1500*1.05**3,'D₀ là cuối N−1; N+2 là kỳ thứ ba.'),stepField('Giá ước định đầu N',p52,'Tính giá cuối năm thứ ba rồi chiết khấu cùng ba cổ tức.'),compareBuy(p52,24000)],['Ba năm đầu D tăng 5%; sau đó tăng 9%. Giá cuối N+2 = D₍N+3₎/(15% − 9%).',`Quy giá cuối kỳ và ba cổ tức về đầu N, được khoảng ${money(p52)}. So với 24.000 đ để quyết định.`]);

addSolved(53,'cophieu','Định giá khi bán sau đúng một năm','61-62',[stepField('Cổ tức cuối năm thứ nhất',1590,'1.500 × 1,06.'),stepField('Giá ước định hôm nay',26500,'Cổ tức và giá bán cùng ở cuối năm nên cộng trước khi chiết khấu.')],['D₁ = 1.500 × 1,06 = 1.590 đ.','Cuối kỳ nhận 1.590 + 28.090 = 29.680 đ. Chia 1,12 = 26.500 đ hôm nay.']);

const p54=growthPrice(1000,[.12,.12,.12],.06,.15);
addSolved(54,'cophieu','Cổ tức qua hai giai đoạn',62,[stepField('Cổ tức cuối năm thứ ba',1000*1.12**3,'Nhân D₀ với 1,12 ba lần.'),stepField('Giá ước định hiện tại',p54,'Chiết khấu D₁–D₃ và P₃ theo 15%.')],['Cổ tức trong ba năm là 1.120; 1.254,4; 1.404,928 đ.','Từ năm 4 tăng đều 6%, nên P₃ = D₄/(0,15 − 0,06).',`PV ba cổ tức và P₃ cộng lại khoảng ${money(p54)}.`]);

const g55=(.12*36000-2400)/(36000+2400);
addSolved(55,'cophieu','Suy tăng trưởng từ giá cổ phiếu','62-63',[percentField('Tốc độ tăng cổ tức đều',100*g55,'Giải 36.000 = 2.400(1+g)/(0,12−g).'),stepField('Giá cuối năm thứ năm',36000*(1+g55)**5,'Giá tăng cùng tốc độ g khi giữ mô hình và suất yêu cầu.','đ',0,5)],['Đổi về phương trình bậc nhất: 36.000×(0,12−g) = 2.400×(1+g). Tìm được g = 5%.','Giá cuối năm thứ 5 là P₅ = 36.000×1,05⁵ ≈ 45.946 đ.']);

addSolved(56,'cophieu','P/E, hệ số chi trả và tỷ suất cổ tức',63,[ratioField('P/E',25500/2200,'EPS lấy 880 triệu chia 400.000.'),stepField('Hệ số chi trả cổ tức dạng số',438/880,'Lấy số tiền trả cho cổ đông thường chia lợi nhuận còn lại cho họ.','hệ số',3,.003),percentField('Tỷ suất lợi tức cổ phần',100*(438e6/400000)/25500,'Lấy cổ tức trên một cổ phiếu chia giá thị trường.')],['Lợi nhuận sau thuế 1.000 triệu. Chia cho ưu đãi 120 triệu, còn 880 triệu của cổ đông thường.','EPS = 2.200 đ; P/E = 25.500/2.200. Hệ số chi trả = 438/880.', 'DPS = 438 triệu/400.000 = 1.095 đ. Tỷ suất lợi tức = 1.095/25.500.']);

const eps57=(412e6*.8-20e6)/120000, d57=eps57*.6, p57=growthPrice(d57,[.10,.10],.06,.16);
addSolved(57,'cophieu','Kết hợp giá trị sổ sách, P/E và định giá','64-65',[
  stepField('Giá trị sổ sách một cổ phiếu thường',18500,'Vốn chủ 2.420 triệu trừ vốn ưu đãi 200 triệu, chia 120.000.'),ratioField('P/E',27000/eps57,'Trừ 20 triệu cổ tức ưu đãi khỏi lợi nhuận sau thuế rồi tính EPS.'),percentField('Tỷ suất lợi tức cổ phần',100*d57/27000,'Cổ tức mỗi CP là 60% của EPS.'),stepField('Giá ước định đầu N+1',p57,'Tăng D₀ 10% hai năm rồi 6% ổn định; chiết khấu theo 16%.'),
],['Cổ phiếu thường cuối năm 120.000; của cổ đông thường là 2.220 triệu vốn sổ sách, nên giá trị sổ sách 18.500 đ.',`EPS ≈ ${money(eps57)} và DPS ≈ ${money(d57)}. Chia giá 27.000 cho EPS để có P/E; chia DPS cho giá để có tỷ suất cổ tức.`,`Hai năm đầu D tăng 10%, sau đó 6%. PV của D₁, D₂ và P₂ cho giá khoảng ${money(p57)}.`]);

addSolved(58,'cophieu','Tốc độ tăng cổ tức và tỷ suất năm đầu','65-66',[percentField('Tăng trưởng cổ tức hằng năm',7,'Lấy D2/D1−1. Có thể kiểm tra tiếp D3/D2−1.'),percentField('Tỷ suất lợi tức cổ phần năm thứ nhất',5,'Lấy D1 1.070 đ chia giá mua 21.400 đ.')],['1.144,9/1.070 − 1 = 7%; 1.225,043/1.144,9 − 1 cũng bằng 7%.','Tỷ suất lợi tức cổ phần năm 1 = 1.070/21.400 = 5%.']);

addSolved(59,'cophieu','Hệ số chi trả, tỷ suất cổ tức và P/E','66-67',[stepField('Hệ số chi trả dạng số',.39,'DPS 1.200 chia EPS 400 triệu/130.000.','hệ số',2,.01),percentField('Tỷ suất cổ tức',100*1200/22200,'DPS chia thị giá 22.200.'),ratioField('P/E',22200/(400e6/130000),'Giá chia EPS, không chia cổ tức.')],['Còn 130.000 cổ phiếu thường. Lợi nhuận sau thuế 420 triệu trừ 20 triệu ưu đãi, còn 400 triệu.', 'EPS = 400 triệu/130.000, DPS = 12%×10.000 = 1.200 đ.','Lần lượt lấy DPS/EPS, DPS/22.200 và 22.200/EPS cho ba đại lượng.']);

const eps60a=(2.5e9-36e6)/1.5e6,eps60b=(2.5e9-324e6)/1.3e6;
addSolved(60,'cophieu','So sánh EPS của hai kế hoạch phát hành',67,[shareField('Số cổ phiếu thường mới của phương án 1',500000,'6 tỷ chia 12.000 đ.'),shareField('Số cổ phiếu ưu đãi mới của phương án 2',240000,'Cần huy động còn lại 2,4 tỷ bằng phát hành ưu đãi 10.000 đ.'),stepField('EPS phương án 1',eps60a,'Ưu đãi 30.000 cổ phiếu nhận 36 triệu; chia phần còn lại cho 1,5 triệu CP thường.'),stepField('EPS phương án 2',eps60b,'270.000 ưu đãi nhận 324 triệu; chia phần còn lại cho 1,3 triệu CP thường.'),pickStep('Phương án EPS lớn hơn',['Phương án 1','Phương án 2'],'Phương án 2','So hai EPS trước khi áp dụng hệ số chi trả.')],['Phương án 1 thêm 500.000 cổ phiếu thường. Phương án 2 thêm 300.000 thường và 240.000 ưu đãi.',`Trừ cổ tức ưu đãi rồi chia số cổ phiếu thường tương ứng. EPS 1 ≈ ${money(eps60a)}, EPS 2 ≈ ${money(eps60b)}.`,`Phương án 2 có EPS cao hơn trong giả định lợi nhuận hai phương án bằng nhau.`]);

const p64 = growthPrice(1200,[.12,.12,.12],.09,.14);
addSolved(64,'cophieu','Định giá Nhật Quang đầu năm N',69,[
  stepField('Cổ tức cuối N+2',1200*1.12**3,'Cuối N+2 là lần tăng 12% thứ ba.'),
  stepField('Giá ước định đầu năm N',p64,'Cộng giá trị hiện tại của ba cổ tức đầu và giá cuối N+2.'),
  compareBuy(p64,25000),
],['Cổ tức đã trả cuối N−1 là D₀. Nhân liên tiếp 1,12 để tìm cổ tức cuối N, N+1 và N+2.',
  'Từ cuối N+2, giá của các khoản sau đó là D₄/(14% − 9%), với D₄ = D₃ × 1,09.',
  `Đưa bốn khoản về đầu N theo 14%, được khoảng ${money(p64)}. Giá này cao hơn mức chào 25.000 đ.`]);

const eps65 = 284e6/65000;
addSolved(65,'cophieu','EPS, tỷ suất cổ tức và P/E của T&V','70-71',[
  shareField('Cổ phiếu thường còn lưu hành',65000,'75.000 đã phát hành trừ 10.000 mua lại.'),
  stepField('Cổ tức ưu đãi năm N',36,'30.000 × 10.000 × 12%. Đổi sang triệu đồng.','triệu đ'),
  stepField('EPS theo cách tính trong sách',eps65,'Chia lợi nhuận 284 triệu thuộc cổ đông thường cho 65.000.'),
  percentField('Tỷ suất lợi tức cổ phần',100*eps65*.6/55000,'Nhân EPS với 0,6 rồi chia cho 55.000.'),
  ratioField('P/E',55000/eps65,'Chia thị giá cho EPS.'),
],['Còn 65.000 cổ phiếu thường. Sau thuế còn 320 triệu, trừ 36 triệu ưu đãi còn 284 triệu.',
  `EPS theo số cổ phiếu lưu hành dùng trong sách ≈ ${money(eps65)}. DPS = EPS × 0,6 ≈ ${money(eps65*.6)}.`,
  'Tỷ suất cổ tức là DPS/55.000. P/E là 55.000/EPS.']);

const d66 = (1900e6*.8-18e6)*.7/900000;
const schedule66 = [.15,.15,.15,.13,.13];
const v66a = dividendValue(d66,5,schedule66,.05,.1,2);
const v66b = dividendValue(d66,5,schedule66,.05,.1,5);
addSolved(66,'cophieu','Định giá tại hai thời điểm tương lai','71-72',[
  stepField('Cổ tức gốc D₀ của một cổ phiếu thường',d66,'Trừ 18 triệu ưu đãi sau thuế, nhân 0,7 rồi chia cho 900.000.'),
  stepField('Cổ tức năm N+6',v66a.dividends[5]*1.05,'Nhân 1,15 ba lần, 1,13 hai lần rồi 1,05.'),
  stepField('Giá cuối N+2',v66a.value,'Từ cuối N+2 còn D₃, D₄ và D₅ + P₅.'),
  stepField('Giá cuối N+5',v66b.value,'Từ điểm này tăng đều 5%. Chia D₆ cho 10% − 5%.'),
],['Còn 900.000 cổ phiếu thường và cổ tức ưu đãi 18 triệu. D₀ = (1.900 triệu × 80% − 18 triệu) × 70% / 900.000.',
  'Lập dãy D₁ đến D₅. Tại cuối N+5 dùng D₆/(10% − 5%).',
  `Đưa D₃, D₄, D₅ và P₅ về cuối N+2 bằng số mũ 1, 2 và 3, được ${money(v66a.value)}.`],{solutionTable:divTable(v66a)});

const bv70 = 27.6e9/1700000;
const eps70 = (8640e6*.8-200e6)/1700000;
addSolved(70,'sosach','Giá trị sổ sách, cổ tức và P/E','75-77',[
  stepField('Vốn thuộc cổ đông thường cuối N',27600,'Vốn chủ 29.600 triệu trừ 2.000 triệu vốn ưu đãi.','triệu đ'),
  stepField('Giá trị sổ sách cuối N',bv70,'Chia 27.600 triệu cho 1.700.000 cổ phiếu.'),
  shareField('Số cổ phiếu thường sau cổ tức 10%',1870000,'Nhân 1.700.000 với 1,1.'),
  stepField('Giá trị sổ sách sau cổ tức bằng cổ phiếu',bv70/1.1,'Vốn thường giữ ở 27.600 triệu theo giả định chỉ chuyển mục vốn.'),
  percentField('Tỷ suất lợi tức nếu trả bằng tiền',100*(2550e6/1700000)/32400,'Từ quỹ cổ tức trừ 200 triệu ưu đãi trước.'),
  ratioField('P/E',32400/eps70,'Lấy 32.400 chia EPS sau thuế và sau cổ tức ưu đãi.'),
],['Tài sản ròng 41.600 − 12.000 = 29.600 triệu. Trừ vốn ưu đãi 2.000 triệu rồi chia số cổ phiếu thường.',
  'Cổ tức bằng cổ phiếu làm số cổ phiếu tăng lên 1.870.000. Trong phép so sánh của sách, giữ nguyên vốn thường 27.600 triệu.',
  'Quỹ cổ tức 2.750 triệu trừ 200 triệu cho ưu đãi còn 2.550 triệu. Chia cho 1,7 triệu cổ phiếu rồi cho 32.400 để tìm tỷ suất cổ tức.',
  'Để tìm P/E dùng lợi nhuận 8.640 triệu sau thuế và sau ưu đãi, thay cho quỹ cổ tức.']);

const hpr71 = 100*(1.09*1.11*1.10-1);
addSolved(71,'cophieu','Cổ tức tích lũy của cổ phiếu ưu đãi','77-78',[
  percentField('Tỷ suất cổ tức trên giá đầu năm N',8,'2.000 chia 25.000.'),
  percentField('Mức sinh lời trong N theo cổ tức năm N',4,'Cộng 2.000 với thay đổi giá −1.000 rồi chia 25.000.'),
  stepField('Cổ tức khất lại mỗi cổ phiếu',6000,'Ba năm chưa trả, mỗi năm 2.000.'),
  stepField('Tổng cổ tức khất lại',2400,'Nhân 6.000 đ với 400.000 cổ phiếu, đổi sang triệu đồng.','triệu đ'),
  percentField('Tổng tỷ suất ba năm khi tái đầu tư',hpr71,'Nhân ba hệ số 1,09 × 1,11 × 1,10 rồi trừ 1.'),
  stepField('Giá ước định của dòng cổ tức đều',2000/.095,'Cổ tức 2.000 đ đều mãi, chia cho 9,5%.'),
],['Mua đầu N 25.000 đ. Dùng cổ tức năm N là 2.000 đ, giá giảm còn 24.000 đ. Tỷ suất cổ tức là 8% và mức sinh lời là 4%.',
  'Cổ tức tích lũy còn nợ trong ba năm là 6.000 đ/CP, tổng cộng 2.400 triệu.',
  `Tái đầu tư toàn bộ thì nhân ba hệ số sinh lời, được ${vi(hpr71,2)}% trong 3 năm.`,
  'Định giá dòng cổ tức thường niên bằng 2.000/9,5%. Đề chưa ấn định ngày trả phần cổ tức quá hạn.']);

const p72 = 1800*1.06**3/(.12-.06);
addSolved(72,'sosach','Giá trị sổ sách tăng thêm và giá sau hai năm','78-79',[
  stepField('Giá trị vốn góp ban đầu mỗi cổ phiếu',20000,'Chia 4.000 triệu vốn góp cho 200.000 cổ phiếu.'),
  stepField('Giá trị sổ sách cuối N+3',25000,'Chia vốn chủ 5.000 triệu cho 200.000 cổ phiếu.'),
  stepField('Giá trị sổ sách tăng thêm mỗi cổ phiếu',5000,'Lấy 25.000 trừ 20.000.'),
  stepField('Giá ước định đầu N+6',p72,'Đầu N+6 nhận D năm N+6 sau đúng một năm. Chia cổ tức đó cho 12% − 6%.'),
],['Vốn góp ban đầu 4.000 triệu chia 200.000 là 20.000 đ/CP. Sau ba năm, vốn chủ 5.000 triệu nên giá trị sổ sách là 25.000 đ/CP.',
  'Mỗi cổ phiếu tăng 5.000 đ giá trị sổ sách. D cuối N+6 = 1.800 × 1,06³.',
  `Đầu N+6 lấy D cuối N+6 chia 0,06, được ${money(p72)}.`]);

addBookAuction(73,'Lệnh bán của B và định giá cổ phiếu H','80-81',24200,`
ATO 3 3500 2 5000
24900 4 10000 - 0
24800 - 0 6 6000
24700 7 9000 8 10000
24600 6 5000 - 0
24500 2 7500 - 0
24400 - 0 5 9000
24300 5 8500 3 8000
24200 1 6000 7 4000
24100 - 0 4 11000
24000 - 0 1 7000`,(result,filled)=>({
  fields:[shareField('Số cổ phiếu B bán được',filled('3','sell'),'Lệnh bán số 3, sau ATO và các giá bán thấp hơn.'),
    stepField('Giá ước định cổ phiếu H',23000,'Cổ tức 2.300 đ mỗi năm chia 10%.'),
    pickStep('Thị trường định giá thế nào so với giá ước định?',['Cao hơn','Bằng','Thấp hơn'],'Cao hơn','So giá khớp mở cửa với 23.000 đ.')],
  steps:[`B là lệnh bán số 3. Còn ${vi(filled('3','sell'))} cổ phiếu khớp được sau các lệnh ưu tiên hơn.`,
    `Giá ước định 2.300/10% = 23.000 đ. Giá khớp ${money(result.price)} cao hơn mức đó.`],
}));

const eps74 = (1240e6*.8-9e6)/100000;
const eps74NoConversion = ((1240e6-36e6)*.8-9e6)/80000;
addSolved(74,'cophieu','EPS trước và sau chuyển đổi trái phiếu','81-82',[
  shareField('Cổ phiếu thường mới do chuyển đổi',20000,'4.000 trái phiếu, mỗi trái phiếu đổi được 5 cổ phiếu.'),
  stepField('EPS thực tế sau chuyển đổi',eps74,'Dùng lợi nhuận báo cáo sau thuế, trừ 9 triệu ưu đãi và chia 100.000.'),
  stepField('EPS giảm so với giả định không chuyển đổi',eps74NoConversion-eps74,'Nếu chưa chuyển đổi, trừ lãi trái phiếu 36 triệu trước thuế rồi chia cho 80.000.'),
  ratioField('P/E thực tế năm N',41200/eps74,'Dùng EPS sau chuyển đổi.'),
  percentField('Tỷ suất lợi tức cổ phần',100*.5*eps74/41200,'Cổ tức trên một cổ phiếu bằng 0,5 × EPS thực tế.'),
],['Đổi 4.000 trái phiếu thành 20.000 cổ phiếu. Cả năm N có 100.000 cổ phiếu thường, cổ tức ưu đãi là 9 triệu.',
  `EPS thực tế = (1.240 triệu × 80% − 9 triệu)/100.000 = ${money(eps74)}.`,
  `Nếu giả định giữ nguyên khoản vay, lãi 36 triệu làm lợi nhuận trước thuế còn 1.204 triệu. Chia lợi nhuận sau thuế và ưu đãi cho 80.000, EPS ≈ ${money(eps74NoConversion)}.`,
  'P/E dùng thị giá 41.200 chia EPS thực tế. Tỷ suất cổ tức dùng 50% EPS thực tế chia thị giá.']);

const d75 = 1575e6*.8*.7/535500;
const p75 = dividendValue(d75,2,[.2,.2],.07,.12,1).value;
addBookAuction(75,'Khớp lệnh Hoàng Tiến và sinh lời một năm','82-85',35400,`
ATO A1 1000 B1 500
35200 A2 5000 - 0
35300 - 0 B3 12000
35400 A4 7000 B4 15500
35500 A5 13000 - 0
35600 A6 16000 B5 25000
35700 A7 5700 B6 5000
35800 A3 15300 B2 10000
35900 A8 12000 B7 7000`,result=>({
  fields:[stepField('Cổ tức D₀',d75,'Chia 1.575 triệu × 80% × 70% cho 535.500.'),
    stepField('Giá bán ước định sau một năm',p75,'P₂ = D₃/(12% − 7%). Lấy D₂ + P₂ chia 1,12.'),
    percentField('Mức sinh lời một năm',100*(d75*1.2+p75-result.price)/result.price,'Cộng cổ tức D₁ và giá bán, trừ giá mua rồi chia giá mua.')],
  steps:['Số cổ phiếu lưu hành là 535.500. D₀ lấy lợi nhuận sau thuế nhân tỷ lệ chi trả rồi chia 535.500.',
    `Từ cuối năm thứ nhất, dòng tiền còn lại gần nhất là D₂ cùng giá P₂. Chiết khấu chúng một kỳ, được P₁ ≈ ${money(p75)}.`,
    'Sinh lời một năm tính cả cổ tức D₁. D₀ là mức nền cho dự báo.'],
}));

const eps76 = 483e6/240000;
const p76 = eps76*.7*1.08**3/(.12-.08);
addBookAuction(76,'Giá đóng cửa, giá bán sau hai năm và P/E','85-87',19300,`
ATC 1 1000 1 1500
19800 2 12500 2 20000
19700 3 13000 3 12400
19600 4 10000 4 5600
19500 5 5500 5 17000
19400 6 7300 6 25000
19300 7 15700 - 0
19200 - 0 7 15500
19100 8 20000 - 0`,result=>({
  fields:[...valueOfTrade(result).fields,stepField('EPS cuối năm N',eps76,'Sau thuế còn 500 triệu, trừ 17 triệu ưu đãi rồi chia 240.000.'),
    stepField('Giá bán ước định cuối N+2',p76,'Tính D₃ = EPS × 0,7 × 1,08³; chia cho 12% − 8%.'),
    ratioField('P/E ngày 31/12/N',result.price/eps76,'Chia giá đóng cửa vừa tính cho EPS.')],
  steps:['Nhân giá đóng cửa với tổng khối lượng khớp để tìm giá trị giao dịch.',
    'Cổ phiếu thường còn 240.000. EPS = (500 − 17) triệu/240.000. D₀ bằng 70% EPS.',
    `Cuối N+2 dùng D₃, được P₂ ≈ ${money(p76)}. P/E dùng giá đã khớp chia EPS.`],
}));

const d77 = 350e6*.8*.6/95200;
const p77 = d77*1.08**3/(.14-.08);
addBookAuction(77,'Lệnh mua của A và định giá sau hai năm','87-89',30100,`
ATO - 0 1 1000
30500 7 10000 3 16000
30400 3 15000 6 18000
30300 5 20000 2 10000
30200 6 30000 7 15000
30100 4 15400 5 8000
30000 2 3600 4 21000
29900 1 2000 - 0`,()=>({
  fields:[shareField('Số cổ phiếu ông A mua được',5000,'Toàn bộ nhóm mua 30.300 đ khớp hết. Lệnh của A nằm trong nhóm đó.'),
    stepField('Cổ tức gốc D₀',d77,'350 triệu × 80% × 60% chia (100.000 − 4.800).'),
    stepField('Giá bán ước định sau hai năm',p77,'D₃ chia 14% − 8%.')],
  steps:['Nhóm mua 30.300 đ có 20.000 cổ phiếu và được khớp hết. A ở trong nhóm nên mua đủ 5.000.',
    `Tính D₀ trên 95.200 cổ phiếu. D₃ = D₀ × 1,08³ và P₂ = D₃/0,06 ≈ ${money(p77)}.`],
}));

const p78 = dividendValue(1500,2,[.15,.15],.06,.12,1).value;
addBookAuction(78,'Giá mở cửa, giá trị sổ sách và lợi suất','89-91',24300,`
ATO - 0 1 1500
24800 1 10000 2 17500
24700 2 14000 3 9500
24600 3 7500 4 4000
24500 4 11000 5 10000
24400 5 10000 - 0
24300 6 7000 6 11000
24200 7 1000 7 9000`,result=>({
  fields:[stepField('Giá trị sổ sách một cổ phiếu thường',15320,'Trừ 2.000 triệu nợ, 100 triệu vốn ưu đãi và 12 triệu cổ tức ưu đãi còn nợ.'),
    stepField('Giá ước định sau một năm',p78,'Chiết khấu D₂ + P₂ một kỳ, trong đó P₂ = D₃/(12% − 6%).'),
    percentField('Sinh lời kỳ nắm giữ một năm',100*(p78+1725-result.price)/result.price,'Cộng giá bán với D₁ = 1.725 đ, trừ rồi chia giá mua.')],
  steps:['Giá trị sổ sách = (7.474 − 2.000 − 100 − 12) triệu/350.000 = 15.320 đ/CP.',
    `D₁ là 1.725 đ. D₂ tăng tiếp 15%, rồi D₃ tăng 6%. Từ D₃ tìm P₂ và đưa D₂ + P₂ về cuối năm một, được ${money(p78)}.`,
    'Cộng D₁ với giá bán P₁ khi tính lợi suất.'],
}));

const d79 = (20e9*.8-300e6)*.7/4800000;
const p79 = growthPrice(d79,[.15,.15,.15],.06,.14);
addBookAuction(79,'Giá đóng cửa và quyết định mua Sông Hồng','91-94',59000,`
ATC 1 1500 1 800
56500 2 3900 2 3190
57000 3 6270 3 8200
57500 4 7850 4 3300
58000 - 0 5 7680
58500 5 2330 6 2100
59000 6 8780 7 4800
59500 7 2880 - 0
60000 - 0 8 2160`,result=>({
  fields:[stepField('Cổ tức gốc D₀',d79,'Trừ 300 triệu ưu đãi sau thuế, nhân 70% rồi chia cho 4.800.000.'),
    stepField('Giá ước định cuối năm N',p79,'Chiết khấu ba cổ tức tăng 15% và P₃ = D₄/(14% − 6%).'),
    compareBuy(p79,result.price)],
  steps:['Dùng ngày 31/12/N nêu ở đầu bảng giao dịch. Phần yêu cầu ghi N+1 nhưng đề chỉ cung cấp một bảng lệnh.',
    `Lợi nhuận thường là 15.700 triệu, D₀ ≈ ${money(d79)}. Định giá với ba năm tăng 15% và dài hạn 6% ra ${money(p79)}.`,
    `So giá ước định với giá đóng cửa ${money(result.price)} theo tiêu chí trong bài.`],
}));

const p80 = dividendValue(2800,5,[.14,.14,.14,.12,.12],.06,.10,2).value;
addBookAuction(80,'Tiền bán sau phí và giá bán sau hai năm','94-96',41100,`
ATO 7 2420 1 10010
39000 6 10010 - 0
39400 - 0 6 23020
39700 5 12410 2 14470
41000 2 14120 - 0
41100 - 0 7 2520
41500 - 0 5 5250
42000 8 24410 4 12530
42500 1 14210 8 15250
42800 - 0 3 10520
43000 4 2240 - 0
43500 3 4220 - 0`,(result,filled)=>({
  fields:[shareField('Số cổ phiếu ông A bán được',filled('2','sell'),'A là lệnh bán số 2 ở 39.700 đ.'),
    stepField('Tiền bán ông A nhận sau phí',filled('2','sell')*result.price*.995,'Nhân số cổ phiếu khớp với giá chung và 99,5%.'),
    stepField('Cổ tức gốc D₀',2800,'6 tỷ × 80% × 70% chia 1,2 triệu cổ phiếu.'),
    stepField('Giá bán ước định của B cuối N+2',p80,'Chiết khấu D₃, D₄ và D₅ + P₅ về N+2 theo 10%.')],
  steps:[`Nhân ${vi(filled('2','sell'))} cổ phiếu của A với giá khớp ${money(result.price)}, rồi trừ phí 0,5%.`,
    'D₀ = 2.800 đ. Cổ tức tăng 14% đúng ba năm, tăng 12% đúng hai năm rồi tăng đều 6%.',
    `Tại N+5, P₅ = D₆/(10% − 6%). Đưa D₃, D₄, D₅ và P₅ về N+2, được ${money(p80)}.`],
}));

const d81 = 1500e6*.8*.6/540000;
addBookAuction(81,'Khớp bán của A và tỷ suất cổ tức','96-98',24200,`
ATO 2 3430 9 3580
23400 1 6750 3 10530
23500 - 0 6 12540
23700 - 0 7 8450
23800 - 0 1 9750
24000 - 0 8 7850
24100 9 2390 - 0
24200 4 5640 - 0
24300 8 10540 4 4350
24400 3 10260 5 5460
24600 5 11320 2 6570
24800 6 9570 - 0
25000 7 7580 - 0`,(result,filled)=>({
  fields:[shareField('Số cổ phiếu của nhóm bán 24.000 được khớp',filled('8','sell'),'Xem lệnh bán số 8 sau khi cấp cho ATO và các mức giá thấp hơn.'),
    stepField('Tiền ông A nhận sau phí',5000*result.price*.996,'Cả nhóm 24.000 đ khớp đủ. Nhân 5.000 với giá khớp và 99,6%.'),
    stepField('Cổ tức trên một cổ phiếu',d81,'1.500 triệu × 80% × 60% chia cho 540.000.'),
    percentField('Tỷ suất cổ tức theo giá mở cửa',100*d81/result.price,'Dùng DPS chia cho giá khớp duy nhất đề cung cấp của ngày đó.')],
  steps:[`Ở mức bán 24.000, cả nhóm 7.850 cổ phiếu đều khớp. A có 5.000 cổ phiếu trong nhóm, nên bán đủ tại ${money(result.price)}.`,
    'Tiền nhận ròng bằng 5.000 nhân giá khớp rồi trừ phí giao dịch 0,4%.',
    'Tỷ suất cổ tức lấy 1.333,33 đ chia giá mở cửa tính được. Đề không có giá đóng cửa ngày này.'],
}));

const pe82a = .20*(1+.30*.80)/(.25-.30*.80);
const pe82b = .40*(1+.19*.60)/(.25-.19*.60);
addSolved(82,'cophieu','P/E theo ROE và tỷ lệ giữ lại',98,[
  percentField('Tăng trưởng với ROE 30%',24,'Nhân ROE 30% với tỷ lệ giữ lại 80%.'),
  ratioField('P/E với ROE 30%',pe82a,'Dùng (1 − 80%) × (1 + 24%)/(25% − 24%).'),
  stepField('Giá tối đa với ROE 30%',3500*pe82a,'Nhân P/E tính được với EPS hiện tại 3.500.'),
  percentField('Tăng trưởng với ROE 19%',11.4,'ROE mới 19% nhân tỷ lệ giữ lại 60%.'),
  ratioField('P/E với ROE 19%',pe82b,'Dùng tỷ lệ chi trả 40% và tăng trưởng 11,4%.'),
  stepField('Giá tối đa với ROE 19%',3500*pe82b,'Nhân P/E mới với 3.500.'),
],['Tỷ lệ giữ lại là b, tỷ lệ trả cổ tức là 1 − b. Dùng g = ROE × b, rồi D₁ = EPS₀ × (1 + g) × (1 − b).',
  'Chia D₁ cho r − g để tìm P. Chia cho EPS₀ sẽ có hệ số P/E tính trên EPS hiện tại.',
  `Kịch bản đầu sẵn sàng trả tối đa ${money(3500*pe82a)}. Kịch bản sau giảm còn ${money(3500*pe82b)}.`]);

const usdField=(label,value,tip)=>stepField(label,value,tip,'USD',2,.02);
const div83 = [1,2,3].map(i=>1.25*1.08**i);
const p83 = pv(.12,[div83[0],div83[1],div83[2]+40]);
const p83Exit = div83[2]*1.07/(.12-.07);
addSolved(83,'cophieu','Ba giả định tăng trưởng của GCC','98-99',[
  usdField('Cổ tức cuối năm thứ ba',div83[2],'Nhân 1,25 với 1,08 ba lần.'),
  usdField('Giá mua tối đa nếu bán được 40 USD ở năm 3',p83,'Chiết khấu ba cổ tức và giá bán 40 USD.'),
  usdField('Giá hiện tại nếu tăng 8% lâu dài',1.25*1.08/(.12-.08),'D₁ = 1,25 × 1,08. Chia cho 12% − 8%.'),
  usdField('Giá cuối năm 3 nếu từ năm 4 quay lại tăng 7%',p83Exit,'D₄ = D₃ × 1,07. Chia cho 12% − 7%.'),
],['Khi cho sẵn giá bán 40 USD, cộng số này với D₃ và chiết khấu cả ba dòng về hiện tại.',
  'Nếu 8% kéo dài vô hạn, dùng D₁/(12% − 8%).',
  `Với 8% trong ba năm rồi quay lại 7% theo chính sách ban đầu, P₃ = D₃ × 1,07/(12% − 7%) ≈ ${vi(p83Exit,2)} USD.`],
  {notice:'Câu 3 theo đáp số sách hiểu là tăng 8% trong ba năm rồi trở lại mức 7% từ năm 4. Câu 2 dùng 8% dài hạn.'});

const risk84=weighted([-.60,-.30,-.10,.20,.40,.80],[.05,.2,.1,.3,.2,.15]);
addSolved(84,'ruiro','Lợi tức kỳ vọng và độ lệch chuẩn Lauren','99-100',[
  percentField('Tổng xác suất',100,'Cộng đủ sáu xác suất.'),
  percentField('Lợi tức kỳ vọng',100*risk84.mean,'Nhân từng tỷ suất với xác suất của nó rồi cộng. Giữ các dấu âm.'),
  percentField('Độ lệch chuẩn',100*risk84.sd,'Lấy căn bậc hai của tổng p × (R − E[R])².')],
  ['Có sáu trạng thái với xác suất cộng lại bằng 1. Lợi tức kỳ vọng = −3% − 6% − 1% + 6% + 8% + 12% = 16%.',
    `Tổng p × (R − 0,16)² = ${vi(risk84.sd**2,4)}. Lấy căn và đổi sang phần trăm được ${vi(100*risk84.sd,2)}%.`],
  {notice:'Độ lệch chuẩn tính từ sáu dòng dữ liệu khác đáp số in ở trang 128. LMS dùng phân phối trong đề.'});

const fv85 = valueAtEnd(1250,.03,4);
addSolved(85,'ruiro','Sinh lời khi tái đầu tư cổ tức theo quý',100,[
  percentField('Lãi tái đầu tư mỗi quý',3,'Dùng 12% danh nghĩa chia cho bốn quý.'),
  stepField('Tổng cổ tức và lãi tái đầu tư cuối năm',fv85,'Quý 1 sinh lãi thêm 3 quý, quý 4 vừa nhận.','đ',2,.5),
  percentField('Mức sinh lời cả năm',100*(71000-65000+fv85)/65000,'Cộng lãi vốn 6.000 với tiền cổ tức cuối kỳ rồi chia 65.000.')],
  ['Đặt bốn khoản 1.250 đ ở cuối bốn quý. Dồn lần lượt 3, 2, 1 và 0 quý về cuối năm.',
    `Tổng giá trị cuối kỳ là ${vi(fv85,2)} đ. Cộng lãi vốn 6.000 đ rồi chia 65.000 đ để tìm tỷ suất.`],
  {notice:'LMS dùng 12% danh nghĩa, tức 3% mỗi quý. Đáp số in cho số cổ tức sau tái đầu tư nhỏ hơn tổng 5.000 đ nhận được, dù lãi suất tái đầu tư dương.'});

const gain86 = 5000*30700-4000*31500-1000*20000;
const div86 = 5000*1750;
const afterTax86 = gain86*.8+div86*.95;
const capital86 = 126e6+20e6*49/365;
const nominal86 = afterTax86/capital86;
addSolved(86,'ruiro','Quyền mua, thuế và mức sinh lời thực',100,[
  shareField('Cổ phiếu mua thêm từ quyền',1000,'Cứ có 4 cổ phiếu được mua 1 cổ phiếu mới.'),
  stepField('Lãi vốn trước thuế',gain86,'Giá bán tổng 5.000 cổ phiếu trừ hai khoản đầu tư gốc.'),
  stepField('Tổng cổ tức trước thuế',div86,'Có 5.000 cổ phiếu tại ngày chốt danh sách.'),
  stepField('Tổng lãi sau thuế',afterTax86,'Nhân lãi vốn với 80% và cổ tức với 95%, rồi cộng.'),
  percentField('Mức sinh lời danh nghĩa sau thuế',100*nominal86,'Chia lãi sau thuế cho 126 triệu + 20 triệu × 49/365.'),
  percentField('Mức sinh lời thực sau thuế',100*((1+nominal86)/1.0834-1),'Chia hệ số 1 + sinh lời danh nghĩa cho 1,0834 rồi trừ 1.')],
  ['Chi 126 triệu đầu năm và 20 triệu ngày 12/11. Cuối năm nhận 153,5 triệu giá bán, nên lãi vốn 7,5 triệu. Cổ tức là 8,75 triệu.',
    'Sau thuế lãi vốn còn 6 triệu và cổ tức còn 8,3125 triệu. Cộng lại thu 14,3125 triệu lãi.',
    `Xem vị thế đầu tháng 1 là vốn đầu kỳ, phần nộp thêm còn 49/365 năm. Vốn bình quân theo thời gian ≈ ${money(capital86)}. Chia lãi sau thuế cho số này, rồi điều chỉnh CPI.`],
  {notice:'Bài dùng vốn bình quân theo thời gian góp vốn. Mức 93 triệu trong đáp số sách thấp hơn khoản đầu tư ban đầu 126 triệu, dù giữa kỳ chỉ có nộp thêm.'});

const bond87 = [0,80,100].map(coupon=>({coupon,buy:bondPrice(1000,coupon,5,.08),sell:bondPrice(1000,coupon,4,.08)}));
addSolved(87,'traiphieu','Ba trái phiếu có cùng lợi suất đáo hạn','100-101',[
  ...bond87.map((bond,i)=>usdField(`Giá hiện tại của trái phiếu ${i+1}`,bond.buy,'Chiết khấu năm kỳ coupon và khoản gốc 1.000 theo 8%.')),
  ...bond87.map((bond,i)=>usdField(`Giá sau một năm của trái phiếu ${i+1}`,bond.sell,'Sau khi nhận coupon năm 1, còn bốn kỳ đến đáo hạn.')),
  ...bond87.map((bond,i)=>percentField(`Sinh lời kỳ nắm giữ của trái phiếu ${i+1}`,100*(bond.sell+bond.coupon-bond.buy)/bond.buy,'Cộng coupon thực nhận và giá bán, trừ rồi chia giá mua.')),
],['Ba trái phiếu trả gốc 1.000 USD và coupon tương ứng 0, 80, 100 USD. Tính giá lúc mua với năm kỳ, giá lúc bán với bốn kỳ.',
  'Trái phiếu trả coupon 80 USD bán đúng mệnh giá vì coupon bằng suất chiết khấu 8%.',
  'Sau một năm, tổng giá bán và coupon bằng 108% giá mua ở cả ba trường hợp. Mỗi trái phiếu sinh lời 8%.']);

const coupon88 = 45;
const accrued88 = Array.from({length:14},(_,i)=>coupon88*(1+(i<4?.04:i<12?.05:0))**(13-i)).reduce((sum,v)=>sum+v,0);
const p88 = bondPrice(1000,coupon88,12,.055);
addSolved(88,'traiphieu','Giá bán và tái đầu tư coupon trong bảy năm',101,[
  usdField('Coupon mỗi nửa năm',coupon88,'Dùng 1.000 × 9% / 2.'),
  usdField('Tổng coupon quy về cuối năm 7',accrued88,'Tính lãi kép theo số nửa năm còn lại. Hai kỳ cuối dùng 0% theo giả định.'),
  usdField('Giá bán cuối năm 7',p88,'Còn 12 kỳ nửa năm, mỗi kỳ chiết khấu theo 5,5%.'),
  percentField('Lợi suất cả kỳ bảy năm',100*(accrued88+p88-1000)/1000,'Cộng tổng coupon cuối kỳ và giá bán, trừ rồi chia mệnh giá đã trả.')],
  ['Giả định theo kỳ trả nửa năm. Coupon 45 USD, nhận 14 khoản trong bảy năm.',
    'Dồn bốn coupon đầu theo 4% mỗi nửa năm và tám coupon tiếp theo theo 5%. Giữ nguyên hai khoản cuối do đề thiếu lãi tái đầu tư cho chúng.',
    `Sau bảy năm còn 12 kỳ. Chiết khấu coupon 45 USD và gốc theo 5,5% mỗi kỳ, giá bán ≈ ${vi(p88,2)} USD.`,
    'Cộng giá bán với giá trị các coupon ở cùng thời điểm cuối năm 7, rồi so với 1.000 USD đầu tư.'],
  {notice:'Đề nêu bốn khoản đầu và tám khoản tiếp theo nhưng chưa cho cách tính hai coupon cuối của 14 kỳ. LMS ghi rõ giả định để có thể chấm. Đáp số in 72,43% không kèm quy ước.'});

const d89 = 32e9*.8*.7/6300000;
const r89 = .05+1.15*(.15-.05);
const p89Now = growthPrice(d89,[.18,.18],.06,r89);
const p89Exit = d89*1.18**2*1.06**2/(r89-.06);
addSolved(89,'cophieu','CAPM, định giá và quyết định mua An Bình','101-102',[
  percentField('Tỷ suất sinh lời yêu cầu theo CAPM',100*r89,'5% + 1,15 × (15% − 5%).'),
  stepField('Cổ tức gốc D₀',d89,'Dùng 6,3 triệu cổ phiếu. Nhân lợi nhuận sau thuế với 70%.'),
  stepField('Giá có thể bán sau ba năm',p89Exit,'Từ D₀, nhân 1,18 hai lần và 1,06 hai lần để tìm D₄.'),
  stepField('Giá trị hợp lý hiện tại',p89Now,'Chiết khấu D₁, D₂ và D₃ + P₃ theo 16,5%.'),
  compareBuy(p89Now,32000),
],['Có 6.300.000 cổ phiếu, lợi nhuận sau thuế 25.600 triệu. D₀ lấy 70% lợi nhuận chia cho 6,3 triệu.',
  'CAPM cho r = 5% + 1,15 × 10% = 16,5%. Từ năm 3 cổ tức tăng 6%, nên P₃ = D₄/(16,5% − 6%).',
  `Giá bán ước định là ${money(p89Exit)}. Quy ba cổ tức và giá bán về hiện tại được ${money(p89Now)}, cao hơn mức 32.000 đ.`]);
