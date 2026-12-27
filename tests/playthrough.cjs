// Run with Node and Playwright. The test uses a disposable browser profile.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
  try {
    const p = await browser.newPage({
      viewport: { width: 1280, height: 820 },
      reducedMotion: 'reduce',
    });
    p.setDefaultTimeout(5000);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('requestfailed', (r) => {
      if (!r.url().endsWith('.wav')) errors.push(r.url());
    });
    const b = (id) => 'button[data-do="' + id + '"]';
    const click = async (id) => p.locator(b(id)).first().click();
    const snap = async (n) => {
      if (process.env.SCREENSHOTS)
        await p.screenshot({
          path: path.join(process.env.SCREENSHOTS, n + '.png'),
          fullPage: true,
        });
    };
    await p.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href);
    await p.waitForURL('**/year-3/index.html');
    await p.waitForSelector(b('new'));
    await p.evaluate(() => document.fonts.ready);
    assert.equal(await p.evaluate(() => all.length), 126);
    assert(
      await p.evaluate(() =>
        all.every((q) => q.answer.every((i) => i >= 0 && i < q.options.length)),
      ),
    );
    await click('help');
    await click('close');
    await click('audio');
    await p.waitForFunction(() => !music.paused);
    await click('audio');
    await click('new');
    await click('hero1');
    await p.fill('#nickname', 'Reed');
    await click('next');
    await click('egg2');
    await click('begin');
    await click('close');
    await snap('world');
    await click('quest3');
    assert.equal(await p.locator('dialog').isVisible(), false);
    await click('rush');
    await snap('arcade');
    for (let n = 0; n < 8; n++) {
      let lane = await p.evaluate(() => wave.options.indexOf(wave.order[wave.count]));
      if (n === 0) {
        await click('lane' + ((lane + 1) % 3));
        await p.waitForFunction(() => !wave.block);
      }
      await click('lane' + lane);
      await p.waitForFunction((n) => wave.count > n, n);
    }
    await click('map');
    const walk = (key) => p.locator('[data-place="' + key + '"]').click();
    let missed;
    for (let i = 0; i < 6; i++) {
      console.log('Playing area', i);
      await click('quest' + i);
      await click('start' + i);

      await walk('friend');
      await click('accept');
      await snap('area' + i);
      const order = await p.evaluate(() => trail().order);
      if (!i) {
        await walk('word' + order.indexOf(2));
        await p.waitForSelector('dialog[open]');
        assert.equal(await p.evaluate(() => run.hp), 100);
        await click('close');
        await walk('treasure');
        await p.waitForSelector('dialog[open]');
        await click('close');
      }
      for (let w = 0; w < 2; w++) {
        const key = 'word' + order.indexOf(w);
        await walk(key);
        await p.waitForSelector('[data-place="' + key + '"]', { state: 'detached' });
      }
      if (!i) {
        await p.reload();
        await click('resume');
        assert.equal(await p.evaluate(() => trail().found.length), 2);
        assert.equal(await p.evaluate(() => trail().open), true);
      }
      for (let j = 0; j < (i === 5 ? 9 : 8); j++) {
        if (j === 0 || j === 2) {
          const enemy = (i + j / 2) % 2;
          await walk('mob' + enemy);
          await click('fight' + enemy);
          assert.equal(await p.evaluate(() => run.max), 32);
        }
        if (j === 4) {
          assert(await p.locator('.portal.sealed').isVisible());
          await walk('friend');
          await click('deliver');
          assert(await p.locator('.portal.unlocked').isVisible());
          await walk('gate');
          await click('fight2');
          assert.equal(await p.evaluate(() => run.max), i === 5 ? 100 : 80);
          await snap('boss' + i);
        }
        if (i === 0 && j === 0) {
          await click('hint');
          missed = await p.evaluate(() => run.ids[0]);
          const bad = await p.evaluate(() =>
            getQ().options.findIndex((_, i) => !getQ().answer.includes(i)),
          );
          await click('tile' + bad);
          if (await p.evaluate(() => getQ().type !== 'pick')) await click('check');
          assert.equal(await p.evaluate(() => run.hp), 84);
          assert(await p.locator('.retry').isVisible());
          await p.reload();
          await click('resume');
        }
        if (i === 0 && j === 1) assert.equal(await p.evaluate(() => run.failed || run.help), false);
        if (j === 0) await snap('mission' + i);
        const q = await p.evaluate(() => getQ());
        if (q.type === 'build') {
          await click('tile0');
          await click('undo');
        }
        let answer = q.answer.slice();
        if (q.skill === 'Spelling' && q.options.join('') === 'books')
          [answer[1], answer[2]] = [answer[2], answer[1]];
        for (const k of answer) await click('tile' + k);
        if (q.type !== 'pick') await click('check');
        assert(await p.locator('.yes').isVisible(), q.prompt);
        if (i === 2 && j === 1) {
          await p.reload();
          await click('resume');
          assert(await p.locator('.yes').isVisible());
        }
        if (i === 1 && j === 0) await snap('skill');
        await click('cast1');
        assert(await p.evaluate(() => !!run.cast));
        if (i === 0 && j === 0) {
          await p.reload();
          await click('resume');
          assert.equal(await p.evaluate(() => run.enemy), 12);
          assert.equal(await p.evaluate(() => run.hp), 84);
        }
        await click('forward');
      }
      assert(await p.locator('.reward').isVisible());
      if (i === 0 || i === 3) await snap('reward' + i);
      if (i < 5) await click('map');
    }
    assert.equal(await p.evaluate(() => rank()), 'S');
    assert.equal(await p.evaluate(() => Object.keys(S.answers).length >= 40), true);
    assert.equal(await p.evaluate((id) => S.answers[id].first, missed), 1);
    await click('story');
    for (let i = 0; i < 3; i++) await p.fill('#part' + i, 'A sentence ' + i + ' <test>.');
    await click('review');
    await click('approve');
    assert.equal(await p.evaluate(() => S.approved), false);
    for (const c of await p.locator('input[type=checkbox]').all()) await c.check();
    await click('approve');
    assert(await p.evaluate(() => S.approved));
    await click('book');
    await click('activity3');
    await p.fill('#poem', 'Cake\nAnd\nKites\nEverywhere');
    await click('mark3');
    await click('close');
    await click('map');
    await click('parent');
    await snap('report');
    await click('close');
    await p.setViewportSize({ width: 390, height: 844 });
    await snap('phone-map');
    await click('pack');
    await click('close');
    await p.reload();
    await click('resume');
    await click('book');
    await click('story');
    assert.match(await p.inputValue('#part0'), /sentence 0/);
    const downloadable = p.waitForEvent('download');
    await click('download');
    const download = await downloadable;
    const output = await require('node:fs/promises').readFile(await download.path(), 'utf8');
    assert.match(output, /A sentence 2 <test>\./);
    assert.match(output, /Cake\nAnd\nKites\nEverywhere/);
    await click('map');
    await click('parent');
    await click('reset');
    await click('erase');
    assert(await p.locator(b('new')).isVisible());
    assert.deepEqual(errors, []);
    console.log('All checks passed');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
