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
    await p.tap('[data-do=accept]');
    const at = () => p.evaluate(() => S.at.slice(0, 2));
    const place = (x, y) =>
      p.evaluate(([x, y]) => {
        S.at = [x, y, 0];
        explore();
      }, [x, y]);
    await place(21.5, 60.6);
    await p.keyboard.down('ArrowRight');
    await p.waitForFunction(() => S.at[0] > 23.5);
    await p.keyboard.up('ArrowRight');
    await p.keyboard.down('a');
    await p.waitForFunction(() => S.at[0] < 21);
    await p.keyboard.up('a');
    const [x] = await at();
    await p.tap('[data-dir=ArrowRight]');
    await p.waitForTimeout(160);
    assert((await at())[0] > x);
    const box = await p.locator('[data-dir=ArrowLeft]').boundingBox();
    await p.mouse.move(box.x + 12, box.y + 12);
    await p.mouse.down();
    await p.waitForFunction(() => S.at[0] < 20);
    await p.mouse.up();

    // A running player must stop beside Leo. Tapping beyond him should route around.
    await place(22.5, 59);
    await p.keyboard.down('Shift');
    await p.keyboard.down('d');
    await p.waitForTimeout(520);
    await p.keyboard.up('d');
    await p.keyboard.up('Shift');
    assert((await at())[0] <= 23.55);
    await p.keyboard.press('e');
    await p.waitForSelector('.conversation');
    await p.tap('dialog [data-do=close]');
    await place(22.5, 59);
    const points = await p.evaluate(() => {
      const canvas = $('terrain'), r = canvas.getBoundingClientRect(), scale = r.width / canvas.width;
      window.trace = [];
      const sample = () => {
        window.trace.push(S.at.slice(0, 2));
        if (S.at[0] < 26.4 && window.trace.length < 240) requestAnimationFrame(sample);
      };
      sample();
      return [r.x + (canvas.width / 2 + 4 * TILE) * scale, r.y + (canvas.height / 2 + 12) * scale];
    });
    await p.touchscreen.tap(...points);
    await p.waitForFunction(() => S.at[0] > 26.4);
    assert(await p.evaluate(() => window.trace.every(([x, y]) => Math.hypot(x - 24.5, y - 59) >= 0.95)));
    // Walls stop the player, who can still slide along them.
    await place(10, 50.6);
    await p.keyboard.down('w');
    await p.waitForTimeout(500);
    assert((await at())[1] > 50);
    await p.keyboard.down('d');
    await p.waitForFunction(() => S.at[0] > 12);
    await p.keyboard.up('d');
    await p.keyboard.up('w');
    assert((await at())[1] > 50);
    // So does a frozen road.
    await place(21.5, 38.5);
    await p.keyboard.down('w');
    await p.waitForTimeout(600);
    await p.keyboard.up('w');
    assert((await at())[1] > 37);
    await p.keyboard.press('e');
    await p.waitForFunction(() => document.getElementById('notice').textContent.includes('Solid ice'));

    // Townsfolk talk, doors answer.
    await place(21, 68);
    await p.tap('[data-place=tom]');
    await p.waitForSelector('#speech:not([hidden])');
    assert.match(await p.locator('#speech').textContent(), /^Tom./);
    await place(35, 61.5);
    await p.tap('[data-place=gate]');
    await p.waitForFunction(() => document.getElementById('notice').textContent.includes('locked'));
    assert.equal(await p.evaluate(() => trail().encounter), null);
    await p.waitForTimeout(140);
    const location = await at();
    await p.reload();
    await p.tap('[data-do=resume]');
    assert.deepEqual(await at(), location);
    // Older saves have no place in town. They continue beside their guide.
    await p.evaluate(() => {
      delete S.at;
      delete S.thawed;
      Object.assign(S.active.trail, { x: 97, y: 302, side: 1 });
      save();
    });
    await p.evaluate(() => (leaveTrail(), localStorage.setItem(key, JSON.stringify({ ...S, at: undefined }))));
    await p.reload();
    await p.tap('[data-do=resume]');
    assert(await p.evaluate(() => trail().accepted && Math.hypot(S.at[0] - 24.5, S.at[1] - 59) < 2));

    // Every place can be reached, and only once its crystal is home.
    const faults = await p.evaluate(() => {
      const bad = [];
      for (let stage = 0; stage < 6; stage++) {
        town.sites[stage].forEach((to, i) => {
          if (!town.route(town.spawn, to, stage).reached) bad.push('closed ' + stage + '/' + i);
        });
        if (stage && town.route(town.spawn, town.sites[stage][0], stage - 1).reached) bad.push('early ' + stage);
      }
      for (const s of town.spots)
        if (!town.route(town.spawn, [s.x, s.y], 5).reached) bad.push(s.key);
      return bad;
    });
    assert.deepEqual(faults, []);
    await p.emulateMedia({ reducedMotion: 'reduce' });
    const bad = await p.evaluate(() => {
      const fails = [];
      for (let stage = 0; stage < 6; stage++) {
        for (let skill = 0; skill < 3; skill++) {
          S.friends = { Hoppet: { hearts: 2, missed: [] }, Chirrup: { hearts: 2, missed: [] } };
          S.buddy = [null, 'Hoppet', 'Chirrup'][skill];
          modal.close();
          start(stage);
          modal.close();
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
              cast(skill ? 1 : 0);
              if (!run.hp) recover();
              forward();
            }
            if (i !== 2 && screen !== 'explore') fails.push('did not return from encounter');
            if (i !== 2 && turns !== (skill === 2 ? 3 : 2)) fails.push('monster HP');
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
          verifyGate(); // Returning the words alone is not a boss conversation.
          const [x, y] = town.sites[stage][1];
          S.at = [x, y + 1.6, 1];
          explore();
          visit('boss');
          if (!modal.querySelector('.bossTalk')) fails.push('missing boss conversation ' + stage);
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
    console.log('Movement, character collisions, tap routing, walls, ice, resume and 18 boss conversations passed.');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
