import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect, lazy, Suspense, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocale } from './i18n/useLocale';
import LocaleAutoRedirect from './i18n/LocaleAutoRedirect';
import Navbar from './components/Navbar';
import SharedFooter from './components/Footer';
import type { FooterDict } from './shared/Footer';
import OsioonVieritys from './shared/OsioonVieritys';
import Evastelippu from './shared/evasteet/Evastelippu';
import { EVASTEET } from './evasteasetukset';
import NewsletterPopup from './components/NewsletterPopup';
import SponsorStrip from './shared/SponsorStrip';
import { AD_SLOTS } from './data/partners';
import { AppPromoNudge } from './components/AppPromo';
const Home = lazy(() => import('./pages/Home'))
const Restaurants = lazy(() => import('./pages/Restaurants'))
const Cities = lazy(() => import('./pages/Cities'))
const CityPage = lazy(() => import('./pages/CityPage'))
const FineDining = lazy(() => import('./pages/FineDining'))
const About = lazy(() => import('./pages/About'))
const FoodHistory = lazy(() => import('./pages/FoodHistory'))
const LocalFood = lazy(() => import('./pages/LocalFood'))
const MidnightSunDining = lazy(() => import('./pages/MidnightSunDining'))
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'))
const Terms = lazy(() => import('./pages/Terms'))
const CookiePolicy = lazy(() => import('./pages/CookiePolicy'))
const NewsIndex = lazy(() => import('./news/NewsIndex'))
const NewsArticle = lazy(() => import('./news/NewsArticle'))
const NotFound = lazy(() => import('./pages/NotFound'))
/**
 * 🔴 The app layout's landmark, EXCEPT on /terms.
 *
 * shared/Legal/TermsContent opens its own <main>; nesting it inside this one is
 * invalid HTML and gives a screen reader two "main" regions. Its siblings
 * PrivacyContent/CookieContent open a <div>, so only /terms is affected.
 * Measured from the rendered DOM 2026-08-13 (12 network sites) -- the raw HTML
 * has zero <main> elements, so this is invisible to grep.
 *
 * Do NOT "simplify" this back to a plain <main>.
 */
function MainOrDiv({ children }: { children?: ReactNode }) {
  const { pathname } = useLocation();
  const Tag = /(^|\/)terms\/?$/.test(pathname) ? 'div' : 'main';
  return <Tag className="pt-16">{children}</Tag>;
}

function useFooterPillarLinks() {
  const { t, i18n } = useTranslation('common');
  const tx = (key: string, fallback: string): string =>
    i18n.exists(`common:${key}`) ? (t(key) as string) : fallback;
  return [
    { name: tx('footer.pillars.restaurants', 'Restaurants'),         href: '/restaurants' },
    { name: tx('footer.pillars.fineDining',  'Fine Dining'),         href: '/fine-dining' },
    { name: tx('footer.pillars.midnightSun', 'Midnight Sun Dining'), href: '/midnight-sun-dining' },
    { name: tx('footer.pillars.foodHistory', 'Food Story'),          href: '/food-history' },
    { name: tx('footer.pillars.localFood',   'Local Food'),          href: '/local-food' },
    { name: tx('footer.pillars.news',        'News'),                href: '/news' },
  ];
}

function useFooterDict(): FooterDict {
  const { t, i18n } = useTranslation('common');
  const tx = (key: string): string | undefined =>
    i18n.exists(`common:${key}`) ? (t(key) as string) : undefined;
  return {
    networkBadge: tx('footer.networkBadge'),
    tagline: tx('footer.tagline'),
    groups: {
      stay:       tx('footer.groups.stay'),
      eatDrink:   tx('footer.groups.eatDrink'),
      do:         tx('footer.groups.do'),
      explore:    tx('footer.groups.explore'),
      essentials: tx('footer.groups.essentials'),
    },
    travelGuideKicker: tx('footer.travelGuideKicker'),
    about: {
      eyebrow: tx('footer.about.eyebrow'),
      body:    tx('footer.about.body'),
      badge:   tx('footer.about.badge'),
    },
    spottedError: {
      title: tx('footer.spottedError.title'),
      body:  tx('footer.spottedError.body'),
      cta:   tx('footer.spottedError.cta'),
    },
    partner: {
      title: tx('footer.partner.title'),
      body:  tx('footer.partner.body'),
      cta:   tx('footer.partner.cta'),
    },
    press: {
      title: tx('footer.press.title'),
      body:  tx('footer.press.body'),
      cta:   tx('footer.press.cta'),
    },
    affiliate: tx('footer.affiliate'),
    copyright: tx('footer.copyright'),
    websiteBy: tx('footer.websiteBy'),
    legal: {
      privacy: tx('footer.legal.privacy'),
      cookie:  tx('footer.legal.cookie'),
      terms:   tx('footer.legal.terms'),
      contact: tx('footer.legal.contact'),
    },
    siteLabels: {
      hotelDeals: tx('footer.siteLabels.hotelDeals'),
      staysCabins: tx('footer.siteLabels.staysCabins'),
      whereToStay: tx('footer.siteLabels.whereToStay'),
      familyFriendly: tx('footer.siteLabels.familyFriendly'),
      localFood: tx('footer.siteLabels.localFood'),
      fineDining: tx('footer.siteLabels.fineDining'),
      barsPubs: tx('footer.siteLabels.barsPubs'),
      activities: tx('footer.siteLabels.activities'),
      huskySafaris: tx('footer.siteLabels.huskySafaris'),
      skiResorts: tx('footer.siteLabels.skiResorts'),
      snowmobileTours: tx('footer.siteLabels.snowmobileTours'),
      spaWellness: tx('footer.siteLabels.spaWellness'),
      nightlife: tx('footer.siteLabels.nightlife'),
      natureParks: tx('footer.siteLabels.natureParks'),
      travelGuide: tx('footer.siteLabels.travelGuide'),
      christmas: tx('footer.siteLabels.christmas'),
      giftsSouvenirs: tx('footer.siteLabels.giftsSouvenirs'),
      travelBlog: tx('footer.siteLabels.travelBlog'),
      dealsOffers: tx('footer.siteLabels.dealsOffers'),
      transport: tx('footer.siteLabels.transport'),
      carRental: tx('footer.siteLabels.carRental'),
      workInLapland: tx('footer.siteLabels.workInLapland'),
    },
  };
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) return; // honour anchor jumps from in-page links
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function LocaleSync() { useLocale(); return null; }

