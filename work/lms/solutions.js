// Lời giải chi tiết từng bài: công thức → thay số → kết quả. Số tính từ hằng số của bài, không gõ tay kết quả.
// Các bước khai báo ở đây thay cho steps viết gọn trong content.js, solved.js, drive_quiz.js và extra.js.
const part = (id,index,...steps) => { exerciseById[id].parts[index].steps = steps.flat(); };
const text = (t,...notes) => W(t,'',...notes.map(n=>`#${n}`));

sol('mtl',text('Lệnh MAK và MOK','MAK khớp 300 CP đang có rồi hủy phần thiếu. MOK phải khớp đủ 500 CP nên bị hủy toàn bộ.'),W('Phần chưa khớp','Còn lại = Khối lượng đặt − Khối lượng khớp','= 500 − 300 = 200 CP','#MAK hủy 200 CP này. MTL giữ lại và chuyển thành lệnh LO.'),
  W('Giá lệnh LO của MTL mua','Giá LO = Giá khớp cuối cùng + 1 bước giá','= 25.000 + 50 = 25.050 đ'));

// ── Tiền tệ, ngoại hối ──
const dueW = (who,value,rate,n) => W(`Giá trị khi đáo hạn${who}`,'Giá trị đáo hạn = Giá trị mua × (1 + i × [[n||365]])',`= ${nf(value)} × (1 + ${pc(rate)} × ${fr(n,365)}) = ${nf(gtSimple(value,rate,n),4)} tỷ đ`);
const nowW = (who,due,rate,n) => W(`Giá tại ngày giao dịch${who}`,'Giá = [[Giá trị đáo hạn||1 + i × n/365]]',`= ${fr(nf(due,4),`1 + ${pc(rate)} × ${n}/365`)} = ${nf(discountSimple(due,rate,n),4)} tỷ đ`,'#i ở đây là lãi suất tại ngày giao dịch, n là số ngày còn lại đến đáo hạn.');
sol('1',text('Số tiền chuyển lúc mua','Tín phiếu trả lãi sau nên ngày 07/03 mỗi ngân hàng chuyển đúng khối lượng trúng thầu: A 600 tỷ, B 450 tỷ, C 400 tỷ.'),
  text('Số ngày tính lãi','Từ 07/03/2017 đến 05/06/2017 tính 91 ngày, đếm cả ngày đầu và ngày cuối theo đáp số sách.'),...t1pay.map((x,i)=>dueW(` của ngân hàng ${'ABC'[i]}`,x,[.07,.065,.063][i],91)));
sol('2',W('Đếm số ngày','','Phát hành 12/07 đến đáo hạn 09/10 = 19 + 31 + 30 + 9 = 89 ngày','Mua lại 15/08 đến đáo hạn 09/10 = 16 + 30 + 9 = 55 ngày'),
  dueW(' lô của M',450,.08,89),nowW(' của M',t2due[0],.0775,55),dueW(' lô của N',350,.07,89),nowW(' của N',t2due[1],.075,55));
sol('3',W('Đếm số ngày còn lại','','Từ 25/10 đến 20/12 = 6 + 30 + 20 = 56 ngày','#Đề không cho lãi suất danh nghĩa nên lấy 300 tỷ làm giá trị ngày đáo hạn.'),nowW(' của lô tín phiếu',300,.07,56));
sol('4',W('Đếm số ngày','','Cả kỳ hạn 20/03 đến 25/11 = 11 + 30 + 31 + 30 + 31 + 31 + 30 + 31 + 25 = 250 ngày','Còn lại 15/06 đến 25/11 = 15 + 31 + 31 + 30 + 31 + 25 = 163 ngày'),
  dueW(' của lô tín phiếu',400,.07,250),nowW(' 15/06',t4due,.08,163));
sol('5',W('Tổng mệnh giá','',`Tổng = 300 + 200 = 500 tỷ đ`),text('Dữ kiện bổ sung','Đề in thiếu ngày đáo hạn và lãi suất phát hành. Bài luyện cho sẵn 46 ngày còn lại, giá trị đáo hạn 305,8603 tỷ (BIDV) và 203,7808 tỷ (Đông Á).'),
  nowW(' của BIDV',t5due[0],.0725,46),nowW(' của Đông Á',t5due[1],.07,46));
sol('6',W('Giá trị khi đáo hạn, lãi đơn','Giá trị đáo hạn = MG × (1 + i × Số năm)','= 300 × (1 + 7% × 4) = 384 tỷ đ'),
  W('Đếm số ngày còn lại','','Từ 18/10/2015 đến 02/05/2018 = 74 + 366 + 365 + 122 = 927 ngày','#74 ngày cuối năm 2015, 366 ngày năm 2016 (nhuận), 365 ngày năm 2017, 122 ngày đầu năm 2018.'),
  W('Giá tại ngày giao dịch','Giá = [[Giá trị đáo hạn||(1 + i)^{n/365}]]',`= [[384||(1 + 7,75%)^{927/365}]] = ${nf(t6,4)} tỷ đ`,'#Còn hơn một năm nên chiết khấu theo lãi kép, số mũ là số ngày chia 365.'));
sol('7',W('Giá trị khi đáo hạn, lãi nhập gốc hằng năm','Giá trị đáo hạn = MG × (1 + i)^{n}',`= 500 × (1 + 7,75%)^{3} = ${nf(t7due,4)} tỷ đ`),
  W('Đếm số ngày còn lại','','Từ 12/03/2016 đến 02/05/2017 = 294 + 122 = 416 ngày','#294 ngày đến hết năm 2016 và 122 ngày của năm 2017.'),
  W('Giá tại ngày giao dịch','Giá = [[Giá trị đáo hạn||(1 + i)^{n/365}]]',`= ${fr(nf(t7due,4),'(1 + 8,25%)^{416/365}')} = ${nf(t7,4)} tỷ đ`));
sol('8',W('Tỷ giá chéo GBP/HKD','Mua chéo = Mua × Mua; Bán chéo = Bán × Bán',`Mua = 1,5533 × 1,6875 = ${nf(fx8.gbpBid,4)}`,`Bán = 1,5543 × 1,6885 = ${nf(fx8.gbpAsk,4)}`,'#GBP/USD và USD/HKD nối tiếp nhau qua USD nên nhân.'),
  W('Tỷ giá chéo USD/EUR','Mua chéo = [[USD/JPY mua||EUR/JPY bán]]; Bán chéo = [[USD/JPY bán||EUR/JPY mua]]',`Mua = [[112,34||114,79]] = ${nf(fx8.usdBid,4)}`,`Bán = [[112,40||114,72]] = ${nf(fx8.usdAsk,4)}`,'#Hai báo giá cùng có JPY là đồng định giá nên chia, lấy giá mua chia cho giá bán.'),
  W('Kinh doanh chênh lệch GBP/HKD','Có lãi khi Giá bán chéo < Giá mua ở nơi khác',`Lãi mỗi GBP = 2,6250 − ${nf(fx8.gbpAsk,4)} = ${nf(2.625-Number(fx8.gbpAsk.toFixed(4)),4)} HKD`,`#Mua GBP qua tuyến Mỹ – Hồng Kông giá ${nf(fx8.gbpAsk,4)}, bán tại London giá 2,6250.`),
  W('Kinh doanh chênh lệch EUR/USD','EUR/USD mua = [[1||USD/EUR bán]]',`EUR/USD mua = [[114,72||112,40]] = ${nf(1/fx8.usdAsk,4)}`,`Lãi mỗi EUR = ${nf(1/fx8.usdAsk,4)} − 1,0204 = ${nf(Number((1/fx8.usdAsk).toFixed(4))-1.0204,4)} USD`,'#Mua EUR tại Paris giá 1,0204, rồi bán chéo qua New York và Tokyo.'));
sol('9',W('Đổi USD lấy EUR','Số EUR = [[Số USD||EUR/USD bán]]',`= [[100.000||1,2070]] = ${nf(1e5/1.207)} EUR`,'#Khách mua EUR nên dùng giá bán của ngân hàng.'),
  W('Đổi EUR lấy HKD','Số HKD = Số EUR × EUR/HKD mua',`= ${nf(1e5/1.207)} × 8,5015 = ${nf(fx9i)} HKD`,'#Khách bán EUR nên dùng giá mua của ngân hàng.'),
  W('Đổi CHF lấy USD','Số USD = [[Số CHF||USD/CHF bán]]',`= [[500.000||1,1874]] = ${nf(5e5/1.1874)} USD`),W('Đổi USD lấy GBP','Số GBP = [[Số USD||GBP/USD bán]]',`= ${fr(nf(5e5/1.1874),'1,7365')} = ${nf(fx9ii)} GBP`));
