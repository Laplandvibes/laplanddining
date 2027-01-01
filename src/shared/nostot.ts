/**
 * Sivulle nousevien pyyntöjen yhteiset säännöt: sovelluskortti (appPromo/AppPromo.tsx, AppPromoNudge) ja
 * uutiskirjeikkuna (NewsletterPopup.tsx). Hero 25.12.2026.
 *
 * 1. Vieritysehto lasketaan vain lukijan omasta vierityksestä. Linkki sivun osioon hyppää suoraan puolivälin ohi, ja
 *    ennen kortti tai ikkuna nousi heti perille tultua (mitattu stayinlaplandissa 25.12.2026).
 * 2. Kortti ja ikkuna eivät näy päällekkäin eivätkä heti peräkkäin: väliin jää vähintään VALI_MS.
 *
 * YKSI PYYNTÖ KÄYNTIÄ KOHTI (sääntö 148, Vesa 1.1.2027: "kun evästeet tuli ja hyväksyin, niin heti tuli uutiskirje"):
 * a) Kello ja vieritysehto alkavat vasta evästevalinnasta, ja sen jälkeen on vähintään RAUHA_MS rauhaa (kunRauhaOhi).
 * b) Yhdellä käynnillä näytetään joko kortti tai kirje, ei molempia (pyyntoTehty, merkitsePyynto; sessionStorage).
 *    Juttusivu on kirjeen paikka, muut sivut kortin (asetaKirjeVuoro). Ilman tätä kortti ehtisi aina ensin.
 * c) Kirje odottaa toista sivua tai jutun lukemista (kirjaaSivu, onJuttu). Ehdon soveltaa NewsletterPopup.tsx.
 * d) Ostamisen päällä ei nouse mitään (ostosivu). Sivusto lisää omat polkunsa: asetaOstosivut(/^\/shop\//).
 * f) Suljetun kirjeen paluu on NewsletterPopup.tsx:ssä. Suljettu sovelluskortti ei palaa.
 */
export type Nosto = 'sovellus' | 'kirje';

/** Näin pitkä tauko on aina kahden eri pyynnön välissä. */
export const VALI_MS = 30_000;

const viimeksi: Record<Nosto, number> = { sovellus: 0, kirje: 0 };

/** Kutsutaan, kun nosto avautuu ja kun se sulkeutuu. */
export const merkitseNosto = (kuka: Nosto): void => { viimeksi[kuka] = Date.now(); };

/** Montako millisekuntia tämän noston pitää vielä odottaa toisen jälkeen. 0 = saa näyttää. */
export const odotettava = (kuka: Nosto): number => {
  const toinen = viimeksi[kuka === 'sovellus' ? 'kirje' : 'sovellus'];
  return toinen ? Math.max(0, toinen + VALI_MS - Date.now()) : 0;
};

/* ── Sääntö 148 ─────────────────────────────────────────────────────────── */
export const RAUHA_MS = 60_000;
const RAUHA = 'lv_rauha_alku', PYYNTO = 'lv_pyynto', SIVUT = 'lv_sivut';

/** sessionStorage, ja jos selain estää sen, muisti tämän sivunlatauksen ajan. */
const muisti: Record<string, string> = {};
const lue = (k: string): string | null => { try { return sessionStorage.getItem(k) ?? muisti[k] ?? null; } catch { return muisti[k] ?? null; } };
const talleta = (k: string, v: string): void => { muisti[k] = v; try { sessionStorage.setItem(k, v); } catch { /* estetty tallennus */ } };
const unohda = (k: string): void => { delete muisti[k]; try { sessionStorage.removeItem(k); } catch { /* estetty tallennus */ } };

/** Onko kävijä vastannut evästeisiin? lvLupa = shared/evasteet/lupa.ts. Ilman sitä ratkaisee, näkyykö kysymys. */
export const valintaTehty = (): boolean => {
  const lupa = (window as unknown as { lvLupa?: { tila?: () => unknown } }).lvLupa;
  if (lupa?.tila && lupa.tila() === null) return false;
  return !document.querySelector('[data-lv-cookie-prompt]');
};

/** Montako millisekuntia rauhaa on jäljellä. Infinity = evästeisiin ei ole vielä vastattu. */
export const rauhaaJaljella = (): number => {
  if (!valintaTehty()) { unohda(RAUHA); return Infinity; }
  let alku = Number(lue(RAUHA));
  if (!alku) { alku = Date.now(); talleta(RAUHA, String(alku)); }
  return Math.max(0, alku + RAUHA_MS - Date.now());
};

/** Kutsuu `aja` kerran, kun evästevalinnasta on RAUHA_MS. Palauttaa siivousfunktion. */
export function kunRauhaOhi(aja: () => void): () => void {
  let ajastin: ReturnType<typeof setTimeout> | undefined;
  const pois = () => { clearTimeout(ajastin); window.removeEventListener('lv-consent-change', tarkista); };
  function tarkista() {
    clearTimeout(ajastin);
    const jaljella = rauhaaJaljella();
    if (jaljella === 0) { pois(); aja(); return; }
    ajastin = setTimeout(tarkista, Number.isFinite(jaljella) ? jaljella + 20 : 1000);
  }
  window.addEventListener('lv-consent-change', tarkista);
  tarkista();
  return pois;
}

