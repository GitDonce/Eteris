// The colours of the logo. A station's colour is used as it is where it can be seen, else the same hue made darker or lighter.
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const light = (c) => { const [r, g, b] = c.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const apart = (a, b) => { const x = light(rgb(a)), y = light(rgb(b)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const plain = (hex) => { const c = rgb(hex); return Math.max(...c) - Math.min(...c) < 0.08; };
function seen(bg, ink, page, least) {
  // Black and white stations have no hue to keep, so their lettering colour steps in.
  let hex = plain(bg) && apart(bg, page) < least ? ink : bg;
  const end = light(rgb(page)) > 0.2 ? 0 : 1;
  for (let i = 0; i < 40 && apart(hex, page) < least; i++) {
    const c = rgb(hex), top = Math.max(...c), low = Math.min(...c), l = (top + low) / 2, to = l + (end - l) * 0.06;
    const room = (x) => (x > 0.5 ? 1 - x : x) || 0.001, k = Math.sqrt(room(to) / room(l)); // half way to full strength, or pink would turn into a loud red
    hex = '#' + c.map((v) => Math.round(Math.min(1, Math.max(0, to + (v - l) * k)) * 255).toString(16).padStart(2, '0')).join('');
  }
  return hex;
}
// The radio is a pale shade of the station on the page, the E and the knob are its full colour.
const mix = (a, b, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * k + parseInt(b.slice(i, i + 2), 16) * (1 - k)).toString(16).padStart(2, '0')).join('');
export function logo(bg, ink, page) { const full = seen(bg, ink, page, 4.5), body = mix(full, page, light(rgb(page)) > 0.2 ? 0.26 : 0.34); return [body, seen(full, ink, body, 4)]; }