sol('11',W('Đổi JPY lấy EUR','Số EUR = [[Số JPY||EUR/JPY bán]]',`= [[25.000.000||115,65]] = ${nf(fx11eur)} EUR`),
  W('Tổng số EUR','',`Tổng = 3.500.000 + ${nf(fx11eur)} = ${nf(3.5e6+fx11eur)} EUR`),
  W('Đổi EUR lấy USD','Số USD = Số EUR × EUR/USD mua',`= ${nf(3.5e6+fx11eur)} × 1,1929 = ${nf((3.5e6+fx11eur)*1.1929)} USD`),
  W('Trả tiền hàng nhập khẩu','',`Còn lại = ${nf((3.5e6+fx11eur)*1.1929)} − 4.200.000 = ${nf(fx11usd)} USD`),
  W('Đổi phần còn lại lấy VND','Số VND = Số USD × USD/VND mua',`= ${nf(fx11usd)} × 21.145 = ${nf(fx11usd*21145,0)} đ`,`#Tức khoảng ${nf(fx11usd*21145/1e9,4)} tỷ đồng.`));

// ── Cổ phiếu lưu hành, giá trị sổ sách ──
const ownW = (title,held,total) => W(title,'Tỷ lệ sở hữu = [[Số CP nắm giữ||Số CP đang lưu hành]]',`= ${fr(nf(held),nf(total))} = ${pc(held/total)}`);
const netW = (assets,debt) => W('Giá trị tài sản ròng','Tài sản ròng = Tổng tài sản − Tổng nợ phải trả',`= ${tr(assets)} − ${tr(debt)} = ${tr(assets-debt)} đ`);
sol('12',bvW('Giá trị sổ sách trước khi trả cổ tức',14300,1e6),sharesW(1e6,0,1e5),bvW('Giá trị sổ sách sau khi trả cổ tức',14300,1.1e6,'Trả cổ tức bằng cổ phiếu chỉ chuyển lợi nhuận sang vốn góp, nên vốn cổ đông thường vẫn là 14.300 triệu đồng.'.replace(/^/,'#')),
  W('Số cổ phiếu ông A nhận thêm','CP nhận thêm = CP đang giữ × [[CP trả cổ tức||CP đang lưu hành]]','= 50.000 × [[100.000||1.000.000]] = 5.000 CP'),ownW('Tỷ lệ sở hữu của A trước khi nhận',5e4,1e6),ownW('Tỷ lệ sở hữu của A sau khi nhận',5.5e4,1.1e6));
sol('13',netW(2000,600),W('Vốn góp của cổ đông ưu đãi','Vốn ưu đãi = Số CP ưu đãi × Mệnh giá','= 10.000 × 10.000 = 100 triệu đ'),
  W('Cổ tức ưu đãi còn nợ hai năm','Cổ tức nợ = Vốn ưu đãi × Tỷ lệ cổ tức × Số năm','= 100 triệu × 13% × 2 = 26 triệu đ'),W('Tổng phần thuộc cổ phiếu ưu đãi','Phần ưu đãi = Vốn ưu đãi + Cổ tức còn nợ','= 100 triệu + 26 triệu = 126 triệu đ'),
  W('Vốn của cổ đông thường','Vốn cổ đông thường = Tài sản ròng − Phần ưu đãi','= 1.400 triệu − 126 triệu = 1.274 triệu đ'),text('Số cổ phiếu thường lưu hành','80.000 CP đã phát hành, không mua lại. Không dùng số 100.000 được phép phát hành.'),bvW('Giá trị sổ sách một cổ phiếu thường',1274,80000));
sol('ss-thu',netW(1800,660),W('Vốn của cổ đông thường','Vốn cổ đông thường = Tài sản ròng − Phần ưu đãi','= 1.140 triệu − 140 triệu = 1.000 triệu đ'),sharesW(120000,20000),bvW('Giá trị sổ sách một cổ phiếu thường',1000,100000));
sol('14',sharesW(500000,25000),ownW('Tỷ lệ của A trước khi mua lại',4750,500000),ownW('Tỷ lệ của A sau khi mua lại',4750,475000),netW(11000,3000),bvW('Giá trị sổ sách trước khi mua lại',8000,500000),
  W('Vốn cổ đông sau khi mua lại','Vốn sau = Vốn trước − Tiền mua lại','= 8.000 triệu − 350 triệu = 7.650 triệu đ'),bvW('Giá trị sổ sách sau khi mua lại',7650,475000));
sol('15',W('Số cổ phiếu dùng để chia','CP mới = CP đang lưu hành × Tỷ lệ chia','= 300.000 × 10% = 30.000 CP'),sharesW(300000,0,30000),bvW('Giá trị sổ sách trước khi chia',4200,300000),bvW('Giá trị sổ sách sau khi chia',4200,330000,'#Vốn chủ sở hữu giữ nguyên 4.200 triệu đồng, chỉ số cổ phiếu tăng.'),
  ownW('Tỷ lệ của A trước khi chia',3000,300000),W('Số cổ phiếu của A sau khi chia','','3.000 × (1 + 10%) = 3.300 CP'),ownW('Tỷ lệ của A sau khi chia',3300,330000));
sol('16',sharesW(320000,0,130000),text('Cổ phiếu ưu đãi đang lưu hành','25.000 CP, trong năm không phát hành thêm hay mua lại.'),netW(15468,6368),
  W('Vốn góp của cổ đông ưu đãi','Vốn ưu đãi = Số CP ưu đãi × Mệnh giá','= 25.000 × 10.000 = 250 triệu đ'),W('Cổ tức ưu đãi còn nợ','Cổ tức nợ = Vốn ưu đãi × Tỷ lệ cổ tức × Số năm nợ','= 250 triệu × 12% × 3 = 90 triệu đ','#Hai năm trước năm N và cả năm N đều chưa trả.'),
  W('Vốn của cổ đông thường','Vốn cổ đông thường = Tài sản ròng − Vốn ưu đãi − Cổ tức còn nợ','= 9.100 triệu − 250 triệu − 90 triệu = 8.760 triệu đ','#Phần ưu đãi cộng lại là 340 triệu đồng.'),bvW('Giá trị sổ sách một cổ phiếu thường',8760,450000),ownW('Tỷ lệ sở hữu của B',12000,450000));
sol('17',W('Số cổ phiếu thường phát hành thêm','CP thêm = [[CP đang lưu hành||2]]','= [[650.000||2]] = 325.000 CP','#Cứ 2 cổ phiếu cũ được thêm 1 cổ phiếu mới.'),sharesW(650000,0,325000),text('Cổ phiếu ưu đãi đang lưu hành','15.000 CP, không thay đổi.'),
  ownW('Tỷ lệ của C trước phát hành',13000,650000),W('Số cổ phiếu của C sau phát hành','','13.000 + [[13.000||2]] = 19.500 CP'),ownW('Tỷ lệ của C sau phát hành',19500,975000),
  W('Vốn của cổ đông thường','Vốn cổ đông thường = Vốn chủ sở hữu − Vốn ưu đãi','= 17.458 triệu − 15.000 × 10.000 = 17.308 triệu đ','#Cổ tức ưu đãi đã trả đủ nên không trừ thêm.'),bvW('Giá trị sổ sách một cổ phiếu thường',17308,975000));
sol('18',sharesW(700000,75000),ownW('Tỷ lệ của A trước khi mua lại',5250,700000),ownW('Tỷ lệ của A sau khi mua lại',5250,625000),netW(13000,4000),bvW('Giá trị sổ sách ngày 30/09',9000,625000,'#Số liệu ngày 30/09 đã phản ánh việc mua lại trong năm, không trừ 1.875 triệu đồng lần nữa.'));
sol('70',netW(41600,12000),W('Vốn của cổ đông thường','Vốn cổ đông thường = Tài sản ròng − Vốn ưu đãi','= 29.600 triệu − 200.000 × 10.000 = 27.600 triệu đ'),bvW('Giá trị sổ sách cuối năm N',27600,1.7e6),
  W('Số cổ phiếu thường sau khi trả cổ tức bằng cổ phiếu','CP sau = CP trước × (1 + Tỷ lệ chia)','= 1.700.000 × (1 + 10%) = 1.870.000 CP'),bvW('Giá trị sổ sách sau khi trả cổ tức bằng cổ phiếu',27600,1.87e6),
  prefW(200000,.10),W('Cổ tức một cổ phiếu thường nếu trả bằng tiền','Cổ tức = [[Quỹ cổ tức − Cổ tức ưu đãi||Số CP thường lưu hành]]','= [[2.750 triệu − 200 triệu||1.700.000]] = 1.500 đ'),dyW(1500,32400),...earnW({ebt:8640,tax:.2,pref:200,shares:1.7e6}),peW(32400,eps70));
