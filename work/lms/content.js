const topics = [
  {
    id: 'lenh', title: 'Lệnh giao dịch', icon: 'orders', subtitle: 'LO, ATO, ATC và lệnh thị trường',
    source: 'Slide chương 6, trang 2–8 và 17–18',
    intro: 'Khi đặt lệnh, bạn thường phải chọn điều nào quan trọng hơn: mức giá hay khả năng khớp ngay. Loại lệnh cho hệ thống biết bạn muốn xử lý điều đó thế nào.',
    notes: [
      ['LO · chọn giới hạn giá', 'Mua LO 25.000 đồng nghĩa là bạn chấp nhận 25.000 đồng hoặc thấp hơn. Bán LO 25.000 đồng nghĩa là bạn chấp nhận 25.000 đồng hoặc cao hơn. Lệnh có thể chưa khớp nếu thiếu bên đối ứng.'],
      ['ATO / ATC · chấp nhận giá của phiên', 'ATO dùng để giao dịch tại giá mở cửa. ATC dùng tại giá đóng cửa. Hai loại lệnh này không điền một mức giá giới hạn cụ thể. Phần còn lại chưa khớp bị hủy sau phiên tương ứng.'],
      ['MTL, MAK, MOK · xử lý phần còn lại', 'MTL chuyển phần chưa khớp thành LO theo quy tắc trong slide. MAK khớp phần có thể khớp rồi hủy phần dư. MOK khớp toàn bộ ngay hoặc hủy toàn bộ.']
    ],
    example: ['Đặt mua 500 cổ phiếu, hiện chỉ có 300 cổ phiếu bên bán phù hợp.', 'Với MAK, 300 cổ phiếu khớp và 200 cổ phiếu bị hủy.', 'Với MOK, 500 cổ phiếu bị hủy vì hệ thống không thể khớp đủ ngay. Với MTL, 200 cổ phiếu còn lại chuyển thành LO nếu đã có phần khớp, theo quy tắc giá trong bài giảng.']
  },
  {
    id: 'khop', title: 'Khớp lệnh', icon: 'match', subtitle: 'Lũy kế, giá khớp và phân bổ từng lệnh',
    source: 'Slide chương 6, trang 18–33 và sách bài tập tr. 31–33',
    intro: 'Hãy thử từng mức giá. Ở mức đó, bên mua có bao nhiêu cổ phiếu chấp nhận mua và bên bán có bao nhiêu cổ phiếu chấp nhận bán? Bên có ít hơn quyết định khối lượng có thể khớp.',
    notes: [
      ['Tính hai bên ở cùng một giá', 'Ở giá thử P, cộng lệnh mua có giá từ P trở lên và lệnh bán có giá từ P trở xuống. Với ATO/ATC, áp dụng cách ghi nhận của bộ quy tắc ghi trên bài.'],
      ['Chọn mức giá rồi mới phân bổ', 'Tính lượng có thể khớp tại từng mức. Khi có nhiều giá cho cùng khối lượng lớn nhất, kiểm tra tiếp các điều kiện chọn giá trong slide KRX. Phân bổ theo giá và thứ tự nhập.'],
      ['Đọc kỹ lệnh giá trần hoặc giá sàn', 'Trong ví dụ KRX của lớp, lệnh LO mua giá trần hoặc LO bán giá sàn nhập trước có thể được ưu tiên trước lệnh ATO/ATC cùng bên.']
    ],
    example: ['Ví dụ 6 của slide KRX. Tại 41.700 đồng, lượng mua đủ điều kiện là 800 cổ phiếu, lượng bán là 500 cổ phiếu.', 'Khớp 500 cổ phiếu ở 41.700 đồng. Lệnh mua M1 và M2 ở giá trần được nhập trước nên lần lượt khớp 200 và 100 cổ phiếu.', 'Lệnh ATO mua M3 khớp 200 cổ phiếu còn lại. Phần dư 300 cổ phiếu của M3 bị hủy sau phiên ATO.']
  },
  {
    id: 'traiphieu', title: 'Trái phiếu', icon: 'bond', subtitle: 'Định giá, lãi suất hoàn vốn và YTM',
    source: 'Slide chương 7, trang 10–26 và sách bài tập tr. 55–57',
    intro: 'Xem trái phiếu như một lịch nhận tiền. Mỗi kỳ có thể nhận lãi. Kỳ cuối có thể nhận thêm gốc. Hãy đánh dấu thời điểm mua, bán hoặc đáo hạn trước khi chọn công thức.',
    notes: [
      ['Định giá bằng dòng tiền còn lại', 'Đưa từng khoản sẽ nhận về thời điểm cần định giá. Với lãi suất thị trường r, khoản CF nhận sau t năm có giá trị hiện tại CF ÷ (1 + r)^t.'],
      ['Hoàn vốn khi đã bán', 'Đặt giá mua bằng giá trị hiện tại của các khoản thực nhận. Kỳ cuối gồm tiền lãi vừa nhận và giá bán, nếu đề cho bán sau khi nhận lãi. Giải phương trình để có lãi suất hoàn vốn hằng năm (IRR).'],
      ['Phân biệt các tỷ lệ trong đề', 'Lãi suất hiện hành là lãi tiền mặt một năm chia giá mua hoặc giá thị trường tại thời điểm xét. Sinh lời trong một năm giữ gồm cả lãi tiền mặt và chênh lệch giá. YTM dùng dòng tiền đến đáo hạn.']
    ],
    example: ['Còn một năm, cuối năm nhận 100.000 đồng gốc và 10.000 đồng lãi.', 'Gộp hai dòng tiền cùng mốc thành 110.000 đồng. Dùng tỷ suất yêu cầu 12%/năm để chiết khấu đúng một kỳ.', '110.000 ÷ 1,12 ≈ 98.214 đồng. Nếu dùng 10%/năm, giá là 100.000 đồng.']
  },
  {
    id: 'sosach', title: 'Giá trị sổ sách', icon: 'book', subtitle: 'Phần tài sản ròng trên mỗi cổ phiếu thường',
    source: 'Slide chương 5, trang 29 và sách bài tập tr. 23–25',
    intro: 'Hãy tưởng tượng chia tài sản ròng theo sổ kế toán. Trả phần nợ, dành phần thuộc cổ đông ưu đãi, rồi chia phần còn lại cho số cổ phiếu thường đang lưu hành.',
    notes: [
      ['Tìm tài sản ròng', 'Lấy tổng tài sản trừ tổng nợ phải trả. Nếu đề đã cho vốn của riêng cổ đông thường, có thể dùng trực tiếp con số đó.'],
      ['Xác định phần ưu đãi', 'Với cổ phiếu ưu đãi tích lũy, đọc số năm cổ tức còn nợ theo đề. Bài 13 cộng phần cổ tức còn nợ vào phần thuộc cổ đông ưu đãi.'],
      ['Chọn mẫu số đúng', 'Dùng số cổ phiếu thường đang lưu hành tại đúng ngày đề hỏi. Chú ý cổ phiếu mua lại và cổ phiếu mới phát hành để trả cổ tức.']
    ],
    example: ['Bài 13 có tổng tài sản 2 tỷ đồng và nợ 600 triệu đồng, nên tài sản ròng là 1,4 tỷ đồng.', 'Phần ưu đãi gồm 100 triệu đồng vốn và 26 triệu đồng cổ tức còn nợ, tổng cộng 126 triệu đồng.', '(1,4 tỷ − 126 triệu) ÷ 80.000 cổ phiếu thường = 15.925 đồng/cổ phiếu.']
  },
  {
    id: 'cophieu', title: 'Định giá cổ phiếu', icon: 'equity', subtitle: 'Cổ tức nhiều giai đoạn và giá bán dự kiến',
    source: 'Slide chương 7, trang 27–41 và sách bài tập tr. 72–75',
    intro: 'Giá ước định hôm nay là giá trị hôm nay của các khoản bạn sẽ nhận. Với nhóm bài này, hãy tìm cổ tức gốc trước, rồi vẽ đường đi của cổ tức từng năm.',
    notes: [
      ['Tách cổ tức gốc khỏi cổ tức sắp tới', 'D₀ là cổ tức dùng làm mốc. D₁ là cổ tức kỳ sau. Với tỷ lệ tăng g, D₁ = D₀ × (1 + g). Khi đề cho nhiều giai đoạn, mỗi năm nhân theo g áp dụng cho năm đó.'],
      ['Tính giá ở mốc phù hợp', 'Khi cổ tức từ năm t + 1 tăng đều với g và r > g, giá ở cuối năm t sau khi trả cổ tức là Dₜ₊₁ ÷ (r − g). Đưa giá cuối giai đoạn và các khoản cổ tức trước đó về đúng ngày đề hỏi.'],
      ['Kiểm tra số cổ phiếu và quyền hưởng', 'Tính sau thuế, trừ cổ tức ưu đãi nếu có, áp dụng hệ số chi trả rồi chia cho số cổ phiếu thường được nhận cổ tức theo đề.']
    ],
    example: ['Nếu cổ tức vừa trả là 2.000 đồng và từ kỳ sau tăng đều 5%/năm, cổ tức năm tới là 2.100 đồng.', 'Với suất sinh lời yêu cầu 12%, chênh lệch r − g là 7%, tức 0,07.', 'Giá hiện tại theo mô hình là 2.100 ÷ 0,07 = 30.000 đồng/cổ phiếu.']
  },
  {
    id: 'ruiro', title: 'Mức sinh lời & rủi ro', icon: 'risk', subtitle: 'Xác suất, kỳ vọng, độ lệch chuẩn và CV',
    source: 'Slide chương 7, trang 62–67 và sách bài tập tr. 103–108',
    intro: 'Mức sinh lời kỳ vọng là trung bình có tính đến khả năng xảy ra. Rủi ro ở nhóm bài này thường được đo bằng độ lệch chuẩn, tức mức các kết quả dao động quanh trung bình.',
    notes: [
      ['Đổi tần suất thành xác suất', 'Nếu 30 trong 100 người dự báo cùng một giá, xác suất của kịch bản đó là 30%. Nếu đề cho sẵn xác suất, dùng trực tiếp.'],
      ['Đổi giá thành tỷ suất trước', 'Tỷ suất của một kịch bản bằng (giá kỳ sau − giá hiện tại) ÷ giá hiện tại nếu đề chỉ cho biến động giá. Nhân mỗi tỷ suất với xác suất của nó rồi cộng lại.'],
      ['Đo độ phân tán', 'Lấy từng tỷ suất trừ kỳ vọng, bình phương, nhân xác suất rồi cộng. Căn bậc hai của tổng là độ lệch chuẩn. Hệ số biến đổi CV bằng độ lệch chuẩn chia kỳ vọng khi kỳ vọng dương.']
    ],
    example: ['Một cổ phiếu có hai kịch bản đồng khả năng, sinh lời 0% hoặc 20%. Mỗi kịch bản có xác suất 0,5.', 'Kỳ vọng = 0,5 × 0% + 0,5 × 20% = 10%.', 'Mỗi kết quả cách kỳ vọng 10 điểm phần trăm, nên độ lệch chuẩn là 10%. CV = 10% ÷ 10% = 1.']
  }
];

