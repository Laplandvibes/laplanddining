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
import { KAVIMME, restaurants, type Restaurant } from '../data/restaurants';
import { slugForCity } from '../data/diningCities';
import { FINE_DINING } from '../data/fineDining';

const HERO = 'commons/inari-wilderness-hotel-restaurant';

const LISTA = restaurants.filter((r) => FINE_DINING.has(r.slug));

export default function FineDining() {
  const { t } = useTranslation('pages');
  const { locale } = useLocale();
  const aukiolot = useAukiolot();
  const arvosana = (r: Restaurant) => aukiolot.kuva?.places[r.googlePlaceId]?.r ?? 0;
  // Googlen arvosanan mukaan. Ravintola ilman arvosanaa tulee sen jälkeen, ensin ne, joissa söimme itse.
  const lista = [...LISTA].sort((a, b) => arvosana(b) - arvosana(a) || Number(b.slug in KAVIMME) - Number(a.slug in KAVIMME));
  const paikka = (r: Restaurant) => { const s = slugForCity(r.city); return s ? (t(`cities.${s}.name`) as string) : r.city; };
  const majoitus = (r: Restaurant) => { const s = slugForCity(r.city); return s ? t('cities.shared.stayCta', { at: t(`cities.${s}.at`) }) : t('kortti.yovyLahella'); };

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

      <PageHero nimi={HERO} kohta="40% 60%" otsikko={t('fineDining.heroH1')} johdanto={t('fineDining.heroLead')} matala />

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
                <span>{majoitus(r)}<Nuoli suunta="ulos" /></span>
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