sol('72',bvW('Giá trị vốn góp ban đầu',4000,200000),bvW('Giá trị sổ sách cuối N+3',5000,200000),W('Mức tăng giá trị sổ sách','Mức tăng = Cuối N+3 − Ban đầu','= 25.000 − 20.000 = 5.000 đ'),
  W('Cổ tức cuối năm N+6','D(N+6) = D(N+3) × (1 + g)^{3}',`= 1.800 × (1 + 6%)^{3} = ${nf(1800*1.06**3)} đ`,'#Đầu N+6 là lúc chưa nhận cổ tức năm N+6, nên đây chính là cổ tức của kỳ tới.'),W('Giá cổ phiếu đầu năm N+6','P = [[D(N+6)||r − g]]',`= ${fr(nf(1800*1.06**3),'12% − 6%')} = ${dong(p72)}`));

// ── Trái phiếu ──
const repeat = (c,n,last) => Array.from({length:n},(_,i)=>i===n-1?last:c);
sol('44',couponW(1e5,.1),...irrW('IRR của A',102000,[10000,109000]),bondW('Giá B bán sau một năm, trái phiếu còn 2 năm',{c:10000,face:1e5,n:2,r:.09},'#B giữ từ cuối năm 2 đến cuối năm 3 của kỳ hạn 5 năm.'),...holdW(10000,b44Buy,b44Exit,' của B'),...irrW('YTM của B',b44Buy,[10000,10000,110000]));
sol('45',couponW(2e5,.11),bondW('Giá bán sau lần nhận lãi thứ tư, còn 3 năm',{c:22000,face:2e5,n:3,r:.14},'#Định giá theo lãi suất thị trường 14%, không theo mức yêu cầu 15% của X.'),...irrW('IRR của X',202000,[22000,22000,22000,Math.round(22000+b45Exit)]),
  W('Kết luận','So IRR với mức sinh lời yêu cầu',`#IRR ${vi(b45Irr,2)}% thấp hơn 15%, nên khoản đầu tư không đạt mức yêu cầu.`));
sol('46',W('Giá bán sau ba năm, trái phiếu còn 4 năm','P = [[MG||(1 + i)^{n}]]',`P = [[500.000||(1 + 7%)^{4}]] = ${dong(b46Exit)}`,'#Trái phiếu chiết khấu không trả lãi định kỳ, chỉ nhận mệnh giá khi đáo hạn.'),
  W('Lãi suất hoàn vốn hằng năm','IRR = ([[Giá bán||Giá mua]])^{1/n} − 1',`= (${fr(nf(b46Exit,0),'315.000')})^{1/3} − 1 = ${vi(b46Irr,2)}%`,'#Nhà đầu tư giữ 3 năm nên lấy căn bậc ba.'));
sol('47',couponW(1e5,.08),...irrW('IRR của A',102000,[8000,109000]),W('Giá B cần bán sau một năm','Giá mua × (1 + r) = C + Giá bán','Tổng cần nhận = 101.000 × (1 + 10%) = 111.100 đ','Giá bán = 111.100 − 8.000 = 103.100 đ'));
sol('tp-thu',couponW(2e5,.09),W('Dòng tiền từng năm','CF_{1} = C; CF_{2} = C + MG','CF_{1} = 18.000 đ','CF_{2} = 18.000 + 200.000 = 218.000 đ'),bondW('Giá hiện tại',{c:18000,face:2e5,n:2,r:.1}));
const reinvestW = (c,r,n) => W('Giá trị các khoản lãi tại mốc cuối','FV = C × [(1 + i)^{n−1} + … + (1 + i) + 1]',`= ${nf(c)} × (${Array.from({length:n},(_,i)=>n-1-i).map(p=>p===0?'1':`(1 + ${pc(r)})${p>1?`^{${p}}`:''}`).join(' + ')}) = ${dong(valueAtEnd(c,r,n))}`,`#Khoản nhận đầu tiên được tái đầu tư ${n-1} năm, khoản cuối vừa nhận nên không sinh lãi.`);
sol('32',couponW(1e5,.1),reinvestW(10000,.08,3),W('Tổng tiền khi đáo hạn','Tổng thu = Mệnh giá + FV tiền lãi',`= 100.000 + ${nf(b32Accumulated,0)} = ${dong(100000+b32Accumulated)}`,'#Sách làm tròn khoảng 132.500 đ.'));
sol('43',couponW(1e5,.1),reinvestW(10000,.08,3),W('Tổng tiền khi đáo hạn','Tổng thu = Mệnh giá + FV tiền lãi',`= 100.000 + ${nf(t43sum,0)} = ${dong(100000+t43sum)}`));
sol('33',couponW(1e5,.1),bondW('Giá bán sau bốn năm, trái phiếu còn 6 năm',{c:10000,face:1e5,n:6,r:.06}),reinvestW(10000,.07,4),W('Tổng tiền thu tại mốc bán','Tổng thu = Giá bán + FV tiền lãi',`= ${nf(b33Exit,0)} + ${nf(b33Accumulated,0)} = ${dong(b33Exit+b33Accumulated)}`));
sol('34',W('NPV của trái phiếu A','NPV = Σ [[C||(1 + r)^{t}]] + [[MG||(1 + r)^{n}]] − Giá mua','C = 1.000.000 × 9% = 90.000 đ',`NPV_{A} = ${pvSum(.12,repeat(90000,5,1090000))} − 890.000`,`= ${nf(t34a+890000)} − 890.000 = ${dong(t34a)}`,'#Trái phiếu 10 năm đã trả lãi 5 lần nên còn 5 kỳ.'),
  W('NPV của trái phiếu B','NPV = [[Tiền nhận khi đáo hạn||(1 + r)^{n}]] − Giá mua','Tiền nhận = 500.000 × (1 + 50%) = 750.000 đ',`NPV_{B} = [[750.000||(1 + 12%)^{5}]] − 410.000 = ${nf(t34b+410000)} − 410.000 = ${dong(t34b)}`),W('Chọn phương án','Chọn phương án có NPV lớn hơn',`#NPV của B (${dong(t34b)}) lớn hơn NPV của A (${dong(t34a)}), nên chọn trái phiếu B.`));
sol('35',couponW(1e5,.12),W('Lãi suất hiện hành','Lãi suất hiện hành = [[C||Giá mua]]','= [[12.000||110.000]] = 10,91%'),...irrW('YTM',110000,[12000,12000,112000]));
sol('36',couponW(1e5,.1),bondW('Giá ước định khi yêu cầu 9%, còn 4 năm',{c:10000,face:1e5,n:4,r:.09}),buyW(b36Rate9,105000),bondW('Giá ước định khi yêu cầu 7%, còn 4 năm',{c:10000,face:1e5,n:4,r:.07}),buyW(b36Rate7,105000));
sol('42',couponW(1e5,.1),...[.1,.12,.08].map(r=>bondW(`Giá khi lãi suất thị trường ${pc(r)}`,{c:10000,face:1e5,n:3,r})),text('Nhận xét','Dòng tiền giữ nguyên, lãi suất tăng thì mẫu số lớn lên nên giá giảm. Lãi suất thị trường bằng lãi danh nghĩa thì giá bằng mệnh giá.'));
sol('37',text('YTM tại ngày phát hành','Giá phát hành bằng mệnh giá nên YTM bằng lãi suất danh nghĩa: 12%.'),couponW(1e5,.12),bondW('Giá mua khi trái phiếu còn 3 năm',{c:12000,face:1e5,n:3,r:.1}),bondW('Giá bán sau một năm, còn 2 năm',{c:12000,face:1e5,n:2,r:.1}),...holdW(12000,t37buy,t37sale));
sol('38',couponW(1e5,.1),...irrW('IRR của A',101000,[10000,10000,106500]),bondW('Giá B bán sau một năm, trái phiếu còn 1 năm',{c:10000,face:1e5,n:1,r:.09}),...holdW(10000,96500,t38sale,' của B'));
sol('39',couponW(5e5,.12),W('Lãi suất hiện hành','Lãi suất hiện hành = [[C||Giá mua]]','= [[60.000||510.000]] = 11,76%'),...irrW('IRR của A',510000,[60000,60000,585000]));
sol('40',couponW(2e5,.12),bondW('Giá đầu năm thứ 4, còn 4 năm',{c:24000,face:2e5,n:4,r:.12},'#Lãi suất chiết khấu bằng lãi suất danh nghĩa nên giá đúng bằng mệnh giá.'),bondW('Giá đầu năm thứ 5, còn 3 năm',{c:24000,face:2e5,n:3,r:.14}),buyW(t40five,195000));
sol('41',W('Số tiền nhận khi đáo hạn','Tiền nhận = MG × (1 + i × n)','= 100.000 × (1 + 10% × 5) = 150.000 đ','#Lãi đơn, trả một lần cùng gốc.'),W('Lãi suất hoàn vốn','IRR = ([[Tiền nhận||Giá mua]])^{1/n} − 1',`= ([[150.000||100.000]])^{1/5} − 1 = ${pc(1.5**.2-1)}`),W('Giá bán sau hai năm, còn 3 năm','P = [[Tiền nhận khi đáo hạn||(1 + i)^{n}]]',`P = [[150.000||(1 + 8%)^{3}]] = ${dong(150000/1.08**3)}`));
sol('87',...bond87.flatMap((b,i)=>[b.coupon?bondW(`Giá hiện tại của trái phiếu ${i+1}, còn 5 năm`,{c:b.coupon,face:1000,n:5,r:.08,show:usd2}):W('Giá hiện tại của trái phiếu 1, còn 5 năm','P = [[MG||(1 + i)^{n}]]',`P = [[1.000||(1 + 8%)^{5}]] = ${usd2(b.buy)}`),
    b.coupon?bondW(`Giá sau một năm của trái phiếu ${i+1}, còn 4 năm`,{c:b.coupon,face:1000,n:4,r:.08,show:usd2}):W('Giá sau một năm của trái phiếu 1, còn 4 năm','P = [[MG||(1 + i)^{n}]]',`P = [[1.000||(1 + 8%)^{4}]] = ${usd2(b.sell)}`),
    W(`Sinh lời kỳ nắm giữ của trái phiếu ${i+1}`,'R = [[C + (Giá bán − Giá mua)||Giá mua]]',`= ${fr(`${b.coupon} + (${nf(b.sell)} − ${nf(b.buy)})`,nf(b.buy))} = ${pc((b.sell+b.coupon-b.buy)/b.buy)}`)]),
  text('Nhận xét','Lợi suất đáo hạn không đổi ở 8% nên cả ba trái phiếu đều sinh lời 8% trong năm nắm giữ.'));
