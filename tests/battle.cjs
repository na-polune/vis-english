// Test turn resolution with motion enabled, then simulate repeat visits.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
  try {
    const p = await browser.newPage({
      viewport: { width: 1280, height: 830 },
      reducedMotion: 'no-preference',
    });
    p.setDefaultTimeout(6000);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    const click = (id) =>
      p
        .locator('button[data-do="' + id + '"]')
        .first()
        .click();
    const snap = async (name) => {
      if (process.env.SCREENSHOTS)
        await p.screenshot({
          path: path.join(process.env.SCREENSHOTS, name + '.png'),
          fullPage: true,
        });
    };
    await p.goto(pathToFileURL(path.resolve(__dirname, '../year-3/index.html')).href);
    await p.evaluate(() => {
      S.name = 'Pip';
      S.nick = 'Leo';
      S.done = [0];
      S.active = {
        stage: 1,
        at: 1,
        ids: [8, 9, 10, 11, 12, 13, 14, 15],
        order: [2, 0, 1, 3],
        solved: false,
      };
      save();
    });
    await p.reload();
    await click('resume');
    const hp = () => p.evaluate(() => [run.hp, run.enemy]);
    assert.deepEqual(await hp(), [100, 140]);
    await snap('duel');
    await click('tile2');
    await p.waitForFunction(() => !busy);
    assert.deepEqual(await hp(), [84, 140]);
    await click('tile2');
    assert.deepEqual(await hp(), [84, 140]);
    await click('tile0');
    await snap('spellbook');
    assert.equal(await p.locator('.spell:enabled').count(), 1);
    await p.evaluate(() => { cast(1); cast(2); });
    assert.deepEqual(await hp(), [84, 140]);
    await click('cast0');
    await p.waitForSelector('.magic');
    await snap('burn');
    await p.evaluate(() => action('cast0'));
    await p.waitForFunction(() => !busy);
    assert.deepEqual(await hp(), [70, 116]);
    await click('forward');
    await p.evaluate(() => {
      S.friends = { Hoppet: { hearts: 2, missed: [] }, Chirrup: { hearts: 2, missed: [] } };
      S.buddy = 'Chirrup';
    });
    await click('tile0');
    assert.match(await p.textContent('[data-do=cast1]'), /Adjective Gust/);
    assert.match(await p.textContent('[data-do=cast1]'), /lose 3 HP/);
    assert.equal(await p.locator('[data-do=cast2]').count(), 0);
    await click('cast1');
    await p.waitForSelector('.ward');
    await p.waitForSelector('.moveWord');
    await p.waitForFunction(() => !busy);
    assert.deepEqual(await hp(), [67, 104]);
    const example = await p.textContent('.moveExample');
    assert.match(example, /Scarlet/);
    await p.reload();
    await click('resume');
    assert.equal(await p.textContent('.moveExample'), example);
    assert.deepEqual(await hp(), [67, 104]);
    await click('forward');
    await p.setViewportSize({ width: 375, height: 812 });
    await snap('small-duel');
    await click('tile0');
    await click('switchBuddy');
    await p.click('[data-index="0"]');
    assert.equal(await p.evaluate(() => partnerName()), 'Hoppet');
    assert.match(await p.textContent('[data-do=cast1]'), /Noun Launch/);
    assert.match(await p.textContent('[data-do=cast1]'), /lose 8 HP/);
    await snap('small-spell');
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await click('cast1');
    await p.waitForSelector('.ward');
    await p.waitForFunction(() => !busy);
    assert.deepEqual(await hp(), [59, 86]);
    assert.equal(await p.evaluate(() => run.guard), false);
    await click('forward');
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.evaluate(() => {
      run.hp = 12;
      picked = getQ().answer.slice();
      check();
    });
    await click('cast0');
    assert.deepEqual(await hp(), [0, 62]);
    await p.reload();
    await click('resume');
    await click('rest');
    assert.deepEqual(await hp(), [100, 62]);
    await click('forward');
    await p.evaluate(() => {
      run.hp = 8;
      picked = [0];
      check();
    });
    assert.deepEqual(await hp(), [0, 62]);
    await click('rest');
    assert.deepEqual(await hp(), [100, 62]);
    assert(await p.locator('.retry').isVisible());
    const diagnostics = await p.evaluate(() => {
      const problems = [];
      for (const w of wordlings) {
        S.friends[w.name] = { hearts: 2, missed: [] };
        S.buddy = w.name;
        run = S.active = { stage: 0, ids: [0, 1], at: 0, hp: 100, enemy: 80, max: 80 };
        fresh();
        picked = getQ().answer.slice();
        check();
        cast(2);
        if (run.cast) problems.push([w.name, 'obsolete move']);
        cast(1);
        if (run.hp !== 86 + Math.round(14 * w.move.block / 100) || run.enemy !== 80 - w.move.power ||
            run.enemy <= 56 || run.enemy >= 80 || run.hp <= 86 || run.hp >= 100 ||
            !run.cast.includes(w.move.name) || run.example.text !== w.move.examples[0][1])
          problems.push([w.name, 'attack and defence']);
        run.enemy = w.move.power;
        forward();
        picked = getQ().answer.slice();
        check();
        const hp = run.hp;
        cast(1);
        if (run.hp !== hp || run.enemy !== 0) problems.push([w.name, 'finishing hit']);
      }
      for (let stage = 0; stage < 5; stage++) {
        let prev = [];
        for (let n = 0; n < 40; n++) {
          const ids = drawRound(stage);
          if (
            ids.length !== 8 ||
            new Set(ids).size !== 8 ||
            ids.some((id) => prev.includes(id) || !pools[stage].includes(id))
          )
            problems.push([stage, 'bad draw']);
          if (stage === 3 && new Set(ids.map((id) => all[id].passage || diary)).size !== 1)
            problems.push('mixed reading');
          prev = ids;
        }
      }
      for (let id = 0; id < all.length; id++) {
        const stage = id >= 120 ? 3 : pools.findIndex((ids) => ids.includes(id));
        run = S.active = { stage, ids: [id], at: 0 };
        fresh();
        picked = getQ().answer.slice();
        check();
        if (!ok || !game.querySelector('.spellGrid')) problems.push(id);
      }
      for (let stage = 0; stage < 6; stage++) {
        for (let spell = 0; spell < 3; spell++) {
          S.buddy = [null, 'Hoppet', 'Chirrup'][spell];
          // Existing saves with a single long fight must still finish.
          run = S.active = { stage, ids: drawRound(stage), at: 0 };
          fresh();
          let n = 0;
          while (run && n++ < 16) {
            picked = getQ().answer.slice();
            check();
            cast(spell ? 1 : 0);
            if (run.hp === 0) recover();
            if (stage === 3 && new Set(run.ids.map((id) => all[id].passage || diary)).size > 1)
              problems.push('changed passage');
            forward();
          }
          if (
            run ||
            n !==
              [
                [7, 9, 14],
                [5, 6, 9],
              ][Number(stage === 5)][spell]
          )
            problems.push([stage, spell, n]);
        }
      }
      return problems;
    });
    assert.deepEqual(diagnostics, []);
    assert.deepEqual(errors, []);
    console.log(
      'Verified animated skills, HP, revivals, old saves, random draws, every question and every spell path.',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
