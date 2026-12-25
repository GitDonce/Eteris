// Works out what a foreign station mostly plays. Stations tag themselves, and many add every genre
// there is, so one matching tag means little: a type must be the main thing among all the tags or be in the name.
const SEASON = /christmas|x-?mas|santa|carols?\b|advent|weihnacht|no[eë]l\b|navid|navi[dt]a|natal|kal[eė]d|jul(musik|radio)\b|joulu|święt|swiat|рождеств|новогод|holiday/iu;
const G = {
  rokas: /\brock|metal\b|\bpunk|grunge|hardcore|рок\b/iu,
  sokiai: /dance|electro|\bhouse\b|techno|trance|\bedm\b|\bclub|\bdj\b|\bdjs\b|\bdnb\b|drum ?(and|&|n) ?bass|\brave\b|eurodance|remix|dubstep|hardstyle|\bdisco|party|mashup/iu,
  dziazas: /jazz|swing\b|bossa|classical|klassik|cl[aá]sica\b|classique|\bopera|symphon(?!ic (?:metal|rock)|y radio)|orchestra|baroque|klasik/iu,
  rami: /chill|lounge|ambient|easy listening|relax|\bcalm|\bsleep|\blo-?fi|downtempo|meditat|\bspa\b|smooth|\bsoft\b|love songs|romanti|\bpiano|instrumental/iu,
  kitokia: /alternativ|\bindie|experimental|new wave|shoegaze|post-?punk|college radio|underground|eclectic/iu,
  retro: /oldies|goldies|retro|classic hits|\b(19)?[5-9]0'?i?e?s\b|flash ?back|nostalg|evergreen|vintage|recuerdo/iu,
  naujienos: /news|\btalk|noticias|nachrichten|\binformation|politic|current affairs|spoken|\binfo\b|sports?\b|новости/iu,
  hitai: /\bpop\b|\btop ?-?\d+|\bhits?\b|\bcharts?\b|contemporary|\bchr\b|mainstream/iu,
};
const OTHER = /country|folk|salsa|reggae|latin|cumbia|bachata|hip.?hop|\brap\b|\br.?n.?b\b|r&b|urban|blues|\bsoul\b|\bfunk|world music|bollywood|hindi|tamil|kollywood|islam|quran|christian|catholic|gospel|religio|worship|comedy|anime|j-?pop|k-?pop|schlager|variety|culture|children|kids|قرآن|قارئ|\bspor\b/iu;
const LEAST = { rokas: 0.51, sokiai: 0.5, dziazas: 0.5, rami: 0.5, kitokia: 0.4, retro: 0.45, naujienos: 0.5, hitai: 0.33 };