const c88a = Array.from({length:4},(_,i)=>45*1.04**(13-i)).reduce((a,b)=>a+b,0), c88b = Array.from({length:8},(_,i)=>45*1.05**(9-i)).reduce((a,b)=>a+b,0);
sol('88',W('Lãi nhận mỗi nửa năm','C = [[MG × Lãi suất danh nghĩa||2]]','= [[1.000 × 9%||2]] = 45 USD','#Bảy năm có 14 kỳ nửa năm. Lãi suất mỗi kỳ bằng lãi suất năm chia 2.'),
  W('Bốn khoản lãi đầu, tái đầu tư 4% mỗi kỳ','FV = Σ C × (1 + i)^{số kỳ còn lại}',`= 45 × ((1 + 4%)^{13} + (1 + 4%)^{12} + (1 + 4%)^{11} + (1 + 4%)^{10}) = ${usd2(c88a)}`),
  W('Tám khoản lãi tiếp theo, tái đầu tư 5% mỗi kỳ','FV = Σ C × (1 + i)^{số kỳ còn lại}',`= 45 × (${[9,8,7,6,5,4,3,2].map(n=>`(1 + 5%)^{${n}}`).join(' + ')}) = ${usd2(c88b)}`),
  W('Tổng tiền lãi quy về cuối năm 7','',`Tổng = ${nf(c88a)} + ${nf(c88b)} + 45 + 45 = ${usd2(accrued88)}`,'#Đề không cho lãi tái đầu tư của hai khoản cuối nên giữ nguyên 45 USD mỗi khoản.'),
  W('Giá bán cuối năm 7, còn 12 kỳ nửa năm','P = C × [[1 − (1 + i)^{−n}||i]] + [[MG||(1 + i)^{n}]]',`P = 45 × [[1 − (1 + 5,5%)^{−12}||5,5%]] + [[1.000||(1 + 5,5%)^{12}]] = ${usd2(p88)}`,'#Lãi suất yêu cầu 11%/năm, tức 5,5% mỗi kỳ.'),
  W('Lợi suất cả kỳ bảy năm','R = [[Tổng tiền lãi + Giá bán − Giá mua||Giá mua]]',`= ${fr(`${nf(accrued88)} + ${nf(p88)} − 1.000`,'1.000')} = ${pc((accrued88+p88-1000)/1000)}`));
const midId = 'drive-1jhDfrPLk2Sw57F682jwQUfq9aEHdN6fi', mid = exerciseById[midId], midExit = bondPrice(5e5,6e4,2,.09);
sol(midId,typeof mid.steps[0]==='string'?text('Câu lý thuyết: cổ phiếu thường và trái phiếu',mid.steps[0]):[],couponW(5e5,.12),W('Giá A mua','Giá phát hành = MG × 101%','= 500.000 × 101% = 505.000 đ'),...irrW('IRR của A',505000,[60000,545000]),
  bondW('Giá B bán sau một năm, trái phiếu còn 2 năm',{c:60000,face:5e5,n:2,r:.09}),...holdW(60000,485000,midExit,' của B'),...irrW('YTM của B',485000,[60000,60000,560000]));

// ── Cổ phiếu ──
const yearN = 'D_{0} là cổ tức năm N, D_{1} là cổ tức năm N+1, cứ thế tiếp tục.';
const x67 = divW({d0:b67D0,growth:b67Growth,g:.06,r:.1,title:'Giá cuối năm N',note:yearN}), y67 = divW({d0:b67D0,growth:b67Growth,g:.06,r:.1,at:3,title:'Giá cuối năm N+3'});
sol('67',sharesW(1304000,254000),...earnW({ebt:4000,tax:.2,shares:1050000,payout:.7}),...x67.steps,y67.steps[2]);
const x68 = divW({d0:b68D0,growth:b68Growth,g:.06,r:.16,title:'Giá cuối năm N',note:yearN}), y68 = divW({d0:b68D0,growth:b68Growth,g:.06,r:.16,at:3,title:'Giá cuối năm N+3'});
sol('68',sharesW(2800000,400000),...earnW({ebt:6200,tax:.2,shares:2400000,payout:.8}),...x68.steps,buyW(b68Now.value,22000),y68.steps[2]);
sol('69',sharesW(500000,50000),prefW(30000,.15),...earnW({ebt:1450,tax:.2,pref:45,shares:450000,payout:.6}),...divW({d0:b69D0,growth:[.15,.15,.08],g:.08,r:.14,title:'Giá trị hiện tại của dòng tiền C nhận',note:'C mua ngày 01/01/N+1 và giữ ba năm, nhận D_{1}, D_{2}, D_{3} rồi bán với giá P_{3}.'}).steps,buyW(b69Now,27500));
sol('cp-thu',gordonW('Cổ tức năm tới và giá hôm nay',{d0:2400,g:.04,r:.12}));
sol('61',W('Cổ tức năm tới','D_{1} = EPS_{1} × Hệ số chi trả','D_{1} = 4.200 × 0,65 = 2.730 đ','#EPS đề cho đã là của năm tới nên không nhân thêm (1 + g).'),gordonW('Giá cổ phiếu ước định',{d1:2730,g:.04,r:.21}));
const x62 = divW({d0:3000,growth:[.12,.12,.12],g:.06,r:.16,title:'Giá hiện tại'}), y62 = divW({d0:3000,growth:[.12,.12,.12],g:.06,r:.16,at:1,title:'Giá sau một năm'});
sol('62',...x62.steps,y62.steps[2],gordonW('Giá sau bốn năm',{d0:b62Now.dividends[3]*1.06,g:.06,r:.16,at:4}));
sol('63',...divW({d0:1500,growth:[.2,.2],g:.07,r:.16,at:1,title:'Giá cuối năm N+1',note:yearN}).steps);
sol('48',sharesW(500000,75000,50000),prefW(50000,.10),W('Cổ tức một cổ phiếu thường','Cổ tức = [[Tổng cổ tức − Cổ tức ưu đãi||Số CP thường lưu hành]]','= [[1.000 triệu − 50 triệu||475.000]] = 2.000 đ'));
sol('49',sharesW(55000,5000),prefW(22500,.20),...earnW({ebt:250,tax:.2,pref:45,shares:50000,payout:.6}),dyW(1860,27000),peW(27000,3100));
sol('50',W('Cổ tức từng năm','D_{t} = D_{t−1} × (1 + g_{t})',`D_{1} = 2.000 × (1 + 9%) = ${nf(d50[0])}`,`D_{2} = ${nf(d50[0])} × (1 + 9%) = ${nf(d50[1])}`,`D_{3} = ${nf(d50[1])} × (1 + 6%) = ${nf(d50[2])}`),
  W('Giá ước định hiện tại','P_{0} = [[D_{1}||1 + r]] + [[D_{2}||(1 + r)^{2}]] + [[D_{3} + P_{3}||(1 + r)^{3}]]',`P_{0} = ${pvSum(.16,[d50[0],d50[1],`${nf(d50[2])} + 37.000`])}`,`= ${pvTerms(.16,[d50[0],d50[1],d50[2]+37000])}`,`= ${dong(p50)}`),buyW(p50,26000));
