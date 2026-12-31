import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLocale } from '../../i18n/useLocale';
import AffiliateCTA from '../AffiliateCTA';
import AukiRivit, { aukiMaara, tilat } from '../AukiRivit';
import { useAukiolot } from '../aukiolo/useAukiolot';
import { paivays } from '../aukiolo/aukiolo';
import { ilmanNuolta, Nuoli } from '../evOsat';
import { isSummerSeason, kuva, seasonal } from '../../data/images';
import { imageAlt } from '../../data/imageAlts';
import { DINING_CITIES, majoituspaikka, restaurantsForCity } from '../../data/diningCities';
import { JUHLAPYHA_TEKSTI } from '../../shared/openNow/juhlapyhat';

/**
 * Etusivun aloitus "Minne syömään?": valitse paikkakunta ja näe, mitkä sen ravintoloista ovat auki juuri nyt. Valinta ja vastaus ovat
 * samassa kortissa jo ensimmäisellä ruudulla (SAANNOT 4–9, 48, 111). Uusi ilme 25.12.2026, sisältö ja tiedot kuten 8.12.2026.
 *
 * Aukiolot tulevat osoitteesta /api/ravintolat-nyt (appin viikoittainen tilannekuva), eikä mitään haeta Googlesta kävijän avatessa sivun.
 * Ravintola, jonka aukioloja tilannekuva ei tunne, näkyy listassa ilman merkkiä: tietoa ei arvata. Valikossa on kaikki 14 paikkakuntasivua,
 * ja auki olevien määrä vain silloin, kun vähintään yksi tiedetty on auki. Juhlapyhänä auki ja kiinni -merkkejä ei näytetä, koska
 * tavallinen aika ei silloin pidä paikkaansa (shared/openNow/juhlapyhat.ts).
 */
export const HERO = seasonal('commons/kemi-meripuisto-pavilion-winter', 'own/ruka-terrace-july');

const LISTAT = Object.fromEntries(DINING_CITIES.map((c) => [c.slug, restaurantsForCity(c.city)]));

const mittaa = (kyla: string) => {
  try {
    (window as unknown as { umami?: { track: (e: string, d?: unknown) => void } }).umami?.track('hero_cities_valinta', { kyla });
  } catch { /* mittaus ei saa estää valintaa */ }
};

export default function HeroRavintolat() {
  const { t } = useTranslation('pages');
  const { to, locale } = useLocale();
  const h = (k: string, o?: Record<string, unknown>) => t(`home.heroCities.${k}`, o) as string;
  const aukiolot = useAukiolot();
  const [valittu, setValittu] = useState(DINING_CITIES[0].slug);

  const kyla = DINING_CITIES.find((c) => c.slug === valittu) ?? DINING_CITIES[0];
  const rivit = tilat(LISTAT[kyla.slug], aukiolot);
  const tiedossa = rivit.some((x) => x.tila);
  const auki = aukiMaara(rivit);
  const nimi = (slug: string) => t(`cities.${slug}.name`) as string;
  const at = t(`cities.${kyla.slug}.at`) as string;
  const yopaikka = majoituspaikka(kyla, locale);
  const k = kuva(HERO);
  const cjk = locale === 'ja' || locale === 'zh-CN';
  const otsikko = t('home.heroH1') as string;

  const valitse = (slug: string) => { setValittu(slug); mittaa(slug); };

  return (
    <section className="ld-hero ld-hero--iso">
      <div className="ld-hero-kuva">
        <img src={k.src} srcSet={k.srcSet} sizes="100vw" alt={isSummerSeason() ? imageAlt(k.src, locale) : (t('home.heroAlt') as string)} width={k.w} height={k.h} loading="eager" decoding="async" fetchPriority="high" />
      </div>
      <div className="ev-sisus ld-hero-jako">
        <div className="ld-levy">
          <h1 className={otsikko.length > 30 ? 'ld-h1-pitka' : undefined}>{otsikko}</h1>
          <p className="ld-levy-johdanto">{aukiolot.juhla ? t('home.destinationsLead') : h('lead')}</p>
          <p className="ld-hero-linkit">
            <Link to={to('/restaurants')} data-umami-event="hero_cities_kaikki">{ilmanNuolta(t('cities.shared.allRestaurants'))}<Nuoli /></Link>
            <Link to={to('/fine-dining')} data-umami-event="hero_cities_fine">{t('home.heroCtaFine')}<Nuoli /></Link>
          </p>
        </div>

        <div className="ld-minne" data-kyla={kyla.slug} aria-busy={aukiolot.haetaan || undefined}>
          <h2 className="ld-minne-nauha">{h('title')}</h2>
          <div className="ld-minne-valinta">
            <label htmlFor="minne-paikka">{t('valitsin.paikkakunta')}</label>
            <span className="ld-valitsin">
              <select id="minne-paikka" value={kyla.slug} onChange={(e) => valitse(e.target.value)}>
                {DINING_CITIES.map((c) => {
                  const n = aukiMaara(tilat(LISTAT[c.slug], aukiolot));
                  const maara = n > 0 ? h('openCount', { count: n }) : '';
                  return <option key={c.slug} value={c.slug}>{nimi(c.slug)}{maara && (cjk ? `、${maara}` : `, ${maara}`)}</option>;
                })}
              </select>
            </span>
          </div>
          {aukiolot.juhla && <p className="ld-minne-juhla">{JUHLAPYHA_TEKSTI[locale]}</p>}
          {tiedossa && auki === 0 && <p className="ld-minne-huom">{t('valitsin.eiAuki')}</p>}
          {!aukiolot.haetaan && !tiedossa && !aukiolot.juhla && <p className="ld-minne-huom">{h('noHours')}</p>}
          <AukiRivit rivit={rivit} polku={(r) => `${to(`/city/${kyla.slug}`)}#${r.slug}`} nimio={nimi(kyla.slug)} />
          <div className="ld-minne-napit">
            <Link to={to(`/city/${kyla.slug}`)} className="ev-nappi ev-nappi--teko" data-umami-event="hero_cities_opas" data-umami-event-kyla={kyla.slug}>
              {ilmanNuolta(t('cities.shared.cityPageCta', { at }))}<Nuoli />
            </Link>
            <AffiliateCTA partner="hotels" sid={`hero_city_${kyla.slug}`} destination={yopaikka.city} className="ev-nappi ev-nappi--toinen">
              {t('cities.shared.stayCta', { at: t(`cities.${yopaikka.slug}.at`) })}<Nuoli suunta="ulos" />
            </AffiliateCTA>
            <p className="ld-minne-kumppani">{t('kortti.kumppanilinkki')}</p>
          </div>
          {aukiolot.kuva && tiedossa && <p className="ld-minne-lahde">{h('read', { d: paivays(aukiolot.kuva.generatedAt, locale) })}</p>}
        </div>
      </div>
    </section>
  );
}
