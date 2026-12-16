// Ví dụ vd1–vd11, đề TTTC/01–05 và bài tổng hợp chương 5–7. Mọi đáp số tính bằng hàm, không gõ tay.
function addProblem(id, topic, title, source, prompt, parts, config = {}) {
  const item = byId(id, topic, title, {prompt, source, parts, pages:config.pages,
    fields:parts.flatMap(part=>part.fields ?? []), steps:parts.flatMap(part=>part.steps),
    hint:'Làm lần lượt từng ý. Ghi công thức, thay số, giữ số chưa làm tròn cho ý sau.', ...config});
  if (exerciseById[id]) throw new Error(`Bài trùng ${id}`);
  exercises.push(item);
  exerciseById[id] = item;
}
const dec = value => vi(value,2);
const irrSteps = irrW;

function auctionPart(title, label, orders, reference, {client, fee = .005, mode = 'book-only'} = {}) {
  const r = matchBook(orders, reference, mode);
  const tied = r.rows.filter(row=>row.match===r.match);
  const fields = [stepField(label,r.price,'Chọn mức giá có min(lũy kế mua, lũy kế bán) lớn nhất.'),shareField('Khối lượng khớp',r.match,'Số nhỏ hơn giữa hai lũy kế tại giá khớp.'),
    stepField('Tổng giá trị giao dịch',r.price*r.match,'Giá khớp × khối lượng khớp, chỉ tính một phía.')];
  const steps = auctionW(orders,r,reference,{krx:mode==='krx-ceiling'});
  // Điểm a quy chế KRX: mọi lệnh mua giá cao hơn và bán giá thấp hơn giá khớp phải khớp hết.
  const beyond = (which,price) => orders.filter(o=>o[1]===which && (typeof o[2]==='string' || (which==='buy' ? o[2]>price : o[2]<price))).reduce((sum,o)=>sum+o[3],0);
  const strict = tied.filter(row=>beyond('buy',row.price)<=r.match && beyond('sell',row.price)<=r.match)
    .sort((a,b)=>Math.abs(a.price-reference)-Math.abs(b.price-reference))[0];
  if (strict && strict.price!==r.price) steps.push(`Lưu ý: ${money(r.price)} là đáp số theo cách của đề (nhiều mức cùng khối lượng thì lấy mức gần tham chiếu nhất). Nếu áp dụng điểm a quy chế KRX trên slide, các lệnh mua giá cao hơn giá khớp phải khớp hết, khi đó giá khớp là ${money(strict.price)}. Đọc xem đề yêu cầu bộ quy tắc nào.`);
  if (client) {
    const [who,side,price,qty] = client, buy = side==='buy';
    const ok = buy ? price>r.price : price<r.price;
    if (!ok) throw new Error(`${title}: lệnh ${who} ở giá biên, cần xử lý riêng`);
    const cash = qty*r.price*(buy?1+fee:1-fee);
    fields.push(selectYes(`Lệnh của ${who} có được thực hiện?`,true),stepField(buy?`${who} phải trả`:`${who} thu về`,cash,buy?'Mua: cộng phí môi giới.':'Bán: trừ phí môi giới.'));
    steps.push(W(`Lệnh của ${who} có được thực hiện không?`,buy?'Mua được khi Giá đặt mua > Giá khớp':'Bán được khi Giá đặt bán < Giá khớp',`#Giá đặt ${money(price)} ${buy?'cao':'thấp'} hơn giá khớp ${money(r.price)}, nên lệnh được ưu tiên về giá và khớp toàn bộ ${cp(qty)}.`),
      cashW(buy?`Số tiền ${who} phải trả`:`Số tiền ${who} thu về`,qty,r.price,fee,buy));
  }
  return {title,fields,steps,orders,table:table(['Giá thử','Lũy kế mua','Lũy kế bán','Có thể khớp'],[...r.rows].reverse().map(row=>[vi(row.price),vi(row.buy),vi(row.sell),vi(row.match)]))};
}
const side = (which,text) => text.trim().split(/\s+/).map(chunk=>{
  const [name,qty,price] = chunk.split('@');
  return [name,which,/^AT/.test(price)?price:Number(price),Number(qty)];
});

function bondResale(title, {face,coupon,buyPrice,sellPrice,held,left,rate}) {
  const c = face*coupon, exit = bondPrice(face,c,left-1,rate);
  const flows = Array.from({length:held},(_,i)=>i===held-1?c+sellPrice:c);
  return {title,fields:[percentField('Lãi suất hoàn vốn (IRR) của A',100*irr(buyPrice,flows)),stepField('Giá B có thể bán sau 1 năm',exit,'Chiết khấu dòng tiền còn lại.'),
      percentField('Lãi suất hiện hành của B',100*c/sellPrice),percentField('Mức lời (lỗ) về vốn của B',100*(exit-sellPrice)/sellPrice),percentField('Lãi suất kỳ hạn của B',100*(c+exit-sellPrice)/sellPrice)],
    steps:[couponW(face,coupon),...irrW('IRR',buyPrice,flows),bondW(`Giá B bán sau 1 năm, khi trái phiếu còn ${left-1} năm`,{c,face,n:left-1,r:rate}),...holdW(c,sellPrice,exit,' của B')]};
}

// Định giá cổ phiếu tại cuối năm `at` và giải thích từng dòng cổ tức.
const stockSteps = (name,d0,growth,g,r,at = 0) => divW({d0,growth,g,r,at,title:`Giá cổ phiếu cần tìm: ${name}`});
function surveyPart(title, start, values, counts, unit) {
  const rates = values.map(v=>(v-start)/start), r = weighted(rates,counts), total = counts.reduce((a,b)=>a+b,0), p = i=>r.probs[i];
  return {title,fields:[percentField('Mức sinh lời kỳ vọng E(R)',100*r.mean),percentField('Độ lệch chuẩn (mức rủi ro)',100*r.sd)],
    steps:surveyW(start,values,counts),
    table:table([`Dự đoán (${unit})`,'Xác suất Pᵢ','Mức sinh lời Rᵢ','Pᵢ(Rᵢ − E(R))² (%²)'],values.map((v,i)=>[vi(v),vi(p(i),2),pct(100*rates[i]),dec(1e4*p(i)*(rates[i]-r.mean)**2)]))};
}
const surveyTable = (unit,values,counts) => table([`Giá trị sau 1 năm (${unit})`,'Số người dự đoán'],values.map((v,i)=>[vi(v),vi(counts[i])]));

