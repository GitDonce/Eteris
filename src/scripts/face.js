// The face of the player, shared by the site and the small player for Chrome.
// The name as large as there is room for, every line drawn out to the full width.
const LEFT = { 0: 'Xj', 1: 'Y7ftv', 2: 'xy!', 3: 'CW4c', 4: 'GJOQV0156adegoqw', 5: 'AFSZ3.(', 7: 'BDHKLMNPRUbhiklmnpr', 11: 'I' }, RIGHT = { 1: 'XY', 2: 'K7!', 3: 'vx.', 4: 'W4ky', 5: 'ADOPQV1tw', 6: 'CFLR39bceops', 8: 'UZ)', 9: 'Baqu', 10: 'GHJMNdghimnr', 11: 'jl', 13: 'I' };
const blank = (side, c) => (Object.keys(side).find((k) => side[k].includes(c.normalize('NFD')[0])) ?? 6) / 100;
export function stretch(el, name) {
  const W = el.clientWidth, H = el.clientHeight;
  const split = (max) => name.split(' ').reduce((o, w) => {
    const last = o[o.length - 1];
    if (last && (last + ' ' + w).length <= max) o[o.length - 1] = last + ' ' + w; else o.push(w);
    return o;
  }, []);
  const guess = (o) => Math.min(H / (o.length * 0.92 + 0.26), W / (Math.max(...o.map((w) => w.length)) * 0.46));
  const out = [4, 9, 14, 20, 40].map(split).reduce((a, b) => (guess(b) > guess(a) ? b : a));
  el.replaceChildren(...out.map((w) => Object.assign(document.createElement('span'), { textContent: w }))); el.setAttribute('aria-label', name);
  const els = [...el.children], wide = (e, w) => { e.style.fontStretch = w + '%'; return e.getBoundingClientRect().width; };
  let px = Math.min(H / (out.length * 0.92 + 0.26), W * 0.5); el.style.fontSize = px + 'px';
  const tight = Math.max(...els.map((e) => wide(e, 66)));
  if (tight > W) { px *= W / tight; el.style.fontSize = px - 0.2 + 'px'; }
  return els.map((e) => {
    const from = blank(LEFT, e.textContent[0]), both = (from + blank(RIGHT, e.textContent.at(-1))) * parseFloat(el.style.fontSize);
    const a = wide(e, 50), b = wide(e, 100) - both / 2, c = wide(e, 150) - both;
    const w = Math.min(150, Math.max(50, (W >= c ? 150 : W >= b ? 100 + (50 * (W - b)) / (c - b || 1) : 50 + (50 * (W - a)) / (b - a || 1)) - 0.3));
    e.style.fontStretch = w + '%'; e.style.marginLeft = (from * (50 - w)) / 100 + 'em'; return { e, w };
  });
}
// Previous and next are a pair of woven arrows pointing away from each other. Pressed, the threads run after the arrow.
export function arrows(prev, next) {
  // The arrow, then its threads: a chevron from a to b, one square of cloth at a time.
  const chevron = (a, b) => Array.from({ length: 15 }, (_, y) => `M${a - Math.abs(y - 7)} ${y}h${b - a}v1h${a - b}z`).join('');
  // The threads thin out towards the other arrow. As many are drawn as there is room for.
  const wide = 44, threads = [[38, 44], [34, 36], [31, 32], [28, 29]]; for (let a = 25, step = 3; a > 7; a -= Math.round(step += 0.5)) threads.push([a, a + 1]);
  for (const [button, way] of [[prev, -1], [next, 1]]) {
    const svg = button.firstElementChild; svg.setAttribute('viewBox', `0 0 ${wide} 15`); svg.setAttribute('preserveAspectRatio', way < 0 ? 'xMinYMid slice' : 'xMaxYMid slice');
    svg.innerHTML = `<g${way < 0 ? ` transform="matrix(-1 0 0 1 ${wide} 0)"` : ''}>${threads.map(([a, b]) => `<path d="${chevron(a, b)}"/>`).join('')}</g>`;
    const all = [...svg.querySelectorAll('path')];
    new ResizeObserver(() => { const r = svg.getBoundingClientRect(); if (r.height) all.forEach((p, i) => { p.style.display = i > 3 && threads[i][0] - 7 < wide - 15 * r.width / r.height ? 'none' : ''; }); }).observe(svg);
    button.addEventListener('click', () => { const seen = all.filter((p) => !p.style.display); if (!matchMedia('(prefers-reduced-motion:reduce)').matches) seen.forEach((p, i) => p.animate([{ opacity: 0.3 }, { opacity: 0.3, offset: 0.5 }, { opacity: 1 }], { duration: 220, delay: (seen.length - 1 - i) * Math.min(55, 220 / seen.length), fill: 'backwards', easing: 'steps(2)' })); });
  }
}
