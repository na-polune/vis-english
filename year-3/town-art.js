'use strict';
// Every tile, tree, building and person here is drawn in code at one pixel size.
const townArt = (() => {
  const INK = '#1d1a3f';
  const C = {
    snow: '#eef4ff', snow2: '#cfdcf6', snow3: '#a9bce6', snow4: '#8398cf',
    wood: '#8a5642', wood2: '#663a35', wood3: '#472636',
    glow: '#ffe08a', glow2: '#ffb04d', stone: '#9aa0c4', stone2: '#737aa6', stone3: '#535a86',
  };
  const hash = (x, y, s = 0) => {
    let n = Math.imul(x + 374761393 * s, 668265263) ^ Math.imul(y + 1274126177, 2246822519);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };
  function canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  // Draw on a small canvas, then add a one-pixel outline around the silhouette.
  function sprite(w, h, paint, ink = INK) {
    const c = canvas(w, h),
      g = c.getContext('2d', { willReadFrequently: true });
    const r = (x, y, ww, hh, col) => {
      g.fillStyle = col;
      g.fillRect(Math.round(x), Math.round(y), Math.round(ww), Math.round(hh));
    };
    paint(r, g);
    if (ink) {
      const im = g.getImageData(0, 0, w, h),
        d = im.data,
        was = new Uint8Array(w * h);
      for (let i = 0; i < w * h; i++) was[i] = d[i * 4 + 3] > 0 ? 1 : 0;
      const n = parseInt(ink.slice(1), 16);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          if (was[i]) continue;
          if ((x && was[i - 1]) || (x < w - 1 && was[i + 1]) || (y && was[i - w]) || (y < h - 1 && was[i + w]))
            d.set([n >> 16, (n >> 8) & 255, n & 255, 255], i * 4);
        }
      g.putImageData(im, 0, 0);
    }
    return c;
  }
  const disc = (r, cx, cy, rx, ry, col) => {
    for (let y = Math.ceil(-ry); y <= ry; y++) {
      const w = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (y / ry) ** 2)));
      if (w >= 0) r(cx - w, cy + y, w * 2 + 1, 1, col);
    }
  };
  const cone = (r, cx, top, h, half, cols) => {
    for (let y = 0; y < h; y++) {
      const w = Math.max(1, Math.round((half * (y + 1)) / h));
      r(cx - w, top + y, w * 2, 1, cols[1]);
      r(cx - w, top + y, Math.ceil(w * 0.6), 1, cols[0]);
      r(cx + w - Math.ceil(w * 0.55), top + y, Math.ceil(w * 0.55), 1, cols[2]);
      if (y % 5 === 4) r(cx - w, top + y, w * 2, 1, cols[2]);
    }
  };

  // ---------- Ground ----------
  function voronoi(size, cell, wobble, s) {
    const n = size / cell,
      out = [];
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        let a = 1e9,
          b = 1e9,
          id = 0,
          ox = 0,
          oy = 0;
        const gx = Math.floor(x / cell),
          gy = Math.floor(y / cell);
        for (let j = gy - 1; j <= gy + 1; j++)
          for (let i = gx - 1; i <= gx + 1; i++) {
            const u = (i + n) % n,
              v = (j + n) % n;
            const px = (i + 0.5 + (hash(u, v, s) - 0.5) * wobble) * cell,
              py = (j + 0.5 + (hash(u, v, s + 9) - 0.5) * wobble) * cell;
            const d = Math.hypot((x - px) * 0.86, (y - py) * 1.1);
            if (d < a) [b, a, id, ox, oy] = [a, d, v * n + u, x - px, y - py];
            else if (d < b) b = d;
          }
        out.push({ edge: b - a, id, lit: -(ox + oy) });
      }
    return out;
  }
  const slabs = (cell, wobble, s, tones, joint, light) => {
    const cells = voronoi(64, cell, wobble, s);
    return (x, y) => {
      const c = cells[(y & 63) * 64 + (x & 63)];
      if (c.edge < 1.25) return joint;
      if (c.edge < 2.4 && c.lit > cell * 0.3) return light;
      return tones[Math.floor(hash(c.id, s) * tones.length)];
    };
  };
  const speckle = (base, bits) => (x, y) => {
    const h = hash(x & 63, y & 63, 5);
    for (const [p, col] of bits) if (h < p) return col;
    return base;
  };
  const tufts = (base, dark, light) => (x, y) => {
    const cx = (x & 63) >> 3,
      cy = (y & 63) >> 3,
      h = hash(cx, cy, 3);
    if (h < 0.42) {
      const u = (x & 7) - 1 - Math.floor(h * 8),
        v = (y & 7) - 2;
      if (v === 0 && (u === 0 || u === 2)) return light;
      if (v === 1 && u >= 0 && u <= 2) return u === 1 ? light : dark;
      if (v === 2 && u === 1) return dark;
    }
    return base;
  };
  let ready = null;
  function textures(T) {
    if (ready) return ready;
    const rgb = {};
    const pack = (hex) => {
      const n = parseInt(hex.slice(1), 16);
      return (255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16);
    };
    const look = [];
    look[T.WILD] = speckle('#b7c7ec', [[0.02, '#cddaf6'], [0.05, '#a5b7e2']]);
    look[T.SNOW] = speckle('#e3ecfd', [[0.012, '#ffffff'], [0.035, '#cfdcf6']]);
    look[T.MOSS] = tufts('#6fa391', '#4f8279', '#93c4a2');
    look[T.ICE] = slabs(16, 0.8, 4, ['#7fb0de', '#86b8e4', '#78a7d8'], '#5d8cc6', '#b5dcf7');
    look[T.LILAC] = slabs(16, 0.4, 7, ['#b3a8dc', '#aba0d6', '#bbb1e2'], '#8f84c0', '#d3caf1');
    look[T.GINGER] = slabs(8, 0.25, 11, ['#d8925f', '#cf8757', '#e09c69'], '#b06a48', '#f2b984');
    look[T.SLATE] = slabs(16, 0.5, 13, ['#635b8e', '#5a5284', '#6b6397'], '#443c69', '#857cb4');
    look[T.PATH] = slabs(8, 0.75, 17, ['#d9c6b2', '#cfbaa8', '#e2d1bd'], '#a78f8e', '#f3e6d3');
    look[T.WATER] = (x, y) => (hash((x & 63) >> 2, y & 63, 8) < 0.05 ? '#6fd3e6' : '#3f9fce');
    look[T.PLANK] = () => '#8a5642';
    look[T.POND] = (x, y) =>
      ((x + y * 2) & 63) < 3 && hash((x & 63) >> 3, 1, 2) < 0.5 ? '#ffffff' : '#a9dcf3';
    const tex = look.map((f) => {
      const t = new Uint32Array(4096);
      for (let i = 0; i < 4096; i++) {
        const hex = f(i & 63, i >> 6);
        t[i] = rgb[hex] ??= pack(hex);
      }
      return t;
    });
    return (ready = { tex, pack });
  }
  function paintGround(map) {
    const { W, H, T } = map,
      w = W * 16,
      h = H * 16;
    const c = canvas(w, h),
      g = c.getContext('2d'),
      im = g.createImageData(w, h);
    const px = new Uint32Array(im.data.buffer);
    const { tex, pack } = textures(T);
    // Smooth, repeating noise bends the borders so the tile grid never shows.
    const N = 128,
      noise = new Float32Array(N * N * 2);
    for (let k = 0; k < 2; k++)
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
          const s = 16,
            u = (x % s) / s,
            v = (y % s) / s,
            a = Math.floor(x / s),
            b = Math.floor(y / s),
            m = N / s;
          const q = (i, j) => hash((a + i) % m, (b + j) % m, 20 + k);
          const e = u * u * (3 - 2 * u),
            f = v * v * (3 - 2 * v);
          noise[(y * N + x) * 2 + k] =
            (q(0, 0) * (1 - e) + q(1, 0) * e) * (1 - f) + (q(0, 1) * (1 - e) + q(1, 1) * e) * f - 0.5;
        }
    const kind = new Uint8Array(w * h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const n = ((y & 127) * N + (x & 127)) * 2;
        const u = Math.min(w - 1, Math.max(0, (x + noise[n] * 14) | 0)) >> 4,
          v = Math.min(h - 1, Math.max(0, (y + noise[n + 1] * 14) | 0)) >> 4;
        let id = map.ground[v * W + u];
        // Drifts of snow lie across the forest floor.
        if (id === T.MOSS && noise[((((y >> 1) + 40) & 127) * N + ((x >> 1) & 127)) * 2] > 0.17) id = T.SNOW;
        kind[y * w + x] = id;
      }
    const bank = pack('#5a6fa8'), foam = pack('#c7f1fb'), rim = pack('#8398cf'), kerb = pack('#93808c'),
      shade = pack('#c2d0f0'), lip = pack('#ffffff'), iceRim = pack('#6faed6');
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x,
          id = kind[i];
        let col = tex[id][((y & 63) << 6) | (x & 63)];
        const up = y ? kind[i - w] : id,
          down = y < h - 1 ? kind[i + w] : id,
          left = x ? kind[i - 1] : id,
          right = x < w - 1 ? kind[i + 1] : id;
        if (id === T.WATER) {
          if (y > 4 && kind[i - w * 4] !== T.WATER) col = bank;
          else if (y > 6 && kind[i - w * 6] !== T.WATER) col = foam;
          else if (left !== id || right !== id || down !== id) col = foam;
        } else if (id === T.POND) {
          if (up !== id || left !== id || right !== id || down !== id) col = iceRim;
          else if (y > 3 && kind[i - w * 3] !== id) col = iceRim;
        } else if (id === T.PATH) {
          if (up !== id || left !== id || right !== id || down !== id) col = kerb;
        } else if (down === T.WATER) col = rim;
        else if (id === T.SNOW || id === T.WILD) {
          if (down === T.PATH || down === T.MOSS) col = lip;
          else if (id !== up || id !== left) col = shade;
        }
        px[i] = col;
      }
    g.putImageData(im, 0, 0);
    // The bridge is square, so draw it directly.
    const bx = 40.5 * 16, by = 55.75 * 16, bw = 5 * 16, bh = 3.4 * 16;
    g.fillStyle = '#2b3a6a66';
    g.fillRect(bx + 3, by + bh, bw - 6, 5);
    for (let k = 0; k < bw; k += 6) {
      g.fillStyle = ['#a06a4d', '#8f5b45', '#97634a'][(k / 6) % 3];
      g.fillRect(bx + k, by, 6, bh);
      g.fillStyle = '#663a35';
      g.fillRect(bx + k, by, 1, bh);
    }
    for (const y of [by - 3, by + bh - 3]) {
      g.fillStyle = '#472636';
      g.fillRect(bx, y - 3, bw, 7);
      g.fillStyle = '#8a5642';
      g.fillRect(bx, y - 2, bw, 3);
      g.fillStyle = C.snow;
      g.fillRect(bx, y - 4, bw, 2);
      for (let k = 0; k <= bw - 5; k += 19) {
        g.fillStyle = '#472636';
        g.fillRect(bx + k, y - 7, 5, 12);
        g.fillStyle = C.snow;
        g.fillRect(bx + k, y - 8, 5, 3);
      }
    }
    return c;
  }

  // ---------- Buildings ----------
  function windowAt(r, x, y, w = 9, h = 10, lit = [C.glow, C.glow2], frame = C.wood3) {
    r(x - 1, y - 1, w + 2, h + 2, frame);
    r(x, y, w, h, lit[0]);
    r(x, y + Math.ceil(h * 0.6), w, Math.floor(h * 0.4), lit[1]);
    r(x + Math.floor(w / 2), y, 1, h, frame);
    r(x, y + Math.floor(h / 2), w, 1, frame);
    r(x - 2, y + h + 1, w + 4, 2, C.snow);
  }
  function door(r, x, y, w = 11, h = 17, col = '#9a4b3c') {
    r(x - 1, y - h - 1, w + 2, h + 1, C.wood3);
    r(x, y - h, w, h, col);
    r(x, y - h, 1, 1, C.wood3);
    r(x + w - 1, y - h, 1, 1, C.wood3);
    for (let i = 3; i < w; i += 4) r(x + i, y - h + 1, 1, h - 1, C.wood3);
    r(x + 2, y - h + 3, w - 4, 4, C.glow);
    r(x + w - 3, y - 8, 1, 2, '#ffe9a8');
    r(x - 3, y - 2, w + 6, 2, C.stone);
    r(x - 3, y - 2, w + 6, 1, C.snow);
  }
  // A front-facing roof: rows of tiles, thick snow on the ridge and drips at the eaves.
  function roof(r, x, y, w, h, cols, s = 1, cover = 0.34) {
    for (let j = 0; j < h; j++) {
      const inset = Math.round((1 - j / h) * h * 0.22);
      r(x + inset, y + j, w - inset * 2, 1, cols[j % 6 === 5 ? 2 : j % 6 === 0 ? 0 : 1]);
      if (j % 6 !== 5)
        for (let i = x + inset + ((Math.floor(j / 6) % 2) * 4); i < x + w - inset; i += 8)
          r(i, y + j, 1, 1, cols[2]);
    }
    for (let i = 0; i < w; i++) {
      const inset = Math.round(h * 0.22),
        drift = Math.round(h * cover + Math.sin(i / 5 + s) * 2.4 + Math.sin(i / 2.3 + s * 3) * 1.2);
      for (let j = 0; j < drift; j++) {
        const edge = Math.round((1 - j / h) * h * 0.22);
        if (i >= edge && i < w - edge) r(x + i, y + j, 1, 1, j > drift - 3 ? C.snow2 : C.snow);
      }
      if (i > inset / 3 && i < w - inset / 3) {
        const drip = 2 + (hash(i >> 1, s) < 0.3 ? 2 : 0);
        r(x + i, y + h - 3, 1, 3, C.snow);
        r(x + i, y + h, 1, drip - 1, C.snow2);
      }
    }
    // Loose patches.
    for (let k = 0; k < w / 14; k++) {
      const a = x + 8 + hash(k, s, 1) * (w - 26),
        b = y + h * (0.5 + hash(k, s, 2) * 0.28);
      r(a, b, 9, 2, C.snow);
      r(a + 2, b + 2, 5, 1, C.snow2);
    }
  }
  function wall(r, x, y, w, h, cols, beams = true) {
    r(x, y, w, h, cols[0]);
    r(x, y, w, 4, cols[1]);
    for (let k = 0; k < (w * h) / 60; k++)
      r(x + hash(k, w, 4) * (w - 3), y + 4 + hash(k, w, 5) * (h - 8), 3, 1, cols[1]);
    if (beams) {
      for (const bx of [x, x + w - 3]) {
        r(bx, y, 3, h, C.wood2);
        r(bx, y, 1, h, C.wood);
      }
      r(x, y + h - 6, w, 1, C.wood2);
    }
    r(x, y + h - 5, w, 5, C.stone2);
    for (let k = 0; k < w; k += 7) r(x + k, y + h - 5, 6, 3, C.stone);
  }
  function chimney(r, x, y, h = 16) {
    r(x, y, 10, h, C.stone2);
    r(x, y, 4, h, C.stone);
    for (let j = 3; j < h; j += 4) r(x, y + j, 10, 1, C.stone3);
    r(x - 1, y - 2, 12, 4, C.snow);
    r(x - 1, y + 1, 12, 1, C.snow3);
  }
  function gable(r, cx, y, half, h, wallCols, roofCols, lit) {
    for (let j = 0; j < h; j++) {
      const w = Math.round((half * (j + 1)) / h);
      r(cx - w, y + j, w * 2, 1, wallCols[0]);
    }
    r(cx - half + 2, y + h, half * 2 - 4, 3, wallCols[1]);
    if (lit) {
      disc(r, cx, y + h - 7, 4, 4, C.wood3);
      disc(r, cx, y + h - 7, 3, 3, C.glow);
      r(cx, y + h - 10, 1, 7, C.wood3);
      r(cx - 3, y + h - 7, 7, 1, C.wood3);
    }
    for (let j = 0; j < h + 2; j++) {
      const w = Math.round((half * (j + 1)) / h) + 1;
      for (const s of [-1, 1]) {
        r(cx + s * w - 2, y + j - 3, 4, 3, j < h * 0.75 ? C.snow : roofCols[0]);
        r(cx + s * w - 2, y + j, 4, 2, roofCols[2]);
      }
    }
    r(cx - 3, y - 4, 6, 3, C.snow);
  }
  const looks = [
    { roof: ['#6f8fe0', '#4e6cc4', '#364e9c'], wall: ['#ecd3b0', '#c9a183'], door: '#c4574b' },
    { roof: ['#e0685d', '#bd4650', '#8d2f45'], wall: ['#e7dcd2', '#bcaeb4'], door: '#3e6fa8' },
    { roof: ['#5fae92', '#3f8b7c', '#2c6664'], wall: ['#e8c89b', '#bf9372'], door: '#8a4a7c' },
    { roof: ['#f0bb58', '#d9943f', '#a9642f'], wall: ['#f3e2c4', '#cfae92'], door: '#2f8a83' },
    { roof: ['#a583dc', '#805cc0', '#5b3f97'], wall: ['#e9cfb6', '#bd9a8b'], door: '#c98a3a' },
    { roof: ['#7fae5e', '#5c8b4c', '#406843'], wall: ['#b98563', '#8f5f4b'], door: '#5b3f35' },
    { roof: ['#ff9fbc', '#ea7198', '#bb4c79'], wall: ['#d98d58', '#b66e43'], door: '#fff1ec' },
    { roof: ['#8fe0c6', '#5fbfa6', '#3f9183'], wall: ['#e0a06b', '#b97a4e'], door: '#d94f63' },
  ];
  function house({ w = 5, look = 0 }) {
    const L = looks[look],
      W = w * 16 + 8,
      H = 92;
    return sprite(W, H, (r) => {
      const left = 6,
        inner = W - 12,
        cx = Math.round(W / 2);
      chimney(r, look % 2 ? 14 : W - 26, 10);
      wall(r, left, 48, inner, 43, L.wall);
      roof(r, 2, 18, W - 4, 34, L.roof, look + 1);
      if (look % 3 !== 1) gable(r, cx, 24, 17, 22, L.wall, L.roof, true);
      else for (const x of [cx - 19, cx + 9]) {
        r(x - 2, 28, 14, 14, L.wall[0]);
        windowAt(r, x + 1, 31, 8, 8);
        r(x - 4, 25, 18, 4, C.snow);
        r(x - 4, 29, 18, 1, L.roof[2]);
      }
      door(r, cx - 7, 90, 15, 27, L.door);
      const span = w > 4 ? 13 : 9;
      windowAt(r, left + 7, 61, span, 14);
      windowAt(r, W - left - 7 - span, 61, span, 14);
      if (look >= 6)
        for (let x = left; x < left + inner; x += 6) r(x, 53, 4, 3 + ((x / 6) % 2) * 2, '#fff1ec');
      // A wreath
      disc(r, cx, 76, 3, 3, '#3f8b5c');
      r(cx, 76, 1, 1, L.door);
      r(cx - 1, 79, 3, 1, '#ffdf7a');
    });
  }
  function hall() {
    return sprite(140, 128, (r) => {
      const L = { roof: ['#7c86d8', '#5a62b8', '#3f458e'], wall: ['#ecd9bd', '#c4a68f'] };
      wall(r, 8, 88, 124, 39, L.wall);
      roof(r, 3, 56, 134, 34, L.roof, 3);
      r(54, 34, 32, 58, L.wall[0]);
      r(54, 34, 7, 58, '#fff0d6');
      r(79, 34, 7, 58, L.wall[1]);
      for (const x of [54, 83]) r(x, 34, 3, 58, C.wood2);
      cone(r, 70, 4, 32, 21, L.roof);
      for (let j = 0; j < 14; j++) r(70 - j * 0.62, 4 + j, Math.max(1, j * 1.1), 1, C.snow);
      r(48, 34, 44, 3, C.snow);
      r(48, 37, 44, 1, C.snow3);
      r(69, 0, 2, 6, '#ffd76b');
      disc(r, 70, 52, 9, 9, C.wood3);
      disc(r, 70, 52, 8, 8, '#fff6da');
      r(70, 46, 1, 7, INK);
      r(70, 52, 5, 1, INK);
      windowAt(r, 65, 68, 10, 12);
      r(56, 88, 28, 39, L.wall[0]);
      door(r, 62, 126, 17, 25, '#a5483f');
      for (const x of [18, 38, 92, 112]) windowAt(r, x, 98, 11, 14);
      for (const [x, c] of [[31, '#d8434f'], [105, '#d8434f']]) {
        r(x, 96, 5, 18, c);
        r(x, 114, 2, 2, c);
        r(x + 3, 114, 2, 2, c);
        r(x + 1, 102, 3, 3, '#ffd76b');
      }
    });
  }
  function library() {
    return sprite(216, 172, (r) => {
      const st = ['#b9b1dc', '#9088bd'], rf = ['#a372e2', '#7c4cc2', '#563093'];
      wall(r, 66, 124, 144, 47, st, false);
      roof(r, 60, 84, 154, 42, rf, 5);
      for (let i = 0; i < 4; i++) {
        const x = 80 + i * 33;
        if (i !== 1) {
          r(x, 134, 21, 28, C.wood3);
          disc(r, x + 10, 135, 10, 7, C.wood3);
          r(x + 2, 135, 17, 26, C.glow2);
          disc(r, x + 10, 136, 8, 5, C.glow);
          for (let k = 0; k < 3; k++) {
            r(x + 2, 145 + k * 7, 17, 1, C.wood2);
            for (let b = 0; b < 8; b++) if (hash(b, k, i) > 0.25)
              r(x + 3 + b * 2, 140 + k * 7 + (hash(b, k) > 0.5 ? 1 : 0), 1.6, 5, ['#c0494f', '#3f6db0', '#4c9372', '#7d4aa8'][Math.floor(hash(b, i, k) * 4)]);
          }
        }
        r(x - 7, 126, 4, 45, st[1]);
        r(x - 8, 124, 6, 3, C.snow);
      }
      gable(r, 124, 96, 22, 26, st, rf, true);
      door(r, 115, 170, 18, 28, '#6d3f8e');
      // Round tower
      for (let i = 0; i < 48; i++) {
        const v = i / 48;
        r(8 + i, 52, 1, 119, v < 0.2 ? '#cfc8ee' : v < 0.62 ? st[0] : v < 0.85 ? st[1] : '#756da3');
      }
      for (let j = 60; j < 168; j += 9) for (let k = 0; k < 5; k++)
        r(10 + ((k * 11 + j * 3) % 44), j, 6, 1, '#8e86ba');
      r(4, 84, 56, 5, st[1]);
      r(4, 82, 56, 3, C.snow);
      cone(r, 32, 4, 50, 32, rf);
      for (let j = 0; j < 26; j++) r(32 - j * 0.58, 4 + j, Math.max(2, j * 1.05), 1, j > 23 ? C.snow2 : C.snow);
      r(0, 53, 64, 3, C.snow);
      r(1, 56, 62, 2, C.snow3);
      r(31, 0, 2, 6, '#ffd76b');
      windowAt(r, 26, 62, 12, 14);
      windowAt(r, 26, 96, 12, 16);
      windowAt(r, 26, 130, 12, 16);
    });
  }
  function bakery() {
    return sprite(156, 124, (r) => {
      const L = { roof: ['#e8657a', '#c9425f', '#962c4e'], wall: ['#d68a55', '#b06a40'] };
      r(112, 6, 20, 46, '#b8545a');
      for (let j = 8; j < 50; j += 5) for (let k = 0; k < 3; k++) r(112 + k * 7 + (j % 2) * 3, j, 5, 3, '#d9727a');
      r(109, 3, 26, 5, C.snow);
      wall(r, 8, 78, 140, 45, L.wall, false);
      roof(r, 3, 38, 150, 42, L.roof, 8);
      for (let x = 8; x < 148; x += 5) r(x, 81, 4, 4 + Math.round(hash(x, 3) * 6), '#fff4ef');
      gable(r, 52, 46, 24, 30, L.wall, L.roof, true);
      door(r, 71, 122, 15, 26, '#7a3c33');
      // Counter with a striped awning
      r(94, 92, 46, 22, C.wood3);
      r(96, 94, 42, 18, C.glow);
      r(96, 104, 42, 8, C.glow2);
      for (let k = 0; k < 5; k++) {
        disc(r, 101 + k * 8, 109, 3, 3, ['#a65a32', '#f6a5bd', '#c97a3f', '#fff1dc', '#a65a32'][k]);
      }
      r(92, 113, 50, 4, C.wood);
      for (let k = 0; k < 8; k++) {
        r(90 + k * 7, 82, 7, 10, k % 2 ? '#fff4ef' : '#e2475d');
        disc(r, 93 + k * 7, 92, 3, 3, k % 2 ? '#fff4ef' : '#e2475d');
      }
      r(90, 80, 56, 3, C.snow);
      windowAt(r, 20, 94, 13, 14);
      windowAt(r, 42, 94, 13, 14);
      for (const x of [64, 88]) for (let j = 88; j < 122; j++)
        r(x, j, 4, 1, Math.floor((j + x) / 4) % 2 ? '#fff4ef' : '#e2475d');
    });
  }
  function castle() {
    return sprite(248, 214, (r) => {
      const st = ['#6a5f9c', '#544a83', '#3c3365'], rf = ['#a04fd6', '#7430ad', '#4d1b80'], lit = ['#ff9cf5', '#c855e6'];
      const tower = (x, y, w, bottom, roofH) => {
        for (let i = 0; i < w; i++) r(x + i, y, 1, bottom - y, i < w * 0.25 ? '#8377b8' : i < w * 0.65 ? st[0] : st[1]);
        for (let j = y + 8; j < bottom - 4; j += 10) for (let k = 0; k < w / 10; k++)
          r(x + 2 + ((k * 13 + j * 3) % (w - 7)), j, 6, 1, st[1]);
        r(x - 3, y - 2, w + 6, 5, st[2]);
        cone(r, x + w / 2, y - roofH, roofH, w / 2 + 5, rf);
        for (let j = 0; j < roofH * 0.42; j++) r(x + w / 2 - j * 0.42, y - roofH + j, Math.max(1, j * 0.7), 1, C.snow2);
        r(x + w / 2 - 1, y - roofH - 6, 2, 7, '#ffc7fb');
      };
      const slit = (x, y, w = 7, h = 16) => {
        r(x - 1, y - 1, w + 2, h + 2, st[2]);
        r(x, y, w, h, lit[0]);
        r(x, y + h / 2, w, h / 2, lit[1]);
        r(x + Math.floor(w / 2), y, 1, h, st[2]);
      };
      tower(66, 66, 24, 180, 40);
      tower(158, 66, 24, 180, 40);
      tower(106, 50, 36, 180, 48);
      slit(74, 82); slit(166, 82); slit(119, 66, 11, 22);
      r(20, 136, 208, 77, st[0]);
      r(20, 136, 208, 4, '#8377b8');
      for (let j = 148; j < 210; j += 9) for (let k = 0; k < 18; k++) r(22 + ((k * 12 + j * 5) % 200), j, 8, 1, st[1]);
      for (let x = 20; x < 226; x += 12) {
        r(x, 128, 8, 10, st[0]);
        r(x, 126, 8, 3, C.snow2);
      }
      tower(2, 112, 30, 213, 42);
      tower(216, 112, 30, 213, 42);
      slit(13, 132); slit(227, 132); slit(13, 168); slit(227, 168);
      slit(50, 158, 11, 24); slit(76, 158, 11, 24); slit(162, 158, 11, 24); slit(188, 158, 11, 24);
      // Gate
      r(98, 146, 52, 67, st[1]);
      r(96, 142, 56, 6, '#8377b8');
      r(96, 140, 56, 3, C.snow2);
      disc(r, 124, 172, 18, 15, st[2]);
      r(106, 172, 37, 41, st[2]);
      disc(r, 124, 173, 15, 12, '#2a1c4c');
      r(109, 173, 31, 40, '#2a1c4c');
      r(112, 196, 25, 17, '#7b38b8');
      r(116, 203, 17, 10, '#c95cf0');
      for (let x = 112; x < 140; x += 6) r(x, 162, 2, 28, '#8f86bd');
      for (let y = 168; y < 190; y += 8) r(109, y, 31, 2, '#8f86bd');
      for (const x of [92, 152]) {
        r(x - 2, 156, 7, 30, '#8c2f9f');
        r(x - 1, 164, 5, 5, '#ffd76b');
        r(x - 2, 186, 3, 3, '#8c2f9f');
        r(x + 2, 186, 3, 3, '#8c2f9f');
      }
    }, '#19122f');
  }
  function greatTree() {
    return sprite(196, 184, (r) => {
      const leaf = ['#9cecff', '#58bdf0', '#3585d0', '#2459a4'];
      const blobs = [[98, 52, 56, 40], [48, 72, 40, 28], [150, 72, 40, 28], [70, 36, 34, 24], [128, 34, 36, 24], [28, 90, 24, 16], [168, 92, 24, 16], [98, 86, 48, 24]];
      for (const [x, y, a, b] of blobs) disc(r, x, y + 6, a, b, leaf[3]);
      // Trunk and roots
      for (let j = 0; j < 86; j++) {
        const w = 20 + (j > 50 ? ((j - 50) / 9) ** 2 : 0) + (j < 14 ? 14 - j : 0);
        r(98 - w, 96 + j, w * 2, 1, C.wood2);
        r(98 - w, 96 + j, w * 0.7, 1, C.wood);
        r(98 + w * 0.5, 96 + j, w * 0.5, 1, C.wood3);
      }
      for (let k = 0; k < 9; k++) r(82 + k * 4, 104 + hash(k, 3) * 20, 1, 34 + hash(k, 8) * 24, C.wood3);
      for (const [x, y, a, b] of blobs) disc(r, x, y, a, b - 2, leaf[2]);
      for (const [x, y, a, b] of blobs) disc(r, x - 4, y - 5, a - 9, b - 9, leaf[1]);
      for (let k = 0; k < 420; k++) {
        const [x, y, a, b] = blobs[k % blobs.length],
          t = hash(k, 1) * 6.283,
          q = Math.sqrt(hash(k, 2)) * 0.94;
        const px = x + Math.cos(t) * a * q, py = y + Math.sin(t) * b * q;
        const c = Math.sin(t) * q < -0.15 ? leaf[0] : Math.sin(t) * q < 0.4 ? leaf[1] : leaf[3];
        r(px, py, 4, 2, c);
        r(px + 1, py - 1, 2, 1, c);
      }
      for (const [x, y, a, b] of blobs.slice(1, 5)) {
        disc(r, x - 6, y - b + 7, a * 0.45, 4, C.snow2);
        disc(r, x - 6, y - b + 5, a * 0.42, 3, C.snow);
      }
      // A little door in the trunk, with a balcony above
      door(r, 90, 182, 15, 25, '#3f8b7c');
      disc(r, 97, 156, 8, 4, C.wood3);
      windowAt(r, 92, 126, 12, 12);
      r(76, 142, 44, 3, C.wood);
      r(76, 145, 44, 2, C.wood3);
      for (let x = 77; x < 120; x += 6) r(x, 134, 2, 9, C.wood);
      r(76, 133, 44, 2, C.snow);
      for (const [x, l] of [[36, 20], [58, 28], [138, 26], [160, 18]]) {
        r(x, 98, 1, l, C.wood3);
        r(x - 3, 98 + l, 7, 9, C.wood3);
        r(x - 2, 99 + l, 5, 7, C.glow);
      }
    });
  }
  function cave() {
    return sprite(190, 138, (r) => {
      const st = ['#8f9cd0', '#6d79b2', '#4d588f', '#38406f'];
      const cx = 95;
      for (let j = 0; j < 136; j++) {
        const f = j / 136,
          half = 16 + 76 * Math.pow(f, 0.55) + Math.sin(j / 5) * 2.5 + Math.sin(j / 11) * 3;
        r(cx - half, j + 2, half * 2, 1, st[1]);
        r(cx - half, j + 2, half * 0.5, 1, st[0]);
        r(cx + half * 0.45, j + 2, half * 0.55, 1, st[2]);
      }
      for (let k = 0; k < 70; k++) {
        const y = 20 + hash(k, 1) * 106, half = 16 + 70 * Math.pow(y / 136, 0.55), x = cx + (hash(k, 2) * 2 - 1) * half * 0.85;
        r(x, y, 5 + hash(k, 3) * 8, 2, x > cx ? st[3] : st[2]);
        r(x, y - 2, 4 + hash(k, 3) * 6, 1, x > cx ? st[1] : '#b4c0e8');
      }
      for (let i = -92; i < 92; i++) {
        const top = Math.pow(Math.max(0, (Math.abs(i) - 16) / 76), 1 / 0.55) * 136;
        const d = 9 + Math.sin(i / 6) * 4 + Math.sin(i / 2.7) * 2;
        r(cx + i, top + 2, 1, d, C.snow);
        r(cx + i, top + 2 + d, 1, 2, C.snow3);
      }
      // Mouth
      disc(r, cx, 96, 44, 40, st[3]);
      r(cx - 44, 96, 89, 42, st[3]);
      disc(r, cx, 98, 38, 35, '#143a5c');
      r(cx - 38, 98, 77, 40, '#143a5c');
      disc(r, cx, 108, 28, 24, '#1c6a86');
      r(cx - 28, 108, 57, 30, '#1c6a86');
      disc(r, cx, 118, 17, 15, '#3bb7c0');
      r(cx - 17, 118, 35, 20, '#3bb7c0');
      for (let k = 0; k < 13; k++) {
        const x = cx - 38 + k * 6, l = 9 + hash(k, 6) * 14, y = 98 - 35 * Math.sqrt(Math.max(0, 1 - ((x - cx) / 38) ** 2));
        for (let j = 0; j < l; j++) r(x - (1 - j / l) * 2.5, y + j, Math.max(1, (1 - j / l) * 5), 1, j < l / 2 ? '#d8f7ff' : '#8fe0f0');
      }
      const shard = (x, base, h, w, c) => {
        for (let j = 0; j < h; j++) {
          const v = Math.min(w, (j * w) / 6 + 1);
          r(x - v / 2, base - h + j, v, 1, c[1]);
          r(x - v / 2, base - h + j, v / 3, 1, c[0]);
          r(x + v / 4, base - h + j, v / 4, 1, c[2]);
        }
      };
      const teal = ['#e2ffff', '#74e8e8', '#2ea6bc'];
      for (const [x, h, w] of [[34, 34, 10], [46, 48, 12], [57, 28, 9], [24, 20, 8], [136, 46, 12], [148, 32, 10], [158, 22, 8], [126, 24, 8]])
        shard(x, 137, h, w, teal);
      r(cx - 17, 134, 35, 4, '#a5f4ee');
    });
  }
  // ---------- Scenery ----------
  function pine(v, cols, trunk = C.wood2) {
    const tiers = 3 + (v === 2 ? 1 : 0), H = 34 + v * 7, half = 11 + v;
    return sprite(half * 2 + 6, H + 6, (r) => {
      const cx = half + 3;
      r(cx - 2, H - 3, 5, 8, trunk);
      r(cx + 1, H - 3, 2, 8, C.wood3);
      const step = (H - 6) / tiers;
      for (let t = tiers - 1; t >= 0; t--) {
        const top = 2 + t * step * 0.86, h = step * 1.55, wide = half * (0.5 + (0.5 * (t + 1)) / tiers);
        for (let j = 0; j < h; j++) {
          const w = 1 + (wide * j) / h + (j % 3 === 2 ? 1 : 0), y = top + j;
          r(cx - w, y, w * 2 + 1, 1, cols[1]);
          r(cx - w, y, w * 0.7, 1, cols[0]);
          r(cx + w * 0.35, y, w * 0.65 + 1, 1, cols[2]);
          const cover = j < h * 0.45 ? 1 : 0;
          if (cover) r(cx - w, y, w * 1.35 + (j % 2), 1, cols[3]);
          else if (j > h - 3) r(cx - w, y, w * 0.8, 1, j > h - 2 ? cols[4] : cols[3]);
        }
      }
    });
  }
  const greens = [['#5fa39a', '#3c7f84', '#285a6d', C.snow, C.snow2], ['#5a93a8', '#3a6e92', '#274e78', C.snow, C.snow2], ['#6aa886', '#44826f', '#2c5b5c', C.snow, C.snow2]];
  const pinks = [['#ffc3d6', '#f28fb2', '#c7618f', '#fff7fa', '#ffd9e5'], ['#c9f0df', '#8fd6bf', '#5aa896', '#ffffff', '#dff7ee'], ['#ffd9a8', '#f3ac74', '#c97c56', '#fff8ee', '#ffe6c8']];
  const dusks = [['#6d5fa3', '#4c417d', '#352c5d', '#b9aee0', '#9287c4'], ['#5a5590', '#403a70', '#2c2752', '#a9a3da', '#837cba'], ['#7a4f9a', '#573674', '#3b2353', '#cbb0e6', '#a184c4']];
  const crystalOf = (cols, tall = 1) => () =>
    sprite(26, 30, (r) => {
      for (const [x, h, w] of [[6, 13 * tall, 7], [19, 11 * tall, 7], [12, 23 * tall, 9]])
        for (let j = 0; j < h; j++) {
          const q = Math.min(w, (j * w) / 5 + 1);
          r(x - q / 2, 28 - h + j, q, 1, cols[1]);
          r(x - q / 2, 28 - h + j, q / 3, 1, cols[0]);
          r(x + q / 4, 28 - h + j, q / 4, 1, cols[2]);
        }
      r(3, 27, 20, 2, C.snow);
    });
  const props = {
    hall, library, bakery, castle, greatTree, cave, house,
    pine: (o) => pine(o.v || 0, greens[(o.v || 0) % 3]),
    candyPine: (o) => pine(o.v || 0, pinks[(o.v || 0) % 3], '#d98d58'),
    thornPine: (o) => pine(o.v || 0, dusks[(o.v || 0) % 3]),
    thorn: (o) => pine(0, dusks[(o.v || 0) % 3]),
    crag: (o) =>
      sprite(34, 34 + (o.v || 0) * 6, (r) => {
        const H = 32 + (o.v || 0) * 6;
        for (let j = 0; j < H; j++) {
          const w = 4 + 11 * Math.pow(j / H, 0.6) + Math.sin(j / 3 + o.v) * 1.3;
          r(17 - w, j + 1, w * 2, 1, '#717db5');
          r(17 - w, j + 1, w * 0.8, 1, '#93a0d4');
          r(17 + w * 0.4, j + 1, w * 0.6, 1, '#505a92');
          if (j < H * 0.3) r(17 - w, j + 1, w * 1.6, 1, C.snow);
        }
        for (let k = 0; k < 7; k++) r(8 + hash(k, 2) * 16, 14 + hash(k, 3) * (H - 18), 6, 1, '#505a92');
      }),
    fountain: () =>
      sprite(52, 46, (r) => {
        disc(r, 26, 35, 24, 9, C.stone3);
        disc(r, 26, 32, 24, 9, C.stone);
        disc(r, 26, 32, 20, 7, '#79c4e8');
        disc(r, 23, 31, 12, 3, '#c5effc');
        r(23, 12, 7, 20, C.stone2);
        r(23, 12, 3, 20, C.stone);
        disc(r, 26, 14, 11, 4, C.stone2);
        disc(r, 26, 12, 11, 4, '#c5effc');
        for (const [x, l] of [[16, 9], [20, 13], [31, 12], [35, 8]]) {
          r(x, 14, 2, l, '#d9f6ff');
          r(x, 14 + l, 1, 3, '#9fdcf2');
        }
        r(25, 2, 3, 9, '#c5effc');
        disc(r, 26, 5, 3, 3, '#e8fbff');
      }),
    lamp: () =>
      sprite(14, 36, (r) => {
        r(6, 12, 3, 22, C.wood3);
        r(6, 12, 1, 22, C.wood);
        r(4, 32, 7, 3, C.wood3);
        r(3, 4, 9, 10, C.wood3);
        r(4, 5, 7, 8, C.glow);
        r(5, 9, 5, 4, C.glow2);
        r(6, 6, 3, 4, '#fffbe0');
        r(2, 1, 11, 3, C.snow);
      }),
    berry: () =>
      sprite(22, 18, (r) => {
        disc(r, 11, 11, 9, 5, '#3f7f7c');
        disc(r, 8, 8, 6, 4, '#5fa39a');
        disc(r, 9, 5, 6, 2, C.snow);
        for (const [x, y] of [[4, 11], [9, 12], [14, 9], [17, 12], [12, 14]]) r(x, y, 2, 2, '#ee4f62');
      }),
    violet: () =>
      sprite(22, 18, (r) => {
        disc(r, 11, 11, 9, 5, '#7a4f9a');
        disc(r, 8, 8, 6, 4, '#a877cf');
        for (const [x, y] of [[4, 10], [9, 12], [14, 8], [17, 12], [9, 6]]) r(x, y, 2, 2, '#ffb3f1');
      }),
    rock: () =>
      sprite(22, 18, (r) => {
        disc(r, 11, 11, 9, 6, C.stone2);
        disc(r, 8, 9, 6, 4, C.stone);
        disc(r, 10, 5, 7, 2, C.snow);
      }),
    snowman: () =>
      sprite(20, 32, (r) => {
        disc(r, 10, 24, 8, 7, C.snow2);
        disc(r, 9, 23, 7, 6, C.snow);
        disc(r, 10, 12, 6, 5, C.snow2);
        disc(r, 9, 12, 5, 4, C.snow);
        r(5, 5, 11, 2, INK);
        r(7, 1, 7, 4, '#3b4576');
        r(7, 4, 7, 1, '#e2475d');
        r(7, 11, 2, 2, INK);
        r(12, 11, 2, 2, INK);
        r(10, 13, 4, 2, '#ff9a42');
        r(5, 16, 11, 2, '#e2475d');
        r(13, 18, 3, 5, '#e2475d');
        r(9, 22, 2, 1, INK);
        r(9, 25, 2, 1, INK);
      }),
    crate: () =>
      sprite(20, 22, (r) => {
        r(2, 5, 16, 16, C.wood);
        r(2, 5, 16, 2, '#b07a58');
        r(2, 12, 16, 1, C.wood3);
        r(2, 5, 2, 16, C.wood2);
        r(16, 5, 2, 16, C.wood2);
        for (let k = 0; k < 12; k++) r(4 + k, 8 + k, 2, 1, C.wood2);
        r(2, 2, 16, 4, C.snow);
      }),
    barrel: () =>
      sprite(18, 22, (r) => {
        r(3, 4, 12, 17, C.wood);
        r(2, 7, 14, 11, C.wood);
        r(11, 5, 4, 16, C.wood2);
        r(2, 8, 14, 2, C.stone2);
        r(2, 16, 14, 2, C.stone2);
        r(3, 2, 12, 3, C.snow);
      }),
    mushroom: () =>
      sprite(20, 18, (r) => {
        r(6, 9, 4, 7, '#f3e3d0');
        disc(r, 8, 7, 6, 5, '#e2475d');
        r(2, 9, 13, 3, '#b3304f');
        r(5, 4, 2, 2, C.snow);
        r(10, 6, 2, 2, C.snow);
        r(14, 13, 2, 4, '#f3e3d0');
        disc(r, 15, 11, 3, 2, '#f07a5e');
      }),
    log: () =>
      sprite(28, 16, (r) => {
        r(3, 6, 20, 8, C.wood);
        r(3, 11, 20, 3, C.wood2);
        disc(r, 23, 10, 3, 4, '#d9a679');
        r(23, 9, 1, 3, C.wood);
        r(3, 4, 17, 3, C.snow);
      }),
    fernlet: () =>
      sprite(20, 16, (r) => {
        for (let k = 0; k < 5; k++) for (let j = 0; j < 8; j++)
          r(9 + (k - 2) * j * 0.55, 14 - j + Math.abs(k - 2) * j * 0.25, 2, 2, j > 5 ? '#a7dba2' : k % 2 ? '#4c9372' : '#6fb984');
      }),
    crystal: (o) => crystalOf(o.v === 1 ? ['#ffe1ff', '#d58af0', '#8d4cc4'] : ['#e2ffff', '#74e8e8', '#2ea6bc'])(),
    icicle: () => crystalOf(['#ffffff', '#bfe9fb', '#83bde4'])(),
    hedge: () =>
      sprite(22, 22, (r) => {
        r(2, 6, 18, 14, '#3f7f7c');
        r(2, 6, 18, 5, '#5fa39a');
        for (let k = 0; k < 16; k++) r(3 + hash(k, 1) * 15, 8 + hash(k, 2) * 10, 2, 1, k % 2 ? '#7fc0ac' : '#2c5b5c');
        r(2, 3, 18, 4, C.snow);
      }),
    books: () =>
      sprite(20, 20, (r) => {
        [['#c0494f', 1], ['#3f6db0', 3], ['#4c9372', 0], ['#7d4aa8', 2]].forEach(([c, dx], k) => {
          r(2 + dx, 15 - k * 4, 14, 4, c);
          r(3 + dx, 16 - k * 4, 12, 1, '#fff1d6');
        });
        r(4, 1, 13, 2, C.snow);
      }),
    statue: () =>
      sprite(20, 34, (r) => {
        r(3, 24, 14, 9, C.stone2);
        r(3, 24, 14, 2, C.stone);
        disc(r, 10, 16, 6, 8, C.stone);
        r(11, 9, 5, 15, C.stone2);
        disc(r, 10, 8, 6, 5, C.stone);
        r(4, 1, 3, 4, C.stone);
        r(14, 1, 3, 4, C.stone2);
        disc(r, 7, 8, 1, 1, '#a5f4ee');
        disc(r, 13, 8, 1, 1, '#a5f4ee');
        r(9, 10, 2, 2, C.stone3);
        r(5, 3, 10, 2, C.snow);
      }),
    cane: () =>
      sprite(18, 34, (r) => {
        for (let j = 7; j < 33; j++) r(4, j, 4, 1, Math.floor(j / 3) % 2 ? '#fff4ef' : '#e2475d');
        for (let a = 0; a <= 16; a++) {
          const t = Math.PI + (a / 16) * Math.PI;
          r(8.5 + Math.cos(t) * 4 - 2, 7 + Math.sin(t) * 4 - 1, 4, 4, Math.floor(a / 3) % 2 ? '#fff4ef' : '#e2475d');
        }
        r(12, 7, 3, 4, '#e2475d');
      }),
    lolly: (o) =>
      sprite(20, 34, (r) => {
        r(9, 16, 2, 17, '#fff4ef');
        const c = [['#ff8fb4', '#ffd3e1'], ['#7fd8c0', '#dcfaf0'], ['#ffc25e', '#fff0c9']][o.v || 0];
        disc(r, 10, 10, 8, 8, c[0]);
        for (let a = 0; a < 46; a++) r(10 + Math.cos(a / 4) * a * 0.16, 10 + Math.sin(a / 4) * a * 0.16, 2, 1, c[1]);
      }),
    gumdrop: (o) =>
      sprite(18, 16, (r) => {
        const c = [['#ff9fbc', '#ea7198'], ['#a9e6a0', '#6abf78'], ['#c9a5ff', '#9670dc']][o.v || 0];
        disc(r, 9, 8, 7, 6, c[1]);
        r(2, 8, 15, 6, c[1]);
        disc(r, 7, 7, 4, 4, c[0]);
        for (let k = 0; k < 9; k++) r(3 + hash(k, 1) * 12, 4 + hash(k, 5) * 9, 1, 1, '#ffffff');
      }),
    brazier: () =>
      sprite(18, 28, (r) => {
        r(7, 14, 4, 12, C.stone3);
        r(4, 25, 10, 2, C.stone3);
        r(3, 11, 12, 4, C.stone2);
        disc(r, 9, 7, 4, 5, '#d58af0');
        disc(r, 9, 8, 2, 3, '#fff0ff');
      }),
    sign: () =>
      sprite(24, 26, (r) => {
        r(11, 6, 3, 19, C.wood2);
        r(2, 6, 18, 5, C.wood);
        r(20, 7, 2, 3, C.wood);
        r(5, 13, 17, 5, '#a06a4d');
        r(3, 14, 2, 3, '#a06a4d');
        for (const [x, y] of [[5, 8], [10, 8], [14, 8], [8, 15], [13, 15], [17, 15]]) r(x, y, 3, 1, '#f3e3d0');
        r(2, 4, 18, 2, C.snow);
      }),
    desk: () =>
      sprite(34, 32, (r) => {
        r(4, 18, 26, 3, C.wood);
        r(5, 21, 24, 8, C.wood2);
        r(6, 28, 3, 3, C.wood3);
        r(25, 28, 3, 3, C.wood3);
        r(8, 11, 9, 7, '#fff6da');
        r(17, 11, 9, 7, '#f0dfb9');
        for (let j = 0; j < 3; j++) {
          r(10, 13 + j * 2, 5, 1, '#9c7f8f');
          r(19, 13 + j * 2, 5, 1, '#9c7f8f');
        }
        r(26, 4, 2, 10, '#7fd8ff');
        r(2, 2, 3, 28, C.wood2);
        r(29, 2, 3, 28, C.wood2);
        r(0, 0, 34, 4, C.snow);
      }),
  };
  const cache = new Map();
  function prop(o) {
    const key = o.kind + (o.look ?? '') + '/' + (o.v ?? '') + '/' + (o.kind === 'house' ? o.w : '');
    if (!cache.has(key)) cache.set(key, props[o.kind](o));
    return cache.get(key);
  }

  // ---------- People ----------
  // hat: spiky, curly, pony, short, bun, beanie, hood, helmet, chef, wizard, cap
  const people = {
    hero0: { skin: '#f6cfac', hair: '#4a3f6b', hair2: '#332a50', coat: '#3a62b8', coat2: '#28468a', trim: '#ffd76b', scarf: '#e5444f', hat: 'spiky' },
    hero1: { skin: '#a96b42', hair: '#5d3626', hair2: '#432418', coat: '#23806c', coat2: '#175a50', trim: '#ffd76b', scarf: '#ffc233', hat: 'curly' },
    hero2: { skin: '#f8d6bd', hair: '#4b3a72', hair2: '#33264f', coat: '#7350c4', coat2: '#51369a', trim: '#ffd76b', scarf: '#d59cff', hat: 'pony' },
    guide0: { skin: '#f6cfac', hair: '#6b412f', hair2: '#4b2b22', coat: '#8a5642', coat2: '#663a35', trim: '#f7efe6', scarf: '#e5444f', hat: 'beanie', cap: '#3f63bd' },
    guide1: { skin: '#fbd9bb', hair: '#dc5a2c', hair2: '#a93d22', coat: '#4c8f52', coat2: '#33693f', trim: '#e9d28a', scarf: '#2f6b45', hat: 'hood', cap: '#3f7f4a' },
    guide2: { skin: '#f2bd97', hair: '#f3f0ff', hair2: '#cfcbe6', coat: '#7b5440', coat2: '#583828', trim: '#e0b45a', scarf: '#f3f0ff', hat: 'helmet', cap: '#f0b93c', beard: true },
    guide3: { skin: '#f8d6bd', hair: '#e9e6fa', hair2: '#bdb7da', coat: '#9d8ce0', coat2: '#7564bd', trim: '#ffffff', scarf: '#ffffff', hat: 'bun', glasses: true, robe: true },
    guide4: { skin: '#f8d0b0', hair: '#7a4530', hair2: '#552c20', coat: '#d9434f', coat2: '#a52f44', trim: '#ffffff', scarf: '#ffffff', hat: 'chef', cap: '#ffffff', apron: true, robe: true },
    guide5: { skin: '#f2c6a2', hair: '#f3f0ff', hair2: '#cfcbe6', coat: '#36449c', coat2: '#262f72', trim: '#ffd76b', scarf: '#f3f0ff', hat: 'wizard', cap: '#36449c', beard: true, robe: true },
    hazel: { skin: '#e8b48c', hair: '#8d8aa8', hair2: '#6b688a', coat: '#b5566f', coat2: '#8b3d58', trim: '#ffe2c4', scarf: '#5aa896', hat: 'bun', robe: true },
    rosa: { skin: '#8a5434', hair: '#2f2238', hair2: '#1f1528', coat: '#ff8f3f', coat2: '#d46a28', trim: '#ffffff', scarf: '#ffffff', hat: 'pony' },
    tom: { skin: '#fbd9bb', hair: '#e2b04c', hair2: '#b5822f', coat: '#4fa9d8', coat2: '#317fb0', trim: '#ffffff', scarf: '#ff7d6b', hat: 'beanie', cap: '#ff7d6b' },
    quill: { skin: '#d79c72', hair: '#3c2b33', hair2: '#281b22', coat: '#3e5a9e', coat2: '#2b4078', trim: '#ffd76b', scarf: '#3e5a9e', hat: 'cap', cap: '#3e5a9e' },
    nell: { skin: '#b87a52', hair: '#3b2a26', hair2: '#251816', coat: '#7ab56c', coat2: '#55904f', trim: '#fff1c4', scarf: '#ffcf5c', hat: 'curly' },
    flint: { skin: '#f2bd97', hair: '#a65a32', hair2: '#7d3f24', coat: '#5b6795', coat2: '#414b74', trim: '#e0b45a', scarf: '#74e8e8', hat: 'helmet', cap: '#f0b93c' },
    page: { skin: '#8a5434', hair: '#2f2238', hair2: '#1f1528', coat: '#5a4fae', coat2: '#40378a', trim: '#ffffff', scarf: '#ffd76b', hat: 'short', glasses: true },
    toffee: { skin: '#fbd9bb', hair: '#c9683a', hair2: '#99482a', coat: '#ff9fbc', coat2: '#e0729a', trim: '#ffffff', scarf: '#7fd8c0', hat: 'short' },
  };
  function drawPerson(p, dir, frame) {
    // dir: 0 towards the camera, 1 away, 2 side-on facing right.
    return sprite(24, 36, (r) => {
      const step = frame % 2,
        b = step ? 0 : 1, // The body rises on each stride.
        X = 3,
        s = (x, y, w, h, c) => r(X + x, y + b + 7, w, h, c),
        f = (x, y, w, h, c) => r(X + x, y + 8, w, h, c);
      const boot = '#7a4631', boot2 = '#5a3026', pants = '#3b355e';
      const tail = () => {
        const wag = step ? -1 : 0;
        if (dir === 2) {
          s(1, 13, 5, 3, p.scarf);
          s(-1, 14 + wag, 3, 3, p.scarf);
        } else if (dir === 1) {
          s(9, 14, 3, 6 + wag, p.scarf);
        } else s(4, 14, 3, 5 + wag, p.scarf);
      };
      const ponytail = () => {
        const c = p.hair, w = step;
        if (dir === 2) {
          s(1, 3, 5, 4, c); s(-1, 5 + w, 4, 5, c); s(-1, 9 + w, 3, 3, p.hair2);
        } else if (dir === 0) {
          s(14, 3, 3, 4, c); s(15, 5 + w, 3, 6, p.hair2);
        }
      };
      if (p.hat === 'pony' && dir !== 1) ponytail();
      // Legs
      if (dir === 2) {
        const a = frame === 1 ? 3 : frame === 3 ? -3 : 0;
        f(7 - a, 19, 3, 3, '#2a2548'); f(7 - a, 22 - (a ? 1 : 0), 4, 3, boot2);
        f(8 + a, 19, 3, 3, pants); f(8 + a, 22, 4, 3, boot);
      } else {
        const l = frame === 1 ? 1 : 0, q = frame === 3 ? 1 : 0;
        f(5, 19, 3, 3 - l, pants); f(5, 22 - l * 2, 3, 3, boot);
        f(10, 19, 3, 3 - q, pants); f(10, 22 - q * 2, 3, 3, boot);
      }
      // Body
      const skirt = p.robe ? 3 : 0;
      if (dir === 2) {
        s(5, 13, 8, 7, p.coat); s(4, 18, 10, 2 + skirt, p.coat); s(5, 13, 2, 7 + skirt, p.coat2);
        s(4, 19 + skirt, 10, 1, p.trim);
        s(5, 17, 8, 1, C.wood3); s(11, 17, 2, 1, '#ffe08a');
        if (p.apron) s(10, 15, 3, 7, '#ffffff');
        const a = frame === 1 ? -2 : frame === 3 ? 2 : 0;
        s(7 + a, 14, 3, 4, p.coat2); s(7 + a * 1.5, 17, 3, 2, p.trim); s(7 + a * 1.5, 18, 3, 2, p.skin);
      } else {
        s(5, 13, 8, 7, p.coat); s(4, 18, 10, 2 + skirt, p.coat); s(4, 19 + skirt, 10, 1, p.trim);
        s(11, 13, 2, 7 + skirt, p.coat2);
        s(5, 17, 8, 1, C.wood3);
        if (dir === 0) {
          s(8, 13, 2, 6 + skirt, p.trim); s(8, 17, 2, 1, '#ffe08a');
          if (p.apron) { s(6, 14, 6, 8, '#ffffff'); s(8, 18, 2, 2, '#f08aa0'); }
        }
        const l = frame === 1 ? 1 : 0, q = frame === 3 ? 1 : 0;
        s(3, 13, 2, 5 - l, p.coat); s(3, 17 - l, 2, 1, p.trim); s(3, 18 - l, 2, 2, p.skin);
        s(13, 13, 2, 5 - q, p.coat2); s(13, 17 - q, 2, 1, p.trim); s(13, 18 - q, 2, 2, p.skin);
      }
      // Head
      s(4, 3, 10, 9, p.skin); s(3, 5, 12, 5, p.skin); s(5, 12, 8, 1, p.skin);
      if (dir === 0) {
        s(6, 7, 2, 3, INK); s(10, 7, 2, 3, INK); s(6, 7, 1, 1, '#ffffff'); s(10, 7, 1, 1, '#ffffff');
        s(4, 10, 2, 1, '#ef8f86'); s(12, 10, 2, 1, '#ef8f86');
        if (!p.beard) s(8, 11, 2, 1, '#b8574f');
        if (p.glasses) { s(5, 6, 4, 1, '#ffe08a'); s(9, 6, 4, 1, '#ffe08a'); s(5, 10, 3, 1, '#ffe08a'); s(10, 10, 3, 1, '#ffe08a'); }
      } else if (dir === 2) {
        s(11, 7, 2, 3, INK); s(11, 7, 1, 1, '#ffffff'); s(11, 10, 2, 1, '#ef8f86'); s(15, 9, 1, 1, p.skin);
        if (p.glasses) { s(10, 6, 5, 1, '#ffe08a'); s(6, 7, 4, 1, '#ffe08a'); }
      }
      // Scarf
      s(4, 12, 10, 2, p.scarf);
      if (!p.beard && !p.robe) tail();
      if (p.beard && dir !== 1) {
        if (dir === 0) { s(4, 10, 10, 3, p.hair); s(5, 13, 8, 3, p.hair); s(7, 16, 4, 1, p.hair2); s(8, 10, 2, 1, '#b8574f'); }
        else { s(8, 10, 7, 3, p.hair); s(10, 13, 4, 3, p.hair); s(12, 10, 2, 1, '#b8574f'); }
      }
      // Hair
      const h = p.hair, h2 = p.hair2;
      const back = () => { s(4, 2, 10, 9, h); s(3, 4, 12, 6, h); s(5, 10, 8, 2, h2); s(11, 4, 3, 6, h2); };
      const fringe = () => {
        if (dir === 0) { s(4, 1, 10, 4, h); s(3, 3, 12, 3, h); s(3, 5, 2, 4, h); s(13, 5, 2, 4, h2); s(6, 5, 2, 2, h); s(10, 5, 2, 1, h); s(10, 2, 4, 2, h2); }
        else if (dir === 2) { s(4, 1, 9, 4, h); s(3, 3, 11, 3, h); s(3, 5, 6, 5, h); s(4, 10, 4, 2, h2); s(3, 7, 3, 3, h2); s(11, 5, 2, 1, h); }
        else back();
      };
      fringe();
      if (p.hat === 'spiky') {
        for (const [x, y, w, t] of [[3, 0, 2, 3], [6, -2, 3, 4], [10, -1, 3, 3], [13, 1, 3, 2]]) s(x, y, w, t, h);
        s(2, 4, 1, 3, h); s(15, 4, 1, 2, h2);
      }
      if (p.hat === 'curly') {
        for (const [x, y] of [[2, 2], [4, -1], [7, -2], [10, -1], [13, 2], [1, 5], [14, 5]]) { s(x, y, 4, 4, h); s(x + 2, y + 2, 1, 1, h2); s(x + 1, y + 1, 1, 1, '#9a6246'); }
        if (dir === 1) for (const [x, y] of [[3, 4], [7, 5], [11, 4], [5, 8], [10, 8]]) s(x, y, 2, 2, h2);
      }
      if (p.hat === 'pony') { s(5, 0, 8, 2, h); if (dir === 1) { s(7, 2, 4, 2, '#ffd76b'); s(6, 4, 6, 8 + step, h); s(7, 11 + step, 4, 3, h2); } else if (dir === 2) s(2, 3, 2, 3, '#ffd76b'); }
      if (p.hat === 'short') s(5, 0, 8, 2, h);
      if (p.hat === 'bun') { s(5, 0, 8, 2, h); s(6, -3, 6, 4, h); s(9, -2, 3, 3, h2); s(6, 0, 6, 1, '#d9434f'); }
      if (p.hat === 'beanie') { s(4, 0, 10, 4, p.cap); s(3, 3, 12, 3, C.snow); s(4, 5, 10, 1, C.snow2); s(7, -4, 4, 4, C.snow); s(6, 1, 1, 1, '#ffffff'); s(10, 1, 1, 1, '#ffffff'); }
      if (p.hat === 'cap') { s(4, 0, 10, 4, p.cap); s(3, 3, 12, 1, '#ffd76b'); if (dir !== 1) s(dir === 2 ? 9 : 4, 4, dir === 2 ? 8 : 10, 1, INK); }
      if (p.hat === 'helmet') { s(4, 0, 10, 4, p.cap); s(3, 2, 12, 2, p.cap); s(2, 4, 14, 1, '#b57f22'); s(5, 0, 3, 1, '#fff0b0'); if (dir !== 1) { const x = dir === 2 ? 12 : 7; s(x, -1, 4, 4, '#ffffff'); s(x + 1, 0, 2, 2, '#ffe08a'); } }
      if (p.hat === 'hood') {
        s(4, -1, 10, 3, p.cap); s(3, 1, 12, 2, p.cap); s(2, 3, dir === 2 ? 7 : 2, 9, p.cap);
        if (dir !== 2) s(14, 3, 2, 9, p.coat2); if (dir === 1) s(3, 3, 12, 10, p.cap);
        s(6, 0, 1, 1, '#ffe08a'); s(11, 1, 1, 1, '#ffe08a');
        if (dir === 0) { s(3, 10, 2, 7, h); s(3, 16, 2, 1, '#ffe08a'); }
      }
      if (p.hat === 'chef') { s(4, 0, 10, 4, '#ffffff'); s(3, -4, 12, 5, '#ffffff'); s(4, -5, 10, 1, '#ffffff'); s(12, -3, 2, 4, '#d9def2'); s(7, -3, 1, 4, '#d9def2'); s(4, 3, 10, 1, '#d9def2'); if (dir !== 0) s(2, 9, 3, 4, h); }
      if (p.hat === 'wizard') { s(1, 3, 16, 2, p.cap); s(4, 1, 10, 2, p.cap); s(5, -1, 8, 2, p.cap); s(6, -3, 5, 2, p.cap); s(5, -5, 4, 2, p.cap); s(4, 2, 10, 1, '#ffd76b'); s(9, -1, 2, 2, '#ffd76b'); s(1, 4, 16, 1, p.coat2); }
    });
  }
  const walkers = new Map();
  function person(look, dir, frame) {
    const key = look + dir + frame;
    if (!walkers.has(key)) walkers.set(key, drawPerson(people[look], dir, frame));
    return walkers.get(key);
  }
  function glow(radius, rgb) {
    const c = canvas(radius * 2, radius * 2),
      g = c.getContext('2d');
    const fade = g.createRadialGradient(radius, radius, 0, radius, radius, radius);
    for (const [at, a] of [[0, 0.75], [0.35, 0.5], [0.7, 0.15], [1, 0]]) fade.addColorStop(at, `rgba(${rgb},${a})`);
    g.fillStyle = fade;
    g.fillRect(0, 0, radius * 2, radius * 2);
    return c;
  }
  // Frozen road blocks: a wall of ice, one tile at a time.
  const iceBlock = sprite(18, 30, (r) => {
    r(1, 6, 16, 23, '#79c4ee');
    r(1, 6, 5, 23, '#a9e2fb');
    r(13, 6, 4, 23, '#4d94cf');
    for (const [x, h] of [[1, 5], [6, 2], [11, 4]]) r(x, h, 5, 8, '#c5effc');
    r(3, 12, 1, 9, '#ffffff');
    r(8, 17, 1, 6, '#e2f9ff');
    r(1, 26, 16, 3, C.snow);
  });
  // ---------- Battles ----------
  // Backdrops reuse the town's own ground, buildings and lamps. Each entry is
  // [kind, distance from the middle, ground line, options]. The first list is
  // for roaming monsters and the second is for the boss.
  const stages = [
    ['SNOW', 'pine',
      [['house', -62, 28, { look: 0, w: 5 }], ['house', 58, 28, { look: 1, w: 5 }], ['house', 168, 28, { look: 4, w: 5 }], ['house', -172, 28, { look: 2, w: 5 }], ['snowman', 0, 33], ['lamp', -112, 36], ['lamp', 112, 36], ['barrel', 18, 32]],
      [['hall', 0, 28], ['house', 132, 28, { look: 3, w: 5 }], ['house', -132, 28, { look: 4, w: 5 }], ['lamp', -28, 36], ['lamp', 28, 36], ['berry', -88, 33], ['berry', 88, 33]]],
    ['MOSS', 'pine',
      [['pine', -20, 30, { v: 2 }], ['pine', 24, 28, { v: 1 }], ['pine', -96, 31, { v: 0 }], ['pine', 104, 31, { v: 2 }], ['mushroom', 2, 33], ['log', -56, 33], ['fernlet', 58, 33], ['lamp', 78, 36], ['mushroom', -128, 34], ['house', 176, 28, { look: 5, w: 5 }]],
      [['greatTree', 0, 28], ['pine', 118, 30, { v: 2 }], ['pine', -118, 30, { v: 1 }], ['mushroom', 56, 33], ['fernlet', -56, 33], ['lamp', -84, 36], ['lamp', 84, 36]]],
    ['ICE', 'crag',
      [['crystal', -14, 33, { v: 0 }], ['crystal', 12, 31, { v: 1 }], ['crag', -52, 28, { v: 2 }], ['crag', 50, 28, { v: 1 }], ['icicle', 84, 33], ['rock', -88, 33], ['lamp', -112, 36], ['lamp', 112, 36], ['crystal', 146, 32, { v: 1 }], ['crystal', -148, 32, { v: 0 }]],
      [['cave', 0, 30], ['crystal', 112, 33, { v: 1 }], ['crystal', -112, 33, { v: 1 }], ['lamp', -138, 36], ['lamp', 138, 36], ['icicle', 166, 33]]],
    ['LILAC', 'pine',
      [['hedge', -30, 31], ['statue', 0, 33], ['hedge', 30, 31], ['books', 54, 33], ['books', -56, 33], ['lamp', -84, 36], ['lamp', 84, 36], ['hedge', 114, 31], ['hedge', -114, 31], ['statue', 146, 33], ['statue', -146, 33]],
      [['library', 0, 28], ['books', 82, 34], ['lamp', -34, 36], ['lamp', 50, 36], ['statue', 126, 33], ['statue', -126, 33]]],
    ['GINGER', 'candyPine',
      [['house', -66, 28, { look: 6, w: 5 }], ['house', 66, 28, { look: 7, w: 5 }], ['cane', 0, 34], ['gumdrop', 18, 34, { v: 0 }], ['gumdrop', -18, 34, { v: 2 }], ['lolly', 122, 34, { v: 1 }], ['lolly', -122, 34, { v: 0 }], ['house', 182, 28, { look: 6, w: 5 }], ['house', -182, 28, { look: 7, w: 5 }]],
      [['bakery', 0, 28], ['lolly', 92, 34, { v: 2 }], ['lolly', -92, 34, { v: 0 }], ['cane', -114, 34], ['cane', 114, 34], ['lamp', -70, 36], ['gumdrop', 136, 34, { v: 1 }], ['gumdrop', -136, 34, { v: 2 }]]],
    ['SLATE', 'thornPine',
      [['statue', -24, 33], ['brazier', 0, 34], ['statue', 24, 33], ['thorn', 54, 32, { v: 0 }], ['thorn', -54, 32, { v: 2 }], ['brazier', 86, 35], ['brazier', -86, 35], ['violet', 112, 33], ['violet', -112, 33], ['thorn', 142, 32, { v: 1 }], ['thorn', -142, 32, { v: 0 }]],
      [['castle', 0, 28], ['brazier', -26, 35], ['brazier', 26, 35], ['statue', -52, 33], ['statue', 52, 33], ['violet', -74, 34], ['violet', 74, 34], ['brazier', -98, 35], ['brazier', 98, 35], ['statue', 140, 33], ['statue', -140, 33], ['brazier', 172, 35], ['brazier', -172, 35]]],
  ];
  const lit = { lamp: ['255,196,110', 46, 26], house: ['255,190,120', 60, 18], hall: ['255,190,120', 84, 18], library: ['255,190,120', 84, 18], bakery: ['255,190,120', 84, 18], greatTree: ['255,190,120', 56, 20], cave: ['110,235,235', 76, 16], castle: ['225,120,255', 84, 16], crystal: ['110,235,235', 34, 8], brazier: ['225,120,255', 48, 20] };
  const halos = new Map();
  function battleScene(stage, boss, w, h, ambient) {
    const { tex } = textures(town.T),
      [floor, tree, wandering, lair] = stages[stage];
    const c = canvas(w, h),
      g = c.getContext('2d'),
      im = g.createImageData(w, h),
      px = new Uint32Array(im.data.buffer);
    const mid = Math.round(w / 2),
      kerb = 0xff8c8093;
    for (let x = 0; x < w; x++) {
      const u = x - mid,
        top = Math.round(38 + Math.sin(u / 17) * 1.6 + Math.sin(u / 6.1)),
        low = Math.round(h - 3 + Math.sin(u / 13 + 2) * 1.5);
      for (let y = 0; y < h; y++) {
        const road = y >= top && y <= low,
          id = y < 14 ? town.T.WILD : road ? town.T.PATH : town.T[floor];
        px[y * w + x] = y === top || y === low ? kerb : tex[id][((y & 63) << 6) | ((u + 6400) & 63)];
      }
    }
    g.putImageData(im, 0, 0);
    const items = [];
    for (let k = -Math.ceil(mid / 13) - 1; k <= Math.ceil(mid / 13) + 1; k++) {
      items.push([tree, k * 13 + 6, 13 + hash(k, stage, 1) * 3, { v: Math.floor(hash(k, stage, 2) * 3) }]);
      items.push([tree, k * 13, 19 + hash(k, stage, 3) * 4, { v: Math.floor(hash(k, stage, 4) * 3) }]);
    }
    items.push(...(boss ? lair : wandering));
    items.sort((a, b) => a[2] - b[2]);
    for (const [kind, dx, y, more] of items) {
      const p = prop({ kind, ...more });
      if (!['hall', 'library', 'castle', 'cave', 'bakery', 'house', 'greatTree'].includes(kind)) {
        g.fillStyle = 'rgba(29,26,63,.3)';
        g.fillRect(mid + dx - Math.min(9, (p.width >> 1) - 2), Math.round(y) - 1, Math.min(18, p.width - 4), 3);
      }
      g.drawImage(p, Math.round(mid + dx - p.width / 2), Math.round(y) - p.height + 2);
    }
    const shade = canvas(w, h),
      s = shade.getContext('2d');
    s.fillStyle = `rgb(${ambient})`;
    s.fillRect(0, 0, w, h);
    s.globalCompositeOperation = 'lighter';
    const lamp = (rgb, r, x, y) => {
      const key = rgb + r;
      if (!halos.has(key)) halos.set(key, glow(r, rgb));
      s.drawImage(halos.get(key), Math.round(x - r), Math.round(y - r));
    };
    for (const [kind, dx, y] of items) if (lit[kind]) lamp(lit[kind][0], lit[kind][1], mid + dx, y - lit[kind][2]);
    // Keep the fighters' ground easy to see.
    for (const at of [0.19, 0.81]) lamp('255,214,160', 60, w * at, h - 12);
    g.globalCompositeOperation = 'multiply';
    g.drawImage(shade, 0, 0);
    return c;
  }
  const runes = [
    [{ r: '#d8363f', o: '#ff8a3c', y: '#ffd95c', w: '#fff6d2' },
      '.......r........|......rr........|......rrr.......|..r..rror...r...|..r.rroorr..rr..|.rr.rooorr.rrr..|.rrrrooyorrror..|.rrorooyyororr..|.rooooyyyyooor..|.rooyyyyyyyoor..|.rooyyywwyyoor..|.rroyywwwwyorr..|..rooywwwwyor...|...rroywwyorr...|....rrrrrrrr....'],
    [{ d: '#2f6fb8', b: '#58b7ee', l: '#c5f1ff', w: '#ffffff' },
      '.......dd.......|.....ddwwdd.....|..dddllwwbbddd..|.dlllllwwbbbbbd.|.dlllwlwwbwbbbd.|.dllllwwwwbbbbd.|.dlllllwwbbbbbd.|.dwwwwwwwwwwwwd.|.dlllllwwbbbbbd.|..dlllwwwwbbbd..|..dllwlwwbwbbd..|...dlllwwbbbd...|....dllwwbbd....|.....ddwwdd.....|.......dd.......'],
    [{ d: '#1f7a55', g: '#3fbd78', l: '#9bf0a8', w: '#e6ffdf' },
      '...........dddd.|........dddgggd.|......ddlllgggd.|.....dllllgwggd.|....dlllllwgggd.|...dllllgwggggd.|...dlllgwggggd..|..dlllgwgggggd..|..dllgwggwgggd..|..dlgwggwggggd..|..dgwggggggdd...|..dwggggggd.....|..wddddddd......|.wd.............|wd..............'],
  ];
  const rune = (i) => {
    const [tones, rows] = runes[i];
    return sprite(18, 18, (r) =>
      rows.split('|').forEach((row, y) => [...row].forEach((c, x) => c !== '.' && r(x + 1, y + 1, 1, 1, tones[c]))),
    ).toDataURL();
  };
  // A dome of ice around the hero.
  const ward = () => {
    const c = canvas(40, 46),
      g = c.getContext('2d');
    for (let y = 0; y < 46; y++)
      for (let x = 0; x < 40; x++) {
        const d = Math.hypot((x - 19.5) / 19.5, (y - 22.5) / 22.5);
        if (d > 1) continue;
        const facet = (x + y) % 13 === 0 || (x - y + 46) % 13 === 0;
        g.fillStyle = d > 0.94 ? '#ffffff' : d > 0.84 ? '#6fddff' : facet ? 'rgba(197,241,255,.55)' : 'rgba(111,221,255,.2)';
        g.fillRect(x, y, 1, 1);
      }
    return c.toDataURL();
  };
  const names = ['Ice Jelly', 'Dusk Bat', 'Leaf Imp', 'Coal Spark', 'Page Ghost', 'Ginger Guard', 'Night Knight', 'Stone Golem'];
  const SCROLL = names.length, GATE = 9, CHEST = 20;
  // Companion pictures 0–10 in the order used by pet(), including the evolved forms.
  const petCell = { 0: 10, 1: 11, 2: 12, 4: 14, 5: 15, 6: 16, 8: 17, 9: 18, 10: 19 };
  return { battleScene, rune, ward, canvas, paintGround, prop, person, glow, iceBlock, SCROLL, GATE, CHEST, petCell };
})();