const vdSource = 'Các dạng bài tập TTTC';
const vd1 = auctionPart('Khớp lệnh và tiền thanh toán','Giá mở cửa',[...side('buy','M3@5400@ATO M6@8500@58500 M4@6550@57000 M2@3500@55500 M5@4600@55000 M1@2000@54500 M7@3450@54000'),
  ...side('sell','B6@2500@ATO B2@7500@54500 B1@1500@55000 B5@3500@55500 B3@5450@56500 B4@4500@57000')],54700,{client:['Nhà đầu tư A','buy',57000,500],fee:.003});
addProblem('vd1','khop','Ví dụ 1 · Khớp lệnh, phí và tiền thanh toán',vdSource,
  'Sở giao dịch đấu giá định kỳ xác định giá mở cửa cổ phiếu X với sổ lệnh bên dưới. Giá đóng cửa phiên trước là 54.700 đ, phí môi giới 0,3% giá trị giao dịch.\n1. Nhà đầu tư A đặt mua 500 cổ phiếu giá 57.000 đ và lệnh đã vào hệ thống. A có mua được không, phải trả bao nhiêu?\n2. Xác định khối lượng khớp và các lệnh được thực hiện.\n3. Tính tổng giá trị giao dịch.',
  [vd1],{tables:[orderBody(vd1.orders)],notice:'Tài liệu gốc ghi ATC trong phiên mở cửa; ở đây hiểu là ATO. Cách cộng lũy kế không đổi.'});
const vd2 = auctionPart('Khớp lệnh đóng cửa','Giá đóng cửa',[...side('buy','A7@4000@ATC A4@12500@19300 A3@8000@19200 A1@14500@19100 A6@9000@19000 A5@16500@18900 A2@7000@18800'),
  ...side('sell','B2@2000@ATC B1@6000@18900 B4@10000@19000 B3@9500@19100 B6@16000@19200 B5@8500@19300')],18900);
addProblem('vd2','khop','Ví dụ 2 · Giá đóng cửa và phân bổ lệnh',vdSource,
  'Sở giao dịch khớp lệnh định kỳ xác định giá đóng cửa cổ phiếu H. Giá đóng cửa phiên gần nhất là 18.900 đ.\n1. Xác định giá đóng cửa.\n2. Xác định các lệnh và số cổ phiếu từng lệnh được thực hiện.',[vd2],{tables:[orderBody(vd2.orders)]});

const vd3d = [4.6,5.29,6.0835];
const usd = (label,value) => stepField(label,value,'Chiết khấu theo 12%.','USD',2,.03);
addProblem('vd3','cophieu','Ví dụ 3 · Định giá với kỳ nắm giữ ba năm',vdSource,
  'Công ty A vừa trả cổ tức D₀ = 4 USD/cổ phiếu. Cổ tức dự kiến tăng 15%/năm trong 3 năm tới. Bạn dự định giữ 3 năm rồi bán với giá P₃ = 97 USD. Lãi suất thị trường 12%/năm. Nên mua với giá tối đa bao nhiêu (P₀)? Giá cổ phiếu cuối năm thứ 2 (P₂) là bao nhiêu?',
  [{title:'Định giá khi nắm giữ có thời hạn',fields:[usd('Cổ tức năm 3 (D₃)',vd3d[2]),usd('Giá hiện tại P₀',pv(.12,[4.6,5.29,103.0835])),usd('Giá cuối năm 2 (P₂)',103.0835/1.12)],
    steps:['D₁ = 4 × 1,15 = 4,6; D₂ = 4,6 × 1,15 = 5,29; D₃ = 5,29 × 1,15 = 6,08 USD.',`P₀ = D₁/1,12 + D₂/1,12² + (D₃ + P₃)/1,12³ = 4,6/1,12 + 5,29/1,12² + 103,08/1,12³ = ${dec(pv(.12,[4.6,5.29,103.0835]))} USD. Mua từ giá này trở xuống thì đạt ít nhất 12%/năm.`,
      `Tại cuối năm 2 chỉ còn các khoản của năm 3: P₂ = (6,08 + 97)/1,12 = ${dec(103.0835/1.12)} USD.`]}]);
const vd4d = 3000*1.08**4;
addProblem('vd4','cophieu','Ví dụ 4 · Cổ tức tăng đều',vdSource,
  'Công ty B trả cổ tức D₀ = 3.000 đ/cổ phiếu, tăng trưởng 8%/năm vĩnh viễn.\na. Định giá cổ phiếu hiện tại khi lãi suất thị trường 11%/năm.\nb. Định giá cổ phiếu cuối năm thứ 4 khi lãi suất thị trường 14%/năm.',
  [{title:'Mô hình tăng trưởng đều',fields:[stepField('Giá hiện tại P₀',108000),stepField('Cổ tức năm 4 (D₄)',vd4d),stepField('Giá cuối năm 4 (P₄)',vd4d*1.08/.06)],
    steps:['a. P₀ = D₀(1 + g)/(i − g) = 3.000 × 1,08/(11% − 8%) = 3.240/3% = 108.000 đ.',`b. D₄ = 3.000 × 1,08⁴ = ${dec(vd4d)} đ. P₄ = D₄ × 1,08/(14% − 8%) = ${money(vd4d*1.08/.06)}.`,'Lỗi hay gặp: dùng D₄ thay cho D₅ ở tử số. Giá cuối năm 4 tính từ cổ tức của năm 5.']}]);
addProblem('vd5','cophieu','Ví dụ 5 · Cổ tức cố định',vdSource,'Công ty A trả cổ tức 5.000 đ/cổ phiếu và duy trì vĩnh viễn mức này. Lãi suất thị trường 10%/năm. Ước định giá cổ phiếu hiện tại.',
  [{title:'Cổ tức không đổi',fields:[stepField('Giá hiện tại P₀',50000)],steps:['Cổ tức không đổi nên g = 0: P₀ = D/i = 5.000/10% = 50.000 đ. Cách tính này cũng dùng cho cổ phiếu ưu đãi.']}]);
const vd6 = [0,1,2].map(at=>stockSteps(`P${at}`,4500,[.18,.18,.18],.07,.13,at));
addProblem('vd6','cophieu','Ví dụ 6 · Cổ tức tăng theo hai giai đoạn',vdSource,
  'Công ty C trả cổ tức D₀ = 4.500 đ/cổ phiếu. Cổ tức tăng 18%/năm trong 3 năm đầu, từ năm thứ tư tăng 7%/năm mãi mãi. Lãi suất thị trường 13%/năm. Ước định giá hiện tại, giá cuối năm 1 và cuối năm 2.',
  [{title:'Định giá ở ba thời điểm',fields:vd6.map((v,i)=>stepField(['Giá hiện tại P₀','Giá cuối năm 1 (P₁)','Giá cuối năm 2 (P₂)'][i],v.value)),steps:[...vd6[0].steps,vd6[1].steps[2],vd6[2].steps[2],'Kiểm tra chéo: P₀ = (D₁ + P₁)/(1 + i). Giá tăng dần theo thời gian vì các khoản cổ tức lớn đến gần hơn.']}]);
