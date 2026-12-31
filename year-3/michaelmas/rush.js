// A separate, ungraded movement break. Each wave waits for a deliberate choice.
const lanes = [
  [
    'noun',
    'dragon fox lantern mitten castle river wizard scarf kitten feather'.split(' '),
    'Names a person, animal, place or thing.',
  ],
  [
    'adjective',
    'snowy ancient icy enormous gentle sparkling tiny wooden golden prickly'.split(' '),
    'Adds a detail to a noun.',
  ],
  [
    'verb',
    'whispered shivered leapt crept roared stumbled soared tiptoed hurried dashed'.split(' '),
    'Tells us what someone did.',
  ],
  [
    'adverb',
    'silently slowly carefully softly quickly bravely gently loudly suddenly fiercely'.split(' '),
    'Tells us how something happened.',
  ],
];
let wave;
function rush() {
  wave = { count: 0, order: mix([0, 1, 2, 3, 0, 1, 2, 3]), lane: 1 };
  waveStart();
}
function waveStart() {
  const type = wave.order[wave.count];
  wave.options = mix([type, ...mix([0, 1, 2, 3].filter((i) => i !== type)).slice(0, 2)]);
  wave.words = wave.options.map((i) => mix(lanes[i][1])[0]);
  wave.block = false;
  view(
    'rush',
    `<section class="pane rush"><div class="questTop"><h2>Word rush</h2><span class="tag">${wave.count} / 8</span></div>
 <h3>Catch ${type === 1 || type === 3 ? 'an' : 'a'} ${lanes[type][0]}!</h3>
 <p>${lanes[type][2]}</p><div class="tracks" style="--lane:${wave.lane}">
 ${wave.words.map((w, i) => btn('lane' + i, '<span>' + w + '</span>', 'trackBtn')).join('')}
 ${art(12 + S.hero, 'runner')}</div>
 <div class="actions">${ib('left', 'back', 'Move left')}${btn('jump', 'Jump!', 'primary')}${ib('right', 'right', 'Move right')}</div>
 <p id="rushWords" class="micro" role="status">Tap a word to leap, or use ← → and Space. Take your time.</p></section>`,
  );
}
function move(dir) {
  if (wave.block) return;
  wave.lane = (wave.lane + dir + 3) % 3;
  game.querySelector('.tracks').style.setProperty('--lane', wave.lane);
}
function jump(i) {
  if (wave.block) return;
  move(i - wave.lane);
  wave.block = true;
  const active = wave,
    runner = game.querySelector('.runner'),
    target = wave.order[wave.count];
  runner.classList.add('jump');
  setTimeout(() => {
    if (screen !== 'rush' || active !== wave) return;
    runner.classList.remove('jump');
    const hit = wave.options[i] === target;
    fx(hit ? 'win' : 'wrong');
    $('rushWords').textContent = hit
      ? 'Caught it! ' +
        wave.words[i] +
        ' is ' +
        (target === 1 || target === 3 ? 'an ' : 'a ') +
        lanes[target][0] +
        '.'
      : wave.words[i] + ' belongs to the ' + lanes[wave.options[i]][0] + ' group. Try again!';
    if (!hit) {
      wave.block = false;
      return;
    }
    game.querySelectorAll('.trackBtn')[i].classList.add('chosen');
    setTimeout(() => {
      if (screen !== 'rush' || active !== wave) return;
      if (++wave.count < 8) return waveStart();
      S.runner = true;
      save();
      view(
        'reward',
        `<section class="pane reward"><div class="tag">8 / 8</div><h2>Word runner!</h2><div class="reveal">${art(15)}</div><p>All eight words caught. Your badge is in your collection.</p><div class="actions">${btn('rush', 'Play again')}${btn('map', 'Back to town', 'primary')}</div></section>`,
      );
    }, 1100);
  }, 540);
}
document.addEventListener('keydown', (e) => {
  if (screen !== 'rush' || modal.open || e.repeat) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    move(e.key === 'ArrowLeft' ? -1 : 1);
  }
  if (e.code === 'Space' && document.activeElement === game) {
    e.preventDefault();
    jump(wave.lane);
  }
});
