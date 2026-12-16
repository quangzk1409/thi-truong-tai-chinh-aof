async (page) => {
  const pending = /* INPUTS */ [];

  function redact(lines) {
    let hiddenValues = 0;
    let questionStart = lines.findIndex(line=>/^(?:Câu hỏi|Câu\s*1\s*[.:]|Phần\s*[IVX1]+[.:])\s*$/i.test(line));
    const hasFormAccount = lines.slice(0,24).some(line=>/^(?:Email|Họ và Tên|Tổng điểm|STT)\s*\*?/i.test(line));
    if (hasFormAccount && questionStart >= 0 && questionStart < 30) lines = lines.slice(questionStart);
    return lines.flatMap(line=>{
      if (/^Downloaded by|^lOMoARcPSD|^Tổng điểm|^Email\s*\*?/i.test(line)) return [];
      if (/^(?:Họ và tên|Mã sinh viên|Lớp tín chỉ|STT)(?:\s|\*|:|$)/i.test(line)) {
        hiddenValues = 2;
        return [];
      }
      if (hiddenValues>0) {
        hiddenValues--;
        return [];
      }
      if (/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(line)) return [];
      return [line.replace(/\u0000/g,'').trim()];
    }).filter(Boolean);
  }

  async function readOne(tab,item) {
    const byPage = new Map();
    if (!/^https:\/\/drive\.google\.com\/file\/d\/[A-Za-z0-9_-]+\/view$/.test(item.url)) throw new Error('Unexpected Drive URL');
    await tab.goto(item.url,{waitUntil:'domcontentloaded',timeout:16000});
    const headings = tab.locator('[role="document"] h2');
    await headings.first().waitFor({state:'attached',timeout:7000});

    async function readLoaded() {
      for (const data of await headings.evaluateAll(nodes=>nodes.flatMap(heading=>{
        const match = heading.textContent.match(/(?:Trang|Page)\s+(\d+)\s*\/\s*(\d+)/i);
        if (!match) return [];
        return [{index:Number(match[1]),total:Number(match[2]),lines:[...heading.parentElement.querySelectorAll('p')]
          .map(line=>line.textContent.replace(/\s+/g,' ').trim()).filter(Boolean)}];
      }))) {
        const clean = redact(data.lines);
        if (!byPage.has(data.index) || clean.join(' ').length>byPage.get(data.index).lines.join(' ').length)
          byPage.set(data.index,{...data,lines:clean});
      }
    }

    await readLoaded();
    const total = byPage.values().next().value?.total ?? 0;
    if (!total) throw new Error('Preview did not expose document text');
    const characters = () => [...byPage.values()].reduce((n,p)=>n+p.lines.join(' ').length,0);
    const show = async i=>{
      await tab.locator('[role="document"]').first().evaluate((doc,{i,total})=>{
        let viewer = doc.parentElement;
        while (viewer && (!/auto|scroll/.test(getComputedStyle(viewer).overflowY) || viewer.scrollHeight<=viewer.clientHeight)) viewer=viewer.parentElement;
        if (viewer) viewer.scrollTo({top:doc.clientHeight*(i-.5)/total-viewer.clientHeight/2,behavior:'instant'});
      },{i,total});
      await headings.filter({hasText:new RegExp(`(?:Trang|Page) ${i} / ${total}$`,'i')})
        .waitFor({state:'attached',timeout:1600}).catch(()=>{});
      await readLoaded();
    };
    if (total>8) {
      for (const sample of [Math.ceil(total/2),total]) await show(sample);
      if (characters()<160) return {total,pages:[...byPage.values()],status:'no-text-in-sample'};
    }
    for (let i=1;i<=total;i++) {
      if (!byPage.has(i)) await show(i);
    }
    for (const i of [1,total]) if (!byPage.has(i)) await show(i);
    return {total,pages:[...byPage.values()].sort((a,b)=>a.index-b.index),status:'read'};
  }

  async function worker() {
    const tab = await page.context().newPage();
    const results = [];
    try {
      while (pending.length) {
        const item = pending.shift();
        let parsed;
        try {
          parsed = await readOne(tab,item);
        } catch (error) {
          parsed = {status:'review',message:String(error.message).split('\n')[0]};
        }
        results.push({...item,...parsed});
      }
      return results;
    } finally {
      await tab.close();
    }
  }
  return (await Promise.all([worker(),worker(),worker()])).flat();
}