const vd7d = [1,2,3,4,5].map(i=>3600*1.1**i), vd7p = 15*6000*1.1**5;
addProblem('vd7','cophieu','Ví dụ 7 · Định giá bằng EPS và P/E',vdSource,
  'Công ty D có cổ tức tăng 10%/năm trong 5 năm tới. EPS hiện tại 6.000 đ, tỷ lệ chi trả cổ tức 60%. P/E cuối năm thứ 5 là 15. Lãi suất thị trường 13%/năm. Ước định giá hiện tại.',
  [{title:'Giá bán cuối kỳ từ P/E',fields:[stepField('Cổ tức D₀',3600),stepField('EPS năm 5',6000*1.1**5),stepField('Giá cuối năm 5 (P₅)',vd7p),stepField('Giá hiện tại P₀',pv(.13,vd7d.map((d,i)=>i===4?d+vd7p:d)))],
    steps:['D₀ = EPS × hệ số chi trả = 6.000 × 60% = 3.600 đ.',`Cổ tức: ${vd7d.map((d,i)=>`D${i+1} = ${dec(d)}`).join('; ')} đ.`,`Hệ số chi trả không đổi nên EPS₅ = D₅/60% = ${dec(6000*1.1**5)} đ. P₅ = P/E × EPS₅ = 15 × ${dec(6000*1.1**5)} = ${money(vd7p)}.`,
      `P₀ = ΣDₜ/1,13ᵗ + P₅/1,13⁵ = ${money(pv(.13,vd7d))} + ${money(vd7p/1.13**5)} = ${money(pv(.13,vd7d.map((d,i)=>i===4?d+vd7p:d)))}.`,'Một số bản chép tay ghi P₅ = 1.449.465 đ do đặt sai dấu thập phân; 15 × 9.663 chỉ bằng khoảng 144.946 đ.']}]);
const vd8d = 4e9*.75*.7/1050000, vd8g = [.14,.14,.14,.12,.12,.12], vd8a = stockSteps('P(N)',vd8d,vd8g,.06,.10), vd8b = stockSteps('P(N+3)',vd8d,vd8g,.06,.10,3);
addProblem('vd8','cophieu','Ví dụ 8 · Cổ tức ba giai đoạn',vdSource,
  'Công ty X đầu năm N có 1.304.000 cổ phiếu thường đã phát hành, tháng 3 mua lại 254.000. Lợi nhuận trước thuế năm N là 4.000 triệu đồng, thuế suất 25%. Hệ số chi trả cổ tức 0,7. Cổ tức tăng 14%/năm trong N+1 đến N+3, 12%/năm trong N+4 đến N+6, sau đó 6%/năm. Suất sinh lời yêu cầu 10%/năm.\n1. Ước định giá cổ phiếu cuối năm N.\n2. Ước định giá cổ phiếu sau ba năm nữa.',
  [{title:'Từ lợi nhuận đến giá cổ phiếu',fields:[shareField('Số cổ phiếu đang lưu hành',1050000),stepField('Cổ tức năm N',vd8d),stepField('Giá cuối năm N',vd8a.value),stepField('Giá cuối năm N+3',vd8b.value)],
    steps:['Cổ phiếu đang lưu hành = 1.304.000 − 254.000 = 1.050.000. LNST = 4.000 × (1 − 25%) = 3.000 triệu đồng.',`EPS = 3.000 triệu/1.050.000 = ${dec(3e9/1050000)} đ. D(N) = EPS × 0,7 = ${dec(vd8d)} đ.`,...vd8a.steps,vd8b.steps[2]]}]);
const vd9d = (1450e6*.75-45e6)*.6/450000, vd9f = [vd9d*1.15,vd9d*1.15**2,vd9d*1.15**2*1.08], vd9p = vd9f[2]*1.08/.06, vd9v = pv(.14,[vd9f[0],vd9f[1],vd9f[2]+vd9p]);
addProblem('vd9','cophieu','Ví dụ 9 · Cổ phiếu thường và ưu đãi',vdSource,
  'Ngày 01/01/N công ty X đã phát hành 500.000 cổ phiếu thường và 30.000 cổ phiếu ưu đãi tích lũy, không tham dự; mệnh giá 10.000 đ, cổ tức ưu đãi 15%/năm. Tháng 3/N mua lại 50.000 cổ phiếu thường. Lợi nhuận trước thuế năm N là 1.450 triệu đồng, thuế suất 25%. Hệ số chi trả cổ tức 0,6. Công ty đã trả đủ cổ tức ưu đãi các năm trước. Cổ tức tăng 15%/năm trong 2 năm tới, sau đó 8%/năm. Nhà đầu tư C mua cổ phiếu thường ngày 01/01/N+1 với giá 27.500 đ, giữ 3 năm, yêu cầu sinh lời 14%/năm.\n1. C có thể bán với giá bao nhiêu sau 3 năm?\n2. Quyết định đầu tư có đáp ứng yêu cầu không?',
  [{title:'Giá bán và kiểm tra quyết định',fields:[stepField('Cổ tức thường năm N',vd9d),stepField('Giá bán sau 3 năm',vd9p),stepField('Giá trị hiện tại của dòng tiền',vd9v),selectYes('Đáp ứng yêu cầu 14%/năm?',vd9v>=27500)],
    steps:['LNST = 1.450 × 75% = 1.087,5 triệu. Cổ tức ưu đãi = 30.000 × 10.000 × 15% = 45 triệu. Phần thuộc cổ đông thường = 1.042,5 triệu.',`Cổ phiếu thường lưu hành = 450.000. EPS = ${dec(1042.5e6/450000)} đ; D(N) = EPS × 0,6 = ${dec(vd9d)} đ.`,
      `D₁ = ${dec(vd9f[0])}; D₂ = ${dec(vd9f[1])}; D₃ = ${dec(vd9f[2])}; D₄ = ${dec(vd9f[2]*1.08)} đ. P₃ = D₄/(14% − 8%) = ${money(vd9p)}.`,
      `Giá trị hiện tại = D₁/1,14 + D₂/1,14² + (D₃ + P₃)/1,14³ = ${money(vd9v)}, ${vd9v>=27500?'cao':'thấp'} hơn giá mua 27.500 đ nên quyết định ${vd9v>=27500?'':'không '}đáp ứng yêu cầu.`]}]);
