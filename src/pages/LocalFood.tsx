import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import Hreflang from '../i18n/Hreflang';
import { useLocale } from '../i18n/useLocale';
import AffiliateCTA from '../components/AffiliateCTA';
import JsonLd from '../components/JsonLd';
import KuvienTekijat from '../components/KuvienTekijat';
import Luvut, { LukuLista, type Luku } from '../components/Luvut';
import Newsletter from '../components/Newsletter';
import PageHero from '../components/PageHero';
import WhereToNext from '../components/WhereToNext';
import { Nuoli, OsionOtsikko, taustat } from '../components/evOsat';
import { restaurants } from '../data/restaurants';
import { slugForCity } from '../data/diningCities';
import { gygSearchLink } from '../lib/gyg';

/** Oma kuva: Kiepin Lapin herkkulautanen Saariselällä 11.10.2026 (graavilohi, riista ja puolukka samalla lautasella). */
const HERO = 'own/kieppi-lappish-plate';
const KUVAT = [
  { nimi: 'commons/cloudberry-picking-bog' },
  { nimi: 'own/lapland-river-july' },
  { nimi: 'commons/enontekio-reindeer-autumn' },
  { nimi: 'commons/muonio-pallas-hanhijarvi' },
];

/**
 * Raaka-aineiden kuvat (public/images/local-food, 800 ja 1200 px), samassa järjestyksessä kuin localFood.ingredients. Jokaisen tekijä ja
 * lisenssi on photoCredits.ts:ssä. Poron vanha kuva poistettiin 25.12.2026, koska sen alkuperää ei tiedetty.
 */
const AINEKUVAT: (string | null)[] = ['poro-tunturilla', 'nieria-lohi', 'hilla', 'villimustikka', 'puolukka', 'villisienet', 'riekko', 'villiyrtit'];

/**
 * Missä maistat: ravintolat, joiden oma kuvaus, ruoka tai lista nimeää raaka-aineen. Linkki vie ravintolan korttiin paikkakuntasivulla.
 * Sienille (5) ei ole yhtään ravintolaa, jonka tiedot nimeävät ne.
 */
const MISSA: string[][] = [
  ['ChIJvySHpvNLK0QRY-dnGYTVum4', 'manual-pyhatunturi-huttuhippu', 'ChIJi-G83CoShEQRRUEm0zRaos0'],
  ['manual-rovaniemi-all-about-salmon', 'ChIJd2up905N0kURTWJBTBizK7A', 'ChIJia3ekmY-1UURpiwLrRRqEa4'],
  ['manual-posio-korpihilla', 'ChIJvySHpvNLK0QRY-dnGYTVum4'],
  ['manual-posio-korpihilla', 'manual-rovaniemi-all-about-salmon'],
  ['manual-posio-korpihilla', 'manual-rovaniemi-all-about-salmon'],
  [],
  ['manual-saariselka-laanilan-kievari', 'ChIJvySHpvNLK0QRY-dnGYTVum4'],
  ['manual-rovaniemi-all-about-salmon', 'manual-posio-korpihilla', 'manual-saariselka-laanilan-kievari'],
];
const TUNNUKSELLA = new Map(restaurants.map((r) => [r.googlePlaceId, r]));

interface Aine { name: string; fact: string; season: string }

