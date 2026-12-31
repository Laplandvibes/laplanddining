import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import Hreflang from '../i18n/Hreflang';
import { useLocale } from '../i18n/useLocale';
import { localePrefix } from '../i18n/config';
import AffiliateCTA from '../components/AffiliateCTA';
import AukiRivit, { aukiMaara, tilat } from '../components/AukiRivit';
import CityFeaturedSlot from '../components/CityFeaturedSlot';
import JsonLd from '../components/JsonLd';
import KuvienTekijat from '../components/KuvienTekijat';
import Newsletter from '../components/Newsletter';
import PageHero from '../components/PageHero';
import { RavintolaLista } from '../components/RavintolaKortti';
import { paivays } from '../components/aukiolo/aukiolo';
import { useAukiolot } from '../components/aukiolo/useAukiolot';
import { ilmanNuolta, Nuoli, OsionOtsikko, taustat } from '../components/evOsat';
import { cuisineLabel } from '../data/restaurants';
import { cityBySlug, DINING_CITIES, majoituspaikka, restaurantsForCity } from '../data/diningCities';
import { PARTNERS } from '../data/partners';
import { JUHLAPYHA_TEKSTI } from '../shared/openNow/juhlapyhat';
import NotFound from './NotFound';

const ORIGIN = 'https://laplanddining.com';

/**
 * Yhden paikkakunnan ravintolasivu (GSC 7.9.2026: aikomus "ravintolat Rovaniemellä" tarvitsee oman sivun, ei ankkuria listaan).
 *
 * Ensimmäisellä ruudulla näkyy, mitkä paikkakunnan ravintoloista ovat auki nyt ja mihin asti. Sen jälkeen kaikki ravintolat samoina
 * kortteina ja ilman kuvaa jäävät tasaisina riveinä. Sivu ei keksi mitään: luvut ja kortit tulevat datasta, jonka
 * `scripts/check-city-tags.mjs` on todentanut koordinaateista. Ankkurit (`#<ravintolan slug>`) pysyvät samoina, ja niihin vierittää
 * yhteinen OsioonVieritys (App.tsx).
 */
