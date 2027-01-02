// End-to-end checks for optional encounters and partner changes, using a disposable save.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
  try {
    const p = await browser.newPage({
      viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce',
    });
    p.setDefaultTimeout(6000);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto(pathToFileURL(path.resolve(__dirname, '../year-3/index.html')).href);
    await p.evaluate(() => {
      S.name = 'Pip';
      S.nick = 'Snowy';
      start(0);
      questAction('accept');
      modal.close();
    });
    const original = await p.evaluate(() => JSON.stringify(S.active));
    const tap = (selector) => p.tap(selector);
    const press = (key) => p.keyboard.press(key);
    const close = () => tap('[data-do=close]');
    const answer = (word) => p.getByRole('button', { name: word, exact: true }).tap();
    const reload = async () => {
      await p.reload();
      await tap('[data-do=resume]');
      await p.waitForSelector('#terrain');
    };
    assert.deepEqual(await p.evaluate(() => wordlings.map(({ at }, i) => {
      const stage = region(i);
      return town.route(town.spawn, at, stage).reached &&
        (!stage || !town.route(town.spawn, at, stage - 1).reached);
    })), Array(12).fill(true));
    await p.keyboard.down('Shift');
    assert.equal(await p.getAttribute('#runToggle', 'aria-pressed'), 'true');
    await p.keyboard.up('Shift');
    assert.equal(await p.getAttribute('#runToggle', 'aria-pressed'), 'false');
    await p.evaluate(() => {
      S.at = [21.5, 63, 2];
      explore();
      // A brief keypress, shorter than one frame, should still complete a step.
      for (const type of ['keydown', 'keyup'])
        window.dispatchEvent(new KeyboardEvent(type, { key: 'ArrowRight' }));
    });
    await p.waitForFunction(() => Math.abs(S.at[0] - 22.5) < 0.001);
    await tap('[data-dir=ArrowRight]');
    await p.waitForSelector('.wildQuestion');
    assert.equal(await p.textContent('#modalTitle'), 'Hoppet');
    await close();
    await tap('#runToggle');
    assert.equal(await p.getAttribute('#runToggle', 'aria-pressed'), 'true');
    await press('p');
    assert.equal(await p.textContent('#modalTitle'), 'Snowy');
    await close();
    await tap('#fieldGuide');
    assert.equal(await p.locator('.specimen:disabled').count(), 10);
    await tap('[data-index="0"]');
    await answer('warm');
    assert.match(await p.textContent('.wildFeedback'), /Try again/);
    await answer('scarf');
    assert.equal(await p.evaluate(() => xp()), 0);
    await reload();
    await press('e');
    await answer('whiskers');
    await tap('#together');
    await reload();
    assert.equal(await p.evaluate(() => partnerName()), 'Hoppet');
    assert.equal(await p.locator('#mainPet').count(), 1);
    await tap('#mainPet');
    assert.equal(await p.textContent('#modalTitle'), 'Snowy');
    await close();
    assert.equal(await p.evaluate(() => JSON.stringify(S.active)), original);
    await tap('#partner');
    assert.equal(await p.textContent('#modalTitle'), 'Hoppet');
    await tap('dialog [data-do=guide]');
    await tap('[data-index="0"]');
    await tap('#practise');
    await answer('scarf');
    await tap('#wildNext button');
    await answer('whiskers');
    await close();
    assert.equal(await p.evaluate(() => xp()), 10);
    await p.evaluate(() => questAction('fight0'));
    assert.equal(await p.locator('.helper .pixel').count(), 1);
    assert.equal(await p.locator('.ally .wildPixel').count(), 1);
    await tap('[data-do=map]');
    const savedBattle = await p.evaluate(() => JSON.stringify(S.active));
    await press('g');
    await tap('#originalPal');
    assert.equal(await p.evaluate(() => partnerName()), 'Snowy');
    await p.evaluate(() => {
      S.done = [0, 1, 2, 3, 4];
      S.thawed = 5;
      explore();
    });
    await p.setViewportSize({ width: 1280, height: 800 });
    // Walk to each creature from the previous one and solve both shuffled clues.
    for (let i = 1; i < 12; i++) {
      await press('g');
      await tap('[data-index="' + i + '"]');
      const words = await p.evaluate((i) => wordlings[i].clues.map((q) => q[1].split('|')[0]), i);
      await answer(words[0]);
      await tap('#wildNext button');
      await answer(words[1]);
      await close();
      assert.equal(await p.evaluate(() => friends().length), i + 1);
    }
    assert.equal(await p.evaluate(() => JSON.stringify(S.active)), savedBattle);
    assert.equal(await p.locator('.entity.wild').count(), 0);
    await tap('[data-do=pack]');
    assert.match(await p.textContent('dialog'), /Word explorer/);
    await close();
    await press('m');
    await tap('[data-do=parent]');
    assert.match(await p.textContent('dialog'), /Hoppet · Nouns · 2\/2 · Review/);
    await close();
    await p.evaluate(() => {
      S.at = [20.5, 41.5, 0];
      S.done = [0];
      S.active = null;
      chooseBuddy(0);
    });
    for (const [key, dir] of [['d', 'right'], ['s', 'down'], ['a', 'left'], ['w', 'up']]) {
      const start = await p.evaluate(() => S.at.slice());
      await p.keyboard.down(key);
      await p.waitForFunction(([x, y]) => Math.hypot(S.at[0] - x, S.at[1] - y) > 3.5, start);
      await p.keyboard.up(key);
      for (const id of ['#mainPet', '#partner']) {
        assert(await p.isVisible(id));
        assert.equal(await p.getAttribute(id, 'data-facing'), dir);
      }
    }
    assert(await p.evaluate(() => wildArt.views.length === 12 && wildArt.views.every((poses) =>
      new Set(poses.map((canvas) => canvas.toDataURL())).size === 3)));
    assert.deepEqual(errors, []);
    console.log('All 12 friends, 24 clues, directional followers, saves, switching, replay and quest isolation passed.');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
