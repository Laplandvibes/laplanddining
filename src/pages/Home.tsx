
import ProductRail, { type RailLang } from '../shared/ads/ProductRail'
import suomikauppaRail from '../shared/ads/rails/suomikauppa'
import suomikauppaPicks from '../shared/ads/data/suomikauppaPicks'
import { useTranslation } from 'react-i18next';
import Hreflang from '../i18n/Hreflang';
import { useLocale } from '../i18n/useLocale';
import { bebasEm, Fraasit, ilmanValeja, riveiksi } from '../lib/otsikkoRivit';
import { ChevronDown, MapPin, Star, UtensilsCrossed, Flame, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import AffiliateCTA from '../components/AffiliateCTA';
import EditorsPicks from '../components/EditorsPicks';
import NewsletterInline from '../shared/NewsletterInline';
import FAQ from '../components/FAQ';
import { DINING, PHOTO, photoSrcSet, seasonal } from '../data/images';
import PhotoCredit, { CreditRow } from '../components/PhotoCredit';
import { imageAlt } from '../data/imageAlts';
import { restaurants, cities } from '../data/restaurants';
import HomeAdSlots from '../shared/HomeAdSlots';
import { AD_SLOTS } from '../data/partners';
import GygPicks from '../components/GygPicks';
import { AppPromoHero } from '../components/AppPromo';
import { lazy, Suspense } from 'react';
import { midsummerStay } from '../lib/midnightSun';
import JsonLd from '../components/JsonLd';

/**
 * Uutisnosto (src/news/): laiskasti ladattuna, jotta etusivun nippu ei kanna
 * uutisosion koodia eika 12 kielen tekstejä. `.nw` antaa osion omat muuttujat
 * ja tumman pohjan — sama kuori kuin /news-sivuilla (laplandnature 24.9.2026).
 */
const LatestNews = lazy(() => import('../news/LatestNews'));

interface CuisineCardI18n { title: string; desc: string }
interface FAQItemI18n { question: string; answer: string }

// Each experience card routes to the pillar page that goes deep on it.
const cuisineCardsMeta = [
  // Pexels 5395184 (Pexels License, ladattu 2020): paikaton annoskuva, alt = kortin otsikko.
  { image: PHOTO.platedFish, icon: Star, href: '/fine-dining' },
  // Vesa 18.10.2026: "jos menen kota illallinen miksi se menee food historiaan?" Kortti lupaa kota-illallisen,
  // joten se vie paikkaan jossa sen saa: Saamen Kammi (Levi) on maan alle rakennettu turvekammi, jossa syödään
  // avotulen äärellä (kammi.fi). Kotahovi on vain nimetty kodan mukaan, eikä Ylläskodan sivu mainitse kotaa.
  { image: DINING.kotaFire, icon: Flame, href: '/city/levi#kittila-saamen-kammi' },
  { image: DINING.ingredients, icon: UtensilsCrossed, href: '/local-food' },
];

export default function Home() {
  const { t } = useTranslation('pages');
  const { to, locale } = useLocale();
  // Heron otsikko on yksi lause: tietokoneella se kootaan lauseen rakenteesta yhdelle tai kahdelle riville
  // ("Descubra los mejores / restaurantes de Laponia"), ks. lib/otsikkoRivit.
  const h1 = riveiksi(t('home.heroH1'), locale, (s) => bebasEm(s, 0.025));

  const cuisineCardsCopy = (t('home.cuisineCards', { returnObjects: true }) as CuisineCardI18n[]) || [];
  // FAQPage JSON-LD is generated from the same localized items the visible
  // <FAQ /> accordion renders, so schema and on-page content stay in lockstep
  // (Google structured-data guideline: FAQ markup must match visible content).
  const faqItems = (t('home.faq.items', { returnObjects: true }) as FAQItemI18n[]) || [];

  return (
    <>
      <title>{t('home.title')}</title>
      <meta name="description" content={t('home.description')} />
      <Hreflang path="/" />
      {faqItems.length > 0 && (
        <JsonLd data={{
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqItems.map((f) => ({
              '@type': 'Question',
              name: f.question,
              acceptedAnswer: { '@type': 'Answer', text: f.answer },
            })),
          }} />
      )}

      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="relative min-h-[100svh] flex items-center justify-center overflow-hidden">
        {/* 4.10.2026: tekoälykuvituksen tilalle aito ravintolasali (Kemin Meripuiston paviljonki,
            Estormiz, CC0), talvella lumiset puut ikkunoissa ja kesällä vihreät. Esilataus samalla
            kausisäännöllä index.html:ssä. */}
        <img
          src={seasonal(PHOTO.pavilionWinter, PHOTO.pavilionSummer)}
          srcSet={photoSrcSet(seasonal(PHOTO.pavilionWinter, PHOTO.pavilionSummer))}
          sizes="100vw"
          alt={t('home.heroAlt')}
          className="absolute inset-0 w-full h-full object-cover"
          loading="eager"
          decoding="async"
          fetchPriority="high"
        />
        <PhotoCredit src={seasonal(PHOTO.pavilionWinter, PHOTO.pavilionSummer)} locale={locale} />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to top, rgba(15,23,42,0.86) 0%, rgba(15,23,42,0.66) 50%, rgba(15,23,42,0.48) 100%)',
          }}
        />

        {/* Vesa 3.10.2026: "tehdään turhaan kolmirivisiä". 848 px:n palstassa ja 106 px:n koolla otsikko oli 3–4 riviä
            de/ja/es/pt-BR/fr/it ja fi:llä yhden sanan loppurivi. lg+: palsta 1104 px (@container), rivit lauseesta
            (riveiksi) ja koko = pienempi kahdesta, suunniteltu --h1-max tai koko jolla pidempi rivi mahtuu (100cqi / em).
            Puhelin ja tabletti pitävät entisen koon ja rivityksen; ja/zh katkeavat vain fraasien välistä. */}
        <div className="@container relative z-10 text-center px-4 sm:px-6 w-full max-w-4xl lg:max-w-6xl mx-auto">
          <h1
            className={`font-heading text-5xl sm:text-6xl md:text-7xl lg:[--h1-max:6rem] xl:[--h1-max:clamp(96px,1.5vw_+_76.8px,115.2px)] lg:[font-size:min(var(--h1-max),calc(100cqi/var(--h1-em)))] text-white tracking-wide leading-tight mb-6 drop-shadow-[0_2px_18px_rgba(0,0,0,0.9)]${ilmanValeja(locale) ? ' [word-break:keep-all] [overflow-wrap:anywhere]' : ''}`}
            style={{ ['--h1-em' as string]: h1.em.toFixed(2) }}
          >
            {h1.rivit.map((r, i) => (
              <span key={i} className="lg:block">
                {i > 0 && (ilmanValeja(locale) ? <wbr /> : ' ')}
                <Fraasit text={r} lang={locale} />
              </span>
            ))}
          </h1>
          <p className="text-lg sm:text-xl text-white max-w-2xl xl:max-w-4xl mx-auto max-lg:w-fit max-lg:text-left mb-10 font-body leading-relaxed drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] xl:text-2xl">
            {t('home.heroLead')}
          </p>
          {/* Puhelimella (alle 640 px) napit pinossa saman levyisinä (gate:tabletti laaja 9.11.2026). */}
          <div className="flex flex-col items-stretch gap-3 max-w-sm mx-auto sm:max-w-none sm:flex-row sm:items-center sm:justify-center">
            <Link
              to={to('/restaurants')}
              className="inline-flex items-center justify-center gap-2 bg-amber hover:bg-amber-warm text-night px-8 py-4 rounded-full font-semibold text-lg transition-all duration-300 hover:scale-105 shadow-lg shadow-black/30 no-underline"
            >
              {t('home.heroCtaExplore')}
              <ChevronDown size={20} />
            </Link>
            <Link
              to={to('/fine-dining')}
              className="inline-flex items-center justify-center gap-2 bg-white/10 backdrop-blur-sm border border-white/30 hover:border-amber/60 hover:bg-white/15 text-white px-8 py-4 rounded-full font-semibold text-lg transition-all duration-300 no-underline"
            >
              {t('home.heroCtaFine')}
            </Link>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <ChevronDown size={28} className="text-white/80" />
        </div>
      </section>




      {/* Pääkumppaninauha on nyt App-tasolla navin alla (SponsorStrip) —
          ei enää erillistä banneria tähän. */}

      {/* ── Cuisine Highlights — alustus ennen ravintolanostoja. Kolme
          pilarikorttia, jokainen linkittää omalle syventävälle sivulleen.
          ─────────────────────────────────────────────────────────────
          🔴 TÄMÄ ON HERON ALLA TARKOITUKSELLA, ÄLÄ SIIRRÄ TOIMITUKSEN
          VALINTOJA TAKAISIN TÄHÄN. Vesa 8.9.2026: *"pitäisikö tässä etusivulla
          kuitenkin olla vähän jotain alustusta ensin, heti tulee 6 iso
          ravintolamainosta? ne voisi olla vähän syvemmällä, jotta tää alue
          säilyy joskus aidosti maksaville asiakkaille."*

          Tämä KUMOAA 3.8.2026 järjestyksen (*"koko etusivu on kaikkea muuta
          kuin ruokaa"*), jolloin `EditorsPicks` nostettiin heti heron alle.
          Se ongelma ei palaa: keittiön kohokohdat OVAT ruokaa ja ne alkavat
          heti hero jälkeen, eli lukija näkee ruokaa yhä ruudulla 2 — vain
          nimetyt ravintolat siirtyivät yhden osion alemmas.

          🔴🔴 Paikkaa EI merkitä mainospaikaksi millään tavalla. Vesa samassa
          viestissä: *"mutta ei merkitä mitenkään, ei siis aiheuteta yrittäjille
          tunnetta että oot etusivulla ilmatteeksi, ei kannata maksaa."* Eli ei
          "mainospaikka vapaana" -merkintää eikä muutakaan vihjettä siitä että
          tila on myytävissä. */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-night/95 aurora-glow">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="font-heading text-4xl sm:text-5xl text-white tracking-wide mb-4">
              {t('home.cuisineHeadline')}
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto max-lg:w-fit max-lg:text-left">
              {t('home.cuisineLead')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:max-lg:[&>*:last-child:nth-child(odd)]:col-span-2 sm:max-lg:[&>*:last-child:nth-child(odd)]:justify-self-center sm:max-lg:[&>*:last-child:nth-child(odd)]:w-[calc(50%_-_1rem)]">
            {cuisineCardsMeta.map((card, i) => {
              const Icon = card.icon;
              const copy = cuisineCardsCopy[i];
              const title = copy?.title ?? '';
              const desc = copy?.desc ?? '';
              return (
                <Link
                  key={title || i}
                  to={to(card.href)}
                  className="group relative rounded-3xl overflow-hidden h-96 block no-underline"
                >
                  <img
                    src={card.image}
                    srcSet={photoSrcSet(card.image)}
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    alt={title}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-night via-night/60 to-transparent" />
                  <div className="relative z-10 h-full flex flex-col justify-end p-6">
                    <div className="w-12 h-12 bg-amber/20 rounded-xl flex items-center justify-center mb-3">
                      <Icon size={24} className="text-amber" />
                    </div>
                    <h3 className="font-heading text-2xl text-white tracking-wide mb-2">
                      {title}
                    </h3>
                    <p className="text-gray-300 text-sm leading-relaxed">{desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>
          {/* Korttien avoimen lisenssin kuvien tekijät ruudukon alle (kortti on linkki). */}
          <CreditRow
            items={cuisineCardsMeta.map((card, i) => ({ label: cuisineCardsCopy[i]?.title ?? '', src: card.image }))}
            locale={locale}
            className="mt-6"
          />
        </div>
      </section>

      {/* ── Toimituksen valinnat — kuusi käsin valittua ravintolaa.
          Siirretty yhden osion alemmas 8.9.2026 (ks. perustelu Cuisine
          Highlightsin yltä). Ruokaa on silti näytöllä 2, koska keittiön
          kohokohdat tulevat heti heron jälkeen. */}
      <EditorsPicks />

      {/* ── Midnight Sun Dining (kesä-sääntö) ─────────────────────── */}
      <section className="relative py-16 sm:py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-900/30 via-night to-night" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_30%,rgba(253,224,71,0.10)_0%,transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_70%,rgba(148,163,184,0.06)_0%,transparent_50%)]" />

        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-8 md:gap-10 lg:gap-12 items-center">
            <div className="md:col-span-2 relative aspect-[4/5] md:aspect-auto md:h-96 rounded-3xl overflow-hidden shadow-2xl shadow-amber/15">
              <img
                src={PHOTO.midnightSunOunasvaara1953}
                srcSet={photoSrcSet(PHOTO.midnightSunOunasvaara1953)}
                sizes="(min-width: 768px) 40vw, 100vw"
                alt={imageAlt(PHOTO.midnightSunOunasvaara1953, locale)}
                className="absolute inset-0 w-full h-full object-cover"
                loading="lazy"
                decoding="async"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-night/60 via-transparent to-yellow-900/30" />
              <PhotoCredit src={PHOTO.midnightSunOunasvaara1953} locale={locale} />
              <div className="absolute top-4 left-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-night/70 backdrop-blur-md border border-yellow-300/40">
                <Sun size={12} className="text-yellow-200" />
                <span className="text-yellow-100 text-[10px] font-bold tracking-[0.2em] uppercase">
                  {t('home.midnightBadge')}
                </span>
              </div>
            </div>
            {/* Alle 768 px kuva on tekstin yläpuolella, joten yläotsikko, otsikko ja napit keskiakselille ja
                leipäteksti keskitetyssä palstassa vasemmalle (gate:tabletti laaja 9.11.2026). 768 px+ teksti
                on kuvan vieressä ja pysyy vasemmalla (vaakarivi). */}
            <div className="md:col-span-3 max-md:text-center">
              <p className="text-yellow-300/90 text-xs font-semibold tracking-[0.25em] uppercase mb-3">
                {t('home.midnightKicker')}
              </p>
              <h2 className="font-heading text-4xl sm:text-5xl text-white tracking-wide mb-5 leading-tight">
                {t('home.midnightHeadline1')}<br />
                <span className="text-yellow-200">{t('home.midnightHeadline2')}</span>
              </h2>
              <p className="text-white/65 text-base sm:text-lg leading-relaxed mb-7 max-w-xl max-md:mx-auto max-md:w-fit max-md:text-left">
                {t('home.midnightBody')}
              </p>
              <div className="flex flex-col items-stretch gap-3 max-w-sm mx-auto sm:max-w-none sm:flex-row sm:flex-wrap sm:justify-center md:mx-0 md:justify-start">
                <Link
                  to={to('/midnight-sun-dining')}
                  className="inline-flex items-center justify-center gap-2 bg-amber hover:bg-amber-warm text-night px-6 py-3 rounded-full font-bold text-sm transition-all duration-300 hover:scale-105 no-underline shadow-lg shadow-black/30"
                >
                  {t('home.midnightCtaGuide')}
                  <Sun size={16} />
                </Link>
                <AffiliateCTA
                  partner="hotels-seasonal"
                  sid="home_midnight_sun_hotels"
                  destination="Lapland, Finland"
                  query={midsummerStay()}
                  className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 border border-white/25 text-white px-6 py-3 rounded-full font-semibold text-sm transition-all duration-300 no-underline"
                >
                  {t('home.midnightCtaStays')}
                </AffiliateCTA>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Kumppaniosio: kakkospääkumppani + premium-kohdepaikat (LV Media).
          v2.0: siirretty ruokasisällön (valinnat + pilarit + kesä) alle —
          myyty kortti näkyy yhä etusivulla, mutta tyhjä house-ad ei enää
          omista näyttöä 2–3 ennen ensimmäistäkään ravintolaa. */}
      <HomeAdSlots config={AD_SLOTS} locale={locale} className="bg-night" />
      {/* Oikea tuoterivi tyhjän house-ad-kortin tilalle (Vesa 4.9.). */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <ProductRail partner={suomikauppaRail} snapshot={suomikauppaPicks} lang={locale as RailLang} sid="home_finnish_pantry" variant="dark" />
      </div>

      {/* ── By Destination — kaupunki-indeksi (18 kohdetta) ────────── */}
      <section className="relative py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-night via-night-light/45 to-night overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber/5 rounded-full blur-[120px] animate-[aurora-drift_10s_ease-in-out_infinite]" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-cyan-500/5 rounded-full blur-[100px] animate-[aurora-drift_14s_ease-in-out_infinite_reverse]" />

        <div className="relative z-10 max-w-7xl mx-auto text-center">
          <h2 className="font-heading text-4xl sm:text-5xl text-white tracking-wide mb-4">
            {t('home.destinationsHeadline')}
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto max-lg:w-fit max-lg:text-left mb-12">
            {t('home.destinationsLead')}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            {cities.map((city, i) => (
              <Link
                key={city}
                to={to(`/restaurants#${city.toLowerCase().replace(/[^a-z]/g, '')}`)}
                className="group px-6 py-3 bg-white/5 border border-white/10 rounded-full text-white hover:bg-amber/10 hover:border-amber/40 hover:text-amber hover:shadow-[0_0_20px_-5px_rgba(0,0,0,0.5)] hover:scale-105 transition-all duration-300 font-medium no-underline"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <MapPin size={14} className="inline mr-2 -mt-0.5 group-hover:text-amber transition-colors" />
                {city}
              </Link>
            ))}
          </div>

          {/* Stats — verified counts only, no manufactured "100%" */}
          <div className="mt-16 grid grid-cols-3 gap-3 md:gap-4 max-w-3xl mx-auto">
            {[
              { value: String(restaurants.length), label: t('home.statsVerified') },
              { value: String(cities.length), label: t('home.statsDestinations') },
              { value: '2026', label: t('home.statsYear') },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-3xl border border-white/10 bg-night/85 backdrop-blur-md p-4 md:p-5 text-center shadow-[0_8px_30px_rgba(0,0,0,0.35)]"
              >
                <p className="font-heading text-4xl md:text-5xl text-amber tracking-wide">{s.value}</p>
                <p className="text-white/75 text-xs md:text-sm mt-1 leading-snug">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Varattavat GYG-tuotteet — myytyjen mainospaikkojen ALAPUOLELLA
          (mainosmalli-invariantti säilyy v2.0:ssa). Korvaa myös vanhan
          erillisen "Food tours" -bandin: kaksi GYG-osiota samalla sivulla
          oli tuplausta. */}
      <GygPicks />

      {/* ── Stay & Eat — hotel booking band (worker-routed partners) ── */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8 overflow-hidden bg-gradient-to-br from-night via-night-light to-night">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgba(148,163,184,0.05)_0%,transparent_60%)]" />
        <div className="relative z-10 max-w-5xl mx-auto text-center">
          <p className="text-vibe-pink text-xs font-semibold tracking-[0.25em] uppercase mb-3">
            {t('home.stayKicker')}
          </p>
          <h2 className="font-heading text-4xl sm:text-5xl text-white tracking-wide mb-5">
            {t('home.stayHeadline')}
          </h2>
          <p className="text-white/80 text-base max-w-2xl mx-auto max-lg:w-fit max-lg:text-left mb-9 leading-relaxed">
            {t('home.stayLead')}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto">
            {[
              { city: 'Rovaniemi', sid: 'home_stay_rovaniemi' },
              { city: 'Levi', sid: 'home_stay_levi' },
              { city: 'Inari', sid: 'home_stay_inari' },
              { city: 'Saariselkä', sid: 'home_stay_saariselka' },
            ].map((c) => (
              <AffiliateCTA
                key={c.city}
                partner="hotels"
                sid={c.sid}
                destination={`${c.city}, Finland`}
                className="inline-flex items-center justify-center gap-1.5 bg-[#DB2777] hover:bg-[#BE185D] text-white px-4 py-3 rounded-full font-bold text-sm transition-all duration-200 no-underline shadow-md shadow-black/30 min-h-[44px]"
              >
                {c.city}
              </AffiliateCTA>
            ))}
          </div>
          <p className="text-white/55 text-xs mt-6">
            {t('home.stayAffiliateNote')}
            <Link to={to('/about')} className="underline hover:text-white/80 ml-1">{t('home.stayAffiliateLink')}</Link>.
          </p>
        </div>
      </section>

      {/* App-nosto: pysyy etusivulla (verkoston 26/26-rollout), mutta v2.0:ssa
          ruokatarinan jälkeen ennen FAQ:ta — ei enää keskellä ravintolasisältöä.
          🔴 Leveyskehys pakollinen: AppPromoHero on täysleveä komponentti, ja
          ilman konttia kortti venyi 2 000 px näytöllä laidasta laitaan
          (Vesa 3.8.: "miksi appi mainos venyy koko näytön??"). */}
      <div className="nw">
        <Suspense fallback={<div style={{ minHeight: 420 }} />}>
          <LatestNews />
        </Suspense>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AppPromoHero />
      </div>

      {/* ── FAQ (visible accordion backing the FAQPage JSON-LD) ──── */}
      <FAQ />

      {/* [LV-CONSENT-KIELI 2026-08-16] lang eksplisiittisesti URL:sta: ilman
          proppia komponentti lukee document.documentElement.lang render-hetkellä,
          joka asetetaan vasta effectissä → suostumus renderöityi englanniksi.
          privacyHref lokaaliprefiksillä samasta syystä (hubin 0bf517d-malli). */}
      <NewsletterInline
        siteId="laplanddining"
        lang={locale}
        privacyHref={to('/privacy')}
        supabaseUrl={import.meta.env.VITE_SUPABASE_URL}
        supabaseAnonKey={import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}
      />

    </>  );
}
