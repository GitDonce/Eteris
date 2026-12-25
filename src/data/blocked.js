// Government propaganda is not played here: outlets the EU has banned, other state news of regimes without a free press,
// and stations run by Russia in occupied Ukraine. Matched by where the sound comes from first, as names are easy to change.
// Opinion, party and religious radio is not a reason to be here, except that of the Moscow Patriarchate, which backs the war. Neither is music, unless a banned broadcaster runs it.
const FROM = new RegExp([
  // Russia: VGTRK (Vesti FM, Mayak, Radio Rossii, Kultura), Rossiya Segodnya (Sputnik, RIA), RT, Zvezda, Izvestia, Solovyov, KP and others
  'vgtrk', 'gtrk\\w*\\.(ru|tv)', 'vesti\\w*\\.(ru|tv)', 'smotrim\\.ru', 'radio(vesti|mayak|rus|unost|moskvy)\\.ru', 'cultradio\\.ru', 'rtr\\.spb\\.ru',
  'rian\\.cdnvideo', '[/.]ria\\.ru', '//(www\\.)?sputnik(news)?(-\\w+)?\\.(by|md|az|kz|kg|uz|am|ge|lt|lv|ee|info|com)\\b', 'sputniknews', 'sarabic\\.ae', 'noticiaslatam\\.lat', 'anlatilaninotesi', 'radiosputnik\\.ru',
  'rttv\\.com', '[/.]rt\\.com', 'zvezda', 'mediacdn\\.ru/(radio/zvezda|vesti)', 'igi\\.cdnvideo', '[/.]iz\\.ru', 'solov(ie|yo|e)v', 'kpradio', 'radiokp', '[/.]kp\\.ru', 'govoritmoskva', 'tsargrad', 'radonezh?\\.', '1tv\\.ru', 'ntv\\.ru', '[/.]ren\\.tv', 'lenta\\.ru', '[/.]rg\\.ru', '[/.]tass\\.', 'mirtv\\.cdnvideo', 'radiomir\\.fm',
  // The Moscow Patriarchate (Radio Vera, Spas), and Russkaya Narodnaya Liniya
  'radiovera\\.(ru|hostingradio)', '/vera_air', 'spastv\\.ru', '[/.]rusk\\.ru',
  // Occupied Ukraine
  '1tvcrimea', 'crimea-radio', 'sevfm\\.ru', '(donetsk|dnr)\\.kometa', 'kometa_donetsk', 'play-fm\\.ru', 'za-media\\.ru', 'myradio24\\.org/86040', 'dorozh-simf', '(simferopol|sevastopol|doneczk|lugansk|yalta|mariupol|melitopol)/',
  // Belarus: Belteleradio and the regional state stations, SB, the army, Minsk city
  'datacenter\\.by', 'tvr\\.by', '[/.]sb\\.by', 'alfaradio\\.by', 'mil\\.by', '[/.]mk\\.by', 'minsknews\\.by', '[/.]ont\\.by',
  // China: CCTV, CGTN, CRI, CNR
  'cgtn', 'criturk', 'cctv', '[/.]cri\\.cn', '[/.]cnr\\.cn', 'albanianlive',
  // Iran, North Korea, Cuba, Venezuela, Nicaragua, Eritrea
  '[/.]irib\\b', 'presstv', 'parstoday', 'iranradio\\.ir', 'kcna', 'vok\\.rep\\.kp', 'koryo', 'intchoson',
  'radiorebelde\\.cu', 'radiohc\\.cu', 'prensa-latina', 'radiocubana\\.cu', 'icrt\\.cu', 'cadenagramonte', 'telesur', 'rnv\\.gob\\.ve', 'nuevaya\\.com\\.ni', 'radionicaragua\\.com\\.ni', 'eritreatv',
].join('|'), 'i');
// The same programmes on servers of others. Only for these countries, or none: MDR Sputnik is a German youth station.
const NAMED = /(?<!старый )маяк|вести[\s.-]*(фм|fm)|vesti[\s.-]*fm|mayak|радио росси|radio (rossi|of russia)|(sputnik|спутник).*(news|новост|radio|радио)|(radio|радио) (sputnik|спутник)|звезда(?!т)|zvezda|соловь[её]в|solov[iy]?[eo]v|комсомольская правда|говорит москва|известия|царьград|patriot|патриот|военные марши|радио (крым|беларусь)|новоросси|радио [дл]нр(?![а-яё])|^(радио )?вера(?![а-яё])/i;
const NEAR = new Set(['RU', 'BY', 'UA', '']);
// Where news is only what the government allows, any news station is out, except those of the exiled and free press.
const CLOSED = new Set(['RU', 'BY', 'CN', 'KP', 'ER', 'TM']), NEWS = /\bnews\b|politic|новост|политик|information|新闻|新聞/i;
const FREE = /tvrain|echofm|rferl|rfe-ingest|svaboda|svoboda|krymr|racyja|euroradio|vaticannews|infomaniak|rfi\.fr|bbc|voanews|dw\.com|iranintl|iraninternational/i;

export function blocked(r) {
  const at = [r.url, r.url_resolved, r.homepage].join(' '), cc = r.countrycode || '';
  if (FREE.test(at)) return false;
  return FROM.test(at) || cc === 'KP' || (NEAR.has(cc) && NAMED.test((r.name || '').normalize('NFC')))
    || (CLOSED.has(cc) && NEWS.test(`${r.name} ${r.tags}`));
}
// One kept on a device from before: only its name, country and address are known.
export const blockedKept = (s) => blocked({ name: s.name, countrycode: s.cc, url: (s.streams ?? []).join(' '), tags: s.about });
