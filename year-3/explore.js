// Walking around the town: input, collision, camera, light and everyone you can talk to.
// Positions are in tiles and mark a character's feet. S.at keeps the player's place between visits.
let leaveTrail;
let runToggle = false;
const small = new Image();
small.src = 'assets/small.webp';
const bossSprites = {};
function bossSprite(id) {
  if (!bossSprites[id]) {
    const image = new Image();
    image.src = 'assets/boss-' + id + '.webp';
    bossSprites[id] = image;
  }
  return bossSprites[id];
}
const TILE = 16;
let groundArt = null;
const glows = {};
const neighbours = {}; // Townsfolk keep strolling between screens.
const chatter = {};
const thawLevel = () => crystals();
// Night gives way to a warm morning as crystals come home.
const daylight = () => {
  const warmth = S.done.includes(5) ? 1 : crystals() / 7;
  return [164 + 88 * warmth, 170 + 78 * warmth, 222 + 16 * warmth].map(Math.round);
};
const guideSpot = (i) => town.sites[i][0];
const season = () => (S.done.includes(5) ? 2 : crystals() ? 1 : 0);
const faceOf = (look) => {
  const c = townArt.canvas(20, 20);
  c.getContext('2d').drawImage(townArt.person(look, 0, 0), -2, look === 'guide4' || look === 'guide5' ? 0 : -4);
  return `<img class="face" alt="" src="${c.toDataURL()}">`;
};
function prepareTown() {
  if (groundArt) return;
  groundArt = townArt.paintGround(town);
  glows.warm = townArt.glow(52, '255,196,110');
  glows.big = townArt.glow(84, '255,190,120');
  glows.teal = townArt.glow(48, '110,235,235');
  glows.violet = townArt.glow(60, '225,120,255');
}
// Paint the ground while the title screen is up, so the town opens at once.
setTimeout(prepareTown, 400);

const free = (x, y) => !town.blocked(Math.floor(x), Math.floor(y), thawLevel());
function settle() {
  // A new game starts by the fountain. A saved quest without a place starts beside its guide.
  if (S.at && free(S.at[0], S.at[1])) return;
  if (S.active) standBy(S.active.stage);
  else S.at = [...town.spawn, 0];
}
function standBy(i) {
  const [x, y] = guideSpot(i);
  for (const [dx, dy, dir] of [[0, 1.5, 1], [1.5, 0, 3], [-1.5, 0, 2], [0, 1, 1], [1, 1, 3]])
    if (free(x + dx, y + dy)) return (S.at = [x + dx, y + dy, dir]);
  S.at = [x, y, 0];
}
function travel(i) {
  if (i > crystals())
    return toast('That road is frozen. Find the crystal at ' + quests[crystals()][0] + ' first.');
  modal.close();
  standBy(i);
  save();
  explore();
}
const questLive = () => !!(S.active?.trail && S.active.trail.encounter === null);

// The next useful thing to do, shown at the top and by the gold arrow.
function goal() {
  if (S.active?.trail?.returned) {
    const name = pictures[rivals[run.stage]];
    return {
      text: 'Talk to ' + name, sub: 'Follow the gold arrow', point: true, to: 'boss',
      face: 'guide' + run.stage,
      act: () => toast('Find ' + name + ' in ' + quests[run.stage][0] + '. Stand beside the boss and press E or tap Talk.'),
    };
  }
  if (S.active && !questLive())
    return { text: 'Your battle is waiting', sub: 'Talk to ' + guideName(), to: 'guide' + run.stage,
      point: true, act: () => toast('Speak to ' + guideName() + ' to continue.'), face: 'guide' + run.stage };
  if (S.active) {
    const t = trail(),
      done = taskDone();
    return {
      text: missionHint(),
      sub: t.accepted && !done ? 'Read the clue' : 'Walk to ' + guideName(),
      act: t.accepted && !done ? speak : null,
      to: 'guide' + run.stage,
      point: !t.accepted || done,
      face: 'guide' + run.stage,
    };
  }
  if (S.done.includes(5))
    return { text: 'The town is free!', sub: 'Write your story', to: 'stand', point: true, face: 'hero' + S.hero };
  const i = crystals();
  return { text: 'Find ' + missions[i][0], sub: quests[i][0], to: 'guide' + i, point: true, face: 'guide' + i };
}

