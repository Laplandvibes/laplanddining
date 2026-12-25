import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import Hreflang from '../i18n/Hreflang';
import { useLocale } from '../i18n/useLocale';
import JsonLd from '../components/JsonLd';
import KuvienTekijat from '../components/KuvienTekijat';
import Luvut, { LukuLista, type Luku } from '../components/Luvut';
import Newsletter from '../components/Newsletter';
import PageHero from '../components/PageHero';
import WhereToNext from '../components/WhereToNext';
import { Nuoli, taustat } from '../components/evOsat';

/** Arkistokuva: Hotelli Pohjanhovin kokit ja noutopöydän vadit Rovaniemellä 1936 (Heinrich Iffland / Helsingin kaupunginmuseo, CC BY 4.0). */
const HERO = 'commons/rovaniemi-pohjanhovi-cooks-1936';
/** Yksi kuva lukua kohti, samassa järjestyksessä kuin foodHistory.sections. */
const KUVAT = [
  { nimi: 'commons/kuusamo-kaylankoski-winter' },
  { nimi: 'commons/sodankyla-reindeer-sled-1938', kohta: '50% 55%', suurennus: 1.09 },
  { nimi: 'commons/loimulohi-fire' },
  { nimi: 'commons/suomussalmi-cloudberry-bilberries' },
  { nimi: 'own/kieppi-lappish-plate' },
  { nimi: 'commons/enontekio-goahti-sonkamuotka' },
];

export default function FoodHistory() {
  const { t } = useTranslation('pages');
  const { to } = useLocale();
  const luvut = (t('foodHistory.sections', { returnObjects: true }) as Luku[]) || [];
  return (
    <>
      <title>{t('foodHistory.title')}</title>
      <meta name="description" content={t('foodHistory.description')} />
      <Hreflang path="/food-history" />
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'Article',
        mainEntityOfPage: 'https://laplanddining.com/food-history',
        headline: 'Food history of Finnish Lapland and Sámi cooking',
        description: 'What people have eaten in Lapland, from reindeer and river fish to berries, and how it shows in restaurants today.',
        image: 'https://laplanddining.com/images/commons/rovaniemi-pohjanhovi-cooks-1936-1920.webp',
        publisher: { '@type': 'Organization', name: 'LaplandDining', logo: { '@type': 'ImageObject', url: 'https://laplanddining.com/favicon.svg' } },
        datePublished: '2026-05-03',
        inLanguage: 'en',
        author: { '@type': 'Organization', name: 'LaplandDining', url: 'https://laplanddining.com' },
        dateModified: '2026-12-25T00:00:00+02:00',
      }} />

      <PageHero nimi={HERO} kohta="50% 70%" otsikko={t('foodHistory.heroH1')} johdanto={t('foodHistory.heroLead')}>
        <p>{t('foodHistory.intro')}</p>
      </PageHero>

      <section className="ev-osio" style={taustat('jaa', 'lumi')}>
        <div className="ev-sisus">
          <LukuLista otsikko={t('foodHistory.chaptersLabel')} luvut={luvut} />
          <Luvut avain="foodHistory.sections" luvut={luvut} kuvat={KUVAT} />
          <p className="ld-jatko"><Link to={to('/restaurants')} className="ev-nappi ev-nappi--teko">{t('foodHistory.ctaExplore')}<Nuoli /></Link></p>
        </div>
      </section>

      <WhereToNext yla="lumi" ala="jaa" />
      <KuvienTekijat kuvat={[HERO, ...KUVAT.map((k) => k.nimi)]} />
      <Newsletter />
    </>
  );
}