const FAITH = /islam|quran|koran|christian|catholic|gospel|religio|worship|bible|church/iu; // says more about a station than any music tag beside it
const tagsOf = (r) => [...new Set((r.tags || '').split(/[,،、，;|]/).map((x) => x.trim().toLowerCase()).filter(Boolean))];
// Which types one tag speaks for. "classic rock" is rock, "pop dance" is half and half.
function kindsOf(tag, club) {
  if (club && /hardcore/.test(tag) && !/punk|metal|post/.test(tag)) return ['sokiai'];
  if (/classic(al)? rock|80s.*rock|rock.*80s/.test(tag)) return ['rokas'];
  if (/^classic hits/.test(tag)) return ['retro'];
  const k = Object.keys(G).filter((g) => G[g].test(tag));
  return OTHER.test(tag) ? [...k, 'other'] : k;
}
export function shares(r) {
  const sum = {}; let all = 0;
  const add = (kinds, w) => { for (const k of kinds) sum[k] = (sum[k] ?? 0) + w / kinds.length; if (kinds.length) all += w; };
  // Ten decades say no more than two do.
  let decades = 0;
  // Hardcore is rock beside punk and metal, but dance beside techno and hardstyle.
  const club = [r.name || '', ...tagsOf(r)].some((t) => /hardstyle|gabber|\brave\b|electronic|happy hardcore|drum (and|&) bass|techno/i.test(t));
  for (const t of tagsOf(r)) { const k = kindsOf(t, club); if (k.length === 1 && k[0] === 'retro' && /\d0/.test(t) && ++decades > 2) continue; add(k, FAITH.test(t) ? 2 : 1); }
  // Only the name itself, not the slogan after it.
  const parts = (r.name || '').replace(/^[^\p{L}\p{N}]+/u, '').toLowerCase().split(/\s*(?:[|([:]|\s[-–]+>?\s|---)/);
  // "181.FM - Kickin' Country": a network first, then the station.
  const own = kindsOf(parts[0], club), sub = own.length || !/^[^-–|([:]+\s[-–]\s/.test(r.name || '') || !/radio|rádio|fm\b|^[a-zø]*\d+[a-z]?$/iu.test(parts[0]) || (parts[1] ?? '').length > 26 ? [] : kindsOf((parts[1] ?? '').split(',')[0], club);
  add(own.length ? own : sub, Math.max(2, all));
  for (const k in sum) sum[k] /= all;
  return sum;
}
export const seasonal = (r) => SEASON.test(r.name || '') || tagsOf(r).filter((t) => SEASON.test(t)).length * 2 > tagsOf(r).length || tagsOf(r).filter((t) => SEASON.test(t)).length > 2;
// The type a typed word such as "rock" or "jazz" asks for.
export const kindOf = (word) => { const k = Object.keys(G).filter((g) => G[g].test(word)); return k.length === 1 ? k[0] : null; };
export const plays = (r, kind) => !seasonal(r) && (shares(r)[kind] ?? 0) >= LEAST[kind];
// Mostly news and talk, so hardly any songs. "News, pop, rock" is not.
export const talks = (r) => (shares(r).naujienos ?? 0) >= 0.5;
// The tags worth showing: the ones that say what the station mostly is.
export function describe(r) {
  const s = shares(r), rank = (t) => Math.max(0, ...kindsOf(t).map((k) => s[k] ?? 0)) || (SEASON.test(t) ? 0.4 : 0);
  return tagsOf(r).filter((t) => t.length < 24 && !/^\d+ ?k(bps)?$|^(music|radio|fm|general|misc|musica|música|online|hd|estación|entretenimiento|moi merino)$/.test(t))
    .map((t, i) => [t, rank(t), i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).slice(0, 3).map((x) => x[0]).join(', ');
}
// The form for adding a station starts on Afghanistan, and often on "classical", and many people leave both as they are.
// So those two count only when something else about the station agrees.
const AFGHAN = /afg|kabul|kābul|pashto|dari\b|herat|kandahar|\.af\b|افغان|کابل|پښتو/iu;
const CLASSIC = /[ck]l[aá]s+i[ckqs]|france musique|kusc|symphon|opera|orchest|mozart|beethoven|\bbach\b|piano|baro[qc]|klara\b|adagio|vivaldi|chopin|strauss|philharmon|古典|爱乐|愛樂|巴赫|贝多芬|莫扎特|클래식|クラシック|класси/iu;
// Website endings that say nothing about a country, being sold to everyone.
const ANY = new Set('fm tv io me co ai cc to am ly gg nu ws eu su sh la pw st im vc ag bz mn sc cx pm tk ml ga cf gq li is so gd ms tc fo ac ps sx'.split(' '));
const host = (u) => /^https?:\/\/([^/:?#]+)/i.exec(u || '')?.[1].toLowerCase() ?? '';
const ending = (h) => { const e = /\.([a-z]{2})$/.exec(h)?.[1]; return !e || ANY.has(e) ? '' : e === 'uk' ? 'GB' : e.toUpperCase(); };
const tongues = new Map();
const tongue = (cc) => { if (!tongues.has(cc)) { let l = ''; try { l = new Intl.Locale('und-' + cc).maximize().language; } catch {} tongues.set(cc, l); } return tongues.get(cc); };
const called = (cc, l) => { try { return new Intl.DisplayNames([l], { type: 'region' }).of(cc).toLowerCase(); } catch { return ''; } };
// Disputed or exiled places, and territories that share websites with a parent country: never guessed about.
const LEAVE = new Set(('RU BY IR AF KP CU VN MM SY UA TR VE ER GE MD AM AZ XK RS PS IL EH CY TW HK MO '
  + 'BQ CW AW SX AX FO GL GP MQ GF RE YT PM WF PF NC BL MF GG JE IM GI FK BM KY VG TC MS AI SH PR VI GU AS MP').split(' '));
// Where a station really is, when its website and its stream both belong to one other country and nothing speaks for the listed one.
// Places where nobody lives: picked as a joke, or in mistake for the United States.
export const EMPTY = new Set('AQ UM TF BV HM GS IO'.split(' '));
const PARENTS = new Set('FR NL GB US DK AU NZ CN PT RU TR'.split(' '));
// Looked at by hand.
const KNOWN = { '953b845d': 'NL', '3c43e68e': 'IT', da856123: 'CO' };
function place(r) {
  if (KNOWN[r.stationuuid?.slice(0, 8)]) return KNOWN[r.stationuuid.slice(0, 8)];
  const cc = r.countrycode, site = host(r.homepage), a = ending(site), b = ending(host(r.url_resolved || r.url));
  if (!a || a === cc || site === host(r.url_resolved || r.url)) return cc;
  if (!cc) return a;
  if (LEAVE.has(cc) && (PARENTS.has(a) || LEAVE.has(a) || r.languagecodes)) return cc;
  if (r.state || r.geo_lat != null || tongue(a) === tongue(cc)) return cc;
  const said = (r.languagecodes || '').toLowerCase().split(/[,;]/).map((l) => l.trim().slice(0, 2)).filter(Boolean), name = r.name.toLowerCase();
  if (said.some((l) => l !== 'en' && l !== tongue(a))) return cc;
  if (['en', tongue(cc), ...said].some((l) => { const n = called(cc, l); return n && name.includes(n.length > 5 ? n.slice(0, -1) : n); })) return cc;
  if (a === b) return LEAVE.has(a) && a !== 'RU' ? cc : a;
  return said.length === 1 && said[0] !== 'en' && !LEAVE.has(a) && a !== 'CN' ? a : cc;
}
export function mend(r) {
  const untold = !r.language && !r.state && r.geo_lat == null, name = `${r.name} ${r.homepage}`; let { countrycode, tags } = r;
  if (countrycode === 'AF' && !AFGHAN.test(`${name} ${r.tags} ${r.state} ${r.language}`)) countrycode = '';
  if (EMPTY.has(countrycode) && !/antar[ck]ti|mcmurdo|anetstation/i.test(name)) countrycode = '';
  countrycode = place({ ...r, countrycode });
  if (/^\s*classical\s*$/i.test(tags || '') && (untold || !countrycode) && !CLASSIC.test(name)) tags = '';
  return countrycode === r.countrycode && tags === r.tags ? r : { ...r, countrycode, tags };
}
// The finer styles of data/styles.json. A station belongs to one when its name says so, or when it is one of the few things the station says it plays.
const PLACES = /^(usa?|[a-z]{2}|fm|am|music|radio|live|online|.*(estaci[oó]n|entreten|america|américa|europe|asia|africa|radio).*)$/;
const WORD = new WeakMap();
const wordOf = (style) => { if (!WORD.has(style)) WORD.set(style, new RegExp(`(?<![\\p{L}\\p{N}])(?:${[style, ...(style.items ?? [])].flatMap((x) => x.tags).map((x) => x.replace(/[ -]/g, '[ -]?')).join('|')})(?![\\p{L}\\p{N}])`, 'iu')); return WORD.get(style); };
// What to ask the list for. It answers with every tag that contains the word, so "punk" brings "punk rock" as well.
export const wants = (style) => style.tags.filter((x) => !style.tags.some((y) => y !== x && x.includes(y))).map((x) => x.replace(/\(.*/, ''));
// 0: not this style. More: how sure it is, so that stations of nothing else come first.
export function suits(r, style) {
  if ((style.id === 'christmas') !== seasonal(r)) return 0;
  // A name as long as an advert lists every genre there is, so only its beginning counts.
  const raw = (r.name || '').split(/\s*[|([]/)[0], w = wordOf(style), named = w.test((r.name || '').length > 44 ? raw.slice(0, 26) : raw);
  const tags = tagsOf(r).filter((x) => w.test(x) || !PLACES.test(x)), hits = tags.filter((x) => w.test(x)).length, share = hits / Math.max(1, tags.length);
  return named ? 3 + share : hits && (share >= 0.2 || tags.length < 6) ? share : 0;
}
