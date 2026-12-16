// Trang chủ: việc nên làm tiếp, cuộn băng tiến độ, bảng 16 bài cô dặn.
let tapeShown = 0; // phần băng đã quấn ở lần vẽ trước, để cuộn băng chạy tiếp từ đó

// Băng có độ dày không đổi nên diện tích, không phải bán kính, tỉ lệ với tiến độ.
const reelRadius = part => Math.sqrt(19**2+part*(43**2-19**2));
function reel(x, part, side) {
  const goal = countDone(assignedIds)/assignedIds.length; // lõi ít băng quay nhanh hơn, như băng thật
  const teeth = [0,60,120,180,240,300].map(a=>`<path d="M0-14v6" transform="rotate(${a})"/>`).join('');
  return `<g transform="translate(${x} 112)"><circle class="tape-pack" data-reel="${side}" style="r:${reelRadius(part)}px"/><circle class="tape-hub" r="17"/><g class="tape-spin" style="animation-duration:${(reelRadius(side==='left'?1-goal:goal)/5).toFixed(1)}s"><g class="tape-teeth" data-teeth>${teeth}</g></g></g>`;
}
function cassette(done, total) {
  return `<label class="tape-deck"><input class="sr-only" type="checkbox" aria-label="Dừng cuộn băng"><svg class="cassette" viewBox="0 0 400 252" role="img" aria-label="Đã đạt ${done} trên ${total} bài cô dặn">
    <rect class="tape-shell" width="400" height="252" rx="16"/><rect class="tape-edge" x="7" y="7" width="386" height="238" rx="11"/>
    <rect class="tape-label" x="24" y="20" width="352" height="172" rx="8"/>
    <text class="tape-title" x="42" y="51">Đã đạt</text><text class="tape-count" x="358" y="52" text-anchor="end">${done}/${total}</text>
    <path class="tape-rule" d="M42 62h316"/><path class="tape-stripe" d="M24 170h352M24 178h352"/>
    <clipPath id="tape-window"><rect x="62" y="66" width="276" height="92" rx="46"/></clipPath>
    <rect class="tape-window" x="62" y="66" width="276" height="92" rx="46"/>
    <g clip-path="url(#tape-window)">${reel(118,1-tapeShown,'left')}${reel(282,tapeShown,'right')}</g>
    <path class="tape-foot" d="M86 252l12-42h204l12 42z"/><g class="tape-screws"><circle cx="22" cy="231" r="5"/><circle cx="378" cy="231" r="5"/><circle cx="128" cy="232" r="6"/><circle cx="272" cy="232" r="6"/></g>
  </svg></label>`;
}
function windTape() {
  const part = countDone(assignedIds)/assignedIds.length, turn = (part-tapeShown)*1440;
  if (part===tapeShown) return;
  tapeShown = part;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    main.querySelectorAll('[data-reel]').forEach(circle=>{ circle.style.r = `${reelRadius(circle.dataset.reel==='left'?1-part:part)}px`; });
    main.querySelectorAll('[data-teeth]').forEach(teeth=>{ teeth.style.transform = `rotate(${turn}deg)`; });
  }));
}

// Một việc nên làm tiếp, tính từ bài đã làm.
function nextTask() {
  const last = exerciseById[state.last], result = last && statusOf(last.id);
  if (last && result && !result.complete) {
    const wrong = last.fields.filter((_,i)=>result.status?.[i] && result.status[i]!=='correct');
    return {href:hrefFor(last.id),title:last.title,id:last.id,action:'Sửa bài này',
      note:`Đúng ${result.correct}/${last.fields.length} bước.${wrong.length?` Xem lại: ${wrong[0].label}${wrong.length>1?` và ${wrong.length-1} bước khác`:''}.`:''}`};
  }
  if (last && !result && state.drafts[last.id]?.some(Boolean)) return {href:hrefFor(last.id),title:last.title,id:last.id,action:'Làm tiếp',note:'Bạn đang làm dở, các ô đã nhập vẫn còn.'};
  const id = assignedIds.find(item=>!statusOf(item)?.complete);
  if (id) {
    const started = statusOf(id);
    return {href:hrefFor(id),title:exerciseById[id].title,id,action:started?'Sửa bài này':'Làm bài này',
      note:started?`Đúng ${started.correct}/${exerciseById[id].fields.length} bước ở lần trước.`:`${exerciseById[id].source}. Bài có ${exerciseById[id].fields.length} bước, chấm từng bước.`};
  }
  const missed = quizPacks.find(pack=>packGrade(pack).wrong.length);
  if (missed) return {href:`#tu-luyen/${missed.id}/sai`,title:`Luyện lại câu sai · ${missed.title}`,action:'Luyện lại',note:`${packGrade(missed).wrong.length} câu còn sai. Bạn đã đạt đủ ${assignedIds.length} bài cô dặn.`};
  const pack = quizPacks.find(item=>item.group==='on' && packGrade(item).graded<packGrade(item).total);
  return pack ? {href:`#tu-luyen/${pack.id}`,title:pack.title,action:'Làm trắc nghiệm',note:`Bạn đã đạt đủ ${assignedIds.length} bài cô dặn. Chuyển sang trắc nghiệm theo chương.`}
    : {href:'#kho-bai/de',title:'Làm đề tự luận TTTC',action:'Chọn đề',note:'Bạn đã đạt đủ bài cô dặn và trắc nghiệm các chương.'};
}

