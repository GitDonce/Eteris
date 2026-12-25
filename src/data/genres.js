// Works out what a foreign station mostly plays. Stations tag themselves, and many add every genre
// there is, so one matching tag means little: a type must be the main thing among all the tags or be in the name.
const SEASON = /christmas|x-?mas|santa|carols?\b|advent|weihnacht|no[eë]l\b|navid|navi[dt]a|natal|kal[eė]d|jul(musik|radio)\b|joulu|święt|swiat|рождеств|новогод|holiday/iu;
const G = {
  rokas: /\brock|metal\b|\bpunk|grunge|hardcore|рок\b/iu,
  sokiai: /dance|electro|\bhouse\b|techno|trance|\bedm\b|\bclub|\bdj\b|\bdjs\b|\bdnb\b|drum ?(and|&|n) ?bass|\brave\b|eurodance|remix|dubstep|hardstyle|\bdisco|party|mashup/iu,
  dziazas: /jazz|swing\b|bossa|classical|klassik|cl[aá]sica\b|classique|\bopera|symphon|orchestra|baroque|klasik/iu,
  rami: /chill|lounge|ambient|easy listening|relax|\bcalm|\bsleep|\blo-?fi|downtempo|meditat|\bspa\b|smooth|\bsoft\b|love songs|romanti|\bpiano|instrumental/iu,
  kitokia: /alternativ|\bindie|experimental|new wave|shoegaze|post-?punk|college radio|underground|eclectic/iu,
  retro: /oldies|goldies|retro|classic hits|\b(19)?[5-9]0'?i?e?s\b|flash ?back|nostalg|evergreen|vintage|recuerdo/iu,
  naujienos: /news|\btalk|noticias|nachrichten|\binformation|politic|current affairs|spoken|\binfo\b|sports?\b|новости/iu,
  hitai: /\bpop\b|\btop ?-?\d+|\bhits?\b|\bcharts?\b|contemporary|\bchr\b|mainstream/iu,
};
const OTHER = /country|folk|salsa|reggae|latin|cumbia|bachata|hip.?hop|\brap\b|\br.?n.?b\b|r&b|urban|blues|\bsoul\b|\bfunk|world music|bollywood|hindi|tamil|kollywood|islam|quran|christian|catholic|gospel|religio|worship|comedy|anime|j-?pop|k-?pop|schlager|variety|culture|children|kids|قرآن|قارئ|\bspor\b/iu;
const LEAST = { rokas: 0.51, sokiai: 0.5, dziazas: 0.5, rami: 0.5, kitokia: 0.4, retro: 0.45, naujienos: 0.5, hitai: 0.33 };

const tagsOf = (r) => [...new Set((r.tags || '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean))];
// Which types one tag speaks for. "classic rock" is rock, "pop dance" is half and half.
function kindsOf(tag) {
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
  for (const t of tagsOf(r)) { const k = kindsOf(t); if (k.length === 1 && k[0] === 'retro' && /\d0/.test(t) && ++decades > 2) continue; add(k, 1); }
  // Only the name itself, not the slogan after it.
  const name = (r.name || '').replace(/^[^\p{L}\p{N}]+/u, '').split(/\s*(?:[|([:]|\s[-–]+>?\s|---)/)[0];
  add(kindsOf(name.toLowerCase()), Math.max(2, all));
  for (const k in sum) sum[k] /= all;
  return sum;
}
export const seasonal = (r) => SEASON.test(r.name || '') || tagsOf(r).filter((t) => SEASON.test(t)).length * 2 > tagsOf(r).length || tagsOf(r).filter((t) => SEASON.test(t)).length > 2;
// The type a typed word such as "rock" or "jazz" asks for.
export const kindOf = (word) => { const k = Object.keys(G).filter((g) => G[g].test(word)); return k.length === 1 ? k[0] : null; };
export const plays = (r, kind) => !seasonal(r) && (shares(r)[kind] ?? 0) >= LEAST[kind];
// The tags worth showing: the ones that say what the station mostly is.
export function describe(r) {
  const s = shares(r), rank = (t) => Math.max(0, ...kindsOf(t).map((k) => s[k] ?? 0)) || (SEASON.test(t) ? 0.4 : 0);
  return tagsOf(r).filter((t) => t.length < 24 && !/^\d+ ?k(bps)?$|^(music|radio|fm|general|misc|musica|música|online|hd|estación|entretenimiento|moi merino)$/.test(t))
    .map((t, i) => [t, rank(t), i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).slice(0, 3).map((x) => x[0]).join(', ');
}
