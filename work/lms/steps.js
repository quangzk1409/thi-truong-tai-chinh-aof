// Bộ dựng lời giải: mỗi bước gồm tên bước, công thức, các dòng thay số và ghi chú (dòng bắt đầu bằng #).
// Cú pháp toán giống formulas.js: [[tử||mẫu]], ^{mũ}, _{chỉ số}. steps_check.cjs tính lại từng dấu bằng.
const W = (t,f,...rows) => ({t,f,rows:rows.filter(r=>r&&r[0]!=='#'),notes:rows.filter(r=>r&&r[0]==='#').map(r=>r.slice(1))});
const nf = (x,d=2) => new Intl.NumberFormat('vi-VN',{maximumFractionDigits:d}).format(Math.abs(x)<.5*10**-d?0:x).replace('-','−');
const pc = (x,d=2) => `${nf(100*x,d)}%`;
const dong = x => `${nf(x,0)} đ`;
const usd2 = x => `${nf(x,2)} USD`;
const cp = x => `${nf(x)} CP`;
const tr = x => `${nf(x,4)} triệu`;
const fr = (a,b) => `[[${a}||${b}]]`;
const wrap = text => text[0]==='−' ? `(${text})` : text;
const disc = (r,n) => `(1 + ${pc(r,3)})${n>1?`^{${n}}`:''}`;
const pvSum = (r,flows) => flows.map((f,i)=>fr(typeof f==='string'?f:nf(f),disc(r,i+1))).join(' + ');
const pvTerms = (r,flows) => flows.map((f,i)=>nf(f/(1+r)**(i+1))).join(' + ');

function bondW(title, {c,face,n,r,show=dong,sym='P'}, ...notes) {
  const flows = Array.from({length:n},(_,i)=>i===n-1?c+face:c);
  return W(title, n===1?`${sym} = [[C + MG||1 + i]]`:n===2?`${sym} = [[C||1 + i]] + [[C + MG||(1 + i)^{2}]]`:`${sym} = [[C||1 + i]] + [[C||(1 + i)^{2}]] + … + [[C + MG||(1 + i)^{${n}}]]`,
    `${sym} = ${pvSum(r,flows)}`, n>1&&`= ${pvTerms(r,flows)}`, `= ${show(pv(r,flows))}`, ...notes);
}
const couponW = (face,rate,show=dong) => W('Tiền lãi nhận mỗi năm','C = MG × Lãi suất danh nghĩa',`C = ${nf(face)} × ${pc(rate)} = ${show(face*rate)}`);
// Cách làm trong phòng thi: thử hai mức lãi nguyên kề nhau rồi nội suy.
function irrW(name, price, flows) {
  const exact = irr(price,flows), r1 = Math.floor(exact*100)/100, r2 = r1+.01;
  const npv = r => pv(r,flows)-price, n1 = npv(r1), n2 = npv(r2);
  return [W(`Lập phương trình tìm ${name}`,'Giá mua = Σ [[CF_{t}||(1 + r)^{t}]]',`${nf(price)} = ${flows.map((f,i)=>fr(nf(f),`(1 + r)${i?`^{${i+1}}`:''}`)).join(' + ')}`,
      `#${name} là mức r làm hiện giá các khoản nhận về vừa bằng số tiền bỏ ra. CF_{t} là tiền nhận cuối năm t; khoản cuối cùng đã cộng cả tiền lãi và giá bán (hoặc mệnh giá).`),
    W('Thử hai mức lãi suất kề nhau','NPV = Σ [[CF_{t}||(1 + r)^{t}]] − Giá mua',
      `r_{1} = ${pc(r1)}: NPV_{1} = ${pvSum(r1,flows)} − ${nf(price)} = ${nf(n1)}`,`r_{2} = ${pc(r2)}: NPV_{2} = ${pvSum(r2,flows)} − ${nf(price)} = ${nf(n2)}`,
      '#Một mức cho NPV dương, một mức cho NPV âm, nên đáp số nằm giữa hai mức này.'),
    W(`Nội suy ra ${name}`,`${name} = r_{1} + (r_{2} − r_{1}) × [[NPV_{1}||NPV_{1} + |NPV_{2}|]]`,
      `${name} = ${pc(r1)} + (${pc(r2)} − ${pc(r1)}) × ${fr(nf(n1),`${nf(n1)} + ${nf(-n2)}`)} ≈ ${pc(r1+.01*n1/(n1-n2))}`,
      `#Giải bằng máy tính được ${pc(exact)}. Lệch nhau một chút là do nội suy, cả hai đều được chấp nhận.`)];
}
// Ba chỉ tiêu khi mua rồi bán lại sau một năm.
const holdW = (c,buy,sell,who='') => [
  W(`Lãi suất hiện hành${who}`,'Lãi suất hiện hành = [[C||Giá mua]]',`= ${fr(nf(c),nf(buy))} = ${pc(c/buy)}`),
  W(`Mức lời (lỗ) về vốn${who}`,'Mức lời (lỗ) về vốn = [[Giá bán − Giá mua||Giá mua]]',`Giá bán − Giá mua = ${nf(sell,0)} − ${nf(buy,0)} = ${dong(sell-buy)}`,`Mức lời (lỗ) về vốn = ${fr(nf(sell-buy,0),nf(buy))} = ${pc((sell-buy)/buy)}`),
  W(`Lãi suất kỳ hạn${who}`,'Lãi suất kỳ hạn = [[C + (Giá bán − Giá mua)||Giá mua]]',`= ${fr(`${nf(c)} + ${wrap(nf(sell-buy,0))}`,nf(buy))} = ${pc((c+sell-buy)/buy)}`,'#Cũng bằng lãi suất hiện hành cộng mức lời (lỗ) về vốn.')];