const vd10 = bondResale('Từ A sang B',{face:100000,coupon:.10,buyPrice:102000,sellPrice:99000,held:2,left:3,rate:.09});
const vd10y = irrSteps('YTM',99000,[10000,10000,110000]);
addProblem('vd10','traiphieu','Ví dụ 10 · Định giá và sinh lời trái phiếu',vdSource,
  'Trái phiếu X: mệnh giá 100.000 đ, kỳ hạn 5 năm, lãi 10%/năm trả cuối mỗi năm, giá phát hành 102.000 đ. A mua khi phát hành cách đây 2 năm, đã nhận lãi 2 lần và vừa bán cho B với giá 99.000 đ. Lãi suất thị trường ổn định 9%/năm.\n1. Tính lãi suất hoàn vốn của A.\n2. B định giữ 1 năm rồi bán. Tính giá bán, lãi suất hiện hành, mức lời (lỗ) về vốn, lãi suất kỳ hạn.\n3. Nếu B giữ đến đáo hạn, lãi suất đáo hạn là bao nhiêu?',
  [vd10,{title:'Giữ đến đáo hạn',fields:[percentField('Lãi suất đáo hạn (YTM) của B',100*irr(99000,[10000,10000,110000]))],steps:vd10y}]);
addProblem('vd11','ruiro','Ví dụ 11 · Kỳ vọng và rủi ro cổ phiếu',vdSource,'Cổ phiếu PND đang có giá 120 nghìn đồng. Kết quả điều tra mẫu về giá sau 1 năm ở bảng dưới.\n1. Xác định mức sinh lời kỳ vọng.\n2. Xác định mức độ rủi ro.',
  [surveyPart('Kỳ vọng và rủi ro',120,[100,130,140,150],[20,20,30,30],'nghìn đ')],{tables:[surveyTable('nghìn đ',[100,130,140,150],[20,20,30,30])]});

const examSource = n => `Đề thi TTTC/0${n} · hệ chính quy · 90 phút`;
const examIntro = 'Phần bài tập của đề. Phần lý thuyết có dàn ý trả lời ở cuối trang.\n';
const de1 = auctionPart('Bài 1 · Khớp lệnh','Giá mở cửa',[...side('buy','A1@5000@ATO A3@2550@15100 A2@1550@14900 A4@750@14700 A6@250@14600 A7@2800@14500 A5@3500@14200'),
  ...side('sell','B8@2000@ATO B7@1000@14200 B5@1050@14500 B4@5050@14600 B6@2000@14800 B2@3050@14900 B3@550@15000 B1@4000@15200')],14700,{client:['Nhà đầu tư A','buy',15100,1000]});
addProblem('de01','de-luyen','Đề TTTC/01 · 90 phút',examSource(1),examIntro+'Bài 1. Sở giao dịch đấu giá định kỳ xác định giá mở cửa cổ phiếu X với sổ lệnh bên dưới. Giá đóng cửa phiên trước 14.700 đ, phí môi giới 0,5%. Nhà đầu tư A đặt mua 1.000 cổ phiếu giá 15.100 đ: có mua được không, trả bao nhiêu? Xác định các lệnh được thực hiện và tổng giá trị giao dịch.\nBài 2. Trái phiếu X kỳ hạn 5 năm, mệnh giá 100.000 đ, lãi 10%/năm trả cuối năm. A mua khi phát hành bằng mệnh giá, đã nhận lãi 2 lần, bán lại cho B với giá 105.000 đ. Tính lãi suất hoàn vốn của A. B định giữ 1 năm rồi bán, lãi suất thị trường 9%/năm: tính giá bán, lãi suất hiện hành và lãi suất kỳ hạn.',
  [de1,bondResale('Bài 2 · Trái phiếu',{face:100000,coupon:.10,buyPrice:100000,sellPrice:105000,held:2,left:3,rate:.09})],{tables:[orderBody(de1.orders)],essays:['lnh-omo','cpt-tp-ruiro']});
const de2 = auctionPart('Bài 1 · Khớp lệnh','Giá mở cửa',[...side('buy','A1@5000@ATO A3@2550@25100 A2@1550@24900 A4@750@24700 A6@250@24600 A7@2800@24500 A5@3500@24200'),
  ...side('sell','B8@2000@ATO B7@1000@24200 B5@1050@24500 B4@5050@24600 B6@2000@24800 B2@3050@24900 B3@550@25000 B1@4000@25200')],24700,{client:['Nhà đầu tư A','buy',25100,1000]});
const de2d = 3600e6*.75*.6/1200000, de2d3 = de2d*1.09**2*1.07, de2p = de2d3*1.07/.09;
addProblem('de02','de-luyen','Đề TTTC/02 · 90 phút',examSource(2),examIntro+'Bài 1. Xác định giá mở cửa cổ phiếu X từ sổ lệnh bên dưới. Giá đóng cửa phiên trước 24.700 đ, phí môi giới 0,5%. Nhà đầu tư A đặt mua 1.000 cổ phiếu giá 25.100 đ: có mua được không, trả bao nhiêu? Xác định các lệnh được thực hiện và tổng giá trị giao dịch.\nBài 2. Công ty X đã phát hành 1.200.000 cổ phiếu thường. Lợi nhuận trước thuế năm N là 3.600 triệu đồng, thuế suất 25%, hệ số chi trả cổ tức 0,6. Cổ tức tăng 9%/năm trong N+1 và N+2, sau đó 7%/năm. Nhà đầu tư A mua đầu năm N+1, giữ 3 năm, kỳ vọng sinh lời 16%/năm. Xác định giá có thể bán đầu năm N+4.',
  [de2,{title:'Bài 2 · Giá bán cổ phiếu',fields:[stepField('Cổ tức năm N',de2d),stepField('Cổ tức năm N+3',de2d3),stepField('Giá bán đầu năm N+4',de2p)],
    steps:['LNST = 3.600 × 75% = 2.700 triệu. EPS = 2.700 triệu/1.200.000 = 2.250 đ. D(N) = 2.250 × 0,6 = 1.350 đ.',`D(N+1) = ${dec(de2d*1.09)}; D(N+2) = ${dec(de2d*1.09**2)}; D(N+3) = ${dec(de2d3)}; D(N+4) = ${dec(de2d3*1.07)} đ.`,
      `Đầu năm N+4 chính là cuối năm N+3. Từ đây cổ tức tăng đều 7%: P(N+3) = D(N+4)/(16% − 7%) = ${money(de2p)}.`]}],{tables:[orderBody(de2.orders)],essays:['so-otc','cpud-lai']});