const lessonsById = Object.fromEntries(topics.map(topic => [topic.id, topic]));
const vi = (value, digits = 0) => new Intl.NumberFormat('vi-VN', {
  minimumFractionDigits: digits, maximumFractionDigits: digits
}).format(value);
const money = value => `${vi(value)} đ`;
const pct = value => `${vi(value, 2)}%`;
const percent = value => value * 100;
const byId = (id, topic, title, data) => ({id, topic, title, ...data});
const field = (label, value, unit = 'đ', digits = 0) => ({label, value, unit, digits});
const choice = (label, options, value) => ({label, options, value});
const selectYes = (label, yes) => choice(label, ['Có', 'Không'], yes ? 'Có' : 'Không');
const note = (text, ...extra) => [text, ...extra];
const table = (head, rows) => ({head, rows});
const pv = (rate, amounts) => amounts.reduce((sum, amount, i) => sum + amount / (1 + rate) ** (i + 1), 0);
const bondPrice = (face, coupon, periods, rate) => pv(rate, Array.from({length: periods}, (_, i) => coupon + (i === periods - 1 ? face : 0)));
function irr(price, amounts) {
  let low = -0.99;
  let high = 2;
  for (let step = 0; step < 100; step++) {
    const mid = (low + high) / 2;
    if (pv(mid, amounts) > price) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

const orderBody = orders => table(['Lệnh', 'Bên', 'Giá đặt', 'Khối lượng'], orders.map(
  ([name, side, price, qty]) => [name, side === 'buy' ? 'Mua' : 'Bán', typeof price === 'number' ? vi(price) : price, vi(qty)]
));
function matchBook(orders, reference, mode) {
  const prices = [...new Set([...orders.map(row => row[2]).filter(p => typeof p === 'number'), ...(mode==='book-only'?[]:[reference])])];
  const book = orders.map(([name, side, price, qty]) => ({name, side, price, qty}));
  function ordersAt(side, price) {
    return book.filter(order => order.side === side && (typeof order.price !== 'number' || (side === 'buy' ? order.price >= price : order.price <= price)));
  }
  const rows = prices.sort((a, b) => a - b).map(price => {
    const buy = ordersAt('buy', price).reduce((sum, order) => sum + order.qty, 0);
    const sell = ordersAt('sell', price).reduce((sum, order) => sum + order.qty, 0);
    return {price, buy, sell, match: Math.min(buy, sell)};
  });
  const maxMatched = Math.max(...rows.map(row => row.match));
  let candidates = rows.filter(row => row.match === maxMatched);
  if (mode === 'krx-ceiling') {
    const ceiling = Math.max(...prices);
    candidates = candidates.filter(row => {
      const betterBuy = book.filter(order => order.side === 'buy' && (order.price === 'ATO' ? ceiling : order.price) > row.price);
      const betterSell = book.filter(order => order.side === 'sell' && order.price < row.price);
      return betterBuy.reduce((qty, order) => qty + order.qty, 0) <= row.match &&
        betterSell.reduce((qty, order) => qty + order.qty, 0) <= row.match;
    });
  }
  const [best] = candidates.sort((a, b) => Math.abs(a.price - reference) - Math.abs(b.price - reference) || b.price - a.price);
  const fills = [];
  for (const side of ['buy', 'sell']) {
    let left = best.match;
    const priority = order => {
      if (typeof order.price === 'number') return order.price;
      if (mode === 'krx-ceiling' && side === 'buy') return best.price;
      return side === 'buy' ? Infinity : -Infinity;
    };
    const eligible = ordersAt(side, best.price).sort((a, b) => side === 'buy' ? priority(b) - priority(a) : priority(a) - priority(b));
    for (const order of eligible) {
      const matched = Math.min(left, order.qty);
      if (matched > 0) fills.push([order.name, side, matched]);
      left -= matched;
    }
  }
  return {...best, fills, rows};
}

function orderProblem(id, title, orders, ref, session, source, extra = {}) {
  const result = matchBook(orders, ref, extra.mode);
  const fmtFill = result.fills.map(([name, side, qty]) => `${name} ${side === 'buy' ? 'mua' : 'bán'} ${vi(qty)}`).join(', ');
  const checks = extra.only ? result.fills.filter(([name, side]) => extra.only.some(([n, s]) => n === name && s === side)) : result.fills;
  return byId(id, 'khop', title, {
    prompt: extra.prompt ?? `Sổ lệnh cổ phiếu trong phiên ${session}. Giá đóng cửa phiên trước là ${money(ref)}/cổ phiếu. Xác định giá ${session} và các lệnh được thực hiện.`,
    tables: [orderBody(orders)], source, pages: extra.pages, original: extra.original,
    notice: extra.notice ?? (extra.mode === 'krx-ceiling'
      ? 'Theo ví dụ 6 trong slide KRX. Hai lệnh LO mua giá trần được nhập trước lệnh ATO mua.'
      : 'Bài sách dùng quy ước của đề gốc. Xem ATO/ATC ở phía tương ứng trước các lệnh LO và dùng giá tham chiếu khi cần chọn giữa các mức có cùng lượng khớp.'),
    fields: [field(`Giá ${session}`, result.price), field('Tổng khối lượng khớp', result.match, 'CP'), ...checks.map(([name, side, qty]) => field(`Khối lượng khớp của ${name} (${side === 'buy' ? 'mua' : 'bán'})`, qty, 'CP'))],
    hint: 'Ở mỗi giá ứng viên, lấy số nhỏ hơn giữa lũy kế mua và bán. Chọn giá rồi mới phân bổ từng lệnh.',
    steps: auctionW(orders, result, ref, {krx: extra.mode === 'krx-ceiling'}),
    solutionTable: table(['Giá thử', 'Lũy kế mua', 'Lũy kế bán', 'Có thể khớp'], result.rows.map(r => [vi(r.price), vi(r.buy), vi(r.sell), vi(r.match)]))
  });
}

const b19Orders = [
  ['B1','buy','ATC',4000], ['C1','buy',19300,12500], ['A1','buy',19200,8000], ['C2','buy',19100,14500], ['D1','buy',19000,9000], ['B2','buy',18900,16500], ['G1','buy',18800,7000],
  ['A1','sell','ATC',2000], ['B1','sell',19300,8500], ['A2','sell',19200,16000], ['C1','sell',19100,9500], ['D1','sell',19000,10000], ['E1','sell',18900,6000]
];
const b20Orders = [
  ['C1','buy','ATO',3000], ['F1','buy',25400,18000], ['E1','buy',25300,15500], ['A1','buy',25200,18500], ['D2','buy',25100,14000], ['B1','buy',25000,9000], ['D1','buy',24800,6500], ['C2','buy',24700,8000],
  ['A1','sell',25400,8000], ['D1','sell',25300,9000], ['E1','sell',25200,11000], ['F1','sell',25100,15400], ['A2','sell',25000,10000], ['C1','sell',24900,8600], ['H','sell',24800,12500], ['D2','sell',24700,8500]
];

const exercises = [
  byId('lo', 'lenh', 'Chọn lệnh theo tình huống', {
    source: 'Luyện theo slide chương 6, trang 2–8', prompt: 'Chọn loại lệnh phù hợp cho từng yêu cầu. Giả sử thị trường tiếp nhận các loại lệnh trong tình huống.',
    fields: [choice('Mua với mức giá tối đa 25.000 đồng', ['LO','ATO','ATC','MAK'], 'LO'), choice('Mua tại giá mở cửa của phiên', ['LO','ATO','ATC','MAK'], 'ATO'), choice('Chấp nhận phần khớp ngay và hủy phần dư', ['MOK','MAK','MTL'], 'MAK'), choice('Khớp đủ ngay hoặc hủy toàn bộ', ['MOK','MAK','MTL'], 'MOK')],
    hint: 'Đọc điều khách hàng muốn kiểm soát: giá, phiên giao dịch hay cách xử lý phần dư.',
    steps: note('LO quy định giá tối đa khi mua hoặc giá tối thiểu khi bán.', 'ATO dùng ở phiên xác định giá mở cửa.', 'MAK khớp phần thực hiện được và hủy phần còn lại. MOK chỉ thực hiện nếu khớp được toàn bộ.')
  }),
  byId('mtl', 'lenh', 'Theo dõi 500 cổ phiếu sau khi đặt lệnh', {
    source: 'Luyện theo slide chương 6, trang 3', prompt: 'Bạn muốn mua 500 cổ phiếu. Bên bán chỉ có 300 cổ phiếu ở 25.000 đồng. Giả sử 50 đồng là một đơn vị yết giá, mức 25.050 đồng còn trong biên độ. Xét riêng từng loại lệnh.',
    fields: [field('MAK khớp bao nhiêu?', 300, 'CP'), field('MOK khớp bao nhiêu?', 0, 'CP'), field('MTL chuyển bao nhiêu cổ phiếu thành LO?', 200, 'CP'), field('Giá của phần LO còn lại', 25050)],
    hint: 'MAK và MTL cùng có thể khớp một phần. MOK cần đủ cả lệnh ngay.',
    steps: note('MAK khớp 300 và hủy 200. MOK hủy toàn bộ khi thiếu 200 cổ phiếu.', 'MTL khớp 300. Phần 200 còn lại của lệnh mua chuyển sang LO cao hơn giá khớp cuối cùng một bước giá.', 'Giá LO là 25.000 + 50 = 25.050 đồng.')
  }),
  orderProblem('krx6', 'Ví dụ 6 · ATO gặp lệnh mua giá trần', [
    ['M1','buy',41700,200], ['M2','buy',41700,100], ['M3','buy','ATO',500], ['B1','sell',41650,300], ['B2','sell',41550,200]
  ], 39000, 'mở cửa', 'Slide KRX chương 6, trang 28', {mode:'krx-ceiling', prompt:'Giá tham chiếu 39.000 đồng, giá trần 41.700 đồng, giá sàn 36.300 đồng. Dùng sổ lệnh trong Ví dụ 6 của slide để tính giá mở cửa và khối lượng từng lệnh.'}),
  orderProblem('19', 'Bài 19 · Xác định giá đóng cửa', b19Orders, 18900, 'đóng cửa', 'Sách phần 1, tr. 31–32', {pages:['b1-31','b1-32'], original:true}),
  orderProblem('20', 'Bài 20 · Xác định giá mở cửa', b20Orders, 24900, 'mở cửa', 'Sách phần 1, tr. 32–33', {pages:['b1-32','b1-33'], original:true}),
  orderProblem('kl-thu', 'Luyện thêm · Tính lũy kế với lệnh giới hạn', [
    ['M1','buy',10300,100], ['M2','buy',10200,350], ['M3','buy',10100,200],
    ['B1','sell',10100,100], ['B2','sell',10200,200], ['B3','sell',10300,150]
  ], 10200, 'mở cửa', 'Bài đổi số', {notice:'Sổ lệnh chỉ có LO. Hãy thử cả ba mức giá rồi chọn giá cho khối lượng khớp cao nhất.'}),
];

const b44Buy = 99000;
const b44Exit = bondPrice(100000, 10000, 2, 0.09);
const b44Irr = percent(irr(102000, [10000, 109000]));
const b45Exit = bondPrice(200000, 22000, 3, 0.14);
const b45Irr = percent(irr(202000, [22000, 22000, 22000, 22000 + b45Exit]));
const b46Exit = bondPrice(500000, 0, 4, 0.07);
const b46Irr = percent((b46Exit / 315000) ** (1 / 3) - 1);
const b47Irr = percent(irr(102000, [8000, 109000]));
exercises.push(
  byId('44', 'traiphieu', 'Bài 44 · Hai người mua, ba cách tính lãi', {
    original:true, source:'Sách phần 1, tr. 55', pages:['b1-55'],
    prompt:'Trái phiếu X kỳ hạn 5 năm, mệnh giá 100.000 đ, lãi danh nghĩa 10%/năm trả cuối mỗi năm. A mua lúc phát hành với giá 102.000 đ, nhận lãi hai lần rồi bán cho B với giá 99.000 đ. B dự định giữ một năm. Lãi suất thị trường ổn định 9%/năm.',
    fields:[field('Lãi suất hoàn vốn hằng năm của A', b44Irr, '%', 2), field('Giá B có thể bán sau một năm', b44Exit), field('Lãi suất hiện hành tại lúc B mua', percent(10000/b44Buy), '%', 2), field('Mức lời hoặc lỗ về vốn của B', b44Exit-b44Buy), field('Lãi suất kỳ hạn một năm của B', percent((10000+b44Exit-b44Buy)/b44Buy), '%', 2), field('YTM nếu B giữ đến đáo hạn', percent(irr(b44Buy,[10000,10000,110000])), '%', 2)],
    hint:'Mỗi người có một trục dòng tiền. B mua ngay sau khi A đã nhận coupon năm thứ hai, nên trái phiếu còn ba kỳ tại lúc B mua.',
    steps:note(`A trả 102.000 đ, nhận 10.000 đ năm 1 và 109.000 đ năm 2. Giải giá trị hiện tại của hai khoản đó bằng 102.000 đ, được IRR ${pct(b44Irr)}.`, `B bán sau khi nhận lãi thêm một năm. Người mua tiếp theo còn hai kỳ, nên giá bán = 10.000/1,09 + 110.000/1,09² ≈ ${money(b44Exit)}.`, `Lãi suất hiện hành = 10.000/99.000. Lời vốn = ${money(b44Exit)} − 99.000 đ. Cộng lời vốn với 10.000 đ tiền lãi rồi chia 99.000 đ để ra lãi suất kỳ hạn.`, 'Nếu B giữ đến đáo hạn, dùng giá mua 99.000 đ với ba dòng tiền 10.000, 10.000 và 110.000 đ để giải YTM.')
  }),
  byId('45', 'traiphieu', 'Bài 45 · Bán trái phiếu sau bốn năm', {
    original:true, source:'Sách phần 1, tr. 55–56', pages:['b1-55','b1-56'],
    prompt:'Trái phiếu kỳ hạn 7 năm, mệnh giá 200.000 đ, lãi danh nghĩa 11%/năm trả cuối mỗi năm. Nhà đầu tư X mua lúc phát hành với giá 202.000 đ, đã nhận lãi bốn lần và đang định bán. Lãi suất thị trường là 14%/năm, mức sinh lời yêu cầu của X là 15%/năm.',
    fields:[field('Giá bán sau lần nhận lãi thứ tư', b45Exit), field('Lãi suất hoàn vốn hằng năm của X', b45Irr, '%', 2), selectYes('Khoản đầu tư có đạt mức yêu cầu 15% không?', b45Irr>=15)],
    hint:'Còn 3 kỳ để định giá, nhưng X đã nắm giữ 4 kỳ để tính lãi suất hoàn vốn.',
    steps:note('Lãi mỗi năm là 200.000 × 11% = 22.000 đ. Sau lần trả thứ tư còn ba kỳ.', `Chiết khấu 22.000, 22.000 và 222.000 đ theo 14%, được giá bán khoảng ${money(b45Exit)}.`, `Dòng tiền của X gồm 22.000 đ trong ba năm đầu và 22.000 đ cộng giá bán trong năm 4. Giải IRR theo giá mua 202.000 đ, được ${pct(b45Irr)}, thấp hơn 15%.`)
  }),
  byId('46', 'traiphieu', 'Bài 46 · Trái phiếu chiết khấu', {
    original:true, source:'Sách phần 1, tr. 56', pages:['b1-56'],
    prompt:'Trái phiếu chiết khấu kỳ hạn 7 năm, mệnh giá 500.000 đ, giá phát hành 315.000 đ. Nhà đầu tư mua lúc phát hành và bán sau ba năm. Lãi suất thị trường 7%/năm, tỷ suất sinh lời kỳ vọng của nhà đầu tư 8%/năm.',
    fields:[field('Giá bán ước định', b46Exit), field('Lãi suất hoàn vốn hằng năm', b46Irr, '%', 2)],
    hint:'Không có coupon. Còn 4 năm tới đáo hạn nhưng thời gian người bán đã giữ là 3 năm.',
    steps:note(`Chiết khấu khoản 500.000 đ còn đúng bốn năm theo lãi suất thị trường 7%: 500.000/(1,07)^4 ≈ ${money(b46Exit)}.`, `Nhà đầu tư bỏ 315.000 đ và sau ba năm nhận giá bán. Lấy (giá bán/315.000)^(1/3) − 1, được ${pct(b46Irr)}.`)
  }),
  byId('47', 'traiphieu', 'Bài 47 · Tìm giá bán để đạt mức sinh lời', {
    original:true, source:'Sách phần 1, tr. 57', pages:['b1-57'],
    prompt:'Trái phiếu mệnh giá 100.000 đ, lãi danh nghĩa 8%/năm, kỳ hạn 6 năm. A mua với giá phát hành 102.000 đ, qua hai năm đã nhận lãi hai lần và bán với giá 101.000 đ. B mua lại, giữ một năm nhận lãi rồi bán. B yêu cầu sinh lời 10%/năm.',
    fields:[field('Lãi suất hoàn vốn hằng năm của A', b47Irr, '%', 2), field('Giá B cần bán sau một năm', 103100)],
    hint:'B nhận hai khoản cuối năm: coupon 8.000 đ và giá bán cần tìm.',
    steps:note(`Đặt 102.000 = 8.000/(1+i) + 109.000/(1+i)², được IRR khoảng ${pct(b47Irr)}.`, 'Để 101.000 đ sinh lời 10%, cuối kỳ B cần tổng cộng 111.100 đ. B đã nhận 8.000 đ tiền lãi, nên giá bán cần thiết là 103.100 đ.')
  }),
  byId('12', 'sosach', 'Bài 12 · Trả cổ tức bằng cổ phiếu', {
    original:true, source:'Sách phần 1, tr. 23–24', pages:['b1-23','b1-24'],
    prompt:'Công ty được phép phát hành 1.500.000 cổ phiếu thường, đã phát hành 1.000.000 cổ phiếu. Vốn cổ đông thường ở 31/12/N là 14,3 tỷ đồng, gồm vốn góp 10 tỷ, các quỹ 1,5 tỷ và lợi nhuận chưa phân phối 2,8 tỷ. Đầu năm N+1 công ty công bố trả cổ tức bằng 100.000 cổ phiếu. Trước khi trả cổ tức, ông A nắm 50.000 cổ phiếu.',
    fields:[field('Giá trị sổ sách trước khi trả cổ tức',14300),field('Giá trị sổ sách sau khi trả cổ tức',13000),field('Tỷ lệ sở hữu của A trước khi nhận',5,'%',2),field('Tỷ lệ sở hữu của A sau khi nhận',5,'%',2)],
    hint:'Cổ tức bằng cổ phiếu phân bổ theo tỷ lệ nắm giữ. Tính lại mẫu số sau khi phát hành thêm.',
    steps:note('Trước khi trả: 14,3 tỷ/1.000.000 = 14.300 đ/cổ phiếu.', 'Sau khi trả: vốn cổ đông thường vẫn là 14,3 tỷ đồng, số cổ phiếu thành 1.100.000. Giá trị sổ sách còn 13.000 đ/cổ phiếu.', 'A nhận thêm 5.000 cổ phiếu. Tỷ lệ trước và sau lần lượt là 50.000/1.000.000 và 55.000/1.100.000, đều bằng 5%.')
  }),
  byId('13', 'sosach', 'Bài 13 · Tính phần còn lại cho cổ đông thường', {
    original:true, source:'Sách phần 1, tr. 24–25', pages:['b1-24','b1-25'],
    prompt:'Hải Kim có 10.000 cổ phiếu ưu đãi đã phát hành, loại tích lũy và không tham dự, mệnh giá 10.000 đ và cổ tức 13%/năm. Hai năm qua chưa trả cổ tức ưu đãi. Công ty được phép phát hành 100.000 cổ phiếu thường và đã phát hành 80.000. Tổng tài sản cuối năm là 2 tỷ đồng, tổng nợ là 600 triệu đồng.',
    fields:[field('Giá trị tài sản ròng',1400,'triệu đ'),field('Tổng phần thuộc cổ phiếu ưu đãi',126,'triệu đ'),field('Số cổ phiếu thường đang lưu hành',80000,'CP'),field('Giá trị sổ sách một cổ phiếu thường',15925)],
    hint:'Phần ưu đãi gồm 10.000 × 10.000 đ vốn góp và hai năm cổ tức tích lũy chưa trả.',
    steps:note('Tài sản ròng = 2.000 − 600 = 1.400 triệu đồng.', 'Vốn ưu đãi là 100 triệu đồng. Cổ tức ưu đãi nợ = 100 × 13% × 2 = 26 triệu đồng. Tổng phần ưu đãi là 126 triệu đồng.', 'Vốn của cổ đông thường là 1.274 triệu đồng. Chia 1.274.000.000 cho 80.000, được 15.925 đ/cổ phiếu.')
  }),
);

function dividendValue(dividend, years, growth, terminalGrowth, rate, at = 0) {
  const dividends = [dividend];
  for (const g of growth) dividends.push(dividends.at(-1) * (1 + g));
  const terminal = dividends[years] * (1 + terminalGrowth) / (rate - terminalGrowth);
  const value = terminal / (1 + rate) ** (years - at) + pv(rate, dividends.slice(at + 1));
  return {dividends, terminal, value};
}

const b67D0 = 4000000000 * 0.8 * 0.7 / 1050000;
const b67Growth = [0.14,0.14,0.14,0.12,0.12,0.12];
const b67Now = dividendValue(b67D0,6,b67Growth,0.06,0.1);
const b67Future = dividendValue(b67D0,6,b67Growth,0.06,0.1,3);
const b68D0 = 6200000000 * 0.8 * 0.8 / 2400000;
const b68Growth = [0.14,0.14,0.14,0.14,0.12,0.12];
const b68Now = dividendValue(b68D0,6,b68Growth,0.06,0.16);
const b68Future = dividendValue(b68D0,6,b68Growth,0.06,0.16,3);
const b69D0 = ((1450000000*0.8) - (30000*10000*0.15))*0.6/450000;
const b69Held = [b69D0*1.15,b69D0*1.15**2,b69D0*1.15**2*1.08];
const b69Exit = b69Held[2]*1.08/(0.14-0.08);
const b69Now = pv(0.14,[...b69Held.slice(0,2), b69Held[2]+b69Exit]);

function divTable(result) {
  return table(['Cuối năm', 'Cổ tức/CP'], result.dividends.map((d, i) => [i ? `N+${i}` : 'N', money(d)]));
}

exercises.push(
  byId('67', 'cophieu', 'Bài 67 · Cổ tức tăng qua ba giai đoạn', {
    original:true, source:'Sách phần 1, tr. 72', pages:['b1-72'],
    prompt:'Công ty X đầu năm N có 1.304.000 cổ phiếu thường đã phát hành. Lợi nhuận trước thuế 4.000 triệu đồng, thuế suất 20%. Tháng 3 mua lại 254.000 cổ phiếu và đã hoàn tất thanh toán. Tháng 12 trả cổ tức một lần theo hệ số chi trả 0,7. Ba năm N+1 đến N+3 tăng cổ tức 14%/năm, ba năm N+4 đến N+6 tăng 12%/năm, sau đó tăng đều 6%/năm. Suất sinh lời yêu cầu 10%/năm.',
    fields:[field('Cổ phiếu thường đang lưu hành cuối năm N',1050000,'CP'),field('Cổ tức gốc D₀ trên một cổ phiếu',b67D0),field('Giá ước định cuối N, sau khi nhận cổ tức',b67Now.value),field('Giá ước định cuối N+3, sau khi nhận cổ tức',b67Future.value)],
    hint:'Tính D₀ trên số cổ phiếu nhận cổ tức. Cuối N+6 đặt giá P₆ = D₇/(10% − 6%).',
    steps:note(`Còn 1.050.000 cổ phiếu. Lợi nhuận sau thuế là 3,2 tỷ đồng. Trả 70% cho cổ tức, D₀ ≈ ${money(b67D0)}.`, `Từ D₀ nhân lần lượt với 1,14, rồi 1,12 theo từng năm. D₇ = D₆ × 1,06. Giá tại cuối N+6 là ${money(b67Now.terminal)}.`, `Giá cuối N gồm PV của D₁ đến D₆ và P₆, khoảng ${money(b67Now.value)}. Từ cuối N+3 chỉ còn D₄ đến D₆ và P₆, chiết khấu về N+3, được ${money(b67Future.value)}.`),
    solutionTable:divTable(b67Now)
  }),
  byId('68', 'cophieu', 'Bài 68 · So giá thị trường và giá ước định', {
    original:true, source:'Sách phần 1, tr. 73', pages:['b1-73'],
    prompt:'Công ty Z chỉ phát hành cổ phiếu thường. Đầu năm N có 2.800.000 cổ phiếu đã phát hành, mệnh giá 10.000 đ. Tháng 2 công ty hoàn tất mua lại 400.000 cổ phiếu. Lợi nhuận trước thuế 6,2 tỷ đồng, thuế suất 20%, chi trả 80% lợi nhuận sau thuế thành cổ tức cuối năm. Cổ tức tăng 14% trong N+1 đến N+4, 12% trong N+5 và N+6, sau đó tăng đều 6%. Suất sinh lời yêu cầu 16%. Giá thị trường cuối N là 22.000 đ/CP.',
    fields:[field('Cổ tức gốc D₀ trên một cổ phiếu',b68D0),field('Giá ước định cuối N',b68Now.value),selectYes('Với giá 22.000 đ, có mua theo tiêu chí của đề?', b68Now.value>=22000),field('Giá ước định cuối N+3 sau cổ tức',b68Future.value)],
    hint:'Có 2,4 triệu cổ phiếu đang lưu hành tại kỳ trả cổ tức. Mức 14% kéo dài bốn năm.',
    steps:note(`D₀ = 6,2 tỷ × 80% × 80% / 2,4 triệu ≈ ${money(b68D0)}.`, `Lập D₁ đến D₆. Tại cuối N+6, lấy D₇ chia (16% − 6%), được ${money(b68Now.terminal)}.`, `Chiết khấu về cuối N được ${money(b68Now.value)}. So trực tiếp với giá 22.000 đ. Về cuối N+3, chỉ đưa D₄ đến D₆ và P₆ về mốc đó, được ${money(b68Future.value)}.`),
    solutionTable:divTable(b68Now)
  }),
  byId('69', 'cophieu', 'Bài 69 · Ưu đãi, cổ tức thường và giá bán', {
    original:true, source:'Sách phần 1, tr. 74–75', pages:['b1-74','b1-75'],
    prompt:'Nam Việt đã phát hành 500.000 cổ phiếu thường trong số 700.000 được phép và 30.000 cổ phiếu ưu đãi trong số 50.000 được phép. Mệnh giá hai loại 10.000 đ/CP. Cổ phiếu ưu đãi tích lũy, không tham dự, cổ tức 15%/năm. Tháng 3/N hoàn tất mua lại 50.000 cổ phiếu thường. Lợi nhuận trước thuế năm N là 1.450 triệu đồng, thuế 20%. Ngày 01/01/N+1, công bố hệ số chi trả 0,6. Công ty đã trả đủ cổ tức ưu đãi các năm trước. Nhà đầu tư C mua ngày này với giá 27.500 đ/CP, giữ ba năm. Cổ tức tăng 15%/năm trong hai năm đầu, sau đó 8%/năm. Suất sinh lời yêu cầu 14%.',
    fields:[field('Cổ tức ưu đãi của năm N',45,'triệu đ'),field('Cổ tức gốc D₀ trên một cổ phiếu thường',b69D0),field('Giá bán ước định sau ba năm',b69Exit),field('Giá hiện tại theo dòng tiền C nhận',b69Now),selectYes('Khoản đầu tư đạt tỷ suất sinh lời yêu cầu?',b69Now>=27500)],
    hint:'Tính riêng 45 triệu đồng cổ tức ưu đãi. Giá cuối năm thứ ba dùng D₄ và mức tăng dài hạn 8%.',
    steps:note(`Lợi nhuận sau thuế là 1.160 triệu đồng. Sau 45 triệu đồng cổ tức ưu đãi, phần lợi nhuận cổ đông thường là 1.115 triệu. D₀ = 1.115 triệu × 0,6 / 450.000 ≈ ${money(b69D0)}.`, `Tính D₁, D₂ với mức tăng 15%, D₃ và D₄ với mức tăng 8%. P₃ = D₄/(14% − 8%) ≈ ${money(b69Exit)}.`, `Chiết khấu D₁, D₂ và D₃ + P₃ về ngày mua theo 14%, được ${money(b69Now)}. So với 27.500 đ để kết luận.`)
  }),
);

function weighted(outcomes, weights) {
  const sum = weights.reduce((total, n) => total + n, 0);
  const probs = weights.map(n => n / sum);
  const mean = outcomes.reduce((total, r, i) => total + r * probs[i], 0);
  const variance = outcomes.reduce((total, r, i) => total + (r - mean) ** 2 * probs[i], 0);
  return {mean, sd:Math.sqrt(variance), probs};
}

function survey(id, title, start, values, counts, config) {
  const rates = values.map(v => (v - start) / start);
  const result = weighted(rates,counts);
  const total = counts.reduce((sum, n) => sum+n,0);
  return byId(id,'ruiro',title,{
    prompt:config.prompt ?? `Giá trị hiện tại của ${config.asset} là ${vi(start)} ${config.unit}. Bảng dưới là kết quả khảo sát dự báo cho ${config.horizon ?? 'một năm sau'}. Tính mức sinh lời kỳ vọng và mức rủi ro.`,
    original:config.original ?? true, source:config.source, pages:config.pages, notice:config.notice,
    tables:[table([`Dự báo (${config.unit})`,'Số người dự đoán'], values.map((v,i)=>[vi(v),vi(counts[i])]))],
    fields:[field('Mức sinh lời kỳ vọng',percent(result.mean),'%',2),field('Độ lệch chuẩn của tỷ suất sinh lời',percent(result.sd),'%',2)],
    hint:`Cộng số người để ra ${vi(total)}. Xác suất mỗi dòng là số người dự đoán của dòng đó chia tổng. Đổi từng giá dự báo thành tỷ suất trước khi tính độ lệch chuẩn.`,
    steps:note(`Có ${vi(total)} người dự đoán. Dòng đầu có xác suất ${vi(counts[0])}/${vi(total)} và tỷ suất (${vi(values[0])} − ${vi(start)})/${vi(start)} = ${pct(percent(rates[0]))}.`,
      `Nhân từng tỷ suất với xác suất của nó rồi cộng các kết quả, được mức sinh lời kỳ vọng ${pct(percent(result.mean))}.`,
      `Lấy từng tỷ suất trừ kỳ vọng, bình phương và nhân xác suất. Cộng các tích rồi lấy căn bậc hai, được độ lệch chuẩn ${pct(percent(result.sd))}.`),
    solutionTable:table(['Dự báo','Xác suất','Tỷ suất'],values.map((v,i)=>[vi(v),pct(percent(result.probs[i])),pct(percent(rates[i]))]))
  });
}

function compareRisk(id, title, names, weights, series, source, pages, cv = false) {
  const summary = series.map(r => weighted(r.map(n => n/100),weights));
  const [a,b] = summary;
  return byId(id,'ruiro',title,{
    original:true, source,pages,
    prompt:cv ? `Dùng bảng phân phối xác suất để tính mức sinh lời kỳ vọng, độ lệch chuẩn và hệ số biến đổi của ${names[0]} và ${names[1]}. So sánh rủi ro.` : `Bốn trạng thái kinh tế có khả năng xảy ra bằng nhau. Tính mức sinh lời kỳ vọng và đánh giá rủi ro của hai cổ phiếu ${names[0]} và ${names[1]}.`,
    tables:[table([cv?'Xác suất':'Trạng thái',...names],weights.map((p,i)=>[cv?vi(p,1):i+1,`${series[0][i]}%`,`${series[1][i]}%`]))],
    fields:[...summary.flatMap((s,i)=>[
      field(`Mức sinh lời kỳ vọng ${names[i]}`,percent(s.mean),'%',2), field(`Độ lệch chuẩn ${names[i]}`,percent(s.sd),'%',2),
      ...(cv?[field(`Hệ số biến đổi của ${names[i]} (dạng số)`,s.sd/s.mean,'hệ số',3)]:[])
    ]),choice('Cổ phiếu nào có độ lệch chuẩn cao hơn?',names,a.sd>b.sd?names[0]:names[1])],
    hint:cv?'Tính kỳ vọng và độ lệch chuẩn cho từng cột độc lập. CV bằng độ lệch chuẩn chia kỳ vọng.':'Chia xác suất đồng đều, mỗi trạng thái có trọng số 25%.',
    steps:note(...summary.map((s,i)=>`${names[i]} có sinh lời kỳ vọng ${pct(percent(s.mean))} và độ lệch chuẩn ${pct(percent(s.sd))}.${cv?` CV = ${vi(s.sd/s.mean,3)}.`:''}`),
      `${a.sd>b.sd?names[0]:names[1]} có độ lệch chuẩn cao hơn, nghĩa là tỷ suất theo các kịch bản dao động mạnh hơn quanh mức kỳ vọng.`)
  });
}

exercises.push(
  survey('92','Bài 92 · Dự báo VN-Index',500,[470,490,600,650,700],[20,20,30,20,10],{
    asset:'VN-Index',unit:'điểm',source:'Sách phần 2, tr. 103',pages:['b2-103'],
    notice:'Tính lại từ bảng đề được kỳ vọng 14,40% và độ lệch chuẩn 16,14%. Đáp số in ở tr. 129–130 ghi 10,8% và 16,54%. Bài này chỉ xuất hiện khi luyện riêng.'
  }),
  survey('93','Bài 93 · Dự báo cổ phiếu ADP',25500,[31500,30000,23500,21000,34500,33500,38200,20900],[100,150,200,200,100,100,50,100],{asset:'cổ phiếu ADP',unit:'đ/CP',source:'Sách phần 2, tr. 104',pages:['b2-104']}),
  byId('94','ruiro','Bài 94 · Kỳ vọng khi đã có xác suất',{
    original:true, source:'Sách phần 2, tr. 104', pages:['b2-104'], prompt:'Cổ phiếu A có bốn kịch bản theo bảng. Hãy tính mức sinh lời kỳ vọng.',
    tables:[table(['Xác suất','Mức sinh lời'],[['0,10','30%'],['0,55','10%'],['0,10','30%'],['0,25','30%']])],
    fields:[field('Mức sinh lời kỳ vọng',19,'%',2)], hint:'Các dòng có 30% có thể gộp trọng số trước.',
    steps:note('Tổng xác suất nhận 30% là 0,10 + 0,10 + 0,25 = 0,45. Xác suất nhận 10% là 0,55.', 'Kỳ vọng = 0,45 × 30% + 0,55 × 10% = 19%.')
  }),
  survey('95','Bài 95 · VN-Index trong một tháng',1100,[1600,1500,1400,1300,1200,1100,1000,900],[5,10,10,10,25,20,10,10],{
    asset:'VN-Index',unit:'điểm',horizon:'một tháng sau',source:'Sách phần 2, tr. 105',pages:['b2-105'],
    prompt:'Dùng bảng dự báo chỉ số VN-Index tháng sau để tính mức sinh lời kỳ vọng và mức rủi ro. Bản luyện này lấy mốc hiện tại là 1.100 điểm theo giả định bên dưới.',
    notice:'Trang sách in mốc hiện tại là “11.00”. Phần chấm bài này dùng giả định 1.100 điểm theo thang số liệu của đề. Bài này chỉ xuất hiện khi luyện riêng.'
  }),
  survey('96','Bài 96 · Dự báo cổ phiếu KMLX',28,[21,28,30,32,36],[5,10,20,10,5],{asset:'cổ phiếu KMLX',unit:'USD',source:'Sách phần 2, tr. 105–106',pages:['b2-105','b2-106']}),
  survey('97','Bài 97 · Độ lệch chuẩn của VN-Index',428,[350,400,500,520,600],[100,300,100,300,200],{
    asset:'VN-Index',unit:'điểm',source:'Sách phần 2, tr. 106',pages:['b2-106'],
    notice:'Chấm theo công thức độ lệch chuẩn có trọng số từ bảng đề, ra khoảng 19,56%. Đáp số in ở tr. 130 ghi 46,58%. Bài này chỉ xuất hiện khi luyện riêng.'
  }),
  compareRisk('98','Bài 98 · So sánh cổ phiếu P và Q',['P','Q'],[1,1,1,1],[[4,6,9,4],[5,7,10,14]],'Sách phần 2, tr. 106–107',['b2-106','b2-107']),
  survey('99','Bài 99 · Dự báo cổ phiếu PVD',170,[160,130,180,190,200,210],[10,10,30,20,10,20],{asset:'cổ phiếu PVD',unit:'nghìn đ/CP',horizon:'cuối năm',source:'Sách phần 2, tr. 107',pages:['b2-107']}),
  compareRisk('101','Bài 101 · So sánh FPT và SAM',['FPT','SAM'],[0.3,0.4,0.3],[[15,9,18],[20,5,12]],'Sách phần 2, tr. 108',['b2-108'],true),
  byId('tp-thu','traiphieu','Luyện thêm · Còn đúng hai năm',{
    source:'Bài đổi số', prompt:'Trái phiếu mệnh giá 200.000 đ còn hai năm, trả lãi 9%/năm vào cuối năm. Lãi suất thị trường là 10%/năm. Tính dòng tiền từng kỳ và giá hiện tại.',
    fields:[field('Dòng tiền năm thứ nhất',18000),field('Dòng tiền năm thứ hai',218000),field('Giá hiện tại',bondPrice(200000,18000,2,0.10))],
    hint:'Kỳ cuối nhận cả gốc và lãi.', steps:note('Lãi mỗi năm là 18.000 đ.', 'Năm 2 nhận 218.000 đ.', `Chiết khấu 18.000 đ một kỳ và 218.000 đ hai kỳ theo 10%, được ${money(bondPrice(200000,18000,2,0.10))}.`)
  }),
  byId('ss-thu','sosach','Luyện thêm · Chọn đúng số cổ phiếu',{
    source:'Bài đổi số', prompt:'Tài sản 1.800 triệu đồng, tổng nợ 660 triệu đồng. Phần cổ đông ưu đãi được xác định là 140 triệu đồng. Công ty đã phát hành 120.000 cổ phiếu thường và đã mua lại 20.000 cổ phiếu.',
    fields:[field('Phần thuộc cổ đông thường',1000,'triệu đ'),field('Cổ phiếu thường đang lưu hành',100000,'CP'),field('Giá trị sổ sách một cổ phiếu thường',10000)],
    hint:'Trừ cổ phiếu đã mua lại khi tính số đang lưu hành.', steps:note('Tài sản ròng 1.140 triệu đồng, dành 140 triệu đồng cho cổ đông ưu đãi, còn 1.000 triệu đồng.', 'Còn 100.000 cổ phiếu thường đang lưu hành. Mỗi cổ phiếu có giá trị sổ sách 10.000 đ.')
  }),
  byId('cp-thu','cophieu','Luyện thêm · Tìm cổ tức năm tới',{
    source:'Bài đổi số', prompt:'Cổ tức vừa trả là 2.400 đ/CP, sẽ tăng đều 4%/năm. Nhà đầu tư yêu cầu 12%/năm. Tính cổ tức năm tới và giá cổ phiếu hôm nay.',
    fields:[field('Cổ tức năm tới',2496),field('Giá cổ phiếu hôm nay',31200)],
    hint:'Công thức cần D₁, tức cổ tức sẽ nhận vào năm tới.', steps:note('D₁ = 2.400 × 1,04 = 2.496 đ.', 'P₀ = 2.496/(0,12 − 0,04) = 31.200 đ.')
  }),
  survey('rr-thu','Luyện thêm · Ba mức dự báo giá',100,[90,110,130],[2,5,3],{asset:'cổ phiếu minh họa',unit:'nghìn đ/CP',source:'Bài đổi số',original:false})
);

const b32Accumulated = 10000*(1.08**2+1.08+1);
const b33Exit = bondPrice(100000,10000,6,0.06);
const b33Accumulated = 10000*(1.07**3+1.07**2+1.07+1);
const b36Rate9 = bondPrice(100000,10000,4,0.09);
const b36Rate7 = bondPrice(100000,10000,4,0.07);
const b62Now = dividendValue(3000,3,[0.12,0.12,0.12],0.06,0.16);
const b62Year1 = dividendValue(3000,3,[0.12,0.12,0.12],0.06,0.16,1);
const b62Year4 = b62Now.dividends[3]*1.06**2/(0.16-0.06);

exercises.push(
  byId('32','traiphieu','Bài 32 · Tái đầu tư tiền lãi trái phiếu',{
    original:true, source:'Sách phần 1, tr. 48', pages:['b1-48'],
    prompt:'Trái phiếu mệnh giá 100.000 đ, kỳ hạn 10 năm, đã lưu hành và trả lãi được 7 năm. Lãi danh nghĩa 10%/năm, trả cuối năm. X mua và giữ ba năm đến đáo hạn. Tiền lãi cuối mỗi năm được tái đầu tư với lãi suất 8%/năm. Tính số tiền thu được khi đáo hạn.',
    fields:[field('Tổng lãi và lãi tái đầu tư tại ngày đáo hạn',b32Accumulated),field('Tổng tiền thu gồm gốc và lãi',100000+b32Accumulated)],
    hint:'Ba khoản lãi không có cùng số năm tái đầu tư. Khoản đầu được tái đầu tư hai năm.',
    steps:note('Nhận 10.000 đ vào cuối mỗi năm. Đến mốc năm 3, ba khoản này lần lượt có hệ số 1,08², 1,08 và 1.',`Cộng chúng được ${money(b32Accumulated)}. Thêm 100.000 đ gốc, tổng thu ${money(100000+b32Accumulated)}. Sách làm tròn khoảng 132.500 đ.`)
  }),
  byId('33','traiphieu','Bài 33 · Tái đầu tư coupon rồi bán trái phiếu',{
    original:true, source:'Sách phần 1, tr. 49', pages:['b1-49'],
    prompt:'Mua trái phiếu kỳ hạn 10 năm, mệnh giá 100.000 đ, lãi danh nghĩa 10%/năm trả cuối mỗi năm. B bán ngay sau khi nhận coupon năm 4. Tiền lãi được tái đầu tư 7%/năm. Lãi suất thị trường ổn định 6%/năm. Tính tổng số tiền thu trên một trái phiếu tại mốc bán.',
    fields:[field('Giá bán sau bốn năm',b33Exit),field('Tổng coupon và tiền tái đầu tư tại mốc bán',b33Accumulated),field('Tổng tiền thu',b33Exit+b33Accumulated)],
    hint:'Tại ngày bán, người mua tiếp theo còn sáu kỳ. Người bán đã tích lũy bốn khoản coupon.',
    steps:note(`Giá bán là hiện giá sáu kỳ coupon 10.000 đ và 100.000 đ gốc theo 6%, khoảng ${money(b33Exit)}.`,`Các coupon đã nhận quy đến mốc bán bằng 10.000 × (1,07³ + 1,07² + 1,07 + 1) ≈ ${money(b33Accumulated)}.`,`Tổng hai khoản xấp xỉ ${money(b33Exit+b33Accumulated)}.`)
  }),
  byId('35','traiphieu','Bài 35 · Lãi suất hiện hành và YTM',{
    original:true, source:'Sách phần 1, tr. 50', pages:['b1-50'],
    prompt:'Trái phiếu kỳ hạn 5 năm, đã nhận lãi cuối năm hai lần. Mệnh giá 100.000 đ, lãi danh nghĩa 12%/năm. Giá mua bán hiện tại là 110.000 đ. Xác định lãi suất hiện hành và lãi suất đáo hạn.',
    fields:[field('Lãi suất hiện hành',percent(12000/110000),'%',2),field('Lãi suất đáo hạn',percent(irr(110000,[12000,12000,112000])),'%',2)],
    hint:'Lãi suất hiện hành dùng coupon một năm chia giá. YTM dùng ba dòng tiền còn lại.',
    steps:note('Coupon một năm là 12.000 đ. Lãi suất hiện hành = 12.000/110.000 ≈ 10,91%.','Đặt hiện giá của 12.000, 12.000 và 112.000 đ bằng 110.000 đ rồi giải suất chiết khấu.')
  }),
  byId('36','traiphieu','Bài 36 · Đổi tỷ suất yêu cầu, đổi quyết định',{
    original:true, source:'Sách phần 1, tr. 50–51', pages:['b1-50','b1-51'],
    prompt:'Đồng Tiến phát hành trái phiếu 7 năm, mệnh giá 100.000 đ, lãi 10%/năm trả cuối năm. Đã nhận ba kỳ lãi. Giá thị trường là 105.000 đ. Xét quyết định mua theo hai trường hợp 9% và 7%.',
    fields:[field('Giá ước định theo 9%',b36Rate9),selectYes('Có mua theo mức 9%?',b36Rate9>105000),field('Giá ước định theo 7%',b36Rate7),selectYes('Có mua theo mức 7%?',b36Rate7>105000)],
    hint:'Cả hai trường hợp giữ nguyên bốn dòng tiền, chỉ thay suất chiết khấu.',
    steps:note('Bốn khoản còn nhận là 10.000, 10.000, 10.000 và 110.000 đ.',`Theo 9% giá ước định ${money(b36Rate9)}, thấp hơn 105.000 đ. Theo 7% giá ước định ${money(b36Rate7)}, cao hơn 105.000 đ.`)
  }),
  byId('42','traiphieu','Bài 42 · Lãi suất thị trường và giá trái phiếu',{
    original:true, source:'Sách phần 1, tr. 54', pages:['b1-54'],
    prompt:'Trái phiếu 3 năm, mệnh giá 100.000 đ, lãi danh nghĩa 10%/năm. Tính giá trị ở các mức lãi suất thị trường 10%, 12% và 8%, rồi nhận xét quan hệ giữa giá và lãi suất. Bản luyện dùng dòng tiền lãi cuối mỗi năm.',
    fields:[field('Giá tại lãi suất 10%',bondPrice(100000,10000,3,0.10)),field('Giá tại lãi suất 12%',bondPrice(100000,10000,3,0.12)),field('Giá tại lãi suất 8%',bondPrice(100000,10000,3,0.08)),choice('Khi lãi suất tăng, giá trái phiếu thay đổi thế nào?',['Giá tăng','Giá giảm','Giá giữ nguyên'],'Giá giảm')],
    hint:'Dòng tiền ba năm giống nhau ở cả ba trường hợp.', steps:note('Chiết khấu 10.000, 10.000 và 110.000 đ theo từng mức lãi suất.',`Theo thứ tự 10%, 12% và 8%, giá lần lượt là ${money(bondPrice(100000,10000,3,0.10))}, ${money(bondPrice(100000,10000,3,0.12))} và ${money(bondPrice(100000,10000,3,0.08))}. Giữ dòng tiền cố định, lãi suất tăng làm giá hiện tại giảm.`)
  }),
  byId('61','cophieu','Bài 61 · Định giá từ EPS và tỷ lệ chi trả',{
    original:true, source:'Sách phần 1, tr. 68', pages:['b1-68'],
    prompt:'EPS dự tính năm tới 4.200 đ/CP. Hệ số chi trả dự tính 0,65. Cổ tức tăng đều 4%/năm, mức sinh lời yêu cầu 21%/năm. Tính giá ước định hiện tại.',
    fields:[field('Cổ tức năm tới',2730),field('Giá cổ phiếu ước định',2730/(0.21-0.04))],
    hint:'EPS đề cho đã là năm tới. Nhân EPS với hệ số chi trả để có ngay D₁.',
    steps:note('D₁ = 4.200 × 0,65 = 2.730 đ.',`Thay vào D₁/(r − g) = 2.730/(0,21 − 0,04) ≈ ${money(2730/(0.21-0.04))}.`)
  }),
  byId('62','cophieu','Bài 62 · Định giá tại hiện tại, năm 1 và năm 4',{
    original:true, source:'Sách phần 1, tr. 68', pages:['b1-68'],
    prompt:'Cổ tức vừa qua của MMM là 3.000 đ/CP. Cổ tức tăng 12% mỗi năm trong ba năm tới, rồi tăng đều 6%/năm. Suất sinh lời yêu cầu 16%/năm. Định giá hiện tại, sau một năm và sau bốn năm, tại các mốc sau khi trả cổ tức.',
    fields:[field('Giá cổ phiếu hiện tại',b62Now.value),field('Giá sau một năm',b62Year1.value),field('Giá sau bốn năm',b62Year4)],
    hint:'Tại cuối năm 3 đã có thể định giá bằng D₄/(16% − 6%). Giá tại cuối năm 4 dùng D₅.',
    steps:note(`Ba kỳ đầu nhân cổ tức với 1,12 mỗi năm. Giá ở cuối năm 3 là D₄/0,10 ≈ ${money(b62Now.terminal)}.`,`Đưa các dòng tiền còn lại về hiện tại và cuối năm 1, cho kết quả ${money(b62Now.value)} và ${money(b62Year1.value)}.`,`Tại cuối năm 4, toàn bộ dòng tiền sau đó tăng đều 6%. P₄ = D₅/0,10 ≈ ${money(b62Year4)}.`),
    solutionTable:divTable(b62Now)
  }),
  byId('63','cophieu','Bài 63 · Định giá ở cuối năm N+1',{
    original:true, source:'Sách phần 1, tr. 69', pages:['b1-69'],
    prompt:'Cổ tức năm N của HA là 1.500 đ/CP. Mức tăng 20%/năm giữ đến hết năm N+2, rồi tăng đều 7%/năm. Suất sinh lời yêu cầu 16%/năm. Tính giá cổ phiếu cuối năm N+1 sau khi nhận cổ tức.',
    fields:[field('Cổ tức cuối năm N+2',2160),field('Giá ước định cuối năm N+1',24000)],
    hint:'Cuối năm N+1 chỉ còn một kỳ tăng trưởng cao. Lấy D₃ tính giá tại cuối năm N+2 rồi đưa về N+1.',
    steps:note('D₁ = 1.500 × 1,20 = 1.800 đ; D₂ = 2.160 đ; D₃ = 2.311,2 đ.', 'Giá cuối N+2 = 2.311,2/(0,16 − 0,07) = 25.680 đ.', 'Chiết khấu về N+1: (2.160 + 25.680)/1,16 = 24.000 đ.')
  }),
  byId('90','ruiro','Bài 90 · Mức sinh lời có tái đầu tư cổ tức',{
    original:true, source:'Sách phần 2, tr. 103', pages:['b2-103'],
    prompt:'Mua cổ phiếu X giá 100.000 đ/CP, sau hai năm giá 110.000 đ/CP. Nhận 2.000 đ cổ tức vào cuối mỗi năm và có thể tái đầu tư theo lãi suất 10%/năm. Tính mức sinh lời của cả kỳ hai năm.',
    fields:[field('Giá trị hai khoản cổ tức ở cuối năm thứ hai',4200),field('Mức sinh lời cả kỳ hai năm',14.2,'%',2)],
    hint:'Cổ tức năm 1 tái đầu tư một năm. Cổ tức năm 2 đã ở đúng thời điểm tính.',
    steps:note('Cổ tức quy về cuối năm 2 là 2.000 × 1,10 + 2.000 = 4.200 đ.','Tổng giá trị cuối kỳ 114.200 đ. Mức sinh lời cả kỳ = (114.200 − 100.000)/100.000 = 14,20%.')
  }),
  byId('91','ruiro','Bài 91 · Sinh lời gộp và bình quân năm',{
    original:true, source:'Sách phần 2, tr. 103', pages:['b2-103'],
    prompt:'Nhà đầu tư mua cổ phiếu A với 100 triệu đồng. Sinh lời lần lượt trong ba năm là 15%, 20% và 10%. Tính sinh lời gộp ba năm và sinh lời bình quân một năm theo lãi kép.',
    fields:[field('Mức sinh lời gộp ba năm',51.8,'%',2),field('Mức sinh lời bình quân năm',percent(1.518**(1/3)-1),'%',2)],
    hint:'Nhân ba hệ số tăng. Tìm một hệ số năm có thể nhân ba lần để ra cùng mức tăng.',
    steps:note('Hệ số tăng cả kỳ là 1,15 × 1,20 × 1,10 = 1,518. Sinh lời gộp là 51,80%.',`Lấy căn bậc ba của 1,518 rồi trừ 1 để được mức sinh lời bình quân ${pct(percent(1.518**(1/3)-1))}/năm.`)
  }),
);

const exerciseById = Object.fromEntries(exercises.map(exercise => [exercise.id,exercise]));
const assignedIds = ['44','45','46','47','67','68','69','92','93','94','95','96','97','98','99','101'];
