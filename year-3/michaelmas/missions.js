// A pair of word clues per location. The first two words fit the clue.
// Only the shuffled order is shown to the player.
const missions = [
  [
    'Leo',
    'The lost lantern',
    'The storm blew out my lantern! Two words can light it again.',
    [0, 1],
    [
      [
        'Find two nouns',
        'lantern|bridge|softly|bright',
        'A noun names a thing, place, person or animal.',
      ],
      [
        'Find two adjectives',
        'golden|tiny|candle|quietly',
        'Which words could describe a lantern?',
      ],
    ],
  ],
  [
    'Fern',
    'A trail of footprints',
    'A dragon crossed my trail. Help me work out how it moved.',
    [2, 0],
    [
      [
        'Find two ways to move quietly',
        'tiptoe|creep|stomp|crash',
        'Imagine trying to sneak past a sleeping dragon.',
      ],
      [
        'Find two adverbs of manner',
        'slowly|silently|yesterday|dragon',
        'Which words answer the question “How did it move?”',
      ],
    ],
  ],
  [
    'Bram',
    'The echo lock',
    'The cave door only opens when the spellings are right.',
    [7, 1],
    [
      [
        'Find two days with capital letters',
        'Monday|Friday|sunday|tuesday',
        'Days of the week need a capital letter.',
      ],
      [
        'Find two correct plurals',
        'foxes|books|boxs|catz',
        'Add es after x. For book and cat, just add s.',
      ],
    ],
  ],
  [
    'Ivy',
    'The torn diary',
    'Someone tore a page out of my diary. Can you find the missing clues?',
    [4, 6],
    [
      [
        'Find both things in the bag',
        'key|map|pear|torch',
        '“I packed a key and a map. I left the pear and torch at home.”',
      ],
      [
        'Find both visitors',
        'owl|fox|mouse|bat',
        '“A fox and an owl came in. The mouse and the bat stayed outside.”',
      ],
    ],
  ],
  [
    'Poppy',
    'A secret recipe',
    'My recipe has lost two words. Help me put the senses back in the kitchen.',
    [5, 3],
    [
      ['Find two sounds', 'sizzle|crackle|silky|golden', 'Close your eyes. What could you hear?'],
      ['Find two flavours', 'sour|sweet|shiny|sticky', 'What can your tongue tell you?'],
    ],
  ],
  [
    'Orin',
    'The last spell',
    'The Shadow King has sealed the castle. Complete the spell to free the village.',
    [6, 7],
    [
      [
        'Find two words that rhyme with light',
        'night|bright|lit|late',
        'Listen to the end of each word.',
      ],
      [
        'Find two words that rhyme with snow',
        'glow|slow|now|new',
        'Say each word aloud. Does it end with the sound in go?',
      ],
    ],
  ],
];
const smallNames = [
  'Ice Jelly',
  'Dusk Bat',
  'Leaf Imp',
  'Coal Spark',
  'Page Ghost',
  'Ginger Guard',
  'Night Knight',
  'Stone Golem',
];
function beginTrail(stage, ids) {
  // Reserve the five review prompts for the Shadow King.
  if (stage === 5)
    ids = [...mix(pools.flat().filter((id) => !ids.includes(id))).slice(0, 4), ...ids];
  const past = (S.previousClues ??= {});
  const choices = missions[stage][4].map((_, k) => k).filter((k) => k !== past[stage]);
  past[stage] = mix(choices)[0] ?? 0;
  const t = {
    accepted: false,
    returned: false,
    found: [],
    won: [],
    order: mix([0, 1, 2, 3]),
    variant: past[stage],
    encounter: null,
  };
  run = S.active = { stage, ids, at: 0, hp: 100, trail: t };
  S.runs++;
  save();
  explore();
  speak();
}
const trail = () => run.trail;
const guideName = () => missions[run.stage][0];
const clue = () => missions[run.stage][4][trail().variant];
const mobID = (i) => missions[run.stage][3][i];
const minor = () => run?.trail?.encounter === 0 || run?.trail?.encounter === 1;
const taskDone = () => trail().won.length === 2 && trail().found.length === 2;
const trailPic = (n, alt = '') =>
  `<img draggable="false" class="sprite" alt="${esc(alt)}" src="assets/trail-${n}.webp">`;
