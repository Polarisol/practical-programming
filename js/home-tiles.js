/*
 * "Some of the topics covered in this course": the grid of small live animations on the Main page.
 *
 * Each tile is a small code window with a canvas that runs a tiny simulation, drawn in the
 * colours of the current theme. Tiles are listed in the order their units appear on the site.
 * The unit names under each picture come from content/topics.json (so they follow the language).
 *
 * Every simulation draws in the same logical 280 x 190 space, scaled to the tile's width.
 * Animations pause when a tile is off screen, when the tab is hidden, and stop when the
 * Main page is left. With "reduce motion" turned on, each tile shows one still frame.
 */
(() => {
  'use strict';

  const I18N = window.I18N || { lang: 'en', t: (s, v) => (v ? s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m)) : s), pick: (o, k) => o && o[k] };
  const { t, pick } = I18N;
  const isHe = I18N.lang === 'he';
  const LW = 280;
  const LH = 190;

  // In the order of the units on the site. units: ids from topics.json, shown as "A · B"; extra: more names after them; label: a name of its own instead.
  const TILES = [
    { id: 'basics', file: 'robots.py', units: ['python-basics', 'oop'], title: 'Understand the code to stay in control' },
    { id: 'hmi', file: 'control_panel.py', units: ['pyside6'], title: 'Create desktop apps and human machine interfaces' },
    { id: 'ai', file: 'prompt.txt', units: ['using-ai'], title: 'Learn how to use AI correctly in your work, so you get exactly what you want' },
    { id: 'git', file: 'git log --graph', units: ['using-git'], title: 'Code maintenance and code sharing. Join the open-source community' },
    { id: 'gui', file: 'grades_viewer.py', units: ['matplotlib', 'pyside6'], title: 'Learn the correct way to present data' },
    { id: 'risk', file: 'simulations.py', units: ['monte-carlo', 'statistics'], extra: ['Numerical Analysis'], title: 'Solve problems and get answers to tough questions using numerical simulations and statistics' },
    { id: 'linalg', file: 'matmul.py', units: ['numpy', 'pandas'], title: 'Quick data handling, and linear algebra at the speed of the C language' },
    { id: 'math', file: 'solve.py', units: ['sympy', 'matplotlib'], title: 'Apply analytical solutions to get exact answers fast' },
    { id: 'knn', file: 'knn.py', units: ['machine-learning'], title: 'Train a machine learning model on your data and use it to solve problems' },
    { id: 'llm', file: 'agent.py', units: ['integrating-llms'], title: 'Integrating LLM agents with tools to provide an extremely wide range of operations and integrated analysis' },
    { id: 'sql', file: 'grades.sql', units: ['sql'], title: 'Create and connect to SQL databases' },
    { id: 'collide', file: 'particles.py', units: ['pygame', 'oop'], title: 'Simulate physical objects in motion' },
    { id: 'heat', file: 'heat.py', label: 'Physical Processes', title: 'Simulate physical processes such as heat dissipation using finite element analysis' },
    { id: 'grid', file: 'find_path.py', units: ['graph-navigation'], title: 'Use algorithms to find the optimal path to your destination' },
    { id: 'dist', file: 'build.sh', units: ['distribution'], title: 'Package your app and share it, so anyone can run it without installing anything' },
  ];

  // The last tile lists the units that have no picture of their own.
  const MORE = ['installation/', 'starting_a_project/', 'python_basics/', 'graphical_user_interfaces/', 'object_oriented_programming/', 'numpy/', 'recursion/', 'pandas/', 'distribution/'];

  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value == null || value === false) continue;
      if (key === 'class') node.className = value;
      else if (key === 'text') node.textContent = value;
      else node.setAttribute(key, value);
    }
    for (const child of children) if (child != null && child !== false) node.append(child);
    return node;
  }

  const bar = (file) => el('div', { class: 'ctile-bar', 'aria-hidden': 'true' },
    el('span', { class: 'ctile-dot' }), el('span', { class: 'ctile-dot' }), el('span', { class: 'ctile-dot' }),
    el('bdi', { class: 'ctile-file', dir: 'ltr', text: file }));

  // ---------- Colours from the theme ----------
  function readColours(probe) {
    const s = getComputedStyle(probe);
    const resolve = (css) => { probe.style.color = css; return getComputedStyle(probe).color; };
    const alpha = (css, a) => { const n = (css.match(/[\d.]+/g) || ['0', '0', '0']).slice(0, 3); return `rgba(${n.join(', ')}, ${a})`; };
    const c = {
      bg: resolve('var(--bg)'),
      surface: resolve('var(--surface-2)'),
      text: resolve('var(--text)'),
      muted: resolve('var(--muted)'),
      border: resolve('var(--border)'),
      accent: resolve('var(--accent)'),
      blue: resolve('rgb(var(--type-text))'),
      hot: resolve('rgb(var(--type-quiz))'),
      pink: resolve('rgb(var(--type-sim))'),
      font: s.getPropertyValue('--font-mono').trim() || 'monospace',
    };
    c.faint = alpha(c.text, 0.1);
    probe.style.color = '';
    return c;
  }

  // ---------- Drawing helpers ----------
  const font = (ctx, c, size, weight = 400) => { ctx.font = `${weight} ${size}px ${c.font}`; };
  // Words (not code) follow the site's language; textAlign stays as set, so x is still the left (or right) edge.
  function label(ctx, text, x, y) {
    ctx.direction = isHe ? 'rtl' : 'ltr';
    ctx.fillText(text, x, y);
    ctx.direction = 'ltr';
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }
  const dot = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };

  // ---------- The simulations: step(state) moves one frame, draw(state, ctx, colours) paints it ----------
  const SIMS = {};

  // Using AI: a good prompt is typed out, its important parts in colour.
  SIMS.ai = {
    lines: [
      [['Create a ', 'text'], ['PySide6', 'blue'], [' app in ', 'text'], ['app.py', 'pink'], ['.', 'text']],
      [['The main window is ', 'text'], ['written as a class', 'accent'], ['.', 'text']],
      [['Add a button named ', 'text'], ['file_load_button', 'pink']],
      [['connected to ', 'text'], ['file_load_method', 'pink'], ['.', 'text']],
      [['Add a ', 'text'], ['matplotlib', 'blue'], [' graph, ', 'text'], ['300 x 300', 'accent'], ['.', 'text']],
      [['Nothing else. I will extend it myself.', 'hot']],
    ],
    step(s) { s.t = ((s.t || 0) + 1) % 540; },
    still(s) { s.t = 380; },
    draw(s, ctx, c) {
      let left = Math.floor(s.t / 1.3);
      font(ctx, c, 10.5); ctx.fillStyle = c.muted; ctx.fillText('prompt ›', 12, 18);
      this.lines.forEach((segs, i) => {
        let x = 12; const y = 40 + i * 21;
        for (const [txt, col] of segs) {
          if (left <= 0) break;
          const part = txt.slice(0, left); left -= txt.length;
          font(ctx, c, 10.5, col === 'text' ? 400 : 700); ctx.fillStyle = c[col];
          ctx.fillText(part, x, y); x += ctx.measureText(part).width;
          if (left <= 0 && s.t % 30 < 15) ctx.fillRect(x + 1, y - 9, 6, 12);
        }
      });
      const legend = [['tools', 'blue'], ['structure', 'accent'], ['names', 'pink'], ['scope', 'hot']];
      let lx = 12; font(ctx, c, 10, 600);
      for (const [word, col] of legend) {
        const text = t(word);
        ctx.fillStyle = c[col]; ctx.fillRect(lx, LH - 17, 8, 8); label(ctx, text, lx + 12, LH - 9);
        lx += ctx.measureText(text).width + 24;
      }
    },
  };

  // Python basics + OOP: one blueprint (a class) stamps out several robots (objects), each with its own
  // colour and size, and then each one acts on its own.
  SIMS.basics = {
    bots: [{ x: 146, s: 0.75, col: 'accent' }, { x: 198, s: 1.05, col: 'hot' }, { x: 250, s: 0.85, col: 'pink' }],
    step(s) { s.t = ((s.t || 0) + 1) % 520; },
    still(s) { s.t = 330; },
    robot(ctx, c, x, base, k, col, o = {}) {
      const W = 30 * k, B = 30 * k, L = 10 * k, HW = 24 * k, HH = 18 * k;
      const by = base - L - B, hy = by - 3 * k - HH;
      ctx.lineWidth = 1.5;
      const shape = (draw) => { if (o.outline) { ctx.setLineDash([3, 3]); ctx.strokeStyle = c.blue; draw(); ctx.stroke(); ctx.setLineDash([]); } else { ctx.fillStyle = col; draw(); ctx.fill(); } };
      // legs, body, head
      shape(() => { ctx.beginPath(); ctx.rect(x - W / 2 + 4 * k, base - L, 7 * k, L); ctx.rect(x + W / 2 - 11 * k, base - L, 7 * k, L); });
      shape(() => roundRect(ctx, x - W / 2, by, W, B, 4 * k));
      shape(() => roundRect(ctx, x - HW / 2, hy, HW, HH, 4 * k));
      // antenna with its light
      ctx.strokeStyle = o.outline ? c.blue : col; ctx.beginPath(); ctx.moveTo(x, hy); ctx.lineTo(x, hy - 8 * k); ctx.stroke();
      ctx.fillStyle = o.light ? c.text : o.outline ? c.blue : col; dot(ctx, x, hy - 9 * k, (o.light ? 3.5 : 2.5) * k);
      // arms: the left one hangs, the right one can wave
      ctx.strokeStyle = o.outline ? c.blue : col; ctx.lineWidth = 4 * k; ctx.lineCap = 'round';
      if (o.outline) { ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]); }
      ctx.beginPath(); ctx.moveTo(x - W / 2, by + 6 * k); ctx.lineTo(x - W / 2 - 6 * k, by + 20 * k); ctx.stroke();
      const a = o.arm || 0; ctx.beginPath(); ctx.moveTo(x + W / 2, by + 6 * k); ctx.lineTo(x + W / 2 + 14 * k * Math.sin(0.5 + a), by + 6 * k + 14 * k * Math.cos(0.5 + a)); ctx.stroke();
      ctx.setLineDash([]); ctx.lineCap = 'butt'; ctx.lineWidth = 1;
      // eyes
      if (!o.outline) { ctx.fillStyle = c.bg; const e = (o.look || 0) * 3 * k; dot(ctx, x - 5 * k + e, hy + 8 * k, 2.4 * k); dot(ctx, x + 5 * k + e, hy + 8 * k, 2.4 * k); }
    },
    draw(s, ctx, c) {
      const base = LH - 22;
      // The blueprint
      const px = 10, py = 30, pw = 92, ph = LH - 44;
      ctx.fillStyle = c.faint; ctx.fillRect(px, py, pw, ph);
      ctx.strokeStyle = c.faint; ctx.beginPath();
      for (let x = px; x <= px + pw; x += 10) { ctx.moveTo(x + 0.5, py); ctx.lineTo(x + 0.5, py + ph); }
      for (let y = py; y <= py + ph; y += 10) { ctx.moveTo(px, y + 0.5); ctx.lineTo(px + pw, y + 0.5); }
      ctx.stroke();
      ctx.strokeStyle = c.blue; ctx.strokeRect(px + 0.5, py + 0.5, pw, ph);
      this.robot(ctx, c, px + pw / 2, base - 8, 1, null, { outline: true });
      font(ctx, c, 10, 600); ctx.fillStyle = c.blue; ctx.textAlign = 'center'; label(ctx, t('blueprint'), px + pw / 2, 20);
      ctx.fillStyle = c.text; label(ctx, t('objects'), 198, 20); ctx.textAlign = 'left';
      // A little Python above the robots: a list and a dictionary.
      const lines = [
        [['sizes', 'text'], [' = [', 'muted'], ['0.75', 'blue'], [', ', 'muted'], ['1.05', 'blue'], [', ', 'muted'], ['0.85', 'blue'], [']', 'muted']],
        [['bot', 'text'], [' = {', 'muted'], ['"name"', 'hot'], [': ', 'muted'], ['"Rex"', 'hot'], [',', 'muted']],
        [['       ', 'text'], ['"jumps"', 'hot'], [': ', 'muted'], ['True', 'pink'], ['}', 'muted']],
      ];
      lines.forEach((parts, i) => {
        let x = 122;
        for (const [txt, col] of parts) { font(ctx, c, 9, col === 'text' ? 600 : 400); ctx.fillStyle = c[col]; ctx.fillText(txt, x, 40 + i * 13); x += ctx.measureText(txt).width; }
      });
      ctx.strokeStyle = c.muted; ctx.beginPath(); ctx.moveTo(px + pw / 2 + 34, 16.5); ctx.lineTo(168, 16.5); ctx.lineTo(163, 13); ctx.moveTo(168, 16.5); ctx.lineTo(163, 20); ctx.stroke();
      // Each robot is stamped out, then lives its own life.
      this.bots.forEach((b, i) => {
        const at = 50 + i * 55, k = Math.max(0, Math.min(1, (s.t - at) / 30));
        if (s.t < at) return;
        if (k < 1) { // a copy of the outline flies from the blueprint to its place
          const e = k * k * (3 - 2 * k);
          this.robot(ctx, c, px + pw / 2 + (b.x - px - pw / 2) * e, base - 8 + 8 * e, 1 + (b.s - 1) * e, null, { outline: true });
          return;
        }
        const live = s.t - (at + 30);
        const o = {};
        let x = b.x, y = base;
        if (i === 0) o.arm = live > 60 ? -1.9 + 0.5 * Math.sin(live * 0.15) : 0;               // waves
        if (i === 1) y = base - Math.max(0, Math.sin(live * 0.07)) * 14 * (live > 40 ? 1 : 0); // jumps
        if (i === 2) { o.look = Math.sin(live * 0.05); o.light = live > 30 && Math.floor(live / 12) % 2 === 0; } // looks around, blinks
        if (s.t > 470) { ctx.globalAlpha = Math.max(0, (520 - s.t) / 50); }
        this.robot(ctx, c, x, y, b.s, c[b.col], o);
        ctx.globalAlpha = 1;
      });
      ctx.strokeStyle = c.border; ctx.beginPath(); ctx.moveTo(118, base + 0.5); ctx.lineTo(LW - 6, base + 0.5); ctx.stroke();
    },
  };

  // GUI: a control panel whose slider is moved; a button opens a second window with a live graph.
  SIMS.hmi = {
    step(s) {
      s.t = ((s.t || 0) + 1) % 480;
      s.p = 0.5 + 0.42 * Math.sin((s.f = (s.f || 0) + 1) * 0.018);
      s.temp = s.temp == null ? 35 : s.temp + (20 + 32 * s.p - s.temp) * 0.03;
      s.hist = s.hist || []; s.hist.push(s.temp); if (s.hist.length > 120) s.hist.shift();
    },
    still(s) { for (let i = 0; i < 300; i++) this.step(s); },
    draw(s, ctx, c) {
      const win = (x, y, w, h, title) => {
        ctx.fillStyle = c.surface; ctx.strokeStyle = c.border; roundRect(ctx, x, y, w, h, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = c.faint; ctx.fillRect(x + 1, y + 1, w - 2, 18);
        ctx.fillStyle = c.text; font(ctx, c, 10, 600); ctx.fillText(title, x + 8, y + 13);
      };
      const X = 8, Y = 8, W = 170, H = 172;
      win(X, Y, W, H, 'Control Panel');
      // Slider
      const sx = X + 12, sw = W - 24, sy = Y + 46;
      ctx.fillStyle = c.muted; font(ctx, c, 10); ctx.fillText('power', sx, sy - 10);
      ctx.fillStyle = c.text; ctx.fillText(`${Math.round(s.p * 100)}%`, sx + 44, sy - 10);
      ctx.strokeStyle = c.border; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + sw, sy); ctx.stroke();
      const kx = sx + sw * s.p; ctx.strokeStyle = c.accent; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(kx, sy); ctx.stroke(); ctx.lineWidth = 1; ctx.lineCap = 'butt';
      ctx.fillStyle = c.accent; dot(ctx, kx, sy, 7);
      // Measurements
      const rows = [['temp', `${s.temp.toFixed(1)} °C`], ['pressure', `${(1 + 0.012 * (s.temp - 20)).toFixed(2)} bar`], ['flow', `${(3.2 * s.p).toFixed(2)} L/s`]];
      rows.forEach(([k, v], i) => { const y = sy + 26 + i * 17; ctx.fillStyle = c.muted; font(ctx, c, 10); ctx.fillText(k, sx, y); ctx.fillStyle = c.blue; font(ctx, c, 10.5, 700); ctx.fillText(v, sx + 58, y); });
      // Button
      const bx = sx, by = Y + H - 34, bw = sw, bh = 24;
      const pressed = s.t >= 190 && s.t < 206;
      ctx.fillStyle = pressed ? c.text : c.accent; roundRect(ctx, bx, by + (pressed ? 1 : 0), bw, bh, 6); ctx.fill();
      ctx.fillStyle = c.bg; font(ctx, c, 10.5, 700); ctx.textAlign = 'center'; ctx.fillText('Show graph', bx + bw / 2, by + 16); ctx.textAlign = 'left';
      // The graph window
      if (s.t >= 200 && s.t < 450) {
        const k = Math.min(1, (s.t - 200) / 14), close = s.t > 436 ? (450 - s.t) / 14 : 1, sc = Math.min(k, close);
        const gw = 118 * sc, gh = 104 * sc, gx = LW - 6 - gw, gy = 78 + (104 - gh) / 2;
        if (sc > 0.15) {
          win(gx, gy, gw, gh, sc > 0.8 ? 'Temperature' : '');
          if (sc > 0.95) {
            const px = gx + 10, pw = gw - 20, py = gy + 26, ph = gh - 36;
            ctx.strokeStyle = c.faint; ctx.strokeRect(px + 0.5, py + 0.5, pw, ph);
            ctx.strokeStyle = c.hot; ctx.lineWidth = 2; ctx.beginPath();
            s.hist.forEach((v, i) => { const x = px + pw * i / 119, y = py + ph - ph * (v - 15) / 40; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
            ctx.stroke(); ctx.lineWidth = 1;
          }
        }
      }
      // Mouse pointer: on the slider knob, then to the button and back.
      let mx = kx, my = sy;
      if (s.t >= 150 && s.t < 190) { const f = (s.t - 150) / 40; mx = kx + (bx + bw / 2 - kx) * f; my = sy + (by + 12 - sy) * f; }
      else if (s.t >= 190 && s.t < 230) { const f = Math.max(0, (s.t - 206) / 24); mx = bx + bw / 2 + (kx - bx - bw / 2) * f; my = by + 12 + (sy - by - 12) * f; }
      ctx.fillStyle = c.text; ctx.strokeStyle = c.bg; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx, my + 14); ctx.lineTo(mx + 4, my + 10); ctx.lineTo(mx + 9, my + 12); ctx.closePath(); ctx.fill(); ctx.stroke();
    },
  };

  // NumPy + Pandas: the same matrix product with Python loops, then with NumPy (compiled C).
  SIMS.linalg = {
    N: 6,
    step(s) {
      s.t = ((s.t || 0) + 1) % 420;
      if (!s.A || s.t === 0) { const r = () => Array.from({ length: 36 }, () => Math.random()); s.A = r(); s.B = r(); }
    },
    still(s) { this.step(s); s.t = 330; },
    draw(s, ctx, c) {
      const N = this.N, cs = 9, M = cs * N, gap = 16, total = 3 * M + 2 * gap, x0 = (LW - total) / 2, y0 = 30;
      const slow = s.t < 252, fast = s.t >= 270;
      const filled = slow ? Math.floor(s.t / 7) : fast ? 36 : 0;
      const cur = slow ? filled : -1, ci = Math.floor(cur / N), cj = cur % N;
      const mat = (x, data, hl, fill) => {
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
          const on = fill(i, j);
          ctx.fillStyle = on ? c.blue : c.faint; ctx.globalAlpha = on ? 0.35 + 0.6 * data[i * N + j] : 1;
          ctx.fillRect(x + j * cs + 0.5, y0 + i * cs + 0.5, cs - 1, cs - 1); ctx.globalAlpha = 1;
          if (hl(i, j)) { ctx.strokeStyle = c.hot; ctx.strokeRect(x + j * cs + 0.5, y0 + i * cs + 0.5, cs - 1, cs - 1); }
        }
      };
      mat(x0, s.A, (i) => slow && i === ci, () => true);
      mat(x0 + M + gap, s.B, (i, j) => slow && j === cj, () => true);
      const C = s.A.map((_, k) => { const i = Math.floor(k / N), j = k % N; let v = 0; for (let m = 0; m < N; m++) v += s.A[i * N + m] * s.B[m * N + j]; return v / N; });
      mat(x0 + 2 * (M + gap), C, (i, j) => slow && i === ci && j === cj, (i, j) => i * N + j < filled);
      ctx.fillStyle = c.text; font(ctx, c, 12, 700); ctx.textAlign = 'center';
      ctx.fillText('@', x0 + M + gap / 2, y0 + M / 2 + 4); ctx.fillText('=', x0 + 2 * M + gap * 1.5, y0 + M / 2 + 4);
      font(ctx, c, 9.5); ctx.fillStyle = c.muted; ctx.fillText('A', x0 + M / 2, y0 - 6); ctx.fillText('B', x0 + M * 1.5 + gap, y0 - 6); ctx.fillText('C', x0 + M * 2.5 + gap * 2, y0 - 6);
      ctx.textAlign = 'left';
      // The race: 500 x 500 matrix product.
      const bars = [[t('Python for-loops'), '≈ 15 s', slow ? filled / 36 : 1, c.hot], [t('NumPy: A @ B'), '≈ 2 ms', fast ? 1 : 0, c.accent]];
      bars.forEach(([name, time, f, col], i) => {
        const y = 118 + i * 30;
        ctx.fillStyle = c.text; font(ctx, c, 10, 600); label(ctx, name, 12, y);
        ctx.fillStyle = c.muted; font(ctx, c, 10); ctx.textAlign = 'right'; ctx.fillText(f >= 1 ? time : '', LW - 12, y); ctx.textAlign = 'left';
        ctx.fillStyle = c.faint; ctx.fillRect(12, y + 5, LW - 24, 8);
        ctx.fillStyle = col; ctx.fillRect(12, y + 5, (LW - 24) * f, 8);
      });
      ctx.fillStyle = c.muted; font(ctx, c, 9.5); label(ctx, t('500 × 500 matrix product'), 12, LH - 8);
      if (fast) { ctx.fillStyle = c.accent; font(ctx, c, 11, 700); ctx.textAlign = 'right'; label(ctx, t('~7,000× faster'), LW - 12, LH - 8); ctx.textAlign = 'left'; }
    },
  };

  // Distribution: the code is packed into one program and sent to other computers, where it just runs.
  SIMS.dist = {
    files: ['app.py', 'gui.py', 'numpy', 'PySide6'],
    step(s) { s.t = ((s.t || 0) + 1) % 440; },
    still(s) { s.t = 400; },
    draw(s, ctx, c) {
      const cmd = '$ pyinstaller --onefile app.py';
      font(ctx, c, 10.5, 600); ctx.fillStyle = c.blue; ctx.fillText(cmd.slice(0, Math.floor(s.t / 1.5)), 10, 18);
      const bx = 116, by = 92, bw = 56, bh = 46;
      const ease = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
      // Files fly into the package one after another.
      this.files.forEach((name, i) => {
        const k = ease((s.t - 60 - i * 22) / 30);
        if (k >= 1) return;
        const x0 = 10, y0 = 34 + i * 30, x1 = bx + 8, y1 = by + 14;
        const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k;
        ctx.globalAlpha = 1 - k * 0.7;
        ctx.fillStyle = c.surface; ctx.strokeStyle = i < 2 ? c.accent : c.pink; roundRect(ctx, x, y, 64, 20, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = c.text; font(ctx, c, 10); ctx.fillText(name, x + 6, y + 14); ctx.globalAlpha = 1;
      });
      // The package
      const packed = s.t > 175;
      ctx.fillStyle = c.surface; ctx.strokeStyle = packed ? c.hot : c.border; ctx.lineWidth = 2;
      roundRect(ctx, bx, by, bw, bh, 4); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx, by + 12); ctx.lineTo(bx + bw, by + 12); ctx.moveTo(bx + bw / 2, by); ctx.lineTo(bx + bw / 2, by + 12); ctx.stroke(); ctx.lineWidth = 1;
      if (packed) { ctx.fillStyle = c.hot; font(ctx, c, 10, 700); ctx.textAlign = 'center'; ctx.fillText('MyApp.exe', bx + bw / 2, by + bh + 16); ctx.textAlign = 'left'; }
      // Three computers receive it and run it.
      [46, 96, 146].forEach((y, i) => {
        const x = 232, start = 200 + i * 30, k = ease((s.t - start) / 34), arrived = s.t >= start + 34;
        if (s.t > start && !arrived) { ctx.fillStyle = c.hot; dot(ctx, bx + bw + (x - 6 - bx - bw) * k, by + bh / 2 + (y + 8 - by - bh / 2) * k, 4); }
        ctx.strokeStyle = arrived ? c.accent : c.border; ctx.fillStyle = arrived ? c.accent : c.surface; ctx.lineWidth = 1.5;
        roundRect(ctx, x, y - 4, 38, 24, 3); ctx.globalAlpha = arrived ? 0.25 : 1; ctx.fill(); ctx.globalAlpha = 1; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x - 5, y + 24); ctx.lineTo(x + 43, y + 24); ctx.stroke(); ctx.lineWidth = 1;
        if (arrived) { ctx.fillStyle = c.accent; ctx.beginPath(); ctx.moveTo(x + 15, y + 2); ctx.lineTo(x + 15, y + 14); ctx.lineTo(x + 25, y + 8); ctx.closePath(); ctx.fill(); }
      });
      if (s.t > 300) { ctx.fillStyle = c.muted; font(ctx, c, 10); ctx.textAlign = 'right'; label(ctx, t('no install needed'), LW - 8, LH - 6); ctx.textAlign = 'left'; }
    },
  };

  // PySide6 + plotting: an app whose chart switches between a cut-off axis and an honest one.
  SIMS.gui = {
    step(s) { s.t = (s.t || 0) + 1; },
    still(s) { s.t = 170 + 60; },
    draw(s, ctx, c) {
      const fx = 10, fy = 10, fw = LW - 20, fh = LH - 20;
      ctx.fillStyle = c.surface; ctx.strokeStyle = c.border; roundRect(ctx, fx, fy, fw, fh, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = c.faint; ctx.fillRect(fx + 1, fy + 1, fw - 2, 22);
      ctx.fillStyle = c.text; font(ctx, c, 11, 600); ctx.fillText('Grades Viewer', fx + 10, fy + 15);
      const honest = Math.floor(s.t / 170) % 2 === 1;
      const k = Math.min(1, (s.t % 170) / 40), e = k * k * (3 - 2 * k);
      const lo = honest ? 85 * (1 - e) : 85 * e;
      const sx = fx + 12, sy = fy + 46;
      ctx.strokeStyle = c.text; ctx.lineWidth = 1.5; ctx.strokeRect(sx + 0.5, sy - 10.5, 12, 12);
      if (honest) { ctx.strokeStyle = c.accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx + 3, sy - 4); ctx.lineTo(sx + 6, sy - 1); ctx.lineTo(sx + 11, sy - 8); ctx.stroke(); }
      ctx.lineWidth = 1; ctx.fillStyle = c.text; font(ctx, c, 11); ctx.fillText('y = 0', sx + 20, sy);
      ctx.fillStyle = honest ? c.accent : c.hot; font(ctx, c, 12, 700); label(ctx, honest ? t('✓ honest') : t('✗ misleading'), sx, sy + 30);
      ctx.fillStyle = c.muted; font(ctx, c, 10);
      label(ctx, t('gaps look'), sx, sy + 50); label(ctx, honest ? t('small') : t('huge'), sx, sy + 64);
      const gx = fx + 112, gw = fx + fw - 10 - gx, gy = fy + 32, gh = fh - 50;
      const vals = [88, 91, 93, 95], names = ['A', 'B', 'C', 'D'], hi = 100;
      ctx.strokeStyle = c.muted; ctx.beginPath(); ctx.moveTo(gx + 22.5, gy); ctx.lineTo(gx + 22.5, gy + gh); ctx.lineTo(gx + gw, gy + gh + 0.5); ctx.stroke();
      ctx.fillStyle = c.muted; font(ctx, c, 10); ctx.fillText(String(hi), gx, gy + 8); ctx.fillText(String(Math.round(lo)), gx, gy + gh);
      const bw = (gw - 30) / vals.length;
      vals.forEach((v, i) => {
        const bh = gh * (v - lo) / (hi - lo);
        ctx.fillStyle = c.blue; ctx.fillRect(gx + 28 + i * bw + 3, gy + gh - bh, bw - 8, bh);
        ctx.fillStyle = c.muted; ctx.fillText(names[i], gx + 28 + i * bw + bw / 2 - 4, gy + gh + 12);
      });
    },
  };

  // Git and GitHub: a branch splits off main, merges back, and the work is pushed.
  SIMS.git = {
    step(s) { s.t = ((s.t || 0) + 1) % 560; },
    still(s) { s.t = 420; },
    draw(s, ctx, c) {
      const n = Math.floor(s.t / 45);
      const yM = LH * 0.45, yF = LH * 0.74, dx = (LW - 56) / 8;
      const ev = [['m', 0], ['m', 1], ['f', 2], ['m', 3], ['f', 4], ['f', 5], ['merge', 6], ['m', 7], ['push', 8]].slice(0, n + 1);
      const X = (i) => 22 + i * dx;
      ctx.lineWidth = 3;
      const mainPts = ev.filter((e) => e[0] === 'm' || e[0] === 'merge').map((e) => e[1]);
      ctx.strokeStyle = c.accent; ctx.beginPath(); ctx.moveTo(X(0), yM); ctx.lineTo(X(mainPts[mainPts.length - 1]), yM); ctx.stroke();
      const fPts = ev.filter((e) => e[0] === 'f').map((e) => e[1]);
      if (fPts.length) {
        ctx.strokeStyle = c.pink; ctx.beginPath(); ctx.moveTo(X(1), yM); ctx.bezierCurveTo(X(1.6), yM, X(1.4), yF, X(2), yF); ctx.lineTo(X(fPts[fPts.length - 1]), yF);
        if (ev.some((e) => e[0] === 'merge')) ctx.bezierCurveTo(X(5.6), yF, X(5.4), yM, X(6), yM);
        ctx.stroke();
      }
      ctx.lineWidth = 2;
      for (const [k, i] of ev) {
        if (k === 'push') continue;
        ctx.fillStyle = k === 'f' ? c.pink : c.accent; dot(ctx, X(i), k === 'f' ? yF : yM, k === 'merge' ? 7 : 6);
        ctx.strokeStyle = c.bg; ctx.stroke();
      }
      ctx.lineWidth = 1;
      font(ctx, c, 10, 600); ctx.fillStyle = c.accent; ctx.fillText('main', 10, yM - 14);
      if (fPts.length) { ctx.fillStyle = c.pink; ctx.fillText('feature', X(2) - 6, yF + 20); }
      if (ev.some((e) => e[0] === 'push')) {
        const k = Math.min(1, (s.t - 8 * 45) / 30);
        ctx.fillStyle = c.surface; ctx.strokeStyle = c.blue; roundRect(ctx, LW - 96, 10, 86, 26, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = c.blue; font(ctx, c, 11, 700); ctx.fillText('GitHub', LW - 76, 27);
        ctx.strokeStyle = c.blue; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(X(7), yM - 8); ctx.lineTo(X(7) + (LW - 54 - X(7)) * k, yM - 8 - (yM - 44) * k); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = c.muted; font(ctx, c, 10); ctx.fillText('git push', X(4.2), 24);
      }
    },
  };

  // NumPy + plotting: heat spreading on a grid (finite differences), drawn as a colour map.
  const HEAT_STOPS = [[11, 21, 48], [59, 42, 138], [179, 54, 122], [242, 116, 44], [253, 230, 138]];
  function heatColour(v) {
    const x = Math.max(0, Math.min(0.9999, v)) * (HEAT_STOPS.length - 1), i = Math.floor(x), f = x - i, a = HEAT_STOPS[i], b = HEAT_STOPS[i + 1];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  }
  SIMS.heat = {
    C: 48, R: 32,
    step(s) {
      const { C, R } = this;
      if (!s.T) { s.T = new Float32Array(C * R); s.N = new Float32Array(C * R); s.t = 0; }
      s.t++;
      const hot = (cx, cy, rad) => { for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= rad * rad) s.T[y * C + x] = 1; };
      if (s.t % 40 === 1) hot(5 + Math.random() * (C - 10), 4 + Math.random() * (R - 8), 2.5 + Math.random() * 2.5);
      hot(C / 2 + (C / 3) * Math.cos(s.t * 0.02), R / 2 + (R / 3) * Math.sin(s.t * 0.031), 1.2);
      for (let k = 0; k < 3; k++) {
        for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) {
          const i = y * C + x;
          if (x === 0 || y === 0 || x === C - 1 || y === R - 1) { s.N[i] = 0; continue; }
          s.N[i] = s.T[i] + 0.22 * (s.T[i - 1] + s.T[i + 1] + s.T[i - C] + s.T[i + C] - 4 * s.T[i]);
        }
        const tmp = s.T; s.T = s.N; s.N = tmp;
      }
    },
    still(s) { for (let i = 0; i < 200; i++) this.step(s); },
    draw(s, ctx) {
      const { C, R } = this;
      if (!s.off) { s.off = document.createElement('canvas'); s.off.width = C; s.off.height = R; s.img = s.off.getContext('2d').createImageData(C, R); }
      const d = s.img.data;
      for (let i = 0; i < C * R; i++) { const [r, g, b] = heatColour(Math.sqrt(s.T[i])); d[i * 4] = r; d[i * 4 + 1] = g; d[i * 4 + 2] = b; d[i * 4 + 3] = 255; }
      s.off.getContext('2d').putImageData(s.img, 0, 0);
      ctx.imageSmoothingEnabled = true; ctx.drawImage(s.off, 0, 0, LW, LH);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'; ctx.fillRect(8, 8, 128, 22);
      ctx.fillStyle = '#fde68a'; ctx.font = `600 11px ${this.font || 'monospace'}`; ctx.fillText('∂T/∂t = α ∇²T', 16, 23);
    },
  };

  // Monte Carlo + statistics: two bodies exchange heat (left), and many simulated projects fill a histogram of finish days (right).
  SIMS.risk = {
    D0: 14, D1: 38, DL: 26,
    step(s) {
      // Left: two bodies joined by a conductor exchange heat until they are equally warm.
      if (s.T1 == null || s.hold > 70) { s.hot = !s.hot; s.T1 = s.hot ? 1 : 0; s.T2 = 1 - s.T1; s.hold = 0; s.flow = []; }
      const q = 0.012 * (s.T1 - s.T2);
      s.T1 -= q; s.T2 += q;
      if (Math.abs(s.T1 - s.T2) < 0.03) s.hold++;
      if (Math.random() < Math.abs(s.T1 - s.T2) * 0.6) s.flow.push({ k: 0, dir: s.T1 > s.T2 ? 1 : -1 });
      for (const f of s.flow) f.k += 0.03;
      s.flow = s.flow.filter((f) => f.k < 1);
      // Right: many simulated projects fill a histogram of finish days.
      const B = this.D1 - this.D0;
      if (!s.bins || s.n > 2400) { s.bins = new Array(B).fill(0); s.n = 0; s.ok = 0; }
      for (let r = 0; r < 4; r++) {
        let days = 0;
        for (let k = 0; k < 5; k++) { // a triangular task length: at least 3 days, usually 4, at most 9
          const u = Math.random(), a = 3, m = 4, b = 9, f = (m - a) / (b - a);
          days += u < f ? a + Math.sqrt(u * (b - a) * (m - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - m));
        }
        const d = Math.round(days);
        if (d >= this.D0 && d < this.D1) s.bins[d - this.D0]++;
        s.n++; if (d <= this.DL) s.ok++;
      }
    },
    still(s) { for (let i = 0; i < 400; i++) this.step(s); s.hot = false; s.T1 = 0.78; s.T2 = 0.22; s.flow = [{ k: 0.3, dir: 1 }, { k: 0.7, dir: 1 }]; },
    heat(v) { return `rgb(${Math.round(22 + 218 * v)}, ${Math.round(22 + 34 * v * v)}, ${Math.round(24 + 6 * v)})`; },
    draw(s, ctx, c) {
      // Heat exchange
      const by = 78, bs = 40, ax = 8, bx = 90, cy = by + bs / 2;
      const grad = ctx.createLinearGradient(ax + bs, 0, bx, 0);
      grad.addColorStop(0, this.heat(s.T1)); grad.addColorStop(1, this.heat(s.T2));
      ctx.fillStyle = grad; ctx.fillRect(ax + bs, cy - 5, bx - ax - bs, 10);
      ctx.strokeStyle = c.muted; ctx.strokeRect(ax + bs, cy - 5.5, bx - ax - bs, 11);
      for (const [x, v] of [[ax, s.T1], [bx, s.T2]]) {
        ctx.fillStyle = this.heat(v); roundRect(ctx, x, by, bs, bs, 6); ctx.fill();
        ctx.strokeStyle = c.muted; ctx.stroke();
        ctx.fillStyle = c.text; font(ctx, c, 11, 700); ctx.textAlign = 'center'; ctx.fillText(`${Math.round(20 + 80 * v)}°C`, x + bs / 2, by + bs + 18); ctx.textAlign = 'left';
      }
      ctx.fillStyle = '#fde68a';
      for (const f of s.flow) { const x = f.dir > 0 ? ax + bs + (bx - ax - bs) * f.k : bx - (bx - ax - bs) * f.k; dot(ctx, x, cy, 2); }
      ctx.fillStyle = c.muted; font(ctx, c, 10); ctx.textAlign = 'center'; label(ctx, t('heat flow'), (ax + bx + bs) / 2, by - 12); ctx.textAlign = 'left';
      ctx.strokeStyle = c.border; ctx.beginPath(); ctx.moveTo(140.5, 12); ctx.lineTo(140.5, LH - 12); ctx.stroke();
      // Deadline risk
      const B = this.D1 - this.D0, L = 150, Rr = LW - 8, T = 56, Bt = LH - 22, bw = (Rr - L) / B, top = Math.max(30, ...s.bins);
      s.bins.forEach((v, i) => { const bh = (Bt - T) * v / top; ctx.fillStyle = this.D0 + i <= this.DL ? c.accent : c.hot; ctx.fillRect(L + i * bw + 0.5, Bt - bh, bw - 1, bh); });
      ctx.strokeStyle = c.muted; ctx.beginPath(); ctx.moveTo(L, Bt + 0.5); ctx.lineTo(Rr, Bt + 0.5); ctx.stroke();
      const xd = L + (this.DL - this.D0 + 1) * bw;
      ctx.strokeStyle = c.text; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(xd, T - 8); ctx.lineTo(xd, Bt); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = c.muted; font(ctx, c, 9.5); label(ctx, t('deadline'), xd + 3, T - 2);
      ctx.textAlign = 'right'; label(ctx, t('finish day'), Rr, LH - 7); ctx.textAlign = 'left';
      ctx.fillStyle = c.text; font(ctx, c, 10); ctx.fillText(`n = ${s.n.toLocaleString('en-US')}`, L, 18);
      ctx.fillStyle = c.accent; font(ctx, c, 12, 700); label(ctx, t('on time: {p}%', { p: Math.round(100 * s.ok / s.n) }), L, 36);
    },
  };


  // SymPy + plotting: solve an equation exactly, then draw it with the roots marked.
  SIMS.math = {
    probs: [
      { e: 'x**2 - x - 6', f: (x) => x * x - x - 6, r: [-2, 3] },
      { e: 'x**3 - 4*x', f: (x) => x ** 3 - 4 * x, r: [-2, 0, 2] },
      { e: 'x**2 - 4*x + 3', f: (x) => x * x - 4 * x + 3, r: [1, 3] },
    ],
    step(s) { s.t = (s.t || 0) + 1; if (s.t > 240) { s.t = 0; s.k = ((s.k || 0) + 1) % this.probs.length; } },
    still(s) { s.t = 200; },
    draw(s, ctx, c) {
      const P = this.probs[s.k || 0];
      const call = `solve(${P.e}, x)`;
      font(ctx, c, 11); ctx.fillStyle = c.muted; ctx.fillText('>>>', 12, 20);
      ctx.fillStyle = c.blue; font(ctx, c, 11, 600); ctx.fillText(call.slice(0, Math.floor(s.t / 1.5)), 40, 20);
      const L = 12, Rr = LW - 12, T = 50, Bt = LH - 10, x0 = -4, x1 = 5, y0 = -9, y1 = 9;
      const X = (x) => L + (x - x0) / (x1 - x0) * (Rr - L), Y = (y) => Bt - (y - y0) / (y1 - y0) * (Bt - T);
      ctx.strokeStyle = c.faint; ctx.beginPath(); ctx.moveTo(L, Y(0) + 0.5); ctx.lineTo(Rr, Y(0) + 0.5); ctx.moveTo(X(0) + 0.5, T); ctx.lineTo(X(0) + 0.5, Bt); ctx.stroke();
      const prog = Math.max(0, Math.min(1, (s.t - 50) / 70));
      if (prog > 0) {
        ctx.save(); ctx.beginPath(); ctx.rect(L, T, Rr - L, Bt - T); ctx.clip();
        ctx.strokeStyle = c.hot; ctx.lineWidth = 2; ctx.beginPath();
        for (let i = 0; i <= 160 * prog; i++) { const x = x0 + (x1 - x0) * i / 160; const y = Y(P.f(x)); if (i) ctx.lineTo(X(x), y); else ctx.moveTo(X(x), y); }
        ctx.stroke(); ctx.restore(); ctx.lineWidth = 1;
      }
      if (s.t > 125) {
        ctx.fillStyle = c.accent;
        for (const r of P.r) dot(ctx, X(r), Y(0), 5);
        font(ctx, c, 13, 700); ctx.fillText(`[${P.r.join(', ')}]`, 40, 40);
      }
    },
  };

  // Machine learning: k-nearest neighbours votes on a point that moves around.
  SIMS.knn = {
    step(s) {
      if (!s.pts) {
        const g = () => (Math.random() + Math.random() + Math.random() - 1.5) * 0.24;
        const cl = (v) => Math.min(0.96, Math.max(0.04, v));
        s.pts = [];
        for (let i = 0; i < 26; i++) s.pts.push([cl(0.3 + g()), cl(0.4 + g()), 0]);
        for (let i = 0; i < 26; i++) s.pts.push([cl(0.7 + g()), cl(0.6 + g()), 1]);
        s.t = 0;
      }
      s.t += 0.012;
    },
    still(s) { this.step(s); s.t = 1.2; },
    near(s, x, y) { return s.pts.map((q) => [(q[0] - x) ** 2 + (q[1] - y) ** 2, q]).sort((a, b) => a[0] - b[0]).slice(0, 5); },
    draw(s, ctx, c) {
      const X = (v) => 12 + v * (LW - 24), Y = (v) => 10 + v * (LH - 20);
      const vote = (nn) => (nn.filter((n) => n[1][2] === 1).length >= 3 ? 1 : 0);
      if (!s.shade) {
        s.shade = [];
        for (let gy = 0; gy < 16; gy++) for (let gx = 0; gx < 30; gx++) s.shade.push(vote(this.near(s, (gx + 0.5) / 30, (gy + 0.5) / 16)));
      }
      ctx.globalAlpha = 0.12;
      for (let gy = 0; gy < 16; gy++) for (let gx = 0; gx < 30; gx++) { ctx.fillStyle = s.shade[gy * 30 + gx] ? c.hot : c.blue; ctx.fillRect(X(gx / 30), Y(gy / 16), (LW - 24) / 30 + 0.5, (LH - 20) / 16 + 0.5); }
      ctx.globalAlpha = 1;
      const px = 0.5 + 0.38 * Math.sin(s.t * 1.3), py = 0.5 + 0.38 * Math.sin(s.t * 2.1 + 1);
      const nn = this.near(s, px, py), cls = vote(nn);
      ctx.strokeStyle = c.text; ctx.globalAlpha = 0.5;
      for (const [, q] of nn) { ctx.beginPath(); ctx.moveTo(X(px), Y(py)); ctx.lineTo(X(q[0]), Y(q[1])); ctx.stroke(); }
      ctx.globalAlpha = 1;
      for (const q of s.pts) { ctx.fillStyle = q[2] ? c.hot : c.blue; if (q[2]) ctx.fillRect(X(q[0]) - 3.5, Y(q[1]) - 3.5, 7, 7); else dot(ctx, X(q[0]), Y(q[1]), 4); }
      ctx.fillStyle = cls ? c.hot : c.blue; ctx.strokeStyle = c.text; ctx.lineWidth = 2; dot(ctx, X(px), Y(py), 8); ctx.stroke(); ctx.lineWidth = 1;
      ctx.fillStyle = c.text; font(ctx, c, 11, 600); ctx.fillText('k = 5', LW - 50, 22);
    },
  };

  // Integrating LLMs: a message goes to the model, which calls tools and then answers.
  SIMS.llm = {
    tools: ['read_file()', 'run_sql()', 'plot()', 'web_search()'],
    step(s) {
      s.t = (s.t || 0) + 1;
      if (!s.plan || s.t > s.end) {
        const pick2 = [0, 1, 2, 3].sort(() => Math.random() - 0.5).slice(0, 2);
        s.plan = [['u', 'm'], ['m', `t${pick2[0]}`], [`t${pick2[0]}`, 'm'], ['m', `t${pick2[1]}`], [`t${pick2[1]}`, 'm'], ['m', 'u']];
        s.t = 0; s.end = s.plan.length * 34 + 60;
      }
    },
    still(s) { this.step(s); s.t = 34 * 3 + 10; },
    draw(s, ctx, c) {
      const pos = { u: [30, LH / 2], m: [LW * 0.4, LH / 2] };
      this.tools.forEach((_, i) => { pos[`t${i}`] = [LW - 60, 26 + i * ((LH - 52) / 3)]; });
      const step = Math.floor(s.t / 34), k = (s.t % 34) / 34;
      const active = step < s.plan.length ? s.plan[step] : null;
      ctx.strokeStyle = c.border;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(...pos.m); ctx.lineTo(...pos[`t${i}`]); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(...pos.u); ctx.lineTo(...pos.m); ctx.stroke();
      this.tools.forEach((name, i) => {
        const [x, y] = pos[`t${i}`];
        const on = active && (active[0] === `t${i}` || active[1] === `t${i}`);
        ctx.fillStyle = on ? c.accent : c.surface; ctx.strokeStyle = on ? c.accent : c.border; roundRect(ctx, x - 50, y - 12, 100, 24, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = on ? c.bg : c.text; font(ctx, c, 10, 600); ctx.textAlign = 'center'; ctx.fillText(name, x, y + 4); ctx.textAlign = 'left';
      });
      ctx.fillStyle = c.blue; dot(ctx, ...pos.m, 24);
      ctx.fillStyle = c.bg; font(ctx, c, 12, 700); ctx.textAlign = 'center'; ctx.fillText('LLM', pos.m[0], pos.m[1] + 4);
      ctx.fillStyle = c.surface; ctx.strokeStyle = c.border; dot(ctx, ...pos.u, 17); ctx.stroke();
      ctx.fillStyle = c.text; font(ctx, c, 10, 600); label(ctx, t('you'), pos.u[0], pos.u[1] + 4); ctx.textAlign = 'left';
      if (active) { const a = pos[active[0]], b = pos[active[1]]; ctx.fillStyle = c.hot; dot(ctx, a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, 5); }
    },
  };

  // SQL: a query is typed, then each row is checked and the matching ones go to the result.
  SIMS.sql = {
    names: ['Noa', 'Omer', 'Maya', 'Itai', 'Yael', 'Daniel', 'Shira', 'Ariel'],
    step(s) {
      if (!s.rows || s.t > 330) {
        s.rows = this.names.slice().sort(() => Math.random() - 0.5).slice(0, 6).map((n) => ({ n, g: 70 + Math.floor(Math.random() * 30) }));
        if (!s.rows.some((r) => r.g > 90)) s.rows[2].g = 95;
        s.t = 0;
      }
      s.t++;
    },
    still(s) { this.step(s); s.t = 300; },
    draw(s, ctx, c) {
      const Q1 = 'SELECT name, grade FROM students', Q2 = 'WHERE grade > 90;';
      const typed = Math.min(Q1.length + Q2.length, Math.floor(s.t / 1.2));
      font(ctx, c, 11, 600); ctx.fillStyle = c.blue;
      ctx.fillText(Q1.slice(0, typed), 10, 18); ctx.fillText(Q2.slice(0, Math.max(0, typed - Q1.length)), 10, 33);
      const scan = s.t < 70 ? -1 : Math.floor((s.t - 70) / 22);
      const ty = 50, rh = 19, cw = (LW - 30) / 2;
      const table = (x, title, rows, hl) => {
        ctx.fillStyle = c.muted; font(ctx, c, 10); ctx.fillText(title, x, ty);
        ctx.fillStyle = c.faint; ctx.fillRect(x, ty + 5, cw, rh);
        ctx.fillStyle = c.text; font(ctx, c, 11, 600); ctx.fillText('name', x + 6, ty + 18); ctx.fillText('grade', x + cw - 42, ty + 18);
        rows.forEach((r, i) => {
          const y = ty + 5 + rh * (i + 1);
          const col = hl(i);
          if (col) { ctx.fillStyle = col; ctx.globalAlpha = 0.25; ctx.fillRect(x, y, cw, rh); ctx.globalAlpha = 1; }
          ctx.fillStyle = c.text; font(ctx, c, 11); ctx.fillText(r.n, x + 6, y + 13); ctx.fillText(String(r.g), x + cw - 42, y + 13);
          ctx.strokeStyle = c.faint; ctx.beginPath(); ctx.moveTo(x, y + rh + 0.5); ctx.lineTo(x + cw, y + rh + 0.5); ctx.stroke();
        });
      };
      table(10, 'students', s.rows, (i) => (i === scan ? c.blue : i < scan && s.rows[i].g > 90 ? c.accent : null));
      const upTo = scan + (scan >= 0 && scan < 6 && s.rows[scan].g > 90 ? 1 : 0);
      table(20 + cw, 'result', s.rows.filter((r, i) => i < upTo && r.g > 90), () => c.accent);
    },
  };

  // Pygame + OOP: particles collide and trade energy, coloured by speed.
  SIMS.collide = {
    step(s) {
      if (!s.b) {
        s.b = [];
        for (let i = 0; i < 16; i++) {
          const r = 6 + Math.random() * 9; let x, y, tries = 0;
          do { x = r + Math.random() * (LW - 2 * r); y = r + Math.random() * (LH - 2 * r); tries++; } while (tries < 50 && s.b.some((o) => (o.x - x) ** 2 + (o.y - y) ** 2 < (o.r + r + 2) ** 2));
          const sp = i < 3 ? 8 : 3;
          s.b.push({ x, y, vx: (Math.random() - 0.5) * sp, vy: (Math.random() - 0.5) * sp, r, m: r * r });
        }
        s.flash = [];
      }
      const bs = s.b;
      for (const b of bs) {
        b.x += b.vx; b.y += b.vy;
        if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx); }
        if (b.x > LW - b.r) { b.x = LW - b.r; b.vx = -Math.abs(b.vx); }
        if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy); }
        if (b.y > LH - b.r) { b.y = LH - b.r; b.vy = -Math.abs(b.vy); }
      }
      for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
        const a = bs[i], b = bs[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), mn = a.r + b.r;
        if (d > 0 && d < mn) {
          const nx = dx / d, ny = dy / d, ov = (mn - d) / 2;
          a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
          const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
          if (rel > 0) { // elastic collision along the line between the centres
            const imp = 2 * rel / (a.m + b.m);
            a.vx -= imp * b.m * nx; a.vy -= imp * b.m * ny; b.vx += imp * a.m * nx; b.vy += imp * a.m * ny;
            s.flash.push({ x: a.x + nx * a.r, y: a.y + ny * a.r, t: 10 });
          }
        }
      }
      for (const f of s.flash) f.t--;
      s.flash = s.flash.filter((f) => f.t > 0);
    },
    still(s) { for (let i = 0; i < 120; i++) this.step(s); },
    draw(s, ctx, c) {
      ctx.strokeStyle = c.text;
      for (const f of s.flash) { ctx.globalAlpha = (f.t / 10) * 0.6; ctx.beginPath(); ctx.arc(f.x, f.y, 14 - f.t, 0, Math.PI * 2); ctx.stroke(); }
      ctx.globalAlpha = 1;
      for (const b of s.b) { const sp = Math.min(1, Math.hypot(b.vx, b.vy) / 6); ctx.fillStyle = sp > 0.55 ? c.hot : sp > 0.25 ? c.accent : c.blue; dot(ctx, b.x, b.y, b.r); }
      ctx.fillStyle = c.muted; font(ctx, c, 10); label(ctx, t('colour = speed'), 8, 14);
    },
  };

  // Graph navigation: BFS spreads layer by layer, then the shortest path is drawn.
  SIMS.grid = {
    C: 22, R: 15,
    step(s) {
      const { C, R } = this;
      if (!s.walls || s.t > 260) {
        s.walls = new Set();
        for (let i = 0; i < 80; i++) s.walls.add(`${2 + Math.floor(Math.random() * (C - 4))},${Math.floor(Math.random() * R)}`);
        s.start = [1, Math.floor(R / 2)]; s.goal = [C - 2, Math.floor(Math.random() * R)];
        s.walls.delete(s.goal.join(','));
        s.dist = new Map([[s.start.join(','), 0]]); s.prev = new Map(); s.front = [s.start]; s.layer = 0; s.path = null; s.t = 0;
      }
      s.t++;
      if (!s.path && s.t % 3 === 0 && s.front.length) {
        const next = [];
        for (const [x, y] of s.front) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx, ny = y + dy, key = `${nx},${ny}`;
          if (nx < 0 || ny < 0 || nx >= C || ny >= R || s.walls.has(key) || s.dist.has(key)) continue;
          s.dist.set(key, s.layer + 1); s.prev.set(key, `${x},${y}`); next.push([nx, ny]);
        }
        s.front = next; s.layer++;
        const g = s.goal.join(',');
        if (s.dist.has(g)) { s.path = []; for (let k = g; k; k = s.prev.get(k)) s.path.push(k); s.path.reverse(); s.pathAt = s.t; }
        else if (!next.length) s.t = 1000; // no way through: start a new map
      }
    },
    still(s) { for (let i = 0; i < 200; i++) { this.step(s); if (s.path && s.t - s.pathAt > 80) break; } },
    draw(s, ctx, c) {
      const { C, R } = this;
      const cs = Math.min((LW - 16) / C, (LH - 16) / R), ox = (LW - cs * C) / 2, oy = (LH - cs * R) / 2;
      for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) {
        const key = `${x},${y}`, X = ox + x * cs, Y = oy + y * cs;
        if (s.walls.has(key)) { ctx.fillStyle = c.muted; ctx.fillRect(X + 1, Y + 1, cs - 2, cs - 2); continue; }
        if (s.dist.has(key)) { ctx.globalAlpha = 0.18 + 0.5 * (1 - s.dist.get(key) / Math.max(1, s.layer)); ctx.fillStyle = c.blue; ctx.fillRect(X + 1, Y + 1, cs - 2, cs - 2); ctx.globalAlpha = 1; }
        ctx.strokeStyle = c.faint; ctx.strokeRect(X + 0.5, Y + 0.5, cs - 1, cs - 1);
      }
      if (s.path) {
        const shown = s.path.slice(0, Math.floor((s.t - s.pathAt) / 2));
        ctx.strokeStyle = c.accent; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.beginPath();
        shown.forEach((k, i) => { const [x, y] = k.split(',').map(Number); const X = ox + (x + 0.5) * cs, Y = oy + (y + 0.5) * cs; if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); });
        ctx.stroke(); ctx.lineWidth = 1;
      }
      ctx.fillStyle = c.accent; dot(ctx, ox + (s.start[0] + 0.5) * cs, oy + (s.start[1] + 0.5) * cs, cs * 0.38);
      ctx.fillStyle = c.hot; dot(ctx, ox + (s.goal[0] + 0.5) * cs, oy + (s.goal[1] + 0.5) * cs, cs * 0.38);
    },
  };

  // ---------- The section ----------
  function create(topics) {
    const unitName = (id) => { const topic = (topics || []).find((x) => x.id === id); return topic ? pick(topic, 'title') : id; };
    const canvases = [];
    const tiles = TILES.map((tile) => {
      const canvas = el('canvas', { class: 'ctile-canvas', 'aria-hidden': 'true' });
      canvases.push({ id: tile.id, canvas, state: {}, visible: true });
      return el('div', { class: 'ctile' },
        bar(tile.file),
        canvas,
        el('div', { class: 'ctile-body' },
          el('p', { class: 'ctile-unit', text: tile.label ? t(tile.label) : [...tile.units.map(unitName), ...(tile.extra || []).map((x) => t(x))].join(' · ') }),
          el('h3', { class: 'ctile-title', text: t(tile.title) })));
    });
    tiles.push(el('div', { class: 'ctile' },
      bar('ls ~/course'),
      el('div', { class: 'ctile-ls', dir: 'ltr' }, ...MORE.map((name) => el('span', { text: name }))),
      el('div', { class: 'ctile-body' },
        el('p', { class: 'ctile-unit', text: t('And more') }),
        el('h3', { class: 'ctile-title', text: t('Plus the foundations that everything else is built on') }))));

    const grid = el('div', { class: 'ctiles' }, ...tiles);
    const section = el('section', { class: 'course-tiles', 'aria-labelledby': 'course-tiles-title' },
      el('div', { class: 'course-tiles-head' },
        el('div', {},
          el('p', { class: 'prompt', dir: 'ltr', text: '$ python ./course_topics.py' }),
          el('h2', { id: 'course-tiles-title', text: t('Some of the topics covered in this course') })),
        el('p', { class: 'course-tiles-note', text: t('Every example here is running live.') })),
      grid);

    // ---------- Running them ----------
    const reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    let colours = null;
    let raf = 0;

    function paint(item) {
      const { canvas } = item;
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      if (!w) return;
      const h = Math.round(w * LH / LW);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
      const ctx = canvas.getContext('2d');
      const k = (w / LW) * dpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.direction = 'ltr'; ctx.textAlign = 'left'; ctx.lineWidth = 1; ctx.globalAlpha = 1; ctx.setLineDash([]);
      SIMS[item.id].font = colours.font;
      SIMS[item.id].draw(item.state, ctx, colours);
    }

    function stillFrames() {
      colours = readColours(section);
      for (const item of canvases) {
        if (!item.stilled) { item.state = {}; SIMS[item.id].step(item.state); SIMS[item.id].still(item.state); item.stilled = true; }
        paint(item);
      }
    }

    function frame() {
      raf = 0;
      if (!section.isConnected) { stop(); return; }
      if (!colours) colours = readColours(section);
      for (const item of canvases) {
        if (!item.visible) continue;
        SIMS[item.id].step(item.state);
        paint(item);
      }
      raf = requestAnimationFrame(frame);
    }

    function start() { if (!raf && !reduced.matches && !document.hidden) raf = requestAnimationFrame(frame); }
    function pause() { if (raf) cancelAnimationFrame(raf); raf = 0; }

    const io = window.IntersectionObserver ? new IntersectionObserver((entries) => {
      for (const e of entries) { const item = canvases.find((x) => x.canvas === e.target); if (item) item.visible = e.isIntersecting; }
    }) : null;
    if (io) canvases.forEach((item) => io.observe(item.canvas));

    const onTheme = () => { colours = readColours(section); if (reduced.matches) stillFrames(); };
    const themeWatch = new MutationObserver(onTheme);
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const onVisibility = () => (document.hidden ? pause() : start());
    document.addEventListener('visibilitychange', onVisibility);
    const onMotion = () => { if (reduced.matches) { pause(); stillFrames(); } else { canvases.forEach((x) => { x.stilled = false; }); start(); } };
    if (reduced.addEventListener) reduced.addEventListener('change', onMotion);
    const ro = window.ResizeObserver ? new ResizeObserver(() => { if (reduced.matches && section.isConnected) stillFrames(); }) : null;
    if (ro) ro.observe(grid);

    function stop() {
      pause();
      if (io) io.disconnect();
      if (ro) ro.disconnect();
      themeWatch.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      if (reduced.removeEventListener) reduced.removeEventListener('change', onMotion);
    }

    // Start once the section is on the page.
    requestAnimationFrame(() => { if (!section.isConnected) return; if (reduced.matches) stillFrames(); else start(); });
    return section;
  }

  window.HomeTiles = { create };
})();
