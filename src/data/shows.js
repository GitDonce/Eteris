// Reads one line of LRT's programme: { title: 'Name. Ved. Host', time_start: '15:05', time_end: '16:00' }.
const mins = (x) => { const [h, m] = x.split(':'); return h * 60 + +m; };
const since = (a, b) => (b - a + 1440) % 1440; // minutes from a to b, also past midnight
// `there` is the clock in Lithuania. Nothing comes back for a show that is over or has not begun.
export function onNow(x, there) {
  if (!x.title || !x.time_start || !x.time_end) return null;
  const start = mins(x.time_start), end = mins(x.time_end), now = mins(there);
  if (since(start, now) >= since(start, end)) return null;
  const [title, host] = x.title.split(/\.?\s+Ved\.\s*/);
  return { title: title.trim(), host: host?.trim(), left: since(now, end) };
}
