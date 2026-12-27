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
const sites = [
  // Guide, portal, chest, two patrols, four loose scrolls. Positions mark feet.
  [
    [191, 222],
    [869, 264],
    [530, 433],
    [398, 228],
    [685, 378],
    [105, 392],
    [343, 416],
    [602, 187],
    [792, 178],
  ],
  [
    [166, 356],
    [883, 203],
    [663, 428],
    [352, 224],
    [623, 305],
    [159, 174],
    [396, 429],
    [556, 154],
    [866, 380],
  ],
  [
    [203, 195],
    [850, 355],
    [98, 387],
    [411, 350],
    [683, 178],
    [338, 175],
    [534, 238],
    [620, 429],
    [838, 164],
  ],
  [
    [161, 212],
    [861, 218],
    [462, 153],
    [374, 322],
    [699, 301],
    [113, 405],
    [529, 411],
    [639, 168],
    [876, 413],
  ],
  [
    [202, 369],
    [887, 299],
    [519, 441],
    [372, 190],
    [670, 354],
    [153, 178],
    [362, 414],
    [582, 195],
    [779, 149],
  ],
  [
    [187, 238],
    [841, 264],
    [488, 380],
    [347, 366],
    [670, 246],
    [149, 422],
    [387, 194],
    [635, 425],
    [858, 425],
  ],
];
function beginTrail(stage, ids) {
  // Reserve the five review prompts for the Shadow King.
  if (stage === 5)
    ids = [...mix(pools.flat().filter((id) => !ids.includes(id))).slice(0, 4), ...ids];
  const past = (S.previousClues ??= {});
  const choices = missions[stage][4].map((_, k) => k).filter((k) => k !== past[stage]);
  past[stage] = mix(choices)[0] ?? 0;
  const t = {
    x: 97,
    y: 302,
    side: 1,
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
  if (t.returned) return 'Enter the portal to face ' + pictures[rivals[run.stage]];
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
    ? 'The portal is open. You can do this!'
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
function visit(key) {
  const t = trail();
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
  if (key === 'gate') {
    if (!t.returned) return toast('Portal locked. ' + missionHint() + '.');
    return pop(
      'Boss battle',
      `<div class="intro">${art(rivals[run.stage], 'bob')}<h3>${pictures[rivals[run.stage]]}</h3><p>${run.stage === 5 ? 100 : 80} HP · ${quests[run.stage][1]}</p><div class="actions">${btn('close', 'Stay here')}${btn('fight2', 'Face the boss', 'primary')}</div></div>`,
    );
  }
  if (!t.accepted) return toast('Talk to ' + guideName() + ' first. Look for the gold !');
  const i = Number(key.at(-1));
  if (key.startsWith('mob') && !t.won.includes(i)) {
    const id = mobID(i);
    return pop(
      'Monster encounter',
      `<div class="intro">${trailPic(id)}<h3>${smallNames[id]} · 32 HP</h3><p>Two good spells will win this fight!</p><div class="actions">${btn('close', 'Walk away')}${btn('fight' + i, 'Fight', 'primary')}</div></div>`,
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
    return toast('Full HP! The portal is open.');
  }
  if (/^fight[012]$/.test(id)) {
    const i = Number(id[5]);
    if (!t.accepted || t.encounter !== null || (i === 2 ? !t.returned : t.won.includes(i))) return;
    t.encounter = i;
    run.max = run.enemy = i === 2 ? (run.stage === 5 ? 100 : 80) : 32;
    t.first = run.at;
    fresh();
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