const de3 = auctionPart('Bài 1 · Khớp lệnh','Giá mở cửa',[...side('buy','M9@3500@ATO M7@9520@15900 M3@7980@15700 M5@5500@15500 M8@4530@15100 M6@7450@14900 M4@5200@14700 M2@7540@14500 M1@6450@14300'),
  ...side('sell','B4@3250@ATO B1@6750@14100 B2@1500@14300 B5@5500@14500 B6@9500@14700 B7@9250@15300 B3@9450@15900')],14900,{client:['Nhà đầu tư B','buy',15700,5000]});
addProblem('de03','de-luyen','Đề TTTC/03 · 90 phút',examSource(3),examIntro+'Bài 1. Xác định giá mở cửa cổ phiếu X từ sổ lệnh bên dưới. Giá đóng cửa phiên trước 14.900 đ, phí môi giới 0,5%. Nhà đầu tư B đặt mua 5.000 cổ phiếu giá 15.700 đ: có mua được không, trả bao nhiêu? Xác định các lệnh được thực hiện và tổng giá trị giao dịch.\nBài 2. Trái phiếu X kỳ hạn 7 năm, lãi 8%/năm, mệnh giá 100.000 đ, giá phát hành 102.000 đ. A mua khi phát hành cách đây 3 năm, đã nhận lãi 3 lần, vừa bán cho B với giá 99.000 đ. Tính lãi suất hoàn vốn của A. B giữ 1 năm rồi bán, lãi suất thị trường 9%/năm: tính giá bán, lãi suất hiện hành, mức lời (lỗ) về vốn, lãi suất kỳ hạn.',
  [de3,bondResale('Bài 2 · Trái phiếu',{face:100000,coupon:.08,buyPrice:102000,sellPrice:99000,held:3,left:4,rate:.09})],{tables:[orderBody(de3.orders)],essays:['tp-vay','ttck-kenh'],
  notice:'Đề ghi lệnh của B nhập lúc 9h30, sau giờ đấu giá mở cửa, nhưng hỏi như lệnh đã nằm trong phiên. Lời giải coi lệnh của B thuộc lệnh mua số 3 trong sổ.'});
const de4d = 4500e6*.8*.4/2500000, de4f = [de4d*1.07,de4d*1.07**2,de4d*1.07**2*1.05], de4p = de4f[2]*1.05/.10, de4v = pv(.15,[de4f[0],de4f[1],de4f[2]+21000]);
const de4b = bondPrice(200000,24000,3,.14);
addProblem('de04','de-luyen','Đề TTTC/04 · 90 phút',examSource(4),examIntro+'Bài 1. Công ty X đã phát hành 2.500.000 cổ phiếu thường. Lợi nhuận trước thuế năm N là 4.500 triệu đồng, thuế suất 20%, hệ số chi trả cổ tức 0,4. Cổ tức tăng 7%/năm trong N+1, N+2, sau đó 5%/năm. Nhà đầu tư A mua đầu năm N+1 với giá 20.000 đ, giữ 3 năm, kỳ vọng 15%/năm. (1) Giá có thể bán đầu năm N+4? (2) Nếu bán được 21.000 đ, quyết định đầu tư có lợi không?\nBài 2. Trái phiếu mệnh giá 200.000 đ, lãi 12%/năm trả cuối năm, kỳ hạn 7 năm. (1) Tỷ suất chiết khấu 12%, giá trái phiếu đầu năm thứ 4? (2) Đầu năm thứ 5 giá thị trường là 195.000 đ, lãi suất thị trường dự kiến 14%: có nên đầu tư không?',
  [{title:'Bài 1 · Cổ phiếu',fields:[stepField('Cổ tức năm N',de4d),stepField('Giá bán đầu năm N+4',de4p),stepField('Giá trị hiện tại của dòng tiền khi bán 21.000 đ',de4v),selectYes('Quyết định đầu tư có lợi theo kỳ vọng 15%?',de4v>=20000)],
    steps:['LNST = 4.500 × 80% = 3.600 triệu. EPS = 1.440 đ. D(N) = 1.440 × 0,4 = 576 đ.',`D(N+1) = ${dec(de4f[0])}; D(N+2) = ${dec(de4f[1])}; D(N+3) = ${dec(de4f[2])}; D(N+4) = ${dec(de4f[2]*1.05)} đ.`,`Giá đầu năm N+4 = D(N+4)/(15% − 5%) = ${money(de4p)}.`,
      `Nếu bán 21.000 đ: giá trị hiện tại = D(N+1)/1,15 + D(N+2)/1,15² + (D(N+3) + 21.000)/1,15³ = ${money(de4v)}, thấp hơn 20.000 đ đã bỏ ra. Quyết định không đạt mức sinh lời 15%/năm, dù giá bán danh nghĩa cao hơn giá mua 1.000 đ.`]},
   {title:'Bài 2 · Trái phiếu',fields:[stepField('Giá trái phiếu đầu năm thứ 4',200000),stepField('Giá ước định đầu năm thứ 5 ở mức 14%',de4b),selectYes('Nên mua với giá 195.000 đ?',de4b>=195000)],
    steps:[]}],{essays:['cpt-tp','cpud-chac']});
const de5 = auctionPart('Bài 2 · Khớp lệnh','Giá mở cửa',[...side('buy','M7@2420@ATO M3@4220@43500 M4@2240@43000 M1@14210@42500 M8@24410@42000 M2@14120@41000 M5@12410@39700 M6@10010@39000'),
  ...side('sell','B1@10010@ATO B6@23020@39400 B2@14470@39700 B7@2520@41100 B5@5250@41500 B4@12530@42000 B8@15250@42500 B3@10520@42800')],41100,{client:['Nhà đầu tư A','sell',39700,14470]});
