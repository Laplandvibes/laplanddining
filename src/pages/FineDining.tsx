import { useTranslation } from 'react-i18next';
import Hreflang from '../i18n/Hreflang';
import { useLocale } from '../i18n/useLocale';
import AffiliateCTA from '../components/AffiliateCTA';
import JsonLd from '../components/JsonLd';
import KuvienTekijat from '../components/KuvienTekijat';
import Newsletter from '../components/Newsletter';
import PageHero from '../components/PageHero';
import WhereToNext from '../components/WhereToNext';
import { RavintolaLista } from '../components/RavintolaKortti';
import { paivays } from '../components/aukiolo/aukiolo';
import { useAukiolot } from '../components/aukiolo/useAukiolot';
import { Nuoli, OsionOtsikko, taustat } from '../components/evOsat';
import { restaurants, type Restaurant } from '../data/restaurants';
import { slugForCity } from '../data/diningCities';

const HERO = 'commons/inari-wilderness-hotel-restaurant';

/**
 * Paikkakunnan suosikit, joiden hintataso on vähintään €€€ tai Googlen arvosana vähintään 4,5, ja kolme illallisravintolaa, jotka
 * paikkakunnan oma suosikki jätti ennen pois: Aanaar (Googlen luokka fine dining, 4,8), Arctic Restaurant (€€€, 4,7) ja Sky Kitchen & View
 * (4,5). Arvosanat tilannekuvasta 21.12.2026. Ennen 25.12.2026 sivulta puuttui Aanaar, vaikka etusivun vastaus nimeää sen ensimmäisenä.
 */
const LISAKSI = new Set(['inari-restaurant-aanaar', 'rovaniemi-arctic-restaurant', 'posio-restaurant-sky-kitchen-view']);
const LISTA = restaurants.filter((r) => LISAKSI.has(r.slug)
  || (r.topPick && (r.priceRange === '€€€' || r.priceRange === '€€€€' || (r.rating ?? 0) >= 4.5)));

export default function FineDining() {
  const { t } = useTranslation('pages');
  const { locale } = useLocale();
  const aukiolot = useAukiolot();
  const arvosana = (r: Restaurant) => aukiolot.kuva?.places[r.googlePlaceId]?.r ?? 0;
  const lista = [...LISTA].sort((a, b) => arvosana(b) - arvosana(a));
  const paikka = (r: Restaurant) => { const s = slugForCity(r.city); return s ? (t(`cities.${s}.name`) as string) : r.city; };

  return (
    <>
      <title>{t('fineDining.title')}</title>
      {/* Sama kenttä kuin esirenderöinnillä (routes.json jsonKey "fineDining"), jotta hakutulos ja selain näyttävät saman kuvauksen. */}
      <meta name="description" content={t('fineDining.description')} />
      <Hreflang path="/fine-dining" />
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'Article',
        mainEntityOfPage: 'https://laplanddining.com/fine-dining',
        headline: 'Fine Dining in Finnish Lapland',
        description: 'Dinner restaurants in Finnish Lapland, sorted by Google rating: hotel dining rooms, wilderness kitchens and kota tables.',
        publisher: { '@type': 'Organization', name: 'LaplandDining', logo: { '@type': 'ImageObject', url: 'https://laplanddining.com/favicon.svg' } },
        datePublished: '2026-05-03',
        inLanguage: 'en',
        author: { '@type': 'Organization', name: 'LaplandDining', url: 'https://laplanddining.com' },
        dateModified: '2026-12-25T00:00:00+02:00',
        image: 'https://laplanddining.com/images/commons/inari-wilderness-hotel-restaurant-1920.webp',
      }} />

      <PageHero nimi={HERO} kohta="40% 60%" otsikko={t('fineDining.heroH1')} johdanto={t('fineDining.heroLeadTemplate', { count: restaurants.length })} matala />

      <section className="ev-osio" style={taustat('jaa', 'lumi')}>
        <div className="ev-sisus">
          <RavintolaLista
            lista={lista}
            aukiolot={aukiolot}
            kampanja="finedining"
            paikka={paikka}
            lisa={(r) => (
              <AffiliateCTA
                partner="hotels"
                sid={`fine_dining_stay_${r.city.toLowerCase().replace(/[^a-z]/g, '_')}`}
                destination={`${r.city === 'Ylläs' ? 'Äkäslompolo' : r.city}, ${r.country}`}
                className="ld-rk-majoitus"
              >
                <span>{t('fineDining.stayInTemplate', { city: paikka(r) })}<Nuoli suunta="ulos" /></span>
                <small>{t('kortti.kumppanilinkki')}</small>
              </AffiliateCTA>
            )}
          />
          {aukiolot.kuva && <p className="ld-lahde">{t('kortti.luettu', { d: paivays(aukiolot.kuva.generatedAt, locale) })}</p>}
        </div>
      </section>

      <section className="ev-osio" style={taustat('lumi', 'lumi')}>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={t('fineDining.introTitle')} />
          <div className="ld-vinkki ld-vinkki--iso ld-tekstipaneeli">
            <p>{t('fineDining.introP1')}</p>
            <p>{t('fineDining.introP2')}</p>
          </div>
        </div>
      </section>

      <WhereToNext yla="lumi" ala="jaa" />
      <KuvienTekijat kumppanit kuvat={[HERO]} ravintolat={lista} />
      <Newsletter />
    </>
  );
}
