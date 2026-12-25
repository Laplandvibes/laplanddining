/**
 * Uutiskortin tekstit: otsikko aina kahdelle riville ja johdanto kolmelle (NewsCard.tsx).
 *
 * Sama tapa kuin laplandvibes.comin juttukortissa (hub bec134cd: src/lib/cardTitle.ts ja cardDek.ts, Vesa 23.12.2026: "kaikki
 * pitää olla suhteessa muihin juttuihin tasapainossa"). Otsikon rivijako lasketaan tekstistä ja kirjasimen omista
 * merkkileveyksistä, ei selaimessa. Kortti saa pidemmän rivin leveyden (--rivi, em) ja CSS sovittaa koon siihen, joten
 * otsikko ei mene kolmelle riville eikä katkea kolmeen pisteeseen millään leveydellä.
 */
import { fraasit } from '../shared/cjk/fraasit';

/** Schibsted Grotesk Boldin merkkileveydet, 1/1000 em. */
const LEVEYDET: [number, string][] = [
  [210, ' '], [221, '\''], [251, '¦'], [283, '|!¡¹'], [292, 'iìíîïĩīĭįı,‘’'], [304, ';lĺļłjĵ.:·'], [329, 'ľ'], [348, '()'], [362, '}{[]'],
  [380, 'ftţŧ'], [390, '²³'], [406, '"1*'], [426, 'ťIÌÍÎÏĨĪĬĮİ'], [458, 'ŀrŕŗř'], [463, 'º°-'], [487, '/\\ª'], [500, '_`¨¯´¸–'], [542, '¢“”„«»zźżž'],
  [544, 'sśŝşš'], [568, '?¿7'], [589, 'LgĝğġģĳĹĻĽŁcçðćĉċčFJĴ'], [606, 'aàáâãäåāăą2eèéêëēĕėęě$3hvĥħEÈÉÊËĒĔĖĘĚx'],
  [617, 'kķĸyýÿŷoòóôõöøōŏő8Ŀ569nuñùúûüńņňŋũūŭůűų'], [634, 'þ4d£đbpq0¥ZŹŻŽ'], [639, '+<=>^~¤¬±×ß÷µ§'], [648, 'SŚŜŞŠ'], [660, 'YÝŶŸ€'], [679, 'PÞB'],
  [695, 'RTŔŖŘŢŤŦ&'], [714, 'ďV'], [726, 'CÇĆĈĊČUÙÚÛÜŨŪŬŮŰŲ#KĶ'], [738, 'GĜĞĠĢXDÐĎĐAÀÁÂÃÄÅĀĂĄ'], [756, 'HĤĦ¶'], [768, 'NOQÑÒÓÔÕÖØŃŅŇŊŌŎŐ'],
  [812, 'ŉ¼'], [824, '©®…'], [849, '½'], [883, 'wŵ¾'], [921, '%mæ'], [922, '@'], [936, 'M'], [952, 'œ'], [970, 'Æ'], [1008, '—WŴ'], [1013, 'Ĳ'],
  [1119, 'Œ'],
];
const LEVEYS = new Map(LEVEYDET.flatMap(([w, merkit]) => [...merkit].map((m) => [m, w / 1000] as const)));
const CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
const HANGUL = /\p{Script=Hangul}/u;
const TAYSLEVEA = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\u3000-\u30ff\uff00-\uffef]/u; // myös ー ja ・, jotka eivät kuulu mihinkään kirjoitusjärjestelmään
/** Lihavan otsikon merkkiväli (news.css); japanissa, kiinassa ja koreassa sitä ei ole. */
const TIIVISTYS = 0.025;

/** Lihavan tekstin leveys em-yksiköinä. */
export function leveys(teksti: string): number {
  const tiivis = CJK.test(teksti) || HANGUL.test(teksti) ? 0 : TIIVISTYS;
  let em = 0;
  for (const m of teksti) em += (LEVEYS.get(m) ?? (TAYSLEVEA.test(m) ? 1 : HANGUL.test(m) ? 0.92 : m === '\u00a0' || m === '\u202f' ? 0.21 : 0.62)) - tiivis;
  return Math.max(0, em);
}

