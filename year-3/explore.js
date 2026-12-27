// A 1000 × 500 ground plane shared across aspect ratios. All coordinates are at foot level.
let leaveTrail;
function explore() {
  const t = trail(),
    stage = run.stage,
    locations = sites[stage],
    words = clue()[1].split('|');
  const objects = [];
  const add = (key, index, cls, graphic, label, badge = '') => {
    const [x, y] = locations[index];
    objects.push({ key, x, y, base: x, cls, graphic, label, badge });
  };
  add(
    'friend',
    0,
    'villager',
    trailPic(8 + stage),
    guideName(),
    t.returned ? '' : !t.accepted || taskDone() ? '!' : '?',
  );
  add(
    'gate',
    1,
    'portal ' + (t.returned ? 'unlocked' : 'sealed'),
    trailPic(15),
    t.returned ? 'Boss portal' : 'Locked',
    t.returned ? '' : icon('lock'),
  );
  if (!t.open) add('treasure', 2, 'treasure', art(15), 'Chest');
  for (let i = 0; i < 2; i++)
    if (!t.won.includes(i))
      add('mob' + i, 3 + i, 'patrol', trailPic(mobID(i)), smallNames[mobID(i)]);
  if (t.found.length < 2)
    for (let i = 0; i < 4; i++)
      if (!t.found.includes(i))
        add('word' + i, 5 + i, 'scroll', trailPic(14), t.accepted ? words[t.order[i]] : '?');
  const entities = objects
    .map(
      (
        o,
      ) => `<button type="button" class="entity ${o.cls}" data-place="${o.key}" aria-label="${o.label}" style="left:${o.x / 10}%;top:${o.y / 5}%;z-index:${o.y}">
 ${o.badge ? `<i>${o.badge}</i>` : ''}${o.graphic}<span>${o.label}</span></button>`,
    )
    .join('');
  const guide = t.accepted && !taskDone() && !t.returned;
  const movingFrames = [0, 1, 2]
    .map((k) => `<img src="assets/step-${S.hero * 3 + k}.webp" draggable="false" alt="">`)
    .join('');
  view(
    'explore',
    `<section class="trailView">
 <div class="missionBar"><div class="placeTitle"><small>${quests[stage][0]}</small><h2>${missions[stage][1]}</h2></div>
 <button class="missionGoal" id="objective">${trailPic(8 + stage)}<span>${missionHint()}<small>${guide ? 'Read clue' : t.returned ? 'Go to portal' : 'Walk to ' + guideName()} ${icon('right')}</small></span></button>
 <div class="tallies"><span title="Scrolls">${trailPic(14)} ${t.found.length}/2</span><span title="Monsters">${trailPic(mobID(0))} ${t.won.length}/2</span><span class="roamHP">♥ ${run.hp}</span></div></div>
 <div id="horizon"><div id="terrain" style="background-image:url(assets/land-${stage}.webp)">
 ${entities}
 <div id="follower">${fighter('helper', pet())}</div>
 <div id="walker"><div class="figure"><img src="assets/battle-${S.hero + 12}.webp" alt="">${movingFrames}</div><span>${esc(S.name)}</span></div>
 <div id="waypoint" hidden></div></div></div>
 <div class="guidance"><div class="walkKeys"><span>Move</span> <kbd>W A S D</kbd> or <kbd>← ↑ ↓ →</kbd></div>
 <div class="touchPad">${['Left', 'Up', 'Down', 'Right'].map((d, i) => `<button aria-label="Move ${d}" data-dir="Arrow${d}">${'←↑↓→'[i]}</button>`).join('')}</div>
 <small>Tap to walk or choose a target</small>
 <button class="primary" id="interact">Interact</button></div></section>`,
  );
  const land = $('terrain'),
    port = $('horizon'),
    hero = $('walker'),
    pal = $('follower'),
    marker = $('waypoint'),
    use = $('interact');
  const pausedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const keys = new Set(),
    events = new AbortController();
  const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: events.signal });
  const directions = {
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    w: [0, -1],
    s: [0, 1],
    a: [-1, 0],
    d: [1, 0],
  };
  const dist = (o) => Math.hypot(t.x - o.x, t.y - o.y);
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  let dest = null,
    near = null,
    elapsed = 0,
    last = performance.now(),
    clock = 0,
    frame,
    wasMoving = false;
  let px = t.x - 61 * t.side,
    py = t.y + 13,
    petDir = t.side;
  function stop() {
    keys.clear();
    dest = null;
    marker.hidden = true;
  }
  function go(o) {
    stop();
    dest = o;
    if (!o.key) {
      marker.hidden = false;
      marker.style.left = o.x / 10 + '%';
      marker.style.top = o.y / 5 + '%';
    }
  }
  function interact() {
    if (modal.open) return;
    if (near) {
      stop();
      visit(near.key);
    } else toast('Move closer or tap a character or scroll.');
  }
  for (const o of objects) {
    o.el = land.querySelector('[data-place="' + o.key + '"]');
    listen(o.el, 'click', () => go(o));
  }
  listen($('objective'), 'click', () => {
    if (guide) {
      stop();
      speak();
    } else go(objects.find((o) => o.key === (t.returned ? 'gate' : 'friend')));
  });
  listen(land, 'click', (e) => {
    if (e.target !== land) return;
    const r = land.getBoundingClientRect();
    go({
      x: clamp(((e.clientX - r.left) / r.width) * 1000, 74, 926),
      y: clamp(((e.clientY - r.top) / r.height) * 500, 142, 439),
    });
  });
  listen(use, 'click', interact);
  function press(dir) {
    dest = null;
    marker.hidden = true;
    // A quick tap can start and end between animation frames.
    if (!keys.has(dir)) {
      const [dx, dy] = directions[dir];
      t.x = clamp(t.x + dx * 14, 74, 926);
      t.y = clamp(t.y + dy * 14, 142, 439);
      if (dx) t.side = dx;
      wasMoving = true;
    }
    keys.add(dir);
  }
  for (const b of game.querySelectorAll('[data-dir]')) {
    listen(b, 'pointerdown', (e) => {
      e.preventDefault();
      b.setPointerCapture(e.pointerId);
      press(b.dataset.dir);
    });
    listen(b, 'lostpointercapture', () => keys.delete(b.dataset.dir));
    listen(b, 'click', (e) => {
      if (e.detail === 0) {
        const [x, y] = directions[b.dataset.dir];
        go({ x: clamp(t.x + 60 * x, 74, 926), y: clamp(t.y + 60 * y, 142, 439) });
      }
    });
  }
  const norm = (e) => (e.key.length === 1 ? e.key.toLowerCase() : e.key);
  listen(window, 'keydown', (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey || modal.open) return;
    const key = norm(e);
    if (Object.hasOwn(directions, key)) {
      e.preventDefault();
      press(key);
    } else if (key === 'e' || (key === ' ' && document.activeElement === game)) {
      e.preventDefault();
      if (!e.repeat) interact();
    }
  });
  listen(window, 'keyup', (e) => keys.delete(norm(e)));
  listen(window, 'blur', () => {
    stop();
    save();
  });
  listen(window, 'pagehide', save);
  function place(el, x, y, dir) {
    el.style.left = x / 10 + '%';
    el.style.top = y / 5 + '%';
    el.style.zIndex = Math.round(y);
    el.classList.toggle('west', dir < 0);
  }
  function tick(now) {
    if (screen !== 'explore' || !land.isConnected) return;
    const dt = Math.max(0, Math.min(0.06, (now - last) / 1000));
    last = now;
    if (modal.open) {
      stop();
      frame = requestAnimationFrame(tick);
      return;
    }
    elapsed += dt;
    for (const o of objects)
      if (o.cls === 'patrol' && !pausedMotion) {
        const cycle = elapsed * 0.95 + Number(o.key.at(-1)) * 3;
        o.x = o.base + Math.sin(cycle) * 35;
        o.el.style.left = o.x / 10 + '%';
        o.el.classList.toggle('west', Math.cos(cycle) > 0);
      }
    let dx = 0,
      dy = 0,
      reached = null,
      pace = dt * (pausedMotion && dest ? 1000 : 315);
    for (const key of keys) {
      dx += directions[key][0];
      dy += directions[key][1];
    }
    if (dest) {
      dx = dest.x - t.x;
      dy = dest.y - t.y;
      const left = Math.hypot(dx, dy),
        radius = dest.key ? (dest.key === 'friend' || dest.key === 'gate' ? 91 : 72) : 0;
      if (left <= radius + 1) {
        reached = dest;
        dx = dy = 0;
        stop();
      } else pace = Math.min(pace, left - radius);
    }
    const length = Math.hypot(dx, dy),
      moving = length > 0;
    if (moving) {
      t.x = clamp(t.x + (pace * dx) / length, 74, 926);
      t.y = clamp(t.y + (pace * dy) / length, 142, 439);
      if (Math.abs(dx / length) > 0.15) t.side = Math.sign(dx);
      clock += dt;
      if (clock > 0.8) {
        save();
        clock = 0;
      }
    } else if (wasMoving) {
      save();
      clock = 0;
    }
    wasMoving = moving;
    hero.dataset.step = moving && !pausedMotion ? [1, 2, 3, 2][Math.floor(elapsed * 10) % 4] : 0;
    place(hero, t.x, t.y, t.side);
    const gap = Math.hypot(t.x - px, t.y - py);
    if (gap > 65) {
      const k = Math.min(1, (gap - 65) / gap);
      px += (t.x - px) * k;
      py += (t.y - py) * k;
      if (Math.abs(t.x - px) > 8) petDir = Math.sign(t.x - px);
    }
    place(pal, clamp(px, 35, 966), py, petDir);
    port.scrollLeft = (t.x / 1000) * land.clientWidth - port.clientWidth / 2;
    const close =
      objects
        .filter((o) => (!t.accepted ? o.key === 'friend' && dist(o) < 145 : dist(o) < 98))
        .sort((a, b) => dist(a) - dist(b))[0] || null;
    if (close !== near || !use.dataset.ready) {
      near?.el.classList.remove('nearby');
      near = close;
      near?.el.classList.add('nearby');
      use.textContent = near
        ? { friend: 'Talk', gate: 'Portal', treasure: 'Open chest' }[near.key] ||
          (near.cls === 'patrol' ? 'Fight' : 'Pick up')
        : 'Interact';
      use.dataset.ready = '1';
      use.disabled = !near;
      use.title = 'Press E to interact';
    }
    if (reached?.key) {
      visit(reached.key);
      if (!land.isConnected) return;
    }
    frame = requestAnimationFrame(tick);
  }
  leaveTrail = () => {
    if (wasMoving) save();
    cancelAnimationFrame(frame);
    events.abort();
    leaveTrail = null;
  };
  tick(last);
}
