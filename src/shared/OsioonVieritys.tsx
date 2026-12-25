import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SYOTTEET = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
/** Näin kauan odotetaan, että osio ilmestyy sivulle (hidas yhteys lataa alasivun koodin vasta napautuksen jälkeen). */
const ODOTUS_MS = 15_000;
/** Näin kauan kohtaa korjataan vielä osion löydyttyä, kun kuvat ja mainospaikat latautuvat sen yläpuolelle. */
const KORJAUS_MS = 3_000;

const osionTunnus = (hash: string): string => {
  try { return decodeURIComponent(hash.slice(1)); } catch { return hash.slice(1); }
};

/**
 * Vie osoitteen #osioon, kun selain ei tee sitä itse. React Routerin linkki vaihtaa vain osoitteen, ja toiselta
 * sivulta tultaessa osiot piirtyvät vasta latauksen jälkeen, joten lukija jäi sivun alkuun. Mitattu 25.12.2026
 * neljällä sivustolla (Shared/verkosto-kuntoon/OSIOLINKIT-20261225.md). Alkuperäinen: laplandstore 35e7216.
 *
 * Käyttö: kerran App.tsx:ssä, heti <ScrollToTop /> -osan JÄLKEEN. Kiinteän yläpalkin korkeus tulee sivuston
 * omasta CSS:stä (scroll-margin-top osiolle). Kohta tarkistetaan uudelleen, kun sivun korkeus muuttuu, kunnes
 * aika loppuu tai lukija itse vierittää, koskee tai painaa näppäintä.
 */
export default function OsioonVieritys() {
  const { hash, key } = useLocation();

  useEffect(() => {
    if (hash.length < 2) return;
    const tunnus = osionTunnus(hash);
    let viety = false;
    let ajastin = 0;
    const vie = () => {
      const osio = document.getElementById(tunnus);
      if (!osio) return;
      osio.scrollIntoView({ block: 'start', behavior: viety ? 'instant' : 'auto' });
      if (viety) return;
      viety = true;
      window.clearTimeout(ajastin);
      ajastin = window.setTimeout(lopeta, KORJAUS_MS);
    };
    const korkeus = new ResizeObserver(vie);
    const lopeta = () => {
      korkeus.disconnect();
      window.clearTimeout(ajastin);
      SYOTTEET.forEach((s) => window.removeEventListener(s, lopeta));
    };
    ajastin = window.setTimeout(lopeta, ODOTUS_MS);
    SYOTTEET.forEach((s) => window.addEventListener(s, lopeta, { passive: true }));
    // Tarkkailija kutsuu vie-funktion heti kerran, joten ensimmäistä kutsua ei tarvita erikseen.
    korkeus.observe(document.body);
    return lopeta;
  }, [hash, key]);

  return null;
}