const sharesW = (issued,bought,added=0) => W('Số cổ phiếu thường đang lưu hành',`Lưu hành = Đã phát hành${added?' + Phát hành thêm':''}${bought?' − Mua lại':''}`,`= ${nf(issued)}${added?` + ${nf(added)}`:''}${bought?` − ${nf(bought)}`:''} = ${cp(issued+added-bought)}`);
const prefW = (qty,rate,par=10000) => W('Cổ tức trả cho cổ đông ưu đãi','Cổ tức ưu đãi = Số CP ưu đãi × Mệnh giá × Tỷ lệ cổ tức',`= ${nf(qty)} × ${nf(par)} × ${pc(rate)} = ${dong(qty*par*rate)}`);
// Từ lợi nhuận trước thuế đến EPS và cổ tức mỗi cổ phiếu. Tiền tính theo triệu đồng.
function earnW({ebt,tax,pref=0,shares,payout,name='D_{0}'}) {
  const net = ebt*(1-tax), eps = (net-pref)*1e6/shares;
  return [W('Lợi nhuận sau thuế','LNST = LNTT × (1 − Thuế suất)',`= ${tr(ebt)} × (1 − ${pc(tax)}) = ${tr(net)} đ`),
    W('Thu nhập một cổ phiếu thường (EPS)',pref?'EPS = [[LNST − Cổ tức ưu đãi||Số CP thường lưu hành]]':'EPS = [[LNST||Số CP thường lưu hành]]',`= ${fr(pref?`${tr(net)} − ${tr(pref)}`:tr(net),nf(shares))} = ${nf(eps)} đ`),
    ...(payout?[W('Cổ tức một cổ phiếu thường',`${name} = EPS × Hệ số chi trả cổ tức`,`= ${nf(eps)} × ${nf(payout)} = ${nf(eps*payout)} đ`)]:[])];
}
const bvW = (title,capital,shares,...notes) => W(title,'Giá trị sổ sách = [[Vốn của cổ đông thường||Số CP thường lưu hành]]',`= ${fr(tr(capital),nf(shares))} = ${dong(capital*1e6/shares)}`,...notes);
const dyW = (d,p) => W('Tỷ suất lợi tức cổ phần','Tỷ suất lợi tức = [[Cổ tức một cổ phiếu||Giá thị trường]]',`= ${fr(nf(d),nf(p))} = ${pc(d/p)}`);
const peW = (p,eps) => W('Hệ số giá trên thu nhập (P/E)','P/E = [[Giá thị trường||EPS]]',`= ${fr(nf(p),nf(eps))} = ${nf(p/eps)} lần`,'#Mẫu số là EPS, không phải cổ tức.');