/** Mikä pyyntö on jo näytetty tällä käynnillä? */
export const pyyntoTehty = (): Nosto | null => lue(PYYNTO) as Nosto | null;
/** Kutsutaan, kun kävijä oikeasti näkee pyynnön. */
export const merkitsePyynto = (kuka: Nosto): void => { if (!pyyntoTehty()) talleta(PYYNTO, kuka); };

/** Polku ilman kielitunnusta ja lopun kauttaviivaa: kielen vaihto ei ole uusi sivu. */
const paljas = (polku: string): string => polku.replace(/^\/(?:fi|de|ja|es|br|cn|kr|fr|it|nl|sv)(?=\/|$)/, '').replace(/\/+$/, '') || '/';
/** Kirjaa sivun ja palauttaa, monesko eri sivu tällä käynnillä on. */
export const kirjaaSivu = (polku: string): number => {
  const sivut = (lue(SIVUT) ?? '').split(' ').filter(Boolean), p = paljas(polku);
  if (!sivut.includes(p)) { sivut.push(p); talleta(SIVUT, sivut.slice(-20).join(' ')); }
  return sivut.length;
};

/** Juttu eli luettava sivu: uutinen, blogi tai opas. */
export const onJuttu = (polku: string): boolean => /\/(?:news|blog|articles?|stories|guides?)\/[^/]+/.test(paljas(polku)) || Boolean(document.querySelector('main article[data-lv-juttu]'));

const OSTO = /\/(?:book(?:ing)?|cart|basket|checkout|order|payment|search|contact|apply|thank-you|thanks)(?:\/|$)/;
let omatOstosivut: RegExp | null = null;
/** Sivuston omat ostosivut, polku ilman kielitunnusta. Kutsutaan kerran sivuston omassa osassa. */
export const asetaOstosivut = (polut: RegExp): void => { omatOstosivut = polut; };
export const ostosivu = (polku: string): boolean => { const p = paljas(polku); return OSTO.test(p) || Boolean(omatOstosivut?.test(p)); };

let vuoro: (() => boolean) | null = null;
/** NewsletterPopup kertoo, kuuluuko tämä sivu kirjeelle. null = ei kuulu (kirje on suljettu, tilattu tai estetty). */
export const asetaKirjeVuoro = (f: (() => boolean) | null): void => { vuoro = f; };
export const kirjeVuorossa = (): boolean => vuoro?.() ?? false;

let korttiTulossa = false;
/** Sovelluskortti kertoo, että se on vielä tulossa tällä käynnillä. Silloin kirje aukeaa vain juttusivulla. */
export const asetaKortinVuoro = (tulossa: boolean): void => { korttiTulossa = tulossa; };
export const kortinVuorossa = (): boolean => korttiTulossa;

const VIERITYSNAPPAIMET = new Set(['PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'End', 'Home', ' ']);

/**
 * Kutsuu `kunVierii`-funktiota vain, kun lukija on itse vierittänyt: rulla, sormi, näppäin tai vierityspalkki. Jokainen
 * klikkaus ja selaimen takaisin-nappi nollaa tiedon, koska niistä voi seurata hyppy. Palauttaa siivousfunktion.
 */
export function seuraaOmaaVieritysta(kunVierii: () => void): () => void {
  let oma = false;
  const kylla = () => { oma = true; };
  const ei = () => { oma = false; };
  const nappain = (e: KeyboardEvent) => { if (VIERITYSNAPPAIMET.has(e.key)) oma = true; };
  // Vierityspalkki on sisällön oikealla puolella. Hiiren keskinappi käynnistää selaimen oman vierityksen.
  const osoitin = (e: PointerEvent) => { if (e.button === 1 || e.clientX >= document.documentElement.clientWidth) oma = true; };
  const vieritys = () => { if (oma) kunVierii(); };
  const asetus = { passive: true, capture: true } as const;
  window.addEventListener('wheel', kylla, asetus);
  window.addEventListener('touchmove', kylla, asetus);
  window.addEventListener('keydown', nappain, asetus);
  window.addEventListener('pointerdown', osoitin, asetus);
  window.addEventListener('click', ei, asetus);
  window.addEventListener('popstate', ei);
  window.addEventListener('scroll', vieritys, { passive: true });
  return () => {
    window.removeEventListener('wheel', kylla, asetus);
    window.removeEventListener('touchmove', kylla, asetus);
    window.removeEventListener('keydown', nappain, asetus);
    window.removeEventListener('pointerdown', osoitin, asetus);
    window.removeEventListener('click', ei, asetus);
    window.removeEventListener('popstate', ei);
    window.removeEventListener('scroll', vieritys);
  };
}
