// Woven sash motifs. x and y count threads out from the middle of a 17 by 17 tile.
const M = [
  (x, y) => x + y === 8 || x + y === 5 || x + y <= 2,                                   // rhombs
  (x, y) => (Math.max(x, y) <= 7 && Math.min(x, y) >= 1 && Math.abs(x - y) <= 3 && x + y <= 10 && x !== y) || x + y === 0, // eight-petal star
  (x, y) => (x <= 1 && y <= 7) || (y <= 1 && x <= 7) || (x >= 5 && y >= 5 && x + y <= 12), // cross with corners
  (x, y) => (x + y) % 4 < 2,                                                             // fir twigs
  (x, y) => x + y === 8 || (x === 0 && y < 6) || (y === 0 && x < 6) || (x === 3 && y === 2) || (x === 2 && y === 3), // sun
  (x, y) => (Math.abs(x - y) <= 1 && x + y > 3) || x + y < 2,                            // crossed paths
];
export function weave(canvas, id, bg, ink, across, seen) {
  let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const a = h % 6, b = (a + 1 + ((h >>> 5) % 5)) % 6;
  const tiles = [a, b, a, 3], W = 17 * across, H = tiles.length * 18;
  canvas.width = W; const T = H * (1 + Math.ceil(seen / H)); canvas.height = T;
  const g = canvas.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, W, T); g.fillStyle = ink;
  for (let y = 0; y < T; y++) for (let x = 0; x < W; x++) {
    const row = y % H, r = row % 18, t = tiles[Math.floor(row / 18)];
    const on = r === 17 ? x % 2 === 0 : M[t](Math.abs((x % 17) - 8), Math.abs(r - 8));
    if (on) g.fillRect(x, y, 1, 1);
  }
  return { W, H };
}
// The same cloth laid sideways, as a band.
export function band(canvas, id, bg, ink, long) {
  const up = document.createElement('canvas'); weave(up, id, bg, ink, 1, long);
  canvas.width = long; canvas.height = 17;
  const g = canvas.getContext('2d'); g.setTransform(0, 1, 1, 0, 0, 0); g.drawImage(up, 0, 0);
}