const de5v = [[470,490,600,650,700],[20,20,30,20,10]];
addProblem('de05','de-luyen','Đề TTTC/05 · 90 phút',examSource(5),examIntro+'Bài 1. VN-Index hiện tại là 500 điểm. Dùng bảng điều tra mẫu để dự báo mức sinh lời kỳ vọng và mức độ rủi ro khi đầu tư vào VN-Index.\nBài 2. Xác định giá mở cửa cổ phiếu X từ sổ lệnh bên dưới. Giá đóng cửa phiên trước 41.100 đ, phí môi giới 0,5%. Nhà đầu tư A đặt bán 14.470 cổ phiếu giá 39.700 đ (lệnh bán số 2): có bán được không, thu về bao nhiêu? Xác định các lệnh được thực hiện và tổng giá trị giao dịch.',
  [surveyPart('Bài 1 · VN-Index',500,...de5v,'điểm'),de5],{tables:[surveyTable('điểm',...de5v),orderBody(de5.orders)],essays:['cpt-cpud','so-thu-cap']});

// Bài tổng hợp chương 5–7 ("Thị trường tài chính 26"): mỗi nhóm là một bài nhiều câu.
const bt = 'Tổng hợp bài tập các chương · TTTC 26';
const q = (title, fields, ...steps) => ({title, fields, steps});
addProblem('bt26-5','sosach','Bài tập chương 5 · Vốn, cổ phiếu lưu hành, giá trị sổ sách',bt,
  'Câu 1. Công ty phát hành 1.000.000 cổ phiếu phổ thông giá 15.000 đ. Sau đó giá thị trường là 20.000 đ. Tính vốn cổ đông thu được và vốn hóa thị trường.\nCâu 2. Công ty ABC phát hành 10 tỷ đồng trái phiếu, mệnh giá 100.000 đ. Bảng cân đối kế toán thay đổi thế nào?\nCâu 3. Đầu năm N đã phát hành 15.200.000 cổ phiếu thường, tháng 6 phát hành thêm 1.000.000. Số cổ phiếu lưu hành cuối năm N?\nCâu 4. Đầu năm N đã phát hành 81.700.000 cổ phiếu thường và 5.000.000 cổ phiếu ưu đãi, tháng 4 phát hành thêm 4.000.000 cổ phiếu thường. Tổng số cổ phiếu lưu hành cuối năm?\nCâu 5. Công ty An Phát đã phát hành 300.000 cổ phiếu thường và 25.000 cổ phiếu ưu đãi tích lũy (mệnh giá 10.000 đ, cổ tức 15%/năm). Ngày 30/04/N phát hành thêm 100.000 cổ phiếu thường từ lợi nhuận giữ lại; ngày 20/05/N mua lại 50.000 cổ phiếu thường giá 350 triệu. Ngày 31/12/N tổng tài sản 15.468 triệu, nợ phải trả 5.368 triệu. Cổ tức ưu đãi năm trước chưa trả. Xác định số cổ phiếu lưu hành và giá trị sổ sách một cổ phiếu thường.',
  [q('Câu 1',[stepField('Vốn cổ đông thu được',15,'1.000.000 × 15.000','tỷ đ',2),stepField('Vốn hóa thị trường',20,'1.000.000 × 20.000','tỷ đ',2)],'Vốn cổ đông = số cổ phiếu × giá phát hành = 1.000.000 × 15.000 = 15 tỷ đồng: 10 tỷ ghi theo mệnh giá 10.000 đ, 5 tỷ là thặng dư vốn.','Vốn hóa = số cổ phiếu lưu hành × giá thị trường = 20 tỷ đồng. Giá thị trường tăng không đưa thêm tiền về công ty.'),
   q('Câu 2',[choice('Khoản mục nguồn vốn tăng 10 tỷ',['Nợ phải trả','Vốn chủ sở hữu','Lợi nhuận chưa phân phối'],'Nợ phải trả')],'Tài sản: tiền tăng 10 tỷ đồng. Nguồn vốn: nợ phải trả (trái phiếu phát hành) tăng 10 tỷ đồng.','Vốn chủ sở hữu không đổi vì đây là vay nợ, không phải góp vốn. Hệ số nợ tăng và công ty có nghĩa vụ trả lãi, trả gốc.'),
   q('Câu 3',[shareField('Cổ phiếu lưu hành cuối năm N',16200000)],'15.200.000 + 1.000.000 = 16.200.000 cổ phiếu. Phát hành thêm thì cộng, mua lại làm cổ phiếu quỹ thì trừ.'),
   q('Câu 4',[shareField('Tổng số cổ phiếu lưu hành',90700000)],'Cổ phiếu thường = 81.700.000 + 4.000.000 = 85.700.000. Cộng 5.000.000 cổ phiếu ưu đãi được 90.700.000.'),
   q('Câu 5',[shareField('Cổ phiếu thường lưu hành ngày 31/12/N',350000),stepField('Phần thuộc cổ phiếu ưu đãi',325,'Vốn ưu đãi + cổ tức còn nợ','triệu đ'),stepField('Giá trị sổ sách một cổ phiếu thường',9775e6/350000)],
     'Cổ phiếu thường = 300.000 + 100.000 − 50.000 = 350.000. Cổ phiếu ưu đãi = 25.000.','Tài sản ròng = 15.468 − 5.368 = 10.100 triệu. Bảng cân đối lập cuối năm nên đã phản ánh tiền mua lại cổ phiếu, không trừ lần nữa.',
     'Vốn ưu đãi = 25.000 × 10.000 = 250 triệu. Cổ tức ưu đãi tích lũy chưa trả: năm trước và năm N, 2 × 250 × 15% = 75 triệu. Phần ưu đãi = 325 triệu.','Giá trị sổ sách = (10.100 − 325)/350.000 = 27.929 đ/cổ phiếu.',
     'Ảnh hưởng: phát hành từ lợi nhuận giữ lại làm vốn điều lệ và số cổ phiếu tăng, tổng tài sản và tổng vốn chủ không đổi, giá cổ phiếu bị pha loãng. Mua lại cổ phiếu làm tiền và vốn chủ giảm 350 triệu, số cổ phiếu lưu hành giảm.')]);
const btOrders = [...side('buy','A1@5000@71600 A4@1000@ATO A2@4000@67100 A5@9000@63000 A6@10000@62500 A3@2000@62400'),...side('sell','B3@1500@ATO B1@1000@62400 B6@4000@63200 B5@3000@64100 B4@2000@70000 B2@1000@71600')];
const btAuction = auctionPart('Câu 5 · Sổ lệnh theo quy tắc KRX','Giá mở cửa',btOrders,67000,{mode:'krx-ceiling'});
btAuction.fields.unshift(stepField('Giá trần',71600,'67.000 × 1,07 = 71.690, làm tròn xuống bước giá 100 đ.'),stepField('Giá sàn',62400,'67.000 × 0,93 = 62.310, làm tròn lên bước giá 100 đ.'));
btAuction.steps.unshift(W('Giá trần và giá sàn','Giá trần = Giá tham chiếu × (1 + Biên độ); Giá sàn = Giá tham chiếu × (1 − Biên độ)','Giá trần = 67.000 × (1 + 7%) = 71.690 đ','Giá sàn = 67.000 × (1 − 7%) = 62.310 đ',
  '#Bước giá 100 đ: giá trần làm tròn xuống 71.600 đ, giá sàn làm tròn lên 62.400 đ. Lệnh ATO mua được ghi nhận ở giá trần 71.600 đ, đứng sau lệnh LO mua giá trần đã nhập trước.'));