export default function LocalFood() {
  const { t } = useTranslation('pages');
  const { to, locale } = useLocale();
  const luvut = (t('localFood.sections', { returnObjects: true }) as Luku[]) || [];
  const aineet = (t('localFood.ingredients', { returnObjects: true }) as Aine[]) || [];
  const ravintolaan = (city: string, slug: string) => {
    const s = slugForCity(city);
    return s ? `${to(`/city/${s}`)}#${slug}` : `${to('/restaurants')}#${city.toLowerCase().replace(/[^a-z]/g, '')}`;
  };

  return (
    <>
      <title>{t('localFood.title')}</title>
      <meta name="description" content={t('localFood.description')} />
      <Hreflang path="/local-food" />
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'Article',
        mainEntityOfPage: 'https://laplanddining.com/local-food',
        headline: 'Local Food & Arctic Ingredients in Finnish Lapland',
        description: 'Reindeer, lake fish, berries and mushrooms in Finnish Lapland: when each is in season and which restaurants serve it.',
        publisher: { '@type': 'Organization', name: 'LaplandDining', logo: { '@type': 'ImageObject', url: 'https://laplanddining.com/favicon.svg' } },
        datePublished: '2026-05-03',
        inLanguage: 'en',
        author: { '@type': 'Organization', name: 'LaplandDining', url: 'https://laplanddining.com' },
        dateModified: '2026-12-25T00:00:00+02:00',
        image: 'https://laplanddining.com/images/own/kieppi-lappish-plate-1920.webp',
      }} />

      <PageHero nimi={HERO} kohta="50% 50%" otsikko={t('localFood.heroH1')} johdanto={t('localFood.heroLead')}>
        <p>{t('localFood.intro')}</p>
      </PageHero>

      <section className="ev-osio" style={taustat('jaa', 'lumi')}>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={t('localFood.ingredientsHeadline')} johdanto={t('localFood.ingredientsLead')} />
          <div className="ld-aineet">
            {aineet.map((a, i) => {
              const k = AINEKUVAT[i];
              const paikat = (MISSA[i] ?? []).map((id) => TUNNUKSELLA.get(id)).filter((r): r is NonNullable<typeof r> => Boolean(r));
              return (
                <article key={a.name} className={`ev-kortti${k ? '' : ' ld-aine-ilman'}`}>
                  {k && (
                    <div className="ev-kortti-kuva">
                      <picture>
                        <source type="image/avif" srcSet={`/images/local-food/${k}-800.avif 800w, /images/local-food/${k}-1200.avif 1200w`} sizes="(min-width: 1024px) 354px, (min-width: 640px) 48vw, 118px" />
                        <img src={`/images/local-food/${k}-800.webp`} alt={a.name} width={800} height={533} loading="lazy" decoding="async" />
                      </picture>
                    </div>
                  )}
                  <div className="ev-kortti-sisus">
                    <h3>{a.name}</h3>
                    <p className="ld-kausi">{t('localFood.seasonLabel')} <b>{a.season}</b></p>
                    <p className="ev-kortti-teksti">{a.fact}</p>
                    {paikat.length > 0 && (
                      <p className="ld-missa">
                        {t('localFood.whereToTaste')}{' '}
                        {paikat.map((r, j) => (
                          <Fragment key={r.slug}>{j > 0 && ', '}<Link to={ravintolaan(r.city, r.slug)} className="ld-linkki" translate="no">{r.name}</Link></Fragment>
                        ))}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="ev-osio" style={taustat('lumi', 'lumi')}>
        <div className="ev-sisus">
          <LukuLista otsikko={t('localFood.chaptersLabel')} luvut={luvut} />
          <Luvut avain="localFood.sections" luvut={luvut} kuvat={KUVAT} />
        </div>
      </section>

      <section className="ev-osio" style={taustat('lumi', 'lumi')}>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={t('localFood.ctaHeadline')} johdanto={t('localFood.ctaLead')} />
          <div className="ld-linkkirivit ld-linkkirivit--kolme">
            <Link to={to('/restaurants')}><span><b>{t('localFood.ctaBrowse')}</b></span><Nuoli /></Link>
            <AffiliateCTA partner="hotels" sid="local_food_stay_lapland" destination="Lapland, Finland">
              <span><b>{t('localFood.ctaStay')}</b><small>{t('kortti.kumppanilinkki')}</small></span><Nuoli suunta="ulos" />
            </AffiliateCTA>
            <a href={gygSearchLink('lapland cooking class food tour', 'local_food_cooking_classes', locale)} target="_blank" rel="sponsored nofollow noopener">
              <span><b>{t('localFood.ctaTours')}</b><small>{t('kortti.kumppanilinkki')}, GetYourGuide</small></span><Nuoli suunta="ulos" />
            </a>
          </div>
        </div>
      </section>

      <WhereToNext yla="lumi" ala="jaa" />
      <KuvienTekijat kumppanit kuvat={[HERO, ...KUVAT.map((k) => k.nimi), ...AINEKUVAT.filter((k): k is string => Boolean(k)).map((k) => `local-food/${k}`)]} />
      <Newsletter />
    </>
  );
}
