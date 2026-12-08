/* Concept C — Sticker Board: a board game on a bold violet ground. Every stop is a sticker slot: done = a die-cut sticker
   stuck on (tilted, white rim, flat shadow), current = the big yellow one, locked = an empty dashed slot. Rows of five
   snake down the board. Guide = Nunu. Refs: pin_sticker-lesson-path, pinkfong-superphonics, pin_listen-pick-animal,
   pin_word-card-mic, pin_streak-star, lingokids (flat + white die-cut outline). */
(function () {
  'use strict';
  const C = 'assets/img/chars/';
  const COLORS = ['#ff7eb6', '#4cc3ff', '#3fd99a', '#ff9e45', '#a98bff', '#ffd23f'];
  const deco = [   // [shape, x of 177.78, y in u, tilt, colour] — margins only, clear of the board
    ['star', 8, 40, -12, '#ffd23f'], ['m', 170, 52, 10, '#ff7eb6'], ['dot', 9, 88, 0, '#3fd99a'], ['heart', 170, 112, 14, '#ff9e45'],
    ['star', 170, 170, 8, '#4cc3ff'], ['M', 8, 150, -10, '#ffd23f'], ['dot', 171, 214, 0, '#ff7eb6'], ['star', 8, 212, 16, '#3fd99a'],
    ['m', 9, 262, 8, '#4cc3ff'], ['heart', 170, 270, -10, '#ffd23f'],
  ];
  const shape = {
    star: c => `<path d="M12 2.6l2.8 5.9 6.4.8-4.7 4.5 1.2 6.4L12 17.1l-5.7 3.1 1.2-6.4L2.8 9.3l6.4-.8z" fill="${c}" stroke="#fff" stroke-width="2.6" stroke-linejoin="round" paint-order="stroke"/>`,
    heart: c => `<path d="M12 20.4s-7.8-4.8-7.8-10.6A4.4 4.4 0 0 1 12 7.2a4.4 4.4 0 0 1 7.8 2.6c0 5.8-7.8 10.6-7.8 10.6z" fill="${c}" stroke="#fff" stroke-width="2.6" stroke-linejoin="round" paint-order="stroke"/>`,
    dot: c => `<circle cx="12" cy="12" r="6" fill="${c}" stroke="#fff" stroke-width="2.6"/>`,
    m: c => `<text x="12" y="17.6" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="19" fill="${c}" stroke="#fff" stroke-width="3.4" stroke-linejoin="round" paint-order="stroke">m</text>`,
    M: c => `<text x="12" y="18.6" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="18" fill="${c}" stroke="#fff" stroke-width="3.4" stroke-linejoin="round" paint-order="stroke">M</text>`,
  };
  window.SKIN = {
    id: 'c', layout: 'board',
    guide: { idle: C + 'nunu.webp', happy: C + 'nunu-jump.webp', think: C + 'nunu-book.webp', point: C + 'nunu-book.webp' },
    decorHome(track, c) {
      const { u, W } = c;
      const H = parseFloat(track.style.height) / u;
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'c-deco'); svg.setAttribute('width', W * u); svg.setAttribute('height', H * u);
      svg.innerHTML = deco.filter(d => d[2] < H - 10).map(([k, x, y, r, col]) =>
        `<g transform="translate(${(x / 177.78) * W * u} ${y * u}) rotate(${r}) scale(${(k === 'dot' ? .4 : .62) * u}) translate(-12 -12)" filter="url(#cSh)">${shape[k](col)}</g>`).join('') +
        `<defs><filter id="cSh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="1.4" stdDeviation="0" flood-color="#2a1676" flood-opacity=".35"/></filter></defs>`;
      track.prepend(svg);
      // colour every done sticker (set as a CSS variable on the node once they exist)
      requestAnimationFrame(() => [...track.querySelectorAll('.node')].forEach((n, i) => n.style.setProperty('--sc', COLORS[i % COLORS.length])));
    },
  };
})();
