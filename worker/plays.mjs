// How many people listened to each station, per day. Only totals are written down, never who listened.
// To look: Cloudflare, Durable Objects, this class, Data Studio, the object called "all", then SELECT * FROM top_all or top_week.
// Lives in one Durable Object with its own small database, which Cloudflare makes by itself on deploy.
export const today = (now = Date.now()) => new Date(now).toLocaleDateString('sv-SE', { timeZone: 'Europe/Vilnius' });
const AGAIN = 6 * 3600e3, HOUR = 3600e3, MOST = 40; // the same station from one address counts again after 6 hours, and 40 stations an hour at most

export class Plays {
  constructor(state) {
    this.sql = state.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS plays (day TEXT, id TEXT, station TEXT, listeners INTEGER NOT NULL, PRIMARY KEY (day, id)) WITHOUT ROWID;
      CREATE VIEW IF NOT EXISTS top_all AS SELECT MAX(station) AS station, SUM(listeners) AS listeners FROM plays GROUP BY id ORDER BY 2 DESC;
      CREATE VIEW IF NOT EXISTS top_week AS SELECT MAX(station) AS station, SUM(listeners) AS listeners FROM plays WHERE day > date('now', '-7 days') GROUP BY id ORDER BY 2 DESC`);
    this.seen = new Map(); // address and station, in memory only, so that one person can not push a station up
  }
  fresh(who, id, now) {
    const own = (this.seen.get(who) ?? []).filter(([, at]) => now - at < AGAIN);
    if (own.some(([x]) => x === id) || own.filter(([, at]) => now - at < HOUR).length >= MOST) return false;
    this.seen.delete(who); this.seen.set(who, [...own, [id, now]]);
    if (this.seen.size > 20000) this.seen.delete(this.seen.keys().next().value);
    return true;
  }
  add(id, station, who, now = Date.now()) {
    if (!this.fresh(who, id, now)) return false;
    this.sql.exec('INSERT INTO plays VALUES (?, ?, ?, 1) ON CONFLICT (day, id) DO UPDATE SET listeners = listeners + 1', today(now), id, station);
    return true;
  }
  async fetch(request) {
    const { pathname, searchParams: q } = new URL(request.url);
    if (pathname === '/state') return new Response(this.sql.exec('SELECT COUNT(*) AS n FROM plays').toArray()[0].n > 0 ? 'saving' : 'empty');
    return Response.json(this.add(q.get('id'), q.get('name'), q.get('who')));
  }
}
