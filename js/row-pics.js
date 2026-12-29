/*
 * Small pictures for the text items of each unit, shown between the item's tag and its title.
 *
 * Every picture is drawn in a 58 x 40 space (the row picture is a bit wider than it is tall)
 * and is kept simple on purpose: one or two big, bold shapes, so the idea still reads at
 * row size. Pictures are keyed by the item's file name (the same for English and Hebrew).
 * A text item with no picture here simply shows no picture.
 */
(() => {
  'use strict';

  const W = 58;
  const H = 40;
  const bg = (c) => `<rect width="${W}" height="${H}" fill="${c}"/>`;
  const txt = (x, y, s, size, fill, extra = '') =>
    `<text x="${x}" y="${y}" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-weight="700" font-size="${size}" fill="${fill}" text-anchor="middle" ${extra}>${s}</text>`;
  const serif = (x, y, s, size, fill) =>
    `<text x="${x}" y="${y}" font-family="Georgia,'Times New Roman',serif" font-style="italic" font-weight="700" font-size="${size}" fill="${fill}" text-anchor="middle">${s}</text>`;
  // An app window: frame, title bar and its three dots.
  const win = (x, y, w, h, bar, body = '#fff') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5" fill="${body}" stroke="${bar}" stroke-width="1"/>` +
    `<path d="M${x} ${y + 2.5} a2.5 2.5 0 0 1 2.5 -2.5 h${w - 5} a2.5 2.5 0 0 1 2.5 2.5 v3.5 h-${w} Z" fill="${bar}"/>` +
    `<circle cx="${x + 3.5}" cy="${y + 3}" r=".9" fill="#fff"/><circle cx="${x + 6.5}" cy="${y + 3}" r=".9" fill="#fff"/>`;
  const doc = (x, y, w, h, fill, line) =>
    `<path d="M${x} ${y} h${w - 6} l6 6 v${h - 6} h-${w} Z" fill="${fill}"/><path d="M${x + w - 6} ${y} v6 h6" fill="${line}" opacity=".35"/>` +
    [0, 1, 2, 3].filter((i) => 10 + i * 5 < h - 3).map((i) => `<rect x="${x + 4}" y="${y + 10 + i * 5}" width="${(w - 8) * (i % 2 ? 0.7 : 1)}" height="2" rx="1" fill="${line}"/>`).join('');
  const arrow = (x1, y, x2, c, sw = 2) =>
    `<path d="M${x1} ${y} H${x2 - 3}" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"/><path d="M${x2 - 4} ${y - 3.5} L${x2} ${y} L${x2 - 4} ${y + 3.5} Z" fill="${c}"/>`;
  const check = (x, y, c, s = 1) => `<path d="M${x - 3 * s} ${y} l${2.2 * s} ${2.4 * s} l${4 * s} -${5 * s}" fill="none" stroke="${c}" stroke-width="${1.8 * s}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const cross = (x, y, c, s = 1) => `<path d="M${x - 2.5 * s} ${y - 2.5 * s} l${5 * s} ${5 * s} M${x + 2.5 * s} ${y - 2.5 * s} l-${5 * s} ${5 * s}" stroke="${c}" stroke-width="${1.8 * s}" stroke-linecap="round"/>`;
  const cyl = (x, y, w, h, fill, top) =>
    `<path d="M${x} ${y} v${h} a${w / 2} ${w / 6} 0 0 0 ${w} 0 v-${h}" fill="${fill}"/><ellipse cx="${x + w / 2}" cy="${y}" rx="${w / 2}" ry="${w / 6}" fill="${top}"/>` +
    `<path d="M${x} ${y + h / 2} a${w / 2} ${w / 6} 0 0 0 ${w} 0" fill="none" stroke="${top}" stroke-width="1.2"/>`;
  const node = (x, y, r, fill, stroke = 'none') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>`;
  const edges = (pairs, c, w = 1.4) => pairs.map(([a, b, cc, ww]) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${cc || c}" stroke-width="${ww || w}" stroke-linecap="round"/>`).join('');
  const bars = (x, base, w, gap, hs, fill) => hs.map((h, i) => `<rect x="${x + i * (w + gap)}" y="${base - h}" width="${w}" height="${h}" rx=".8" fill="${Array.isArray(fill) ? fill[i % fill.length] : fill}"/>`).join('');
  const gift = (ribbon, box, lid) =>
    `<rect x="17" y="17" width="24" height="18" rx="1.5" fill="${box}"/><rect x="15" y="11" width="28" height="7" rx="1.5" fill="${lid}"/>` +
    `<rect x="27" y="11" width="4" height="24" fill="${ribbon}"/><path d="M29 11 C22 2 16 8 29 11 C42 8 36 2 29 11 Z" fill="none" stroke="${ribbon}" stroke-width="2"/>`;
  // Deterministic "random" points, so a picture looks the same every time.
  const rand = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  const P = {
    // ---------- Installation / Starting a project ----------
    'install.md': () => bg('#1f3b73') +
      `<path d="M24 5 h10 v13 h6 l-11 11 l-11 -11 h6 Z" fill="#fff"/><path d="M12 27 v6 h34 v-6" fill="none" stroke="#7fc8ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
    'starting-a-project.md': () => bg('#0f6b66') +
      `<path d="M10 11 h13 l4 4 h21 v19 h-38 Z" fill="#ffc94a"/><path d="M10 17 h38 v17 h-38 Z" fill="#ffd96e"/>` +
      `<path d="M29 20 v11 M23.5 25.5 h11" stroke="#0f6b66" stroke-width="3" stroke-linecap="round"/>`,

    // ---------- Using AI ----------
    'AIRules.md': () => bg('#e7ecff') +
      `<rect x="16" y="5" width="26" height="32" rx="2.5" fill="#fff" stroke="#8e9bd6"/><rect x="23" y="3" width="12" height="5" rx="1.5" fill="#5a67b8"/>` +
      check(22, 15, '#22a05a') + `<rect x="27" y="13" width="11" height="2.2" rx="1" fill="#a7b0dc"/>` +
      check(22, 23, '#22a05a') + `<rect x="27" y="21" width="9" height="2.2" rx="1" fill="#a7b0dc"/>` +
      cross(22, 30, '#e5484d', 0.9) + `<rect x="27" y="29" width="11" height="2.2" rx="1" fill="#a7b0dc"/>`,
    'github_copilot.md': () => bg('#1b1f2a') +
      `<rect x="6" y="8" width="9" height="2.4" rx="1" fill="#c678dd"/><rect x="17" y="8" width="16" height="2.4" rx="1" fill="#e5e9f0"/>` +
      `<rect x="10" y="15" width="22" height="2.4" rx="1" fill="#e5e9f0"/>` +
      `<rect x="10" y="22" width="26" height="2.4" rx="1" fill="#7b8297" opacity=".7"/><rect x="10" y="28" width="18" height="2.4" rx="1" fill="#7b8297" opacity=".7"/>` +
      `<rect x="38" y="20" width="15" height="11" rx="2" fill="#2d3445" stroke="#8a93ab"/>` + txt(45.5, 28, 'Tab', 6.2, '#fff'),
    'good_prompts.md': () => bg('#f3ecff') +
      `<path d="M5 6 h32 a3 3 0 0 1 3 3 v12 a3 3 0 0 1 -3 3 h-22 l-6 5 v-5 h-4 a3 3 0 0 1 -3 -3 v-12 a3 3 0 0 1 3 -3 Z" fill="#fff" stroke="#b59cf0"/>` +
      `<rect x="8" y="10" width="9" height="2.6" rx="1.2" fill="#3d7bff"/><rect x="19" y="10" width="15" height="2.6" rx="1.2" fill="#22a05a"/>` +
      `<rect x="8" y="16" width="13" height="2.6" rx="1.2" fill="#ff8a3d"/><rect x="23" y="16" width="8" height="2.6" rx="1.2" fill="#c04fd8"/>` +
      win(38, 20, 16, 15, '#7d5bd6') + `<rect x="41" y="28" width="10" height="4" rx="1" fill="#c9b8f5"/>`,
    'prompts_after_starter.md': () => bg('#e6f6ef') +
      win(5, 7, 26, 26, '#2f9e6e') + `<rect x="9" y="17" width="10" height="4" rx="1" fill="#b7e4cf"/><rect x="9" y="24" width="15" height="4" rx="1" fill="#b7e4cf"/>` +
      `<circle cx="42" cy="20" r="10" fill="#2f9e6e"/><path d="M42 14 v12 M36 20 h12" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,

    // ---------- Python basics ----------
    'python-basics.md': () => bg('#16263d') + txt(22, 26, '&gt;&gt;&gt;', 13, '#ffd43b') + `<rect x="39" y="15" width="6" height="12" fill="#4b8bbe"/>`,
    'global-variables.md': () => bg('#dff1ff') +
      `<circle cx="22" cy="20" r="14" fill="#3b82c4"/><g fill="none" stroke="#bfe0ff" stroke-width="1.3"><ellipse cx="22" cy="20" rx="6" ry="14"/><path d="M8 20 h28 M10 13 h24 M10 27 h24"/></g>` +
      `<rect x="36" y="9" width="17" height="12" rx="2.5" fill="#ffb02e"/>` + txt(44.5, 18.3, 'x', 9, '#1f2937'),
    'files.md': () => bg('#fff3e0') + doc(10, 5, 24, 30, '#fff', '#d5b48a') +
      `<path d="M34 33 l3 -9 l12 -14 l5 4 l-12 14 Z" fill="#ff8a3d"/><path d="M34 33 l3 -9 l5 4 Z" fill="#ffd2a6"/><path d="M49 10 l5 4 l1.6 -2 l-5 -4 Z" fill="#e5484d"/>`,
    'python_extras.md': () => bg('#e3f0ff') + gift('#ffd43b', '#3776ab', '#4b8bbe'),

    // ---------- PySide6 ----------
    'pyside6_basics.md': () => bg('#e5f4ec') + win(9, 5, 40, 30, '#2f8a5b') +
      `<rect x="14" y="14" width="20" height="3" rx="1.2" fill="#9bc9b0"/><rect x="14" y="22" width="16" height="8" rx="2" fill="#2f8a5b"/>` + txt(22, 28, 'OK', 5.5, '#fff'),
    'pyside6_widgets.md': () => bg('#eef2ff') +
      `<rect x="6" y="6" width="9" height="9" rx="2" fill="#4f6bed"/>` + check(10.5, 10.6, '#fff', 0.8) +
      `<circle cx="10.5" cy="26" r="4.5" fill="#fff" stroke="#4f6bed" stroke-width="1.5"/><circle cx="10.5" cy="26" r="2.2" fill="#4f6bed"/>` +
      `<rect x="21" y="9" width="30" height="3" rx="1.5" fill="#c3cbf7"/><rect x="21" y="9" width="17" height="3" rx="1.5" fill="#4f6bed"/><circle cx="38" cy="10.5" r="4" fill="#fff" stroke="#4f6bed" stroke-width="1.5"/>` +
      `<rect x="21" y="21" width="30" height="10" rx="2.5" fill="#ff8a3d"/>`,
    'pyside6_oop.md': () => bg('#1e3a5f') +
      `<rect x="4" y="9" width="20" height="22" rx="2" fill="#2b5a8f" stroke="#9cc7ff" stroke-dasharray="2 1.5"/>` + txt(14, 23.5, '{ }', 8, '#9cc7ff') +
      arrow(25, 20, 32, '#fff', 1.8) + win(33, 8, 21, 24, '#ffb02e') + `<rect x="37" y="18" width="13" height="4" rx="1" fill="#ffd98a"/><rect x="37" y="25" width="9" height="4" rx="1" fill="#ffb02e"/>`,
    'pyside6_oop_windows.md': () => bg('#f0e9ff') + win(5, 5, 28, 21, '#8a6fe0') +
      `<rect x="9" y="14" width="14" height="4" rx="1" fill="#d6cbfa"/>` + win(24, 14, 29, 21, '#ff7a59') + `<rect x="28" y="23" width="13" height="4" rx="1" fill="#ffd0c2"/>`,
    'pyside6_timers.md': () => bg('#fff0f0') +
      `<rect x="26" y="3" width="6" height="4" rx="1" fill="#e5484d"/><circle cx="29" cy="22" r="14" fill="#fff" stroke="#e5484d" stroke-width="3"/>` +
      `<path d="M29 22 V13" stroke="#1f2937" stroke-width="2.2" stroke-linecap="round"/><path d="M29 22 L35 26" stroke="#e5484d" stroke-width="2.2" stroke-linecap="round"/><circle cx="29" cy="22" r="1.8" fill="#1f2937"/>`,
    'pyside6_layouts.md': () => bg('#e8f7fb') + win(7, 4, 44, 32, '#1d8fb0') +
      `<rect x="10" y="11" width="38" height="6" rx="1" fill="#7cd0e6"/><rect x="10" y="19" width="12" height="14" rx="1" fill="#ffb02e"/>` +
      `<rect x="24" y="19" width="24" height="6" rx="1" fill="#b6e6f2"/><rect x="24" y="27" width="11" height="6" rx="1" fill="#b6e6f2"/><rect x="37" y="27" width="11" height="6" rx="1" fill="#1d8fb0"/>`,
    'pyside6_colors.md': () => bg('#fbf7ef') +
      ['#e5484d', '#ff9a3c', '#ffd23f', '#3ccf7a', '#3d7bff', '#9b5de5'].map((c, i) => `<rect x="${6 + i * 8}" y="${i % 2 ? 9 : 13}" width="7" height="18" rx="2" fill="${c}"/>`).join(''),
    'pyside6_qss.md': () => bg('#fff4fb') +
      `<rect x="5" y="22" width="26" height="11" rx="5.5" fill="#d6338a"/><rect x="5" y="22" width="26" height="11" rx="5.5" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="2 1.5" opacity=".6"/>` +
      `<path d="M33 22 L47 6 L52 10 L38 26 Z" fill="#b58550"/><path d="M33 22 L38 26 L34 31 C31 33 28 31 29 28 Z" fill="#d6338a"/><path d="M41 15 l5 4" stroke="#8a6036" stroke-width="1.4"/>`,
    'pyside6_extras.md': () => bg('#e6f6ee') + gift('#ffb02e', '#2f8a5b', '#3ba16d'),

    // ---------- OOP ----------
    'OOP_basics.md': () => bg('#123b6b') +
      `<path d="M4 4 h20 v32 h-20 Z" fill="#1d5a9e"/><path d="M4 12 h20 M4 20 h20 M4 28 h20 M12 4 v32 M20 4 v32" stroke="#4d86c6" stroke-width=".5"/>` +
      `<circle cx="14" cy="20" r="6.5" fill="none" stroke="#fff" stroke-width="1.4" stroke-dasharray="2 1.6"/>` +
      arrow(26, 20, 33, '#fff', 1.6) + node(41, 12, 5.5, '#ffb02e') + node(48, 28, 5.5, '#3ccf7a') + node(37, 30, 4, '#ff6b8a'),
    'OOP_inheritance.md': () => bg('#f2eefe') +
      edges([[[29, 13], [13, 27]], [[29, 13], [29, 27]], [[29, 13], [45, 27]]], '#8a7ad6', 1.6) +
      `<rect x="19" y="4" width="20" height="10" rx="2" fill="#6c4fd6"/>` +
      ['#8f78e8', '#a996f0', '#8f78e8'].map((c, i) => `<rect x="${6 + i * 16}" y="26" width="14" height="9" rx="2" fill="${c}"/>`).join(''),

    // ---------- Git ----------
    'why-git.md': () => bg('#fbeee8') +
      `<path d="M5 26 H53" stroke="#f05033" stroke-width="2.4"/><path d="M19 26 C24 26 24 13 31 13 H42" fill="none" stroke="#e8a33d" stroke-width="2.4"/>` +
      [8, 19, 34, 49].map((x) => node(x, 26, 3.6, '#fff', '#f05033')).join('') + [31, 42].map((x) => node(x, 13, 3.6, '#fff', '#e8a33d')).join(''),
    'using-git.md': () => bg('#1d1f24') + `<rect x="0" y="0" width="58" height="6" fill="#33363d"/>` +
      `<circle cx="4" cy="3" r="1.1" fill="#ff5f56"/><circle cx="8" cy="3" r="1.1" fill="#ffbd2e"/><circle cx="12" cy="3" r="1.1" fill="#27c93f"/>` +
      `<text x="5" y="23" font-family="ui-monospace,Menlo,Consolas,monospace" font-weight="700" font-size="10" fill="#f05033">$ git</text><rect x="40" y="15" width="5" height="9" fill="#e5e9f0"/>`,
    'when-to-commit.md': () => bg('#eef6ff') +
      `<path d="M4 30 H54" stroke="#9bb5d6" stroke-width="2"/>` + [9, 21, 33].map((x) => node(x, 30, 3.2, '#2f6fd6')).join('') +
      `<circle cx="45" cy="30" r="3.6" fill="#fff" stroke="#2f6fd6" stroke-width="1.5" stroke-dasharray="1.6 1.2"/>` +
      `<circle cx="45" cy="13" r="8" fill="#ffb02e"/>` + txt(45, 17.5, '?', 12, '#fff'),
    'gitignore-rules.md': () => bg('#f4f4f6') + doc(8, 5, 22, 30, '#fff', '#c2c6d0') +
      `<circle cx="40" cy="22" r="11" fill="#fff" stroke="#e5484d" stroke-width="3.2"/><path d="M32.5 14.5 L47.5 29.5" stroke="#e5484d" stroke-width="3.2"/>`,
    'git-cloning.md': () => bg('#e7f3ff') +
      `<path d="M14 18 a6 6 0 0 1 2 -11.6 a8 8 0 0 1 15 -1 a6 6 0 0 1 4 12.6 Z" fill="#fff" stroke="#7fa9d9"/>` +
      `<path d="M24 16 v9" stroke="#2f6fd6" stroke-width="2.4" stroke-linecap="round"/><path d="M19.5 23 L24 28.5 L28.5 23 Z" fill="#2f6fd6"/>` +
      `<rect x="13" y="29" width="22" height="7" rx="1.5" fill="#2f6fd6"/><rect x="40" y="13" width="13" height="17" rx="2" fill="#f05033"/><rect x="43" y="17" width="7" height="2" rx="1" fill="#fff"/><rect x="43" y="22" width="5" height="2" rx="1" fill="#fff"/>`,
    'good-public-repo.md': () => bg('#fff8e1') + doc(8, 5, 24, 30, '#fff', '#d9c58c') +
      `<path d="M43 7 l3.3 6.7 l7.4 1.1 l-5.4 5.2 l1.3 7.4 l-6.6 -3.5 l-6.6 3.5 l1.3 -7.4 l-5.4 -5.2 l7.4 -1.1 Z" fill="#ffc21a" stroke="#d99a00" stroke-width=".8"/>`,

    // ---------- Plotting graphs ----------
    'matplotlib.md': () => bg('#fff') + `<path d="M8 5 V33 H53" fill="none" stroke="#1f2937" stroke-width="1.6"/>` +
      `<path d="M9 28 C17 26 20 10 28 14 S40 30 52 9" fill="none" stroke="#1f77b4" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="M9 31 C20 30 30 22 52 21" fill="none" stroke="#ff7f0e" stroke-width="2.2" stroke-linecap="round"/>`,
    'graph_types.md': () => bg('#f6f7fb') + `<path d="M5 33 H29" stroke="#1f2937" stroke-width="1.2"/>` + bars(7, 33, 4.5, 1.5, [12, 20, 9, 25], '#1f77b4') +
      `<circle cx="43" cy="20" r="11" fill="#2ca02c"/><path d="M43 20 V9 A11 11 0 0 1 53.5 23.3 Z" fill="#ff7f0e"/><path d="M43 20 L53.5 23.3 A11 11 0 0 1 39 30.3 Z" fill="#d62728"/>`,

    // ---------- NumPy ----------
    'numpy_basics.md': () => bg('#e9f2fb') + [1, 2, 3, 4].map((n, i) => `<rect x="${5 + i * 12.5}" y="12" width="11" height="15" rx="1.5" fill="${i === 1 ? '#4dabcf' : '#fff'}" stroke="#4d77cf" stroke-width="1.2"/>` + txt(10.5 + i * 12.5, 23.5, n, 9, i === 1 ? '#fff' : '#013243')).join(''),
    'numpy_2d_arrays.md': () => bg('#e9f2fb') + [0, 1, 2].map((r) => [0, 1, 2, 3].map((c) =>
      `<rect x="${8 + c * 10.6}" y="${4 + r * 10.8}" width="9.6" height="9.8" rx="1.2" fill="${r === 1 ? '#4d77cf' : '#fff'}" stroke="#4d77cf"/>` + txt(12.8 + c * 10.6, 11.4 + r * 10.8, r * 4 + c, 6.5, r === 1 ? '#fff' : '#013243')).join('')).join(''),
    'numpy_random_numbers.md': () => bg('#f0f4ff') +
      `<rect x="7" y="10" width="20" height="20" rx="4" fill="#fff" stroke="#4d77cf" stroke-width="1.5" transform="rotate(-12 17 20)"/>` +
      [[12, 15], [22, 25], [17, 20]].map(([x, y]) => node(x, y, 1.9, '#4d77cf')).join('').replace(/^/, '<g transform="rotate(-12 17 20)">') + '</g>' +
      `<rect x="31" y="9" width="20" height="20" rx="4" fill="#e5484d" transform="rotate(10 41 19)"/><g transform="rotate(10 41 19)">` +
      [[36, 14], [46, 14], [36, 24], [46, 24]].map(([x, y]) => node(x, y, 1.9, '#fff')).join('') + '</g>',
    'numpy_matrix_linear_algebra.md': () => bg('#fff') +
      `<path d="M8 4 V34 M8 34 H52" stroke="#c9d3e6" stroke-width="1"/>` + [16, 24, 32, 40, 48].map((x) => `<path d="M${x} 4 V34" stroke="#eef1f7"/>`).join('') +
      `<path d="M8 34 L44 12" stroke="#4d77cf" stroke-width="2.4"/><path d="M45.5 11 L38.6 11.6 L42 17.2 Z" fill="#4d77cf"/>` +
      `<path d="M8 34 L22 8" stroke="#e5484d" stroke-width="2.4"/><path d="M23 6 L17.6 10.4 L23.4 13.2 Z" fill="#e5484d"/>`,
    'numpy_polynomials.md': () => bg('#fff') +
      [[6, 30], [11, 22], [16, 20], [21, 23], [26, 18], [31, 21], [36, 16], [41, 13], [46, 15], [51, 7]].map(([x, y]) => node(x, y, 1.8, '#4d77cf')).join('') +
      `<path d="M4 31 C14 18 26 22 34 18 S48 12 54 5" fill="none" stroke="#e5484d" stroke-width="2.2" stroke-linecap="round"/>`,

    // ---------- Monte Carlo ----------
    'monte_carlo_intro.md': () => {
      const r = rand(7);
      let dots = '';
      for (let i = 0; i < 34; i++) {
        const x = r() * 32, y = r() * 32;
        dots += node(13 + x, 4 + y, 1.7, x * x + (32 - y) * (32 - y) < 32 * 32 ? '#3d7bff' : '#e5484d');
      }
      return bg('#f4f6fb') + `<rect x="13" y="4" width="32" height="32" fill="#fff" stroke="#9aa6c4"/><path d="M13 4 A32 32 0 0 1 45 36" fill="none" stroke="#1f2937" stroke-width="1.6"/>` + dots;
    },
    'monte_carlo_python.md': () => bg('#16263d') + bars(6, 35, 3.6, 1.2, [2, 4, 8, 14, 21, 26, 28, 24, 18, 11, 6, 3], '#ffb02e'),
    'monte_carlo_schedule_risk.md': () => bg('#f7f8fc') +
      [[4, 6, 16, '#3d7bff'], [14, 14, 18, '#3ccf7a'], [24, 22, 14, '#ffb02e']].map(([x, y, w, c]) => `<rect x="${x}" y="${y}" width="${w}" height="6" rx="1.5" fill="${c}"/>`).join('') +
      `<rect x="30" y="30" width="14" height="6" rx="1.5" fill="#9b5de5" opacity=".55"/>` +
      `<path d="M42 3 V37" stroke="#e5484d" stroke-width="1.8" stroke-dasharray="3 2"/><path d="M42 3 h9 l-2.5 3 l2.5 3 h-9 Z" fill="#e5484d"/>`,

    // ---------- Statistics ----------
    'statistics_centers.md': () => bg('#eef9f3') + `<path d="M4 34 H54" stroke="#7aa892" stroke-width="1"/>` +
      `<path d="M4 34 C16 34 20 6 29 6 S42 34 54 34 Z" fill="#3ccf7a" opacity=".45"/><path d="M4 34 C16 34 20 6 29 6 S42 34 54 34" fill="none" stroke="#1e8f57" stroke-width="2"/>` +
      `<path d="M29 4 V36" stroke="#e5484d" stroke-width="2"/>`,
    'statistics_dispersion.md': () => bg('#eef4ff') +
      `<path d="M3 32 C12 32 20 13 29 13 S46 32 55 32" fill="#9db7ff" opacity=".5" stroke="#3d68d6" stroke-width="1.8"/>` +
      `<path d="M14 32 C22 32 24 5 29 5 S36 32 44 32" fill="none" stroke="#e5484d" stroke-width="1.8"/>` +
      `<path d="M8 37 H50" stroke="#1f2937" stroke-width="1.4"/><path d="M7 37 l4 -2.6 v5.2 Z M51 37 l-4 -2.6 v5.2 Z" fill="#1f2937"/>`,
    'statistics_bayes.md': () => bg('#fff6ea') +
      `<circle cx="22" cy="20" r="13" fill="#3d7bff" opacity=".55"/><circle cx="36" cy="20" r="13" fill="#ff8a3d" opacity=".55"/>` +
      `<path d="M29 9.1 A13 13 0 0 1 29 30.9 A13 13 0 0 1 29 9.1 Z" fill="#9b2fae"/>`,

    // ---------- SymPy ----------
    'sympy_intro.md': () => bg('#eaf7e6') + serif(29, 28, 'x²+y', 18, '#2f6b2f'),
    'sympy_basics.md': () => bg('#eaf7e6') + serif(16, 30, '∫', 26, '#2f6b2f') + serif(37, 26, 'x dx', 12, '#2f6b2f'),

    // ---------- Recursion ----------
    'recursion_intro.md': () => bg('#fff1e6') + [0, 1, 2, 3, 4].map((i) => {
      const s = 0.68 ** i;
      return `<rect x="${7 + 44 * (1 - s) * 0.85}" y="${4 + 32 * (1 - s) * 0.85}" width="${44 * s}" height="${32 * s}" rx="${2.5 * s}" fill="${['#ff8a3d', '#ffa665', '#ffc08e', '#ffd8b8', '#fff'][i]}" stroke="#d9641c" stroke-width="1"/>`;
    }).join(''),
    'recursion_be_careful.md': () => bg('#fff4e5') +
      [0, 1, 2, 3, 4, 5].map((i) => `<rect x="${6 + (i % 2) * 2}" y="${31 - i * 5}" width="20" height="4" rx="1" fill="${i > 3 ? '#e5484d' : '#ffb02e'}"/>`).join('') +
      `<path d="M42 7 L54 31 H30 Z" fill="#ffc21a" stroke="#b07800" stroke-width="1.2" stroke-linejoin="round"/>` + txt(42, 28.5, '!', 13, '#1f2937'),
    'recursion_memoization.md': () => bg('#eef4ff') +
      `<rect x="6" y="5" width="28" height="30" rx="2.5" fill="#fff" stroke="#6f8fd6"/>` +
      ['f(2)', 'f(3)', 'f(4)'].map((s, i) => `<text x="9" y="${14 + i * 8}" font-family="ui-monospace,Menlo,Consolas,monospace" font-weight="700" font-size="5.6" fill="#2f4f9e">${s}=${[1, 2, 3][i]}</text>`).join('') +
      `<path d="M45 4 L37 22 H44 L40 36 L53 15 H46 L50 4 Z" fill="#ffc21a" stroke="#c98a00" stroke-width=".8" stroke-linejoin="round"/>`,

    // ---------- Pandas ----------
    'pandas_basics.md': () => bg('#f1ecfb') + `<rect x="5" y="5" width="48" height="30" rx="2" fill="#fff" stroke="#8c6cd0"/>` +
      `<path d="M5 7 a2 2 0 0 1 2 -2 h44 a2 2 0 0 1 2 2 v5 h-48 Z" fill="#150458"/>` +
      [17, 23, 29].map((y) => `<path d="M5 ${y} H53" stroke="#e4dcf6"/>`).join('') + `<path d="M19 5 V35 M36 5 V35" stroke="#e4dcf6"/>` +
      `<rect x="20" y="18.5" width="15" height="4.5" fill="#e70488" opacity=".8"/>`,

    // ---------- Machine learning ----------
    'ml_model_types.md': () => bg('#f5f7fb') + `<path d="M29 3 V37" stroke="#c7cedd" stroke-width="1"/>` +
      [[6, 10], [10, 16], [14, 8], [9, 23]].map(([x, y]) => node(x, y, 2, '#3d7bff')).join('') +
      [[18, 28], [23, 22], [21, 33], [25, 30]].map(([x, y]) => node(x, y, 2, '#ff8a3d')).join('') +
      `<path d="M4 33 L27 9" stroke="#1f2937" stroke-width="1.2" stroke-dasharray="2 1.5"/>` +
      [[35, 30], [40, 26], [44, 22], [48, 17], [52, 11]].map(([x, y], i) => node(x, y + (i % 2 ? 2 : -2), 1.8, '#22a05a')).join('') +
      `<path d="M32 33 L55 9" stroke="#1f2937" stroke-width="1.6"/>`,
    'ml_sklearn.md': () => bg('#fff4e8') +
      `<g transform="translate(17 20)"><circle r="8.5" fill="#f89939"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<rect x="-2.4" y="-12" width="4.8" height="5" rx="1" fill="#f89939" transform="rotate(${a})"/>`).join('')}<circle r="3.8" fill="#fff4e8"/></g>` +
      txt(42, 24, '.fit()', 8, '#3499cd'),
    'ml_supervised_process.md': () => bg('#eef6ff') +
      `<rect x="3" y="11" width="14" height="18" rx="1.5" fill="#fff" stroke="#6f8fd6"/><path d="M3 17 H17 M3 23 H17 M10 11 V29" stroke="#c9d6f2"/>` +
      arrow(18, 20, 24, '#6f8fd6', 1.6) + `<rect x="25" y="12" width="13" height="16" rx="3" fill="#3d7bff"/>` + txt(31.5, 23, 'fit', 5.6, '#fff') +
      arrow(39, 20, 45, '#6f8fd6', 1.6) + `<circle cx="50.5" cy="20" r="6" fill="#22a05a"/>` + check(50.5, 20.5, '#fff', 0.9),
    'ml_knn.md': () => bg('#f7f8fc') +
      `<circle cx="29" cy="20" r="11" fill="#ffd23f" opacity=".25" stroke="#d9a800" stroke-dasharray="2 1.5"/>` +
      [[23, 14], [33, 26], [24, 25], [10, 8], [8, 30]].map(([x, y]) => node(x, y, 2.4, '#3d7bff')).join('') +
      [[36, 13], [48, 10], [50, 30], [45, 22]].map(([x, y]) => node(x, y, 2.4, '#ff8a3d')).join('') +
      `<path d="M29 15.5 l1.4 2.9 l3.1 .4 l-2.3 2.2 l.6 3.1 l-2.8 -1.5 l-2.8 1.5 l.6 -3.1 l-2.3 -2.2 l3.1 -.4 Z" fill="#1f2937"/>`,
    'ml_confusion_matrix.md': () => bg('#f7f8fc') +
      [[13, 4, '#22a05a', '42'], [30, 4, '#f3b3b5', '3'], [13, 21, '#f3b3b5', '5'], [30, 21, '#22a05a', '38']].map(([x, y, c, n]) =>
        `<rect x="${x}" y="${y}" width="16" height="16" rx="2" fill="${c}"/>` + txt(x + 8, y + 11, n, 7, c === '#22a05a' ? '#fff' : '#8a1f22')).join(''),
    'ml_regression_metrics.md': () => bg('#fff') + `<path d="M5 34 L53 8" stroke="#3d7bff" stroke-width="2"/>` +
      [[10, 24], [18, 33], [26, 18], [34, 28], [42, 9], [49, 15]].map(([x, y]) => {
        const ly = 34 - (x - 5) * 26 / 48;
        return `<path d="M${x} ${y} V${ly}" stroke="#e5484d" stroke-width="1.3" stroke-dasharray="1.6 1"/>` + node(x, y, 2.1, '#1f2937');
      }).join(''),

    // ---------- LLMs ----------
    'llm_gemini.md': () => bg('#eef2ff') +
      `<rect x="4" y="6" width="28" height="11" rx="5" fill="#fff" stroke="#a9b6ea"/><rect x="8" y="10.5" width="18" height="2.2" rx="1" fill="#a9b6ea"/>` +
      `<rect x="14" y="21" width="28" height="13" rx="5" fill="#4b6bfb"/><rect x="18" y="25.5" width="20" height="2.2" rx="1" fill="#fff"/>` +
      `<path d="M49 6 C49.6 11 51 12.4 56 13 C51 13.6 49.6 15 49 20 C48.4 15 47 13.6 42 13 C47 12.4 48.4 11 49 6 Z" fill="#9b5de5"/>`,

    // ---------- SQL ----------
    'sql_basics.md': () => bg('#e7f1fb') + cyl(18, 9, 22, 22, '#336791', '#5b8fc0'),
    'sql_connected_tables.md': () => {
      const table = (x, y, head) => `<rect x="${x}" y="${y}" width="19" height="22" rx="1.5" fill="#fff" stroke="#336791"/><path d="M${x} ${y + 1.5} a1.5 1.5 0 0 1 1.5 -1.5 h16 a1.5 1.5 0 0 1 1.5 1.5 v4.5 h-19 Z" fill="${head}"/>` +
        [11, 16, 21].map((d) => `<path d="M${x} ${y + d} h19" stroke="#d6e2ee"/>`).join('');
      return bg('#e7f1fb') + table(4, 4, '#336791') + table(35, 14, '#e8a33d') +
        `<path d="M23 13.5 C30 13.5 28 25 35 25" fill="none" stroke="#e5484d" stroke-width="1.6"/>` + node(23, 13.5, 1.8, '#e5484d') + node(35, 25, 1.8, '#e5484d');
    },
    'sql_abstraction.md': () => bg('#e7f1fb') + cyl(33, 13, 18, 17, '#336791', '#5b8fc0') +
      `<rect x="3" y="12" width="24" height="16" rx="3" fill="#ffd43b"/>` + txt(15, 22.5, 'get()', 6.2, '#1f2937') + arrow(27, 20, 33, '#1f2937', 1.4),
    'sql_injection.md': () => bg('#fff0f0') + `<rect x="4" y="12" width="50" height="16" rx="3" fill="#fff" stroke="#e5484d" stroke-width="1.6"/>` +
      `<text x="8" y="23" font-family="ui-monospace,Menlo,Consolas,monospace" font-weight="700" font-size="7" fill="#c62828">' OR 1=1</text>`,

    // ---------- Graph navigation ----------
    'graph_nav_intro.md': () => {
      const p = { a: [9, 10], b: [26, 6], c: [20, 26], d: [40, 18], e: [50, 33], f: [49, 6] };
      return bg('#f1f5f9') + edges([[p.a, p.b], [p.a, p.c], [p.b, p.d], [p.c, p.d], [p.d, p.e], [p.d, p.f], [p.c, p.e]], '#94a3b8') +
        Object.values(p).map(([x, y], i) => node(x, y, 3.6, ['#3d7bff', '#ff8a3d', '#22a05a', '#9b5de5', '#e5484d', '#ffb02e'][i])).join('');
    },
    'graph_nav_bfs.md': () => bg('#eef6ff') +
      [17, 11, 5].map((r, i) => `<circle cx="29" cy="20" r="${r}" fill="none" stroke="#3d7bff" stroke-opacity="${0.25 + i * 0.2}" stroke-width="1.4"/>`).join('') +
      [[29, 9], [40, 20], [29, 31], [18, 20]].map(([x, y]) => node(x, y, 2.6, '#7fb0ff')).join('') +
      [[17, 8], [41, 8], [46, 25], [12, 31], [41, 33]].map(([x, y]) => node(x, y, 2.4, '#c9dcff')).join('') + node(29, 20, 3.2, '#1f4fbf'),
    'graph_nav_dfs.md': () => {
      const t0 = [29, 5], l = [17, 16], r = [41, 16], ll = [10, 27], lr = [23, 27], rl = [36, 27], rr = [48, 27], lll = [6, 36];
      return bg('#f4f1ff') + edges([[t0, r], [l, lr], [r, rl], [r, rr]], '#c8bdf0') +
        edges([[t0, l], [l, ll], [ll, lll]], '#6c4fd6', 2.2) +
        [r, lr, rl, rr].map(([x, y]) => node(x, y, 2.8, '#d9d0f7')).join('') + [t0, l, ll, lll].map(([x, y]) => node(x, y, 3, '#6c4fd6')).join('');
    },
    'graph_nav_astar.md': () => {
      let cells = '';
      for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
        const wall = c === 3 && r < 3;
        cells += `<rect x="${5 + c * 8.2}" y="${4 + r * 8.2}" width="7.6" height="7.6" rx="1" fill="${wall ? '#334155' : '#e2e8f0'}"/>`;
      }
      return bg('#f8fafc') + cells +
        `<path d="M8.8 11.9 H17 V32.5 H49.8 V11.9" fill="none" stroke="#22a05a" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>` +
        node(8.8, 11.9, 2.8, '#22a05a') +
        `<path d="M49.8 7 l1.5 3 l3.3 .4 l-2.4 2.3 l.6 3.3 l-3 -1.6 l-3 1.6 l.6 -3.3 l-2.4 -2.3 l3.3 -.4 Z" fill="#ffb02e" stroke="#b07800" stroke-width=".6"/>`;
    },

    // ---------- Distribution ----------
    'pyinstall.md': () => bg('#eef2f7') + `<path d="M4 8 h11 l6 6 v16 h-17 Z" fill="#fff" stroke="#9fb0c7"/>` + txt(12.5, 25, 'py', 7, '#3776ab') + arrow(22, 20, 30, '#475569', 1.8) +
      `<path d="M32 14 L43 9 L54 14 V28 L43 33 L32 28 Z" fill="#c58b4a"/><path d="M32 14 L43 19 L54 14 M43 19 V33" fill="none" stroke="#8a5a2b" stroke-width="1.1"/><path d="M37.5 11.5 L48.5 16.5" stroke="#f1d3a8" stroke-width="2"/>`,

    // ---------- Pygame ----------
    'pygame_intro.md': () => bg('#2a2f6b') + `<rect y="34" width="58" height="6" fill="#4a52a8"/>` +
      `<path d="M4 34 Q12 6 22 34 Q30 14 38 34" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.5" stroke-dasharray="2.5 2"/>` +
      `<circle cx="46" cy="27" r="7" fill="#ff9a3c"/><circle cx="43.6" cy="24.6" r="2.2" fill="#ffd9a8"/>`,
    'pygame_skeleton.md': () => bg('#123a5c') + `<path d="M18 11 A11 11 0 1 1 18 29" fill="none" stroke="#5fd3ff" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M13 7 L21 11 L14 16 Z" fill="#5fd3ff"/><path d="M25 14 L35 20 L25 26 Z" fill="#fff"/>`,
    'pygame_shapes.md': () => bg('#fff4dd') + `<rect x="6" y="7" width="17" height="17" rx="1.5" fill="#3d7bff" transform="rotate(-8 14 15)"/>` +
      `<circle cx="40" cy="15" r="9" fill="#ff5468"/><path d="M22 35 L31 18 L40 35 Z" fill="#ffc21a"/>`,
    'pygame_events.md': () => bg('#d8efff') +
      `<g fill="#fff" stroke="#7aa3c4" stroke-width="1"><rect x="22" y="5" width="13" height="13" rx="2.5"/><rect x="7" y="21" width="13" height="13" rx="2.5"/><rect x="22" y="21" width="13" height="13" rx="2.5"/></g>` +
      `<rect x="37" y="21" width="13" height="13" rx="2.5" fill="#ff7a2f"/><g fill="#5b7d99"><path d="M28.5 8.5 L32 14 L25 14 Z"/><path d="M10.5 27.5 L16 24 L16 31 Z"/><path d="M28.5 30.5 L32 25 L25 25 Z"/></g>` +
      `<path d="M47 27.5 L41.5 24 L41.5 31 Z" fill="#fff"/>`,
    'pygame_images.md': () => bg('#e9e2d0') + `<rect x="9" y="4" width="40" height="32" rx="2" fill="#fff" stroke="#b9ad90"/>` +
      `<rect x="12" y="7" width="34" height="26" fill="#8fd0ff"/><circle cx="38" cy="13" r="3.5" fill="#ffd23f"/><path d="M12 33 V30 L22 17 L30 27 L35 21 L46 32 V33 Z" fill="#3f9a5a"/>`,
    'pygame_text.md': () => bg('#1d2230') + serif(22, 29, 'Aa', 22, '#ffd23f').replace('font-style="italic" ', '') +
      `<rect x="36.5" y="10" width="2.4" height="22" fill="#fff"/><rect x="42" y="27" width="10" height="2" rx="1" fill="#7c86a3"/><rect x="42" y="21" width="7" height="2" rx="1" fill="#7c86a3"/>`,
    'pygame_sounds.md': () => bg('#5b2a86') + `<path d="M8 15 H15 L24 7 V33 L15 25 H8 Z" fill="#fff"/>` +
      `<g fill="none" stroke="#ffcf5a" stroke-width="2.6" stroke-linecap="round"><path d="M29 14 Q33 20 29 26"/><path d="M34 10 Q41 20 34 30"/></g>` +
      `<circle cx="45" cy="30" r="3" fill="#ff8fd0"/><path d="M47.6 30 V15 L52 13" fill="none" stroke="#ff8fd0" stroke-width="2" stroke-linecap="round"/>`,
    'pygame_sprites.md': () => bg('#0f5c45') +
      [[9, 5.5], [22, 3.6], [35, 1.4], [48, 3.6]].map(([x, rx]) => `<ellipse cx="${x}" cy="20" rx="${rx}" ry="7.5" fill="#ffc531" stroke="#c98a00" stroke-width="1.1"/>`).join('') +
      `<rect x="15.5" y="9.5" width="13" height="21" rx="2" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 2"/>`,
    'pygame_grid.md': () => bg('#14202b') +
      Array.from({ length: 12 }, (_, i) => `<rect x="${9 + (i % 4) * 10}" y="${5 + ((i / 4) | 0) * 10}" width="9" height="9" rx="1" fill="${[1, 4, 5, 10].includes(i) ? '#3ee08f' : '#2c3d4d'}"/>`).join('') +
      `<path d="M36 24 L36 37 L39.4 33.8 L42 39 L44 38 L41.5 33 L46 33 Z" fill="#fff" stroke="#14202b" stroke-width=".8"/>`,
    'pygame_pyside.md': () => bg('#e8e3ff') + win(5, 4, 48, 32, '#8d7fd6') +
      `<rect x="9" y="14" width="12" height="5" rx="1.5" fill="#6c5ce7"/><rect x="9" y="22" width="12" height="5" rx="1.5" fill="#cfc8f5"/>` +
      `<rect x="25" y="13" width="24" height="19" rx="1.5" fill="#1f2340"/><circle cx="37" cy="22" r="4" fill="#ff9a3c"/>`,
  };

  // "What we need to remember" items share one picture: a pinned sticky note.
  const REMEMBER = () => bg('#e6f0ff') +
    `<path d="M16 6 h26 v22 l-6 6 h-20 Z" fill="#ffe066"/><path d="M42 28 h-6 v6 Z" fill="#e0b800"/>` +
    `<rect x="20" y="15" width="17" height="2.4" rx="1" fill="#b08a00"/><rect x="20" y="21" width="12" height="2.4" rx="1" fill="#b08a00"/>` +
    `<circle cx="29" cy="7" r="3.2" fill="#e5484d"/><circle cx="28" cy="6" r="1" fill="#ffb3b5"/>`;

  // The picture for a text item's file, as an <svg> element, or null when it has none.
  function rowPic(file) {
    const name = String(file || '').split('/').pop();
    const draw = P[name] || (/^wwntr_/.test(name) ? REMEMBER : null);
    if (!draw) return null;
    const wrap = document.createElement('span');
    wrap.className = 'line-pic';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML = `<svg viewBox="0 0 ${W} ${H}" direction="ltr" focusable="false">${draw()}</svg>`;
    return wrap;
  }

  window.RowPics = { rowPic, names: () => Object.keys(P) };
})();
