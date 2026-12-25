// Government propaganda is not played here: outlets the EU has banned, other state news of regimes without a free press,
// stations run by Russia in occupied Ukraine, radio of hate and armed groups, and radio known for made-up news. Matched by where the sound comes from first, as names are easy to change.
// Opinion, party, religious and paranormal radio is not a reason to be here, except that of the Moscow Patriarchate, which backs the war.
// Neither is music, unless a banned broadcaster runs it.
const FROM = new RegExp([
  // Russia: VGTRK (Vesti FM, Mayak, Radio Rossii, Kultura), Rossiya Segodnya (Sputnik, RIA), RT, Zvezda, Izvestia, Solovyov, KP and others
  'vgtrk', 'gtrk\\w*\\.(ru|tv)', 'vesti\\w*\\.(ru|tv)', 'smotrim\\.ru', 'radio(vesti|mayak|rus|unost|moskvy)\\.ru', 'cultradio\\.ru', 'rtr\\.spb\\.ru',
  'rian\\.cdnvideo', '[/.]ria\\.ru', '//(www\\.)?sputnik(news)?(-\\w+)?\\.(by|md|az|kz|kg|uz|am|ge|lt|lv|ee|info|com)\\b', 'sputniknews', 'sarabic\\.ae', 'noticiaslatam\\.lat', 'anlatilaninotesi', 'radiosputnik\\.ru',
  'rttv\\.com', '[/.]rt\\.com', 'zvezda', 'mediacdn\\.ru/(radio/zvezda|vesti)', 'igi\\.cdnvideo', '[/.]iz\\.ru', 'solov(ie|yo|e)v', 'kpradio', 'radiokp', '[/.]kp\\.ru', 'govoritmoskva', 'tsargrad', 'radonezh?\\.', '1tv\\.ru', 'ntv\\.ru', '[/.]ren\\.tv', 'lenta\\.ru', '[/.]rg\\.ru', '[/.]tass\\.', 'mirtv\\.cdnvideo', 'radiomir\\.fm',
  // Kommersant FM, the police ministry's Militseyskaya Volna, Radio Grozny, and stations of regions and towns
  'kommersant', '//(www\\.)?radiomv\\.(ru|hostingradio)', '87\\.244\\.47\\.90:8000/mv', '[/.]grozny\\.fm', 'evacoder_hls_hi/UUMLQVAYVlZyH14', 'dagestan-radio', '46\\.20\\.71\\.66:8000/fm', 'govoritmaykop', 'voicemaikop', 'noyabrsk24',
  // The Moscow Patriarchate (Radio Vera, Spas, Soyuz and the dioceses), and Russkaya Narodnaya Liniya
  'radiovera\\.(ru|hostingradio)', '/vera_air', 'spastv\\.ru', 'tvsoyuz', 'grad-petrov', 'pravradio\\.ru', '217\\.24\\.181\\.164', 'radioobraz\\.ru', 'rer102-5fm', 'radio-tochka\\.com:4995', '[/.]rusk\\.ru',
  // Occupied Ukraine
  '1tvcrimea', 'crimea-radio', 'sevfm\\.ru', '(donetsk|dnr)\\.kometa', 'kometa_donetsk', 'play-fm\\.ru', 'za-media\\.ru', 'myradio24\\.org/86040', 'dorozh-simf', 'sevastopolfm\\.ru', '(amgradio\\.ru|volna\\.top)/SFM\\b', '(simferopol|sevastopol|doneczk|lugansk|yalta|mariupol|melitopol)/',
  // Belarus: Belteleradio and the regional state stations, SB, the army, Minsk city
  'datacenter\\.by', 'tvr\\.by', '[/.]sb\\.by', 'alfaradio\\.by', 'mil\\.by', '[/.]mk\\.by', 'minsknews\\.by', '[/.]ont\\.by',
  // China: CCTV, CGTN, CRI, CNR
  'cgtn', 'criturk', 'cctv', '[/.]cri\\.cn', '[/.]cnr\\.cn', 'albanianlive', 'xsbnrtv\\.cn', 'ub3pfplpqbktv', 'qingting\\.fm/live/4848\\b',
  // Iran, North Korea, Cuba, Venezuela, Nicaragua, Eritrea
  '[/.]irib\\b', 'presstv', 'parstoday', 'iranradio\\.ir', 'kcna', 'vok\\.rep\\.kp', 'koryo', 'intchoson',
  'radiorebelde\\.cu', 'radiohc\\.cu', 'prensa-latina', 'radiocubana\\.cu', 'icrt\\.cu', 'cadenagramonte', 'telesur', 'rnv\\.gob\\.ve', 'nuevaya\\.com\\.ni', 'radionicaragua\\.com\\.ni', 'eritreatv',
  // Vietnam (VOV news and world service), Laos, Afghanistan under the Taliban, Yemen under the Houthis
  'vov[145]\\.vov', 'vovworld', 'vov\\.vn/live/vov[145]\\b', 'vovlive/vov[145]', '[/.]lnr\\.org\\.la', '[/.]rta\\.af', '23\\.81\\.35\\.187:8054', 'sanaaradio', 'pbmhbvxs', 'samyemen', 'mixlr\\.com/channel/kijwr',
  // Hate and armed groups: neo-Nazi, Iron Guard and antisemitic radio, Hezbollah
  'radioalbion', 'nationalvanguard\\.org', 'biocentric\\.org', 'eurofolkradio', 'radiosoapbox\\.com:8020', 'szentkorona', 'szkrcast', 'radiocamarad', '93\\.115\\.53\\.175', 'republicbroadcasting', 'proxy/rbn/', 'alnour\\.com\\.lb', 'itworkscdn\\.com:9066',
  // Made-up news and conspiracies: Infowars, Rense, Slobodny vysielac and the like
  'infowars', 'alexjones', 'freeworldnews', 'bahamatel\\.net:7038', 'rense(radio|archives)', 'ac09707276d304c1d6d71994d1823ba6', 'k75y6e0k4ehvv', '67\\.225\\.254\\.37', 's9\\.voscast\\.com:9310', 'gsradio\\.net',
  '[/.]revolution\\.radio', 'autopo\\.st:233[26]/', 'slobodnyvysielac', 'infovojna', 'vysielanie\\.online', '159\\.69\\.219\\.5:8010', 'svobodny-vysilac', 'KCXL', 'avrn\\.tv', 'patriotradioclassics', 'conspiracyradio\\.net', 'sqxkmtks1d5tv', 'kstartalkradio', 'kingdomstarradio', 'aftermath\\.fm', 'behindthesch3m3s',
].join('|'), 'i');
// The same programmes on servers of others. Only for these countries, or none: MDR Sputnik is a German youth station.
const NAMED = /(?<!старый )маяк|вести[\s.-]*(фм|fm)|vesti[\s.-]*fm|mayak|радио росси|radio (rossi|of russia)|(sputnik|спутник).*(news|новост|radio|радио)|(radio|радио) (sputnik|спутник)|звезда(?!т)|zvezda|соловь[её]в|solov[iy]?[eo]v|комсомольская правда|говорит москва|известия|царьград|patriot|патриот|военные марши|радио (крым|беларусь)|новоросси|радио [дл]нр(?![а-яё])|^(радио )?вера(?![а-яё])/i;
const NEAR = new Set(['RU', 'BY', 'UA', '']);
// Where news is only what the government allows, any news station is out, except those of the exiled and free press.
const CLOSED = new Set(['RU', 'BY', 'CN', 'KP', 'ER', 'TM']), NEWS = /\bnews\b|politic|новост|политик|information|新闻|新聞/i;
// The general stations of Chinese towns and regions: the party's news, whatever the name says. Their music and traffic stations stay.
const PARTY = /综合|人民广播电台|(?<!韩国)国际广播|兵团之声|党员|新疆.+语广播|藏语/, MUSIC = /音乐|交通/;
const FREE = /tvrain|echofm|rferl|rfe-ingest|svaboda|svoboda|krymr|racyja|euroradio|vaticannews|infomaniak|rfi\.fr|bbc|voanews|dw\.com|iranintl|iraninternational/i;

export function blocked(r) {
  const at = [r.url, r.url_resolved, r.homepage].join(' '), cc = r.countrycode || '';
  if (FREE.test(at)) return false;
  return FROM.test(at) || cc === 'KP' || (NEAR.has(cc) && NAMED.test((r.name || '').normalize('NFC')))
    || (CLOSED.has(cc) && NEWS.test(`${r.name} ${r.tags}`))
    || (cc === 'CN' && PARTY.test(r.name) && !MUSIC.test(r.name));
}
// One kept on a device from before: only its name, country and address are known.
export const blockedKept = (s) => blocked({ name: s.name, countrycode: s.cc, url: (s.streams ?? []).join(' '), tags: s.about });