function townObjects() {
  const list = wildSpots(),
    next = crystals();
  town.sites.forEach(([[x, y]], i) => {
    let badge = '';
    if (S.active?.stage === i) {
      const t = S.active.trail;
      if (questLive()) badge = t.returned ? '' : !t.accepted || taskDone() ? '!' : '?';
    } else if (!S.active && i === next) badge = '!';
    list.push({ key: 'guide' + i, x, y, look: 'guide' + i, label: missions[i][0], verb: 'Talk', badge, named: true });
  });
  for (const s of town.spots) {
    const o = { ...s, label: s.name, verb: s.verb || 'Talk' };
    if (s.walk) {
      const at = (neighbours[s.key] ??= { x: s.x, y: s.y, dir: 0, wait: 1 + Math.random() * 3, to: s.x });
      o.x = at.x;
      o.y = at.y;
    }
    if (s.key === 'home') o.label = S.name + '’s house';
    list.push(o);
  }
  town.barriers.forEach((b, i) => {
    if (crystals() >= b.need) return;
    const x = b.x + b.w / 2,
      y = b.y + b.h / 2 + 0.4;
    list.push({ key: 'ice' + i, x, y, ice: b, label: 'Frozen road', verb: 'Look', reach: 2.6 });
  });
  if (questLive() || S.active?.trail?.encounter === 2) {
    const t = trail(),
      spots = town.sites[run.stage],
      words = clue()[1].split('|');
    const add = (key, k, extra) => list.push({ key, x: spots[k][0], y: spots[k][1], named: true, ...extra });
    if (t.returned) {
      const id = rivals[run.stage];
      add('boss', 1, { boss: bossSprite(id), label: pictures[id], verb: 'Talk', cls: 'unlocked', reach: bossReach, badge: '!' });
    } else add('gate', 1, { cell: townArt.GATE, label: 'Locked', verb: 'Portal', cls: 'sealed', reach: 2.2 });
    if (questLive() && !t.open) add('treasure', 2, { cell: townArt.CHEST, label: 'Chest', verb: 'Open chest', cls: 'treasure' });
    if (t.accepted) {
      for (let i = 0; i < 2; i++)
        if (!t.won.includes(i)) add('mob' + i, 3 + i, { cell: mobID(i), label: smallNames[mobID(i)], verb: 'Fight', cls: 'patrol' });
      if (t.found.length < 2)
        for (let i = 0; i < 4; i++)
          if (!t.found.includes(i)) add('word' + i, 5 + i, { cell: townArt.SCROLL, label: words[t.order[i]], verb: 'Pick up', cls: 'scroll' });
    }
  }
  for (const o of list) {
    o.home = [o.x, o.y];
    if (o.look || o.wild !== undefined || o.cls === 'patrol' || o.boss)
      o.radius = o.boss ? 1.4 : o.cls === 'patrol' ? 1.1 : 0.95;
    if (o.cls === 'patrol') {
      // Patrol only as far as the ground is clear.
      const reach = (d) => {
        let n = 0;
        while (n < 2 && free(o.x + d * (n + 0.8), o.y)) n += 0.25;
        return n;
      };
      o.span = [reach(-1), reach(1)];
    }
  }
  return list;
}