// Định giá cổ phiếu tại cuối năm `at`: cổ tức từng năm → giá khi bắt đầu tăng đều → chiết khấu về mốc cần tính.
function divW({d0,growth,g,r,at=0,title='Giá cổ phiếu cần tìm',note,show=dong}) {
  const n = growth.length, {dividends:d,terminal,value} = dividendValue(d0,n,growth,g,r,at), next = d[n]*(1+g), left = n-at;
  const steps = [W('Cổ tức từng năm','D_{t} = D_{t−1} × (1 + g_{t})',...d.slice(1).map((x,i)=>`D_{${i+1}} = ${nf(d[i])} × (1 + ${pc(growth[i])}) = ${nf(x)}`),`D_{${n+1}} = ${nf(d[n])} × (1 + ${pc(g)}) = ${nf(next)}`,note&&`#${note}`),
    W(`Giá cuối năm ${n}, từ đây cổ tức tăng đều ${pc(g)}`,`P_{${n}} = [[D_{${n+1}}||r − g]]`,`P_{${n}} = ${fr(nf(next),`${pc(r)} − ${pc(g)}`)} = ${show(terminal)}`,`#Tử số là cổ tức của năm ${n+1}, không phải năm ${n}.`)];
  if (left) {
    const flows = d.slice(at+1), all = flows.map((x,i)=>i===left-1?x+terminal:x);
    const sym = `P_{${at}}`, last = `[[D_{${n}} + P_{${n}}||(1 + r)^{${left}}]]`;
    steps.push(W(title,`${sym} = ${left===1?`[[D_{${n}} + P_{${n}}||1 + r]]`:left===2?`[[D_{${at+1}}||1 + r]] + ${last}`:`[[D_{${at+1}}||1 + r]] + … + ${last}`}`,
      `${sym} = ${pvSum(r,flows.map((x,i)=>i===left-1?`${nf(x)} + ${nf(terminal)}`:x))}`,left>1&&`= ${pvTerms(r,all)}`,`= ${show(value)}`,at?`#Đứng ở cuối năm ${at} chỉ còn nhận các khoản từ năm ${at+1} trở đi, số mũ đếm lại từ 1.`:null));
  }
  return {value,terminal,dividends:d,steps};
}
const gordonW = (title,{d0,g,d1=d0*(1+g),r,at=0,show=dong}) => W(title,`P_{${at}} = [[D_{${at+1}}||r − g]]`,...(d0?[`D_{${at+1}} = ${nf(d0)} × (1 + ${pc(g)}) = ${nf(d1)}`]:[]),`P_{${at}} = ${fr(nf(d1),`${pc(r)} − ${pc(g)}`)} = ${show(d1/(r-g))}`);
const buyW = (value,price,unit='đ') => W('So sánh để quyết định','Giá ước định ≥ Giá thị trường thì nên mua',`#Giá ước định ${nf(value,unit==='đ'?0:2)} ${unit} ${value>=price?'cao hơn hoặc bằng':'thấp hơn'} giá thị trường ${nf(price)} ${unit}, nên theo tiêu chí của bài thì ${value>=price?'nên mua':'không nên mua'}.`);

// rates là số thập phân; probs cộng lại bằng 1.
function riskW(rates,probs,{name='',cv=false}={}) {
  const {mean,sd} = weighted(rates,probs), s = name?`_{${name}}`:'', of = name?` của ${name}`:'', sq = 1e4*sd*sd;
  return [W(`Mức sinh lời kỳ vọng${of}`,`E(R${s}) = Σ P_{i} × R_{i}`,`= ${rates.map((x,i)=>`${nf(probs[i],4)} × ${wrap(pc(x))}`).join(' + ')}`,`= ${rates.map((x,i)=>wrap(pc(probs[i]*x,3))).join(' + ')} = ${pc(mean)}`),
    W(`Phương sai${of}`,`σ^{2}${s} = Σ P_{i} × [R_{i} − E(R${s})]^{2}`,`= ${rates.map((x,i)=>`${nf(probs[i],4)} × (${nf(100*x)} − ${wrap(nf(100*mean))})^{2}`).join(' + ')}`,`= ${rates.map((x,i)=>nf(1e4*probs[i]*(x-mean)**2,3)).join(' + ')} = ${nf(sq)} (%²)`,'#R_{i} và E(R) để ở đơn vị %, nên phương sai có đơn vị %².'),
    W(`Độ lệch chuẩn${of}, tức mức rủi ro`,`σ${s} = √σ^{2}`,`= √${nf(sq)} = ${pc(sd)}`),
    ...(cv?[W(`Hệ số biến đổi${of}`,`CV${s} = [[σ${s}||E(R${s})]]`,`= ${fr(pc(sd),pc(mean))} = ${nf(sd/mean,3)}`)]:[])];
}
function surveyW(start,values,counts) {
  const total = counts.reduce((a,b)=>a+b,0), rates = values.map(v=>(v-start)/start), probs = counts.map(n=>n/total);
  return [W('Xác suất của từng mức dự báo','P_{i} = [[Số người dự đoán mức i||Tổng số người]]',`Tổng số người = ${counts.map(x=>nf(x)).join(' + ')} = ${nf(total)}`,...counts.map((x,i)=>`P_{${i+1}} = ${fr(nf(x),nf(total))} = ${nf(x/total,4)}`)),
    W('Mức sinh lời ở từng mức dự báo','R_{i} = [[Giá dự báo − Giá hiện tại||Giá hiện tại]]',...values.map((v,i)=>`R_{${i+1}} = ${fr(`${nf(v)} − ${nf(start)}`,nf(start))} = ${pc(rates[i])}`)),...riskW(rates,probs)];
}

