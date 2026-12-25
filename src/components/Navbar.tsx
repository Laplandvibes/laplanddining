import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronDown, Menu, X } from 'lucide-react';
import EcosystemMenu from '../shared/EcosystemMenu';
import LanguageSwitcher from '../i18n/LanguageSwitcher';
import { useLocale } from '../i18n/useLocale';
import { homeAria } from '../lib/a11yNimet';
import { DINING_CITIES } from '../data/diningCities';
import { juhlapyhaNyt } from '../shared/openNow/juhlapyhat';
import { ilmanNuolta } from './evOsat';
import '../shared/uusiIlme/ylapalkki.css';
import './ylaosa.css';

/**
 * Yläpalkki uuden ilmeen mukaisesti (malli laplandskiresorts.com): valkoinen palkki, sininen vasen pää ja virallinen sanamerkki.
 * Valikossa ovat ravintolat, 14 paikkakuntaa, fine dining ja muut ruokasivut. Pinkki nappi vie ravintolaluetteloon, jossa näkyvät vain
 * nyt auki olevat. Ennen palkissa oli kuusi linkkiä rinnakkain, eikä paikkakuntasivuille päässyt palkista lainkaan.
 *
 * Sanamerkin leveys em-yksikköinä: tiedosto on 1286 x 143, ja kirjaimet ovat yhtä korkeat kuin muilla sivustoilla (skiresorts 1535 x 147
 * leveydellä 6,03 em). Koko puhelimella ja tabletilla vapaan tilan mukaan (index.css LV-NAV-SANAMERKKI).
 */
const SANAMERKKI_SUHDE = 5.2;
const WM_STYLE = { '--lv-wm-k': SANAMERKKI_SUHDE } as CSSProperties;

const sama = (a: string, b: string) => a.replace(/\/+$/, '') === b.replace(/\/+$/, '');

interface Kohta { to: string; nimi: string }

/** Tietokoneen alasvetovalikko: avautuu napautuksesta ja osoittimella, sulkeutuu Esc-näppäimellä, ohi napautettaessa ja sivun vaihtuessa. */
function Alasveto({ nimi, nyt, leve, children }: { nimi: string; nyt: boolean; leve?: boolean; children: ReactNode }) {
  const [auki, setAuki] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const ajastin = useRef<number | undefined>(undefined);
  const { pathname } = useLocation();
  useEffect(() => { setAuki(false); }, [pathname]);
  useEffect(() => {
    if (!auki) return;
    const nappain = (e: KeyboardEvent) => { if (e.key === 'Escape') setAuki(false); };
    const ohi = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setAuki(false); };
    document.addEventListener('keydown', nappain);
    document.addEventListener('mousedown', ohi);
    return () => { document.removeEventListener('keydown', nappain); document.removeEventListener('mousedown', ohi); };
  }, [auki]);
  const kohta = (v: boolean) => { window.clearTimeout(ajastin.current); ajastin.current = window.setTimeout(() => setAuki(v), 150); };
  return (
    <div ref={ref} className="relative" onMouseEnter={() => kohta(true)} onMouseLeave={() => kohta(false)}>
      <button
        type="button"
        aria-expanded={auki}
        aria-haspopup="true"
        onClick={() => { window.clearTimeout(ajastin.current); setAuki((v) => !v); }}
        className={`inline-flex min-h-9 items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition-colors yp-linkki${nyt ? ' yp-nyt' : ''}`}
      >
        {nimi}
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${auki ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {/* Linkit ovat aina sivulla, myös valikon ollessa kiinni: hakukone löytää niistä paikkakuntasivut. */}
      <div hidden={!auki} className={`absolute left-1/2 top-full z-50 mt-2 -translate-x-1/2 rounded-2xl border border-[#B4C7DD] bg-white p-4 shadow-[0_24px_50px_-18px_rgba(0,47,108,0.45)] ${leve ? 'w-[460px]' : 'w-64'}`}>
        {children}
      </div>
    </div>
  );
}