btAuction.steps.push('Bài giải trong tài liệu ghi A2 khớp đủ 4.000 CP. Nếu vậy bên mua thành 10.000 trong khi bên bán chỉ có 9.500. A2 chỉ khớp 3.500 CP.');
addProblem('bt26-6','khop','Bài tập chương 6 · Tiền thanh toán, giá chờ, sổ lệnh KRX',bt,
  'Câu 1. Giá khớp 40.500 đ, phí 0,4%. Ông B đặt mua 3.500 cổ phiếu và được thực hiện. Số tiền phải trả? (Khối lượng toàn phiên là 29.000 cổ phiếu.)\nCâu 2. Giá khớp 27.300 đ, phí 0,05%. Ông A đặt bán 1.250 cổ phiếu giá 27.000 đ. Số tiền nhận được?\nCâu 3. Giá khớp 30.500 đ, phí 0,5%. Ông A đặt mua 1.000 cổ phiếu. Phải trả bao nhiêu nếu giá giới hạn là 30.400 đ? Nếu là 30.700 đ?\nCâu 4. Trong khớp lệnh liên tục, giá mua cao nhất là 76.000 đ, giá bán thấp nhất là 78.000 đ. Muốn chắc chắn mua được, đặt giá nào? Muốn chắc chắn bán được, đặt giá nào?\nCâu 5. Cổ phiếu có giá tham chiếu 67.000 đ, biên độ ±7%. Tính giá trần, giá sàn, rồi xác định giá mở cửa và các lệnh khớp từ sổ lệnh bên dưới. Lệnh mua A1 giá trần được nhập trước lệnh ATO A4.',
  [q('Câu 1',[stepField('Ông B phải trả',3500*40500*1.004)],'Dùng khối lượng của riêng ông B, không dùng 29.000 của toàn phiên: 3.500 × 40.500 × (1 + 0,4%) = 141.750.000 + 567.000 = 142.317.000 đ.'),
   q('Câu 2',[stepField('Ông A nhận được',1250*27300*.9995)],'Giá bán 27.000 thấp hơn giá khớp nên lệnh khớp và được hưởng giá 27.300: 1.250 × 27.300 × (1 − 0,05%) = 34.107.937,5 đ.'),
   q('Câu 3',[stepField('Giá giới hạn 30.400 đ: phải trả',0),stepField('Giá giới hạn 30.700 đ: phải trả',30652500)],'Mua tối đa 30.400 < giá khớp 30.500 nên lệnh không được thực hiện, không trả tiền.','Mua tối đa 30.700 > 30.500 nên khớp: 1.000 × 30.500 × 1,005 = 30.652.500 đ.'),
   q('Câu 4',[stepField('Giá đặt mua ít nhất',78000),stepField('Giá đặt bán nhiều nhất',76000)],'Mua ngay thì phải chấp nhận giá bán thấp nhất đang chờ: đặt từ 78.000 đ trở lên. Bán ngay thì chấp nhận giá mua cao nhất đang chờ: đặt từ 76.000 đ trở xuống.','Điều kiện là lệnh đối ứng ở mức giá đó còn đủ khối lượng.'),btAuction],{tables:[orderBody(btOrders)]});
const bt6 = stockSteps('P(N)',2500,[.10,.10],.06,.09), bt7d = 6.7e9*.8*.7/3.2e6;
addProblem('bt26-7a','cophieu','Bài tập chương 7 · Định giá cổ phiếu',bt,
  'Câu 1. Cổ phiếu ưu đãi mệnh giá 10.000 đ, cổ tức 15%/năm, lãi suất thị trường 10%. Giá tối đa nên mua?\nCâu 2. Cổ phiếu ưu đãi mệnh giá 10.000 đ, cổ tức 20%/năm, sinh lời kỳ vọng 15%, đang giao dịch 12.000 đ. Có nên mua?\nCâu 3. Cuối năm N công ty ATZ trả cổ tức 4.200 đ, cổ tức tăng đều 9%/năm, suất sinh lời yêu cầu 12%. Giá ngày 1/1/N+1?\nCâu 4. Công ty N&Z trả cổ tức 4.200 đ, tăng đều 10%/năm, suất sinh lời yêu cầu 13%, giá thị trường 145.000 đ. Lời khuyên?\nCâu 5. Cổ tức năm N là 2.500 đ, tăng 10%/năm trong 2 năm, sau đó 6%/năm. Lãi suất thị trường 9%. Giá ngày 1/1/N+1?\nCâu 6. Cổ phiếu HYP: 3,2 triệu cổ phiếu thường lưu hành, lợi nhuận trước thuế 6.700 triệu, thuế 20%, hệ số chi trả 0,7, cổ tức tăng đều 8%/năm, suất sinh lời yêu cầu 9%. Giá ngày 1/1/N+1?\nCâu 7. Đã phát hành 2.404.000 cổ phiếu, mua lại 384.000. Lợi nhuận trước thuế 4.000 triệu, thuế 20%, hệ số chi trả 0,8. Cổ tức năm N?\nCâu 8. Năm N trả cổ tức 4.980 đ, tăng đều 6,5%/năm, yêu cầu sinh lời 9%/năm. Giá cổ phiếu?',
  [q('Câu 1',[stepField('Giá cổ phiếu ưu đãi',15000)],'Dp = 10.000 × 15% = 1.500 đ. Pp = Dp/i = 1.500/10% = 15.000 đ.'),
   q('Câu 2',[stepField('Giá ước định',2000/.15),selectYes('Nên mua?',true)],'Dp = 2.000 đ. Pp = 2.000/15% = 13.333,33 đ, cao hơn giá thị trường 12.000 đ nên nên mua. Mức sinh lời thực khi mua ở 12.000 là 2.000/12.000 = 16,67%.'),
   q('Câu 3',[stepField('Giá ATZ',152600)],'D₁ = 4.200 × 1,09 = 4.578 đ. P = 4.578/(12% − 9%) = 152.600 đ.'),
   q('Câu 4',[stepField('Giá ước định N&Z',154000),selectYes('Nên mua N&Z?',true)],'D₁ = 4.620 đ. P = 4.620/(13% − 10%) = 154.000 đ > 145.000 đ nên mua.'),
   q('Câu 5',[stepField('Giá cổ phiếu X',bt6.value)],...bt6.steps),
   q('Câu 6',[stepField('Giá HYP',bt7d*1.08/.01)],`LNST = 6.700 × 80% = 5.360 triệu. D(N) = 5.360 × 0,7/3,2 = ${dec(bt7d)} đ. P = ${dec(bt7d*1.08)}/(9% − 8%) = ${money(bt7d*1.08/.01)}.`,'Chênh lệch i − g chỉ 1% nên giá rất nhạy: i tăng lên 10% thì giá giảm một nửa.'),
   q('Câu 7',[stepField('Cổ tức năm N',2560e6/2020000)],'Cổ phiếu lưu hành = 2.404.000 − 384.000 = 2.020.000. Tổng cổ tức = 4.000 × 80% × 0,8 = 2.560 triệu. D = 2.560 triệu/2.020.000 = 1.267,33 đ.'),
   q('Câu 8',[stepField('Giá cổ phiếu',4980*1.065/.025)],'D₁ = 4.980 × 1,065 = 5.303,7 đ. P = 5.303,7/(9% − 6,5%) = 212.148 đ.')]);