function missionHint() {
  const t = trail();
  if (!t.accepted) return 'Talk to ' + guideName() + ' to start';
  if (t.returned) return 'Talk to ' + pictures[rivals[run.stage]];
  if (taskDone()) return 'Bring the words back to ' + guideName();
  if (t.found.length === 2) return 'Defeat the remaining monsters';
  return clue()[0];
}
function speak() {
  const t = trail(),
    [name, title, intro] = missions[run.stage];
  const completed = taskDone(),
    [goal, list, hint] = clue();
  const held = t.found.map((i) => list.split('|')[t.order[i]]).join(' · ');
  const lines = t.returned
    ? 'The boss has appeared! Follow the arrow and speak to ' + pictures[rivals[run.stage]] + '.'
    : completed
      ? 'You found both words and won both battles! I can open the portal and heal your team.'
      : intro;
  pop(
    title,
    `<div class="conversation">${trailPic(8 + run.stage)}<div><h3>${name}</h3><p>${lines}</p></div></div>
 ${!t.returned && !completed ? `<div class="clue"><h3>${goal}</h3><p>${hint}</p></div><p>Pick up the two right scrolls. Beat both monsters, then come back to me.</p>` : ''}
 ${held ? `<p class="gathered">${held}</p>` : ''}
 <div class="actions">${btn(t.returned ? 'close' : completed ? 'deliver' : 'accept', t.returned ? 'Let’s go!' : completed ? 'Open the portal' : t.accepted ? 'Keep exploring' : 'Accept quest', 'primary')}</div>`,
  );
}
const bossReach = 2.2;
const bossLines = [
  'You’ve lit Leo’s lantern! Can you find the right words to melt my snow?',
  'I heard your footsteps in the forest. Which verbs will you use to sneak past me?',
  'The cave echoes every word. Let me hear you spell them!',
  'I know every secret in this library. Can you find the clues in my stories?',
  'My recipe needs words you can taste, smell and hear. Will you help me mix them?',
  'Five crystals! Let’s see if you remember what you learned on the way here.',
];
function besideBoss() {
  const [x, y] = town.sites[run.stage][1];
  return trail().returned && Math.hypot(S.at[0] - x, S.at[1] - y) <= bossReach;
}
function visit(key) {
  const t = trail();
  if (key === 'boss' && besideBoss() && (t.encounter === null || t.encounter === 2)) {
    const paused = t.encounter === 2;
    pop(pictures[rivals[run.stage]],
      `<div class="conversation bossTalk">${pixelPic('boss', rivals[run.stage])}
       <div><h3>${quests[run.stage][1]}</h3><p>${paused ? 'Ready to finish our challenge? We can pick up where we left off.' : bossLines[run.stage]}</p></div></div>
       <div class="actions">${btn('close', 'Not yet')}${btn('fight2', paused ? 'Continue battle' : 'Start battle', 'primary')}</div>`);
    return;
  }
  if (t.encounter !== null) return;
  save();
  if (key === 'friend') return speak();
  if (key === 'treasure') {
    if (t.open) return;
    const bonus = !(S.chests ??= []).includes(run.stage);
    if (bonus) S.chests.push(run.stage);
    t.open = true;
    run.hp = 100;
    save();
    fx('win');
    explore();
    return pop(
      'Treasure found!',
      `<div class="intro">${art(15)}<h3>${bonus ? '+15 XP · ' : ''}Full health!</h3><p>A warm potion sparkles inside. Your HP is full.</p>${btn('close', 'Keep exploring', 'primary')}</div>`,
    );
  }
  if (key === 'gate') return toast('Portal locked. ' + missionHint() + '.');
  if (!t.accepted) return toast('Talk to ' + guideName() + ' first. Look for the gold !');
  const i = Number(key.at(-1));
  if (key.startsWith('mob') && !t.won.includes(i)) {
    const id = mobID(i);
    return pop(
      'Monster encounter',
      `<div class="intro">${pixelPic('foe', id)}<h3>${smallNames[id]} · 32 HP</h3><p>This monster hits back for 8 HP. Your Wordling can block part of the hit.</p><div class="actions">${btn('close', 'Walk away')}${btn('fight' + i, 'Fight', 'primary')}</div></div>`,
    );
  }
  if (key.startsWith('word') && !t.found.includes(i)) {
    const word = clue()[1].split('|')[t.order[i]];
    if (t.order[i] >= 2) {
      fx('wrong');
      return pop(
        'Look again',
        `<div class="clue"><h3>${word}</h3><p>${clue()[0]}. ${clue()[2]}</p></div><p>Try another scroll. You kept all your HP.</p><div class="actions">${btn('close', 'Try again', 'primary')}</div>`,
      );
    }
    t.found.push(i);
    save();
    fx('win');
    explore();
    toast('Collected “' + word + '” · ' + t.found.length + '/2');
  }
}
function questAction(id) {
  if (screen !== 'explore') return;
  const t = trail();
  if (id === 'accept') {
    t.accepted = true;
    save();
    fx('win');
    return explore();
  }
  if (id === 'deliver' && taskDone() && !t.returned) {
    t.returned = true;
    run.hp = 100;
    save();
    fx('win');
    explore();
    return toast('Full HP! Follow the arrow and talk to ' + pictures[rivals[run.stage]] + '.');
  }
  if (/^fight[012]$/.test(id)) {
    const i = Number(id[5]);
    if (i === 2) {
      if (!modal.open || !modal.querySelector('.bossTalk') || !besideBoss() || !taskDone()) return;
      modal.close();
      if (t.encounter === 2) {
        delete t.paused;
        save();
        return resetPlay();
      }
    }
    if (!t.accepted || t.encounter !== null || (i === 2 ? !t.returned : t.won.includes(i))) return;
    t.encounter = i;
    run.max = run.enemy = i === 2 ? (run.stage === 5 ? 100 : 80) : 32;
    t.first = run.at;
    fresh();
    if (i === 2 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      game.querySelector('.playerSide').animate(
        [{ translate: '-60px 0' }, { translate: '-28px -28px' }, { translate: '0 0' }],
        { duration: 380, easing: 'ease-out' },
      );
    }
  }
}
function finishMinor() {
  const t = trail(),
    i = t.encounter;
  t.won.push(i);
  t.encounter = null;
  run.at++;
  run.cast = '';
  run.solved = false;
  run.failed = false;
  run.help = false;
  save();
  fx('win');
  explore();
  toast(smallNames[mobID(i)] + ' defeated!  ' + t.won.length + '/2');
}