sol('51',prefW(20000,.10),...earnW({ebt:570,tax:.2,pref:20,shares:150000,payout:.6}),gordonW('Giá một cổ phiếu đầu năm N+1',{d0:d51,g:.08,r:.13}),W('Giá trị 2.000 cổ phiếu','Giá trị = Giá một CP × Số CP',`= ${nf(p51)} × 2.000 = ${dong(2000*p51)}`));
const stage = (id,d0,growth,g,r,title,price,note) => { const x = divW({d0,growth,g,r,title,note}); sol(id,...x.steps,...(price?[buyW(x.value,price)]:[])); };
const prev = 'D_{0} là cổ tức năm N−1, nên D_{1}, D_{2}, D_{3} là cổ tức cuối các năm N, N+1, N+2.';
stage('52',1500,[.05,.05,.05],.09,.15,'Giá đầu năm N',24000,prev); stage('54',1000,[.12,.12,.12],.06,.15,'Giá hiện tại'); stage('64',1200,[.12,.12,.12],.09,.14,'Giá đầu năm N',25000,prev);
sol('53',W('Cổ tức cuối năm thứ nhất','D_{1} = D_{0} × (1 + g)','D_{1} = 1.500 × (1 + 6%) = 1.590 đ'),W('Giá ước định hôm nay','P_{0} = [[D_{1} + P_{1}||1 + r]]','P_{0} = [[1.590 + 28.090||1 + 12%]] = 26.500 đ'));
sol('55',W('Tìm tốc độ tăng cổ tức g','P_{0} = [[D_{0} × (1 + g)||r − g]], suy ra g = [[P_{0} × r − D_{0}||P_{0} + D_{0}]]',`g = [[36.000 × 12% − 2.400||36.000 + 2.400]] = ${pc(g55)}`),W('Giá cuối năm thứ 5','P_{5} = P_{0} × (1 + g)^{5}',`P_{5} = 36.000 × (1 + 5%)^{5} = ${dong(36000*1.05**5)}`,'#Cổ tức tăng đều g thì giá cổ phiếu cũng tăng đều g mỗi năm.'));
sol('56',prefW(100000,.12),...earnW({ebt:1250,tax:.2,pref:120,shares:400000}),peW(25500,2200),W('Hệ số chi trả cổ tức','Hệ số chi trả = [[Cổ tức trả cổ đông thường||LNST − Cổ tức ưu đãi]]',`= [[438 triệu||1.000 triệu − 120 triệu]] = ${nf(438/880,3)}`),W('Cổ tức một cổ phiếu thường','Cổ tức = [[Tổng cổ tức thường||Số CP thường lưu hành]]','= [[438 triệu||400.000]] = 1.095 đ'),dyW(1095,25500));
sol('57',sharesW(100000,0,20000),netW(3420,1000),W('Vốn của cổ đông thường','Vốn cổ đông thường = Tài sản ròng − Vốn ưu đãi','= 2.420 triệu − 20.000 × 10.000 = 2.220 triệu đ'),bvW('Giá trị sổ sách một cổ phiếu thường',2220,120000),prefW(20000,.10),...earnW({ebt:412,tax:.2,pref:20,shares:120000,payout:.6}),peW(27000,eps57),dyW(d57,27000),...divW({d0:d57,growth:[.1,.1],g:.06,r:.16,title:'Giá đầu năm N+1',note:yearN}).steps);
sol('58',W('Tốc độ tăng cổ tức','g = [[D_{2}||D_{1}]] − 1','g = [[1.144,9||1.070]] − 1 = 7%','Kiểm tra với năm 3: [[1.225,043||1.144,9]] − 1 = 7%'),dyW(1070,21400));
sol('59',sharesW(150000,20000),prefW(10000,.20),...earnW({ebt:525,tax:.2,pref:20,shares:130000}),W('Cổ tức một cổ phiếu thường','Cổ tức = Mệnh giá × Tỷ lệ cổ tức','= 10.000 × 12% = 1.200 đ'),W('Hệ số chi trả cổ tức','Hệ số chi trả = [[Cổ tức một cổ phiếu||EPS]]',`= ${fr('1.200',nf(400e6/130000))} = 0,39`),dyW(1200,22200),peW(22200,400e6/130000));
const plan60 = (n,common,pref,eps) => [W(`Kế hoạch ${n}: cổ tức ưu đãi`,'Cổ tức ưu đãi = Số CP ưu đãi × Mệnh giá × Tỷ lệ cổ tức',`= ${nf(pref)} × 10.000 × 12% = ${dong(pref*1200)}`),W(`Kế hoạch ${n}: EPS`,'EPS = [[LNST − Cổ tức ưu đãi||Số CP thường lưu hành]]',`= [[2.500 triệu − ${tr(pref*1200/1e6)}||${nf(common)}]] = ${nf(eps)} đ`)];
sol('60',W('Kế hoạch 1: số cổ phiếu thường mới','CP mới = [[Vốn cần huy động||Giá phát hành]]','= [[6.000 triệu||12.000]] = 500.000 CP'),...plan60(1,1.5e6,30000,eps60a),
  W('Kế hoạch 2: số cổ phiếu ưu đãi mới','CP ưu đãi mới = [[Vốn cần huy động − Vốn từ CP thường||10.000]]','Vốn từ CP thường = 300.000 × 12.000 = 3.600 triệu đ','CP ưu đãi mới = [[6.000 triệu − 3.600 triệu||10.000]] = 240.000 CP'),...plan60(2,1.3e6,270000,eps60b),text('So sánh',`EPS kế hoạch 2 (${nf(eps60b)} đ) cao hơn kế hoạch 1 (${nf(eps60a)} đ).`));
sol('65',sharesW(75000,10000),prefW(30000,.12),...earnW({ebt:400,tax:.2,pref:36,shares:65000,payout:.6}),dyW(eps65*.6,55000),peW(55000,eps65));
const y66 = divW({d0:d66,growth:schedule66,g:.05,r:.1,at:2,title:'Giá cuối năm N+2',note:yearN});
sol('66',sharesW(800000,0,100000),prefW(20000,.09),...earnW({ebt:1900,tax:.2,pref:18,shares:900000,payout:.7}),...y66.steps);
sol('71',W('Tỷ suất cổ tức trong năm N','Tỷ suất cổ tức = [[Cổ tức||Giá đầu năm]]','= [[2.000||25.000]] = 8%'),W('Mức sinh lời trong năm N','R = [[Cổ tức + (Giá cuối năm − Giá đầu năm)||Giá đầu năm]]','= [[2.000 + (24.000 − 25.000)||25.000]] = 4%'),
  W('Cổ tức khất lại','Cổ tức nợ mỗi CP = Cổ tức năm × Số năm chưa trả','Mỗi cổ phiếu = 2.000 × 3 = 6.000 đ','Tổng cộng = 6.000 × 400.000 = 2.400 triệu đ'),W('Mức sinh lời gộp ba năm','R = (1 + R_{1}) × (1 + R_{2}) × (1 + R_{3}) − 1',`= (1 + 9%) × (1 + 11%) × (1 + 10%) − 1 = ${vi(hpr71,2)}%`),
  W('Giá cổ phiếu ưu đãi','P = [[D||r]]',`P = [[2.000||9,5%]] = ${dong(2000/.095)}`,'#Cổ tức cố định mãi mãi nên g = 0. Giá này chưa gồm phần cổ tức khất lại vì đề chưa cho ngày trả.'));
sol('74',W('Số cổ phiếu thường do chuyển đổi','CP mới = Số trái phiếu × Tỷ lệ chuyển đổi','= 4.000 × 5 = 20.000 CP'),sharesW(80000,0,20000),prefW(9000,.10),...earnW({ebt:1240,tax:.2,pref:9,shares:100000,payout:.5,name:'Cổ tức'}),
  W('Nếu không chuyển đổi: lãi trái phiếu phải trả','Lãi = Số trái phiếu × Mệnh giá × Lãi suất','= 4.000 × 100.000 × 9% = 36 triệu đ'),W('Nếu không chuyển đổi: EPS','EPS = [[(LNTT − Lãi) × (1 − Thuế suất) − Cổ tức ưu đãi||Số CP thường]]',`= [[(1.240 triệu − 36 triệu) × (1 − 20%) − 9 triệu||80.000]] = ${nf(eps74NoConversion)} đ`),
  W('EPS giảm do chuyển đổi','Mức giảm = EPS không chuyển đổi − EPS thực tế',`= ${nf(eps74NoConversion)} − ${nf(eps74)} = ${dong(eps74NoConversion-eps74)}`),peW(41200,eps74),dyW(eps74*.5,41200));
