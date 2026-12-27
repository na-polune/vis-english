'use strict';
const $ = (id) => document.getElementById(id),
  game = $('game'),
  modal = $('popup'),
  music = $('music');
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const pictures = [
  'Frost',
  'Ember',
  'Moon',
  'Crystal',
  'Snow Fox',
  'Fire Drake',
  'Moon Owl',
  'Snow Puff',
  'Frost Wolf',
  'Flame Dragon',
  'Star Owl',
  'Shadow King',
  'Explorer',
  'Ranger',
  'Mage',
  'Chest',
];
const art = (i, css = '') =>
  `<img draggable="false" class="sprite ${css}" alt="${pictures[i]}" src="assets/${i}.webp">`;
const paths = {
  sound: 'M3 9v6h4l5 4V5L7 9H3 M16 8q4 4 0 8 M19 4q8 8 0 16',
  mute: 'M3 9v6h4l5 4V5L7 9H3 M16 9l6 6 M16 15l6-6',
  full: 'M4 9V4h5 M15 4h5v5 M20 15v5h-5 M9 20H4v-5',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  chart: 'M4 20V9m7 11V4m7 16V12',
  close: 'M5 5l14 14M5 19L19 5',
  right: 'M5 12h14M13 5l7 7-7 7',
  back: 'M19 12H5m7-7-7 7 7 7',
  map: 'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3V5M9 2v17m6-14v17',
  home: 'M2 11L12 3l10 8M5 9v12h14V9M10 21v-7h4v7',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  check: 'M4 12l5 5L20 6',
  star: 'M12 2L15 9 22 9 16.5 14 18 21 12 17 6 21 7.5 14 2 9 9 9Z',
  play: 'M6 4v16l13-8Z',
  pack: 'M4 21V10a8 8 0 0 1 16 0v11H4z M8 21v-8h8v8 M10 8h4',
};
const icon = (n) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" fill="${n === 'play' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[n]}"/></svg>`;
const btn = (id, label, css = '', att = '') =>
  `<button type="button" data-do="${id}" class="${css}" ${att}>${label}</button>`;
const ib = (id, name, label) => btn(id, icon(name), 'ib', `aria-label="${label}" title="${label}"`);
const key = 'winter-void.v1',
  heroNames = ['Pip', 'Ash', 'Lumi'];
function blank() {
  return {
    hero: 0,
    name: '',
    egg: 0,
    nick: '',
    done: [],
    miss: [],
    answers: {},
    runs: 0,
    story: ['', '', ''],
    poem: '',
    approved: false,
    side: [],
    active: null,
  };
}
let S = blank(),
  local = true,
  muted = true,
  screen = 'home',
  draft = blank(),
  run = null,
  picked = [],
  feedback = '',
  wrong = false,
  ok = false,
  timer;
try {
  const raw = localStorage.getItem(key);
  if (raw) S = JSON.parse(raw);
  muted = localStorage.getItem('void.audio') !== 'on';
} catch {
  local = false;
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(S));
  } catch {
    local = false;
    toast('Saving is off. Keep this tab open to continue.');
  }
}
function toast(s) {
  (modal.open ? modal : document.body).append($('notice'));
  $('notice').textContent = s;
  clearTimeout(timer);
  timer = setTimeout(() => ($('notice').textContent = ''), 3200);
}
const getQ = () => all[run.ids[run.at]],
  mix = (a) => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
const crystals = () => S.done.filter((v) => v < 5).length;
const xp = () =>
  Object.values(S.answers).filter((a) => a.solved).length * 10 +
  S.done.length * 25 +
  (S.chests?.length || 0) * 15 +
  S.side.length * 15 +
  (S.runner ? 30 : 0) +
  (S.approved ? 50 : 0);
