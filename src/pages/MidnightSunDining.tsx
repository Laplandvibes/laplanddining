import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import Hreflang from '../i18n/Hreflang';
import { useLocale } from '../i18n/useLocale';
import AffiliateCTA from '../components/AffiliateCTA';
import JsonLd from '../components/JsonLd';
import KuvienTekijat from '../components/KuvienTekijat';
import Newsletter from '../components/Newsletter';
import PageHero from '../components/PageHero';
import WhereToNext from '../components/WhereToNext';
import { Nuoli, OsionOtsikko, taustat } from '../components/evOsat';
import { isSummerSeason, kuva } from '../data/images';
import { imageAlt } from '../data/imageAlts';
import { gygSearchLink } from '../lib/gyg';
import { midsummerStay } from '../lib/midnightSun';

/** Keskiyön aurinko Inarijärvellä 13.6.2013 (Tevfik Teker, CC BY 3.0). */
const HERO = 'commons/inari-midnight-sun-lake';
/** Arkistokuva: keskiyön aurinko Ounasvaaralta juhannuksena 1953 (Eero Sauri, CC BY 4.0). */
const ARKISTO = 'commons/rovaniemi-ounasvaara-midnight-sun-1953';
/** Samassa järjestyksessä kuin midnightSunDining.summerCities. */
const KAUPUNGIT = [
  { slug: 'rovaniemi', haku: 'Rovaniemi, Finland', kuva: 'commons/rovaniemi-summer-beach', kohta: 'center 55%' },
  { slug: 'levi', haku: 'Levi, Finland', kuva: 'cities/levi', kohta: 'center 40%' },
  { slug: 'inari', haku: 'Inari, Finland', kuva: 'commons/inari-juutua-river-summer', kohta: 'center 50%' },
  { slug: 'saariselka', haku: 'Saariselkä, Finland', kuva: 'commons/saariselka-kaunispaa-summer', kohta: 'center 50%' },
];
interface Kaupunki { name: string; angle: string; body: string }