const pe82W = (roe,b,pe) => { const g = roe*b; return [W(`Tốc độ tăng trưởng khi ROE ${pc(roe)}`,'g = ROE × Tỷ lệ giữ lại',`g = ${pc(roe)} × ${pc(b)} = ${pc(g)}`),W('Hệ số P/E','P/E = [[(1 − Tỷ lệ giữ lại) × (1 + g)||r − g]]',`= ${fr(`(1 − ${pc(b)}) × (1 + ${pc(g)})`,`25% − ${pc(g)}`)} = ${nf(pe)} lần`),W('Giá tối đa có thể trả','P = P/E × EPS',`P = ${nf(pe,4)} × 3.500 = ${dong(pe*3500)}`)]; };
sol('82',...pe82W(.30,.80,pe82a),...pe82W(.19,.60,pe82b),text('Nhận xét',`ROE và tỷ lệ giữ lại giảm làm g từ 24% xuống 11,4%, nên giá có thể trả giảm từ ${dong(3500*pe82a)} xuống ${dong(3500*pe82b)}.`));
sol('83',W('Cổ tức từng năm','D_{t} = D_{t−1} × (1 + g)',...div83.map((d,i)=>`D_{${i+1}} = ${nf(i?div83[i-1]:1.25,4)} × (1 + 8%) = ${nf(d,4)}`)),
  W('Giá tối đa khi dự tính bán 40 USD ở năm 3','P_{0} = [[D_{1}||1 + r]] + [[D_{2}||(1 + r)^{2}]] + [[D_{3} + P_{3}||(1 + r)^{3}]]',`P_{0} = ${pvSum(.12,[nf(div83[0],4),nf(div83[1],4),`${nf(div83[2],4)} + 40`])}`,`= ${pvTerms(.12,[div83[0],div83[1],div83[2]+40])}`,`= ${usd2(p83)}`),
  gordonW('Giá tối đa nếu tăng 8% lâu dài',{d0:1.25,g:.08,r:.12,show:usd2}),W('Giá cuối năm 3 nếu từ năm 4 quay lại 7%','P_{3} = [[D_{3} × (1 + g)||r − g]]',`P_{3} = ${fr(`${nf(div83[2],4)} × (1 + 7%)`,'12% − 7%')} = ${usd2(p83Exit)}`));
const x89 = divW({d0:d89,growth:[.18,.18],g:.06,r:r89,title:'Giá trị hiện tại',note:yearN});
sol('89',sharesW(5500000,0,800000),...earnW({ebt:32000,tax:.2,shares:6300000,payout:.7}),W('Suất sinh lời yêu cầu theo CAPM','r = R_{f} + β × (R_{m} − R_{f})','r = 5% + 1,15 × (15% − 5%) = 16,5%'),...x89.steps,
  W('Giá có thể bán sau ba năm','P_{3} = P_{2} × (1 + g)',`P_{3} = ${nf(x89.terminal)} × (1 + 6%) = ${dong(p89Exit)}`,'#Từ cuối năm 2 cổ tức tăng đều 6% nên giá cũng tăng 6%. Tính bằng D_{4}/(r − g) cho cùng kết quả.'),buyW(p89Now,32000));

// ── Sinh lời và rủi ro ──
for (const [id,start,values,counts] of [['92',500,[470,490,600,650,700],[20,20,30,20,10]],['93',25500,[31500,30000,23500,21000,34500,33500,38200,20900],[100,150,200,200,100,100,50,100]],['95',1100,[1600,1500,1400,1300,1200,1100,1000,900],[5,10,10,10,25,20,10,10]],
  ['96',28,[21,28,30,32,36],[5,10,20,10,5]],['97',428,[350,400,500,520,600],[100,300,100,300,200]],['99',170,[160,130,180,190,200,210],[10,10,30,20,10,20]],['rr-thu',100,[90,110,130],[2,5,3]]]) sol(id,...surveyW(start,values,counts));
sol('94',riskW([.3,.1,.3,.3],[.1,.55,.1,.25])[0]);
const pairSol = (id,names,probs,series,cv) => { const all = series.map(r=>weighted(r,probs)), top = all[0].sd>all[1].sd?0:1;
  sol(id,cv?[]:W('Xác suất mỗi trạng thái','P_{i} = [[1||Số trạng thái]]','P_{i} = [[1||4]] = 0,25'),...names.flatMap((name,i)=>riskW(series[i],probs,{name,cv})),
    text('So sánh rủi ro',`${names[top]} có độ lệch chuẩn ${pc(all[top].sd)}, cao hơn ${pc(all[1-top].sd)} của ${names[1-top]}, nên mức sinh lời của ${names[top]} dao động mạnh hơn.${cv?` Tính trên mỗi đơn vị sinh lời, CV của ${names[0]} là ${nf(all[0].sd/all[0].mean,3)} và của ${names[1]} là ${nf(all[1].sd/all[1].mean,3)}.`:''}`)); };
pairSol('98',['P','Q'],[.25,.25,.25,.25],[[.04,.06,.09,.04],[.05,.07,.10,.14]]);
pairSol('101',['FPT','SAM'],[.3,.4,.3],[[.15,.09,.18],[.2,.05,.12]],true);
sol('84',W('Kiểm tra tổng xác suất','ΣP_{i} = 100%','0,05 + 0,2 + 0,1 + 0,3 + 0,2 + 0,15 = 100%'),...riskW([-.6,-.3,-.1,.2,.4,.8],[.05,.2,.1,.3,.2,.15]));
sol('85',W('Lãi tái đầu tư mỗi quý','i_{quý} = [[Lãi suất năm||4]]','= [[12%||4]] = 3%'),W('Tổng cổ tức cuối năm','FV = C × [(1 + i)^{3} + (1 + i)^{2} + (1 + i) + 1]',`= 1.250 × ((1 + 3%)^{3} + (1 + 3%)^{2} + (1 + 3%) + 1) = ${nf(fv85)} đ`),
  W('Mức sinh lời cả năm','R = [[(P_{1} − P_{0}) + Cổ tức||P_{0}]]',`= ${fr(`(71.000 − 65.000) + ${nf(fv85)}`,'65.000')} = ${pc((6000+fv85)/65000)}`));
sol('86',W('Số cổ phiếu mua theo quyền','CP mới = [[CP đang giữ||4]]','= [[4.000||4]] = 1.000 CP'),W('Vốn bỏ ra','Vốn = Số CP × Giá mua','Đầu năm = 4.000 × 31.500 = 126.000.000 đ','Ngày 12/11 = 1.000 × 20.000 = 20.000.000 đ'),
  W('Lãi vốn trước thuế','Lãi vốn = Tiền bán − Tổng vốn bỏ ra',`= 5.000 × 30.700 − 126.000.000 − 20.000.000 = ${dong(gain86)}`),W('Cổ tức trước thuế','Cổ tức = Số CP ngày chốt × Cổ tức một CP',`= 5.000 × 1.750 = ${dong(div86)}`),
  W('Tổng lãi sau thuế','Lãi sau thuế = Lãi vốn × (1 − 20%) + Cổ tức × (1 − 5%)',`= ${nf(gain86)} × (1 − 20%) + ${nf(div86)} × (1 − 5%) = ${dong(afterTax86)}`),
  W('Vốn bình quân theo thời gian','Vốn bình quân = Vốn đầu năm + Vốn thêm × [[Số ngày còn lại||365]]',`= 126.000.000 + 20.000.000 × [[49||365]] = ${dong(capital86)}`,'#Từ 12/11 đến 31/12 còn 49 ngày.'),
  W('Mức sinh lời danh nghĩa','R = [[Lãi sau thuế||Vốn bình quân]]',`= ${fr(nf(afterTax86),nf(capital86,0))} = ${pc(nominal86)}`),W('Mức sinh lời thực','R_{thực} = [[1 + R_{danh nghĩa}||1 + Lạm phát]] − 1',`= ${fr(`1 + ${pc(nominal86)}`,'1 + 8,34%')} − 1 = ${pc((1+nominal86)/1.0834-1)}`));
sol('90',W('Giá trị cổ tức ở cuối năm 2','FV = D_{1} × (1 + i) + D_{2}','= 2.000 × (1 + 10%) + 2.000 = 4.200 đ'),W('Mức sinh lời cả kỳ','R = [[(P_{2} − P_{0}) + FV||P_{0}]]','= [[(110.000 − 100.000) + 4.200||100.000]] = 14,2%'));
sol('91',W('Mức sinh lời gộp ba năm','R = (1 + R_{1}) × (1 + R_{2}) × (1 + R_{3}) − 1','= (1 + 15%) × (1 + 20%) × (1 + 10%) − 1 = 51,8%'),W('Mức sinh lời bình quân năm','R_{bq} = (1 + R)^{1/n} − 1',`= (1 + 51,8%)^{1/3} − 1 = ${pc(1.518**(1/3)-1)}`));

