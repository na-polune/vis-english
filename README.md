# Vis English

A collection of English revision games organised by school year and term.

## [Year 3 · The Winter Void](year-3/index.html)

Open `year-3/index.html` in a modern browser. The root `index.html` also launches the game. Keep the folder together so the map, characters, music and typeface can load. No installation, account, server or internet connection is needed to play.

Choose a nickname, hero and egg, then explore one continuous town with six districts. Each crystal melts the next frozen road. Meet a guide in each district. Collect two matching word scrolls and beat two roaming monsters in either order. Return to your guide to unlock the boss portal. Recover five crystals and challenge the Shadow King. Race Rosa by the fountain to play Word rush. The book holds practical activities, explanations and a writing space.

[Michaelmas revision guide for families](year-3/michaelmas/README.md)

## Moving around

Tap the ground to walk, or tap a person, door, chest, scroll or portal to walk over and interact. Use WASD, the arrow keys or the on-screen arrows. Tap for a step and hold to keep walking. Hold Shift or toggle **Run** to move faster. Press E to interact, M for the map or P to talk to your companion. On a phone you can tap your companion or use the action button. Characters block your path. Tap the ground beyond someone to walk around them. The task panel can take you to a guide or repeat a clue. For bosses it only gives directions. Follow the gold arrow, talk to the boss and choose **Start battle**. If you leave a boss fight for town, talk to that boss again to continue. The town map can take you straight to any open district.

Position, quest progress, chest rewards and battles save locally. A fight saved before the exploration update will finish under its original rules. Saves from before the town was added continue beside the current guide.

## Meet the Wordlings

Two sparkling creatures live in each district. Look for Hoppet near the pond and Chirrup by the fountain in Snow Village. Walk up to one with the direction controls, tap it or press E nearby. Solve two English clues to make a friend and earn 10 XP. Each heart saves separately. These meetings are optional and never cost battle HP.

Open **Wordlings** (G) to walk to an undiscovered friend in an open district. Select a friend to read the explanations, practise again or take them exploring and into battle. Your egg or hatched pet always comes along. One Wordling can follow behind it. Tap either companion to talk, or choose **Rest** in the guide to walk with just your main pet. Make all 12 friends to earn the Word explorer badge.

Your main pet provides **Full attack** for 24 damage. Each Wordling has a [topic-based attack](year-3/michaelmas/README.md#choosing-an-attack) that also blocks part of the counterattack. Compare the HP previews before choosing a move. Each attack shows a short English example. You can change your Wordling after answering correctly. The change carries over when you return to town.

## How the repository is organised

| Path | Contents |
| --- | --- |
| `year-3/index.html` | Game entry point |
| `year-3/game.js` and `game.css` | Screens, interactions, scoring, saves and layout |
| `year-3/town-map.js` | Town layout in tiles: districts, roads, buildings, quest positions, townsfolk and route finding |
| `year-3/town-art.js` | Ground, buildings, trees, people, battle backdrops and spell icons, all drawn in code as pixel art |
| `year-3/explore.js` and `explore.css` | Movement, collision, following camera, light, townsfolk, town map and controls |
| `year-3/wordlings.js`, `wordlings.css` and `wordling-art.js` | Wild encounters, field guide, companion selection and original pixel sprites |
| `year-3/michaelmas/wordlings.js` | 12 creature locations and 24 extra English clues, separate from battle questions |
| `year-3/michaelmas/missions.js` | Quest dialogue, 12 word clues and boss requirements |
| `year-3/battle.js` and `battle.css` | HP, skills, counterattacks, animation and recovery |
| `year-3/michaelmas/quests.js` and `library.js` | Locations, 126 exercises, three passages, explanations and topic-based selection |
| `year-3/michaelmas/rush.js` | Optional word-class jumping game |
| `year-3/assets/` | Local illustrations, sprites, music, Jersey 10 typeface and its SIL Open Font Licence |
| `tests/explore.cjs` | Movement, walls, frozen roads, quest rules, portal locks and all six locations |
| `tests/wordlings.cjs` | Wild encounters, unlocking, partial saves, replays and companion switching |
| `tests/playthrough.cjs` | Automated browser playthrough |
| `tests/battle.cjs` | All exercises, three skill paths, animations, HP, recovery and old save compatibility |

The learning prompts and passages are original practice material. Keep school handouts, children's work, exported writing and personal information outside the repository.

## Saves and privacy

The game keeps one adventure in browser local storage (`winter-void.v1`) and a separate sound preference (`void.audio`). There is no analytics service or cloud sync. Use the same browser profile and file location to continue. A different browser, private browsing, moving the files or clearing site data can make a save unavailable. Select **Save text file** in the story editor to keep a separate copy of the story and poem.

## Development

The game uses plain HTML, CSS and JavaScript with relative paths. Keep question order stable when editing existing content. Saved progress uses positions in the flattened question bank. If changing those positions, migrate the stored progress or use a fresh save key.

To run the optional tests from the repository root with Node.js and npm installed, use the following commands.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tests/playthrough.cjs
node tests/battle.cjs
node tests/explore.cjs
node tests/wordlings.cjs
```

Alternatively, set `CHROME_PATH` to an installed Chrome executable to skip the Chromium download. The test uses a temporary browser profile. It checks both the normal and retry paths, a reload, the minigame, all six areas, adult review, text export and reset. Set `SCREENSHOTS` to an existing directory for sample screens.
