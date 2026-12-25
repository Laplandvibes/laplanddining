import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Hreflang from '../i18n/Hreflang';
import { useLocale } from '../i18n/useLocale';
import AffiliateCTA from '../components/AffiliateCTA';
import Newsletter from '../components/Newsletter';
import JsonLd from '../components/JsonLd';
import GygPicks from '../components/GygPicks';
import HeroRavintolat, { HERO } from '../components/heroRavintolat/HeroRavintolat';
import { AppPromoHero } from '../components/AppPromo';
import { ilmanNuolta, Kysymykset, Nuoli, OsionOtsikko, taustat } from '../components/evOsat';
import { RavintolaKortti } from '../components/RavintolaKortti';
import KuvienTekijat from '../components/KuvienTekijat';
import PitkaLista from '../components/PitkaLista';
import { aukiMaara, tilat } from '../components/AukiRivit';
import { useAukiolot } from '../components/aukiolo/useAukiolot';
import { isSummerSeason, kuva } from '../data/images';
import { imageAlt } from '../data/imageAlts';
import { cities, restaurants, type Restaurant } from '../data/restaurants';
import { DINING_CITIES, restaurantsForCity, slugForCity } from '../data/diningCities';
import { AD_SLOTS } from '../data/partners';
import HomeAdSlots from '../shared/HomeAdSlots';
import { midsummerStay } from '../lib/midnightSun';
import type { NewsHero } from '../news/types';

/** Etusivun kahden uusimman uutiskortin kuvien tekijät: vain päivä ja pääkuvan tiedot, ei juttujen tekstejä. Järjestys kuten news/registry.ts. */
const UUTISPAIVAT = import.meta.glob<string>('../news/articles/*/meta.json', { eager: true, import: 'date' });
const UUTISKUVAT = import.meta.glob<NewsHero>('../news/articles/*/meta.json', { eager: true, import: 'hero' });
const UUTISTEN_TEKIJAT = Object.keys(UUTISKUVAT).sort((a, b) => UUTISPAIVAT[b].localeCompare(UUTISPAIVAT[a]) || a.localeCompare(b)).slice(0, 2).map((k) => UUTISKUVAT[k].credit);

/** Uutisnosto ladataan laiskasti, jotta etusivun nippu ei kanna uutisosion koodia eikä 12 kielen tekstejä. */
const LatestNews = lazy(() => import('../news/LatestNews'));

interface Kortti { title: string; desc: string }
interface Kysymys { question: string; answer: string }

/** Kolme tapaa syödä: jokainen kortti vie sivulle, joka kertoo aiheesta lisää. Kota-kortti vie ravintolaan, jossa kodassa voi syödä
 *  (Vesa 18.10.2026: "jos menen kota illallinen miksi se menee food historiaan?"). */
const KEITTIO = [
  { kuva: 'stock/pexels-5395184-plated-fish', polku: '/fine-dining' },
  { kuva: 'commons/loimulohi-fire', polku: '/city/levi#kittila-saamen-kammi' },
  { kuva: 'commons/suomussalmi-cloudberry-bilberries', polku: '/local-food' },
];

/**
 * Etusivun kuusi ravintolaa. Valittu käsin sluggina, ei arvosanan mukaan: pelkkä numero nostaisi kärkeen pizzerian ennen kotakeittiötä,
 * jota varten sivusto on. Jokaisella on aito kuva juuri siitä ravintolasta.
 */
const VALINNAT = [
  'rovaniemi-nili-restaurant',
  'inari-restaurant-aanaar',
  'saariselka-kieppi-kitchen-bar',
  'kuusamo-riipisen-riistaravintola',
  'levi-grill-it-levi',
  'posio-lapland-restaurant-kotahovi',
];

/** Kysymyksen vastauksen alla olevat linkit omille sivuille, samassa järjestyksessä kuin home.faq.items. */
const UKK_LINKIT = [
  ['fineDining', 'restaurants'], ['foodHistory', 'localFood'], ['foodHistory', 'restaurants'], ['midnightSun'], ['localFood'],
] as const;
const POLUT = { restaurants: '/restaurants', fineDining: '/fine-dining', midnightSun: '/midnight-sun-dining', foodHistory: '/food-history', localFood: '/local-food' } as const;

const YOPYMINEN = [
  { city: 'Rovaniemi', slug: 'rovaniemi' }, { city: 'Levi', slug: 'levi' }, { city: 'Inari', slug: 'inari' }, { city: 'Saariselkä', slug: 'saariselka' },
];
const YOKUVA = 'commons/rovaniemi-lordin-aukio-winter';
const KESAKUVA = 'commons/inari-midnight-sun-lake';

