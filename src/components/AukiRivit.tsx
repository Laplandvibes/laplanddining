import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLocale } from '../i18n/useLocale';
import { lajiTeksti, type Restaurant } from '../data/restaurants';
import { Nuoli } from './evOsat';
import { kello, tilaNyt, viikonpaivanNimi, type Tila } from './aukiolo/aukiolo';
import type { Aukiolot } from './aukiolo/useAukiolot';

export interface TilaRivi { r: Restaurant; tila: Tila | null }

/** Auki olevat ensin (pisimpään auki oleva ylimpänä), sitten kiinni olevat avautumisjärjestyksessä, lopuksi ne, joiden aukioloja ei tiedetä. */
export function tilat(lista: Restaurant[], a: Aukiolot): TilaRivi[] {
  const rivit = lista.map((r) => ({ r, tila: a.kuva && !a.juhla ? tilaNyt(a.kuva.places[r.googlePlaceId], a.kuva, a.nyt) : null }));
  // Ennen klo 5 päättyvä aukiolo kuuluu tätä päivää seuraavaan yöhön.
  const jarjestys = ({ tila }: TilaRivi): number => {
    if (!tila) return 1_000_000;
    if (tila.auki) return -(10_000 + (tila.kiinni === null ? 9_999 : tila.kiinni < 300 ? tila.kiinni + 1440 : tila.kiinni));
    return tila.avautuu ? tila.avautuu.paiva * 1440 + tila.avautuu.min : 99_999;
  };
  return a.kuva && !a.juhla ? rivit.sort((x, y) => jarjestys(x) - jarjestys(y)) : rivit;
}

export const aukiMaara = (rivit: TilaRivi[]): number => rivit.filter((x) => x.tila?.auki).length;

/** Ravintolat riveinä: nimi ja ruoka vasemmalla, oikealla onko auki ja mihin asti tai milloin avautuu. */
export default function AukiRivit({ rivit, maara = 4, polku, nimio }: { rivit: TilaRivi[]; maara?: number; polku: (r: Restaurant) => string; nimio?: string }) {
  const { t } = useTranslation('pages');
  const { locale } = useLocale();
  const h = (k: string, o?: Record<string, unknown>) => t(`home.heroCities.${k}`, o) as string;
  const avautuu = (a: { paiva: number; min: number }): string => {
    const time = kello(a.min, locale);
    if (a.paiva <= 0) return h('at', { time });
    if (a.paiva === 1) return h('tomorrowAt', { time });
    return h('dayAt', { day: viikonpaivanNimi(a.paiva, locale), time });
  };
  const nakyvat = rivit.slice(0, maara);
  const ensimmainenKiinni = nakyvat.findIndex((x) => x.tila && !x.tila.auki && x.tila.avautuu);
  return (
    <ul className="ld-aukirivit" aria-label={nimio} aria-live="polite">
      {nakyvat.map(({ r, tila }, i) => (
        <li key={r.slug}>
          {i === ensimmainenKiinni && <p className="ld-aukirivit-vali">{h('nextOpen')}</p>}
          <Link to={polku(r)}>
            <span className="ld-aukirivit-nimi">
              <b translate="no">{r.name}</b>
              <small>{lajiTeksti(r, locale)}</small>
            </span>
            {tila?.auki ? (
              <span className="ld-aukirivit-tila">
                <em className="ld-merkki ld-merkki--vihrea">{h('openNow')}</em>
                <small>{tila.kiinni === null ? t('kortti.ympariVuorokauden') : h('until', { time: kello(tila.kiinni, locale) })}</small>
              </span>
            ) : tila && !tila.auki && tila.avautuu ? (
              <span className="ld-aukirivit-tila"><small className="ld-aukirivit-aika">{avautuu(tila.avautuu)}</small></span>
            ) : tila ? (
              <span className="ld-aukirivit-tila"><em className="ld-merkki">{t('kortti.kiinni')}</em></span>
            ) : <Nuoli />}
          </Link>
        </li>
      ))}
    </ul>
  );
}