function AppLayout() {
  useTranslation('common');
  const { locale } = useLocale();
  const pillarLinks = useFooterPillarLinks();
  const dict = useFooterDict();
  // Etusivulla ei vapaan paikan myyntinauhaa heron yläpuolella (Vesa 8.12.2026: "Julkaise, rivi pois").
  // Myyty pääkumppani näkyy yhä joka sivulla, myös etusivulla.
  const { pathname } = useLocation();
  const etusivu = /^\/(?:(?:fi|de|ja|es|br|cn|kr|fr|it|nl|sv)\/?)?$/.test(pathname);
  return (
    <div className="min-h-screen bg-night text-white">
      <ScrollToTop />
      <OsioonVieritys />
      <LocaleAutoRedirect />
      <LocaleSync />
      <Navbar />
      <MainOrDiv>
        {/* Pääkumppaninauha — sivuston näkyvin mainospaikka, joka sivulla
            heti navin alla. Tyhjänä myyntinauha → LV Media -portaali (ei etusivulla). */}
        <SponsorStrip
          partner={AD_SLOTS.mainPartner ?? null}
          siteSlug={AD_SLOTS.siteSlug}
          locale={locale}
          showHouseAd={!etusivu}
        />
        <Suspense fallback={<div className="min-h-screen" />}>
          <Routes>
          {(['', '/fi', '/de', '/ja', '/es', '/br', '/cn', '/kr', '/fr', '/it', '/nl', '/sv'] as const).flatMap((prefix) => [
            <Route key={`${prefix}/`} path={prefix === '' ? '/' : prefix} element={<Home />} />,
            <Route key={`${prefix}/restaurants`} path={`${prefix}/restaurants`} element={<Restaurants />} />,
            <Route key={`${prefix}/cities`} path={`${prefix}/cities`} element={<Cities />} />,
            // Kaupunkisivut: yksi parametroitu reitti, ei 13 kovakoodattua.
            // Tuntematon slug palauttaa CityPagesta verkoston 404:n, joten
            // /city/mika-tahansa ei tuota indeksoitavaa tyhjaa runkoa.
            <Route key={`${prefix}/city/:slug`} path={`${prefix}/city/:slug`} element={<CityPage />} />,
            <Route key={`${prefix}/fine-dining`} path={`${prefix}/fine-dining`} element={<FineDining />} />,
            <Route key={`${prefix}/midnight-sun-dining`} path={`${prefix}/midnight-sun-dining`} element={<MidnightSunDining />} />,
            <Route key={`${prefix}/food-history`} path={`${prefix}/food-history`} element={<FoodHistory />} />,
            <Route key={`${prefix}/local-food`} path={`${prefix}/local-food`} element={<LocalFood />} />,
            // Uutisosio (src/news/) — sama reittipari jokaiselle kieliprefiksille.
            // 🔴 Lista tulee samasta järjestyksestä kuin scripts/news-prerender.mjs:n LOCALES;
            // käsin kirjoitettuna yhden kielen puuttuminen olisi hiljainen 404 vain siellä.
            <Route key={`${prefix}/news`} path={`${prefix}/news`} element={<NewsIndex />} />,
            <Route key={`${prefix}/news/:slug`} path={`${prefix}/news/:slug`} element={<NewsArticle />} />,
            <Route key={`${prefix}/about`} path={`${prefix}/about`} element={<About />} />,
            <Route key={`${prefix}/privacy`} path={`${prefix}/privacy`} element={<PrivacyPolicy />} />,
            <Route key={`${prefix}/terms`} path={`${prefix}/terms`} element={<Terms />} />,
            <Route key={`${prefix}/cookie-policy`} path={`${prefix}/cookie-policy`} element={<CookiePolicy />} />,
          ])}
          {/* Catch-all — unknown URLs get the shared network 404 instead of a blank page. */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </MainOrDiv>
      <SharedFooter pillarLinks={pillarLinks} dict={dict} />
      <Evastelippu asetukset={EVASTEET} />
      <NewsletterPopup />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    {/* App promo: engagement-triggered, never on arrival. */}
      <AppPromoNudge />
      </BrowserRouter>
  );
}