function auctionW(orders,r,reference,{krx=false}={}) {
  const label = name => /^\d/.test(name)?`lệnh ${name}`:name;
  const sum = side => orders.filter(o=>o[1]===side&&(typeof o[2]!=='number'||(side==='buy'?o[2]>=r.price:o[2]<=r.price)));
  const line = side => sum(side).map(o=>`${nf(o[3])} (${label(o[0])})`).join(' + ');
  const tied = r.rows.filter(row=>row.match===r.match);
  const share = side => {
    const fills = r.fills.filter(f=>f[1]===side), qty = name => orders.find(o=>o[0]===name&&o[1]===side)[3];
    const partial = fills.find(f=>f[2]<qty(f[0])), full = fills.filter(f=>f!==partial), none = orders.filter(o=>o[1]===side&&!fills.some(f=>f[0]===o[0]));
    return W(side==='buy'?'Phân bổ cho bên mua':'Phân bổ cho bên bán','Lệnh khớp sau cùng = Khối lượng khớp − Tổng các lệnh ưu tiên trước',
      full.length&&`Khớp hết: ${full.map(f=>`${label(f[0])} ${nf(f[2])}`).join('; ')}`,
      partial ? `Phần còn lại cho ${label(partial[0])} = ${nf(r.match)}${full.length?` − (${full.map(f=>nf(f[2])).join(' + ')})`:''} = ${cp(partial[2])}` : `Cộng lại = ${full.map(f=>nf(f[2])).join(' + ')} = ${cp(r.match)}`,
      `#${side==='buy'?'Thứ tự ưu tiên mua: '+(krx?'theo bộ quy tắc KRX của bài':'ATO/ATC trước')+', rồi giá cao trước giá thấp, cùng giá thì vào trước khớp trước.':'Thứ tự ưu tiên bán: ATO/ATC trước, rồi giá thấp trước giá cao, cùng giá thì vào trước khớp trước.'}${partial?` ${label(partial[0]).replace(/^l/,'L')} đặt ${nf(qty(partial[0]))} nên chỉ khớp một phần.`:''}${none.length?` Không khớp: ${none.map(o=>label(o[0])).join(', ')}.`:''}`);
  };
  return [W('Tính lũy kế ở từng mức giá','Khối lượng khớp = min(Lũy kế mua; Lũy kế bán)','#Lũy kế mua tại một giá = lệnh ATO/ATC + mọi lệnh đặt mua từ giá đó trở lên. Lũy kế bán = lệnh ATO/ATC + mọi lệnh đặt bán từ giá đó trở xuống. Làm cho từng giá, kết quả ở bảng cuối lời giải.'),
    W(`Thay số tại giá ${dong(r.price)}`,'',`Lũy kế mua = ${line('buy')} = ${cp(r.buy)}`,`Lũy kế bán = ${line('sell')} = ${cp(r.sell)}`,`Khối lượng khớp = min(${nf(r.buy)}; ${nf(r.sell)}) = ${cp(r.match)}`),
    W(`Chọn giá khớp: ${dong(r.price)}`,'Giá khớp là mức giá có khối lượng khớp lớn nhất',tied.length===1?`#${cp(r.match)} là khối lượng lớn nhất trong bảng và chỉ có ở giá ${dong(r.price)}.`
      :krx?`#Các giá ${tied.map(x=>nf(x.price)).join('; ')} cùng khớp ${cp(r.match)}. Theo quy tắc KRX, mọi lệnh mua giá cao hơn và lệnh bán giá thấp hơn giá khớp phải được khớp hết, nên chọn ${dong(r.price)}.`
      :`#Các giá ${tied.map(x=>nf(x.price)).join('; ')} cùng khớp ${cp(r.match)}. Khi đó chọn mức gần giá đóng cửa phiên trước ${nf(reference)} đ nhất, tức ${dong(r.price)}.`),
    share('buy'),share('sell'),
    W('Tổng giá trị giao dịch','Giá trị giao dịch = Giá khớp × Khối lượng khớp',`= ${nf(r.price)} × ${nf(r.match)} = ${dong(r.price*r.match)}`,'#Chỉ tính một phía, không cộng cả mua và bán.')];
}
const cashW = (title,qty,price,fee,buy) => W(title,`Số tiền = Số CP khớp × Giá khớp × (1 ${buy?'+':'−'} Phí)`,`= ${nf(qty)} × ${nf(price)} × (1 ${buy?'+':'−'} ${pc(fee)}) = ${nf(qty*price*(buy?1+fee:1-fee))} đ`,`#Tính theo giá khớp, không theo giá đặt. ${buy?'Người mua trả thêm phí.':'Người bán bị trừ phí.'}`);
const sol = (id,...steps) => { exerciseById[id].steps = steps.flat(); };
const more = (id,...steps) => exerciseById[id].steps.push(...steps.flat());
