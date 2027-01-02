// Each edition adds eight alternatives per area. Keep editions append-only for old saves.
function words(lines, nouns, adj, verbs, adverb, city, person, detail, other) {
  const prompt = (skill, desc, answer, hint) =>
    hunt(
      skill,
      desc,
      lines[skill],
      answer,
      hint,
      'In this sentence, ' +
        answer.split(' ').join(' and ') +
        ' ' +
        (answer.includes(' ') ? 'are' : skill === 'Adverbs' ? 'is an' : 'is a') +
        ' ' +
        skill.toLowerCase().slice(0, answer.includes(' ') ? undefined : -1) +
        '.',
    );
  return [
    prompt('Nouns', 'Find the two nouns.', nouns, 'Look for a creature and a thing.'),
    hunt(
      'Nouns',
      'Find two proper nouns.',
      person + ' travelled to ' + city + ' by train',
      person + ' ' + city,
      'Who travelled? Where did they go?',
      person + ' and ' + city + ' are names, so they need capitals.',
    ),
    prompt('Adjectives', 'Which two words describe the nouns?', adj, 'Look just before each noun.'),
    pick('Adjectives', detail[0], detail[1], detail[2], detail[3]),
    prompt('Verbs', 'Find the action.', verbs, 'What did the creature do?'),
    prompt(
      'Adverbs',
      'Which word tells us how the action happened?',
      adverb,
      'Find the action first.',
    ),
    pick(
      'Nouns',
      'Which line has all the right capital letters?',
      person +
        ' visited ' +
        city +
        '.|' +
        person.toLowerCase() +
        ' visited ' +
        city +
        '.|' +
        person +
        ' visited ' +
        city.toLowerCase() +
        '.',
      'Check the person and the place.',
      'Both ' + person + ' and ' + city + ' are proper nouns.',
    ),
    hunt(
      'Adjectives',
      'Collect the two describing words.',
      other[0],
      other[1],
      'What is it like?',
      other[2],
    ),
  ];
}
function motion(rows) {
  return rows.map(([prompt, options, hint, why], i) =>
    pick(i < 3 || i === 7 ? 'Verbs' : 'Adverbs', prompt, options, hint, why),
  );
}
function cave(rows, speech, question) {
  return [
    ...rows.map(([word, prompt, hint, why]) => spell(prompt, word, hint, why)),
    ...speech.map(([prompt, tiles, hint, why]) => build('Punctuation', prompt, tiles, hint, why)),
    pick('Punctuation', ...question),
  ];
}
function reading(lines, items) {
  return items.map(([prompt, choices, hint, why]) => {
    const q =
      typeof choices === 'string'
        ? pick('Comprehension', prompt, choices, hint, why)
        : {
            type: 'evidence',
            skill: 'Reading clues',
            prompt,
            options: lines,
            answer: choices,
            hint,
            why,
          };
    return { ...q, diary: true, passage: lines };
  });
}
function forge(rows) {
  return rows.map((row, i) => pick(i < 2 ? 'Similes' : i < 6 ? 'Five senses' : 'Poetry', ...row));
}
const editions = [
  bank,
  [
    words(
      {
        Nouns: 'The mouse pushed a button',
        Adjectives: 'A little robin sat on a snowy branch',
        Verbs: 'The badger pushed a heavy rock',
        Adverbs: 'The fox quietly opened the gate',
      },
      'mouse button',
      'little snowy',
      'pushed',
      'quietly',
      'York',
      'Mina',
      [
        'The scarf scratched my neck. Which word fits?',
        'itchy|silky|smooth|slippery',
        'Think about how your skin feels.',
        'Itchy suggests a scratchy feeling.',
      ],
      [
        'Our enormous tent was damp',
        'enormous damp',
        'Enormous describes size and damp means slightly wet.',
      ],
    ),
    motion([
      [
        'A branch broke with a loud crack. The fox ___ in fright.',
        'jumped|relaxed|slept|smiled',
        'What does a sudden noise make you do?',
        'Jumped shows a sudden movement.',
      ],
      [
        'The duck ___ across the pond without making a splash.',
        'glided|crashed|stomped|tumbled',
        'Think of a smooth movement.',
        'Glided means moved smoothly.',
      ],
      [
        'Snow melted and water ___ from the roof, one drop at a time.',
        'dripped|rushed|gushed|flooded',
        'Look at the size of each drop.',
        'Dripped describes falling in separate drops.',
      ],
      [
        'The cub was hungry. It ate its dinner ___.',
        'greedily|reluctantly|tomorrow|outside',
        'How might a very hungry animal eat?',
        'Greedily tells us how the cub ate.',
      ],
      [
        '“Soon the owl flew away.” Which word tells us when?',
        'Soon|owl|flew|away',
        'Find a time word.',
        'Soon means in a short time.',
      ],
      [
        '“Leo never forgets his boots.” How often does he forget them?',
        'never|forgets|boots|his',
        'Find a word meaning zero times.',
        'Never tells us it does not happen.',
      ],
      [
        '“The pond was completely frozen.” Which word means totally?',
        'completely|pond|was|frozen',
        'How much of the pond was frozen?',
        'Completely means all the way.',
      ],
      [
        '“Look out!” Mina ___ across the noisy playground.',
        'shouted|muttered|whispered|yawned',
        'Her friend needs to hear a warning.',
        'Shouted suggests a loud voice.',
      ],
    ]),
    cave(
      [
        [
          'frog',
          'Spell a jumping animal that croaks.',
          'Start with fr.',
          'You can hear both f and r in frog.',
        ],
        [
          'chop',
          'What might a cook do to a carrot with a knife? Start with ch.',
          'It rhymes with shop.',
          'Ch makes one sound in chop.',
        ],
        [
          'would',
          '“___ you like a drink?” Start with a capital W.',
          'It rhymes with could.',
          'Would begins the question and needs a capital W.',
        ],
        [
          'Friday',
          'Spell the day before Saturday.',
          'Start with a capital F.',
          'Friday ends in day.',
        ],
        ['boxes', 'One box, two …', 'Add two letters after x.', 'After x we usually add es.'],
      ],
      [
        [
          'Build a question. Start with the speech.',
          '“Who|took|it?”|asked|Ava.',
          'The question ends inside the speech marks.',
          '“Who took it?” asked Ava. The question mark comes before the closing speech marks.',
        ],
        [
          'Start with the words that Max says.',
          '“I|can|swim,”|said|Max.',
          'Find the comma before the closing speech marks.',
          '“I can swim,” said Max. The comma links speech to the reporting words.',
        ],
      ],
      [
        'Which is a question?',
        'Can we go now?|Can we go now.|Can we go now,',
        'Check the last mark.',
        'A direct question ends in a question mark.',
      ],
    ),
    reading(
      [
        'Just before sunset, Ava heard three taps at the window.',
        'A blackbird was pecking at the glass.',
        'A loop of blue wool was caught round its foot.',
        'Ava called her grandad, who gently freed the bird.',
        'As it flew away, Ava let out a long sigh of relief.',
      ],
      [
        [
          'When did Ava hear the taps?',
          'Just before sunset.|At sunrise.|At midnight.',
          'Look at the beginning.',
          'Sunset comes near the end of the day.',
        ],
        [
          'What made the tapping sound?',
          'A blackbird pecked the glass.|Grandad knocked on the door.|Ava dropped her cup.',
          'Read the second sentence.',
          'The bird was tapping the glass with its beak.',
        ],
        [
          'Which line tells you the number of taps?',
          [0],
          'Look for a number written as a word.',
          'Ava heard three taps.',
        ],
        [
          'Tap the line that describes the problem with the bird’s foot.',
          [2],
          'Look for a material that could tangle.',
          'The wool was caught round its foot.',
        ],
        [
          'What does “freed” mean here?',
          'Let it go|Fed it|Kept it',
          'What could the bird do at the end?',
          'Grandad released the bird from the wool.',
        ],
        [
          'Find the line that shows Ava felt better.',
          [4],
          'Which sentence mentions her breathing?',
          'A sigh of relief suggests her worry has gone.',
        ],
        [
          'What suggests Grandad took care?',
          'He freed the bird gently.|He slammed a door.|He ran away.',
          'Which word tells us how he helped?',
          'Gently suggests he took care to avoid hurting the bird.',
        ],
        [
          'What happened just before the bird flew away?',
          'Grandad freed it.|Ava went to bed.|It made a nest.',
          'Look at the line before the ending.',
          'Once the bird was free, it could fly off.',
        ],
      ],
    ),
    forge([
      [
        'The icing was as white as ___.',
        'fresh snow|dark mud|ripe cherries|black ink',
        'Compare colours.',
        'Snow and icing can share a bright white colour.',
      ],
      [
        '“The jelly wobbled like a loose tooth.” What links them?',
        'Both can move from side to side.|Both are cold.|Both are red.',
        'Think about movement.',
        'A loose tooth and jelly both wobble.',
      ],
      [
        'Which phrase describes a sound?',
        'a sudden clatter|a shiny spoon|a sour plum',
        'Listen in the kitchen.',
        'Clatter describes a loud rattling noise.',
      ],
      [
        'Which detail tells you about touch?',
        'The crust felt rough.|The bread smelled lovely.|The loaf was brown.',
        'Imagine touching the crust.',
        'Rough describes texture.',
      ],
      [
        'Which word suggests smell?',
        'aroma|crunch|sparkle|silence',
        'Think of bread just out of the oven.',
        'An aroma is a smell.',
      ],
      [
        'Which phrase uses both sight and taste?',
        'a bright red, bitter berry|a cold, hard stone|a soft, warm scarf',
        'Look for colour and flavour.',
        'Red is a colour and bitter is a taste.',
      ],
      [
        'Pink fruit bubbles.\nInside a golden crust,\nEvery cherry shines.\n\nRead the first letters. What is hidden?',
        'PIE|PEA|PIP',
        'Read downwards.',
        'The first letters are P, I and E.',
      ],
      [
        'A JAM acrostic begins “Juice drips”. Which line could come next?',
        'A berry rolls away.|More juice spills.|Jam covers my hands.',
        'Find the second letter.',
        'The second letter of JAM is A.',
      ],
    ]),
  ],
  [
    words(
      {
        Nouns: 'A puppy chased the ball',
        Adjectives: 'A playful kitten found a yellow ribbon',
        Verbs: 'The otter chased a fish',
        Adverbs: 'The cub eagerly grabbed a biscuit',
      },
      'puppy ball',
      'playful yellow',
      'chased',
      'eagerly',
      'Bath',
      'Omar',
      [
        'The old rope broke when I tugged it. Which word fits?',
        'weak|strong|unbreakable|sturdy',
        'Think of something that breaks easily.',
        'A weak rope can snap easily.',
      ],
      [
        'The narrow path became muddy',
        'narrow muddy',
        'Narrow describes width. Muddy tells us what the path was like.',
      ],
    ),
    motion([
      [
        'The mouse ___ through a hole barely wider than its head.',
        'squeezed|marched|soared|galloped',
        'How would you fit through a tight space?',
        'Squeezed suggests fitting through a small gap.',
      ],
      [
        'The eagle spread its wings and ___ high above the clouds.',
        'soared|crawled|strolled|limped',
        'It is flying high.',
        'Soared suggests flying high in the air.',
      ],
      [
        'The tired giant ___ his feet along the ground.',
        'dragged|lifted|tossed|folded',
        'His feet stayed on the ground.',
        'Dragged shows he pulled his feet along.',
      ],
      [
        'The baby was asleep, so we closed the door ___.',
        'softly|noisily|angrily|loudly',
        'Avoid waking the baby.',
        'Softly describes a quiet action.',
      ],
      [
        '“We looked everywhere for Pip.” Which word tells us where?',
        'everywhere|looked|Pip|We',
        'Find a word that means in all places.',
        'Everywhere tells us where they looked.',
      ],
      [
        '“We sometimes camp outside.” Which word tells us how often?',
        'sometimes|outside|camp|We',
        'Outside tells us where.',
        'Sometimes means on some occasions.',
      ],
      [
        '“I nearly dropped the lantern.” Did it fall?',
        'No, I came close to dropping it.|Yes, it smashed.|Yes, it landed in snow.',
        'Think about nearly winning a race.',
        'Nearly means it almost happened.',
      ],
      [
        '“That tickles!” she ___ between bursts of laughter.',
        'giggled|growled|sobbed|snarled',
        'Which sound goes with laughter?',
        'Giggled suggests little bursts of laughter.',
      ],
    ]),
    cave(
      [
        [
          'drum',
          'Spell an instrument you beat with sticks.',
          'Start with dr.',
          'Both d and r are heard in drum.',
        ],
        ['thin', 'Spell the opposite of thick.', 'Start with th.', 'Th makes one sound in thin.'],
        [
          'should',
          '“You ___ wear a coat.” Use a word starting with sh.',
          'It rhymes with could.',
          'Should shares ould with would.',
        ],
        [
          'Sunday',
          'Spell the day after Saturday.',
          'Start with a capital S.',
          'Sunday is a name and needs a capital letter.',
        ],
        ['foxes', 'One fox, three …', 'Add es after x.', 'Fox becomes foxes.'],
      ],
      [
        [
          'Build a question with the speech first.',
          '“Are|you|ready?”|asked|Leo.',
          'Start with the opening speech marks.',
          '“Are you ready?” asked Leo. The question mark belongs to the spoken words.',
        ],
        [
          'Build the sentence. Begin with what Nina says.',
          '“We|are|lost,”|said|Nina.',
          'Put the comma just before the closing speech marks.',
          '“We are lost,” said Nina. The reporting words end in a full stop.',
        ],
      ],
      [
        'Which sentence ends correctly?',
        'My hat is green.|My hat is green,|My hat is green',
        'This is a statement.',
        'A statement usually ends in a full stop.',
      ],
    ),
    reading(
      [
        'At noon, Sam set off for the tower with a parcel.',
        'Halfway there, he spotted deep paw prints in the snow.',
        'His knees shook as a growl came from behind a tree.',
        'Then a tiny puppy rolled out, dragging an enormous boot.',
        'Sam laughed and shared his water with the puppy.',
      ],
      [
        [
          'When did Sam set off?',
          'At noon.|At dawn.|After sunset.',
          'Look at the first two words.',
          'Noon means twelve in the middle of the day.',
        ],
        [
          'Where was Sam going?',
          'He was going to the tower.|He was going home.|He was going to a lake.',
          'Read the first sentence.',
          'Sam set off for the tower.',
        ],
        [
          'Which line tells us what Sam was carrying?',
          [0],
          'Look for something wrapped up.',
          'Sam carried a parcel.',
        ],
        [
          'Find TWO clues that an animal might be nearby before it appears.',
          [1, 2],
          'One clue can be seen. One can be heard.',
          'Paw prints and a growl both suggest an animal.',
        ],
        [
          'What is another word for “enormous”?',
          'Huge|Tiny|Wet|Old',
          'Compare the boot with the puppy.',
          'Enormous means very large.',
        ],
        [
          'Which line shows Sam might be afraid?',
          [2],
          'Look at what his body does.',
          'Shaking knees suggest fear.',
        ],
        [
          'Why might Sam laugh at the end?',
          'The growling animal was a tiny puppy.|He forgot the parcel.|The tower vanished.',
          'Think about the surprise.',
          'A small puppy with a huge boot is a funny surprise after a scary growl.',
        ],
        [
          'What happened just after Sam heard a growl?',
          'A puppy rolled out.|Sam left home.|Sam found the prints.',
          'Find the word Then.',
          'The puppy appeared after the growl.',
        ],
      ],
    ),
    forge([
      [
        'The soup was as hot as ___.',
        'a bubbling volcano|a snowflake|an ice cube|a frozen pond',
        'Compare temperatures.',
        'The soup and volcano share heat.',
      ],
      [
        '“The sugar glittered like stars.” What is similar?',
        'Both sparkle.|Both melt in tea.|Both taste sweet.',
        'Imagine looking at the night sky.',
        'Glittering sugar can look like shining stars.',
      ],
      [
        'Which line helps you hear the kitchen?',
        'The pan sizzled.|The floor was blue.|The oven felt warm.',
        'Imagine closing your eyes.',
        'Sizzled is a sound word.',
      ],
      [
        'Which word describes how honey feels on your fingers?',
        'sticky|loud|golden|sweet',
        'Think of touch.',
        'Sticky tells you how honey feels.',
      ],
      [
        'Which detail describes smell?',
        'A whiff of mint filled my nose.|A green leaf fell.|My fingers were cold.',
        'Which detail uses your nose?',
        'A whiff is a brief smell.',
      ],
      [
        'Which phrase gives a colour and a flavour?',
        'a yellow, sour lemon|a bumpy, heavy melon|a soft, warm bun',
        'Look for something you can see and taste.',
        'Yellow describes sight and sour describes taste.',
      ],
      [
        'Ice cubes clink.\nCold drops race.\nEvery finger tingles.\n\nWhich word do the initials spell?',
        'ICE|INK|EYE',
        'Read the first letters downwards.',
        'The first letters spell ICE.',
      ],
      [
        'The first two lines of a TEA poem start with T and E. Which line could finish it?',
        'A warm sip at last.|Everyone smiles.|Time for a biscuit.',
        'Which letter comes last?',
        'The last line must begin with A.',
      ],
    ]),
  ],
];
// Extra reading turns stay with the current passage even in a ten-turn battle.
const reserve = [
  [
    [
      'What was beside the key?',
      'An empty bookcase|A blue boat|A tall clock',
      'Reread the first line.',
      'Leo found the key beside an empty bookcase.',
    ],
    [
      'Which word tells you how the scrap of paper moved?',
      'fluttered|held|squeezed',
      'Look at the third sentence.',
      'Fluttered means it moved lightly and quickly.',
    ],
  ],
  [
    [
      'Who helped Ava?',
      'Her grandad|Her brother|Her neighbour',
      'Who freed the bird?',
      'Ava asked her grandad for help.',
    ],
    [
      'What colour was the wool?',
      'Blue|Black|Green',
      'Find the word before wool.',
      'The wool was blue even though the bird was black.',
    ],
  ],
  [
    [
      'What did Sam share?',
      'His water|His boot|His parcel',
      'Look at the last sentence.',
      'Sam shared his water with the puppy.',
    ],
    [
      'Where did the growl come from?',
      'Behind a tree|Under a bridge|Above the tower',
      'Look in the middle of the story.',
      'Sam heard a growl from behind a tree.',
    ],
  ],
].map((rows, i) => reading(editions[i][3][0].passage || diary, rows));
const all = [...editions.flat(2), ...reserve.flat()];
const pools = bank.map((_, stage) =>
  editions.flatMap((set) => set[stage].map((q) => all.indexOf(q))),
);
function drawRound(stage) {
  const recent = (S.recent ??= {});
  const previous = [...(recent[stage] || []), ...(S.lastTurns?.[stage] || [])];
  function choose(ids, review = false) {
    // Random ties, then prefer the least practised of the eligible questions.
    const hard = review ? ids.filter((id) => S.miss.includes(id)) : [];
    const fresh = ids.filter((id) => !previous.includes(id));
    const eligible = hard.length ? hard : fresh.length ? fresh : ids;
    return mix(eligible).sort((a, b) => (S.answers[a]?.tries || 0) - (S.answers[b]?.tries || 0))[0];
  }
  let ids;
  if (stage === 5)
    ids = pools.map((pool, i) =>
      choose(i === 3 ? [...pool, ...reserve.flat().map((q) => all.indexOf(q))] : pool, true),
    );
  else if (stage === 3) {
    const anchor = choose(pools[3].filter((_, i) => i % 8 === 0));
    ids = all.slice(anchor, anchor + 8).map((q) => all.indexOf(q));
  } else ids = bank[stage].map((_, slot) => choose(pools[stage].filter((_, i) => i % 8 === slot)));
  recent[stage] = mix(ids);
  return recent[stage].slice();
}
function extraQuestion() {
  const pool =
    run.stage === 3
      ? reserve[Math.floor(run.ids[0] / 40)].map((q) => all.indexOf(q))
      : run.stage === 5
        ? pools.flat()
        : pools[run.stage];
  const available = pool.filter((id) => !run.ids.includes(id));
  const unseen = available.filter((id) => !(S.lastTurns?.[run.stage] || []).includes(id));
  // A defensive turn can extend a battle beyond all the questions for one story.
  const possible = unseen.length ? unseen : available.length ? available
    : (run.stage === 3 ? [...run.ids.slice(0, 8), ...pool] : pool).filter((id) => id !== run.ids[run.at - 1]);
  return mix(possible).sort((a, b) => (S.answers[a]?.tries || 0) - (S.answers[b]?.tries || 0))[0];
}
