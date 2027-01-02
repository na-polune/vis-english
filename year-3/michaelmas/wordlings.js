// Two wild friends per district. Each pair of clues earns two hearts.
// Save keys are the creatures' names, independent of the main question bank.
const wordlings = [
  {
    name: 'Hoppet', at: [23.5, 63], skill: 'Nouns',
    move: {
      name: 'Noun Launch', power: 18, block: 45, colour: '#ffe399',
      examples: [
        ['lantern', 'A lantern is a thing. Its name is a noun.'],
        ['village', 'Village is a noun that names a place.'],
        ['baker', 'Baker is a noun that names a person.'],
      ],
    },
    greeting: 'My paws left a trail of tiny stars in the snow!',
    clues: [
      ['Which word names something I can wear?', 'scarf|warm|softly', 'A noun names a thing. What could you wrap round your neck?'],
      ['Find the noun in “My whiskers twitch.”', 'whiskers|My|twitch', 'Whiskers are the hairs on my face. Twitch tells you what they do.'],
    ],
  },
  {
    name: 'Chirrup', at: [18.5, 55.5], skill: 'Adjectives',
    move: {
      name: 'Adjective Gust', power: 12, block: 80, colour: '#ffadbb',
      examples: [
        ['fluffy', 'In “fluffy feathers”, fluffy describes the feathers.'],
        ['tiny', 'In “a tiny nest”, tiny describes size.'],
        ['scarlet', 'Scarlet describes the colour of my wings.'],
      ],
    },
    greeting: 'My bright red feathers keep me warm all winter.',
    clues: [
      ['Which word describes my feathers?', 'fluffy|chirped|loudly', 'An adjective tells you what something is like. Imagine stroking my feathers.'],
      ['“A tiny bird sings.” Which word tells you my size?', 'tiny|bird|sings', 'Tiny means very small. It describes the bird.'],
    ],
  },
  {
    name: 'Bramble', at: [19.5, 19.5], skill: 'Powerful verbs',
    move: {
      name: 'Verb Pounce', power: 22, block: 20, colour: '#acee85',
      examples: [
        ['pounce', 'I pounce on the snow. Pounce means to jump suddenly.'],
        ['dash', 'I dash to the tree. Dash means to run quickly.'],
        ['creep', 'I creep past the fox. Creep means to move quietly.'],
      ],
    },
    greeting: 'I creep past the dragon while it snores.',
    clues: [
      ['The dragon is asleep. How can I move quietly?', 'creep|stamp|crash', 'To creep is to move slowly and quietly.'],
      ['I spot a fox! Which verb means to run away fast?', 'dash|amble|wander', 'A dash is a sudden, quick run. Amble and wander are much slower.'],
    ],
  },
  {
    name: 'Dewdrop', at: [24.5, 23.5], skill: 'Adverbs',
    move: {
      name: 'Adverb Dash', power: 15, block: 60, colour: '#80f5e1',
      examples: [
        ['swiftly', 'I dart swiftly. Swiftly tells you how I move.'],
        ['silently', 'I land silently. Silently tells you how I land.'],
        ['boldly', 'I leap boldly. Boldly tells you how I leap.'],
      ],
    },
    greeting: 'I land so lightly that the leaves hardly move.',
    clues: [
      ['“I land lightly.” Which word tells you how I land?', 'lightly|I|land', 'Lightly describes how I land. It is an adverb.'],
      ['I want to wake the forest. How should I sing?', 'loudly|quietly|softly', 'Loudly tells you how I sing so that everyone can hear me.'],
    ],
  },
  {
    name: 'Prism', at: [58.5, 55.5], skill: 'Plurals',
    move: {
      name: 'Plural Split', power: 11, block: 85, colour: '#d9bdff',
      examples: [
        ['boxes', 'One box, two boxes. Add es after x.'],
        ['crystals', 'One crystal, three crystals. Add s.'],
        ['berries', 'One berry, four berries. Change the y to ies.'],
      ],
    },
    greeting: 'I hide shiny stones in six little boxes.',
    clues: [
      ['One box, two …', 'boxes|boxs|boxies', 'Add es after x. You can hear an extra syllable.'],
      ['One crystal, many …', 'crystals|crystales|crystal’s', 'Just add s to crystal. A plural does not need an apostrophe.'],
    ],
  },
  {
    name: 'Echolet', at: [65.5, 59.5], skill: 'Writing rules',
    move: {
      name: 'Punctuation Pop', power: 20, block: 30, colour: '#ffb9e4',
      examples: [
        ['?', '“Who goes there?” A question ends with a question mark.'],
        ['!', '“What a roar!” An exclamation mark shows strong feeling.'],
        ['.', '“The cave is dark.” A full stop ends this statement.'],
      ],
    },
    greeting: 'Hello! Hello! Who keeps calling my name?',
    clues: [
      ['Which mark ends “Can you hear me” when I ask a question?', '?|!|.', 'A direct question ends with a question mark.'],
      ['Which day starts with a capital letter?', 'Tuesday|friday|monday', 'The names of days always start with capital letters.'],
    ],
  },
  {
    name: 'Inky', at: [48.5, 16.5], skill: 'Finding evidence',
    move: {
      name: 'Evidence Beam', power: 17, block: 50, colour: '#9acfff',
      examples: [
        ['pen', '“I packed a pen.” The word pen tells you what I took.'],
        ['dawn', '“I woke at dawn.” The word dawn tells you when.'],
        ['bridge', '“I met Leo on the bridge.” The bridge tells you where.'],
      ],
    },
    greeting: 'I keep a tiny diary under my pillow.',
    clues: [
      ['“I took a pen but left my bag at home.” What did I bring?', 'a pen|a bag|a book', 'Look just after “I took”. That tells you what came with me.'],
      ['“I read before tea and wrote after tea.” What did I do last?', 'wrote|read|had tea', 'After means later. I wrote once tea was over.'],
    ],
  },
  {
    name: 'Wisp', at: [59.5, 24.5], skill: 'Inference',
    move: {
      name: 'Inference Mist', power: 13, block: 75, colour: '#acfff3',
      examples: [
        ['sleepy', 'A yawn and closing eyes suggest someone is sleepy.'],
        ['afraid', 'Hiding and trembling suggest someone is afraid.'],
        ['cold', 'Shivering and chattering teeth suggest someone feels cold.'],
      ],
    },
    greeting: 'I hear a page turn. Someone else is here!',
    clues: [
      ['“I yawned and my eyes began to close.” How did I feel?', 'sleepy|furious|excited', 'Yawning and closing my eyes are clues that I need a rest.'],
      ['“The floor creaked. I trembled and hid.” Which action suggests fear?', 'trembling|creaking|reading', 'The floor made the noise. My shaking tells you I was afraid.'],
    ],
  },
  {
    name: 'Crumb', at: [78.5, 55.5], skill: 'The senses',
    move: {
      name: 'Senses Crunch', power: 14, block: 70, colour: '#ffd298',
      examples: [
        ['crunch', 'Crunch tells you what you hear when you bite a biscuit.'],
        ['sticky', 'Sticky tells you how icing feels on your fingers.'],
        ['sour', 'Sour tells you how a lemon tastes.'],
      ],
    },
    greeting: 'I can smell warm bread from the other side of town.',
    clues: [
      ['Which word tells you what my biscuits sound like when they break?', 'snap|golden|sweet', 'Snap is a short, sharp sound. Say it aloud.'],
      ['Which word tells you how my icing feels on your fingers?', 'sticky|pink|sour', 'Sticky describes touch. Pink describes sight and sour describes taste.'],
    ],
  },
  {
    name: 'Zest', at: [91.5, 59.5], skill: 'Similes',
    move: {
      name: 'Simile Flash', power: 19, block: 40, colour: '#ffef85',
      examples: [
        ['lightning', '“As fast as lightning” compares two things using as.'],
        ['diamond', '“It shines like a diamond” compares two things using like.'],
        ['feather', '“As light as a feather” compares two things using as.'],
      ],
    },
    greeting: 'My wings are as thin as paper.',
    clues: [
      ['My syrup shines in the sun. It sparkles like …', 'diamonds|mud|wool', 'Look for something else that glitters in the light.'],
      ['“My bun is as soft as a cloud.” What do the bun and cloud share?', 'softness|flavour|heat', 'The adjective between the two “as” words tells you what is alike.'],
    ],
  },
  {
    name: 'Dusk', at: [86.5, 23.5], skill: 'Rhyme',
    move: {
      name: 'Rhyme Rush', power: 21, block: 25, colour: '#c4abff',
      examples: [
        ['light', 'Light and night share an ending sound.'],
        ['moon', 'Moon and spoon rhyme. Say them aloud.'],
        ['sky', 'Sky and high rhyme even though they end in different letters.'],
      ],
    },
    greeting: 'One small light can brighten the night.',
    clues: [
      ['Which word rhymes with moon?', 'spoon|mouse|morning', 'Listen for the same ending sound, even if the first letters change.'],
      ['“I fly up high across the …” Find a rhyme for high.', 'sky|hill|sea', 'High and sky share a sound even though the spellings differ.'],
    ],
  },
  {
    name: 'Glimmer', at: [92.5, 17.5], skill: 'Alliteration',
    move: {
      name: 'Sound Spark', power: 16, block: 55, colour: '#ffaae2',
      examples: [
        ['silver', '“Six silver stars” repeats the s sound.'],
        ['bounce', '“Brave bears bounce” repeats the b sound.'],
        ['flash', '“Five fireflies flash” repeats the f sound.'],
      ],
    },
    greeting: 'Six silver stars shine above the castle.',
    clues: [
      ['Which word starts with the same sound as star?', 'silver|bright|golden', 'Say star and silver slowly. Both begin with a hissing s sound.'],
      ['Keep the first sound going. “Brave bears …”', 'bounce|dance|sleep', 'Alliteration repeats a starting sound in nearby words. Listen for b.'],
    ],
  },
];
