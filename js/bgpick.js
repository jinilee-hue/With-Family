// 화면 색 — a parent setting that swaps a concept's shell ground (home, path, songs/games, me, parents backdrop). User 2026-12-09:
// "부모님 설정에 스킨 색 컬러 변경 넣어줄수 있어? f컬러 배경색을 d에 한번 넣어서 보고싶긴해서..몇개 스킨색 바꿀수 있는 기능".
// The choice lives on <html data-bgp="<id>"> (each X.html sets it before first paint from localStorage 'wf.bg.<concept>'); the colours are
// CSS only (css/bgpick.css palettes, each css/shell-X.css maps them onto its ground). Learning screens are not touched (they stay white).
const LIGHT = [['default', '기본'], ['yellow', 'F 노랑'], ['mint', '민트'], ['sky', '하늘'], ['lavender', '라벤더'], ['peach', '피치'], ['gray', '연회색']];
const DARK = [['default', '기본'], ['navy', '깊은 남색'], ['teal', '깊은 청록'], ['plum', '자두'], ['forest', '숲 초록'], ['ink', '먹색']];
export const BG_PRESETS = {
  a: LIGHT, b: LIGHT, d: LIGHT,
  f: [['default', '기본 (노랑)'], ...LIGHT.slice(2)],      // F's own ground is the yellow
  c: DARK, e: DARK,
};
const KEY = c => `wf.bg.${c}`;
const ok = (c, id) => (BG_PRESETS[c] || []).some(([k]) => k === id);
export function getBg(c) { try { const v = localStorage.getItem(KEY(c)); return v && ok(c, v) ? v : 'default'; } catch { return 'default'; } }
export function setBg(c, id) {
  const r = document.documentElement;
  if (!id || id === 'default' || !ok(c, id)) { delete r.dataset.bgp; try { localStorage.removeItem(KEY(c)); } catch { /* private mode */ } return; }
  r.dataset.bgp = id; try { localStorage.setItem(KEY(c), id); } catch { /* private mode */ }
}
/** in case a page had no inline head script: apply the saved ground now */
export function applyBg(c) { const v = getBg(c); if (v === 'default') delete document.documentElement.dataset.bgp; else document.documentElement.dataset.bgp = v; }

const PAL = '<svg viewBox="0 0 24 24"><path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.3-1.2-1.6-1.2-2.8 0-1 .8-1.6 1.8-1.6h2.2a4.9 4.9 0 0 0 4.9-4.9C21.5 6.7 17.3 3.5 12 3.5z"/><circle cx="7.6" cy="11.4" r="1.2"/><circle cx="10.4" cy="7.4" r="1.2"/><circle cx="15" cy="7.4" r="1.2"/></svg>';
const CK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const UNDO = '<svg viewBox="0 0 24 24"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/></svg>';

/** render the setting into every [data-bgp-ui] under root; opts.dark = light text for dark panels; opts.box = wrap in a white card */
export function mountBg(root, c, opts = {}) {
  root.querySelectorAll('[data-bgp-ui]').forEach(el => {
    const draw = () => {
      const cur = getBg(c), list = BG_PRESETS[c] || LIGHT;
      el.innerHTML = `<section class="bgp${opts.dark ? ' dark' : ''}"><div class="${opts.box === false ? '' : 'bgp-box'}">
        <h4>${PAL}화면 색</h4><p class="bgp-sub">홈 · 레슨 길 · 노래 화면의 바탕색을 바꿔요. 학습 화면은 흰색 그대로예요.</p>
        <div class="bgp-row" role="radiogroup" aria-label="화면 색">${list.map(([id, t]) => `<button class="bgp-sw${id === cur ? ' on' : ''}" data-bgp="${id}" data-c="${c}" role="radio" aria-checked="${id === cur}">
          <span class="bgp-dot"><i></i><span class="ck">${CK}</span></span><b>${t}</b></button>`).join('')}</div>
        <div class="bgp-foot"><small>이 기기에서만 바뀌어요.</small><button class="bgp-reset" data-bgp-reset${cur === 'default' ? ' disabled' : ''}>${UNDO}기본으로</button></div></div></section>`;
      el.querySelectorAll('.bgp-sw').forEach(b => b.onclick = () => { opts.tap?.(); setBg(c, b.dataset.bgp); draw(); opts.onChange?.(b.dataset.bgp); });
      el.querySelector('[data-bgp-reset]').onclick = () => { opts.tap?.(); setBg(c, 'default'); draw(); opts.onChange?.('default'); };
    };
    draw();
  });
}
