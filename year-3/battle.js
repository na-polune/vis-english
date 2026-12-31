// Winning a turn unlocks exactly one spell. Persist its result before playing effects.
const rivals = [7, 9, 8, 10, 5, 11];
const spells = [
  ['Fireball', 24, 'Big hit', '#ff9c51'],
  ['Ice shield', 20, 'Block hit', '#6fddff'],
  ['Life leaf', 16, 'Heal 28', '#64f3ac'],
];
const foeName = () =>
  minor() ? smallNames[mobID(trail().encounter)] : pictures[rivals[run.stage]];
const returnHit = () => (minor() ? 8 : run.stage === 5 ? 20 : 14);
let busy = false;
function prepareBattle() {
  // Previous saves mark completed questions by position.
  run.max ??= run.stage === 5 ? 100 : 160;
  run.enemy ??= Math.max(20, run.max - 20 * run.at);
  run.hp ??= 100;
}
function meter(side, name, hp, max) {
  return `<div class="health ${side}"><div><strong>${esc(name)}</strong><span>${hp}/${max} HP</span></div><div class="life" role="meter" aria-label="${esc(name)} HP" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${hp}"><i style="width:${(hp / max) * 100}%"></i></div></div>`;
}
// Fighters share the town's pixel size. Width and height are in art pixels.
const cutouts = {
  foe: [[37, 32], [45, 30], [40, 34], [29, 34], [42, 34], [33, 36], [44, 38], [41, 38]],
  boss: { 5: [55, 46], 7: [46, 40], 8: [49, 46], 9: [61, 52], 10: [49, 46], 11: [51, 54] },
  pal: { 0: [13, 16], 1: [13, 16], 2: [14, 16], 4: [22, 21], 5: [25, 21], 6: [18, 20], 8: [30, 28], 9: [35, 30], 10: [30, 28] },
};
function pixelPic(set, id, scale = 3) {
  const [w, h] = cutouts[set][id];
  return `<img draggable="false" class="pixel" alt="${set === 'foe' ? smallNames[id] : pictures[id]}" src="assets/${set}-${id}.webp" style="--w:${w};--h:${h};--z:${scale}">`;
}
const palIcon = () => pixelPic('pal', pet(), pet() > 7 ? 1 : 2);
// The hero faces right. Most rivals are drawn facing left; these need turning.
function fighter(role, set, id) {
  const turn = role === 'rival' ? set === 'boss' && [5, 9, 10].includes(id) : [4, 8].includes(id);
  const pic =
    set === 'hero'
      ? `<img draggable="false" class="pixel" alt="${esc(S.name)}" src="${townArt.person('hero' + id, 2, 0).toDataURL()}" style="--w:24;--h:36">`
      : pixelPic(set, id);
  return `<div class="fighter ${role}${turn ? ' flip' : ''}" ${pic.match(/style="[^"]+"/)[0]}>${pic}</div>`;
}
function arena() {
  return `<div class="arena">
 <div class="gauges">${meter('heroHP', S.name, run.hp, 100)}<b>VS</b>${meter('foeHP', foeName(), run.enemy, run.max)}</div>
 <div class="field ${run.enemy ? '' : 'clear'}"><canvas class="backdrop" aria-hidden="true"></canvas>
 ${fighter('playerSide', 'hero', S.hero)}
 ${fighter('helper', 'pal', pet())}
 ${minor() ? fighter('rival', 'foe', mobID(trail().encounter)) : fighter('rival', 'boss', rivals[run.stage])}
 </div></div>`;
}
// Paint the backdrop once the field has a size, then let the snow fall.
const FIELD = 66;
let scenery = {};
const drift = Array.from({ length: 40 }, () => [Math.random(), Math.random(), 0.5 + Math.random()]);
function setScene() {
  const field = game.querySelector('.field'),
    view = field.querySelector('.backdrop'),
    g = view.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
    boss = !minor(),
    { stage } = run;
  function frame(now) {
    if (!view.isConnected) return;
    const unit = +getComputedStyle(field).getPropertyValue('--px'),
      w = Math.ceil(field.clientWidth / unit),
      light = daylight(),
      id = [stage, boss, w, light].join();
    if (scenery.id !== id) scenery = { id, art: townArt.battleScene(stage, boss, w, FIELD, light) };
    if (view.width !== w || view.height !== FIELD) {
      view.width = w;
      view.height = FIELD;
      view.style.width = w * unit + 'px';
    }
    g.drawImage(scenery.art, 0, 0);
    if (!calm && !S.done.includes(5)) {
      g.fillStyle = '#ffffff';
      const t = now / 1000;
      for (const [x, y, v] of drift)
        g.fillRect(Math.round(x * w + Math.sin(t + v * 9) * 5), Math.round((y * FIELD + t * 15 * v) % FIELD), 1, 1);
    }
    requestAnimationFrame(frame);
  }
  frame(performance.now());
}
function skillPanel() {
  const note = `<div class="reaction yes" role="status"><b>Correct!</b> ${esc(getQ().why)}</div>`;
  if (!run.hp) return note + restPanel();
  if (run.cast)
    return (
      note +
      `<div class="outcome" role="status">${esc(run.cast)}</div><div class="actions">${btn('forward', (run.enemy ? 'Next question' : minor() ? 'Back to exploring' : 'Claim reward') + icon('right'), 'primary')}</div>`
    );
  return (
    note +
    `<div class="spellTitle"><h3>Choose a skill</h3><small>${foeName()} hits back for ${returnHit()} HP if still standing.</small></div>
 <div class="spellGrid">${spells.map(([name, dmg, bonus, colour], i) => btn('cast' + i, `<img class="pixel" alt="" src="${townArt.rune(i)}" style="--w:18;--h:18;--z:3"><b>${name}</b><span>${dmg} damage</span><em>${bonus}</em>`, 'spell', `style="--tone:${colour}"`)).join('')}</div>`
  );
}
function restPanel() {
  return `<div class="outcome">Time to rest! ${esc(S.nick)} can bring you back with full HP. Your progress is safe.</div><div class="actions">${btn('rest', palIcon() + ' Revive', 'primary hint')}</div>`;
}
function recover() {
  if (run.hp !== 0) return;
  run.hp = 100;
  save();
  fx('win');
  play();
}
function cast(i) {
  if (!ok || run.cast || !run.hp || !spells[i]) return;
  const [name, power] = spells[i],
    hit = Math.min(run.enemy, power);
  const gain = i === 2 ? Math.min(28, 100 - run.hp) : 0;
  run.enemy -= hit;
  const before = run.hp + gain;
  const loss = run.enemy && i !== 1 ? Math.min(before, returnHit()) : 0;
  run.hp = before - loss;
  const response = !run.enemy
    ? foeName() + ' defeated!'
    : i === 1
      ? 'Counterattack blocked!'
      : 'You lost ' + loss + ' HP.';
  run.cast =
    name + ' dealt ' + hit + ' damage. ' + (gain ? 'You healed ' + gain + ' HP. ' : '') + response;
  save();
  animateTurn(i, hit, gain, loss);
}
const pause = (ms) => new Promise((done) => setTimeout(done, ms));
async function animateTurn(i, hit, gain, loss) {
  busy = true;
  const field = game.querySelector('.field');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function change(side, value, max) {
    const el = game.querySelector('.' + side);
    el.querySelector('span').textContent = value + '/' + max + ' HP';
    el.querySelector('.life').setAttribute('aria-valuenow', value);
    el.querySelector('i').style.width = (value / max) * 100 + '%';
  }
  function effect(cls, x, y, colour, text = '') {
    const node = document.createElement('div');
    node.className = cls;
    node.style.cssText = `left:${x}%;top:${y}%;--fx:${colour}`;
    node.textContent = text;
    field.append(node);
    return node;
  }
  function burst(x, y, c) {
    for (let n = 0; n < 18; n++) {
      const angle = n * 2.4,
        d = 28 + Math.random() * 52;
      effect('spark', x, y, c).animate(
        [
          { transform: 'scale(1.4)' },
          {
            transform: `translate(${Math.cos(angle) * d}px,${Math.sin(angle) * d}px) scale(.1)`,
            opacity: 0,
          },
        ],
        { duration: 350 + Math.random() * 200, fill: 'forwards' },
      );
    }
  }
  function number(x, c, label) {
    effect('damage', x, 42, c, label).animate(
      [
        { opacity: 0, translate: '0 15px' },
        { opacity: 1, translate: '0 0', offset: 0.2 },
        { opacity: 1, offset: 0.8 },
        { opacity: 0, translate: '0 -35px' },
      ],
      { duration: 750, fill: 'forwards' },
    );
  }
  async function shoot(back, colour) {
    const from = back ? 81 : 19,
      to = 100 - from,
      dir = back ? -1 : 1;
    field
      .querySelector(back ? '.rival' : '.playerSide')
      .animate(
        [
          { translate: '0 0' },
          { translate: -dir * 8 + 'px 0', offset: 0.25 },
          { translate: dir * 26 + 'px -10px', offset: 0.49 },
          { translate: '0 0' },
        ],
        { duration: 420 },
      );
    fx('tap');
    await pause(155);
    for (let j = 0; j < 8; j++) {
      const bolt = effect('magic', from, 56, colour);
      const size = 1 - j * 0.1;
      bolt.animate(
        [
          { left: from + '%', transform: 'scale(' + size + ')' },
          { top: '38%', offset: 0.5 },
          { left: to + '%', top: '56%', transform: 'scale(' + size + ')' },
        ],
        { duration: 365, delay: j * 13, fill: 'both' },
      );
    }
    await pause(370);
    field.querySelectorAll('.magic').forEach((el) => el.remove());
    burst(to, 56, colour);
    field
      .querySelector(back ? '.playerSide' : '.rival')
      .animate(
        [
          { filter: 'brightness(3)', translate: dir * 15 + 'px 0' },
          { translate: -dir * 4 + 'px 0' },
          { translate: '0 0' },
        ],
        { duration: 290 },
      );
  }
  try {
    if (reduce) {
      fx(loss && !hit ? 'wrong' : 'win');
      return;
    }
    field.scrollIntoView({ block: 'nearest' });
    if (hit) {
      const colour = spells[i][3];
      if (i === 1 && run.enemy)
        effect('ward', 19, 57, colour).style.backgroundImage = `url(${townArt.ward()})`;
      if (gain) {
        burst(19, 60, colour);
        number(19, colour, '+' + gain);
        change('heroHP', run.hp + loss, 100);
      }
      await shoot(false, colour);
      fx('win');
      number(81, '#ffe397', '−' + hit);
      change('foeHP', run.enemy, run.max);
      if (!run.enemy)
        field
          .querySelector('.rival')
          .animate([{ opacity: 1 }, { opacity: 0, scale: '.3', translate: '0 -30px' }], {
            duration: 530,
            fill: 'forwards',
          });
      await pause(280);
    }
    if (run.enemy) {
      await shoot(true, '#eb8aff');
      fx(loss ? 'wrong' : 'win');
      change('heroHP', run.hp, 100);
      number(19, loss ? '#ffc3cb' : '#85eaff', loss ? '−' + loss : 'Block!');
    }
    await pause(635);
  } finally {
    busy = false;
    play();
    if (!ok && run.hp) game.querySelector('.retry')?.scrollIntoView({ block: 'nearest' });
  }
}
