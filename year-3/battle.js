// Winning a turn unlocks exactly one spell. Persist its result before playing effects.
const rivals = [7, 9, 8, 10, 5, 11];
const fullAttack = { name: 'Full attack', power: 24, block: 0, colour: '#ffae65' };
const attacks = () => buddy() < 0 ? [fullAttack] : [fullAttack, wordlings[buddy()].move];
const moveStats = (move) => `${move.power} damage · ${move.block}% block`;
// Preview and resolve with the same rounding. Honour a shield already earned in an old save.
function impact(move) {
  const hit = Math.min(run.enemy, move.power);
  const incoming = hit === run.enemy ? 0 : returnHit();
  const blocked = run.guard ? incoming : Math.round(incoming * move.block / 100);
  return { hit, blocked, loss: Math.min(run.hp, incoming - blocked) };
}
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
 <div class="field ${run.enemy ? '' : 'clear'} ${buddy() < 0 ? '' : 'team'}"><canvas class="backdrop" aria-hidden="true"></canvas>
 ${fighter('playerSide', 'hero', S.hero)}
 ${fighter('helper', 'pal', pet())}
 ${buddy() < 0 ? '' : '<div class="fighter ally" style="--w:24;--h:24">' + wildArt.image(buddy(), 2) + '</div>'}
 ${run.guard ? '<div class="guardFlag">Next hit blocked</div>' : ''}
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
      `<div class="outcome" role="status">${esc(run.cast)}
       ${run.example ? `<div class="moveExample">${wildArt.image(run.example.id)}<span>${esc(run.example.text)}</span></div>` : ''}</div>
       <div class="actions">${btn('forward', (run.enemy ? 'Next question' : minor() ? 'Back to exploring' : 'Claim reward') + icon('right'), 'primary')}</div>`
    );
  const w = wordlings[buddy()];
  const moves = attacks().map((move, i) => {
    const { hit, loss } = impact(move);
    const preview = hit === run.enemy ? 'Finishing hit!' : loss === run.hp ? 'You’ll need to revive' : 'You lose ' + loss + ' HP';
    return btn('cast' + i, `${i === 0 ? palIcon() : wildArt.image(buddy())}<b>${move.name}</b>
      <span>${moveStats(move)}</span><em>${preview}</em>`, 'spell', `style="--tone:${move.colour}"`);
  });
  return note + `<div class="spellTitle"><h3>Choose a skill</h3>
    <small>${run.guard ? 'Your shield will stop the next hit.' : foeName() + ' hits back for ' + returnHit() + ' HP if still standing.'}</small></div>
    <div class="spellGrid">${moves.join('')}</div>
    <div class="battleTeam">${w ? w.name + ' · ' + w.skill : friends().length ? 'Bring a Wordling for another attack.' : 'Befriend a Wordling to attack and block together.'}
      ${friends().length ? btn('switchBuddy', w ? 'Change Wordling' : 'Choose Wordling') : ''}</div>`;
}
function battleTeam() {
  if (!ok || run.cast || !run.hp) return;
  pop('Choose a Wordling', `<p>Each friend attacks and blocks part of the hit. ${esc(S.nick)} keeps Full attack.</p>
    <div class="stack">${wordlings.map((w, i) => hearts(w) === 2
      ? `<button class="specimen" data-index="${i}" aria-pressed="${i === buddy()}">
        ${wildArt.image(i)}<span>${w.name}<small>${w.skill}</small></span>
        <span>${w.move.name}<small>${moveStats(w.move)}</small></span></button>` : '').join('')}</div>`);
  for (const el of modal.querySelectorAll('[data-index]')) el.onclick = () => chooseBuddy(+el.dataset.index);
}
function restPanel() {
  return `<div class="outcome">Time to rest! ${esc(partnerName())} can bring you back with full HP. Your progress is safe.</div><div class="actions">${btn('rest', partnerPic() + ' Revive', 'primary hint')}</div>`;
}
function recover() {
  if (run.hp !== 0) return;
  run.hp = 100;
  save();
  fx('win');
  play();
}
function cast(i) {
  const move = attacks()[i];
  if (!ok || run.cast || !run.hp || !move) return;
  const { hit, blocked, loss } = impact(move);
  const example = move.examples?.[run.at % move.examples.length];
  run.example = example && { id: buddy(), text: example[1] };
  run.enemy -= hit;
  run.hp -= loss;
  run.guard = false;
  const response = !run.enemy
    ? foeName() + ' defeated!'
    : (blocked ? 'Blocked ' + blocked + '. ' : '') + 'You lost ' + loss + ' HP.';
  run.cast = move.name + ' dealt ' + hit + ' damage. ' + response;
  save();
  animateTurn(i, hit, loss, example?.[0]);
}
const pause = (ms) => new Promise((done) => setTimeout(done, ms));
async function animateTurn(i, hit, loss, word) {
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
    const actor = field.querySelector(back ? '.rival' : i === 1 ? '.ally' : '.helper');
    const from = ((actor.offsetLeft + actor.offsetWidth / 2) / field.clientWidth) * 100,
      to = back ? 19 : 81,
      dir = back ? -1 : 1;
    actor.animate(
        [
          { translate: '0 0' },
          { translate: -dir * 8 + 'px 0', offset: 0.25 },
          { translate: dir * 26 + 'px -10px', offset: 0.49 },
          { translate: '0 0' },
        ],
        { duration: 420 },
      );
    fx('tap');
    if (!back && word) {
      effect('moveWord', from, 25, colour, word).animate([
        { left: from + '%', top: '29%' },
        { left: '62%', top: '16%', offset: 0.4 },
        { left: '77%', top: '30%', opacity: 1, offset: 0.8 },
        { left: '79%', top: '40%', opacity: 0 },
      ], { duration: 750, fill: 'forwards' });
    }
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
    const colour = attacks()[i]?.colour || '#80efbc';
    if (run.enemy && (i === 1 || !loss)) {
      effect('ward', 19, 57, colour).style.backgroundImage = `url(${townArt.ward()})`;
      if (!hit) field.querySelector('.ally')?.animate([{ translate: '0 0' }, { translate: '0 -16px' }, { translate: '0 0' }], 390);
    }
    if (hit) {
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
