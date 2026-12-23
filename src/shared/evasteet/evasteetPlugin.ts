/**
 * Vite-liitännäinen: kirjoittaa evästeluvan (lupa.ts) index.html:n merkin <!-- LV-EVASTEET --> kohdalle ennen kaikkia mittauksia.
 *
 * Käyttö vite.config.ts:ssä:
 *   import { evasteet } from './src/shared/evasteet/evasteetPlugin';
 *   import { EVASTEET } from './src/evasteasetukset';
 *   plugins: [evasteet(EVASTEET), …]
 *
 * Rakennus kaatuu, jos merkki puuttuu: ilman lupaskriptiä sivusto ei mittaisi mitään eikä kysyisi lupaa.
 */
import type { Plugin } from 'vite';
import type { Evasteasetukset } from './asetukset';
import { lupaskripti, type Skriptiasetukset } from './lupa';

/** Skriptien osoitteet. Sivun koodiin menevät vain sivuston omat palvelut, joten koodista näkee, mitä sivusto mittaa. */
function palvelut(p: Evasteasetukset['palvelut']): Skriptiasetukset['palvelut'] {
  const o: Skriptiasetukset['palvelut'] = {};
  if (p.googleAnalytics) o.ga = { id: p.googleAnalytics, src: `https://www.googletagmanager.com/gtag/js?id=${p.googleAnalytics}` };
  if (p.clarity) o.clarity = { id: p.clarity, src: `https://www.clarity.ms/tag/${p.clarity}` };
  if (p.metaPikseli) o.meta = { id: p.metaPikseli, src: 'https://connect.facebook.net/en_US/fbevents.js' };
  if (p.getYourGuide) o.gyg = { id: p.getYourGuide, src: 'https://widget.getyourguide.com/dist/pa.umd.production.min.js' };
  return o;
}

export const MERKKI = '<!-- LV-EVASTEET -->';

export function lupaHtml(a: Evasteasetukset): string {
  const s: Skriptiasetukset = { avain: a.avain, ryhmat: a.ryhmat.map((r) => r.tunnus), kysymys: a.kysymys ?? 1, domain: a.domain, omatSivunaytot: !!a.omatSivunaytot, palvelut: palvelut(a.palvelut) };
  const koodi = lupaskripti.toString();
  // Kääntäjän omat apufunktiot tai tuonnit eivät ole olemassa sivulla, jonne koodi kirjoitetaan sellaisenaan.
  if (/<\/script|\b__[a-z]+\w*\(|\bimport\b|\brequire\(/i.test(koodi)) throw new Error('lv-evasteet: lupa.ts ei ole itsenäinen, tarkista ulkopuoliset viittaukset');
  return `<script>(${koodi})(${JSON.stringify(s).replace(/</g, '\\u003c')});</script>`;
}

export function evasteet(asetukset: Evasteasetukset): Plugin {
  return {
    name: 'lv-evasteet',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        if (html.split(MERKKI).length !== 2) throw new Error(`lv-evasteet: index.html:ssä pitää olla tasan yksi merkki ${MERKKI}`);
        return html.replace(MERKKI, () => lupaHtml(asetukset));
      },
    },
  };
}