// ── Câu hỏi thêm của các bài khớp lệnh ──
const at = id => exerciseById[id].fields[0].value;
const qtyOf = (id,label) => exerciseById[id].fields.find(f=>f.label===label).value;
more('23',text('Lệnh bán của nhà đầu tư A','A là lệnh bán số 2, giá 30.000 đ thấp hơn giá khớp nên được ưu tiên. A bán được đủ 1.000 CP.'));
more('24',cashB('24','A8'));
more('31',cashB('31','A1'));
function cashB(id,name) { const q = qtyOf(id,`Khối lượng mua của lệnh ${name}`); return W(`Số tiền B trả cho lệnh ${name}, chưa gồm phí`,'Số tiền = Số CP khớp × Giá khớp',`= ${nf(q)} × ${nf(at(id))} = ${dong(q*at(id))}`); }
more('25',text('Lệnh mua của ông A',`A đặt mua 3.000 CP giá 20.000 đ, nằm trong lệnh mua số 5. Lệnh 5 khớp ${cp(qtyOf('25','Khối lượng mua của lệnh 5'))}.`),sharesW(180000,40000),netW(5372,1352),W('Phần thuộc cổ phiếu ưu đãi','Phần ưu đãi = Vốn ưu đãi + Cổ tức chưa trả','= 300 triệu + 300 triệu × 10% = 330 triệu đ'),
  W('Vốn của cổ đông thường','Vốn cổ đông thường = Tài sản ròng − Phần ưu đãi','= 4.020 triệu − 330 triệu = 3.690 triệu đ'),bvW('Giá trị sổ sách một cổ phiếu thường',3690,140000));
more('26',cashW('Số tiền A phải trả',1000,at('26'),.004,true));
more('28',text('Lệnh của nhà đầu tư A','A đặt mua 500 CP giá 57.000 đ, nằm trong lệnh mua số 4 đã khớp hết, nên A mua được đủ 500 CP.'),...divW({d0:1500,growth:[0,0,0],g:.05,r:.1,title:'Giá ước định ngày 01/01/N',note:prev}).steps,text('So với thị trường',`Giá khớp ${dong(at('28'))} cao hơn giá ước định ${dong(d28.value)}, tức thị trường đang định giá cao hơn.`));
const q29 = qtyOf('29','Khối lượng mua của lệnh 5');
more('29',W('Chia lệnh 5 cho ba khách cùng giá','Cùng giá thì ai vào lệnh trước được khớp trước',`5A = 1.700 CP, 5B = 2.560 CP`.replace(/^/,'#'),`5C nhận phần còn lại = ${nf(q29)} − (1.700 + 2.560) = ${cp(q29-4260)}`));
const q30 = qtyOf('30','Khối lượng mua của lệnh 4');
more('30',text('Chia lệnh 4 cho X và Y',`Lệnh 4 chỉ khớp ${cp(q30)}. X vào lúc 9:05, trước Y, nên X nhận cả ${cp(q30)}, Y khớp 0 CP. Phần LO chưa khớp còn hiệu lực trong ngày, chờ đợt khớp sau.`));
more('73',text('Lệnh bán của B',`B là lệnh bán số 3, giá 24.300 đ bằng giá khớp, đứng sau ATO và các giá thấp hơn. B bán được ${cp(qtyOf('73','Khối lượng bán của lệnh 3'))}.`),W('Giá ước định cổ phiếu H','P = [[D||r]]','P = [[2.300||10%]] = 23.000 đ','#Cổ tức ổn định mãi nên g = 0.'),text('So với thị trường',`Giá khớp ${dong(at('73'))} cao hơn giá ước định 23.000 đ.`));
const x75 = divW({d0:d75,growth:[.2,.2],g:.07,r:.12,at:1,title:'Giá bán ước định sau một năm',note:yearN});
const hprW = (d1,p1,p0) => W('Mức sinh lời một năm','R = [[D_{1} + (P_{1} − P_{0})||P_{0}]]',`= ${fr(`${nf(d1)} + (${nf(p1,0)} − ${nf(p0)})`,nf(p0))} = ${pc((d1+p1-p0)/p0)}`,'#P_{0} là giá khớp vừa tìm được.');
more('75',sharesW(635500,100000),...earnW({ebt:1575,tax:.2,shares:535500,payout:.7}),...x75.steps,hprW(d75*1.2,p75,at('75')));
more('76',sharesW(300000,60000),prefW(17000,.10),...earnW({ebt:625,tax:.2,pref:17,shares:240000,payout:.7}),W('Cổ tức năm N+3','D_{3} = D_{0} × (1 + g)^{3}',`D_{3} = ${nf(eps76*.7)} × (1 + 8%)^{3} = ${nf(eps76*.7*1.08**3)} đ`),gordonW('Giá bán ước định cuối năm N+2',{d1:eps76*.7*1.08**3,g:.08,r:.12,at:2}),peW(at('76'),eps76));
more('77',text('Lệnh mua của ông A','A đặt 5.000 CP giá 30.300 đ, cao hơn giá khớp và nằm trong lệnh mua số 5 đã khớp hết, nên A mua được đủ 5.000 CP.'),sharesW(100000,4800),...earnW({ebt:350,tax:.2,shares:95200,payout:.6}),W('Cổ tức năm N+3','D_{3} = D_{0} × (1 + g)^{3}',`D_{3} = ${nf(d77)} × (1 + 8%)^{3} = ${nf(d77*1.08**3)} đ`),gordonW('Giá bán ước định sau hai năm',{d1:d77*1.08**3,g:.08,r:.14,at:2}));
more('78',sharesW(370000,20000),netW(7474,2000),W('Phần thuộc cổ phiếu ưu đãi','Phần ưu đãi = Vốn ưu đãi + Cổ tức chưa trả','= 100 triệu + 100 triệu × 12% = 112 triệu đ'),W('Vốn của cổ đông thường','Vốn cổ đông thường = Tài sản ròng − Phần ưu đãi','= 5.474 triệu − 112 triệu = 5.362 triệu đ'),bvW('Giá trị sổ sách một cổ phiếu thường',5362,350000),
  ...divW({d0:1500,growth:[.15,.15],g:.06,r:.12,at:1,title:'Giá bán ước định sau một năm',note:yearN}).steps,hprW(1725,p78,at('78')));
more('79',sharesW(4500000,0,300000),prefW(250000,.12),...earnW({ebt:20000,tax:.2,pref:300,shares:4800000,payout:.7}),...divW({d0:d79,growth:[.15,.15,.15],g:.06,r:.14,title:'Giá ước định cuối năm N',note:yearN}).steps,buyW(p79,at('79')));
more('80',cashW('Số tiền A thu về',qtyOf('80','Số cổ phiếu ông A bán được'),at('80'),.005,false),sharesW(1300000,100000),...earnW({ebt:6000,tax:.2,shares:1200000,payout:.7}),...divW({d0:2800,growth:[.14,.14,.14,.12,.12],g:.06,r:.1,at:2,title:'Giá B bán cuối năm N+2',note:yearN}).steps);
more('81',text('Lệnh bán của A','A bán 5.000 CP giá 24.000 đ, thấp hơn giá khớp. Cả nhóm lệnh bán số 8 gồm 7.850 CP đều khớp, nên A bán được đủ.'),cashW('Số tiền A thu về',5000,at('81'),.004,false),sharesW(600000,60000),...earnW({ebt:1500,tax:.2,shares:540000,payout:.6,name:'Cổ tức'}),dyW(d81,at('81')));

// ── Ví dụ, đề thi, bài tổng hợp ──
const manualDiv = (d0,g,last) => W('Cổ tức từng năm','D_{t} = D_{t−1} × (1 + g_{t})',...g.map((x,i)=>{ const before = g.slice(0,i).reduce((v,y)=>v*(1+y),d0); return `D_{${i+1}} = ${nf(before)} × (1 + ${pc(x)}) = ${nf(before*(1+x))}`; }),last&&`#${last}`);
part('vd3',0,manualDiv(4,[.15,.15,.15]),W('Giá mua tối đa hôm nay','P_{0} = [[D_{1}||1 + i]] + [[D_{2}||(1 + i)^{2}]] + [[D_{3} + P_{3}||(1 + i)^{3}]]',`P_{0} = ${pvSum(.12,[4.6,5.29,'6,08 + 97'])}`,`= ${pvTerms(.12,[4.6,5.29,103.0835])}`,`= ${usd2(pv(.12,[4.6,5.29,103.0835]))}`),W('Giá cuối năm thứ 2','P_{2} = [[D_{3} + P_{3}||1 + i]]',`P_{2} = [[6,08 + 97||1 + 12%]] = ${usd2(103.0835/1.12)}`,'#Đứng ở cuối năm 2 chỉ còn các khoản của năm 3.'));
part('vd4',0,gordonW('a. Giá hiện tại',{d0:3000,g:.08,r:.11}),W('b. Cổ tức năm 4','D_{4} = D_{0} × (1 + g)^{4}',`D_{4} = 3.000 × (1 + 8%)^{4} = ${nf(vd4d)} đ`),gordonW('b. Giá cuối năm 4',{d0:vd4d,g:.08,r:.14,at:4}),text('Lỗi hay gặp','Dùng D_{4} thay cho D_{5} ở tử số. Giá cuối năm 4 tính từ cổ tức của năm 5.'));
part('vd5',0,W('Giá cổ phiếu khi cổ tức không đổi','P_{0} = [[D||i]]','P_{0} = [[5.000||10%]] = 50.000 đ','#g = 0. Cách tính này cũng dùng cho cổ phiếu ưu đãi.'));
part('vd7',0,W('Cổ tức hiện tại','D_{0} = EPS × Hệ số chi trả','D_{0} = 6.000 × 60% = 3.600 đ'),manualDiv(3600,[.1,.1,.1,.1,.1]),W('EPS năm 5','EPS_{5} = EPS_{0} × (1 + g)^{5}',`EPS_{5} = 6.000 × (1 + 10%)^{5} = ${nf(6000*1.1**5)} đ`,'#Hệ số chi trả không đổi nên EPS tăng cùng tốc độ với cổ tức.'),W('Giá cuối năm 5','P_{5} = P/E × EPS_{5}',`P_{5} = 15 × ${nf(6000*1.1**5)} = ${dong(vd7p)}`),
  W('Giá hiện tại','P_{0} = [[D_{1}||1 + i]] + … + [[D_{5} + P_{5}||(1 + i)^{5}]]',`P_{0} = ${pvSum(.13,vd7d.map((d,i)=>i===4?`${nf(d)} + ${nf(vd7p)}`:d))}`,`= ${pvTerms(.13,vd7d.map((d,i)=>i===4?d+vd7p:d))}`,`= ${dong(pv(.13,vd7d.map((d,i)=>i===4?d+vd7p:d)))}`));