export default function CityPage() {
  const { t, i18n } = useTranslation('pages');
  const { locale, to } = useLocale();
  const { slug } = useParams<{ slug: string }>();
  const aukiolot = useAukiolot();

  const city = cityBySlug(slug);
  // Tuntematon slug saa verkoston 404:n, ei tyhjää runkoa: /city/mikä-tahansa ei indeksoidu.
  if (!city) return <NotFound />;

  const tx = (key: string, fallback: string): string => (i18n.exists(`pages:${key}`) ? (t(key) as string) : fallback);
  const cityKey = `cities.${city.slug}`;
  const name = tx(`${cityKey}.name`, city.name);
  /** Paikannimi "kaupungissa X" -lauseissa. Suomessa nimi taipuu (Kuusamossa, Ylläksellä), muissa kielissä prepositio hoitaa taivutuksen. */
  const at = tx(`${cityKey}.at`, name);
  const yopaikka = majoituspaikka(city, locale);
  const knowRaw = t(`${cityKey}.know`, { returnObjects: true });
  const know: string[] = Array.isArray(knowRaw) ? (knowRaw as string[]) : [];

  // Suosikki ensin, sitten ne, joista on kuva.
  const lista = [...restaurantsForCity(city.city)].sort((a, b) => Number(b.topPick) - Number(a.topPick));
  const rivit = tilat(lista, aukiolot);
  const tiedossa = rivit.filter((x) => x.tila).length;
  const auki = aukiMaara(rivit);
  const path = `/city/${city.slug}`;
  const muut = DINING_CITIES.filter((c) => c.slug !== city.slug);

  return (
    <>
      <title>{tx(`${cityKey}.title`, `Restaurants in ${name}`)}</title>
      <meta name="description" content={tx(`${cityKey}.description`, `Where to eat in ${name}.`)} />
      <Hreflang path={path} />
      <meta name="robots" content="index, follow, max-image-preview:large" />
      <meta property="og:title" content={tx(`${cityKey}.title`, `Restaurants in ${name}`)} />
      <meta property="og:url" content={`${ORIGIN}${localePrefix(locale)}${path}/`} />

      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Restaurants', item: `${ORIGIN}/restaurants` },
          { '@type': 'ListItem', position: 3, name: city.name, item: `${ORIGIN}${path}` },
        ],
      }} />
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: `Restaurants in ${city.name}`,
        numberOfItems: lista.length,
        itemListElement: lista.map((r, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': 'Restaurant',
            name: r.name,
            ...(cuisineLabel(r) ? { servesCuisine: cuisineLabel(r) } : {}),
            ...(r.priceRange ? { priceRange: r.priceRange } : {}),
            ...(r.website ? { url: r.website } : {}),
            ...(r.menuUrl ? { hasMenu: r.menuUrl } : {}),
            address: { '@type': 'PostalAddress', streetAddress: r.address, addressLocality: r.city, addressCountry: r.country === 'Finland' ? 'FI' : 'SE' },
            geo: { '@type': 'GeoCoordinates', latitude: r.location.latitude, longitude: r.location.longitude },
            ...(r.googleMapsUrl ? { hasMap: r.googleMapsUrl } : {}),
          },
        })),
      }} />

      <PageHero nimi={city.kuva} kohta={city.kohta} sivunNimi={name} otsikko={tx(`${cityKey}.h1`, `Restaurants in ${name}`)} johdanto={tx(`${cityKey}.tagline`, '')} matala>
        {aukiolot.juhla || tiedossa > 0 ? (
          <div className="ld-minne ld-minne--sivu">
            <p className="ld-minne-nauha">{aukiolot.juhla ? JUHLAPYHA_TEKSTI[locale] : auki > 0 ? t('home.heroCities.openCount', { count: auki }) : t('valitsin.eiAuki')}</p>
            <AukiRivit rivit={aukiolot.juhla ? rivit : rivit.filter((x) => x.tila)} maara={3} polku={(r) => `#${r.slug}`} nimio={name} />
          </div>
        ) : !aukiolot.haetaan && <p className="ld-pieni">{t('cities.shared.hoursNote')}</p>}
      </PageHero>

      <section className="ev-osio" style={taustat('jaa', 'lumi')}>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={t('cities.shared.countLabel', { count: lista.length, at })} johdanto={tx(`${cityKey}.intro`, '')} />
          <CityFeaturedSlot slug={city.slug} partner={PARTNERS.cityFeatured[city.name]} locale={locale} />
          <RavintolaLista lista={lista} aukiolot={aukiolot} lisaaOtsikko={t('kortti.lisaaListalla', { at })} />
          {aukiolot.kuva && <p className="ld-lahde">{t('kortti.luettu', { d: paivays(aukiolot.kuva.generatedAt, locale) })}</p>}
        </div>
      </section>

      <section className="ev-osio" style={taustat('lumi', 'lumi')}>
        <div className="ev-sisus ld-allekkain">
          {know.length > 0 && (
            <div className="ld-vinkki ld-vinkki--iso">
              <h2 className="ld-vinkki-ots">{t('cities.shared.goodToKnow')}</h2>
              <ul className="ld-pallot">{know.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          )}
          <div className="ld-paneeli ld-yopaneeli">
            <div>
              <h2>{t('cities.shared.stayHeadline', { at })}</h2>
              <p>{t('cities.shared.stayLead')}</p>
            </div>
            <div>
              <AffiliateCTA partner="hotels" sid={`city_${city.slug}_stay`} destination={yopaikka.city} className="ev-nappi ev-nappi--teko">
                {t('cities.shared.stayCta', { at: tx(`cities.${yopaikka.slug}.at`, yopaikka.name) })}<Nuoli suunta="ulos" />
              </AffiliateCTA>
              <p className="ld-pieni">{t('kortti.kumppanilinkki')}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="ev-osio" style={taustat('lumi', 'jaa')}>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={t('cities.shared.otherCities')}>
            <Link to={to('/restaurants')} className="ev-nappi">{ilmanNuolta(t('cities.shared.allRestaurants'))}<Nuoli /></Link>
          </OsionOtsikko>
          <nav className="ld-valinnat ld-valinnat--paikat" aria-label={t('home.heroCities.listLabel')}>
            {muut.map((c) => <Link key={c.slug} to={to(`/city/${c.slug}`)}>{tx(`cities.${c.slug}.name`, c.name)}<Nuoli /></Link>)}
          </nav>
        </div>
      </section>

      <KuvienTekijat kumppanit kuvat={[city.kuva, ...(city.jakokuva ? [city.jakokuva] : [])]} ravintolat={lista} />
      <Newsletter />
    </>
  );
}
