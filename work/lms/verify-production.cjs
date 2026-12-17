const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');
const { chromium } = require(process.env.TTTC_PLAYWRIGHT);

async function verifyProduction(site) {
  const browser = await chromium.launch({
    executablePath: process.env.TTTC_BROWSER,
    headless: true,
    args: ['--disable-gpu'],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 900 }, locale: 'vi-VN' });
    page.setDefaultTimeout(12000);
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));

    const digest = data => createHash('sha256').update(data).digest('hex');
    const expected = digest(readFileSync('outputs/web/index.html'));
    const url = new URL(site);
    const load = await page.goto(url.href, { waitUntil: 'domcontentloaded' });
    assert.equal(load.status(), 200);
    assert.equal(digest(await load.body()), expected, 'The production HTML must match the release file');
    assert.equal(await page.evaluate(() => uniquePacks.flatMap(pack => pack.choices).length), 769);

    await page.getByRole('link', { name: 'Ngân hàng bài', exact: true }).click();
    assert.equal(await page.getByRole('link', { name: /câu trắc nghiệm bổ sung/ }).count(), 0);
    const first = await page.evaluate(() => uniquePacks.flatMap(pack=>pack.choices.filter(q=>q.source).map(q=>[pack.id,q.number,q.answer])).find(([, number]) => number === "bs-01")[0]);
    await page.goto(new URL(`#tu-luyen/${first}/bs-01`, url).href);
    const limitOrder = page.locator('#cau-bs-01');
    await limitOrder.waitFor();
    assert.equal(await limitOrder.getByRole('radio').count(), 4);
    await limitOrder.locator('input[value="B"]').check();
    await limitOrder.getByRole('button', { name: 'Kiểm tra câu này' }).click();
    assert.match(await limitOrder.locator('.verdict').innerText(), /Chưa đúng.*Đáp án A.*giá thấp nhất/s);
    assert.match(await page.locator('#quiz-score').innerText(), /0\/1 câu đúng/);
    await page.getByLabel('Chấm ngay khi chọn').check();
    await limitOrder.locator('input[value="A"]').check();
    assert.match(await limitOrder.locator('.verdict').innerText(), /^Đúng\./);
    assert.match(await page.locator('#quiz-score').innerText(), /1\/1 câu đúng/);
    await page.reload({ waitUntil: 'domcontentloaded' });
    assert.ok(await limitOrder.locator('input[value="A"]').isChecked());
    assert.match(await limitOrder.locator('.verdict').innerText(), /^Đúng\./);

    const keywords = new URL('#tu-khoa', url);
    await page.goto(keywords.href);
    await page.getByRole('heading', { name: 'Từ khóa làm trắc nghiệm' }).waitFor();
    assert.equal(await page.locator('.keyword-table tbody tr').count(), 69);
    await page.getByLabel('Chương', { exact: true }).selectOption('5');
    await page.getByLabel('Tìm từ khóa').fill('book value');
    assert.equal(await page.locator('.keyword-table tbody tr').count(), 1);
    assert.match(await page.locator('.keyword-table').innerText(), /Giá trị sổ sách/);

    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
    await page.goto(new URL('#tu-luyen/on-7/bs-19', url).href);
    const probability = page.locator('#cau-bs-19');
    await probability.waitFor();
    assert.equal(await probability.locator('table tbody tr').count(), 3);
    await probability.locator('input[value="D"]').check();
    assert.match(await probability.locator('.verdict').innerText(), /^Đúng\..*15%/s);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
    assert.deepEqual(pageErrors, []);

    console.log(JSON.stringify({
      url: load.url(),
      sha256: expected,
      chapterQuestions: 769,
      added: 25,
      keywordRows: 69,
      desktop: 'Wrong 0/1, corrected to 1/1, persisted after reload',
      mobile: 'Expected-return question showed correct answer and 15% explanation',
      javascriptErrors: pageErrors.length,
    }, null, 2));
  } finally {
    await browser.close();
  }
}

verifyProduction(process.argv[2]).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