part('vd8',0,sharesW(1304000,254000),...earnW({ebt:4000,tax:.25,shares:1050000,payout:.7}),...vd8a.steps,vd8b.steps[2]);
part('vd9',0,sharesW(500000,50000),prefW(30000,.15),...earnW({ebt:1450,tax:.25,pref:45,shares:450000,payout:.6}),...divW({d0:vd9d,growth:[.15,.15,.08],g:.08,r:.14,title:'Giá trị hiện tại của dòng tiền C nhận',note:yearN}).steps,buyW(vd9v,27500));
part('de02',1,...earnW({ebt:3600,tax:.25,shares:1200000,payout:.6}),...divW({d0:de2d,growth:[.09,.09,.07],g:.07,r:.16,at:3,note:yearN}).steps,text('Mốc thời gian','Đầu năm N+4 chính là cuối năm N+3, nên P_{3} là giá cần tìm.'));
part('de04',0,...earnW({ebt:4500,tax:.2,shares:2500000,payout:.4}),...divW({d0:de4d,growth:[.07,.07,.05],g:.05,r:.15,at:3,note:yearN}).steps,W('Giá trị hiện tại nếu bán được 21.000 đ','PV = [[D_{1}||1 + r]] + [[D_{2}||(1 + r)^{2}]] + [[D_{3} + Giá bán||(1 + r)^{3}]]',`PV = ${pvSum(.15,[de4f[0],de4f[1],`${nf(de4f[2])} + 21.000`])}`,`= ${pvTerms(.15,[de4f[0],de4f[1],de4f[2]+21000])}`,`= ${dong(de4v)}`),buyW(de4v,20000));
part('de04',1,couponW(2e5,.12),bondW('Giá đầu năm thứ 4, còn 4 năm',{c:24000,face:2e5,n:4,r:.12},'#Lãi suất chiết khấu bằng lãi suất danh nghĩa nên giá bằng mệnh giá.'),bondW('Giá đầu năm thứ 5, còn 3 năm',{c:24000,face:2e5,n:3,r:.14}),buyW(de4b,195000));
part('bt26-5',0,W('Vốn cổ đông thu được','Vốn thu được = Số CP × Giá phát hành','= 1.000.000 × 15.000 = 15 tỷ đ','#Gồm 10 tỷ theo mệnh giá 10.000 đ và 5 tỷ thặng dư vốn.'),W('Vốn hóa thị trường','Vốn hóa = Số CP lưu hành × Giá thị trường','= 1.000.000 × 20.000 = 20 tỷ đ','#Giá thị trường tăng không đưa thêm tiền về công ty.'));
part('bt26-5',2,sharesW(15200000,0,1000000)); part('bt26-5',3,sharesW(81700000,0,4000000),W('Tổng số cổ phiếu lưu hành','Tổng = CP thường + CP ưu đãi','= 85.700.000 + 5.000.000 = 90.700.000 CP'));
part('bt26-5',4,sharesW(300000,50000,100000),netW(15468,5368),W('Phần thuộc cổ phiếu ưu đãi','Phần ưu đãi = Vốn ưu đãi + Cổ tức còn nợ','Vốn ưu đãi = 25.000 × 10.000 = 250 triệu đ','Cổ tức còn nợ = 250 triệu × 15% × 2 = 75 triệu đ','Phần ưu đãi = 250 triệu + 75 triệu = 325 triệu đ','#Nợ cổ tức năm trước và năm N.'),
  W('Vốn của cổ đông thường','Vốn cổ đông thường = Tài sản ròng − Phần ưu đãi','= 10.100 triệu − 325 triệu = 9.775 triệu đ'),bvW('Giá trị sổ sách một cổ phiếu thường',9775,350000,'#Bảng cân đối cuối năm đã phản ánh tiền mua lại cổ phiếu, không trừ lần nữa.'),exerciseById['bt26-5'].parts[4].steps.at(-1));
part('bt26-6',0,cashW('Số tiền ông B phải trả',3500,40500,.004,true),text('Lưu ý','Dùng khối lượng của riêng ông B, không dùng 29.000 CP của toàn phiên.'));
part('bt26-6',1,text('Lệnh có khớp không?','Giá đặt bán 27.000 đ thấp hơn giá khớp 27.300 đ nên lệnh khớp và được hưởng giá 27.300 đ.'),cashW('Số tiền ông A nhận',1250,27300,.0005,false));
part('bt26-6',2,text('Giá giới hạn 30.400 đ','Mua tối đa 30.400 đ, thấp hơn giá khớp 30.500 đ, nên lệnh không khớp và số tiền phải trả là 0 đ.'),cashW('Giá giới hạn 30.700 đ: lệnh khớp',1000,30500,.005,true));
const prefPrice = (par,rate,i) => [W('Cổ tức ưu đãi mỗi cổ phiếu','D_{p} = Mệnh giá × Tỷ lệ cổ tức',`D_{p} = ${nf(par)} × ${pc(rate)} = ${dong(par*rate)}`),W('Giá cổ phiếu ưu đãi','P_{p} = [[D_{p}||i]]',`P_{p} = ${fr(nf(par*rate),pc(i))} = ${nf(par*rate/i)} đ`)];
part('bt26-7a',0,...prefPrice(10000,.15,.1)); part('bt26-7a',1,...prefPrice(10000,.2,.15),buyW(2000/.15,12000));
part('bt26-7a',2,gordonW('Giá cổ phiếu ATZ',{d0:4200,g:.09,r:.12})); part('bt26-7a',3,gordonW('Giá cổ phiếu N&Z',{d0:4200,g:.1,r:.13}),buyW(154000,145000));
part('bt26-7a',5,...earnW({ebt:6700,tax:.2,shares:3200000,payout:.7}),gordonW('Giá cổ phiếu HYP',{d0:bt7d,g:.08,r:.09}),text('Lưu ý','Chênh lệch r − g chỉ 1% nên giá rất nhạy: r tăng lên 10% thì giá giảm một nửa.'));
part('bt26-7a',6,sharesW(2404000,384000),...earnW({ebt:4000,tax:.2,shares:2020000,payout:.8})); part('bt26-7a',7,gordonW('Giá cổ phiếu',{d0:4980,g:.065,r:.09}));
part('bt26-7b',0,W('Tiền lãi đơn','Lãi = Vốn × i × n','= 2.000 × 12% × 4 = 960 USD'),W('Tổng số tiền nhận được','Tổng = Vốn + Lãi','= 2.000 + 960 = 2.960 USD'));
part('bt26-7b',1,couponW(3e5,.1),bondW('Giá ước định, còn 4 năm',{c:30000,face:3e5,n:4,r:.12}),buyW(btBond,245000));
part('bt26-7b',2,couponW(3e5,.15),...irrW('IRR của A',310000,[45000,45000,370000])); part('bt26-7b',3,bondW('Giá B bán, trái phiếu còn 2 năm',{c:15000,face:1e5,n:2,r:.12},'#Đã trả lãi 2 lần, B giữ thêm 1 năm: 5 − 3 = 2 năm.'));
part('bt26-7b',4,couponW(1e5,.15),...irrW('YTM của Bình',94000,[15000,115000])); part('bt26-7b',5,couponW(5e5,.12),bondW('Giá B bán, trái phiếu còn 2 năm',{c:60000,face:5e5,n:2,r:.13},'#Lãi suất thị trường 13% cao hơn lãi danh nghĩa 12% nên giá thấp hơn mệnh giá.'));
part('bt26-7c',2,W('Mức sinh lời một năm','R = [[(P_{1} − P_{0}) + D||P_{0}]]','= [[(1.300 − 990) + 0||990]] = 31,31%'));
for (const item of exercises) if (item.parts) item.steps = item.parts.flatMap(p=>p.steps);
