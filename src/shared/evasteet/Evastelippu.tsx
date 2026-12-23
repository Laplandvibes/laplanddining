import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { Evasteasetukset, Kieli } from './asetukset';
import type { Lippu, Nakyma } from './lippu';

const KIELET: Record<string, Kieli> = { fi: 'fi', de: 'de', ja: 'ja', es: 'es', br: 'pt-BR', cn: 'zh-CN', kr: 'ko', fr: 'fr', it: 'it', nl: 'nl', sv: 'sv' };

/** Kutsuu, kun sivu on latautunut ja asettunut: lippu ei hidasta sivun avautumista, ja vapaa reuna mitataan valmiista sivusta. */
function kunSivuValmis(aja: () => void): () => void {
  let ajastin = 0, yrityksia = 0;
  const odota = () => {
    // pääotsikkoa odotetaan enintään 8 s ja alempia osioita enintään 2,4 s
    if ((!document.querySelector('h1') && yrityksia < 40) || (document.querySelectorAll('h2').length < 4 && yrityksia < 12)) {
      yrityksia++;
      ajastin = window.setTimeout(odota, 200);
    } else ajastin = window.setTimeout(aja, 700);
  };
  if (document.readyState === 'complete') odota(); else window.addEventListener('load', odota, { once: true });
  return () => { window.clearTimeout(ajastin); window.removeEventListener('load', odota); };
}

/**
 * Evästelippu: kysyy luvan kävijältä, joka ei ole vastannut, ja avaa asetukset uudelleen alaosan evästelinkistä ja evästekäytännön
 * napista. Yhteinen koko verkostolle, sivuston omat asiat ovat tiedostossa src/evasteasetukset.ts. Lippu itse (lippu.ts) haetaan vasta,
 * kun sitä tarvitaan, joten jo vastanneelle kävijälle se ei maksa mitään.
 */
export default function Evastelippu({ asetukset, kieli }: { asetukset: Evasteasetukset; /** Oletus: osoitteen kielietuliite. */ kieli?: Kieli }) {
  const { pathname } = useLocation();
  const siirry = useNavigate();
  const osa = pathname.split('/')[1] ?? '';
  const nyt = { kieli: kieli ?? KIELET[osa] ?? 'en', kaytanto: `${KIELET[osa] ? `/${osa}` : ''}${asetukset.kaytanto.replace(/\/$/, '')}/`, siirry };
  const tiedot = useRef(nyt);
  const lippu = useRef<Lippu | null>(null);

  useEffect(() => {
    tiedot.current = nyt;
    lippu.current?.paivita(nyt.kieli, nyt.kaytanto);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nyt.kieli, nyt.kaytanto, pathname, siirry]);

  useEffect(() => {
    const lupa = window.lvLupa;
    if (!lupa) return;
    let poissa = false;
    const avaa = async (nakyma: Nakyma, avaaja: HTMLElement | null) => {
      try {
        const { nostaLippu } = await import('./lippu');
        if (poissa || (nakyma === 'kysymys' && lupa.tila())) return;
        if (lippu.current) { lippu.current.nayta(nakyma, avaaja); return; }
        lippu.current = nostaLippu({
          kieli: tiedot.current.kieli, kaytanto: tiedot.current.kaytanto, ryhmat: asetukset.ryhmat, nakyma, avaaja, tila: lupa.tila(),
          vastaa: (valinta) => { lupa.tallenna(valinta); },
          siirry: (osoite) => { void tiedot.current.siirry(osoite); },
          suljettiin: () => { lippu.current = null; },
        });
      } catch (virhe) { // lippua ei saatu haettua (verkko poikki tai uusi julkaisu): asetukset löytyvät evästekäytännön sivulta
        console.error('Evästelippu ei avautunut', virhe);
        if (!poissa && nakyma === 'asetukset') void tiedot.current.siirry(tiedot.current.kaytanto);
      }
    };
    const lopetaOdotus = lupa.tila() ? undefined : kunSivuValmis(() => { void avaa('kysymys', null); });
    const avaaAsetukset = (e: Event, avaaja: HTMLElement | null) => { // preventDefault kertoo pyytäjälle, että sivustolla on tämä lippu
      e.preventDefault();
      lopetaOdotus?.();
      void avaa('asetukset', avaaja);
    };
    const pyynto = (e: Event) => avaaAsetukset(e, (e as CustomEvent<HTMLElement | null>).detail);
    // Alaosan linkki evästekäytäntöön avaa asetukset samalla sivulla, ja niistä pääsee käytäntöön. Uuteen välilehteen avattuna ja ilman
    // JavaScriptiä se on tavallinen linkki. Kuuntelu on täällä, jotta kaikille sama alaosa (Footer.tsx) pysyy ennallaan.
    const alaosasta = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const linkki = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('footer a[href]');
      if (!linkki || linkki.host !== window.location.host) return;
      const [, alku, ...loput] = linkki.pathname.split('/');
      if ((KIELET[alku] ? `/${loput.join('/')}` : linkki.pathname).replace(/\/$/, '') === asetukset.kaytanto.replace(/\/$/, '')) avaaAsetukset(e, linkki);
    };
    const vastattu = () => { if (lupa.tila()) lippu.current?.sulje(); };
    window.addEventListener('lv-evasteet-avaa', pyynto);
    window.addEventListener('lv-consent-change', vastattu);
    document.addEventListener('click', alaosasta, true);
    return () => {
      poissa = true;
      lopetaOdotus?.();
      window.removeEventListener('lv-evasteet-avaa', pyynto);
      window.removeEventListener('lv-consent-change', vastattu);
      document.removeEventListener('click', alaosasta, true);
      lippu.current?.pois();
    };
  }, [asetukset]);

  return null;
}