const stateMark = (done, started) => `<svg class="state-mark ${done?'done':started?'started':''}" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.5"/>${done?'<path d="M5.8 10.4l2.9 2.9 5.6-6.2"/>':started?'<path d="M10 1.5a8.5 8.5 0 0 1 0 17z"/>':''}</svg>`;
// Gộp số bài liền nhau theo chủ đề: "trái phiếu bài 44–47".
const ranges = ids => ids.map(Number).reduce((list,n)=>{ const last = list.at(-1); if (last?.[1]===n-1) last[1] = n; else list.push([n,n]); return list; },[])
  .map(([a,b])=>a===b?a:`${a}–${b}`).join(', ');
const assignedGroups = topics.map(topic=>[topic,assignedIds.filter(id=>exerciseById[id].topic===topic.id)]).filter(([,ids])=>ids.length)
  .map(([topic,ids])=>`<span>${safe(topic.title)} <b>${ranges(ids)}</b></span>`).join('');
// "Bài 44 · Hai người mua" → số bài và tên, để số đứng riêng.
const splitTitle = title => title.match(/^Bài (\d+) · (.+)$/)?.slice(1) ?? ['',title];
function track(id, next) {
  const item = exerciseById[id], result = statusOf(id), draft = state.drafts[id]?.some(Boolean), [number,name] = splitTitle(item.title);
  const label = result ? result.complete?'Đã đạt':`Đúng ${result.correct}/${item.fields.length} bước` : draft?'Đang làm':`${item.fields.length} bước`;
  return `<li><a class="track ${result?.complete?'done':''}" href="${hrefFor(id)}" ${next?'aria-current="step"':''}><b>Bài ${number}</b>${stateMark(result?.complete,result||draft)}<span>${safe(name)}</span><small class="${result&&!result.complete?'wrong':''}">${safe(item.source)} · ${label}</small></a></li>`;
}

function homePage() {
  const next = nextTask(), [number,name] = splitTitle(next.title);
  return `<section class="now" aria-labelledby="now-title"><div class="now-copy"><h1 id="now-title">${safe(name)}</h1><p>${safe(next.note)}</p>
      <div class="actions"><a class="button" href="${next.href}">${number?next.action.replace('bài này',`bài ${number}`).replace(/^Làm tiếp$/,`Làm tiếp bài ${number}`):next.action}</a><a class="text-link" href="#kho-bai">Chọn bài khác</a></div></div>
      ${cassette(countDone(assignedIds),assignedIds.length)}</section>
    <div class="tracks-head"><h2 id="tracks-title">${assignedIds.length} bài cô dặn</h2><p>Trong sách bài tập: ${assignedGroups}</p></div>
    <ol class="tracks" aria-labelledby="tracks-title">${assignedIds.map(id=>track(id,id===next.id)).join('')}</ol>
    <div class="section-head"><h2>Luyện theo nhóm bài</h2><small>${routeLink('Toàn bộ ngân hàng bài','#kho-bai')}</small></div>
    <div class="topic-grid">${topics.map(topic=>{
      const ids = topicExercises(topic.id).map(item=>item.id);
      return `<a class="topic-card" href="${topicHref(topic.id)}"><h3>${safe(topic.title)}</h3><strong>${countDone(ids)}/${ids.length}</strong><p>${safe(topic.subtitle)}</p></a>`;
    }).join('')}</div>
    <div class="section-head"><h2>Học theo chương</h2><small>${routeLink(`${formulas.length} công thức`,'#cong-thuc')}</small></div>
    <div class="table-wrap chapters"><table><thead><tr><th scope="col">Chương</th><th scope="col">Trắc nghiệm đúng</th><th scope="col"><span class="sr-only">Mở</span></th></tr></thead><tbody>${courseTheory.map(chapter=>{
      const pack = packById[`on-${chapter.id}`], grade = pack && packGrade(pack);
      return `<tr><th scope="row"><a href="#ly-thuyet/${chapter.id}">${chapter.id}. ${safe(chapter.title)}</a></th><td>${grade?`<span>${grade.correct}/${grade.total}</span><progress value="${grade.correct}" max="${grade.total}" aria-label="Câu đúng chương ${chapter.id}"></progress>`:''}</td><td>${pack?`<a class="text-link" href="#tu-luyen/${pack.id}">${grade.answered?'Làm tiếp':'Làm trắc nghiệm'}</a>`:''}</td></tr>`;
    }).join('')}</tbody></table></div>`;
}
