import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import Hreflang from '../i18n/Hreflang';
import { useLocale } from '../i18n/useLocale';
import JsonLd from '../components/JsonLd';
import KuvienTekijat from '../components/KuvienTekijat';
import Newsletter from '../components/Newsletter';
import PageHero from '../components/PageHero';
import { aukiMaara, tilat } from '../components/AukiRivit';
import { useAukiolot } from '../components/aukiolo/useAukiolot';
import { ilmanNuolta, Nuoli, taustat } from '../components/evOsat';
import { kuva, seasonal } from '../data/images';
import { DINING_CITIES, restaurantsForCity } from '../data/diningCities';
import { restaurants } from '../data/restaurants';

const ORIGIN = 'https://laplanddining.com';
/** Talvella oma kuva (Rovaniemi 30.11.2026): valaistu kota lumessa. Kesällä Kemijoen ranta. */
const HERO = seasonal('own/rovaniemi-kota-winter', 'commons/rovaniemi-summer-beach');

/**
 * Paikkakuntasivujen hakemisto: /cities. Kortin luku lasketaan datasta, ei kirjoiteta käsin: luku on lupaus siitä, mitä sivulta löytyy.
 * Neljätoista paikkakuntaa ja viimeisenä koko luettelo, joten rivit ovat täysiä.
 */
export default function Cities() {
  const { t } = useTranslation('pages');
  const { to } = useLocale();
  const aukiolot = useAukiolot();
  const rivit = DINING_CITIES.map((c) => ({ c, lista: restaurantsForCity(c.city) }));
  const yhteensa = rivit.reduce((n, r) => n + r.lista.length, 0);

  return (
    <>
      <title>{t('cities.title')}</title>
      <meta name="description" content={t('cities.description')} />
      <Hreflang path="/cities" />
      <meta name="robots" content="index, follow, max-image-preview:large" />
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Cities', item: `${ORIGIN}/cities` },
        ],
      }} />
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Lapland dining destinations',
        numberOfItems: DINING_CITIES.length,
        itemListElement: DINING_CITIES.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, url: `${ORIGIN}/city/${c.slug}` })),
      }} />

      <PageHero nimi={HERO} kohta={seasonal('52% 62%', '50% 66%')} otsikko={t('cities.h1')} johdanto={t('cities.lead', { count: yhteensa, cities: DINING_CITIES.length })} matala>
        <div className="ld-teko">
          {aukiolot.juhla ? (
            <Link to={to('/restaurants')} className="ev-nappi ev-nappi--teko">{ilmanNuolta(t('cities.shared.allRestaurants'))}<Nuoli /></Link>
          ) : (
            <>
              <Link to={`${to('/restaurants')}?auki=1`} className="ev-nappi ev-nappi--teko">{t('home.heroCities.openNow')}<Nuoli /></Link>
              <Link to={to('/restaurants')} className="ev-nappi ld-nappi-reuna">{ilmanNuolta(t('cities.shared.allRestaurants'))}<Nuoli /></Link>
            </>
          )}
        </div>
      </PageHero>

      <section className="ev-osio" style={taustat('jaa', 'jaa')}>
        <div className="ev-sisus">
          <div className="ev-kortit ev-kortit--3 ev-kortit--rivit ld-paikkakortit">
            {rivit.map(({ c, lista }) => {
              const k = kuva(c.kuva);
              const auki = aukiMaara(tilat(lista, aukiolot));
              return (
                <Link key={c.slug} to={to(`/city/${c.slug}`)} className="ev-kortti">
                  <div className="ev-kortti-kuva">
                    <img src={k.src} srcSet={k.srcSet} sizes={`(min-width: 1024px) ${Math.max(480, Math.round((320 * k.w) / k.h))}px, (min-width: 640px) 60vw, 300px`} alt="" width={k.w} height={k.h} loading="lazy" decoding="async" style={c.kohta ? { objectPosition: c.kohta } : undefined} />
                  </div>
                  <div className="ev-kortti-sisus">
                    <h2>{t(`cities.${c.slug}.name`)}</h2>
                    <p className="ev-kortti-teksti">{t(`cities.${c.slug}.tagline`)}</p>
                    <p className="ld-paikkakortti-luvut">
                      <span>{t('cities.shared.countLabel', { count: lista.length, at: t(`cities.${c.slug}.at`) })}</span>
                      {auki > 0 && <em className="ld-merkki ld-merkki--vihrea">{t('home.heroCities.openCount', { count: auki })}</em>}
                    </p>
                  </div>
                </Link>
              );
            })}
            <Link to={to('/restaurants')} className="ev-kortti ld-laatta-kaikki">
              <div className="ld-laatta-teksti">
                <h2>{ilmanNuolta(t('cities.shared.allRestaurants'))}</h2>
                <p>{t('cities.moreLead')}</p>
                <p>{restaurants.length} {t('restaurants.cityRestaurantsPlural')}<Nuoli /></p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      <KuvienTekijat kuvat={[HERO, ...DINING_CITIES.map((c) => c.kuva)]} />
      <Newsletter />
    </>
  );
}
