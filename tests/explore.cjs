// Verify directional input, the quest gate and long, healing-heavy routes.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
  try {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
    p.setDefaultTimeout(6500);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto(pathToFileURL(path.resolve(__dirname, '../year-3/index.html')).href);
    await p.evaluate(() => {
      S.name = 'Test';
      S.nick = 'Ice';
      start(0);
    });
    await p.keyboard.press('e');
    await p.tap('[data-do=accept]');
    await p.keyboard.down('ArrowRight');
    await p.waitForFunction(() => trail().x > 255);
    await p.keyboard.up('ArrowRight');
    await p.keyboard.down('w');
    await p.waitForFunction(() => trail().y < 235);
    await p.keyboard.up('w');
    const x = await p.evaluate(() => trail().x);
    await p.tap('[data-dir=ArrowRight]');
    await p.waitForTimeout(160);
    assert((await p.evaluate(() => trail().x)) > x);
    const button = p.locator('[data-dir=ArrowRight]');
    const box = await button.boundingBox();
    await p.mouse.move(box.x + 12, box.y + 12);
    await p.mouse.down();
    await p.waitForFunction(() => trail().x > 780);
    await p.mouse.up();
    assert(await p.evaluate(() => document.getElementById('horizon').scrollLeft > 200));
    await p.tap('[data-place=gate]');
    await p.waitForFunction(() => document.getElementById('notice').textContent.includes('locked'));
    assert.equal(await p.evaluate(() => trail().encounter), null);
    await p.waitForTimeout(140);
    const location = await p.evaluate(() => [trail().x, trail().y]);
    await p.reload();
    await p.tap('[data-do=resume]');
    assert.deepEqual(await p.evaluate(() => [trail().x, trail().y]), location);
    await p.tap('[data-do=map]');
    await p.tap('[data-do=resume]');
    assert(await p.evaluate(() => trail().accepted));
    await p.emulateMedia({ reducedMotion: 'reduce' });
    const bad = await p.evaluate(() => {
      const fails = [];
      for (let stage = 0; stage < 6; stage++) {
        for (let skill = 0; skill < 3; skill++) {
          start(stage);
          const verifyGate = () => {
            questAction('fight2');
            if (screen !== 'explore' || trail().encounter !== null) fails.push('early boss');
          };
          verifyGate();
          questAction('accept');
          verifyGate();
          const solve = (i) => {
            questAction('fight' + i);
            let turns = 0;
            while (screen === 'play' && turns++ < 10) {
              picked = getQ().answer.slice();
              check();
              cast(skill);
              if (!run.hp) recover();
              forward();
            }
            if (i !== 2 && screen !== 'explore') fails.push('did not return from encounter');
            if (i !== 2 && turns !== 2) fails.push('monster HP');
          };
          solve(1);
          verifyGate();
          visit('word' + trail().order.indexOf(1));
          solve(0);
          verifyGate();
          visit('word' + trail().order.indexOf(0));
          verifyGate();
          questAction('deliver');
          if (run.hp !== 100 || !trail().returned) fails.push('delivery');
          if (stage === 3 && new Set(run.ids.map((id) => all[id].passage || diary)).size !== 1)
            fails.push('mixed passages');
          solve(2);
          if (screen !== 'reward' || run !== null) fails.push('boss');
        }
      }
      return fails;
    });
    assert.deepEqual(bad, []);
    assert.deepEqual(errors, []);
    console.log('Movement, camera, resume, locked portals and 18 full quest routes passed.');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