/** Kesän ruokailu yöttömän yön aikaan. Kesän majoitus- ja retkilinkit näkyvät vain kesällä (22.12.2026). */
export default function MidnightSunDining() {
  const { t } = useTranslation('pages');
  const { to, locale } = useLocale();
  const kaupungit = (t('midnightSunDining.summerCities', { returnObjects: true }) as Kaupunki[]) || [];
  const kappaleet = (t('midnightSunDining.whyParagraphs', { returnObjects: true }) as string[]) || [];
  const yot = midsummerStay();
  const kesa = isSummerSeason();
  const a = kuva(ARKISTO);

  return (
    <>
      <title>{t('midnightSunDining.title')}</title>
      <meta name="description" content={t('midnightSunDining.description')} />
      <Hreflang path="/midnight-sun-dining" />
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'Article',
        mainEntityOfPage: 'https://laplanddining.com/midnight-sun-dining',
        headline: 'Midnight Sun Dining in Finnish Lapland',
        description: 'Where to eat outdoors under the midnight sun in Finnish Lapland, on terraces, by kota fires and at lakeside tables in Rovaniemi, Levi, Inari and Saariselkä.',
        publisher: { '@type': 'Organization', name: 'LaplandDining', logo: { '@type': 'ImageObject', url: 'https://laplanddining.com/favicon.svg' } },
        datePublished: '2026-05-03',
        inLanguage: 'en',
        author: { '@type': 'Organization', name: 'LaplandDining', url: 'https://laplanddining.com' },
        dateModified: '2026-12-25T00:00:00+02:00',
        image: 'https://laplanddining.com/images/commons/inari-midnight-sun-lake-1920.webp',
      }} />

      <PageHero nimi={HERO} kohta="center 40%" otsikko={t('midnightSunDining.heroH1')} johdanto={t('midnightSunDining.heroLead')}>
        <div className="ld-teko">
          <a href="#cities" className="ev-nappi ev-nappi--teko">{t('midnightSunDining.heroCtaWhere')}</a>
          {kesa && (
            <AffiliateCTA partner="hotels-seasonal" sid="midnight_sun_hero_hotels" destination="Lapland, Finland" query={yot} className="ev-nappi ld-nappi-reuna">
              {t('midnightSunDining.heroCtaStays')}<Nuoli suunta="ulos" />
            </AffiliateCTA>
          )}
        </div>
      </PageHero>

      <section id="cities" className="ev-osio" style={taustat('jaa', 'lumi')}>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={t('midnightSunDining.citiesHeadline')} johdanto={t('midnightSunDining.citiesLead')} />
          <div className="ev-kortit">
            {kaupungit.map((c, i) => {
              const m = KAUPUNGIT[i];
              if (!m) return null;
              const k = kuva(m.kuva);
              return (
                <article key={c.name} className="ev-kortti">
                  <div className="ev-kortti-kuva">
                    <img src={k.src} srcSet={k.srcSet} sizes={`(min-width: 1024px) ${Math.max(360, Math.round((240 * k.w) / k.h))}px, (min-width: 640px) 60vw, 100vw`} alt={imageAlt(k.src, locale)} width={k.w} height={k.h} loading="lazy" decoding="async" style={{ objectPosition: m.kohta }} />
                  </div>
                  <div className="ev-kortti-sisus">
                    <h3>{c.name}</h3>
                    <p className="ld-rk-laji">{c.angle}</p>
                    <p className="ev-kortti-teksti">{c.body}</p>
                    <div className="ld-korttinapit">
                      <Link to={to(`/city/${m.slug}`)} className="ev-nappi">{t('cities.shared.cityPageCta', { at: t(`cities.${m.slug}.at`) }).replace(/\s*→\s*$/, '')}<Nuoli /></Link>
                      {kesa && (
                        <>
                          <AffiliateCTA partner="hotels-seasonal" sid={`midnight_sun_${m.slug}`} destination={m.haku} query={yot} className="ev-nappi ev-nappi--toinen">
                            {t('midnightSunDining.stayInTemplate', { city: c.name })}<Nuoli suunta="ulos" />
                          </AffiliateCTA>
                          <a href={gygSearchLink(`${m.haku.split(',')[0]} food tour summer`, `midnight_sun_${m.slug}`, locale)} target="_blank" rel="sponsored nofollow noopener" className="ev-nappi ev-nappi--toinen">
                            {t('midnightSunDining.summerFoodTours')}<Nuoli suunta="ulos" />
                          </a>
                          <small className="ld-pieni">{t('kortti.kumppanilinkki')}</small>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="ev-osio" style={taustat('lumi', 'lumi')}>
        <div className="ev-sisus">
          <div className="ev-paneeli ev-jako">
            <div className="ev-jako-kuva">
              <img src={a.src} srcSet={a.srcSet} sizes="(min-width: 1024px) 790px, 100vw" alt={imageAlt(a.src, locale)} width={a.w} height={a.h} loading="lazy" decoding="async" style={{ objectPosition: '50% 62%' }} />
            </div>
            <div className="ev-jako-teksti ev-jako-teksti--vasen ld-luku-teksti">
              <h2 className="ev-h2">{t('midnightSunDining.whyHeadline')}</h2>
              {kappaleet.map((p) => <p key={p}>{p}</p>)}
            </div>
          </div>
        </div>
      </section>

      <section className="ev-osio" style={taustat('lumi', 'lumi')}>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={t('midnightSunDining.bottomHeadline')} johdanto={t('midnightSunDining.bottomLead')} />
          <div className="ld-linkkirivit">
            <Link to={to('/restaurants')}><span><b>{t('midnightSunDining.bottomCtaBrowse')}</b></span><Nuoli /></Link>
            <Link to={to('/local-food')}><span><b>{t('midnightSunDining.bottomCtaArctic')}</b></span><Nuoli /></Link>
          </div>
        </div>
      </section>

      <WhereToNext yla="lumi" ala="jaa" />
      <KuvienTekijat kumppanit={kesa} kuvat={[HERO, ...KAUPUNGIT.map((k) => k.kuva), ARKISTO]} />
      <Newsletter />
    </>
  );
}
