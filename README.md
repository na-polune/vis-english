# Vis English

A collection of English revision games organised by school year and term.

## [Year 3 · The Winter Void](year-3/index.html)

Open `year-3/index.html` in a modern browser. The root `index.html` also launches the game. Keep the folder together so the map, characters, music and typeface can load. No installation, account, server or internet connection is needed to play.

Choose a nickname, hero and egg, then explore one continuous town with six districts. Each crystal melts the next frozen road. Meet a guide in each district. Collect two matching word scrolls and beat two roaming monsters in either order. Return to your guide to unlock the boss portal. Recover five crystals and challenge the Shadow King. Race Rosa by the fountain to play Word rush. The book holds practical activities, explanations and a writing space.

[Michaelmas revision guide for families](year-3/michaelmas/README.md)

## Moving around

Tap the ground to walk, or tap a person, door, chest, scroll or portal to walk over and interact. On a keyboard, move with WASD or the arrow keys, press E nearby and M for the map. Phones also have on-screen arrows and an action button. The panel at the top left walks you to the next goal or shows the clue, and a gold arrow points to goals out of sight. The town map can take you straight to any open district.

Position, quest progress, chest rewards and battles save locally. A fight saved before the exploration update will finish under its original rules. Saves from before the town was added continue beside the current guide.

## How the repository is organised

| Path | Contents |
| --- | --- |
| `year-3/index.html` | Game entry point |
| `year-3/game.js` and `game.css` | Screens, interactions, scoring, saves and layout |
| `year-3/town-map.js` | Town layout in tiles: districts, roads, buildings, quest positions, townsfolk and route finding |
| `year-3/town-art.js` | Ground, buildings, trees, people, battle backdrops and spell icons, all drawn in code as pixel art |
| `year-3/explore.js` and `explore.css` | Movement, collision, following camera, light, townsfolk, town map and controls |
| `year-3/michaelmas/missions.js` | Quest dialogue, 12 word clues and boss requirements |
| `year-3/battle.js` and `battle.css` | HP, skills, counterattacks, animation and recovery |
| `year-3/michaelmas/quests.js` and `library.js` | Locations, 126 exercises, three passages, explanations and topic-based selection |
| `year-3/michaelmas/rush.js` | Optional word-class jumping game |
| `year-3/assets/` | Local illustrations, sprites, music, Jersey 10 typeface and its SIL Open Font Licence |
| `tests/explore.cjs` | Movement, walls, frozen roads, quest rules, portal locks and all six locations |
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
```

Alternatively, set `CHROME_PATH` to an installed Chrome executable to skip the Chromium download. The test uses a temporary browser profile. It checks both the normal and retry paths, a reload, the minigame, all six areas, adult review, text export and reset. Set `SCREENSHOTS` to an existing directory for sample screens.
