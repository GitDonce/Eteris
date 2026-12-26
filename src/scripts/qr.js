// The square picture a phone camera reads. Always dark on white: some cameras read nothing else.
import { encode } from 'uqr';
export function square(svg, text) {
  const { data, size } = encode(text, { ecc: 'M', border: 3 });
  svg.setAttribute('viewBox', `0 0 ${size} ${size}`); svg.innerHTML = `<path fill="#fff" d="M0 0h${size}v${size}H0z"/><path fill="#000" d="${data.map((row, y) => row.map((on, x) => (on ? `M${x} ${y}h1v1h-1z` : '')).join('')).join('')}"/>`;
}