export default function Home() {
  const { t } = useTranslation(['pages', 'nav']);
  const { to, locale } = useLocale();
  const aukiolot = useAukiolot();
  const kesa = isSummerSeason();

  const keittio = (t('home.cuisineCards', { returnObjects: true }) as Kortti[]) || [];
  // FAQPage JSON-LD tehdään samoista riveistä, jotka sivulla näkyvät.
  const kysymykset = (t('home.faq.items', { returnObjects: true }) as Kysymys[]) || [];
  const slugit = new Map(restaurants.map((r) => [r.slug, r]));
  const valinnat = VALINNAT.map((s) => slugit.get(s)).filter((r): r is Restaurant => Boolean(r));
  const muutPaikat = cities.filter((c) => !slugForCity(c));
  const paikanNimi = (r: Restaurant) => {
    const s = slugForCity(r.city);
    return s ? (t(`cities.${s}.name`) as string) : r.city;
  };

  return (
    <>
      <title>{t('home.title')}</title>
      <meta name="description" content={t('home.description')} />
      <Hreflang path="/" />
      {kysymykset.length > 0 && (
        <JsonLd data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: kysymykset.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
        }} />
      )}

      <div className="ld-alku-jatkuu">
        <HeroRavintolat />

        <section className="ev-osio ld-eka-osio" style={taustat('jaa', 'lumi')}>
          <div className="ev-sisus">
            <OsionOtsikko otsikko={t('home.destinationsHeadline')} johdanto={t('home.destinationsLead')} />
            <PitkaLista avain="etusivu-paikat" className="ld-laatat" nayta={8}>
              {DINING_CITIES.map((c) => {
                const lista = restaurantsForCity(c.city);
                const auki = aukiMaara(tilat(lista, aukiolot));
                const k = kuva(c.kuva);
                return (
                  <Link key={c.slug} to={to(`/city/${c.slug}`)} className="ev-kortti">
                    <div className="ev-kortti-kuva">
                      <img src={k.src} srcSet={k.srcSet} sizes={`(min-width: 1024px) ${Math.max(290, Math.round((195 * k.w) / k.h))}px, (min-width: 640px) 34vw, 50vw`} alt="" width={k.w} height={k.h} loading="lazy" decoding="async" style={c.kohta ? { objectPosition: c.kohta } : undefined} />
                    </div>
                    <div className="ld-laatta-teksti">
                      <h3>{t(`cities.${c.slug}.name`)}</h3>
                      <p>
                        <span>{lista.length} {lista.length === 1 ? t('restaurants.cityRestaurantsSingular') : t('restaurants.cityRestaurantsPlural')}</span>
                        {auki > 0 && <em className="ld-merkki ld-merkki--vihrea">{t('home.heroCities.openCount', { count: auki })}</em>}
                      </p>
                    </div>
                  </Link>
                );
              })}
              <Link to={to('/restaurants')} className="ev-kortti ld-laatta-kaikki">
                <div className="ld-laatta-teksti">
                  <h3>{ilmanNuolta(t('cities.shared.allRestaurants'))}</h3>
                  <p>{restaurants.length} {t('restaurants.cityRestaurantsPlural')}<Nuoli /></p>
                </div>
              </Link>
            </PitkaLista>
            {muutPaikat.length > 0 && (
              <p className="ld-muut-paikat">
                {muutPaikat.map((c) => <Link key={c} to={`${to('/restaurants')}#${c.toLowerCase().replace(/[^a-z]/g, '')}`}>{c}</Link>)}
              </p>
            )}
          </div>
        </section>
      </div>

      <section className="ev-osio" style={taustat('lumi', 'jaa')}>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={t('home.picksHeadline')} johdanto={t('home.picksLead')}>
            <Link to={to('/restaurants')} className="ev-nappi">{ilmanNuolta(t('home.picksCtaAll', { count: restaurants.length, cities: cities.length }))}<Nuoli /></Link>
          </OsionOtsikko>
          <div className="ld-rk-ruudukko ld-rk-ruudukko--rivit" data-maara={valinnat.length}>
            {valinnat.map((r) => <RavintolaKortti key={r.slug} r={r} aukiolot={aukiolot} kampanja="toppicks" paikka={paikanNimi(r)} />)}
          </div>
        </div>
      </section>

      <section className="ev-osio" style={taustat('jaa', 'lumi')}>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={t('home.cuisineHeadline')} johdanto={t('home.cuisineLead')} />
          <div className="ev-kortit ev-kortit--3 ev-kortit--rivit">
            {KEITTIO.map((x, i) => {
              const k = kuva(x.kuva);
              return (
                <Link key={x.polku} to={to(x.polku)} className="ev-kortti">
                  <div className="ev-kortti-kuva">
                    <img src={k.src} srcSet={k.srcSet} sizes="(min-width: 1024px) 480px, (min-width: 640px) 50vw, 118px" alt={imageAlt(k.src, locale)} width={k.w} height={k.h} loading="lazy" decoding="async" />
                  </div>
                  <div className="ev-kortti-sisus">
                    <h3>{keittio[i]?.title}</h3>
                    <p className="ev-kortti-teksti">{keittio[i]?.desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Myydyt mainospaikat. Vapaata paikkaa ei näytetä kävijälle. */}
      {AD_SLOTS.cards?.some(Boolean) && (
        <section className="ev-osio ld-ads" style={taustat('lumi', 'lumi')}>
          <div className="ev-sisus"><HomeAdSlots config={AD_SLOTS} locale={locale} /></div>
        </section>
      )}

      {/* Kesän ruokailu yöttömän yön aikaan näkyy etusivulla vain 1.5.–30.9. Sivu /midnight-sun-dining on valikossa ympäri vuoden. */}
      {kesa && (
        <section className="ev-osio" style={taustat('lumi', 'lumi')}>
          <div className="ev-sisus">
            <div className="ev-paneeli ev-jako">
              <div className="ev-jako-kuva">
                <img src={kuva(KESAKUVA).src} srcSet={kuva(KESAKUVA).srcSet} sizes="(min-width: 1024px) 790px, 100vw" alt={imageAlt(kuva(KESAKUVA).src, locale)} width={kuva(KESAKUVA).w} height={kuva(KESAKUVA).h} loading="lazy" decoding="async" />
              </div>
              <div className="ev-jako-teksti ev-jako-teksti--vasen">
                <h2 className="ev-h2">{t('midnightSunDining.nosto.otsikko')}</h2>
                <p>{t('midnightSunDining.nosto.teksti')}</p>
                <div className="ld-teko">
                  <Link to={to('/midnight-sun-dining')} className="ev-nappi">{t('midnightSunDining.nosto.opas')}<Nuoli /></Link>
                  <AffiliateCTA partner="hotels-seasonal" sid="home_midnight_sun_hotels" destination="Lapland, Finland" query={midsummerStay()} className="ev-nappi ev-nappi--toinen">
                    {t('midnightSunDining.nosto.majoitus')}<Nuoli suunta="ulos" />
                  </AffiliateCTA>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Varattavat retket ovat myytyjen mainospaikkojen alapuolella. */}
      <GygPicks yla="lumi" ala="lumi" />

      <section className="ev-osio" style={taustat('lumi', 'jaa')}>
        <div className="ev-sisus">
          <div className="ev-paneeli ev-jako ld-jako-oikea">
            <div className="ev-jako-kuva">
              <img src={kuva(YOKUVA).src} srcSet={kuva(YOKUVA).srcSet} sizes="(min-width: 1024px) 790px, 100vw" alt={imageAlt(kuva(YOKUVA).src, locale)} width={kuva(YOKUVA).w} height={kuva(YOKUVA).h} loading="lazy" decoding="async" style={{ objectPosition: '50% 70%' }} />
            </div>
            <div className="ev-jako-teksti ev-jako-teksti--vasen">
              <h2 className="ev-h2">{t('home.stayHeadline')}</h2>
              <p>{t('home.stayLead')}</p>
              <div className="ld-valinnat">
                {YOPYMINEN.map((c) => (
                  <AffiliateCTA key={c.slug} partner="hotels" sid={`home_stay_${c.slug}`} destination={`${c.city}, Finland`}>
                    {t(`cities.${c.slug}.name`)}<Nuoli suunta="ulos" />
                  </AffiliateCTA>
                ))}
              </div>
              <p className="ld-pieni">{t('kortti.kumppanilinkki')}</p>
            </div>
          </div>
        </div>
      </section>

      <Suspense fallback={<div style={{ minHeight: 420 }} />}>
        <LatestNews />
      </Suspense>

      <section className="ev-osio ld-sovellus" style={taustat('lumi', 'lumi')}>
        <div className="ev-sisus"><AppPromoHero /></div>
      </section>

      <section className="ev-osio" id="faq" style={taustat('lumi', 'jaa')}>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={t('home.faq.headline')} johdanto={t('home.faq.lead')} />
          <Kysymykset
            items={kysymykset.map((f, i) => ({
              q: f.question,
              a: (
                <>
                  <p>{f.answer}</p>
                  <p className="ld-ukk-linkit">
                    {(UKK_LINKIT[i] ?? []).map((k) => <Link key={k} to={to(POLUT[k])}>{t(`nav:links.${k}`)}</Link>)}
                  </p>
                </>
              ),
            }))}
          />
          <p className="ld-ukk-lisaa">
            {t('home.faq.stillWonderingKicker')} {t('home.faq.stillWonderingBodyPrefix')}
            <a href="mailto:info@laplandvibes.com" className="ld-linkki">info@laplandvibes.com</a>
            {t('home.faq.stillWonderingBodySuffix')}
          </p>
        </div>
      </section>

      <KuvienTekijat kumppanit kuvat={[HERO, ...DINING_CITIES.map((c) => c.kuva), ...KEITTIO.map((x) => x.kuva), ...(kesa ? [KESAKUVA] : []), YOKUVA]} ravintolat={valinnat} uutiskuvat={UUTISTEN_TEKIJAT} />
      <Newsletter />
    </>
  );
}