/** Johdannon leveys: tavallinen paino on lihavaa kapeampi eikä merkkejä ole tiivistetty. */
export function johdannonLeveys(teksti: string): number {
  return (leveys(teksti) + (CJK.test(teksti) || HANGUL.test(teksti) ? 0 : [...teksti].length * TIIVISTYS)) * 0.957;
}

/** Suomen pikkusanat kuuluvat edelliseen sanaan: rivi ei ala "on" tai "ja". */
const FI_EDELLISEEN = /^(?:on|oli|ja|tai|eli|vai)$/;
/** Lyhyt sana, joka kuuluu seuraavaan: "in / Lapland", "der / Winter". */
const SEURAAVAAN = /^(?:\p{Ll}{1,3}|[dl]['’])$/u;
/** "29.–30.", "2027": luku pysyy seuraavan sanan kanssa. Vuosi ja piste päättää virkkeen ("Lappiin 2026. / Hinta"). */
const LUKU = /\d[.,]?$/;
const VUOSI = /^\d{4}(?!\d)/;
/** Kuukausi ja päivä samalla rivillä: "12月 23日", "12월 23일". */
const KUUKAUSI = /\d[月월]$/;
/** Kaksiosainen nimi samalla rivillä: "Arctic Circle", "Reino Unido". Saksassa jokainen substantiivi alkaa isolla. */
const nimi = (a: string, b: string, kieli: string) => kieli !== 'de' && /^\p{Lu}[\p{L}'’]*$/u.test(a) && /^\p{Lu}/u.test(b);

/** Japanin yhdyssana ("クリスマスソング") ja kiinan prepositio ("从北极圈") pysyvät koossa. */
const CJK_KOOSSA = (a: string, b: string) => (/[\p{Script=Katakana}ー]$/u.test(a) && /^\p{Script=Katakana}/u.test(b) ? 5 : /[从在往向和与]$/.test(a) ? 3 : 0);

/** Otsikko kahdeksi riviksi. `em` = pidemmän rivin leveys, `vali` = mikä rivien välissä on tekstissä. */
export function otsikkorivit(otsikko: string, kieli: string): { rivit: string[]; vali: string; em: number } {
  const t = otsikko.trim(), cjk = CJK.test(t), vali = cjk ? '' : ' ';
  const palat = cjk ? fraasit(t) : t.split(' ');
  let paras = { rivit: [t], em: leveys(t), hinta: Infinity };
  for (let i = 1; i < palat.length; i++) {
    const rivit = [palat.slice(0, i).join(vali).trim(), palat.slice(i).join(vali).trim()];
    const [a, b] = rivit.map(leveys), em = Math.max(a, b), viime = palat[i - 1];
    // Virkkeen loppu on luontevin raja, kun kumpikaan rivi ei jää lyhyeksi ("Kaamos." ei jää yksin).
    const virke = /[.?!。？！]$/.test(viime) && (!/\d\.$/.test(viime) || VUOSI.test(viime)) && em <= 17.5 && Math.min(a, b) >= 0.4 * em;
    const pikku = kieli === 'fi' && FI_EDELLISEEN.test(viime);
    const irti = KUUKAUSI.test(viime) || (VUOSI.test(palat[i]) && !/[\p{P}]$/u.test(viime)) || (!cjk && LUKU.test(viime)) ? 4
      : cjk ? CJK_KOOSSA(viime, palat[i]) : (kieli === 'fi' && FI_EDELLISEEN.test(palat[i])) || nimi(viime, palat[i], kieli) ? 3 : !pikku && SEURAAVAAN.test(viime) ? 2 : 0;
    const hinta = virke ? 0 : em + irti;
    if (hinta < paras.hinta) paras = { rivit, em, hinta };
  }
  return { rivit: paras.rivit, vali, em: paras.em };
}

const VIRKKEEN_LOPPU = /[.!?。！？]["”»’']?$/u;
const LUKUSANA = /^[^\p{L}]*\d[^\p{L}]*$/u;
const LYHYT = /^\p{Ll}{1,3}$/u;
const LOPPUMERKIT = /[\s,;:–—\-(„“"«「『（、，；：\u2060]+$/u;

/** Teksti kohtaan `loppu` asti (kolmannen rivin loppu), viimeiseen kokonaiseen sanaan. Ei lopu lukuun eikä pikkusanaan. */
export function katkaise(teksti: string, loppu: number, kieli: string): string {
  if (loppu >= teksti.length) return teksti;
  if (CJK.test(teksti)) {
    let k = loppu;
    if ('Segmenter' in Intl) {
      k = 0;
      for (const s of new Intl.Segmenter(kieli, { granularity: 'word' }).segment(teksti)) {
        if (s.index + s.segment.length > loppu) break;
        k = s.index + s.segment.length;
      }
    }
    const alku = teksti.slice(0, k).trimEnd();
    return VIRKKEEN_LOPPU.test(alku) ? alku : `${alku.replace(LOPPUMERKIT, '')}…`;
  }
  let alku = teksti.slice(0, loppu);
  if (!/\s/.test(teksti[loppu]) && !/\s$/.test(alku)) alku = alku.slice(0, Math.max(0, alku.search(/\s\S*$/)));
  alku = alku.trimEnd();
  if (VIRKKEEN_LOPPU.test(alku) && !LUKUSANA.test(alku.slice(alku.search(/\S+$/)))) return alku;
  for (;;) {
    alku = alku.replace(LOPPUMERKIT, '');
    const k = alku.search(/\S+$/), viime = alku.slice(k);
    if (k <= 0 || !(LUKUSANA.test(viime) || LYHYT.test(viime))) break;
    alku = alku.slice(0, k).trimEnd();
  }
  return `${alku}…`;
}

/** Uuden virkkeen yksi tai kaksi sanaa ennen kolmea pistettä ("Versionen. Das…") pois: kohta, johon edellinen virke päättyy, tai -1. */
export function edellinenVirke(katkaistu: string): number {
  const m = /^(.*[\p{L}\p{N}\u201d\u2019)][.!?])\s+(\S+(?:\s\S+)?)…$/su.exec(katkaistu);
  return m && !/(?:^|[\s–-])\d{1,3}\.$/.test(m[1]) ? m[1].length : -1;
}

/** Näyttää johdannosta kolme riviä: pidempi teksti päättyy kokonaiseen sanaan, ei keskelle sanaa tai päivämäärää. */
export function sovitaJohdanto(p: HTMLElement, teksti: string, kieli: string): void {
  p.textContent = teksti;
  p.classList.add('nw-card-dek-mitta'); // ilman kolmen rivin rajaa jokaisella merkillä on paikka
  const solmu = p.firstChild, r = document.createRange(), tyyli = getComputedStyle(p), laatikko = p.getBoundingClientRect();
  const raja = laatikko.top + parseFloat(tyyli.lineHeight) * 3 - 2;
  const kohta = (n: number) => { r.setStart(solmu!, n); r.setEnd(solmu!, n + 1); return r.getBoundingClientRect(); };
  const mahtuu = (n: number) => { const k = kohta(n); return k.top + k.height / 2 < raja; };
  let tulos = teksti;
  if (solmu && teksti && !mahtuu(teksti.length - 1)) {
    let a = 0, b = teksti.length - 1; // ensimmäinen merkki kolmannen rivin alla
    while (a < b) { const k = (a + b) >> 1; if (mahtuu(k)) a = k + 1; else b = k; }
    // Kolmelle pisteelle jätetään tila rivin loppuun.
    const reuna = laatikko.right - parseFloat(tyyli.fontSize);
    while (a > 1 && kohta(a - 1).right > reuna && mahtuu(a - 1)) a--;
    tulos = katkaise(teksti, a, kieli);
    // Edellisen virkkeen loppuun vain, kun sekin on kolmannella rivillä: rivejä on aina kolme.
    const virke = edellinenVirke(tulos), kolmas = raja - parseFloat(tyyli.lineHeight);
    if (virke > 0) { const k = kohta(virke - 1); if (k.top + k.height / 2 > kolmas) tulos = teksti.slice(0, virke); }
  }
  p.classList.remove('nw-card-dek-mitta');
  if (tulos !== teksti) p.textContent = tulos;
}
