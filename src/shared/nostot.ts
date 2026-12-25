/**
 * Sivulle nousevien pyyntöjen yhteiset säännöt: sovelluskortti (appPromo/AppPromo.tsx, AppPromoNudge) ja
 * uutiskirjeikkuna (NewsletterPopup.tsx). Hero 25.12.2026.
 *
 * 1. Vieritysehto lasketaan vain lukijan omasta vierityksestä. Linkki sivun osioon hyppää suoraan puolivälin ohi, ja
 *    ennen kortti tai ikkuna nousi heti perille tultua (mitattu stayinlaplandissa 25.12.2026).
 * 2. Kortti ja ikkuna eivät näy päällekkäin eivätkä heti peräkkäin: väliin jää vähintään VALI_MS.
 * Aikaehdot (kortti 45 s, ikkuna 90 s) eivät muutu.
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
