const main = document.querySelector('#main');
const sidebar = document.querySelector('#sidebar');
const dialog = document.querySelector('#source-dialog');
const storageKey = 'tttc-so-on-tap-1';
const initial = {drafts:{}, attempts:{}, notebooks:{}, last:null, instant:false};
let canStore = true;
let state = readState();
let activeRoute;
const bankFilters = {search:'', group:'', kind:''};

function readState() {
  try {
    const item = localStorage.getItem(storageKey);
    const saved = item ? JSON.parse(item) : {};
    return Object.fromEntries(Object.entries(initial).map(([key, fallback])=>[key,saved[key]??fallback]));
  } catch {
    canStore = false;
    return {...initial};
  }
}

function saveState() {
  storeState();
  queueSync();
}

function storeState() {
  if (!canStore) return;
  try {
    localStorage.setItem(storageKey,JSON.stringify(state));
  } catch {
    canStore = false;
    renderChrome();
  }
}

function safe(value) {
  const entities = {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
  return String(value ?? '').replace(/[&<>"']/g, ch => entities[ch]);
}

const statusOf = id => state.attempts[id];
const countDone = ids => ids.filter(id => statusOf(id)?.complete).length;
const topicExercises = id => exercises.filter(item => item.topic === id);
const hrefFor = id => `#bai/${id}`;
const topicHref = id => `#chu-de/${id}`;
const routeLink = (text, href) => `<a class="text-link" href="${href}">${safe(text)}</a>`;

function renderChrome() {
  const effectiveTopic = activeRoute?.topic;
  sidebar.innerHTML = `<p class="side-label">Nhóm bài</p>
    <nav class="side-nav" aria-label="Sáu nhóm bài">${topics.map(topic => `<a class="side-link" href="${topicHref(topic.id)}" ${effectiveTopic===topic.id?'aria-current="page"':''}>${safe(topic.title)}</a>`).join('')}</nav>`;
  const view = activeRoute?.view;
  const section = view==='quiz' || view==='added-quiz' || (view==='exercise' && packById[activeRoute.id]) ? 'bank' :
    view==='keywords' ? 'theory' : ['review','bank','formulas','theory'].includes(view) ? view : 'learn';
  document.querySelectorAll('[data-nav]').forEach(link => {
    if (link.dataset.nav === section) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  renderAccount();
}

function listExercises(items) {
  return `<div class="exercise-list">${items.map(item=>{
    const status = statusOf(item.id);
    const draft = state.drafts[item.id]?.some(Boolean);
    return `<a class="exercise-row" href="${hrefFor(item.id)}"><span><strong>${safe(item.title)}</strong>
      <small>${item.original?'Đề gốc':'Bài luyện'} · ${safe(item.source)}</small></span>
      <span class="exercise-state ${status&&!status.complete?'wrong':''}">${status?status.complete?'Đã đạt':`${status.correct}/${item.fields.length} đúng`:draft?'Đang làm':'Mở bài'}</span></a>`;
  }).join('')}</div>`;
}

function topicPage(topic) {
  const items = topicExercises(topic.id);
  return `<div class="breadcrumb"><a href="#home">Hôm nay</a><span aria-hidden="true">/</span><span>${safe(topic.title)}</span></div>
    <header class="page-head"><h1>${safe(topic.title)}</h1><p>${safe(topic.intro)}</p></header>
    <div class="lesson-columns">
      <section class="panel"><h2>Cách làm</h2><dl class="notes">${topic.notes.map(([name,body])=>`<div><dt>${safe(name)}</dt><dd>${supText(safe(body))}</dd></div>`).join('')}</dl></section>
      <section class="panel example"><h2>Ví dụ từng bước</h2>${stepList(topic.example)}<p class="source-caption">${safe(topic.source)}</p></section>
    </div>
    <div class="section-head"><h2>Công thức cần nhớ</h2><small>${routeLink(`Lý thuyết chương ${theoryByTopic[topic.id]}`,`#ly-thuyet/${theoryByTopic[topic.id]}`)}</small></div>
    <div class="panel mini-grid">${miniFormulas(formulasByTopic[topic.id].map(id=>formulaById[id]))}</div>
    <div class="section-head"><h2>Thực hành</h2><small>${items.length} bài</small></div>${listExercises(items)}`;
}

const workedStep = step => `<li class="worked"><strong>${safe(step.t)}</strong>
  ${step.f?`<div class="work-row"><span>Công thức</span><div class="math">${mathMarkup(step.f)}</div></div>`:''}
  ${step.rows.length?`<div class="work-row"><span>${step.f?'Thay số':'Tính'}</span><div class="math">${step.rows.map(row=>`<div>${mathMarkup(row)}</div>`).join('')}</div></div>`:''}
  ${step.notes.map(note=>`<p>${mathMarkup(note)}</p>`).join('')}</li>`;
const stepList = steps => `<ol class="steps">${steps.map(step=>step.t?workedStep(step):`<li>${supText(safe(step))}</li>`).join('')}</ol>`;
function dataTable(t) {
  return `<div class="table-wrap"><table><thead><tr>${t.head.map(heading=>`<th scope="col">${safe(heading)}</th>`).join('')}</tr></thead>
    <tbody>${t.rows.map(row=>`<tr>${row.map(value=>`<td>${safe(value)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function promptMarkup(item) {
  const edited = editedQuestions[item.id];
  const authored = item.prompt && !item.extended;
  const prompt = edited ?? (authored ? item.prompt : bookText[item.id]);
  const explicitTasks = authored && item.original && !edited;
  return `${questionParagraphs(prompt)}${(bookQuestionTables[item.id]??item.tables??[]).map(dataTable).join('')}
  ${explicitTasks?`<h3>Yêu cầu</h3><ul class="question-tasks">${item.fields.map(field=>`<li>${safe(field.label)}</li>`).join('')}</ul>`:''}
  ${item.notice?`<p class="notice">${safe(item.notice)}</p>`:''}`;
}

function questionParagraphs(text) {
  const lines = String(text??'').split(/\n+/).map(line=>line.trim()).filter(Boolean);
  const cells = line=>line.split(' | ').map(cell=>cell.trim());
  const fragments = [];
  for (let i=0;i<lines.length;i++) {
    // Các dòng liền nhau có cùng số cột “a | b | c” là bảng chép từ tài liệu gốc.
    const width = cells(lines[i]).length;
    let end = i+1;
    while (width>1 && end<lines.length && cells(lines[end]).length===width) end++;
    if (end-i>1) {
      fragments.push(dataTable(table(cells(lines[i]),lines.slice(i+1,end).map(cells))));
      i = end-1;
    } else fragments.push(`<p>${safe(lines[i])}</p>`);
  }
  return `<div class="question-text">${fragments.join('')}</div>`;
}

function originalPages(item) {
  return bookById[item.id]?.pages ?? item.pages ?? [];
}

function answerFields(item, values, result, scope) {
  const partAt = {};
  (item.parts??[]).reduce((index,part)=>{ partAt[index] = part.title; return index+(part.fields?.length??0); },0);
  return item.fields.map((definition,i)=>{
    const heading = partAt[i] && item.parts.length>1 ? `<h3 class="part-title">${safe(partAt[i])}</h3>` : '';
    const value = values?.[i] ?? '';
    const id = `${scope}-${item.id}-${i}`;
    const error = result && result.status[i] !== 'correct' && result.status[i] !== 'blank';
    const describedBy = [definition.unit?`${id}-unit`:'', result?`${id}-result`:''].filter(Boolean).join(' ');
    const attributes = `id="${id}" name="${id}" data-answer="${i}" data-id="${item.id}" ${describedBy?`aria-describedby="${describedBy}"`:''} ${error?'aria-invalid="true"':''}`;
    const control = definition.options
      ? `<select ${attributes}><option value="">Chọn đáp án</option>${definition.options.map(option=>`<option value="${safe(option)}" ${option===value?'selected':''}>${safe(option)}</option>`).join('')}</select>`
      : `<input ${attributes} type="text" inputmode="decimal" autocomplete="off" value="${safe(value)}">`;
    const verdict = result && ({correct:'Đúng',wrong:definition.tip ? `Chưa đúng. ${definition.tip}` : 'Thử kiểm tra lại',invalid:'Nhập một số hợp lệ',blank:'Chưa trả lời'})[result.status[i]];
    return `${heading}<div class="answer-row"><label for="${id}">${safe(definition.label)}</label><div class="control">${control}${definition.unit?`<span class="unit" id="${id}-unit">${safe(definition.unit)}</span>`:''}</div>
      ${verdict?`<div id="${id}-result" class="field-message ${error?'wrong':''}">${safe(verdict)}</div>`:''}</div>`;
  }).join('');
}

function answerKey(item) {
  return `<ul class="answer-key">${item.fields.map(f=>`<li>${safe(f.label)} <strong>${safe(f.options?f.value:`${vi(f.value,f.digits)} ${f.unit}`)}</strong></li>`).join('')}</ul>`;
}

function workedSolution(item) {
  const body = item.parts
    ? item.parts.map(part=>`<h3>${safe(part.title)}</h3>${stepList(part.steps)}${part.table?dataTable(part.table):''}`).join('')
    : `${stepList(item.steps)}${item.solutionTable?dataTable(item.solutionTable):''}`;
  return `<section class="solution"><h2>Lời giải từng bước</h2>${body}<details class="hint"><summary>Đáp án từng ô</summary>${answerKey(item)}</details></section>`;
}

let showSolution = false;
function exercisePage(item) {
  const topic = lessonsById[item.topic];
  const parentTitle = topic?.title ?? bookGroups.find(group=>group.id===item.topic)?.title ?? 'Ngân hàng bài';
  const parentHref = topic ? topicHref(topic.id) : '#kho-bai';
  const oldNote = state.notebooks[item.id];
  const pages = originalPages(item);
  const checked = statusOf(item.id);
  const values = state.drafts[item.id] ?? [];
  const result = checked && checked.signature===signature(values) ? checked : null;
  const items = topicExercises(item.topic);
  const next = item.original ? bookCatalog[bookCatalog.findIndex(book=>book.id===item.id)+1] : items[items.indexOf(item)+1];
  return `<div class="breadcrumb"><a href="#kho-bai">Ngân hàng bài</a>${parentTitle==='Ngân hàng bài'?'':`<span aria-hidden="true">/</span><a href="${parentHref}">${safe(parentTitle)}</a>`}</div>
    <header class="page-head"><h1>${safe(item.title)}</h1></header>
    <div class="exercise-layout">
      <section class="worksheet"><h2>Đề bài</h2>${promptMarkup(item)}
        ${pages.length?`<p class="source-caption">${safe(item.source)}</p>
          <div class="actions"><button class="button secondary" type="button" data-jump="answers-panel">Đến ô trả lời</button>
          <button class="button secondary" type="button" data-action="source">Đối chiếu bản in</button></div>`:''}
      </section>
      <section class="sheet" id="answers-panel" tabindex="-1"><h2>Phần trả lời</h2><p class="subtle">Làm tròn tiền đến đồng, tỷ lệ đến hai chữ số thập phân. Nhập 12,5 khi kết quả là 12,5%.</p>
      <form id="answer-form">${answerFields(item,values,result,'practice')}
        <div class="actions"><button class="button" type="submit">Kiểm tra bài</button><button class="button secondary" type="button" data-action="solution" aria-expanded="${showSolution}">${showSolution?'Ẩn lời giải':'Xem lời giải'}</button></div>
        <p class="feedback ${result&&!result.complete?'error':''}" id="feedback" role="status">${result?`${result.correct}/${item.fields.length} bước đúng${result.complete?' · Đã đạt':''}`:''}</p>
        <details class="hint"><summary>Gợi ý</summary><p>${safe(item.hint)}</p></details>
      </form>${formulaLinks(item)}
      ${oldNote?.text||oldNote?.status||item.essays?`<details class="hint" ${item.essays&&oldNote?.text?'open':''}><summary>${item.essays?'Bài làm phần tự luận':'Nháp đã lưu ở bản trước'}</summary>
        <label class="sr-only" for="old-draft">${item.essays?'Trình bày lời giải':'Nháp đã lưu'}</label><textarea id="old-draft" rows="6">${safe(oldNote?.text)}</textarea>
      </details>`:''}</section>
    </div>
    ${showSolution?workedSolution(item):''}
    ${item.essays?`<section class="panel essays"><h2>Phần lý thuyết của đề</h2><p class="subtle">Tự viết trước, rồi mở dàn ý để đối chiếu.</p>${item.essays.map(id=>essayMarkup(essaysById[id])).join('')}</section>`:''}
    <div class="exercise-next">${routeLink('Về ngân hàng bài','#kho-bai')}${theoryByTopic[item.topic]?routeLink('Lý thuyết liên quan',`#ly-thuyet/${theoryByTopic[item.topic]}`):''}${next?routeLink(`Bài tiếp theo · ${next.title}`,hrefFor(next.id)):''}</div>`;
}

function reviewPage() {
  const pending = exercises.filter(item=>statusOf(item.id) && !statusOf(item.id).complete);
  const quizzes = quizPacks.map(pack=>[pack,packGrade(pack).wrong]).filter(([,wrong])=>wrong.length);
  const listed = new Set(pending.map(item=>item.id));
  const marked = [...bookCatalog,...practicePacks].filter(item=>state.notebooks[item.id]?.status==='review' && !listed.has(item.id));
  const orphan = Object.entries(state.notebooks).filter(([id,note])=>note?.text?.trim() && !exerciseById[id] && !packById[id]);
  return `<header class="page-head"><h1>Sổ câu sai</h1><p>Câu trắc nghiệm và bài tập còn sai nằm ở đây. Làm đúng lại thì mục đó tự biến mất.</p></header>
    ${quizzes.length?`<div class="section-head"><h2>Trắc nghiệm làm sai</h2><small>${quizzes.reduce((sum,[,wrong])=>sum+wrong.length,0)} câu</small></div>
      <div class="exercise-list">${quizzes.map(([pack,wrong])=>`<a class="exercise-row" href="#tu-luyen/${pack.id}/sai"><span><strong>${safe(pack.title)}</strong><small>Mở riêng các câu sai</small></span><span class="exercise-state wrong">${wrong.length} câu sai</span></a>`).join('')}</div>`:''}
    <div class="section-head"><h2>Bài tập cần luyện lại</h2><small>${pending.length} bài</small></div>
    ${pending.length?listExercises(pending):`<section class="panel"><p>Kết quả các bài đã chấm và còn bước sai sẽ xuất hiện ở đây.</p><div class="actions"><a class="button" href="#home">Chọn bài luyện</a></div></section>`}
    ${marked.length?`<div class="section-head"><h2>Bài bạn đánh dấu</h2><small>${marked.length} bài</small></div>${catalogList(marked)}`:''}
    ${orphan.length?`<div class="section-head"><h2>Nháp của các bộ đã bỏ</h2></div>${orphan.map(([,note])=>`<div class="panel plain-text">${safe(note.text)}</div>`).join('')}`:''}`;
}

const notebookHref = item => item.automatic ? hrefFor(item.id) : `#tu-luyen/${item.id}`;

function searchText(text) {
  return String(text??'').toLocaleLowerCase('vi').normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/g,'d').trim();
}

function optionMarkup(value, label, selected) {
  return `<option value="${safe(value)}" ${value===selected?'selected':''}>${safe(label)}</option>`;
}

function catalogList(items) {
  return `<div class="exercise-list catalog-list">${items.map(item=>{
    const checked = statusOf(item.id);
    const notebook = state.notebooks[item.id];
    const quiz = item.choices?.length && !item.automatic ? packGrade(item) : null;
    let stage = '';
    if (quiz?.graded) stage = `${quiz.correct}/${quiz.graded} đúng`;
    else if (checked?.complete) stage = 'Đã đạt';
    else if (checked || notebook?.status==='review') stage = 'Cần xem lại';
    else if (notebook?.status==='done') stage = 'Đã đối chiếu';
    else if (notebook?.text?.trim() || Object.values(notebook?.selections??{}).some(Boolean) || state.drafts[item.id]?.some(Boolean)) stage = 'Có bài nháp';
    const label = item.automatic ? 'Chấm từng bước' : 'Trắc nghiệm';
    return `<a class="exercise-row" href="${notebookHref(item)}"><span><strong>${safe(item.title)}${item.assigned?'<span class="catalog-focus">Cô dặn</span>':''}</strong>
      <small>${item.number?`Tr. ${safe(item.printRange)} · ${safe(item.groupTitle)}`:safe(item.source)}</small></span>
      <span class="exercise-state ${stage==='Cần xem lại'?'wrong':''}">${safe(stage||label)}</span></a>`;
  }).join('')}</div>`;
}

function bankResults() {
  const phrase = searchText(bankFilters.search);
  const exactNumber = phrase.match(/^(?:bai\s*)?(\d{1,3})$/)?.[1];
  const matched = [...bookCatalog,...practicePacks].filter(item=> {
    const inGroup = !bankFilters.group || item.group===bankFilters.group;
    const inKind = !bankFilters.kind || (bankFilters.kind==='auto' ? item.automatic : !item.automatic);
    const hits = exactNumber ? item.number===Number(exactNumber) : searchText(`${item.title} ${item.groupTitle??''}`).includes(phrase);
    return inGroup&&inKind&&hits;
  });
  return `<p class="catalog-count" role="status">${matched.length} bài hoặc đề</p>${matched.length?catalogList(matched):questionHits(phrase)?'':'<div class="panel"><p>Không tìm được bài phù hợp. Thử số bài hoặc chọn lại chủ đề.</p></div>'}${questionHits(phrase)}`;
}

function bankPage() {
  return `<header class="page-head"><h1>Ngân hàng bài tập</h1><p>${bookCatalog.length} bài sách, ${practicePacks.filter(pack=>pack.automatic).length} ví dụ và đề có lời giải từng bước, ${quizPacks.length} bộ trắc nghiệm chấm tự động.</p></header>
    <div class="study-links"><a class="button secondary" href="#kho-bai/moi">${addedQuizRows.length} câu trắc nghiệm bổ sung</a>
      <a class="button secondary" href="#tu-khoa">Tra bảng từ khóa</a></div>
    <div class="filters" aria-label="Lọc ngân hàng bài">
      <label>Tìm bài<input type="search" data-filter="bank:search" value="${safe(bankFilters.search)}" placeholder="Ví dụ Bài 32, tỷ giá, cổ phiếu quỹ"></label>
      <label>Chủ đề<select data-filter="bank:group">${optionMarkup('','Tất cả chủ đề',bankFilters.group)}${bookGroups.map(group=>optionMarkup(group.id,group.title,bankFilters.group)).join('')}${optionMarkup('on','Trắc nghiệm theo chương',bankFilters.group)}${optionMarkup('vidu','Ví dụ và bài tổng hợp',bankFilters.group)}${optionMarkup('de','Đề tự luận TTTC',bankFilters.group)}${importedDrivePacks.length?optionMarkup('drive-de','Đề trắc nghiệm',bankFilters.group):''}</select></label>
      <label>Cách luyện<select data-filter="bank:kind">${optionMarkup('','Tất cả cách luyện',bankFilters.kind)}${optionMarkup('auto','Chấm từng bước',bankFilters.kind)}${optionMarkup('manual','Trắc nghiệm',bankFilters.kind)}</select></label>
    </div><p class="subtle catalog-hint">Gõ số bài như “Bài 75”, hoặc vài từ trong câu hỏi để tìm thẳng câu trắc nghiệm.</p><div id="catalog-results">${bankResults()}</div>`;
}

function pageImage(key,label,showCaption=true) {
  const caption = label ?? `${key.startsWith('b')?'Trang sách':'Trang'} ${key.split('-').at(-1)}`;
  const [width,height] = sourceSizes[key];
  return `<figure class="scan"><img loading="lazy" decoding="async" alt="${safe(caption)}" width="${width}" height="${height}" src="${sourcePages[key]}">${showCaption?`<figcaption>${safe(caption)}</figcaption>`:''}</figure>`;
}

function route() {
  const [view,id,target] = location.hash.slice(1).split('/');
  const opens = ['bai','tu-luyen','tai-lieu'].includes(view);
  if (view==='chu-de' && lessonsById[id]) return {view:'topic',id,topic:id};
  if (opens && exerciseById[id]) return {view:'exercise',id,topic:exerciseById[id].topic};
  if (opens && packById[id]) return {view:'quiz',id,target};
  if (view==='kho-bai' && id==='moi') return {view:'added-quiz'};
  if (view==='kho-bai') return {view:'bank',id};
  if (view==='ly-thuyet') return {view:'theory',id};
  if (view==='cong-thuc') return {view:'formulas',id};
  if (view==='tu-khoa') return {view:'keywords',id:courseTheory.some(ch=>String(ch.id)===id)?id:''};
  // Mục Tài liệu và các bộ chỉ có bản chép đã bỏ: đường dẫn cũ về ngân hàng bài.
  if (view==='mock' || view==='tai-lieu' || view==='tu-luyen') {
    history.replaceState(null, '', '#kho-bai');
    return {view:'bank'};
  }
  if (view==='review') return {view};
  return {view:'home'};
}

function render({navigate=false, focus} = {}) {
  activeRoute = route();
  const {view,id} = activeRoute;
  if (view==='exercise' && navigate) {
    showSolution = false;
    state.last = id;
    saveState();
  }
  if (view==='bank' && ['on','vidu','de','drive-de'].includes(id) && (navigate || !bankFilters.group)) {
    Object.assign(bankFilters,{search:'',group:id,kind:''});
  } else if (view==='bank' && navigate && ['on','vidu','de','drive-de'].includes(bankFilters.group)) {
    bankFilters.group = '';
  }
  if (view==='quiz' && navigate) openQuiz(packById[id],activeRoute.target);
  if (view==='formulas' && navigate && id) Object.assign(formulaFilter,{search:'',chapter:'',brief:false});
  if (view==='keywords' && navigate) Object.assign(keywordFilter,{search:'',chapter:id});
  renderChrome();
  if (view==='topic') main.innerHTML = topicPage(lessonsById[id]);
  else if (view==='exercise') main.innerHTML = exercisePage(exerciseById[id]);
  else if (view==='review') main.innerHTML = reviewPage();
  else if (view==='bank') main.innerHTML = bankPage();
  else if (view==='added-quiz') main.innerHTML = addedQuizPage();
  else if (view==='formulas') main.innerHTML = formulaPage();
  else if (view==='theory') main.innerHTML = theoryPage(courseTheory.find(chapter=>String(chapter.id)===id));
  else if (view==='keywords') main.innerHTML = keywordPage();
  else if (view==='quiz') main.innerHTML = quizPage(packById[id]);
  else { main.innerHTML = homePage(); windTape(); }
  if (navigate) {
    window.scrollTo({top:0,behavior:'instant'});
    main.focus({preventScroll:true});
    const target = view==='formulas' && id ? `f-${id}` : view==='quiz' && activeRoute.target ? `cau-${activeRoute.target}` : null;
    const section = target && document.getElementById(target);
    section?.focus({preventScroll:true});
    section?.scrollIntoView({block:'start',behavior:'instant'});
  }
  if (focus) main.querySelector(focus)?.focus({preventScroll:true});
}

function parseAnswer(value, unit, digits) {
  let normalized = String(value ?? '').trim().replace(/\s/g,'').replace(/%$/,'').replace(/^−/,'-');
  if (!/^[-+]?(?:\d+(?:[.,]\d+)*|[.,]\d+)$/.test(normalized)) return NaN;
  const comma = normalized.lastIndexOf(',');
  const dot = normalized.lastIndexOf('.');
  if (comma>=0 && dot>=0) {
    normalized = comma>dot ? normalized.replace(/\./g,'').replace(',','.') : normalized.replace(/,/g,'');
  } else if (comma>=0 || dot>=0) {
    const sep = comma>=0 ? ',' : '.';
    const parts = normalized.split(sep);
    const grouping = parts.slice(1).every(part=>part.length===3) && /^[-+]?[1-9]\d{0,2}$/.test(parts[0]);
    if (grouping && (parts.length>2 || ((sep==='.' || digits===0) && ['đ','CP','triệu đ','ngày'].includes(unit)))) normalized = parts.join('');
    else if (parts.length===2) normalized = parts.join('.');
  }
  return Number(normalized);
}

function grade(item, answers) {
  const status = item.fields.map((f,i)=>{
    const value = answers?.[i]?.trim();
    if (!value) return 'blank';
    if (f.options) return value===f.value ? 'correct' : 'wrong';
    const parsed = parseAnswer(value,f.unit,f.digits);
    if (!Number.isFinite(parsed)) return 'invalid';
    const roundingTolerance = 0.501 * 10 ** -f.digits;
    const tolerance = f.tolerance ?? ({'CP':0,'ngày':0,'đ':1.01,'%':0.035,'hệ số':0.006,'triệu đ':0.05}[f.unit] ?? roundingTolerance);
    return Math.abs(parsed-f.value)<=tolerance ? 'correct' : 'wrong';
  });
  const correct = status.filter(value=>value==='correct').length;
  return {status,correct,complete:correct===item.fields.length,signature:signature(answers)};
}

function signature(values = []) {
  return JSON.stringify(values.map(value=>String(value??'').trim()));
}

function readAnswers(form, item) {
  return [...form.querySelectorAll(`[data-id="${item.id}"]`)].map(input=>input.value.trim());
}

main.addEventListener('input', event=>{
  const target = event.target;
  if (target.matches('[data-filter]')) {
    const field = target.dataset.filter.split(':')[1];
    bankFilters[field] = target.value;
    document.querySelector('#catalog-results').innerHTML = bankResults();
    return;
  }
  if (target.matches('[data-formula-filter]')) {
    const field = target.dataset.formulaFilter;
    formulaFilter[field] = field==='brief' ? target.checked : target.value;
    const results = document.querySelector('#formula-results');
    if (field!=='brief') results.innerHTML = formulaResults();
    results.classList.toggle('brief',formulaFilter.brief);
    return;
  }
  if (target.matches('[data-keyword-filter]')) {
    keywordFilter[target.dataset.keywordFilter] = target.value;
    document.querySelector('#keyword-results').innerHTML = keywordResults();
    return;
  }
  if (target.matches('[data-calc]')) {
    const box = target.closest('.calc');
    box.querySelector('output').textContent = calcResult(formulaById[target.dataset.calc],[...box.querySelectorAll('input')].map(input=>input.value));
    return;
  }
  if (target.matches('[data-quiz-mode]')) {
    Object.assign(quizView,{mode:target.value,page:0});
    openQuiz(packById[activeRoute.id]);
    render({focus:'[data-quiz-mode]'});
    return;
  }
  if (target.matches('[data-quiz-instant]')) {
    state.instant = target.checked;
    saveState();
    return;
  }
  if (target.matches('[data-notebook-choice]')) {
    const {id} = activeRoute, number = target.dataset.notebookChoice, saved = state.notebooks[id] ?? {};
    const wasChecked = saved.checked?.[number];
    state.notebooks[id] = {...saved,selections:{...saved.selections,[number]:target.value}};
    if (state.instant) checkQuiz(packById[id],[number]);
    else saveState();
    if (state.instant || wasChecked || target.closest('.quiz-question')?.querySelector('[data-check-question]')) refreshQuestion(packById[id],number);
    else document.querySelector('#quiz-score').innerHTML = quizScore(packById[id]);
    document.querySelector('#quiz-feedback').textContent = '';
    if (state.instant) renderChrome();
    return;
  }
  if (target.id==='notebook-text') {
    const {id} = activeRoute;
    state.notebooks[id] = {...state.notebooks[id],text:target.value};
    main.querySelector('#notebook-feedback').textContent = canStore?'Đã lưu nháp':'Nháp lưu tạm trong phiên này';
    saveState();
    return;
  }
  if (target.id==='old-draft') {
    const id = activeRoute.id;
    state.notebooks[id] = {...state.notebooks[id],text:target.value};
    saveState();
    return;
  }
  if (!target.matches('[data-answer]')) return;
  const form = target.closest('form');
  const {id} = target.dataset;
  const item = exerciseById[id];
  state.drafts[id] = readAnswers(form,item);
  const feedback = document.querySelector('#feedback');
  if (feedback.textContent) feedback.textContent = 'Bấm Kiểm tra bài để cập nhật điểm.';
  target.removeAttribute('aria-invalid');
  const definition = item.fields[Number(target.dataset.answer)];
  if (definition.unit) target.setAttribute('aria-describedby',`${target.id}-unit`);
  else target.removeAttribute('aria-describedby');
  target.closest('.answer-row').querySelector('.field-message')?.remove();
  saveState();
});

main.addEventListener('submit',event=>{
  event.preventDefault();
  const form = event.target;
  if (form.id==='answer-form') {
    const item = exerciseById[activeRoute.id];
    const answers = readAnswers(form,item);
    if (!answers.some(Boolean)) {
      const feedback = document.querySelector('#feedback');
      feedback.classList.add('error');
      feedback.textContent = 'Nhập ít nhất một đáp án để kiểm tra.';
      form.querySelector('[data-answer]')?.focus();
      return;
    }
    state.drafts[item.id] = answers;
    state.attempts[item.id] = grade(item,answers);
    saveState();
    render({focus:'#answer-form button[type=submit]'});
  }
});

main.addEventListener('click',event=>{
  const jump = event.target.closest('[data-jump]');
  if (jump) {
    const section = document.getElementById(jump.dataset.jump);
    section?.focus({preventScroll:true});
    section?.scrollIntoView({block:'start'});
    return;
  }
  const quizButton = event.target.closest('[data-quiz-page]');
  if (quizButton) {
    quizView.page = Number(quizButton.dataset.quizPage);
    render();
    const first = main.querySelector('.quiz-question');
    first?.focus({preventScroll:true});
    first?.scrollIntoView({block:'start',behavior:'instant'});
    return;
  }
  const singleCheck = event.target.closest('[data-check-question]');
  if (singleCheck) {
    const pack = packById[activeRoute.id], number = singleCheck.dataset.checkQuestion;
    checkQuiz(pack,[number]);
    refreshQuestion(pack,number);
    document.getElementById(`cau-${number}`).querySelector('.verdict')?.focus({preventScroll:true});
    return;
  }
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (action==='solution') {
    showSolution = !showSolution;
    render({focus:'[data-action="solution"]'});
    if (showSolution) main.querySelector('.solution')?.scrollIntoView({block:'nearest'});
  } else if (action==='source') {
    const item = exerciseById[activeRoute.id];
    openPages(`Đề gốc · Bài ${item.id}`,originalPages(item));
  } else if (action==='quiz-check') {
    const pack = packById[activeRoute.id], {waiting} = packGrade(pack);
    checkQuiz(pack);
    const scroll = window.scrollY;
    render();
    window.scrollTo({top:scroll,behavior:'instant'});
    const {correct,graded} = packGrade(pack);
    document.querySelector('#quiz-feedback').textContent = graded||waiting ? `Đúng ${correct}/${graded} câu đã chấm.${correct<graded?' Chọn “Câu làm sai” để luyện lại.':''}` : 'Chọn đáp án cho ít nhất một câu rồi kiểm tra.';
  } else if (action==='quiz-reset') {
    const {id} = activeRoute;
    if (!confirm('Xóa mọi lựa chọn và điểm của bộ này? Nháp vẫn được giữ.')) return;
    state.notebooks[id] = {...state.notebooks[id],selections:{},checked:{}};
    saveState();
    Object.assign(quizView,{mode:'all',page:0});
    openQuiz(packById[id]);
    render({focus:'[data-quiz-mode]'});
  } else if (action==='notebook-review') {
    const {id} = activeRoute, saved = state.notebooks[id]??{};
    state.notebooks[id] = {...saved,status:saved.status==='review'?null:'review'};
    saveState();
    event.target.textContent = saved.status==='review'?'Đánh dấu cần xem lại':'Bỏ đánh dấu xem lại';
  }
});

function openPages(title, pages, note = '') {
  const body = dialog.querySelector('#source-body');
  dialog.querySelector('#source-title').textContent = title;
  body.classList.remove('is-zoomed');
  body.innerHTML = (note?`<p class="subtle scan-note">${safe(note)}</p>`:'') + pages.map(key=>pageImage(key,pages.length===1?title:undefined)).join('');
  dialog.querySelector('#source-zoom').setAttribute('aria-pressed','false');
  dialog.showModal();
  dialog.scrollTop = 0;
}

dialog.querySelector('#source-zoom').addEventListener('click', event=>{
  const body = dialog.querySelector('#source-body');
  const zoomed = body.classList.toggle('is-zoomed');
  event.currentTarget.setAttribute('aria-pressed',String(zoomed));
  if (!zoomed) body.scrollLeft = 0;
});

dialog.addEventListener('click',event=>{ if (event.target===dialog) dialog.close(); });
document.querySelector('.skip').addEventListener('click',event=>{
  event.preventDefault();
  main.focus();
});
window.addEventListener('hashchange',()=>{
  if (location.hash==='#main') return;
  render({navigate:true});
});
render({navigate:true});