function PaneelinLinkki({ kohta, polku }: { kohta: Kohta; polku: string }) {
  const nyt = sama(polku, kohta.to);
  return (
    <Link to={kohta.to} className={`block rounded-xl px-3 py-2.5 text-[15px] font-semibold no-underline transition-colors hover:bg-[#EAF2FB] ${nyt ? 'bg-[#EAF2FB] text-[#BE185D]' : 'text-[#0F172A]'}`}>
      {kohta.nimi}
    </Link>
  );
}

const ryhma = 'mb-1.5 mt-4 px-4 text-sm font-semibold text-[#475569]';

export default function Navbar() {
  const [auki, setAuki] = useState(false);
  const [vieritetty, setVieritetty] = useState(false);
  const { pathname, search } = useLocation();
  const { t } = useTranslation(['nav', 'pages', 'common']);
  const { to, locale } = useLocale();

  const ravintolat: Kohta = { to: to('/restaurants'), nimi: t('links.restaurants') };
  const fine: Kohta = { to: to('/fine-dining'), nimi: t('links.fineDining') };
  const paikat: Kohta[] = DINING_CITIES.map((c) => ({ to: to(`/city/${c.slug}`), nimi: t(`pages:cities.${c.slug}.name`) }));
  const kaikkiPaikat: Kohta = { to: to('/cities'), nimi: t('pages:cities.h1') };
  const muut: Kohta[] = [
    { to: to('/local-food'), nimi: t('links.localFood') },
    { to: to('/food-history'), nimi: t('links.foodHistory') },
    { to: to('/midnight-sun-dining'), nimi: t('links.midnightSun') },
    { to: to('/news'), nimi: t('common:footer.pillars.news') },
    { to: to('/about'), nimi: t('links.about') },
  ];
  // Juhlapyhänä ei tiedetä, mikä on auki: nappi vie silloin koko luetteloon.
  const juhla = juhlapyhaNyt();
  const aukiNyt = juhla ? to('/restaurants') : `${to('/restaurants')}?auki=1`;
  const aukiNimi = juhla ? ilmanNuolta(t('pages:cities.shared.allRestaurants')) : t('pages:home.heroCities.openNow');
  const ryhmassa = (k: Kohta[]) => k.some((x) => sama(pathname, x.to));

  useEffect(() => {
    const vieri = () => setVieritetty(window.scrollY > 50);
    window.addEventListener('scroll', vieri, { passive: true });
    return () => window.removeEventListener('scroll', vieri);
  }, []);

  useEffect(() => { setAuki(false); }, [pathname, search]);

  // Puhelimen valikko: sivu ei vieri sen alla ja Esc sulkee sen.
  useEffect(() => {
    if (!auki) return;
    const ennen = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const nappain = (e: KeyboardEvent) => { if (e.key === 'Escape') setAuki(false); };
    document.addEventListener('keydown', nappain);
    return () => { document.body.style.overflow = ennen; document.removeEventListener('keydown', nappain); };
  }, [auki]);

  const linkki = (k: Kohta) => (
    <Link key={k.to} to={k.to} className={`inline-flex min-h-9 items-center whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium no-underline transition-colors yp-linkki${sama(pathname, k.to) ? ' yp-nyt' : ''}`}>
      {k.nimi}
    </Link>
  );
  const rivi = (k: Kohta) => (
    <Link key={k.to} to={k.to} className={`flex min-h-12 items-center border-l-[3px] py-2 pl-[13px] pr-4 text-base font-semibold text-[#0F172A] no-underline ${sama(pathname, k.to) ? 'border-[#DB2777] bg-[#EAF2FB]' : 'border-transparent'}`}>
      {k.nimi}
    </Link>
  );

  return (
    <header className={`yp${vieritetty ? ' yp--vieritetty' : ''} fixed top-0 inset-x-0 z-50`}>
      <div className="lv-navrivi max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6 h-16">
        <div className="lv-navvasen flex items-center gap-2 sm:gap-5 min-w-0">
          <EcosystemMenu lang={locale} currentDomain="laplanddining.com" variant="light" />
          <div className="lv-wm-paikka">
            <Link to={to('/')} className="flex items-center shrink-0 xl:mr-2 min-h-11 no-underline" aria-label={homeAria(locale)}>
              <span translate="no" className="notranslate lv-wm text-3xl leading-none inline-block" data-lv-sanamerkki="" style={WM_STYLE}>
                <img src="/brand/laplanddining-tummalle.svg" alt="" width={1286} height={143} style={{ width: `${SANAMERKKI_SUHDE}em`, maxWidth: 'none', height: 'auto', display: 'inline-block', verticalAlign: 'middle' }} />
                <span className="sr-only">#LAPLANDDINING</span>
              </span>
            </Link>
          </div>
        </div>

        <nav className="hidden xl:flex items-center gap-0.5">
          {linkki(ravintolat)}
          <Alasveto nimi={t('links.cities')} nyt={ryhmassa([...paikat, kaikkiPaikat])} leve>
            <div className="grid grid-cols-3">
              {paikat.map((k) => <PaneelinLinkki key={k.to} kohta={k} polku={pathname} />)}
            </div>
            <Link to={kaikkiPaikat.to} className="mt-1 block px-3 py-2 text-[15px] font-semibold text-[#BE185D] no-underline hover:underline">{kaikkiPaikat.nimi} →</Link>
          </Alasveto>
          {linkki(fine)}
          <Alasveto nimi={t('common:footer.groups.explore')} nyt={ryhmassa(muut)}>
            {muut.map((k) => <PaneelinLinkki key={k.to} kohta={k} polku={pathname} />)}
          </Alasveto>
          <div className="ml-1.5 mr-2"><LanguageSwitcher tone="light" /></div>
          <Link to={aukiNyt} className="px-5 py-2 text-sm font-semibold rounded-full transition-colors duration-200 hover:bg-[#BE185D] bg-[#DB2777] text-white whitespace-nowrap shrink-0 no-underline inline-flex items-center min-h-11">
            {aukiNimi}
          </Link>
        </nav>

        <div className="xl:hidden flex items-center gap-2 shrink-0">
          <LanguageSwitcher tone="light" />
          <button type="button" className="yp-nappi shrink-0 flex h-11 w-11 items-center justify-center rounded-full transition-colors" onClick={() => setAuki(!auki)} aria-label={t('menu')} aria-expanded={auki}>
            {auki ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Puhelimen ja tabletin valikko sivun päällä. Portaalissa, koska palkin varjo ja tausta rajaisivat sen palkin sisään. */}
      {auki && createPortal(
        <>
          <button type="button" aria-label={t('menu')} onClick={() => setAuki(false)} className="xl:hidden fixed inset-x-0 top-[67px] bottom-0 z-[45] hidden bg-[#002F6C]/40 md:block" />
          <nav className="xl:hidden fixed inset-x-0 top-[67px] bottom-0 z-[45] yp-peite overflow-y-auto overscroll-contain pb-10 md:left-auto md:w-[400px] md:border-l md:border-[#B4C7DD]">
            <div className="grid grid-cols-2 gap-3 p-4 pb-0">
              <Link to={ravintolat.to} className="flex min-h-14 items-center justify-center rounded-xl border border-[#9DB4D2] bg-white px-3 text-center text-base font-bold text-[#002F6C] no-underline">{ravintolat.nimi}</Link>
              <Link to={aukiNyt} className="flex min-h-14 items-center justify-center rounded-xl bg-[#DB2777] px-3 text-center text-base font-bold text-white no-underline">{aukiNimi}</Link>
            </div>
            <p className={ryhma}>{t('links.cities')}</p>
            <div className="grid grid-cols-2">{paikat.map(rivi)}</div>
            <Link to={kaikkiPaikat.to} className="flex min-h-12 items-center px-4 text-base font-semibold text-[#BE185D] no-underline">{kaikkiPaikat.nimi} →</Link>
            <p className={ryhma}>{t('common:footer.groups.explore')}</p>
            {[fine, ...muut].map(rivi)}
          </nav>
        </>,
        document.body,
      )}
    </header>
  );
}
