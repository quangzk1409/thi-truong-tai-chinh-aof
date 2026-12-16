// Lý thuyết, công thức và trắc nghiệm. Dùng chung safe(), state, routeLink()… của app.js.

// Chữ thường: **đậm**, [bs] = phần bổ sung ngoài slide, ^n = số mũ.
const supText = html => html.replace(/\^\(([^)]*)\)|\^(\d+|[a-zA-Z])(?![a-zA-Z])/g,(_,group,one)=>`<sup>${group??one}</sup>`);
function rich(text) {
  return supText(safe(text)).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
    .replace(/\s*\[bs\]/g,' <span class="bs" title="Nội dung bổ sung, không có sẵn trên slide">bổ sung</span>');
}

// ponytail: bộ đọc nhỏ cho đúng cú pháp dùng trong theory/*.md, không phải Markdown đầy đủ.
function parseTheory(source) {
  const lines = source.split('\n'), sections = [], essays = [];
  let i = 0, out;
  const take = test => { const found=[]; while (i<lines.length && test.test(lines[i])) found.push(lines[i++].replace(test,'')); return found; };
  const listItems = items => items.map(text=>`<li>${rich(text)}</li>`).join('');
  while (i<lines.length) {
    const line = lines[i].trim();
    if (!line) i++;
    else if (line.startsWith('## ')) {
      const [,title,slide] = line.slice(3).match(/^(.*?)(?:\s*\[((?:slide|KRX).*)\])?$/);
      sections.push({title,slide,html:[]}); out = sections.at(-1).html; i++;
    } else if (line.startsWith('### ')) { out.push(`<h3>${rich(line.slice(4))}</h3>`); i++; }
    else if (line.startsWith('> ')) out.push(`<p class="callout">${take(/^> /).map(rich).join('<br>')}</p>`);
    else if (line.startsWith('|')) {
      const [head,...rows] = take(/^\|/).map(row=>row.trim().replace(/\|$/,'').split('|').map(cell=>cell.trim()));
      out.push(`<div class="table-wrap" tabindex="0" role="region" aria-label="${safe(head.filter(Boolean).join(', ').replace(' [bs]',''))}"><table><thead><tr>${head.map(cell=>`<th scope="col">${rich(cell)}</th>`).join('')}</tr></thead>
        <tbody>${rows.map(row=>`<tr>${row.map((cell,index)=>index?`<td>${rich(cell)}</td>`:`<th scope="row">${rich(cell)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`);
    } else if (line.startsWith('- ')) out.push(`<ul>${listItems(take(/^- /))}</ul>`);
    else if (/^\d+\. /.test(line)) out.push(`<ol>${listItems(take(/^\d+\. /))}</ol>`);
    else if (line.startsWith('!! ')) { i++; out.push(`<div class="panel example slide-example"><h4>${rich(line.slice(3))}</h4><ol class="steps">${listItems(take(/^- /))}</ol></div>`); }
    else if (line.startsWith('?? ')) {
      const [id,question] = line.slice(3).split(' | '); i++;
      const essay = {id,question,points:take(/^- /)};
      essays.push(essay); out.push(essayMarkup(essay));
    } else if (line.startsWith('{{f ')) { out.push(formulaCard(formulaById[line.slice(4,-2)])); i++; }
    else { out.push(`<p>${rich(line)}</p>`); i++; }
  }
  return {sections,essays};
}
function essayMarkup(essay) {
  return `<details class="hint essay"><summary>${rich(essay.question)}</summary><p class="subtle">Dàn ý trả lời</p><ul>${essay.points.map(text=>`<li>${rich(text)}</li>`).join('')}</ul></details>`;
}

function mathMarkup(text) {
  let html = safe(text);
  const script = value => value.replace(/\^\{([^{}]*)\}/g,'<sup>$1</sup>').replace(/_\{([^{}]*)\}/g,'<sub>$1</sub>');
  html = script(html);
  const fraction = /\[\[((?:(?!\[\[|\]\]|\|\|).)*)\|\|((?:(?!\[\[|\]\]|\|\|).)*)\]\]/;
  while (fraction.test(html)) html = html.replace(fraction,'<span class="frac"><span>$1</span><span class="sr-only"> chia </span><span>$2</span></span>');
  // Chỉ số, số mũ bao quanh phân số được đổi ở lượt hai.
  return script(html);
}
const calcDigits = {'%':2,'đ lẻ':2,'tỷ giá':4,'đ':0,'CP':0};
const calcUnit = unit => ({'đ lẻ':'đ','tỷ giá':'','dãy':'','số':'','số chia':'','loại':''})[unit] ?? unit;
function calcValue(text, unit) {
  if (unit!=='dãy') return parseAnswer(text,unit);
  const values = String(text).split(';').filter(part=>part.trim()).map(part=>parseAnswer(part,'đ'));
  return values.length && values.every(Number.isFinite) ? values : NaN;
}
function calcResult(formula, texts) {
  const [inputs,run] = formula.calc;
  const values = inputs.map(([,,unit],i)=>calcValue(texts[i],unit));
  if (values.some(value=>!Array.isArray(value)&&!Number.isFinite(value))) return 'Nhập đủ các ô bằng số để xem kết quả.';
  const rows = run(...values);
  if (rows.some(([,value])=>!Number.isFinite(value))) return 'Dữ liệu này không cho kết quả hợp lệ. Kiểm tra lại điều kiện của công thức.';
  return rows.map(([label,value,unit])=>`${label}: ${vi(value,calcDigits[unit]??2)} ${calcUnit(unit)}`.trim()).join('\n');
}
function formulaCard(formula) {
  const texts = formula.calc[0].map(([,value])=>typeof value==='number'?value.toLocaleString('vi-VN',{useGrouping:false,maximumFractionDigits:6}):value);
  const practice = formula.links.filter(id=>exerciseById[id]).slice(0,5);
  return `<article class="formula" id="f-${formula.id}" tabindex="-1"><h4>${safe(formula.name)}</h4>
    <div class="math">${mathMarkup(formula.math)}</div>
    <dl class="symbols">${formula.symbols.filter(([symbol])=>symbol).map(([symbol,meaning])=>`<div><dt>${mathMarkup(symbol)}</dt><dd>${mathMarkup(meaning)}</dd></div>`).join('')}</dl>
    <div class="formula-notes"><p><strong>Khi dùng.</strong> ${mathMarkup(formula.use)}</p>
    <p class="trap"><strong>Dễ sai.</strong> ${mathMarkup(formula.trap)}</p>
    <p><strong>Ví dụ.</strong> ${mathMarkup(formula.example)}</p></div>
    <details class="calc"><summary>Thay số của bạn</summary><div class="calc-grid">${formula.calc[0].map(([label,,unit],i)=>`<label>${safe(label)}${calcUnit(unit)?` (${safe(calcUnit(unit))})`:''}<input type="text" ${unit==='dãy'?'':'inputmode="decimal"'} autocomplete="off" data-calc="${formula.id}" value="${safe(texts[i])}"></label>`).join('')}</div>
      <output class="calc-output">${safe(calcResult(formula,texts))}</output></details>
    ${practice.length?`<p class="formula-links">Luyện: ${practice.map(id=>`<a href="${hrefFor(id)}">${/^\d+$/.test(id)?`Bài ${id}`:safe(exerciseById[id].title.split(' · ')[0])}</a>`).join(' · ')}</p>`:''}</article>`;
}
const essaysById = {};
for (const text of Object.values(theoryText)) {
  for (const block of text.matchAll(/^\?\? (\S+) \| (.+)\n((?:- .+(?:\n|$))*)/gm)) {
    essaysById[block[1]] = {id:block[1],question:block[2],points:block[3].split('\n').filter(Boolean).map(line=>line.slice(2))};
  }
}

const packGrade = pack => {
  const saved = state.notebooks[pack.id] ?? {}, picked = saved.selections ?? {}, seen = saved.checked ?? {};
  const done = pack.choices.filter(q=>q.ok && seen[q.number] && seen[q.number]===picked[q.number]);
  return {total:pack.choices.filter(q=>q.ok).length, answered:pack.choices.filter(q=>picked[q.number]).length,
    graded:done.length, correct:done.filter(q=>picked[q.number]===q.answer).length, wrong:done.filter(q=>picked[q.number]!==q.answer).map(q=>q.number),
    waiting:pack.choices.filter(q=>picked[q.number] && seen[q.number]!==picked[q.number]).length};
};
const quizPacks = practicePacks.filter(pack=>pack.choices?.length && !pack.automatic);
const addedQuizRows = uniquePacks.flatMap(pack=>pack.choices.filter(q=>q.source).map(q=>[pack,q]));

function questionLinks(rows) {
  return `<div class="exercise-list">${rows.map(([pack,q])=>`<a class="exercise-row" href="#tu-luyen/${pack.id}/${q.number}"><span><strong>${safe(q.question.replace(/\n/g,' '))}</strong><small>Chương ${pack.chapter}${q.source?` · ${safe(q.source)}`:''}</small></span><span class="exercise-state">Mở câu</span></a>`).join('')}</div>`;
}

function addedQuizPage() {
  return `<div class="breadcrumb"><a href="#kho-bai">Ngân hàng bài</a></div>
    <header class="page-head"><h1>${addedQuizRows.length} câu trắc nghiệm bổ sung</h1><p>Chọn một câu để làm trong chương tương ứng và xem lời giải sau khi kiểm tra.</p></header>
    ${questionLinks(addedQuizRows)}`;
}

const keywordFilter = {search:'',chapter:''};
const keywordSearch = value => searchText(value.normalize('NFKC')).replace(/[^\p{L}\p{N}%]+/gu,' ').trim();
function keywordResults() {
  const terms = keywordSearch(keywordFilter.search).split(' ').filter(Boolean);
  const rows = keywordRows.flatMap((group,index)=>keywordFilter.chapter && Number(keywordFilter.chapter)!==index+1 ? [] :
    group.filter(row=>{
      const phrase = keywordSearch(row.join(' '));
      return terms.every(term=>term.length<=3 ? ` ${phrase} `.includes(` ${term} `) : phrase.includes(term));
    }).map(row=>[index+1,...row]));
  return `<p class="catalog-count" role="status">${rows.length} dấu hiệu làm bài</p>
    ${rows.length?`<div class="table-wrap keyword-wrap"><table class="keyword-table" role="table"><thead role="rowgroup"><tr role="row">
      <th scope="col" role="columnheader">Gặp trong đề</th><th scope="col" role="columnheader">Cách chọn hoặc tính</th><th scope="col" role="columnheader">Dễ nhầm</th>
    </tr></thead><tbody role="rowgroup">${rows.map(([ch,cue,answer,trap])=>`<tr role="row"><th scope="row" role="rowheader">${safe(cue)}<a href="#ly-thuyet/${ch}">Chương ${ch}</a></th>
      <td role="cell"><span aria-hidden="true">Cách chọn hoặc tính</span>${safe(answer)}</td><td role="cell"><span aria-hidden="true">Dễ nhầm</span>${safe(trap)}</td></tr>`).join('')}</tbody></table></div>`
      :'<div class="panel"><p>Không tìm thấy từ khóa phù hợp. Thử từ khác hoặc chọn Tất cả chương.</p></div>'}`;
}

function keywordPage() {
  return `<div class="breadcrumb"><a href="#ly-thuyet">Lý thuyết</a></div>
    <header class="page-head"><h1>Từ khóa làm trắc nghiệm</h1><p>Tìm cụm từ trong đề, đọc điều kiện ở cột giữa rồi mới chọn đáp án. Với câu hỏi «sai» hoặc «không phải», hãy đổi chiều chọn.</p></header>
    <div class="filters keyword-filters" aria-label="Lọc từ khóa">
      <label>Tìm từ khóa<input type="search" data-keyword-filter="search" value="${safe(keywordFilter.search)}" placeholder="Ví dụ LO, YTM, sổ sách"></label>
      <label><span id="keyword-chapter-label">Chương</span><select data-keyword-filter="chapter" aria-labelledby="keyword-chapter-label">${optionMarkup('','Tất cả chương',keywordFilter.chapter)}${courseTheory.map(ch=>optionMarkup(String(ch.id),`Chương ${ch.id} · ${ch.title}`,keywordFilter.chapter)).join('')}</select></label>
    </div><div id="keyword-results">${keywordResults()}</div>`;
}

function theoryIndex() {
  return `<header class="page-head"><h1>Lý thuyết theo chương</h1><p>Bám theo slide của lớp: khái niệm, bảng so sánh, ví dụ trên slide được giải, công thức và dàn ý câu tự luận. Phần ghi <span class="bs">bổ sung</span> không có sẵn trên slide.</p></header>
    <p class="study-links"><a class="button secondary" href="#tu-khoa">Tra bảng từ khóa làm trắc nghiệm</a></p>
    <div class="exercise-list">${courseTheory.map(item=>{
      const quiz = packById[`on-${item.id}`], grade = quiz && packGrade(quiz);
      return `<a class="exercise-row" href="#ly-thuyet/${item.id}"><span><strong>Chương ${item.id} · ${safe(item.title)}</strong><small>${safe(item.intro)}</small></span>
        <span class="exercise-state">${grade?.graded?`Trắc nghiệm ${grade.correct}/${grade.graded} đúng`:`${formulas.filter(f=>f.chapter===item.id).length||'Không có'} công thức`}</span></a>`;
    }).join('')}</div>`;
}
function theoryPage(chapter) {
  if (!chapter) return theoryIndex();
  const {sections} = parseTheory(theoryText[chapter.id]);
  const quiz = packById[`on-${chapter.id}`];
  const anchors = [...sections.map((section,i)=>[`muc-${i+1}`,section.title]),['chapter-examples','Ví dụ giải từng bước'],['chapter-practice','Luyện tập']];
  const previous = courseTheory[chapter.id-2], next = courseTheory[chapter.id];
  return `<div class="breadcrumb"><a href="#ly-thuyet">Lý thuyết theo chương</a><span aria-hidden="true">/</span><span>Chương ${chapter.id}</span></div>
    <header class="page-head"><h1>Chương ${chapter.id} · ${safe(chapter.title)}</h1><p>${safe(chapter.intro)}</p></header>
    <p class="study-links"><a class="button secondary" href="#tu-khoa/${chapter.id}">Tra từ khóa chương ${chapter.id}</a></p>
    <div class="theory-layout"><nav class="toc" aria-label="Mục lục chương"><details open><summary>Mục lục</summary><ol>${anchors.map(([id,title])=>`<li><button type="button" data-jump="${id}">${safe(title.replace(/^\d+\.\s*/,''))}</button></li>`).join('')}</ol></details></nav>
    <div class="theory-body">${sections.map((section,i)=>`<section class="panel theory-section" id="muc-${i+1}" tabindex="-1"><h2>${safe(section.title)}</h2>
      ${section.slide?`<p class="slide-ref">${safe(section.slide.replace(/^slide/,'Slide').replace(/KRX/g,'slide KRX').replace(/^s/,'S'))}</p>`:''}${section.html.join('')}</section>`).join('')}
    <section class="chapter-lesson" id="chapter-examples" tabindex="-1"><h2>Ví dụ giải từng bước</h2>
      ${workedLessons[chapter.id].map(([title,steps])=>`<article class="panel example"><h3>${safe(title)}</h3>${stepList(steps)}</article>`).join('')}</section>
    <section class="panel chapter-lesson" id="chapter-practice" tabindex="-1"><h2>Luyện tập</h2>
      ${quiz?`<p><a class="button" href="#tu-luyen/${quiz.id}">Làm trắc nghiệm chương ${chapter.id} · ${quiz.choices.length} câu</a></p>`:''}
      <ul>${chapter.links.map(([label,href])=>`<li>${routeLink(label,href)}</li>`).join('')}</ul>
      <p class="source-caption">Biên soạn từ slide chương ${chapter.id} của lớp.</p></section></div></div>
    <div class="exercise-next">${previous?routeLink(`Chương trước · ${previous.title}`,`#ly-thuyet/${previous.id}`):''}
      ${next?routeLink(`Chương tiếp · ${next.title}`,`#ly-thuyet/${next.id}`):routeLink('Mở ngân hàng bài','#kho-bai')}</div>`;
}

const formulaFilter = {search:'',chapter:'',brief:false};
function formulaResults() {
  const phrase = searchText(formulaFilter.search);
  const found = formulas.filter(f=>(!formulaFilter.chapter||f.chapter===Number(formulaFilter.chapter)) && searchText(`${f.name} ${f.group} ${f.use}`).includes(phrase));
  const groups = [...new Set(found.map(f=>f.group))];
  return `<p class="catalog-count" role="status">${found.length} công thức</p>${groups.map(group=>{
    const items = found.filter(f=>f.group===group);
    return `<section class="formula-group"><div class="section-head"><h2>${safe(group)}</h2><small>${routeLink(`Lý thuyết chương ${items[0].chapter}`,`#ly-thuyet/${items[0].chapter}`)}</small></div><div class="formula-grid">${items.map(formulaCard).join('')}</div></section>`;
  }).join('') || '<div class="panel"><p>Không có công thức phù hợp. Thử từ khác, ví dụ “trái phiếu” hoặc “cổ tức”.</p></div>'}`;
}
function formulaPage() {
  return `<header class="page-head"><h1>Sổ công thức</h1><p>${formulas.length} công thức của môn, kèm ký hiệu, lỗi hay gặp, ví dụ và ô thay số để kiểm tra bài của bạn.</p></header>
    <div class="filters formula-filters"><label>Tìm công thức<input type="search" data-formula-filter="search" value="${safe(formulaFilter.search)}" placeholder="Ví dụ IRR, giá trần, sổ sách"></label>
      <label>Chương<select data-formula-filter="chapter">${optionMarkup('','Tất cả chương',formulaFilter.chapter)}${[...new Set(formulas.map(f=>f.chapter))].map(ch=>optionMarkup(String(ch),`Chương ${ch} · ${courseTheory[ch-1].title}`,formulaFilter.chapter)).join('')}</select></label>
      <label class="check"><input type="checkbox" data-formula-filter="brief" ${formulaFilter.brief?'checked':''}> Chỉ hiện công thức</label></div>
    <div id="formula-results" class="${formulaFilter.brief?'brief':''}">${formulaResults()}</div>`;
}
const miniFormulas = list => list.map(f=>`<div class="mini-formula"><a href="#cong-thuc/${f.id}">${safe(f.name)}</a><div class="math">${mathMarkup(f.math)}</div></div>`).join('');
function formulaLinks(item) {
  const own = formulas.filter(f=>f.links.includes(item.id));
  const list = own.length ? own : (formulasByTopic[item.topic]??[]).map(id=>formulaById[id]);
  return list.length ? `<details class="hint"><summary>Công thức liên quan</summary>${miniFormulas(list)}</details>` : '';
}

const quizPageSize = 20;
const quizView = {id:null,mode:'all',page:0,numbers:[]};
function openQuiz(pack, target) {
  const saved = state.notebooks[pack.id] ?? {};
  if (quizView.id!==pack.id) Object.assign(quizView,{id:pack.id,mode:'all',page:0});
  if (target==='sai') Object.assign(quizView,{mode:'wrong',page:0});
  else if (target) quizView.mode = 'all';
  const wrong = new Set(packGrade(pack).wrong);
  // Danh sách được chốt khi đổi bộ lọc, để câu vừa sửa đúng không biến mất ngay.
  quizView.numbers = pack.choices.filter(q=>quizView.mode==='wrong'?wrong.has(q.number):quizView.mode==='todo'?!saved.selections?.[q.number]:true).map(q=>q.number);
  if (target && target!=='sai') quizView.page = Math.max(0,Math.floor(quizView.numbers.indexOf(target)/quizPageSize));
}
function questionMarkup(pack, q) {
  const saved = state.notebooks[pack.id] ?? {}, picked = saved.selections?.[q.number], shown = picked && saved.checked?.[q.number]===picked;
  const label = pack.group==='on' ? pack.choices.indexOf(q)+1 : q.number.replace(/-(\d+)$/,' (lần $1)');
  const [first,...rest] = q.question.includes('\n') ? [q.question.split('\n').find(line=>!line.includes(' | ')) ?? 'Dựa vào bảng dưới đây',q.question] : [q.question];
  const right = shown && q.ok && picked===q.answer;
  return `<article class="quiz-question ${shown?(q.ok?(right?'is-right':'is-wrong'):'is-open'):''}" id="cau-${q.number}" data-question="${q.number}" tabindex="-1"><fieldset>
    <legend><span>Câu ${label}.</span> ${rest.length?'':safe(first)}</legend>${rest.length?questionParagraphs(rest[0]):''}
    ${q.options.map(([letter,text])=>{
      const mark = shown && q.ok ? letter===q.answer?' right':letter===picked?' wrong':'' : '';
      return `<label class="choice${mark}"><input type="radio" name="q-${q.number}" value="${letter}" data-notebook-choice="${q.number}" ${picked===letter?'checked':''}><span><b>${letter}.</b> ${safe(text)}${mark===' right'?' <em>Đáp án đúng</em>':mark===' wrong'?' <em>Bạn chọn</em>':''}</span></label>`;
    }).join('')}</fieldset>
    ${q.source && !shown?`<button class="button secondary quiz-check-one" type="button" data-check-question="${q.number}" ${picked?'':'disabled'}>Kiểm tra câu này</button>`:''}
    ${shown?`<div class="verdict" role="status" tabindex="-1"><p><strong>${q.ok?right?'Đúng.':`Chưa đúng. Đáp án ${q.answer}.`:'Câu này không chấm điểm.'}</strong> ${rich(q.why)}</p>
      ${!q.ok&&q.answer?`<p>Phương án hợp lý nhất: ${q.answer}.</p>`:''}
      ${q.ok&&q.marked&&q.marked!==q.answer?`<p>Bản đề gốc tô ${q.marked}. Sau khi kiểm chứng, đáp án đúng là ${q.answer}.</p>`:''}
      ${q.ch?`<p><a href="#ly-thuyet/${q.ch}">Xem lý thuyết chương ${q.ch}</a>${q.source?` · <a href="#tu-khoa/${q.ch}">Tra từ khóa</a>`:''}</p>`:''}
      ${q.source?`<p class="subtle">${safe(q.source)}${q.reference?` · <a href="${safe(q.reference)}">Quy tắc chỉ số HOSE</a>`:''}</p>`:''}</div>`:''}</article>`;
}
function quizScore(pack) {
  const grade = packGrade(pack);
  return `<p><strong>${grade.graded?`${grade.correct}/${grade.graded} câu đúng`:'Chưa chấm câu nào'}</strong> <span>Đã chọn ${grade.answered}/${pack.choices.length}</span></p>
    <progress value="${grade.correct}" max="${grade.total}" aria-label="Số câu đúng trên tổng số câu chấm được"></progress>`;
}
function quizPage(pack) {
  const byNumber = Object.fromEntries(pack.choices.map(q=>[q.number,q]));
  const pages = Math.ceil(quizView.numbers.length/quizPageSize), shown = quizView.numbers.slice(quizView.page*quizPageSize,(quizView.page+1)*quizPageSize);
  const saved = state.notebooks[pack.id] ?? {}, skipped = pack.choices.filter(q=>!q.ok).length;
  const siblings = quizPacks.filter(item=>item.group===pack.group), next = siblings[siblings.indexOf(pack)+1];
  const pager = pages>1 ? `<nav class="pager" aria-label="Trang câu hỏi">${Array.from({length:pages},(_,i)=>`<button type="button" class="button secondary" data-quiz-page="${i}" ${i===quizView.page?'aria-current="page"':''}>${i*quizPageSize+1}–${Math.min((i+1)*quizPageSize,quizView.numbers.length)}</button>`).join('')}</nav>` : '';
  return `<div class="breadcrumb"><a href="#kho-bai/${pack.group}">Ngân hàng bài</a><span aria-hidden="true">/</span><span>Trắc nghiệm</span></div>
    <header class="page-head"><h1>${safe(pack.title)}</h1><p>${pack.group==='on'?'Câu hỏi gom từ các đề, đã bỏ câu trùng và câu không đủ chắc để chấm. Chương được xếp tự động theo từ khóa nên có thể lệch ở vài câu.':`${pack.choices.length} câu.${skipped?` ${skipped} câu không chấm vì đề có lỗi hoặc có hơn một đáp án hợp lý; lý do hiện sau khi kiểm tra.`:''}`}</p></header>
    <div class="quiz-bar"><div id="quiz-score">${quizScore(pack)}</div>
      <div class="quiz-tools"><label>Hiện<select data-quiz-mode>${[['all','Tất cả câu'],['todo','Câu chưa làm'],['wrong','Câu làm sai']].map(([value,label])=>optionMarkup(value,label,quizView.mode)).join('')}</select></label>
      <label class="check"><input type="checkbox" data-quiz-instant ${state.instant?'checked':''}> Chấm ngay khi chọn</label>
      <button type="button" class="button" data-action="quiz-check">Kiểm tra trắc nghiệm</button></div></div>
    <p class="feedback" id="quiz-feedback" role="status"></p>${pager}
    <div class="quiz-list">${shown.map(number=>questionMarkup(pack,byNumber[number])).join('') || `<div class="panel"><p>${quizView.mode==='wrong'?'Không có câu sai trong bộ này.':'Bạn đã chọn đáp án cho mọi câu.'}</p></div>`}</div>
    ${pager}<div class="actions"><button type="button" class="button" data-action="quiz-check">Kiểm tra trắc nghiệm</button>
      <button type="button" class="button secondary" data-action="quiz-reset">Làm lại từ đầu</button>
      <button type="button" class="button secondary" data-action="notebook-review">${saved.status==='review'?'Bỏ đánh dấu xem lại':'Đánh dấu cần xem lại'}</button></div>
    <details class="hint" ${saved.text?'open':''}><summary>Nháp của bạn</summary><label class="sr-only" for="notebook-text">Nháp</label>
      <textarea id="notebook-text" rows="6" spellcheck="false" placeholder="Ghi phép tính hoặc câu cần hỏi lại…">${safe(saved.text)}</textarea><p class="feedback" id="notebook-feedback" role="status"></p></details>
    <div class="exercise-next">${routeLink('Về ngân hàng bài',`#kho-bai/${pack.group}`)}${next?routeLink(`Bộ tiếp theo · ${next.title}`,`#tu-luyen/${next.id}`):''}</div>`;
}
function checkQuiz(pack, numbers) {
  const saved = state.notebooks[pack.id] ?? {}, checked = {...saved.checked};
  for (const number of numbers ?? pack.choices.map(q=>q.number)) if (saved.selections?.[number]) checked[number] = saved.selections[number];
  state.notebooks[pack.id] = {...saved,checked};
  saveState();
}
function refreshQuestion(pack, number) {
  const q = pack.choices.find(item=>item.number===number), focus = document.activeElement?.value;
  document.getElementById(`cau-${number}`).outerHTML = questionMarkup(pack,q);
  document.querySelector('#quiz-score').innerHTML = quizScore(pack);
  document.querySelector(`#cau-${CSS.escape(number)} input[value="${focus}"]`)?.focus({preventScroll:true});
}

// Tìm thẳng tới câu trắc nghiệm từ ô tìm kiếm của ngân hàng bài.
function questionHits(phrase) {
  if (phrase.length<6) return '';
  const hits = quizPacks.filter(pack=>pack.group==='on').flatMap(pack=>pack.choices.filter(q=>searchText(q.question).includes(phrase)).map(q=>[pack,q]));
  return hits.length ? `<div class="section-head"><h2>Câu trắc nghiệm</h2><small>${hits.length} câu</small></div>${questionLinks(hits.slice(0,15))}${hits.length>15?'<p class="subtle catalog-hint">Đang hiện 15 câu đầu. Gõ thêm từ để thu hẹp.</p>':''}` : '';
}