const rank = () => ['F', 'E', 'D', 'C', 'B', 'A', 'S'][S.done.length];
const pet = () => S.egg + (crystals() >= 4 ? 8 : crystals() ? 4 : 0);
function audioStart() {
  if (!muted && !document.hidden) {
    music.volume = 0.34;
    music.play().catch(() => {});
  } else music.pause();
}
document.addEventListener('visibilitychange', audioStart);
let ctx;
function fx(type) {
  if (muted || !window.AudioContext) return;
  ctx ??= new AudioContext();
  const o = ctx.createOscillator(),
    g = ctx.createGain(),
    t = ctx.currentTime;
  o.type = type === 'wrong' ? 'triangle' : 'sine';
  o.frequency.setValueAtTime(type === 'wrong' ? 260 : 520, t);
  o.frequency.exponentialRampToValueAtTime(
    type === 'wrong' ? 100 : type === 'win' ? 1800 : 820,
    t + 0.12,
  );
  g.gain.setValueAtTime(0.06, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.27);
  o.connect(g).connect(ctx.destination);
  o.start();
  o.stop(t + 0.3);
}
function topBar() {
  const audio = ib('audio', muted ? 'mute' : 'sound', muted ? 'Turn sound on' : 'Mute sound');
  const full = document.fullscreenEnabled ? ib('full', 'full', 'Toggle full screen') : '';
  let nav =
    screen === 'home'
      ? '<span></span>'
      : screen === 'map' ||
          screen === 'rush' ||
          screen === 'play' ||
          screen === 'explore' ||
          screen === 'reward' ||
          screen === 'writing'
        ? `<div class="player">${ib(screen === 'map' ? 'home' : 'map', screen === 'map' ? 'home' : 'map', screen === 'map' ? 'Title screen' : 'World map')}${art(12 + S.hero)}<div><b>${esc(S.name)}</b><small>Rank ${rank()} · ${xp()} XP</small></div></div><div class="items">${art(3)} ${crystals()} / 5 ${ib('pack', 'pack', 'My collection')}${ib('book', 'book', 'Adventure book')}</div>`
        : ib('home', 'back', 'Title screen');
  $('bar').innerHTML = nav + `<div class="tools">${audio}${full}</div>`;
}
function view(next, markup, focus = true) {
  leaveTrail?.();
  screen = next;
  document.body.dataset.scene = next;
  topBar();
  game.innerHTML = markup;
  if (focus) {
    game.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}
function pop(title, body) {
  document.body.append($('notice'));
  modal.innerHTML = `<div class="modalTop"><h2 id="modalTitle">${title}</h2>${ib('close', 'close', 'Close')}</div>${body}`;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function home() {
  view(
    'home',
    `<div class="hero"><div class="over"><span></span>THE<span></span></div><h1>WINTER<br><em>VOID</em></h1>
 <div class="episode">The Lost Crystals</div>
 <div class="menu">${btn(S.name ? 'resume' : 'new', icon('play') + (S.name ? 'Continue' : 'Start adventure'), 'primary big')}
 ${btn('help', icon('book') + 'How to play', 'big ghost')}</div></div>
 <footer><span>YEAR 3 <i>✦</i> MICHAELMAS ENGLISH</span>${btn('parent', icon('chart') + 'Parent report', 'plain')}</footer>`,
  );
}
function help() {
  pop(
    'How to play',
    `<p>The Shadow King has taken five crystals and frozen the village. You and Leo must bring the light back!</p>
 <h3>1. Choose a hero and an egg</h3><p>Your egg hatches after Snow Village. Recover four crystals to see your companion evolve.</p>
 <h3>2. Explore a place</h3><p>Tap the ground to walk, or use the arrow keys or WASD. Tap a character to walk over or press E nearby. Start at the gold !, collect both matching scrolls and win two little battles. Return to your friend to unlock the boss portal.</p><p> Tap words, put tiles in order and uncover clues. Try again whenever you like. A hint never costs you XP. Tap the star on the map for a Word rush jumping game.</p>
 <h3>3. Battle</h3><p>Answer correctly to choose a skill. Get the monster to 0 HP to win! Fireball hits hardest. Ice shield stops the next counterattack. Life leaf heals you. The first miss on a question costs 16 HP. You can always try again or revive for free.</p><h3>4. Tell your own tale</h3><p>Defeat the Shadow King. Write your ending in the adventure book and read it to a grown-up.</p>
 <p>Progress saves on this browser. Use a nickname. Avoid private details. Use Tab and Enter or tap to play.</p>
 ${btn('close', 'Got it', 'primary')}`,
  );
}
function setup(step = 0) {
  let egg = step === 1;
  view(
    'setup',
    `<section class="pane setup"><div class="tag">STEP ${step + 1} OF 2</div>
 <h2>${egg ? 'Choose a magic egg' : 'Choose your hero'}</h2><p>${egg ? 'Find a crystal to hatch your companion.' : 'Your friend Leo needs help saving Snow Village.'}</p>
 <div class="choices">${[0, 1, 2].map((v) => btn((egg ? 'egg' : 'hero') + v, art(v + (egg ? 0 : 12)) + '<strong>' + pictures[v + (egg ? 0 : 12)] + '</strong>', (egg ? draft.egg : draft.hero) === v ? 'selected' : '', `aria-pressed="${(egg ? draft.egg : draft.hero) === v}"`)).join('')}</div>
 <label>${egg ? 'Companion name' : 'Hero nickname'}<input id="nickname" maxlength="14" autocomplete="off" placeholder="${egg ? ['Flurry', 'Spark', 'Nova'][draft.egg] : heroNames[draft.hero]}" value="${esc(egg ? draft.nick : draft.name)}"></label>
 <div class="actions">${egg ? btn('prev', 'Back') : ''}${btn(egg ? 'begin' : 'next', egg ? 'Enter the village' : 'Choose an egg', 'primary')}</div></section>`,
  );
  $('nickname').oninput = (e) => (draft[egg ? 'nick' : 'name'] = e.target.value);
  $('nickname').onkeydown = (e) => {
    if (e.key === 'Enter') action(egg ? 'begin' : 'next');
  };
}
function map() {
  const next = crystals(),
    win = S.done.includes(5) && !S.active;
  const hint = win
    ? 'The village is safe!'
    : S.active
      ? 'Continue your quest'
      : next
        ? 'Next stop'
        : 'Begin here';
  view(
    'map',
    `<div class="mapwrap"><div class="world">${quests
      .map(([name, topic, story, x, y], i) => {
        const cleared = S.done.includes(i),
          locked = i > next;
        return btn(
          'quest' + i,
          `<b>${cleared ? icon('check') : locked ? icon('lock') : i + 1}</b><span>${name}</span>`,
          'pin ' + (cleared ? 'cleared' : locked ? 'locked' : 'current'),
          `style="--x:${x}%;--y:${y}%" aria-label="${name} ${locked ? 'locked' : cleared ? 'replay' : 'play'}"`,
        );
      })
      .join('')}</div></div>
 <div class="mapFoot">${art(pet(), 'bob')}<div><small>${hint}</small><strong>${win ? 'Your adventure book' : quests[S.active?.stage ?? next][0]}</strong></div>
 ${btn(win ? 'book' : S.active ? 'resume' : 'quest' + next, (win ? 'Open book' : S.active ? 'Resume' : 'Play') + icon('right'), 'primary')}
 ${btn('rush', icon('star') + '<span>Word rush</span>', 'quick', 'aria-label="Word rush arcade"')}
 ${btn('parent', icon('chart'), 'ib', 'aria-label="Parent report" title="Parent report"')}</div><p class="swipe">Swipe the map to explore. Try the star for Word rush!</p>`,
  );
  const wrap = game.querySelector('.mapwrap');
  const centreMap = () => {
    wrap.scrollLeft =
      (quests[S.active?.stage ?? next][3] / 100) * wrap.scrollWidth - wrap.clientWidth / 2;
  };
  centreMap();
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(() => {
      if (!wrap.isConnected) observer.disconnect();
      else centreMap();
    });
    observer.observe(wrap);
  }
}
function intro(i) {
  if (i > crystals()) return toast('Find the crystal at ' + quests[crystals()][0] + ' first.');
  if (S.active?.stage === i) return resume();
  let [name, topic, story] = quests[i];
  pop(
    name,
    `<div class="intro">${art(rivals[i], 'bob')}<h3>${topic}</h3><p>${story}</p><p class="micro">Find ${missions[i][0]} under the gold ! and take a quest. Collect two scrolls and beat two monsters to unlock the boss.</p>
 ${S.active ? '<p>Starting here will replace your current round. Your crystals and learning record stay safe.</p>' : ''}
 ${btn('start' + i, S.done.includes(i) ? 'Play again' : 'Explore', 'primary')}</div>`,
  );
}
function start(stage) {
  const ids = drawRound(stage);
  beginTrail(stage, ids);
}
function fresh() {
  const q = getQ(),
    idx = q.options.map((_, k) => k);
  run.order = ['pick', 'build'].includes(q.type) ? mix(idx) : idx;
  if (q.type === 'build' && run.order.join() === idx.join()) run.order.reverse();
  run.failed = false;
  run.help = false;
  run.solved = false;
  run.cast = '';
  resetPlay();
  save();
}
function resetPlay() {
  prepareBattle();
  picked = [];
  ok = run.solved;
  feedback = ok ? getQ().why : '';
  wrong = false;
  if (run.failed && !ok) {
    wrong = true;
    feedback = 'Try again. ' + getQ().hint;
  }
  play();
}
function resume() {
  if (S.active) {
    run = S.active;
    if (run.trail?.encounter === null) return explore();
    resetPlay();
  } else map();
}
function play(keep = false) {
  const q = getQ(),
    { stage, at } = run,
    build = q.type === 'build',
    one = q.type === 'pick',
    reading = q.type === 'evidence';
  let phrase = picked.map((k) => q.options[k]).join(q.skill === 'Spelling' ? '' : ' ');
  const options = run.order
    .map((k) =>
      btn(
        'tile' + k,
        esc(q.options[k]),
        picked.includes(k) ? 'chosen' : '',
        `aria-pressed="${picked.includes(k)}" ${build && picked.includes(k) ? 'disabled' : ''}`,
      ),
    )
    .join('');
  let head = `<div class="questTop"><div><small>${quests[stage][0]}</small><h2>${run.trail ? (minor() ? 'Monster battle' : 'Boss battle') : stage === 5 ? 'Final battle' : quests[stage][1]}</h2></div><div class="tag">Turn ${at + 1 - (run.trail?.first || 0)}</div></div>`;
  const wrongCount = run.failed;
  if (ok || !run.hp) {
    view(
      'play',
      `<section class="pane quest success">${head}${arena()}${ok ? skillPanel() : restPanel()}</section>`,
    );
    return;
  }
  let choices = `<div class="tiles ${q.type} ${q.options.some((o) => o.length > 27) ? 'long' : ''} ${q.skill === 'Spelling' ? 'letters' : ''}">${options}</div>`;
  view(
    'play',
    `<section class="pane quest">${head}
 ${arena()}${q.diary && !reading ? '<blockquote>' + (q.passage || diary).join(' ') + '</blockquote>' : ''}
 <h3 class="prompt">${esc(q.prompt)}</h3>
 ${build ? `<div class="assembly"><b>${esc(phrase) || 'Tap the tiles in order'}</b>${btn('undo', 'Undo', '', picked.length ? '' : 'disabled')}</div>` : ''}
 ${choices}
 <div class="reaction ${wrong ? 'retry' : ''}" role="status">${esc(feedback || (wrongCount ? q.hint : one ? 'Choose one answer.' : build ? 'Build your answer, then check it.' : 'Select ' + q.answer.length + (reading ? ' line' : ' word') + (q.answer.length > 1 ? 's.' : '.')))}</div>
 <div class="actions">${btn('hint', art(pet()) + 'Hint', 'hint') + (one ? '' : btn('check', 'Check answer', 'primary', picked.length ? '' : 'disabled'))}</div>
 </section>`,
    !keep,
  );
  if (keep && wrong) game.querySelector('.reaction').scrollIntoView({ block: 'nearest' });
}
function check() {
  if (ok || !picked.length || busy) return;
  const q = getQ(),
    id = run.ids[run.at],
    stat = (S.answers[id] ??= { tries: 0, first: 0, solved: 0, help: 0 });
  ok =
    q.type === 'build'
      ? picked.map((k) => q.options[k]).join('|') === q.options.join('|')
      : picked.length === q.answer.length && q.answer.every((k) => picked.includes(k));
  const firstMiss = !ok && !run.failed;
  if (!run.failed) {
    stat.tries++;
    if (run.help) {
      stat.help++;
      if (!S.miss.includes(id)) S.miss.push(id);
    }
    if (ok && !run.help) stat.first++;
  }
  if (ok) {
    stat.solved++;
    run.solved = true;
    feedback = q.why;
    wrong = false;
    if (!run.failed && !run.help) S.miss = S.miss.filter((x) => x !== id);
    fx('win');
  } else {
    if (!S.miss.includes(id)) S.miss.push(id);
    run.failed = true;
    wrong = true;
    feedback = 'Try again. ' + q.hint;
    picked = [];
  }
  if (firstMiss) {
    const loss = Math.min(16, run.hp);
    run.hp -= loss;
    save();
    return animateTurn(-1, 0, 0, loss);
  }
  save();
  play(true);
}
function forward() {
  if (!ok || !run || !run.cast || !run.hp) return;
  if (run.enemy) {
    if (++run.at === run.ids.length) run.ids.push(extraQuestion());
    return fresh();
  }
  if (minor()) return finishMinor();
  let i = run.stage,
    first = !S.done.includes(i);
  (S.lastTurns ??= {})[i] = run.ids.slice(0, run.at + 1);
  if (first) S.done.push(i);
  S.active = null;
  run = null;
  save();
  fx('win');
  let title = first
    ? [
        'Your egg hatched!',
        'The dragon retreats!',
        'The cave opens!',
        'Your companion evolved!',
        'The castle is open!',
        'The village is free!',
      ][i]
    : 'Quest complete!';
  view(
    'reward',
    `<section class="pane reward"><div class="tag">${i < 5 ? 'CRYSTALS · ' + crystals() + ' / 5' : 'SHADOW KING DEFEATED'}</div>
 <h2>${title}</h2><div class="reveal">${art(pet())}</div><h3>${esc(S.nick)} the ${pictures[pet()]}</h3>
 <p>${first ? 'Rank ' + rank() + ' · +25 XP' : 'Your practice is saved.'} ${i === 5 ? 'Tell the story of your adventure.' : 'Your companion can help you with hints.'}</p>
 <div class="actions">${btn('pack', 'Collection')}${btn(i === 5 ? 'story' : 'map', i === 5 ? 'Write my ending' : 'World map', 'primary')}</div></section>`,
  );
}
function pack() {
  pop(
    'My collection',
    `<div class="intro">${art(pet(), 'bob')}<h3>${esc(S.nick)} · ${pictures[pet()]}</h3>
 <p>${!crystals() ? 'Hatch this egg in Snow Village.' : crystals() < 4 ? 'Reach four crystals to evolve.' : 'Your companion has evolved!'}</p></div>
 <div class="loot">${quests
   .slice(0, 5)
   .map(([n], i) => `<div class="${S.done.includes(i) ? '' : 'unfound'}">${art(3)}${n}</div>`)
   .join('')}</div>
 <h3>Badges</h3><p>${[crystals() ? 'Egg keeper' : '', crystals() >= 4 ? 'Beast tamer' : '', S.done.includes(5) ? 'King breaker' : '', S.approved ? 'Storyteller' : '', S.runner ? 'Word runner' : '', S.side.length === 4 ? 'Bookworm' : ''].filter(Boolean).join(' · ') || 'Your first badge is waiting in the village.'}</p>
 ${btn('book', 'Open adventure book', 'primary')}`,
  );
}
const activities = [
  [
    'Read aloud',
    'Pick a page from Charlie and the Chocolate Factory or another favourite book. Read it to someone. Recommend it in a full sentence with a reason.',
  ],
  [
    'Feelings',
    'Act out a frightened explorer without saying “scared”. Ask someone to guess. Tell them what the explorer is thinking.',
  ],
  [
    'Handwriting',
    'On paper, copy “The snowman held a tiny silver key.” Check spaces, tall letters and letters below the line. Circle your clearest word. Write your own sentence.',
  ],
  [
    'Acrostic',
    'Write a CAKE poem. Start the lines with C, A, K and E. Fit sight, sound, smell, touch and taste into four lines. Read it aloud.',
  ],
];
function reviewNote(q) {
  const context = q.diary
    ? (q.passage || diary).join(' ')
    : q.type === 'hunt'
      ? q.options.join(' ')
      : '';
  return (context ? '<p>' + esc(context) + '</p>' : '') + '<p>' + esc(q.why) + '</p>';
}
function book() {
  const words = Object.keys(S.answers).filter((i) => S.answers[i].solved);
  pop(
    'Adventure book',
    `<h3>Campfire activities</h3><p>Try these off the map with a grown-up. Each earns 15 XP once.</p>
 <div class="stack">${activities.map(([t], i) => btn('activity' + i, t + (S.side.includes(i) ? icon('check') : icon('right')))).join('')}
 ${btn('story', 'My three-paragraph story ' + icon('book'), 'primary')}</div>
 <h3>My word book · ${words.length}</h3>${words.length ? words.map((i) => `<details><summary>${all[i].skill} · ${esc(all[i].prompt.split('\n')[0])}</summary>${reviewNote(all[i])}</details>`).join('') : '<p>Solve a challenge to collect your first word note.</p>'}`,
  );
}
function activity(i) {
  const [t, description] = activities[i];
  pop(
    t,
    `<p>${description}</p>${i === 3 ? '<textarea id="poem" rows="5" maxlength="1500" aria-label="My poem" placeholder="C…&#10;A…&#10;K…&#10;E…">' + esc(S.poem) + '</textarea>' : ''}
 <div class="actions">${btn('book', 'Back')}${S.side.includes(i) ? 'Complete!' : btn('mark' + i, 'I did it', 'primary')}</div>`,
  );
  if (i === 3)
    $('poem').oninput = (e) => {
      S.poem = e.target.value;
      save();
    };
}
const storyLabels = [
  'Beginning · What did you and Leo set out to do?',
  'Middle · What went wrong? How did you feel?',
  'Ending · What choice changed everything?',
];
function writing() {
  view(
    'writing',
    `<section class="pane writing"><h2>My adventure</h2><p>Write in your own words. Save a surprise for the last paragraph!</p>
 ${storyLabels.map((t, i) => `<label>${t}<textarea rows="3" maxlength="4000" id="part${i}">${esc(S.story[i])}</textarea></label>`).join('')}
 <small id="count"></small><div class="actions">${btn('download', 'Save text file')}${btn('review', 'Read together', 'primary')}</div></section>`,
  );
  function count() {
    $('count').textContent =
      S.story.join(' ').split(/\s+/).filter(Boolean).length +
      ' words · ' +
      (local ? 'Saved on this device' : 'Download a copy to keep');
  }
  S.story.forEach(
    (_, i) =>
      ($('part' + i).oninput = (e) => {
        S.story[i] = e.target.value;
        S.approved = false;
        save();
        count();
        topBar();
      }),
  );
  count();
}
function review() {
  if (S.story.some((s) => !s.trim())) return toast('Add something to all three paragraphs first.');
  pop(
    'Read together',
    `<article>${S.story.map((s) => '<p>' + esc(s) + '</p>').join('')}</article><h3>For a grown-up</h3>
 ${['I can follow the beginning, problem and ending.', 'I can tell how someone feels.', 'We found a vivid verb or a comparison.', 'We checked capitals and punctuation.'].map((t) => '<label class="tick"><input type="checkbox"> ' + t + '</label>').join('')}
 <div class="actions">${btn('close', 'Edit')}${S.approved ? 'Story approved!' : btn('approve', 'Award story badge', 'primary')}</div>`,
  );
}
function parent() {
  const scores = {};
  for (const [id, a] of Object.entries(S.answers)) {
    const k = all[id].skill,
      v = (scores[k] ??= { n: 0, first: 0, help: 0 });
    v.n += a.tries;
    v.first += a.first;
    v.help += a.help;
  }
  pop(
    'Parent report',
    `<p>${S.name ? esc(S.name) + ' · ' + xp() + ' XP · ' + crystals() + ' of 5 crystals' : 'Start the adventure to record progress.'}</p>
 ${
   Object.keys(scores).length
     ? `<table><thead><tr><th>Skill</th><th>First try</th><th>Hints</th></tr></thead><tbody>${Object.entries(
         scores,
       )
         .map(([k, a]) => `<tr><td>${k}</td><td>${a.first} / ${a.n}</td><td>${a.help}</td></tr>`)
         .join('')}</tbody></table>`
     : ''
 }
 <p class="micro">First try counts correct answers without a hint. Each round counts once per question, including replays. The Hints column counts help before the first answer. Writing is reviewed together.</p>
 <h3>Practise next · ${S.miss.length}</h3>
 ${S.miss.map((id) => '<details><summary>' + esc(all[id].prompt) + '</summary>' + reviewNote(all[id]) + '</details>').join('') || '<p>No questions waiting for another try.</p>'}
 ${S.name ? '<p>Replay a place to practise. A correct first try clears a question here. The final battle favours tricky questions.</p>' + btn('story', S.approved ? 'View approved story' : 'Review writing') : ' '}
 <p class="micro">${local ? 'This save is stored in this browser only.' : 'Local storage is unavailable.'} No accounts or tracking. Download the writing before you reset.</p>
 ${S.name ? btn('reset', 'Reset adventure', 'danger') : ''}`,
  );
}
function action(id) {
  if (busy) return;
  if (id === 'close') return modal.close();
  if (id === 'audio') {
    muted = !muted;
    try {
      localStorage.setItem('void.audio', muted ? 'off' : 'on');
    } catch {}
    audioStart();
    topBar();
    return;
  }
  if (id === 'full') {
    (document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen()
    ).catch(() => toast('Full screen is unavailable.'));
    return;
  }
  audioStart();
  if (id === 'help') return help();
  if (id === 'parent') return parent();
  if (id === 'book') return book();
  if (id === 'pack') return pack();
  if (id === 'review') return review();
  if (id === 'approve') {
    if (modal.querySelector('input:not(:checked)')) return toast('Check each item together first.');
    S.approved = true;
    save();
    modal.close();
    topBar();
    fx('win');
    toast('Storyteller badge earned!');
    return;
  }
  if (id === 'reset')
    return pop(
      'Start over?',
      `<p>This clears the hero, progress and writing saved in this browser. This cannot be undone.</p><div class="actions">${btn('close', 'Keep playing')}${btn('erase', 'Clear my save', 'danger')}</div>`,
    );
  if (id.startsWith('quest')) return intro(+id.slice(5));
  if (id.startsWith('activity')) return activity(+id.slice(8));
  if (id.startsWith('mark')) {
    const i = +id.slice(4);
    if (i === 3 && !/^c[^\n]+\na[^\n]+\nk[^\n]+\ne[^\n]+$/i.test(S.poem.trim()))
      return toast('Write four lines starting C, A, K and E.');
    if (!S.side.includes(i)) S.side.push(i);
    save();
    topBar();
    fx('win');
    return book();
  }
  modal.close();
  if (screen === 'explore' && (id === 'accept' || id === 'deliver' || id.startsWith('fight')))
    return questAction(id);
  if (id === 'erase') {
    run = null;
    S = blank();
    save();
    return home();
  }
  if (id === 'home') return home();
  if (id === 'new') {
    draft = blank();
    return setup();
  }
  if (id === 'resume') return resume();
  if (id === 'prev') return setup();
  if (id === 'next') {
    draft.name = draft.name.trim() || heroNames[draft.hero];
    return setup(1);
  }
  if (id === 'begin') {
    draft.nick = draft.nick.trim() || ['Flurry', 'Spark', 'Nova'][draft.egg];
    S = draft;
    save();
    map();
    return intro(0);
  }
  if (id.startsWith('hero')) {
    draft.hero = +id.slice(4);
    fx('tap');
    return setup();
  }
  if (id.startsWith('egg')) {
    draft.egg = +id.slice(3);
    fx('tap');
    return setup(1);
  }
  if (id === 'map') return map();
  if (id === 'rush') return rush();
  if (screen === 'rush') {
    if (id === 'left' || id === 'right') return move(id === 'left' ? -1 : 1);
    if (id === 'jump') return jump(wave.lane);
    if (id.startsWith('lane')) return jump(+id.slice(4));
  }
  if (id === 'story') return writing();
  if (id === 'download') {
    let a = document.createElement('a');
    a.href = URL.createObjectURL(
      new Blob(['The Winter Void\n\n' + S.story.join('\n\n') + '\n\n' + S.poem], {
        type: 'text/plain',
      }),
    );
    a.download = 'My Winter Void adventure.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    return;
  }
  if (id.startsWith('start')) return start(+id.slice(5));
  if (screen !== 'play') return;
  if (id === 'rest') return recover();
  if (!run.hp) return;
  if (id.startsWith('cast')) return cast(+id.slice(4));
  if (id === 'forward') return forward();
  if (ok) return;
  if (id === 'hint') {
    run.help = true;
    save();
    feedback = getQ().hint;
    wrong = false;
    return play(true);
  }
  if (id === 'undo') {
    picked.pop();
    return play(true);
  }
  if (id === 'check') return check();
  if (id.startsWith('tile')) {
    const k = +id.slice(4);
    if (getQ().type === 'pick') {
      picked = [k];
      return check();
    }
    if (picked.includes(k)) picked = picked.filter((v) => v !== k);
    else picked.push(k);
    wrong = false;
    feedback = '';
    fx('tap');
    play(true);
    const t = game.querySelector('[data-do="' + id + '"]');
    if (!t.disabled) t.focus({ preventScroll: true });
    else
      (
        game.querySelector('.tiles button:not(:disabled)') || game.querySelector('[data-do=check]')
      ).focus({ preventScroll: true });
  }
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-do]');
  if (b && !b.disabled) action(b.dataset.do);
});
modal.addEventListener('close', () => document.body.append($('notice')));
modal.addEventListener('click', (e) => {
  if (e.target === modal && e.clientX < modal.getBoundingClientRect().left) modal.close();
});
$('snow').innerHTML = Array.from(
  { length: 55 },
  () =>
    `<i style="left:${Math.random() * 100}%;animation-duration:${6 + Math.random() * 12}s;animation-delay:-${Math.random() * 18}s;opacity:${0.25 + Math.random() * 0.65}"></i>`,
).join('');
home();