function explore() {
  prepareTown();
  run = S.active || null;
  settle();
  const pos = S.at,
    objects = townObjects(),
    bodies = objects.filter((o) => o.radius),
    task = goal();
  const clearStep = (x, y, u, v) => !bodies.some((o) => town.crosses(x, y, u, v, o));
  // Older saves may place the hero on a character, or a patrol may have just spawned.
  if (!clearStep(pos[0], pos[1], pos[0], pos[1])) {
    const [x, y] = pos;
    outer: for (let r = 1; r <= 4; r++) {
      for (const [dx, dy] of [[0, r], [r, 0], [-r, 0], [0, -r], [r, r], [-r, r], [r, -r], [-r, -r]]) {
        if (free(x + dx, y + dy) && clearStep(x + dx, y + dy, x + dx, y + dy)) {
          pos[0] += dx;
          pos[1] += dy;
          break outer;
        }
      }
    }
    save();
  }
  if (run?.trail?.encounter === 2 && !trail().paused) {
    trail().paused = true;
    save();
  }
  const t = questLive() ? trail() : null;
  view(
    'explore',
    `<section class="trailView" id="horizon"><canvas id="terrain" role="img" aria-label="The town, seen from above"></canvas>
 <div id="labels">${objects
   .map(
     (o) => `<button type="button" class="entity ${o.cls || ''} ${o.named ? 'named' : ''}" data-place="${o.key}" aria-label="${esc(o.label)}" hidden>
 ${o.badge ? `<i>${o.badge}</i>` : ''}<span>${esc(o.label)}</span></button>`,
   )
   .join('')}<button class="entity" id="partner" aria-label="Talk to ${esc(partnerName())}"><span>${esc(partnerName())} · P</span></button>
 ${buddy() >= 0 ? `<button class="entity" id="mainPet" aria-label="Talk to ${esc(S.nick)}"><span>${esc(S.nick)}</span></button>` : ''}
 <div id="speech" role="status" hidden></div></div>
 <div class="missionBar"><button class="missionGoal" id="objective">${faceOf(task.face)}<span>${esc(task.text)}<small>${esc(task.sub)} ${icon('right')}</small></span></button>
 ${t ? `<div class="tallies"><span title="Scrolls">${trailPic(14)} ${t.found.length}/2</span><span title="Monsters">${trailPic(mobID(0))} ${t.won.length}/2</span><span class="roamHP">♥ ${run.hp}</span></div>` : ''}</div>
 <div class="touchPad">${['Up', 'Left', 'Right', 'Down'].map((d, i) => `<button aria-label="Move ${d}" data-dir="Arrow${d}">${'↑←→↓'[i]}</button>`).join('')}</div>
 <button id="fieldGuide" data-do="guide">${wildArt.image(buddy() < 0 ? 0 : buddy())}<span>Wordlings <b>${friends().length}/${wordlings.length}</b></span><kbd>G</kbd></button>
 <button id="runToggle" aria-pressed="${runToggle}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 5 7 7-7 7M13 5l7 7-7 7"/></svg>Run<kbd>Shift</kbd></button>
 <button class="primary" id="interact" disabled>Interact</button></section>`,
  );
  const port = $('horizon'),
    land = $('terrain'),
    g = land.getContext('2d'),
    dark = townArt.canvas(1, 1),
    shade = dark.getContext('2d'),
    use = $('interact'),
    speech = $('speech');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const keys = new Set(),
    events = new AbortController();
  const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: events.signal });
  const directions = {
    ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
    w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
  };
  let vw = 0,
    vh = 0,
    zoom = 3,
    camX = 0,
    camY = 0,
    path = [],
    tapDir = null,
    tapLeft = 0,
    target = null,
    marker = null,
    near = null,
    talking = null,
    elapsed = 0,
    stride = 0,
    last = performance.now(),
    sinceSave = 0,
    size = '',
    stale = true,
    wasMoving = false,
    frame;
  const prints = [], puffs = [];
  const companion = buddy();
  const face = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 3 : 2) : dy < 0 ? 1 : 0);
  // One trail shared by the main pet and the selected Wordling. Each follows at
  // a fixed distance along the route and faces the direction of its own step.
  const spacing = pet() >= 8 ? 1.75 : 1.35;
  const party = (companion < 0 ? [-1] : [-1, companion]).map((id, i) => ({
    id, gap: spacing * (i + 1), dir: pos[2], el: $(id < 0 && companion >= 0 ? 'mainPet' : 'partner'),
  }));
  const footsteps = [[pos[0], pos[1]]];
  const apart = (x, y, group) => group.every(([u, v]) => Math.hypot(u - x, v - y) >= 0.95);
  function spaceFor(x, y, group) {
    return free(x, y) && clearStep(x, y, x, y) && apart(x, y, group);
  }
  // Start in a line where possible, turning at walls or other characters.
  const sides = [[-1, 0], [1, 0], [0, 1], [0, -1]];
  for (const member of party) {
    const [x, y] = footsteps.at(-1);
    const offset = sides.find(([dx, dy]) => {
      const u = x + dx * spacing, v = y + dy * spacing;
      return spaceFor(u, v, footsteps) && free((x + u) / 2, (y + v) / 2) && clearStep(x, y, u, v);
    });
    if (!offset) break;
    footsteps.push([x + offset[0] * spacing, y + offset[1] * spacing]);
  }
  function recordStep() {
    if (pos[0] !== footsteps[0][0] || pos[1] !== footsteps[0][1])
      footsteps.unshift([pos[0], pos[1]]);
  }
  function follow() {
    const taken = [footsteps[0]];
    let j = 1, travelled = 0;
    for (const member of party) {
      let [x, y] = footsteps.at(-1);
      while (j < footsteps.length) {
        const [a, b] = footsteps[j - 1], [u, v] = footsteps[j];
        const len = Math.hypot(u - a, v - b);
        if (travelled + len + 1e-8 >= member.gap) {
          const fraction = (member.gap - travelled) / len;
          x = a + (u - a) * fraction;
          y = b + (v - b) * fraction;
          member.dir = face(a - u, b - v);
          break;
        }
        travelled += len;
        j++;
      }
      // Give way when the hero doubles back or a villager enters the trail.
      member.hidden = false;
      if (!spaceFor(x, y, taken)) {
        const [u, v] = taken.at(-1);
        const side = sides.find(([dx, dy]) => spaceFor(u + dx, v + dy, taken) &&
          clearStep(u, v, u + dx, v + dy));
        if (!side) {
          member.hidden = true;
          continue;
        }
        x = u + side[0];
        y = v + side[1];
        member.dir = face(u - x, v - y);
      }
      member.x = x;
      member.y = y;
      taken.push([x, y]);
    }
    if (j < footsteps.length) footsteps.length = j + 1;
  }
  follow();
  const flakes = calm ? [] : Array.from({ length: 70 }, () => [Math.random(), Math.random(), 0.5 + Math.random()]);
  // Roads that melted since the last visit crack apart once.
  const thawing = town.barriers.filter((b) => crystals() >= b.need && (S.thawed || 0) < b.need);
  let thaw = thawing.length ? (calm ? 0 : 2.6) : 0;
  if (thawing.length) {
    S.thawed = crystals();
    save();
    toast('The road to ' + quests[Math.min(5, crystals())][0] + ' has melted!');
  }

  function resize() {
    const w = port.clientWidth,
      h = port.clientHeight;
    if (!w || !h || size === w + '/' + h + '/' + devicePixelRatio) return;
    size = w + '/' + h + '/' + devicePixelRatio;
    stale = true;
    const dpr = devicePixelRatio || 1,
      want = Math.max(2, Math.min(5, Math.sqrt(w * h) / 330));
    zoom = Math.max(1, Math.round(want * dpr)) / dpr;
    vw = Math.ceil(w / zoom);
    vh = Math.ceil(h / zoom);
    for (const c of [land, dark]) {
      c.width = vw;
      c.height = vh;
    }
    land.style.width = vw * zoom + 'px';
    land.style.height = vh * zoom + 'px';
    g.imageSmoothingEnabled = shade.imageSmoothingEnabled = false;
  }
  const watch = new ResizeObserver(resize);
  watch.observe(port);
  resize();

  const dist = (o) => Math.hypot(pos[0] - o.x, pos[1] - o.y);
  function stop() {
    keys.clear();
    tapLeft = 0;
    path = [];
    target = marker = null;
  }
  function go(to, object = null) {
    stop();
    const found = town.route(pos, to, thawLevel(), bodies, object ? (object.reach || 1.9) - 0.1 : 0);
    path = found.path;
    target = object;
    if (!object && path.length) marker = path.at(-1);
    if (!path.length && object) arrive();
  }
  const goTo = (o) => go([o.x, o.y], o);
  trackWild = (i) => goTo(objects.find((o) => o.wild === i));
  function arrive() {
    const o = target;
    stop();
    if (!o) return;
    if (dist(o) > (o.reach || 1.9)) return toast('You can’t get there yet.');
    pos[2] = face(o.x - pos[0], o.y - pos[1]);
    meet(o);
  }
  function meet(o) {
    save();
    if (o.wild !== undefined) return encounter(o.wild);
    if (o.key.startsWith('guide')) {
      const i = +o.key.slice(5);
      if (S.active?.stage !== i) return intro(i);
      if (run.trail?.returned) return speak();
      return questLive() ? visit('friend') : resume();
    }
    if (o.ice)
      return toast('Solid ice! Find the crystal at ' + quests[o.ice.need - 1][0] + ' to melt this road.');
    if (o.use) return action(o.use);
    if (o.lines) return say(o);
    visit(o.key);
  }
  function say(o) {
    const lines = o.lines[season()],
      n = (chatter[o.key] = ((chatter[o.key] ?? -1) + 1) % lines.length);
    talking = o;
    speech.innerHTML = `<b>${esc(o.label)}</b>${esc(lines[n])}`;
    speech.hidden = false;
    if (neighbours[o.key]) neighbours[o.key].wait = 5;
    fx('tap');
  }
  function hush() {
    talking = null;
    speech.hidden = true;
  }
  function interact() {
    if (modal.open) return;
    if (!near) return toast('Walk up to a person, a door or a scroll.');
    stop();
    pos[2] = face(near.x - pos[0], near.y - pos[1]);
    meet(near);
  }
  for (const o of objects) {
    o.el = port.querySelector('[data-place="' + o.key + '"]');
    listen(o.el, 'click', () => goTo(o));
  }
  listen($('objective'), 'click', () => {
    if (task.act) {
      stop();
      return task.act();
    }
    const o = objects.find((v) => v.key === task.to);
    if (o) goTo(o);
  });
  listen(land, 'click', (e) => {
    const r = land.getBoundingClientRect();
    go([
      Math.max(0, Math.min(town.W - 0.1, (camX + (e.clientX - r.left) / zoom) / TILE)),
      Math.max(0, Math.min(town.H - 0.1, (camY + (e.clientY - r.top) / zoom) / TILE)),
    ]);
  });
  listen(use, 'click', interact);
  const runButton = $('runToggle'), partner = $('partner');
  let shiftHeld = false;
  function showSpeed() {
    runButton.setAttribute('aria-pressed', String(runToggle || shiftHeld));
  }
  listen(runButton, 'click', () => {
    runToggle = !runToggle;
    showSpeed();
  });
  for (const member of party) listen(member.el, 'click', () => {
    stop();
    talkToBuddy(member.id);
  });

  const fits = (x, y) =>
    free(x - 0.28, y - 0.2) && free(x + 0.28, y - 0.2) && free(x - 0.28, y + 0.2) && free(x + 0.28, y + 0.2);
  function walk(dx, dy) {
    // Try each axis alone so the player slides along walls.
    const stuck = !fits(pos[0], pos[1]);
    const can = (x, y) => {
      if (!(stuck ? free : fits)(x, y)) return false;
      const hit = bodies.find((o) => town.crosses(pos[0], pos[1], x, y, o));
      if (hit?.wild !== undefined && !modal.open) {
        stop();
        meet(hit);
      }
      return !hit;
    };
    let moved = false;
    if (dx && can(pos[0] + dx, pos[1])) {
      pos[0] += dx;
      moved = true;
    }
    if (dy && !modal.open && can(pos[0], pos[1] + dy)) {
      pos[1] += dy;
      moved = true;
    }
    if (moved) recordStep();
    return moved;
  }
  function press(dir) {
    path = [];
    target = marker = null;
    // A short tap finishes one stride even if released between animation frames.
    if (!keys.has(dir)) {
      const [dx, dy] = directions[dir];
      pos[2] = face(dx, dy);
      tapDir = dir;
      tapLeft = 1;
    }
    keys.add(dir);
  }
  for (const b of port.querySelectorAll('[data-dir]')) {
    listen(b, 'pointerdown', (e) => {
      e.preventDefault();
      b.setPointerCapture(e.pointerId);
      press(b.dataset.dir);
    });
    listen(b, 'lostpointercapture', () => keys.delete(b.dataset.dir));
    listen(b, 'click', (e) => {
      if (e.detail === 0) {
        const [x, y] = directions[b.dataset.dir];
        go([pos[0] + 2 * x, pos[1] + 2 * y]);
      }
    });
  }
  const norm = (e) => (e.key.length === 1 ? e.key.toLowerCase() : e.key);
  listen(window, 'keydown', (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey || modal.open) return;
    const k = norm(e);
    if (Object.hasOwn(directions, k)) {
      e.preventDefault();
      press(k);
    } else if (k === 'e' || (k === ' ' && document.activeElement === game)) {
      e.preventDefault();
      if (!e.repeat) interact();
    } else if (k === 'Shift') {
      shiftHeld = true;
      showSpeed();
    } else if (k === 'm') townMap();
    else if (k === 'p') partner.click();
    else if (k === 'g') fieldGuide();
  });
  listen(window, 'keyup', (e) => {
    keys.delete(norm(e));
    if (e.key === 'Shift') {
      shiftHeld = false;
      showSpeed();
    }
  });
  listen(window, 'blur', () => {
    stop();
    shiftHeld = false;
    showSpeed();
    save();
  });
  listen(window, 'pagehide', save);

  function movePlayer(dt) {
    let moving = false;
    const pace = (shiftHeld || runToggle ? 10 : 6.2) * dt;
    if (keys.size || tapLeft > 0) {
      let dx = 0,
        dy = 0;
      for (const k of keys.size ? keys : [tapDir]) {
        dx += directions[k][0];
        dy += directions[k][1];
      }
      const n = Math.hypot(dx, dy);
      const step = keys.size ? pace : Math.min(pace, tapLeft);
      tapLeft = keys.size > 1 || !n ? 0 : Math.max(0, tapLeft - step);
      if (n) {
        if (!(dx && dy)) pos[2] = face(dx, dy);
        moving = walk((dx / n) * step, (dy / n) * step);
        if (step > 0 && !moving) tapLeft = 0;
      }
    } else if (path.length) {
      let left = pace * (calm ? 5 : 1);
      moving = true;
      while (left > 0 && path.length) {
        const [x, y] = path[0],
          dx = x - pos[0],
          dy = y - pos[1],
          gap = Math.hypot(dx, dy);
        // A villager may have stepped onto a route since it was planned.
        if (!clearStep(pos[0], pos[1], x, y)) {
          if (target) goTo(target);
          else go(marker);
          return false;
        }
        if (gap > 0.05) pos[2] = face(dx, dy);
        if (gap <= left) {
          pos[0] = x;
          pos[1] = y;
          path.shift();
          left -= gap;
        } else {
          pos[0] += (dx / gap) * left;
          pos[1] += (dy / gap) * left;
          left = 0;
        }
        recordStep();
      }
      if (!path.length) {
        moving = false;
        marker = null;
        if (target) arrive();
      }
    }
    return moving;
  }
  function moveOthers(dt) {
    const room = (o, x) => Math.hypot(pos[0] - x, pos[1] - o.y) >= o.radius &&
      party.every((p) => p.hidden || Math.hypot(p.x - x, p.y - o.y) >= o.radius) &&
      bodies.every((b) => b === o || Math.hypot(b.x - x, b.y - o.y) >= Math.max(b.radius, o.radius));
    for (const o of objects) {
      if (o.span && !calm && o !== target && o !== near) {
        const x = o.x + (o.flip ? 1 : -1) * dt * 1.45;
        if (x < o.home[0] - o.span[0] || x > o.home[0] + o.span[1] || !room(o, x)) o.flip = !o.flip;
        else o.x = x;
      }
      const n = o.walk && neighbours[o.key];
      if (!n) continue;
      n.walking = false;
      if (talking === o || target === o || (near === o && !calm)) n.dir = face(pos[0] - n.x, pos[1] - n.y);
      else if ((n.wait -= dt) <= 0 && !calm) {
        const d = n.to - n.x;
        if (Math.abs(d) < 0.05) {
          n.wait = 1.5 + Math.random() * 4;
          n.to = town.spots.find((s) => s.key === o.key).x + (Math.random() * 2 - 1) * o.walk;
          n.dir = Math.random() < 0.6 ? 0 : n.dir;
        } else {
          const x = n.x + Math.sign(d) * Math.min(Math.abs(d), 1.7 * dt);
          if (free(x + Math.sign(d) * 0.4, n.y) && room(o, x)) {
            n.x = x;
            n.dir = face(d, 0);
            n.walking = true;
          } else n.to = n.x;
        }
      }
      o.x = n.x;
      o.home[0] = n.x;
    }
  }

  // ---------- Drawing ----------
  const lights = [];
  for (const o of town.things) {
    const x = o.x * TILE,
      y = o.y * TILE;
    if (o.kind === 'lamp') lights.push([x, y - 26, 'warm']);
    if (o.kind === 'house') lights.push([x, y - 22, 'big']);
    if (o.kind === 'hall') lights.push([x - 34, y - 20, 'big'], [x + 34, y - 20, 'big']);
    if (o.kind === 'library') lights.push([x - 10, y - 24, 'big'], [x + 60, y - 24, 'big'], [x - 76, y - 40, 'warm'], [x - 76, y - 90, 'warm']);
    if (o.kind === 'bakery') lights.push([x + 38, y - 18, 'big'], [x - 40, y - 18, 'big']);
    if (o.kind === 'greatTree') lights.push([x - 52, y - 70, 'big'], [x + 52, y - 70, 'big'], [x, y - 40, 'warm']);
    if (o.kind === 'cave') lights.push([x, y - 22, 'teal'], [x - 50, y - 16, 'teal'], [x + 50, y - 16, 'teal']);
    if (o.kind === 'castle') lights.push([x, y - 16, 'violet'], [x - 60, y - 40, 'violet'], [x + 60, y - 40, 'violet'], [x, y - 130, 'violet']);
    if (o.kind === 'crystal') lights.push([x, y - 8, o.v === 1 ? 'violet' : 'teal']);
    if (o.kind === 'brazier') lights.push([x, y - 20, 'violet']);
    if (o.kind === 'fountain') lights.push([x, y - 14, 'teal']);
  }
  const chimneys = town.things
    .filter((o) => o.kind === 'house' || o.kind === 'bakery')
    .map((o) =>
      o.kind === 'bakery'
        ? [o.x * TILE + 44, o.y * TILE - 122, '#ffc3d9']
        : [o.x * TILE + (o.look % 2 ? -1 : 1) * (o.w * 8 - 17), o.y * TILE - 82, '#dfe6fb'],
    );
  function cellOf(k, x, y, flip, lift = 0) {
    if (!small.complete) return;
    g.save();
    g.translate(Math.round(x), Math.round(y - lift));
    if (flip) g.scale(-1, 1);
    g.drawImage(small, k * 40, 0, 40, 40, -20, -39, 40, 40);
    g.restore();
  }
  function shadow(x, y, w) {
    g.fillStyle = 'rgba(29,26,63,.3)';
    g.fillRect(Math.round(x - w), Math.round(y - 2), w * 2, 3);
    g.fillRect(Math.round(x - w + 2), Math.round(y - 3), w * 2 - 4, 5);
  }
  function drawBody(look, x, y, dir, moving, phase) {
    const c = townArt.person(look, dir === 3 ? 2 : dir, moving ? [1, 0, 3, 2][Math.floor(phase) % 4] : 0);
    shadow(x, y, 7);
    g.save();
    g.translate(Math.round(x), Math.round(y));
    if (dir === 3) g.scale(-1, 1);
    g.drawImage(c, -12, -34);
    g.restore();
  }
  const ambient = daylight();

  function draw() {
    stale = false;
    let fx0 = pos[0],
      fy0 = pos[1];
    if (thaw > 0 && thawing.length) {
      // Look at the melting road, then return to the player.
      const b = thawing[0],
        k = Math.min(1, thaw / 0.7, (2.6 - thaw) / 0.5);
      fx0 += (b.x + b.w / 2 - fx0) * k;
      fy0 += (b.y + b.h / 2 - fy0) * k;
    }
    camX = Math.round(Math.max(0, Math.min(town.W * TILE - vw, fx0 * TILE - vw / 2)));
    camY = Math.round(Math.max(0, Math.min(town.H * TILE - vh, fy0 * TILE - 12 - vh / 2)));
    g.drawImage(groundArt, camX, camY, vw, vh, 0, 0, vw, vh);
    // Glints on open water
    g.fillStyle = '#e6fbff';
    for (let y = camY >> 4; y <= (camY + vh) >> 4; y++)
      for (let x = camX >> 4; x <= (camX + vw) >> 4; x++)
        if (town.at(x, y) === town.T.WATER) {
          const n = (x * 7 + y * 13 + Math.floor(calm ? 0 : elapsed * 1.6)) % 9;
          if (n < 2) g.fillRect(x * 16 + ((x * 5 + y * 3) % 10) - camX, y * 16 + ((y * 7) % 12) - camY, 4 + n * 2, 1);
        }
    for (const p of prints) {
      g.fillStyle = `rgba(96,116,176,${0.4 * Math.min(1, p[2] / 2)})`;
      g.fillRect(p[0] - camX, p[1] - camY, 2, 2);
    }
    if (marker) {
      const x = Math.round(marker[0] * TILE - camX),
        y = Math.round(marker[1] * TILE - camY),
        s = calm ? 0 : Math.round(Math.sin(elapsed * 7));
      g.fillStyle = '#ffe08a';
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        g.fillRect(x + a * (6 + s) - 1, y + b * (4 + s) - 1, 3, 1);
        g.fillRect(x + a * (6 + s), y + b * (4 + s) - 1, 1, 3);
      }
    }
    // Everything standing on the ground is drawn from back to front.
    const scene = [];
    const things = town.things,
      top = camY / TILE,
      low = (camY + vh) / TILE;
    for (const o of things) {
      if (o.y < top) continue;
      const tall = o.w ? 14 : 4;
      if (o.y > low + 14) break;
      if (o.y > low + tall) continue;
      const half = o.w ? o.w / 2 + 4 : 2;
      if (o.x + half < camX / TILE || o.x - half > (camX + vw) / TILE) continue;
      scene.push([o.y, () => {
        const c = townArt.prop(o),
          x = Math.round(o.x * TILE - c.width / 2 - camX),
          y = Math.round(o.y * TILE - c.height + 2 - camY);
        if (!o.w && town.at(Math.floor(o.x), Math.floor(o.y - 0.5))) shadow(o.x * TILE - camX, o.y * TILE - camY, Math.min(9, c.width / 2 - 2));
        g.drawImage(c, x, y);
      }]);
    }
    for (const o of objects) {
      const x = o.x * TILE - camX,
        y = o.y * TILE - camY;
      if (x < -60 || y < -10 || x > vw + 60 || y > vh + 70) continue;
      const n = neighbours[o.key];
      if (o.look) scene.push([o.y, () => drawBody(o.look, x, y, n ? n.dir : o === near ? face(pos[0] - o.x, pos[1] - o.y) : 0, n?.walking, elapsed * 7)]);
      else if (o.kind) scene.push([o.y, () => {
        const c = townArt.prop(o);
        g.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height + 1));
      }]);
      else if (o.boss) scene.push([o.y, () => {
        if (!o.boss.naturalWidth) return;
        const lift = calm ? 0 : Math.round(Math.sin(elapsed * 3) * 2);
        shadow(x, y, 15);
        g.drawImage(o.boss, Math.round(x - o.boss.width / 2), Math.round(y - o.boss.height - lift));
      }]);
      else if (o.wild !== undefined) scene.push([o.y, () => {
        shadow(x, y, 7);
        drawWild(g, o.wild, x, y, elapsed, calm);
      }]);
      else if (o.cell !== undefined) scene.push([o.y, () => {
        const bob = calm ? 0 : o.cls === 'patrol' ? Math.abs(Math.sin(elapsed * 5 + o.home[1])) * 4 : o.cls === 'scroll' ? 2 + Math.sin(elapsed * 3 + o.home[0]) * 2 : 0;
        shadow(x, y, o.cls === 'scroll' ? 5 : 10);
        cellOf(o.cell, x, y, o.flip, bob);
      }]);
    }
    const ice = (b, fade) => {
      for (let j = 0; j < b.h; j++)
        for (let i = 0; i < b.w; i++)
          scene.push([b.y + j + 0.9, () => {
            g.globalAlpha = fade;
            g.drawImage(townArt.iceBlock, (b.x + i) * TILE - 1 - camX, (b.y + j) * TILE - 13 - camY + Math.round((1 - fade) * 14));
            g.globalAlpha = 1;
          }]);
    };
    for (const b of town.barriers) if (crystals() < b.need) ice(b, 1);
    if (thaw > 0) for (const b of thawing) ice(b, Math.max(0, Math.min(1, thaw - 0.9)));
    const hero = [pos[0] * TILE - camX, pos[1] * TILE - camY];
    scene.push([pos[1] + 0.001, () => drawBody('hero' + S.hero, ...hero, pos[2] || 0, wasMoving && !calm, stride)]);
    for (const p of party) if (!p.hidden) scene.push([p.y, () => {
      const x = Math.round(p.x * TILE - camX), y = Math.round(p.y * TILE - camY),
        id = pet(), left = p.dir === 3,
        lift = wasMoving && !calm ? Math.round(Math.abs(Math.sin(stride * 1.6 + p.gap)) * 3) : 0;
      shadow(x, y, p.id < 0 && id >= 8 ? 9 : 6);
      if (p.id < 0 && (id < 4 || p.dir >= 2)) {
        cellOf(townArt.petCell[id], x, y, left !== [4, 8].includes(id), lift);
        return;
      }
      const sprite = p.id < 0 ? wildArt.petViews[S.egg][p.dir] : wildArt.views[p.id][left ? 2 : p.dir];
      const size = p.id < 0 && id >= 8 ? 34 : 24;
      g.save();
      g.translate(x, y - lift);
      if (left) g.scale(-1, 1);
      g.drawImage(sprite, -size / 2, -size, size, size);
      g.restore();
    }]);
    scene.sort((a, b) => a[0] - b[0]);
    for (const s of scene) s[1]();

    for (const p of puffs) {
      g.globalAlpha = Math.min(0.75, p[2] * 0.35);
      g.fillStyle = p[3];
      const s = Math.round(5 + (3 - p[2]) * 2);
      g.fillRect(Math.round(p[0] - camX - s / 2), Math.round(p[1] - camY - s / 2 + 1), s, s - 2);
      g.fillRect(Math.round(p[0] - camX - s / 2 + 1), Math.round(p[1] - camY - s / 2), s - 2, s);
    }
    g.globalAlpha = 1;
    // Light: a dusk colour, lifted around lamps and windows.
    shade.globalCompositeOperation = 'source-over';
    shade.fillStyle = `rgb(${ambient})`;
    shade.fillRect(0, 0, vw, vh);
    shade.globalCompositeOperation = 'lighter';
    const lamp = (x, y, kind) => {
      const c = glows[kind],
        r = c.width / 2;
      x -= camX;
      y -= camY;
      if (x > -r && y > -r && x < vw + r && y < vh + r) shade.drawImage(c, Math.round(x - r), Math.round(y - r));
    };
    for (const l of lights) lamp(...l);
    lamp(pos[0] * TILE, pos[1] * TILE - 12, 'warm');
    for (const o of objects) if (o.key === 'gate' || o.boss || o.cls === 'scroll' || o.wild !== undefined) lamp(o.x * TILE, o.y * TILE - 12, o.key === 'gate' || o.boss ? 'violet' : 'warm');
    g.globalCompositeOperation = 'multiply';
    g.drawImage(dark, 0, 0);
    g.globalCompositeOperation = 'source-over';
    if (season() < 2) {
      g.fillStyle = '#ffffff';
      for (const f of flakes) {
        const s = f[2] > 1.2 ? 2 : 1;
        g.fillRect(Math.round(((f[0] * vw - camX * 0.6 + Math.sin(elapsed + f[2] * 9) * 6) % vw + vw) % vw), Math.round(((f[1] * vh + elapsed * 26 * f[2] - camY * 0.6) % vh + vh) % vh), s, s);
      }
    }
    pointer();
    placeLabels();
  }
  // A gold arrow at the edge of the screen when the next goal is out of sight.
  function pointer() {
    const o = task.point && !thaw && objects.find((v) => v.key === task.to);
    if (!o) return;
    const x = o.x * TILE - camX,
      y = o.y * TILE - 14 - camY;
    if (x > 8 && y > 26 && x < vw - 8 && y < vh - 8) return;
    const cx = vw / 2,
      cy = vh / 2,
      dx = x - cx,
      dy = y - cy;
    const k = Math.min((vw / 2 - 16) / Math.abs(dx || 1), (vh / 2 - 30) / Math.abs(dy || 1)),
      a = Math.atan2(dy, dx),
      bob = calm ? 0 : Math.sin(elapsed * 5) * 2;
    const ax = cx + dx * k + Math.cos(a) * bob,
      ay = cy + dy * k + Math.sin(a) * bob;
    for (const [size, colour] of [[9, '#472636'], [6.5, '#ffd95c']]) {
      g.fillStyle = colour;
      g.beginPath();
      for (const [r, q] of [[1, 0], [0.95, 2.35], [0.35, Math.PI], [0.95, -2.35]])
        g.lineTo(ax + Math.cos(a + q) * size * r, ay + Math.sin(a + q) * size * r);
      g.fill();
    }
  }
  function placeLabels() {
    for (const p of party) {
      p.el.hidden = p.hidden;
      if (p.hidden) continue;
      p.el.dataset.facing = ['down', 'up', 'right', 'left'][p.dir];
      p.el.style.cssText = `width:${18 * zoom}px;height:${21 * zoom}px;transform:translate(${Math.round((p.x * TILE - camX - 9) * zoom)}px,${Math.round((p.y * TILE - camY - 21) * zoom)}px)`;
    }
    for (const o of objects) {
      const x = (o.x * TILE - camX) * zoom,
        y = (o.y * TILE - camY) * zoom;
      const seen = x > 0 && y > 20 && x < vw * zoom && y < vh * zoom + 10;
      if (o.seen !== seen) {
        o.seen = seen;
        o.el.hidden = !seen;
      }
      if (!seen) continue;
      const tall = o.boss ? o.boss.height || 44 : o.key === 'gate' ? 40 : o.ice ? 30 : o.cls === 'scroll' ? 18 : 28,
        wide = o.boss ? o.boss.width || 44 : o.key === 'gate' ? 34 : o.ice ? o.ice.w * 16 : 22;
      o.el.style.cssText = `width:${wide * zoom}px;height:${tall * zoom}px;z-index:${Math.round(o.y * 16)};transform:translate(${Math.round(x - (wide * zoom) / 2)}px,${Math.round(y - tall * zoom)}px)`;
    }
    if (talking) {
      const half = speech.offsetWidth / 2 + 8,
        x = Math.max(half, Math.min(port.clientWidth - half, (talking.x * TILE - camX) * zoom));
      const y = Math.max(speech.offsetHeight + 74, (talking.y * TILE - 38 - camY) * zoom);
      speech.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-100%)`;
    }
  }

  function tick(now) {
    if (screen !== 'explore' || !land.isConnected) return;
    const dt = Math.max(0, Math.min(0.06, (now - last) / 1000));
    last = now;
    frame = requestAnimationFrame(tick);
    if (modal.open) {
      stop();
      wasMoving = false;
      if (stale) draw();
      return;
    }
    elapsed += dt;
    thaw = Math.max(0, thaw - dt);
    const before = [pos[0], pos[1]];
    const moving = movePlayer(dt);
    // Arriving can open another screen.
    if (screen !== 'explore' || !land.isConnected) return;
    if (moving) {
      const step = Math.floor(stride);
      stride += Math.hypot(pos[0] - before[0], pos[1] - before[1]) * 1.9;
      const floor = town.at(Math.floor(pos[0]), Math.floor(pos[1]));
      if (Math.floor(stride) !== step && [town.T.SNOW, town.T.MOSS, town.T.GINGER].includes(floor))
        prints.push([Math.round(pos[0] * TILE + (step % 2 ? 2 : -4)), Math.round(pos[1] * TILE - 1), 6]);
      sinceSave += dt;
      if (sinceSave > 0.8) {
        save();
        sinceSave = 0;
      }
    } else if (wasMoving) save();
    wasMoving = moving;
    for (const p of prints) p[2] -= dt;
    while (prints.length && prints[0][2] <= 0) prints.shift();
    if (!calm) {
      for (const [x, y, c] of chimneys)
        if (Math.random() < dt * 1.3 && Math.abs(x - pos[0] * TILE) < vw) puffs.push([x, y, 3, c]);
      for (const p of puffs) {
        p[0] += dt * 5;
        p[1] -= dt * 9;
        p[2] -= dt;
      }
      while (puffs.length && puffs[0][2] <= 0) puffs.shift();
    }
    follow();
    moveOthers(dt);
    const close =
      objects.filter((o) => dist(o) < (o.reach || 1.9)).sort((a, b) => dist(a) - dist(b))[0] || null;
    if (close !== near || !use.dataset.ready) {
      near?.el.classList.remove('nearby');
      near = close;
      near?.el.classList.add('nearby');
      use.textContent = near ? near.verb : 'Interact';
      use.dataset.ready = '1';
      use.disabled = !near;
      use.title = 'Press E to interact';
    }
    if (talking && dist(talking) > 4) hush();
    draw();
  }
  leaveTrail = () => {
    if (wasMoving) save();
    cancelAnimationFrame(frame);
    watch.disconnect();
    events.abort();
    trackWild = null;
    leaveTrail = null;
  };
  tick(last);
}

// The map is drawn from the same tiles, so it always matches the town.
let overview = null;
function townMap() {
  if (modal.open) return;
  const W = town.W * 8,
    H = town.H * 8;
  if (!overview) {
    overview = townArt.canvas(W, H);
    const o = overview.getContext('2d');
    o.scale(0.5, 0.5);
    o.drawImage(groundArt, 0, 0);
    for (const v of town.things) {
      const c = townArt.prop(v);
      o.drawImage(c, Math.round(v.x * TILE - c.width / 2), Math.round(v.y * TILE - c.height + 2));
    }
  }
  const next = crystals(),
    stage = S.active?.stage;
  const pins = town.districts
    .map(({ rect: [l, t, r, b] }, i) => {
      const locked = i > next,
        cleared = S.done.includes(i);
      return btn(
        'quest' + i,
        `<b>${locked ? icon('lock') : cleared ? icon('check') : i + 1}</b><span>${quests[i][0]}</span>`,
        'pin ' + (locked ? 'locked' : (stage ?? next) === i ? 'current' : cleared ? 'cleared' : ''),
        `style="--x:${((l + r) / 2 / town.W) * 100}%;--y:${((b - (b - t) * 0.16) / town.H) * 100}%" aria-label="${quests[i][0]} ${locked ? 'locked' : 'go here'}"`,
      );
    })
    .join('');
  pop(
    'Town map',
    `<div class="chart"><canvas id="chart" width="${W}" height="${H}" aria-hidden="true"></canvas>${pins}
 <img class="here" alt="You are here" src="${townArt.person('hero' + S.hero, 0, 0).toDataURL()}" style="left:${(S.at[0] / town.W) * 100}%;top:${(S.at[1] / town.H) * 100}%"></div>
 <p class="micro">Tap a place to go straight there, or close the map and walk.</p>
 <div class="actions">${btn('rush', icon('star') + 'Word rush')}${btn('parent', icon('chart') + 'Parent report')}${btn('home', icon('home') + 'Title screen')}</div>`,
  );
  modal.classList.add('wide');
  const m = $('chart').getContext('2d');
  m.drawImage(overview, 0, 0);
  town.districts.forEach(({ rect: [l, t, r, b] }, i) => {
    if (i <= next) return;
    m.fillStyle = 'rgba(16,20,58,.62)';
    m.fillRect((l - 3) * 8, (t < 20 ? 0 : t - 4) * 8, (r - l + 7) * 8, (t < 20 ? b + 5 : H) * 8);
  });
}
