/* Concept A — Clay Island: the unit is one long clay island (grass top, soil side) the path runs along, with clay props
   (trees, mushrooms, flowers, rocks). Matte pastel, soft shadows. Guide = Bobo. Layout: horizontal wave, scrolls sideways.
   Refs: pin_clay-boardgame-path, pin_clay-island-path, pin_clay-relief-map, babyshark iso map, pin_claymorphism-kids-ui. */
(function () {
  'use strict';
  const C = 'assets/img/chars/';
  const prop = {
    tree(u) {
      return `<ellipse cx="0" cy="${.4 * u}" rx="${6 * u}" ry="${1.6 * u}" fill="#3d5a3a" opacity=".16"/>
        <rect x="${-1.3 * u}" y="${-7 * u}" width="${2.6 * u}" height="${7.4 * u}" rx="${1.3 * u}" fill="url(#aTrunk)"/>
        <circle cx="${-3.8 * u}" cy="${-9 * u}" r="${4.4 * u}" fill="url(#aLeaf)"/><circle cx="${3.9 * u}" cy="${-9.6 * u}" r="${4.6 * u}" fill="url(#aLeaf)"/>
        <circle cx="0" cy="${-12.6 * u}" r="${6 * u}" fill="url(#aLeaf)"/>`;
    },
    tree2(u) {
      return `<ellipse cx="0" cy="${.4 * u}" rx="${4.6 * u}" ry="${1.4 * u}" fill="#3d5a3a" opacity=".16"/>
        <rect x="${-1 * u}" y="${-5 * u}" width="${2 * u}" height="${5.4 * u}" rx="${1 * u}" fill="url(#aTrunk)"/>
        <path d="M0 ${-19 * u} C${3 * u} ${-15 * u} ${6.4 * u} ${-9 * u} ${5.4 * u} ${-5.6 * u} C${4.6 * u} ${-3.6 * u} ${-4.6 * u} ${-3.6 * u} ${-5.4 * u} ${-5.6 * u} C${-6.4 * u} ${-9 * u} ${-3 * u} ${-15 * u} 0 ${-19 * u}Z" fill="url(#aTeal)"/>`;
    },
    shroom(u) {
      return `<ellipse cx="0" cy="${.3 * u}" rx="${4.4 * u}" ry="${1.3 * u}" fill="#3d5a3a" opacity=".16"/>
        <rect x="${-1.7 * u}" y="${-4.8 * u}" width="${3.4 * u}" height="${5.2 * u}" rx="${1.6 * u}" fill="url(#aStem)"/>
        <path d="M${-5.6 * u} ${-4 * u} C${-5.6 * u} ${-9.6 * u} ${5.6 * u} ${-9.6 * u} ${5.6 * u} ${-4 * u} C${3 * u} ${-2.8 * u} ${-3 * u} ${-2.8 * u} ${-5.6 * u} ${-4 * u}Z" fill="url(#aCoral)"/>
        <circle cx="${-2.2 * u}" cy="${-6.4 * u}" r="${.9 * u}" fill="#fff6ee"/><circle cx="${1.8 * u}" cy="${-7.3 * u}" r="${.7 * u}" fill="#fff6ee"/><circle cx="${3.4 * u}" cy="${-5 * u}" r="${.55 * u}" fill="#fff6ee"/>`;
    },
    flowers(u) {
      const f = (x, h, c) => `<rect x="${x - .25 * u}" y="${-h}" width="${.5 * u}" height="${h}" rx="${.25 * u}" fill="#79b06f"/><circle cx="${x}" cy="${-h}" r="${1.5 * u}" fill="${c}"/><circle cx="${x}" cy="${-h}" r="${.55 * u}" fill="#fff4c4"/>`;
      return `<ellipse cx="0" cy="${.3 * u}" rx="${4 * u}" ry="${1 * u}" fill="#3d5a3a" opacity=".12"/>` + f(-2.4 * u, 3.4 * u, '#f6a6c1') + f(.2 * u, 4.6 * u, '#c3b0f2') + f(2.6 * u, 3 * u, '#ffd36e');
    },
    rock(u) {
      return `<ellipse cx="0" cy="${.3 * u}" rx="${4.6 * u}" ry="${1.2 * u}" fill="#3d5a3a" opacity=".15"/>
        <path d="M${-4.4 * u} 0 C${-4.6 * u} ${-3.6 * u} ${-1.4 * u} ${-5.4 * u} ${1 * u} ${-5 * u} C${3.6 * u} ${-4.6 * u} ${4.8 * u} ${-2 * u} ${4.4 * u} 0Z" fill="url(#aRock)"/>
        <path d="M${3.4 * u} 0 C${3.4 * u} ${-1.8 * u} ${5 * u} ${-2.6 * u} ${6.4 * u} ${-1.8 * u} C${7.2 * u} ${-1.2 * u} ${7.2 * u} 0 ${7.2 * u} 0Z" fill="url(#aRock)"/>`;
    },
    bush(u) {
      return `<ellipse cx="0" cy="${.3 * u}" rx="${5.6 * u}" ry="${1.3 * u}" fill="#3d5a3a" opacity=".14"/>
        <circle cx="${-3 * u}" cy="${-2.4 * u}" r="${2.8 * u}" fill="url(#aBush)"/><circle cx="${3 * u}" cy="${-2.2 * u}" r="${2.6 * u}" fill="url(#aBush)"/><circle cx="0" cy="${-3.6 * u}" r="${3.4 * u}" fill="url(#aBush)"/>`;
    },
  };
  // tall props only above the road (below, they would reach up into it)
  const UP = ['tree', 'shroom', 'tree2', 'flowers', 'tree', 'bush', 'tree2'], DOWN = ['flowers', 'rock', 'bush', 'shroom', 'flowers', 'rock'];
  const grad = (id, a, b, c) => `<radialGradient id="${id}" cx="34%" cy="28%" r="78%"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;

  window.SKIN = {
    id: 'a', layout: 'h',
    guide: { idle: C + 'bobo.webp', happy: C + 'bobo-jump.webp', think: C + 'bobo-think.webp', point: C + 'bobo-point.webp' },
    decorHome(track, c) {
      const { u, pts, d } = c;
      const W = parseFloat(track.style.width), H = parseFloat(track.style.height);
      // island = the path drawn very thick + bulges at each stop; the soil side = the same shapes, lower and darker
      const blobs = pts.map((p, i) => {
        const r = (16 + (i * 37 % 6)) * u, side = i % 2 ? 1 : -1;
        return `<circle cx="${p.x + (i * 13 % 9 - 4) * u}" cy="${p.y + side * 7 * u}" r="${r}"/>`;
      }).join('') + `<circle cx="${pts[0].x - 6 * u}" cy="${pts[0].y}" r="${21 * u}"/><circle cx="${pts[pts.length - 1].x + 8 * u}" cy="${pts[pts.length - 1].y}" r="${21 * u}"/>`;
      const land = (fill, dy, extra = '') => `<g transform="translate(0 ${dy})" ${extra}><path d="${d}" fill="none" stroke="${fill}" stroke-width="${38 * u}" stroke-linecap="round" stroke-linejoin="round"/><g fill="${fill}">${blobs}</g></g>`;
      const sea = `<path d="M0 ${H * .86} ${Array.from({ length: Math.ceil(W / (14 * u)) + 1 }, (_, i) => `Q${(i * 14 + 7) * u} ${H * .86 - 2.4 * u} ${(i + 1) * 14 * u} ${H * .86}`).join(' ')} V${H} H0Z" fill="url(#aSea)"/>`;
      const back = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      back.setAttribute('class', 'a-land'); back.setAttribute('width', W); back.setAttribute('height', H);
      back.innerHTML = `<defs>
          <linearGradient id="aSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe6ee"/><stop offset="1" stop-color="#a6d8e6"/></linearGradient>
          <linearGradient id="aSoil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2b27c"/><stop offset="1" stop-color="#c98f5b"/></linearGradient>
          <filter id="aBlur" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="${2.4 * u}"/></filter>
          <filter id="aBlur2" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="${1.6 * u}"/></filter>
        </defs>
        ${sea}
        ${land('#5e7fa0', 11 * u, 'opacity=".16" filter="url(#aBlur)"')}
        ${land('#b98454', 6.4 * u)}
        ${land('url(#aSoil)', 5.2 * u)}
        ${land('#9fd08f', 0)}
        <g filter="url(#aBlur2)" opacity=".55">${land('#c3e6b2', -1.6 * u).replace(/stroke-width="[^"]+"/, `stroke-width="${30 * u}"`)}</g>`;
      track.prepend(back);
      // props between the stops, alternating sides, away from the road
      const front = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      front.setAttribute('class', 'a-props'); front.setAttribute('width', W); front.setAttribute('height', H);
      let g = '';
      for (let i = 0; i < pts.length - 1; i++) {
        const p = pts[i], q = pts[i + 1], mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
        const dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
        const side = i % 2 ? 1 : -1, off = (side < 0 ? 15 : 13) * u;
        const kind = side < 0 ? UP[(i >> 1) % UP.length] : DOWN[(i >> 1) % DOWN.length];
        g += `<g transform="translate(${mx + nx * off * side} ${my + ny * off * side + (side > 0 ? 4 * u : 0)})">${prop[kind](u)}</g>`;
      }
      g += `<g transform="translate(${pts[0].x - 16 * u} ${pts[0].y + 12 * u})">${prop.tree(u)}</g><g transform="translate(${pts[0].x - 22 * u} ${pts[0].y - 6 * u})">${prop.flowers(u)}</g>`;
      front.innerHTML = `<defs>${grad('aLeaf', '#c2eaa4', '#8fcf7c', '#6aae64')}${grad('aTeal', '#a9e6d6', '#6fc7b4', '#4ea596')}${grad('aBush', '#b8e3a0', '#94cf80', '#77b66c')}
          ${grad('aCoral', '#ffc3b0', '#f7947f', '#e57563')}${grad('aRock', '#eeeaf6', '#d0cbe0', '#aaa4c0')}${grad('aStem', '#fffaf0', '#f8ecd8', '#e6d4b6')}
          <linearGradient id="aTrunk" x1="0" x2="1"><stop offset="0" stop-color="#d0986a"/><stop offset="1" stop-color="#a8754d"/></linearGradient></defs>${g}`;
      back.after(front);
    },
  };
})();
