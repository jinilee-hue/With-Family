/* Concept B — Storybook Map: every lesson is one page of a picture book (cream paper, gouache shapes with a coloured-pencil
   line, a dotted path, stamped stops). Lesson 1's page has its m-things (moon, mailbox, mushrooms) round a cottage;
   locked lessons are still pencil sketches. Guide = Tata. Pages scroll sideways and snap.
   Refs: pin_parchment-storybook-map, pin_flat-star-path-map, pin_forest-illustrated-path, teachyourmonster, pokpok_town-map. */
(function () {
  'use strict';
  const C = 'assets/img/chars/';
  const INK = '#3b4a6b';
  // slot templates per page (fractions of the page): sign first, then the stops
  const T7 = [[.11, .27], [.13, .66], [.3, .83], [.5, .82], [.69, .76], [.83, .52], [.7, .27]];
  const T5 = [[.11, .27], [.18, .68], [.4, .82], [.63, .74], [.8, .44]];
  const LAND = [[.43, .46], [.47, .44], [.45, .46], [.47, .44], [.45, .46]];
  let pageOf = [];
  function layout(list, W, H) {
    let page = -1, k = 0; pageOf = [];
    const top = 12, h = H - top - 6;
    return list.map((it, i) => {
      if (it.kind === 'sign') { page++; k = 0; } else k++;
      pageOf[i] = page;
      const n = list.filter(x => x.L === it.L).length, T = n > 5 ? T7 : T5;
      const f = T[Math.min(k, T.length - 1)];
      return { x: page * W + f[0] * W, y: top + f[1] * h };
    });
  }
  // ---- gouache pieces (u = px per unit; drawn at 0,0 = their foot)
  const tree = (u, c1, c2) => `<g><path d="M${-.8 * u} 0 L${-.5 * u} ${-6 * u} L${.5 * u} ${-6 * u} L${.8 * u} 0Z" fill="#9a6b4b"/>
      <ellipse cx="0" cy="${-10 * u}" rx="${5.4 * u}" ry="${6 * u}" fill="${c1}" stroke="${INK}" stroke-width="${.3 * u}" stroke-opacity=".7"/>
      <path d="M${1 * u} ${-15 * u} C${5 * u} ${-13 * u} ${5 * u} ${-7 * u} ${1.6 * u} ${-5 * u}" fill="none" stroke="${c2}" stroke-width="${1.6 * u}" stroke-linecap="round" opacity=".7"/>
      <path d="M${-2.6 * u} ${-12 * u} l${1 * u} ${-1 * u} M${-1.4 * u} ${-9 * u} l${1 * u} ${-1 * u} M${2.4 * u} ${-11.4 * u} l${1 * u} ${-1 * u}" stroke="${INK}" stroke-width="${.3 * u}" stroke-linecap="round" opacity=".55"/></g>`;
  const pine = (u, c) => `<g><rect x="${-.5 * u}" y="${-3 * u}" width="${1 * u}" height="${3 * u}" fill="#9a6b4b"/>
      <path d="M0 ${-16 * u} L${4.6 * u} ${-3 * u} L${-4.6 * u} ${-3 * u}Z" fill="${c}" stroke="${INK}" stroke-width="${.3 * u}" stroke-linejoin="round" stroke-opacity=".7"/>
      <path d="M${-1.6 * u} ${-8 * u} l${3 * u} ${-1 * u} M${-2.4 * u} ${-5.6 * u} l${4 * u} ${-1.2 * u}" stroke="#2f6b55" stroke-width="${.5 * u}" stroke-linecap="round" opacity=".5"/></g>`;
  const bush = (u, c) => `<path d="M${-5 * u} 0 C${-6 * u} ${-3 * u} ${-3 * u} ${-5 * u} ${-1.5 * u} ${-3.6 * u} C${-1 * u} ${-6 * u} ${3 * u} ${-6 * u} ${3 * u} ${-3.4 * u} C${5 * u} ${-4 * u} ${6.4 * u} ${-1 * u} ${5 * u} 0Z" fill="${c}" stroke="${INK}" stroke-width="${.3 * u}" stroke-opacity=".65"/>`;
  const flowers = (u, c) => [[-2, -1.4], [0, -2.4], [2.2, -1.2], [-.8, -.4]].map(([x, y], i) => `<circle cx="${x * u}" cy="${y * u}" r="${.75 * u}" fill="${i % 2 ? '#fff6e3' : c}" stroke="${INK}" stroke-width="${.2 * u}" stroke-opacity=".6"/>`).join('');
  const cloud = (u) => `<path d="M${-7 * u} 0 C${-8 * u} ${-3 * u} ${-4 * u} ${-4.6 * u} ${-2.6 * u} ${-3 * u} C${-1.6 * u} ${-6 * u} ${3.4 * u} ${-6 * u} ${3.6 * u} ${-2.8 * u} C${6 * u} ${-3.6 * u} ${8 * u} ${-.6 * u} ${6.4 * u} 0Z" fill="#fffaf0" stroke="${INK}" stroke-width="${.25 * u}" stroke-opacity=".45"/>`;
  const shroom = (u) => `<g><path d="M${-.9 * u} 0 C${-.9 * u} ${-1.6 * u} ${-.6 * u} ${-2.4 * u} ${-.5 * u} ${-2.8 * u} L${.5 * u} ${-2.8 * u} C${.6 * u} ${-2.4 * u} ${.9 * u} ${-1.6 * u} ${.9 * u} 0Z" fill="#fbf1de" stroke="${INK}" stroke-width="${.2 * u}" stroke-opacity=".6"/>
      <path d="M${-2.8 * u} ${-2.4 * u} C${-2.6 * u} ${-5.4 * u} ${2.6 * u} ${-5.4 * u} ${2.8 * u} ${-2.4 * u}Z" fill="#d9674f" stroke="${INK}" stroke-width="${.2 * u}" stroke-opacity=".6"/>
      <circle cx="${-1 * u}" cy="${-3.7 * u}" r="${.45 * u}" fill="#fff6e3"/><circle cx="${1 * u}" cy="${-3.4 * u}" r="${.35 * u}" fill="#fff6e3"/></g>`;
  // landmarks: Lesson 1 = a cottage under the moon with a mailbox (m things); others = pencil sketches until unlocked
  const LM = {
    m: u => `<g>
        <path d="M${12 * u} ${-34 * u} a${5.4 * u} ${5.4 * u} 0 1 0 ${5.2 * u} ${8 * u} a${4.2 * u} ${4.2 * u} 0 1 1 ${-5.2 * u} ${-8 * u}Z" fill="#f3cf5b" stroke="${INK}" stroke-width="${.3 * u}" stroke-opacity=".7"/>
        <path d="M${-15 * u} ${-30 * u} l${.6 * u} ${1.4 * u} ${1.5 * u} .1 ${-1.2 * u} ${1 * u} .5 ${1.5 * u} ${-1.4 * u} ${-.9 * u} ${-1.4 * u} ${.9 * u} .5 ${-1.5 * u} ${-1.2 * u} ${-1 * u} ${1.5 * u} -.1Z" fill="#f3cf5b"/>
        <path d="M${22 * u} ${-24 * u} l${.4 * u} ${1 * u} ${1.1 * u} 0 ${-.9 * u} ${.7 * u} .4 ${1.1 * u} ${-1 * u} ${-.6 * u} ${-1 * u} ${.6 * u} .4 ${-1.1 * u} ${-.9 * u} ${-.7 * u} ${1.1 * u} 0Z" fill="#f3cf5b"/>
        <rect x="${-9 * u}" y="${-14 * u}" width="${18 * u}" height="${14 * u}" rx="${.6 * u}" fill="#f2dcae" stroke="${INK}" stroke-width="${.35 * u}" stroke-opacity=".8"/>
        <path d="M${-11.5 * u} ${-13 * u} L0 ${-24 * u} L${11.5 * u} ${-13 * u}Z" fill="#c9694a" stroke="${INK}" stroke-width="${.35 * u}" stroke-linejoin="round" stroke-opacity=".8"/>
        <rect x="${5 * u}" y="${-24 * u}" width="${2.8 * u}" height="${6 * u}" fill="#b0563c" stroke="${INK}" stroke-width="${.3 * u}" stroke-opacity=".7"/>
        <text x="0" y="${-15.4 * u}" text-anchor="middle" font-family="Patrick Hand" font-size="${6 * u}" fill="#fff2dc">M</text>
        <path d="M${-2.4 * u} 0 V${-6.6 * u} a${2.4 * u} ${2.4 * u} 0 0 1 ${4.8 * u} 0 V0Z" fill="#7a5741" stroke="${INK}" stroke-width="${.3 * u}" stroke-opacity=".7"/>
        <rect x="${-7.4 * u}" y="${-10 * u}" width="${3.6 * u}" height="${3.6 * u}" rx="${.4 * u}" fill="#bfe0e2" stroke="${INK}" stroke-width="${.3 * u}" stroke-opacity=".7"/>
        <rect x="${3.8 * u}" y="${-10 * u}" width="${3.6 * u}" height="${3.6 * u}" rx="${.4 * u}" fill="#bfe0e2" stroke="${INK}" stroke-width="${.3 * u}" stroke-opacity=".7"/>
        <g transform="translate(${14 * u} 0)"><rect x="${-.35 * u}" y="${-6 * u}" width="${.7 * u}" height="${6 * u}" fill="#9a6b4b"/>
          <path d="M${-2.4 * u} ${-6 * u} V${-8.6 * u} a${2.4 * u} ${1.8 * u} 0 0 1 ${4.8 * u} 0 V${-6 * u}Z" fill="#5f8fc9" stroke="${INK}" stroke-width="${.3 * u}" stroke-opacity=".7"/>
          <path d="M${1.6 * u} ${-8.8 * u} V${-11 * u} h${1.6 * u} v${1 * u} h${-1.6 * u}" fill="#d9674f" stroke="${INK}" stroke-width="${.2 * u}" stroke-opacity=".6"/></g>
        <g transform="translate(${-14 * u} 0)">${shroom(u)}</g><g transform="translate(${-18 * u} ${.6 * u}) scale(.7)">${shroom(u)}</g>
      </g>`,
    a: u => `<g>${tree(u * 1.9, '#8fb573', '#6f9a59')}<circle cx="${-3 * u}" cy="${-20 * u}" r="${1.4 * u}" fill="#d9674f"/><circle cx="${3 * u}" cy="${-17 * u}" r="${1.4 * u}" fill="#d9674f"/><circle cx="${0}" cy="${-24 * u}" r="${1.4 * u}" fill="#d9674f"/></g>`,
    s: u => `<g><circle cx="0" cy="${-16 * u}" r="${7 * u}" fill="#f3cf5b"/>${Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5; return `<path d="M${Math.cos(a) * 9 * u} ${-16 * u + Math.sin(a) * 9 * u} L${Math.cos(a) * 11.4 * u} ${-16 * u + Math.sin(a) * 11.4 * u}" stroke="#e0a83a" stroke-width="${.8 * u}" stroke-linecap="round"/>`; }).join('')}</g>`,
    t: u => `<g><path d="M${-10 * u} 0 L0 ${-16 * u} L${10 * u} 0Z" fill="#e39c4f"/><path d="M${-2 * u} 0 L0 ${-6 * u} L${2 * u} 0Z" fill="#7a5741"/></g>`,
    p: u => `<g><path d="M${-6 * u} ${-7 * u} h${12 * u} l${-1.6 * u} ${7 * u} h${-8.8 * u}Z" fill="#c9694a"/><path d="M0 ${-7 * u} C${-1 * u} ${-12 * u} ${-5 * u} ${-13 * u} ${-6 * u} ${-15 * u} M0 ${-7 * u} C${1 * u} ${-12 * u} ${5 * u} ${-14 * u} ${6 * u} ${-16 * u}" stroke="#6f9a59" stroke-width="${1.2 * u}" fill="none" stroke-linecap="round"/></g>`,
  };

  window.SKIN = {
    id: 'b', layout, scroll: 'x', scrollPage: true,
    guide: { idle: C + 'tata.webp', happy: C + 'tata-jump.webp', think: C + 'tata-book.webp', point: C + 'tata-book.webp' },
    decorHome(track, c) {
      const { u, W, H, lessons, d } = c;
      const pages = lessons.length;
      track.style.width = pages * W * u + 'px';
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'b-book'); svg.setAttribute('width', pages * W * u); svg.setAttribute('height', H * u);
      const m = 2.4 * u, top = 2.4 * u;
      let g = `<defs>
          <filter id="bWob" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="${.035 / u * 3}" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${1.1 * u}" xChannelSelector="R" yChannelSelector="G"/></filter>
          <filter id="bGrain"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .35  0 0 0 0 .2  0 0 0 .09 0"/></filter>
          <linearGradient id="bGut" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".47" stop-color="#7a5a2c" stop-opacity=".07"/><stop offset=".5" stop-color="#7a5a2c" stop-opacity=".16"/><stop offset=".53" stop-color="#7a5a2c" stop-opacity=".07"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
        </defs>`;
      for (let p = 0; p < pages; p++) {
        const x0 = p * W * u + m, w = W * u - 2 * m, h = H * u - top - m, L = lessons[p], open = !!L.open;
        const X = f => x0 + f * w, Y = f => top + f * h;
        // the page: paper + page stack + grain + gutter
        g += `<g class="b-page">
          <rect x="${x0 + .8 * u}" y="${top + 1.2 * u}" width="${w}" height="${h}" rx="${2.4 * u}" fill="#d8c6a2"/>
          <rect x="${x0 + .4 * u}" y="${top + .6 * u}" width="${w}" height="${h}" rx="${2.4 * u}" fill="#efe2c6"/>
          <rect x="${x0}" y="${top}" width="${w}" height="${h}" rx="${2.4 * u}" fill="${open ? '#f8f0de' : '#f4eedf'}"/>
          <rect x="${x0}" y="${top}" width="${w}" height="${h}" rx="${2.4 * u}" fill="url(#bGut)"/>
          <rect x="${x0}" y="${top}" width="${w}" height="${h}" rx="${2.4 * u}" filter="url(#bGrain)"/>
          <text x="${x0 + w - 4 * u}" y="${top + h - 2.6 * u}" text-anchor="end" font-family="Patrick Hand" font-size="${3.4 * u}" fill="#a8946f">${p + 1}</text>`;
        const sc = (fx, fy, s = 1) => `transform="translate(${X(fx)} ${Y(fy)}) scale(${s})"`;
        if (open) {
          g += `<g filter="url(#bWob)">
            <path d="M${x0} ${Y(.9)} C${X(.2)} ${Y(.78)} ${X(.42)} ${Y(.98)} ${X(.62)} ${Y(.88)} S${X(.9)} ${Y(.8)} ${x0 + w} ${Y(.86)} V${top + h - 2.4 * u} Q${x0 + w} ${top + h} ${x0 + w - 2.4 * u} ${top + h} H${x0 + 2.4 * u} Q${x0} ${top + h} ${x0} ${top + h - 2.4 * u}Z" fill="#cfe0b0"/>
            <path d="M${X(.25)} ${Y(.62)} C${X(.3)} ${Y(.5)} ${X(.58)} ${Y(.48)} ${X(.64)} ${Y(.62)}Z" fill="#dbe7bf"/>
            <g ${sc(.06, .5)}>${cloud(u)}</g><g ${sc(.6, .16, .8)}>${cloud(u)}</g><g ${sc(.92, .2, .9)}>${cloud(u)}</g>
            <g ${sc(.04, .92)}>${tree(u, '#8fb573', '#6f9a59')}</g><g ${sc(.24, .52, .9)}>${pine(u, '#6fa98c')}</g>
            <g ${sc(.6, .56, .8)}>${pine(u, '#7eb394')}</g><g ${sc(.95, .72)}>${tree(u, '#9cc07a', '#79a35e')}</g>
            <g ${sc(.88, .97, .9)}>${tree(u, '#8fb573', '#6f9a59')}</g>
            <g ${sc(.2, .96)}>${bush(u, '#a9c98a')}</g><g ${sc(.6, .98)}>${bush(u, '#b5d197')}</g><g ${sc(.78, .62)}>${bush(u, '#a9c98a')}</g>
            <g ${sc(.4, .66)}>${flowers(u, '#e98a73')}</g><g ${sc(.92, .9)}>${flowers(u, '#e9b44a')}</g><g ${sc(.08, .78)}>${flowers(u, '#c792c9')}</g>
            <g ${sc(LAND[p][0], LAND[p][1] + .12)}>${LM[L.letter](u)}</g>
          </g>`;
        } else {
          // locked: a pencil sketch of the page's landmark and hills
          g += `<g fill="none" stroke="#b9a988" stroke-width="${.35 * u}" stroke-linecap="round" stroke-dasharray="${1.4 * u} ${.8 * u}" filter="url(#bWob)">
            <path d="M${x0} ${Y(.9)} C${X(.2)} ${Y(.8)} ${X(.42)} ${Y(.96)} ${X(.62)} ${Y(.88)} S${X(.9)} ${Y(.8)} ${x0 + w} ${Y(.86)}"/>
            <g ${sc(LAND[p][0], LAND[p][1] + .12)} class="b-sketch">${LM[L.letter](u)}</g>
            <g ${sc(.92, .8)} class="b-sketch">${tree(u, 'none', 'none')}</g><g ${sc(.08, .86)} class="b-sketch">${pine(u, 'none')}</g>
          </g>`;
        }
        g += '</g>';
      }
      svg.innerHTML = g;
      track.prepend(svg);
      // the done part of the dotted path goes on top of the pencil dots
      const road = track.querySelector('.road'); road.appendChild(road.querySelector('.road-done'));
      void d;
    },
  };
})();
