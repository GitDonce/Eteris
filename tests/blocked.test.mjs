import test from 'node:test';
import assert from 'node:assert/strict';
import { blocked, blockedKept } from '../src/data/blocked.js';
import local from '../src/data/stations.json' with { type: 'json' };
const r = (countrycode, name, url, homepage = '', tags = '') => ({ countrycode, name, url, url_resolved: url, homepage, tags });

test('banned broadcasters are hidden, whatever they call themselves and wherever they say they are', () => {
  for (const s of [
    r('RU', 'Вести FM', 'https://icecast-vgtrk.cdnvideo.ru/vestifm_mp3_192kbps'), r('KZ', 'Astana Fm', 'https://icecast.vgtrk.cdnvideo.ru/vestifm_aac_64kbps', 'https://astanafm.kz/'),
    r('TR', 'RS FM', 'https://icecast-rian.cdnvideo.ru/voicestm'), r('DE', 'RT Deutsch', 'https://rt-ger.rttv.com/dvr/rtdeutsch/playlist.m3u8'), r('RU', 'Соловьёв FM', 'https://a.example/live'),
    r('RU', 'Радио Маяк Кострома 100.9 FM', 'https://46.42.5.109/'), r('UA', 'Комета', 'https://donetsk.kometa.fm:8000/live'), r('RU', 'Радио Крым', 'https://fm.1tvcrimea.ru:19000/stream.mp3'),
    r('BY', 'Радио Брест', 'https://stream2.datacenter.by/trkbrest'), r('KE', 'CRI Nairobi FM91.9', 'https://sk.cri.cn/kenya.m3u8'), r('IR', 'ParsToday Radio English', 'https://live4.presstv.ir/irib/irib8/playlist.m3u8'),
    r('KP', 'Pyongyang', 'https://listen7.myradio24.com/69366'), r('RU', 'Some station', 'https://a.example/x', '', 'news,talk'),
    r('', 'Вера - FM поток', 'https://radiovera.hostingradio.ru:8007/radiovera_128'), r('RU', 'Радио Вера', 'https://a.example/v'), r('', 'Радио ДНР', 'https://a.example/d'),
    r('GB', 'Radio Albion', 'https://stream.radioalbion.com/listen/radio_albion/radio.mp3'), r('US', 'National Alliance Radio Network', 'https://radio.biocentric.org/listen/national_alliance_radio_network/listen'), r('RO', 'Radio Camarad LIVE', 'https://93.115.53.175/live'), r('HU', 'Szent Korona Rádió', 'https://szkrcast.ddns.net/radio/8000/radio.mp3'), r('LB', 'Al Nour', 'http://audiostreaming.itworkscdn.com:9066/', 'http://www.alnour.com.lb/'),
    r('US', 'War Room', 'https://streams1.infowars.com/stream/4/'), r('SK', 'Slobodný vysielač', 'http://159.69.219.5:8010/mp3'), r('US', 'KCXL', 'https://crystalout.surfernetwork.com:8001/KCXL_MP3'), r('US', 'Rense', 'http://67.225.254.37:6266/'),
    r('RU', 'Милицейская волна НН', 'https://radiomv.hostingradio.ru:80/radiomv128.mp3'), r('RU', 'Радио Грозный', 'https://a.example/x', 'http://grozny.fm/'), r('UA', 'Sevastopol 102.0 FM', 'http://air.volna.top/SFM'), r('RU', 'Град Петров', 'http://stream.grad-petrov.ru:8093/aac'),
    r('VN', 'VOV5', 'https://audio-lss.vov.vn/live/vov5.m3u8'), r('AF', 'Radio Kabul', 'http://23.81.35.187:8054/stream'), r('US', '自由亚洲', 'https://stream.zeno.fm/ub3pfplpqbktv', 'http://www.xsbnrtv.cn/'), r('CN', '佛山综合广播', 'https://a.example/y'),
  ]) assert.ok(blocked(s), s.name);
});
test('those that only sound alike stay, and so does the free press', () => {
  for (const s of [
    r('DE', 'MDR SPUTNIK', 'https://mdr-284330-0.sslcast.mdr.de/mdr/284330/0/mp3/high/stream.mp3', 'https://www.sputnik.de/'), r('NL', 'Radio sputnik', 'https://radiosputnik.nl:8443/flac'), r('IE', 'RTÉ Radio 1', 'https://a.example/rte', 'https://www.rte.ie/radio'),
    r('KI', 'Radio Kiribati 1440 kHz', 'https://a.example/k', 'https://en.wikipedia.org/wiki/Radio_Kiribati', 'news'), r('CZ', 'Крым.Реалии', 'https://rfe-ingest.akamaized.net/x', 'https://ru.krymr.com/', 'news'), r('RU', 'Дождь ТВ', 'https://wl.tvrain.tv/x', 'https://tvrain.tv/', 'news'),
    r('IR', 'Iran International', 'https://stream.radiojar.com/iintl_c', 'https://www.iranintl.com/', 'news'), r('PL', 'Białoruskie Radio Racja', 'https://air.racyja.com/r', 'https://www.racyja.com/', 'belarusian news'), r('BR', 'Rádio Marajoara', 'https://a.example/m', '', 'news'),
    r('BG', 'Радио „Епархийски глас“', 'https://radio.mitropolia-sofia.org:7610/stream', '', 'orthodox'), r('RU', 'Радио Orthodox-chants', 'http://orthodox-chants.ru:8000/128kb.m3u'), r('MX', '+Azul Radio (Veracruz)', 'https://miradiost.com/listen/azulradioveracruz/radio.mp3'), r('GR', 'Βέρα Βόλος', 'http://www.gointernet.gr:8003/', 'http://radiovera.gr/'), r('RU', 'Верасень', 'https://a.example/w'), r('RU', 'Radio Caprice - Art Rock', 'https://79.120.39.202/artrock', '', 'art rock'), r('UA', 'Радіо Культура', 'https://radio.ukr.radio/ur3-mp3', 'https://ukr.radio/'), r('RU', 'Звездатые Десятые', 'https://rr-10.hostingradio.ru/rr1096.aacp', '', 'поп-музыка'),
    r('DE', 'RadioMV Deutsch', 'https://stream.radiomv.com/german/stream.mp3', 'https://de.radiomv.com/'), r('DE', 'NDR 1 Radio MV', 'https://icecast.ndr.de/ndr/ndr1radiomv/schwerin/mp3/128/stream.mp3', 'https://www.ndr.de/radiomv'), r('ZA', 'SFM Streek Radio', 'http://capeant.antfarm.co.za:8000/SFM'), r('VN', 'VOV3', 'https://audio-lss.vov.vn/live/vov3.m3u8'), r('AF', 'Ariana FM', 'https://streams.radio.co/sa3345aaa8/listen', 'https://ariana.fm/'),
    r('CN', 'KBS韩国国际广播电台', 'https://a.example/k'), r('CN', '赣州交通音乐广播', 'https://a.example/g'), r('US', 'The Ultimate Art Bell', 'http://stream.willstare.com:8450/', '', 'conspiracy theories,paranormal'), r('BA', 'Radio Slobodna Evropa', 'https://a.example/s', 'https://www.slobodnaevropa.org/'), r('CH', 'Kontrafunk', 'https://a.example/f', 'https://kontrafunk.radio/'),
  ]) assert.ok(!blocked(s), s.name);
  for (const s of local) assert.ok(!blocked({ name: s.name, countrycode: 'LT', url: s.streams.join(' ') }), s.name);
});
test('one saved on a device before is hidden too', () => {
  assert.ok(blockedKept({ name: 'Вести FM', cc: 'RU', about: 'Naujienos', streams: ['https://icecast-vgtrk.cdnvideo.ru/vestifm'] }));
  assert.ok(!blockedKept({ name: 'FIP', cc: 'FR', about: 'Music', streams: ['https://stream.radiofrance.fr/fip/fip.m3u8'] }));
});
