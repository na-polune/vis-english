'use strict';
// The whole world is one tile map. Positions are in tiles; one tile is 16 world pixels.
const town = (() => {
  const W = 104,
    H = 76;
  const T = {
    WILD: 0,
    SNOW: 1,
    MOSS: 2,
    ICE: 3,
    LILAC: 4,
    GINGER: 5,
    SLATE: 6,
    PATH: 7,
    WATER: 8,
    PLANK: 9,
    POND: 10,
  };
  const ground = new Uint8Array(W * H),
    solid = new Uint8Array(W * H),
    things = [];
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? T.WILD : ground[y * W + x]);
  // A fixed seed keeps every tree in the same place on every visit.
  let seed = 20261;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };

  // Districts match the order of quests. Rectangles: left, top, right, bottom.
  const districts = [
    { rect: [4, 40, 41, 71], floor: T.SNOW },
    { rect: [4, 5, 39, 32], floor: T.MOSS },
    { rect: [47, 39, 69, 70], floor: T.ICE },
    { rect: [43, 5, 70, 31], floor: T.LILAC },
    { rect: [75, 40, 100, 70], floor: T.GINGER },
    { rect: [75, 5, 100, 31], floor: T.SLATE },
  ];
  for (const { rect, floor } of districts) {
    const [l, t, r, b] = rect,
      cx = (l + r) / 2,
      cy = (t + b) / 2;
    for (let y = t; y <= b; y++)
      for (let x = l; x <= r; x++) {
        const u = Math.abs(x - cx) / ((r - l) / 2 + 0.6),
          v = Math.abs(y - cy) / ((b - t) / 2 + 0.6);
        if (u ** 7 + v ** 7 < 0.97 - rnd() * 0.22) ground[y * W + x] = floor;
      }
  }
  function road(points, width = 2, id = T.PATH) {
    for (let i = 1; i < points.length; i++) {
      const [ax, ay] = points[i - 1],
        [bx, by] = points[i];
      const n = Math.ceil(Math.hypot(bx - ax, by - ay) * 2) || 1;
      for (let k = 0; k <= n; k++) {
        const x = Math.round(ax + ((bx - ax) * k) / n - (width - 1) / 2),
          y = Math.round(ay + ((by - ay) * k) / n - (width - 1) / 2);
        for (let j = 0; j < width; j++)
          for (let m = 0; m < width; m++) ground[(y + j) * W + x + m] = id;
      }
    }
  }
  function oval(cx, cy, rx, ry, id) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) ground[y * W + x] = id;
  }
  for (let y = 33; y < H; y++) {
    const c = Math.round(43 + Math.sin(y / 4));
    for (let x = c - 1; x <= c + 1; x++) ground[y * W + x] = T.WATER;
  }
  oval(20, 67, 5.5, 3.2, T.POND);
  oval(57, 65, 4.4, 2.6, T.WATER);
  // Snow Village
  oval(21, 56, 8.3, 4.6, T.PATH);
  road([[21, 54], [21, 26], [16, 20]], 3); // north to the forest
  road([[12, 51], [18, 54]]);
  road([[28.5, 51], [25, 54]]);
  road([[35.5, 53], [34, 57]]);
  road([[8.5, 60], [14, 57]]);
  road([[11, 68], [13, 63], [18, 59]]);
  road([[32.5, 67], [28, 62], [25, 58]]);
  road([[21, 57], [66, 57], [66, 24], [57, 21], [56, 17]], 3); // over the bridge, past the cave
  for (let y = 56; y <= 58; y++) for (let x = 41; x <= 45; x++) ground[y * W + x] = T.PLANK;
  road([[54.5, 51], [54.5, 57]]);
  // Whispering Forest to the library
  road([[21, 24], [24, 19], [48, 19], [57, 21]], 3);
  road([[29, 14], [29, 18]]);
  // Sweet Forge, then up to the castle
  road([[66, 57], [95, 57], [95, 24], [87, 22], [87, 18]], 3);
  road([[84.5, 52], [84.5, 57]]);
  road([[80.5, 68], [83, 62], [84, 58]]);

  const box = (x, y, w, h) => {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) solid[j * W + i] = 1;
  };
  const put = (kind, x, y, extra) => things.push({ kind, x, y, ...extra });
  // x is the left tile of the footprint. y is the first free row in front of it.
  const buildings = [
    ['hall', 8, 50, 8, 3],
    ['house', 26, 50, 5, 3, { look: 0 }],
    ['house', 33, 52, 5, 3, { look: 1 }],
    ['house', 6, 59, 5, 3, { look: 2 }],
    ['house', 8, 67, 6, 3, { look: 3 }],
    ['house', 30, 66, 5, 3, { look: 4 }],
    ['fountain', 20, 57, 3, 2],
    ['greatTree', 9, 18, 6, 3],
    ['house', 27, 13, 5, 3, { look: 5 }],
    ['cave', 49, 50, 11, 5],
    ['library', 50, 16, 13, 4],
    ['bakery', 80, 51, 9, 4],
    ['house', 78, 67, 5, 3, { look: 6 }],
    ['house', 90, 51, 4, 3, { look: 7 }],
    ['castle', 80, 17, 14, 5],
  ];
  for (const [kind, x, y, w, d, extra] of buildings) {
    box(x, y - d, w, d);
    put(kind, x + w / 2, y, { ...extra, w });
  }

  // Quest positions: guide, portal, chest, two patrols, four loose scrolls.
  const sites = [
    [[24.5, 59], [37, 62.5], [6.5, 54], [31.5, 61], [14, 61.5], [36.5, 47.5], [17.5, 46], [26.5, 69], [38.5, 55]],
    [[18, 22], [34.5, 11.5], [7, 28], [28.5, 25.5], [14.5, 27.5], [32.5, 29], [7.5, 22], [23, 10], [36.5, 23]],
    [[57, 52.5], [62.5, 67], [49.5, 53.5], [61.5, 61.5], [51.5, 61.5], [62.5, 47], [50.5, 67.5], [67.5, 66], [68, 51]],
    [[59.5, 18.5], [66.5, 13], [46.5, 11], [50.5, 25.5], [62, 27.5], [45.5, 27], [56.5, 29], [68.5, 20.5], [64.5, 8.5]],
    [[87, 53.5], [97, 65.5], [78, 45.5], [91.5, 62.5], [86.5, 61], [91.5, 46], [77.5, 61], [88.5, 68], [98.5, 52.5]],
    [[84.5, 20], [97.5, 17.5], [78, 14], [81.5, 25.5], [91, 28], [78, 28.5], [86.5, 29], [98.5, 23], [78, 20.5]],
  ];
  // Roads stay frozen until the player holds this many crystals.
  const barriers = [
    { need: 1, from: 0, to: 1, x: 20, y: 36, w: 3, h: 1 },
    { need: 2, from: 1, to: 2, x: 46, y: 56, w: 1, h: 3 },
    { need: 3, from: 2, to: 3, x: 65, y: 35, w: 3, h: 1 },
    { need: 3, from: 2, to: 3, x: 41, y: 18, w: 1, h: 3 },
    { need: 4, from: 3, to: 4, x: 72, y: 56, w: 1, h: 3 },
    { need: 5, from: 4, to: 5, x: 94, y: 35, w: 3, h: 1 },
  ];
  // People, doors and signs. "use" opens a screen; otherwise they speak.
  const early = (a, b, c) => [a, b, c];
  const spots = [
    { key: 'hazel', name: 'Hazel', look: 'hazel', x: 15.5, y: 58.5, walk: 1,
      lines: early(
        ['Good evening! My fingers are as cold as icicles.', 'Leo is by the fountain. He looks worried.'],
        ['The air feels warmer today. Is that your doing?', 'I heard a drip. A drip! The ice is melting.'],
        ['The snow is melting! I might plant tulips.', 'You saved us. I knitted you a very long scarf.'],
      ) },
    { key: 'rosa', name: 'Rosa', look: 'rosa', x: 17.5, y: 62.5, use: 'rush', verb: 'Race' },
    { key: 'tom', name: 'Tom', look: 'tom', x: 23, y: 66.5, walk: 2.4,
      lines: early(
        ['Whee! I slide silently, then I crash noisily.', 'The pond has been frozen for weeks.'],
        ['I can nearly do a spin. Watch! …Nearly.', 'Did you really fight a monster?'],
        ['The ice is getting thin. One last slide!', 'When I grow up, I want to be you.'],
      ) },
    { key: 'postie', name: 'Mr Quill', look: 'quill', x: 33, y: 54.5, walk: 2,
      lines: early(
        ['I have a letter for the castle, but the road is frozen.', '“Dear King, please give our crystals back.” Do you think it will work?'],
        ['One road has melted! I can deliver letters again.', 'Every letter needs a capital for the name on the front.'],
        ['The castle wrote back! It just says “Sorry.”', 'So many parcels! Everyone is celebrating.'],
      ) },
    { key: 'nell', name: 'Nell', look: 'nell', x: 30, y: 22.5, walk: 2, 
      lines: early(
        ['Shh. The trees are whispering.', 'Creep, don’t stomp. The dragon is sleeping.'],
        ['The dragon waved at me this morning!', 'Listen. Rustle, rustle. That’s only a hedgehog.'],
        ['The great tree has new leaves.', 'The forest hums when it is happy.'],
      ) },
    { key: 'flint', name: 'Flint', look: 'flint', x: 64, y: 53.5, walk: 1.5,
      lines: early(
        ['Hello! Hello, hello… That’s the echo.', 'These crystals ring like bells.'],
        ['I found six foxes in the cave. Foxes, not foxs!', 'Bram checks every sign for spelling.'],
        ['The cave glows all night now.', 'No more broken runes. Good work!'],
      ) },
    { key: 'page', name: 'Page', look: 'page', x: 53, y: 21.5, walk: 2,
      lines: early(
        ['I’m on chapter nine. Please don’t tell me the ending.', 'A good reader is a detective.'],
        ['Somebody has been mending books in the night.', 'I read it twice. The clue was in the first line!'],
        ['Have you written your own story yet?', 'We saved a shelf for your adventure.'],
      ) },
    { key: 'toffee', name: 'Toffee', look: 'toffee', x: 81, y: 59.5, walk: 2,
      lines: early(
        ['Mmm. The air smells of cinnamon.', 'The toffee is as sticky as glue!'],
        ['Crunch, snap, crackle. I love the sound of brittle.', 'I ate a biscuit the size of my head.'],
        ['Free gingerbread for heroes!', 'The oven is warm again.'],
      ) },
    { key: 'home', name: 'My house', x: 11, y: 67.4, use: 'pack', verb: 'Go in' },
    { key: 'stand', name: 'Story desk', kind: 'desk', x: 28, y: 53.4, use: 'book', verb: 'Read' },
    { key: 'd-hall', name: 'Town hall', x: 12, y: 50.4, verb: 'Knock',
      lines: early(['“We are closed until the crystals come back.”'], ['“Do come in soon! We are sweeping up the snow.”'], ['There is cheering behind the door!']) },
    { key: 'd-0', name: 'Hazel’s house', x: 28.5, y: 50.4, verb: 'Knock', lines: early(['Knock, knock. Nobody is home.'], ['A cat miaows behind the door.'], ['You can hear music inside.']) },
    { key: 'd-1', name: 'Post office', x: 35.5, y: 52.4, verb: 'Knock', lines: early(['“Letters are late because of the ice.”'], ['“Letters are moving again!”'], ['“Your fan mail is here. All nine sacks.”']) },
    { key: 'd-2', name: 'Leo’s house', x: 8.5, y: 59.4, verb: 'Knock', lines: early(['Leo is out, looking for his lantern.'], ['Something in here smells like hot chocolate.'], ['A sign says “Gone to the party!”']) },
    { key: 'd-4', name: 'Tom’s house', x: 32.5, y: 66.4, verb: 'Knock', lines: early(['“Is Tom on that pond again?”'], ['“Tell Tom his tea is ready.”'], ['“Tom has told everyone about you!”']) },
    { key: 's-0', name: 'Signpost', kind: 'sign', x: 18.4, y: 51, verb: 'Read', lines: early(...[0, 1, 2].map(() => ['North: Whispering Forest. East: Crystal Cave.'])) },
    { key: 's-2', name: 'Signpost', kind: 'sign', x: 63.4, y: 54.6, verb: 'Read', lines: early(...[0, 1, 2].map(() => ['North: Ghost Library. East: Sweet Forge.'])) },
    { key: 's-4', name: 'Signpost', kind: 'sign', x: 92.4, y: 54.6, verb: 'Read', lines: early(...[0, 1, 2].map(() => ['North: Shadow Castle. Keep your lantern lit.'])) },
  ];
  const spawn = [21.5, 60.6];

  // Keep doors, roads and quest spots clear before scattering scenery.
  const busySpots = [...sites.flat(), ...spots.map((s) => [s.x, s.y]), spawn];
  const isPath = (x, y) => [T.PATH, T.PLANK].includes(at(x, y));
  function clearOf(x, y, r) {
    return (
      busySpots.every(([a, b]) => Math.hypot(a - x - 0.5, b - y - 0.5) > r) &&
      things.every((o) => o.w || Math.hypot(o.x - x - 0.5, o.y - y - 0.5) > r)
    );
  }
  function openAround(x, y, r = 1) {
    for (let j = y - r; j <= y + r; j++)
      for (let i = x - r; i <= x + r; i++)
        if (solid[j * W + i] || isPath(i, j) || at(i, j) === T.WATER || at(i, j) === T.WILD)
          return false;
    return true;
  }
  const single = (kind, x, y, extra) => {
    box(x, y, 1, 1);
    put(kind, x + 0.5, y + 0.9, extra);
  };
  for (const [x, y] of [[16, 53], [26, 56], [18, 60], [25, 61]]) single('lamp', x, y);
  // Lamps sit on the verge beside roads.
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      if (isPath(x, y) || solid[y * W + x] || [T.WILD, T.WATER, T.POND].includes(at(x, y))) continue;
      const beside = isPath(x + 1, y) || isPath(x - 1, y) || isPath(x, y + 1);
      // Leave doorways clear.
      if (!beside || !clearOf(x, y, 1.5) || solid[(y - 1) * W + x]) continue;
      if (things.some((o) => o.kind === 'lamp' && Math.hypot(o.x - x, o.y - y) < 6.5)) continue;
      single('lamp', x, y);
    }
  const decor = [
    ['pine', 'berry', 'snowman', 'rock', 'crate', 'pine', 'barrel'],
    ['pine', 'pine', 'mushroom', 'pine', 'log', 'berry', 'fernlet', 'pine'],
    ['crystal', 'rock', 'crystal', 'rock', 'icicle'],
    ['hedge', 'books', 'pine', 'hedge', 'statue', 'violet'],
    ['cane', 'lolly', 'gumdrop', 'crate', 'lolly', 'gumdrop'],
    ['thorn', 'violet', 'thorn', 'brazier', 'statue', 'rock'],
  ];
  const amount = [34, 74, 40, 40, 38, 40];
  districts.forEach(({ rect: [l, t, r, b] }, i) => {
    let left = amount[i];
    for (let tries = 0; left && tries < 2500; tries++) {
      const x = l + 1 + Math.floor(rnd() * (r - l - 1)),
        y = t + 1 + Math.floor(rnd() * (b - t - 1));
      if (at(x, y) === T.POND || !openAround(x, y) || !clearOf(x, y, 1.9)) continue;
      const list = decor[i];
      single(list[Math.floor(rnd() * list.length)], x, y, { v: Math.floor(rnd() * 3) });
      left--;
    }
  });
  // Everything outside the districts is dense woodland or water.
  const nearest = (x, y) => {
    let best = 0,
      least = 1e9;
    districts.forEach(({ rect: [l, t, r, b] }, i) => {
      const d = Math.hypot(Math.max(l - x, 0, x - r), Math.max(t - y, 0, y - b));
      if (d < least) [least, best] = [d, i];
    });
    return best;
  };
  const woods = ['pine', 'pine', 'crag', 'pine', 'candyPine', 'thornPine'];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const id = ground[y * W + x];
      if (id === T.WATER) solid[y * W + x] = 1;
      if (id !== T.WILD) continue;
      solid[y * W + x] = 1;
      // Do not let a canopy hide a road directly behind it.
      const hides = isPath(x, y - 1) || isPath(x, y - 2);
      if ((x + y) % 2 === 0) {
        const kind = woods[nearest(x, y)];
        put(hides ? 'berry' : kind, x + 0.5 + (rnd() - 0.5) * 0.7, y + 0.9 - rnd() * 0.3, {
          v: Math.floor(rnd() * 3),
        });
      }
    }
  things.sort((a, b) => a.y - b.y);

  const blocked = (x, y, crystalsHeld) =>
    x < 0 || y < 0 || x >= W || y >= H || solid[y * W + x] === 1 ||
    barriers.some(
      (b) => crystalsHeld < b.need && x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h,
    );
  // Check the whole step, even when running or taking a diagonal shortcut.
  function crosses(x, y, u, v, body) {
    const dx = u - x, dy = v - y, a = body.x - x, b = body.y - y;
    const t = Math.max(0, Math.min(1, (a * dx + b * dy) / (dx * dx + dy * dy || 1)));
    return (a - t * dx) ** 2 + (b - t * dy) ** 2 < body.radius ** 2;
  }
  // Breadth-first search over eight directions. Stop beside an interaction target.
  function route(from, to, held, bodies = [], reach = 0) {
    const start = Math.floor(from[1]) * W + Math.floor(from[0]);
    const tx = Math.floor(to[0]),
      ty = Math.floor(to[1]);
    const prev = new Int32Array(W * H).fill(-1),
      queue = [start];
    // Index just the characters within a step of each tile centre.
    const nearby = new Map();
    for (const o of bodies) {
      const r = Math.ceil(o.radius + 1.5);
      for (let j = Math.floor(o.y) - r; j <= o.y + r; j++)
        for (let i = Math.floor(o.x) - r; i <= o.x + r; i++) {
          const k = j * W + i;
          if (!nearby.has(k)) nearby.set(k, []);
          nearby.get(k).push(o);
        }
    }
    prev[start] = start;
    let best = start,
      least = Infinity;
    for (let q = 0; q < queue.length; q++) {
      const c = queue[q],
        x = c % W,
        y = (c / W) | 0,
        px = c === start ? from[0] : x + 0.5,
        py = c === start ? from[1] : y + 0.5,
        local = nearby.get(c),
        gap = reach ? Math.max(0, Math.hypot(px - to[0], py - to[1]) - reach) : Math.hypot(x - tx, y - ty);
      if (gap < least) [least, best] = [gap, c];
      if (!gap) break;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const n = c + dx + dy * W;
        if (blocked(x + dx, y + dy, held) || prev[n] >= 0) continue;
        if (dx && dy && (blocked(x + dx, y, held) || blocked(x, y + dy, held))) continue;
        if (local?.some((o) => crosses(px, py, x + dx + 0.5, y + dy + 0.5, o))) continue;
        prev[n] = c;
        queue.push(n);
      }
    }
    const path = [];
    for (let c = best; c !== start; c = prev[c]) path.push([(c % W) + 0.5, ((c / W) | 0) + 0.5]);
    path.reverse();
    // The nearest reachable tile is returned when the target itself is closed.
    const [x, y] = path.at(-1) || from;
    const reached = !least && (reach > 0 || !bodies.some((o) => crosses(x, y, to[0], to[1], o)));
    if (reached && !reach) path.push(to);
    return { path, reached };
  }
  return { W, H, T, ground, solid, things, districts, sites, barriers, spots, spawn, blocked, route, at, crosses };
})();