const btBond = bondPrice(300000,30000,4,.12);
addProblem('bt26-7b','traiphieu','Bài tập chương 7 · Trái phiếu',bt,
  'Câu 1. Đầu tư 2.000 USD theo lãi đơn 12%/năm trong 4 năm. Tiền lãi và tổng số tiền nhận được?\nCâu 2. Trái phiếu mệnh giá 300.000 đ, lãi 10%/năm, kỳ hạn 7 năm, đã trả lãi 3 lần. Giá thị trường 245.000 đ, suất sinh lời yêu cầu 12%. Giá ước định? Có nên mua?\nCâu 3. Trái phiếu mệnh giá 300.000 đ, lãi 15%/năm, kỳ hạn 10 năm. A mua đầu năm N giá 310.000 đ, giữ 3 năm rồi bán 325.000 đ. Lãi suất hoàn vốn?\nCâu 4. Trái phiếu mệnh giá 100.000 đ, lãi 15.000 đ/năm, kỳ hạn 5 năm, đã trả lãi 2 lần. B mua lại và giữ 1 năm, lãi suất thị trường 12%. B bán được giá bao nhiêu?\nCâu 5. Trái phiếu mệnh giá 100.000 đ, lãi 15%/năm, kỳ hạn 5 năm, đã trả lãi 3 lần, giá 94.000 đ. Bình mua và giữ đến đáo hạn. Lãi suất đáo hạn?\nCâu 6. Trái phiếu mệnh giá 500.000 đ, lãi 12%/năm, kỳ hạn 5 năm, đã trả lãi 2 lần. B mua lại, giữ 1 năm, lãi suất thị trường 13%. B bán được giá bao nhiêu?',
  [q('Câu 1',[stepField('Tiền lãi',960,'','USD',2),stepField('Tổng nhận được',2960,'','USD',2)],'Tiền lãi = 2.000 × 12% × 4 = 960 USD. Cả gốc và lãi = 2.960 USD. Đáp án 960 USD trong tài liệu chỉ là phần lãi.'),
   q('Câu 2',[stepField('Giá ước định',btBond),selectYes('Nên mua ở giá 245.000 đ?',true)]),
   q('Câu 3',[percentField('Lãi suất hoàn vốn',100*irr(310000,[45000,45000,370000]))],'C = 300.000 × 15% = 45.000 đ.',...irrSteps('IRR',310000,[45000,45000,370000])),
   q('Câu 4',[stepField('Giá B bán',bondPrice(100000,15000,2,.12))]),
   q('Câu 5',[percentField('Lãi suất đáo hạn',100*irr(94000,[15000,115000]))],...irrSteps('YTM',94000,[15000,115000])),
   q('Câu 6',[stepField('Giá B bán',bondPrice(500000,60000,2,.13))])]);
const btCase = (title,rates,probs,names) => { const r = weighted(rates,probs);
  return {title,fields:[percentField(`${names}: E(R)`,100*r.mean),percentField(`${names}: độ lệch chuẩn`,100*r.sd)],
    steps:riskW(rates,probs)}; };
const sp = [[570,690,700,850,900],[20,20,30,20,10]], bt5 = [[450,530,900,1020,1600],[100,300,100,300,200]];
addProblem('bt26-7c','ruiro','Bài tập chương 7 · Mức sinh lời và rủi ro',bt,
  'Câu 1. Năm tình trạng kinh tế có khả năng xảy ra như nhau, mức sinh lời cổ phiếu Z lần lượt 19%; 30%; 24%; 18%; −7%.\nCâu 2. Cổ phiếu TTC: xác suất 0,3; 0,25; 0,2; 0,25 ứng với mức sinh lời 30%; 10%; 20%; 10%.\nCâu 3. Mua cổ phiếu giá 990 đ, sau 1 năm giá 1.300 đ, không có cổ tức. Mức sinh lời?\nCâu 4. Xác suất 0,2; 0,3; 0,2; 0,3 ứng với mức sinh lời 19%; 15%; 10%; 12%.\nCâu 5. Giá hiện tại 820. Điều tra 1.000 người về giá sau 1 năm: bảng thứ nhất.\nCâu 6. S&P 500 hiện tại 700 điểm. Điều tra mẫu: bảng thứ hai.\nTính mức sinh lời kỳ vọng và mức độ rủi ro.',
  [btCase('Câu 1',[.19,.30,.24,.18,-.07],[.2,.2,.2,.2,.2],'Cổ phiếu Z'),btCase('Câu 2',[.3,.1,.2,.1],[.3,.25,.2,.25],'Cổ phiếu TTC'),
   q('Câu 3',[percentField('Mức sinh lời',100*310/990)],'R = (P₁ − P₀ + D)/P₀ = (1.300 − 990)/990 = 31,31%.'),btCase('Câu 4',[.19,.15,.10,.12],[.2,.3,.2,.3],'Cổ phiếu câu 4'),
   surveyPart('Câu 5',820,...bt5,'giá'),surveyPart('Câu 6',700,...sp,'điểm')],{tables:[surveyTable('giá',...bt5),surveyTable('điểm',...sp)]});
