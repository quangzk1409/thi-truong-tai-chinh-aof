const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require(process.env.TTTC_PLAYWRIGHT);

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.TTTC_BROWSER,
    headless: true,
    args: ['--no-sandbox','--disable-gpu'],
  });
  const page = await browser.newPage({viewport:{width:1440,height:920}, locale:'vi-VN', offline:true});
  page.setDefaultTimeout(15000);
  const failures = [];
  const network = [];
  page.on('pageerror',error=>failures.push(error.message));
  page.on('request',request=>{ if (/^https?:/.test(request.url())) network.push(request.url()); });
  const url = pathToFileURL(path.resolve('outputs/LMS-Thi-truong-tai-chinh.html')).href;
  await page.goto(url);
  await page.locator('.now h1').waitFor();
  assert.equal(await page.locator('.topic-card').count(),6);
  await page.screenshot({path:'work/lms/home-desktop.png', fullPage:true});
  const info = await page.evaluate(()=>({
    assigned:assignedIds.length, lessons:topics.length, all:exercises.length, originals:exercises.filter(e=>e.original).length,
    book:bookCatalog.length, automatic:bookCatalog.filter(item=>item.automatic).length, packs:practicePacks.length,
    decoded:bookCatalog.filter(item=>bookText[item.id]?.length>30).length,
    choices:importedDrivePacks.reduce((n,p)=>n+p.choices.length,0), unique:uniquePacks.reduce((n,p)=>n+p.choices.length,0),
    badChoices:[...importedDrivePacks,...uniquePacks].flatMap(p=>p.choices.filter(q=>!q.why||q.options.length!==4||(q.ok&&!'ABCD'.includes(q.answer))).map(q=>p.id+'/'+q.number)),
    essays:exercises.flatMap(e=>e.essays??[]).filter(id=>!essaysById[id]?.points.length),
    badLinks:[...document.createRange().createContextualFragment([...courseTheory.map(c=>theoryPage(c)),formulaPage(),bankPage(),homePage(),reviewPage()].join('')).querySelectorAll('a[href^="#"]')]
      .map(a=>a.getAttribute('href')).filter(h=>{const [v,id]=h.slice(1).split('/');return ['bai','tu-luyen'].includes(v)?!(exerciseById[id]||packById[id]):v==='cong-thuc'?id&&!formulaById[id]:v==='tai-lieu'}),
    rawMarks:[...courseTheory.map(c=>theoryPage(c)),formulaPage()].filter(html=>/\*\*|\[\[|\]\]|\{\{|\[bs\]|_\{|\^\{|NaN|undefined/.test(html)).length,
    chapterExamples:courseTheory.map(chapter=>workedLessons[chapter.id].length),
    invalidDisplay:exercises.filter(item=>!grade(item,item.fields.map(f=>f.options?f.value:vi(f.value,f.digits))).complete).map(item=>item.id),
    chapters:courseTheory.length, badTheoryLinks:courseTheory.flatMap(item=>item.links).filter(([,href])=>href.startsWith('#bai/')&&!exerciseById[href.split('/')[1]]),
    badBookSources:bookCatalog.filter(item=>[...item.pages,...item.answers].some(key=>!sourcePages[key])).map(item=>item.id),
    badPackSources:practicePacks.filter(item=>item.pages.some(key=>!sourcePages[key])).map(item=>item.id),
    withoutImages:exercises.filter(e=>e.original&&e.pages.some(p=>!sourcePages[p])).map(e=>e.id),
    has100:exercises.some(e=>e.id==='100'), badNumbers:exercises.flatMap(e=>e.fields).some(f=>!f.options&&!Number.isFinite(f.value)),
    stats:{b19:exerciseById['19'].fields.slice(0,2).map(f=>f.value),b20:exerciseById['20'].fields.slice(0,2).map(f=>f.value),krx:exerciseById.krx6.fields.map(f=>f.value),b101:exerciseById['101'].fields.map(f=>f.value)},
  }));
  assert.deepEqual(info.withoutImages,[]);
  assert.equal(info.assigned,16);
  assert.equal(info.originals,100);
  assert.equal(info.book,100);
  assert.equal(info.automatic,100);
  assert.equal(info.chapters,7);
  assert.deepEqual(info.invalidDisplay,[]);
  assert.deepEqual(info.badTheoryLinks,[]);
  assert.ok(info.packs>16);
  assert.equal(info.decoded,100);
  assert.equal(info.choices,1958);
  assert.equal(info.unique,769);
  for (const key of ['badChoices','essays','badLinks']) assert.deepEqual(info[key],[],key);
  assert.equal(info.rawMarks,0);
  assert.ok(info.chapterExamples.every(count=>count>=3));
  assert.deepEqual(info.badBookSources,[]);
  assert.deepEqual(info.badPackSources,[]);
  assert.equal(info.has100,false);
  assert.equal(info.badNumbers,false);
  assert.deepEqual(info.stats.b19,[19100,27500]);
  assert.deepEqual(info.stats.b20,[25100,55000]);
  assert.deepEqual(info.stats.krx,[41700,500,200,100,200,200,300]);

  await page.locator('.topic-card[href="#chu-de/sosach"]').click();
  await page.getByRole('heading',{name:'Ví dụ từng bước'}).waitFor();
  await page.getByRole('link',{name:/Bài 13/}).click();
  await page.getByRole('heading',{name:/Bài 13/}).waitFor();
  assert.equal(await page.locator('.worksheet img').count(),0);
  assert.match(await page.locator('.worksheet .question-text').innerText(),/100.000/);
  await page.getByRole('button',{name:'Đối chiếu bản in'}).click();
  await page.getByRole('dialog').waitFor();
  assert.equal(await page.locator('#source-body img').count(),2);
  await page.waitForFunction(()=>[...document.querySelectorAll('#source-body img')].every(img=>img.complete&&img.naturalWidth>0));
  const zoom = page.getByRole('button',{name:'Phóng 2×',exact:true});
  await zoom.click();
  assert.equal(await zoom.getAttribute('aria-pressed'),'true');
  assert.ok(await page.locator('#source-body').evaluate(body=>body.scrollWidth>body.clientWidth));
  await zoom.click();
  await page.getByRole('button',{name:'Đóng',exact:true}).click();
  await page.getByLabel('Giá trị tài sản ròng').fill('1.400');
  await page.getByLabel('Tổng phần thuộc cổ phiếu ưu đãi').fill('126');
  await page.getByLabel('Số cổ phiếu thường đang lưu hành').fill('100.000');
  await page.getByLabel('Giá trị sổ sách một cổ phiếu thường').fill('15.925');
  await page.getByRole('button',{name:'Kiểm tra bài'}).click();
  assert.match(await page.locator('#feedback').innerText(),/3\/4/);
  await page.getByRole('link',{name:'Sổ câu sai',exact:true}).click();
  await page.getByRole('link',{name:/Bài 13/}).click();
  assert.equal(await page.getByLabel('Số cổ phiếu thường đang lưu hành').inputValue(),'100.000');
  await page.getByLabel('Số cổ phiếu thường đang lưu hành').fill('80.000');
  await page.getByRole('button',{name:'Kiểm tra bài'}).click();
  assert.match(await page.locator('#feedback').innerText(),/4\/4 bước đúng/);
  await page.getByRole('button',{name:'Xem lời giải'}).click();
  await page.getByRole('heading',{name:'Lời giải từng bước'}).waitFor();
  await page.reload();
  await page.getByRole('heading',{name:/Bài 13/}).waitFor();
  assert.equal(await page.getByLabel('Số cổ phiếu thường đang lưu hành').inputValue(),'80.000');
  assert.equal(await page.getByText('Đề tổng hợp',{exact:true}).count(),0);
  await page.goto(`${url}#mock`);
  await page.getByRole('heading',{name:'Ngân hàng bài tập'}).waitFor();
  assert.equal(new URL(page.url()).hash,'#kho-bai');
  await page.locator('[data-nav="theory"]').click();
  await page.getByRole('heading',{name:'Lý thuyết theo chương'}).waitFor();
  assert.equal(await page.locator('.exercise-list .exercise-row').count(),7);
  for (let chapter=1;chapter<=7;chapter++) {
    await page.goto(`${url}#ly-thuyet/${chapter}`);
    await page.getByRole('heading',{name:new RegExp(`Chương ${chapter} ·`)}).waitFor();
    await page.getByRole('heading',{name:'Ví dụ giải từng bước'}).waitFor();
    assert.ok(await page.locator('.theory-section').count()>=4);
    assert.equal(await page.locator('#chapter-examples article').count(),info.chapterExamples[chapter-1]);
    assert.equal(await page.locator('main img').count(),0);
  }
  await page.getByRole('button',{name:'Ví dụ giải từng bước',exact:true}).click();
  assert.equal(await page.evaluate(()=>document.activeElement.id),'chapter-examples');
  await page.goto(`${url}#bai/10`);
  await page.getByRole('cell',{name:'1,0445/55',exact:true}).waitFor();
  await page.goto(`${url}#tu-luyen/vd1`);
  assert.match(await page.locator('.worksheet .question-text').innerText(),/57.000/);

  for (const id of ['1','8','14','24','39','48','64','66','70','74','75','78','79','81','82','86','87','88','89','101']) {
    await page.goto(`${url}#bai/${id}`);
    await page.getByRole('heading',{name:new RegExp(`Bài ${id} ·`)}).waitFor();
    await page.evaluate(id=>{
      exerciseById[id].fields.forEach((f,i)=>{
        const input = document.querySelector(`[data-answer="${i}"]`);
        input.value = f.options ? f.value : vi(f.value,f.digits);
        input.dispatchEvent(new Event('input',{bubbles:true}));
      });
    },id);
    await page.getByRole('button',{name:'Kiểm tra bài'}).click();
    assert.match(await page.locator('#feedback').innerText(),/Đã đạt/,`Bài ${id}`);
  }
  await page.locator('[data-nav="bank"]').click();
  await page.getByRole('heading',{name:'Ngân hàng bài tập'}).waitFor();
  assert.equal(await page.locator('.catalog-list .exercise-row').count(),info.book+info.packs);
  await page.getByLabel('Tìm bài').fill('bai 75');
  assert.equal(await page.locator('.catalog-list .exercise-row').count(),1);
  await page.getByRole('link',{name:/Bài 75/}).click();
  await page.getByRole('heading',{name:/Bài 75/}).waitFor();
  assert.equal(await page.locator('.worksheet img').count(),0);
  assert.match(await page.locator('.worksheet .question-text').innerText(),/635.500/);
  await page.getByLabel('Giá khớp',{exact:true}).fill('1');
  await page.getByRole('button',{name:'Kiểm tra bài'}).click();
  assert.match(await page.locator('.field-message.wrong').innerText(),/lũy kế/);
  await page.getByRole('button',{name:'Xem lời giải'}).click();
  await page.getByRole('heading',{name:'Lời giải từng bước'}).waitFor();
  await page.evaluate(()=>{
    const state=JSON.parse(localStorage.getItem('tttc-so-on-tap-1'));
    state.notebooks['75']={text:'Nháp cũ còn đây',status:'review'};
    localStorage.setItem('tttc-so-on-tap-1',JSON.stringify(state));
  });
  await page.reload();
  await page.goto(`${url}#tu-luyen/75`);
  await page.getByText('Nháp đã lưu ở bản trước',{exact:true}).click();
  assert.equal(await page.getByLabel('Nháp đã lưu',{exact:true}).inputValue(),'Nháp cũ còn đây');
  // Đề tự luận: đường dẫn cũ, lời giải theo phần, dàn ý lý thuyết, nháp.
  await page.goto(`${url}#tu-luyen/de04`);
  await page.getByRole('heading',{name:/TTTC\/04/}).waitFor();
  await page.getByText('Bài làm phần tự luận',{exact:true}).click();
  await page.getByLabel('Trình bày lời giải').fill('Bắt đầu từ bảng lệnh và tính dòng tiền.');
  await page.getByRole('button',{name:'Đối chiếu bản in'}).click();
  await page.getByRole('dialog').waitFor();
  await page.waitForFunction(()=>[...document.querySelectorAll('#source-body img')].every(img=>img.complete&&img.naturalWidth>0));
  await page.getByRole('button',{name:'Đóng',exact:true}).click();
  await page.getByRole('button',{name:'Xem lời giải'}).click();
  assert.ok(await page.locator('.solution .steps').count()>=2);
  assert.equal(await page.locator('.essays .essay').count(),2);
  await page.reload();
  assert.equal(await page.getByLabel('Trình bày lời giải').inputValue(),'Bắt đầu từ bảng lệnh và tính dòng tiền.');
  // Mục Tài liệu đã bỏ, đường dẫn cũ về ngân hàng bài.
  assert.equal(await page.getByRole('link',{name:'Tài liệu',exact:true}).count(),0);
  for (const old of ['tai-lieu','tai-lieu/vo-ghi','tu-luyen/drive-1eoDmvKFcw-jRvv0jsyRucoL6I4pmD8uG']) {
    await page.goto(`${url}#${old}`);
    await page.getByRole('heading',{name:'Ngân hàng bài tập'}).waitFor();
    assert.equal(new URL(page.url()).hash,'#kho-bai');
  }
  // Công thức: tìm, thay số, mở thẳng theo đường dẫn.
  await page.locator('[data-nav="formulas"]').click();
  await page.getByRole('heading',{name:'Sổ công thức'}).waitFor();
  assert.equal(await page.locator('.formula').count(),60);
  await page.getByLabel('Tìm công thức').fill('tăng đều');
  const gordon = page.locator('#f-gordon');
  await gordon.locator('.calc summary').click();
  await gordon.getByLabel(/Cổ tức vừa trả/).fill('3.000');
  await gordon.getByLabel(/Tốc độ tăng/).fill('8');
  await gordon.getByLabel(/Mức sinh lời/).fill('11');
  assert.match(await gordon.locator('output').innerText(),/108\.000 đ/);
  await page.goto(`${url}#cong-thuc/capm`);
  assert.equal(await page.evaluate(()=>document.activeElement.id),'f-capm');
  // Trắc nghiệm: chọn, chấm, giải thích, câu sai, giữ lựa chọn cũ.
  const quizId = 'drive-1uGPaBo7kZa2I8M4kcayCR1sVIJctQf3E';
  await page.evaluate(id=>{
    const saved=JSON.parse(localStorage.getItem('tttc-so-on-tap-1')), [a]=packById[id].choices;
    saved.notebooks[id]={selections:{[a.number]:a.answer},text:'Nháp trắc nghiệm cũ'};
    localStorage.setItem('tttc-so-on-tap-1',JSON.stringify(saved));
  },quizId);
  await page.goto(`${url}#home`); await page.reload();
  await page.goto(`${url}#tai-lieu/${quizId}`);
  const key = await page.evaluate(id=>packById[id].choices.map(q=>[q.number,q.answer]),quizId);
  const pick = (index,letter)=>page.locator(`[data-question="${key[index][0]}"] input[value="${letter}"]`);
  assert.ok(await pick(0,key[0][1]).isChecked());
  assert.equal(await page.getByLabel('Nháp',{exact:true}).inputValue(),'Nháp trắc nghiệm cũ');
  assert.equal(await page.locator('.verdict').count(),0);
  const wrongLetter = key[1][1]==='A'?'B':'A';
  await pick(1,wrongLetter).check();
  await page.getByRole('button',{name:'Kiểm tra trắc nghiệm'}).first().click();
  assert.match(await page.locator('#quiz-feedback').innerText(),/Đúng 1\/2/);
  assert.equal(await page.locator('.is-right').count(),1);
  assert.match(await page.locator('.is-wrong .verdict').innerText(),new RegExp(`Đáp án ${key[1][1]}`));
  await page.screenshot({path:'work/lms/quiz-desktop.png'});
  await page.reload();
  assert.equal(await page.locator('.verdict').count(),2);
  await page.getByRole('link',{name:'Sổ câu sai',exact:true}).click();
  await page.getByRole('link',{name:/đề leak 1/}).click();
  await page.locator('.quiz-bar').waitFor();
  assert.equal(await page.locator('.quiz-question').count(),1);
  await pick(1,key[1][1]).check();
  assert.equal(await page.locator('.verdict').count(),0);
  await page.getByLabel('Chấm ngay khi chọn').check();
  await pick(1,wrongLetter).check(); await pick(1,key[1][1]).check();
  assert.equal(await page.locator('.is-right').count(),1);
  await page.getByRole('link',{name:'Sổ câu sai',exact:true}).click();
  await page.getByRole('heading',{name:'Sổ câu sai'}).waitFor();
  assert.equal(await page.getByRole('link',{name:/đề leak 1/}).count(),0);
  await page.goto(`${url}#tu-luyen/on-5`);
  assert.equal(await page.locator('.quiz-question').count(),20);
  // Trả lời đúng hết mọi bộ phải được điểm tối đa.
  assert.deepEqual(await page.evaluate(()=>quizPacks.filter(p=>{
    const keep=state.notebooks[p.id];
    const all=Object.fromEntries(p.choices.filter(q=>q.answer).map(q=>[q.number,q.answer]));
    state.notebooks[p.id]={selections:all,checked:all}; const g=packGrade(p); state.notebooks[p.id]=keep; if(!keep) delete state.notebooks[p.id];
    return g.correct!==g.total||g.wrong.length;
  }).map(p=>p.id)),[]);
  await page.locator('[data-nav="bank"]').click();
  await page.getByLabel('Tìm bài').fill('');
  await page.getByLabel('Chủ đề').selectOption('de');
  assert.equal(await page.locator('.catalog-list .exercise-row').count(),5);
  await page.getByLabel('Chủ đề').selectOption('drive-de');
  assert.ok(await page.locator('.catalog-list .exercise-row').count()>=1);
  await page.getByRole('link',{name:/Đề kiểm tra TTTC 01/}).click();
  await page.getByRole('heading',{name:/Đề kiểm tra TTTC 01/}).waitFor();
  await page.getByLabel(/Câu 1 · Chức năng/).selectOption('Tất cả các phương án trên');
  await page.getByRole('button',{name:'Kiểm tra bài'}).click();
  assert.match(await page.locator('#feedback').innerText(),/1\/19/);
  await page.locator('[data-nav="bank"]').click();
  await page.getByLabel('Tìm bài').fill('Bộ 9 đề TNM Mới');
  assert.equal(await page.locator('.catalog-list .exercise-row').count(),9);
  await page.getByRole('link',{name:/Bộ 9 đề TNM Mới · Đề 1\b/}).click();
  await page.locator('.quiz-bar').waitFor();
  assert.ok(await page.locator('.quiz-question').count()>=20);
  await page.locator('[data-nav="bank"]').click();
  await page.getByLabel('Tìm bài').fill('');
  await page.getByLabel('Chủ đề').selectOption('');
  await page.screenshot({path:'work/lms/bank-desktop.png'});
  await page.getByRole('link',{name:'25 câu trắc nghiệm bổ sung'}).click();
  await page.getByRole('heading',{name:'25 câu trắc nghiệm bổ sung'}).waitFor();
  assert.equal(await page.locator('.exercise-row').count(),25);
  const additions = await page.evaluate(()=>addedQuizRows.map(([pack,q])=>[pack.id,q.number,q.answer]));
  assert.equal(new Set(additions.map(([,number])=>number)).size,25);
  await page.getByRole('link',{name:/Lệnh giới hạn bán là lệnh/}).click();
  const newQuestion = page.locator('#cau-bs-01');
  await newQuestion.waitFor();
  assert.equal(await newQuestion.getByRole('radio').count(),4);
  await page.getByLabel('Chấm ngay khi chọn').uncheck();
  assert.ok(await newQuestion.getByRole('button',{name:'Kiểm tra câu này'}).isDisabled());
  await newQuestion.locator('input[value="B"]').check();
  assert.equal(await newQuestion.locator('.verdict').count(),0);
  await newQuestion.getByRole('button',{name:'Kiểm tra câu này'}).click();
  assert.match(await newQuestion.locator('.verdict').innerText(),/Chưa đúng.*Đáp án A.*giá thấp nhất/s);
  await page.reload();
  await newQuestion.locator('.is-wrong, .verdict').first().waitFor();
  await page.getByLabel('Chấm ngay khi chọn').check();
  for (const [pack,number,answer] of additions) {
    await page.goto(`${url}#tu-luyen/${pack}/${number}`);
    const question = page.locator(`#cau-${number}`);
    await question.waitFor();
    assert.equal(await question.getByRole('radio').count(),4,number);
    await question.locator(`input[value="${answer}"]`).check();
    assert.match(await question.locator('.verdict').innerText(),/^Đúng\./,number);
  }
  await page.goto(`${url}#ly-thuyet/6`);
  await page.getByRole('link',{name:'Tra từ khóa chương 6'}).click();
  await page.getByRole('heading',{name:'Từ khóa làm trắc nghiệm'}).waitFor();
  assert.equal(await page.getByLabel('Chương',{exact:true}).inputValue(),'6');
  await page.getByLabel('Tìm từ khóa').fill('khop lenh dinh ky');
  assert.match(await page.locator('.keyword-table').innerText(),/Khớp lệnh định kỳ/);
  await page.getByLabel('Chương',{exact:true}).selectOption('5');
  assert.match(await page.locator('#keyword-results').innerText(),/Không tìm thấy/);
  await page.getByLabel('Tìm từ khóa').fill('book value');
  assert.equal(await page.locator('.keyword-table tbody tr').count(),1);
  await page.getByLabel('Tìm từ khóa').fill('');
  await page.getByLabel('Chương',{exact:true}).selectOption('');
  assert.equal(await page.locator('.keyword-table tbody tr').count(),await page.evaluate(()=>keywordRows.flat().length));
  await page.setViewportSize({width:390,height:844});
  await page.goto(`${url}#home`);
  await page.locator('.now h1').waitFor();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
  await page.screenshot({path:'work/lms/home-mobile.png',fullPage:true});
  await page.goto(`${url}#bai/101`);
  await page.getByRole('heading',{name:/Bài 101/}).waitFor();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
  await page.screenshot({path:'work/lms/exercise-mobile.png',fullPage:true});
  await page.goto(`${url}#kho-bai`);
  await page.getByRole('heading',{name:'Ngân hàng bài tập'}).waitFor();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
  await page.screenshot({path:'work/lms/bank-mobile.png'});
  for (const route of ['ly-thuyet/2','ly-thuyet/6','ly-thuyet/7','bai/75','bai/de05','cong-thuc','tu-luyen/on-6','chu-de/khop','review','tu-khoa','kho-bai/moi','tu-luyen/on-7/bs-19']) {
    await page.goto(`${url}#${route}`);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),route);
  }
  assert.deepEqual(failures,[]);
  assert.deepEqual(network,[]);
  console.log(JSON.stringify(info,null,2));
  await browser.close();
})().catch(error=>{console.error(error);process.exit(1);});
