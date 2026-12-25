import { startTransition, useEffect, useOptimistic, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Hreflang from '../i18n/Hreflang';
import { useLocale } from '../i18n/useLocale';
import { gygCategoryLink } from '../lib/gyg';
import PartnerSlot from '../shared/PartnerSlot';
import SubpageAd from '../shared/SubpageAd';
import PremiumSpotGrid from '../shared/PremiumSpotGrid';
import { AD_SLOTS, PARTNERS } from '../data/partners';
import CityFeaturedSlot from '../components/CityFeaturedSlot';
import JsonLd from '../components/JsonLd';
import KuvienTekijat from '../components/KuvienTekijat';
import Newsletter from '../components/Newsletter';
import PageHero from '../components/PageHero';
import WhereToNext from '../components/WhereToNext';
import { oikeaKuva, RavintolaLista } from '../components/RavintolaKortti';
import { ilmanNuolta, Nuoli, OsionOtsikko, taustat } from '../components/evOsat';
import { aukiMaara, tilat } from '../components/AukiRivit';
import { paivays } from '../components/aukiolo/aukiolo';
import { useAukiolot } from '../components/aukiolo/useAukiolot';
import { cities, cuisineLabel, restaurants, type Restaurant } from '../data/restaurants';
import { slugForCity } from '../data/diningCities';
import { JUHLAPYHA_TEKSTI } from '../shared/openNow/juhlapyhat';

const HERO = 'own/ruka-riipinen-hearth';

/** Kumppanin ruokaretket paikkakunnittain. Tunnisteet pysyvät samoina, jotta klikit jatkuvat samalla nimellä. */
const RETKET: Record<string, { citySlug: string; sid: string }> = {
  Rovaniemi: { citySlug: 'rovaniemi-l2653', sid: 'restaurants_rovaniemi_food_tours' },
  Levi: { citySlug: 'levi-sirkka-l150197', sid: 'restaurants_levi_food_tours' },
};

/** Näin monta korttia paikkakuntaa kohti ennen "Näytä kaikki" -nappia, kun kaikki paikkakunnat ovat näkyvissä. */
const NAKYVISSA = 3;

/** Osion tunnus osoitteessa (#levi, #ylls). Muoto pysyy samana, koska muut sivut ja vanhat linkit osoittavat siihen. */
const tunnus = (city: string) => city.toLowerCase().replace(/[^a-z]/g, '');
/** Mainospaikan tunniste ilman kirjaimen putoamista (Ylläs: yllas). */
const paikkaSlug = (city: string) => city.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z]/g, '');

const PAIKAT = cities.map((city) => {
  const lista = restaurants.filter((r) => r.city === city)
    // Suosikki ensin, sitten ne, joista on kuva.
    .sort((a, b) => Number(b.topPick) - Number(a.topPick) || Number(Boolean(oikeaKuva(b))) - Number(Boolean(oikeaKuva(a))));
  return { city, id: tunnus(city), slug: slugForCity(city), lista };
});

/** Uusin päivä, jona jokin listan ravintola on tarkistettu. */
const TARKISTETTU = restaurants.reduce((a, r) => (r.lastVerified > a ? r.lastVerified : a), '');

/**
 * Valinta näkyy heti, kun kävijä koskee siihen. Osoite ja koko lista päivittyvät reitittimen siirtymänä hetkeä myöhemmin, ja ilman tätä
 * kytkin palaisi sen ajaksi vanhaan asentoon.
 */
function useHeti<T>(arvo: T, vie: (uusi: T) => void): [T, (uusi: T) => void] {
  const [nakyva, aseta] = useOptimistic(arvo);
  return [nakyva, (uusi) => startTransition(() => { aseta(() => uusi); vie(uusi); })];
}

function PaikanValinta({ arvo, vie, children }: { arvo: string; vie: (id: string) => void; children: ReactNode }) {
  const [nakyva, vaihda] = useHeti(arvo, vie);
  return <select id="ravintolat-paikka" value={nakyva} onChange={(e) => vaihda(e.target.value)}>{children}</select>;
}

function AukiKytkin({ arvo, vie }: { arvo: boolean; vie: (paalla: boolean) => void }) {
  const [nakyva, vaihda] = useHeti(arvo, vie);
  return <input type="checkbox" checked={nakyva} onChange={(e) => vaihda(e.target.checked)} />;
}

/**
 * Kaikki ravintolat paikkakunnittain. Valinta (paikkakunta ja "vain nyt auki") pysyy näkyvissä listan yläpuolella ja osoitteessa
 * (#levi, ?auki=1), joten takaisin-painike ja jaettu linkki vievät samaan näkymään (SAANNOT 48, 135).
 */
export default function Restaurants() {
  const { t } = useTranslation('pages');
  const { locale, to } = useLocale();
  const { hash, pathname } = useLocation();
  const navigate = useNavigate();
  const [haku] = useSearchParams();
  const aukiolot = useAukiolot();
  const listaRef = useRef<HTMLElement>(null);
  const [avatut, setAvatut] = useState<Set<string>>(new Set());

  const valittu = PAIKAT.find((p) => p.id === hash.slice(1).toLowerCase()) ?? null;
  // Juhlapyhänä ei tiedetä, mikä on auki, joten rajausta ei käytetä.
  const vainAuki = haku.get('auki') === '1' && !aukiolot.juhla;
  const vibes = (t('restaurants.cityVibes', { returnObjects: true }) as Record<string, string>) || {};
  const nimi = (p: { city: string; slug?: string }) => (p.slug ? (t(`cities.${p.slug}.name`) as string) : p.city);
  const taivutus = (p: { city: string; slug?: string }) => (p.slug ? (t(`cities.${p.slug}.at`) as string) : p.city);

  const listanAlkuun = () => listaRef.current?.scrollIntoView({ block: 'start' });

  // Paikkakunnan vaihto vie osion alkuun (OsioonVieritys lukee #tunnuksen), ja "Kaikki" listan alkuun: muuten lukija jäisi
  // lyhentyneen sivun loppuun (Vesa 8.9.2026).
  const valitse = (id: string) => {
    navigate({ pathname, search: haku.toString(), hash: id ? `#${id}` : '' }, { preventScrollReset: true });
    if (!id) window.setTimeout(listanAlkuun, 80);
  };
  const vaihdaAuki = (paalla: boolean) => {
    const uusi = new URLSearchParams(haku);
    if (paalla) uusi.set('auki', '1'); else uusi.delete('auki');
    // useSearchParamsin oma asetus pudottaisi #paikkakunnan, joten osoite kootaan tässä.
    navigate({ pathname, search: uusi.toString(), hash }, { replace: true, preventScrollReset: true });
  };
  // Yläpalkin "Auki nyt" tuo suoraan rajattuun listaan: lista ruudun yläosaan.
  useEffect(() => {
    if (vainAuki && !hash) listanAlkuun();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vainAuki]);

  const nakyvat = (valittu ? [valittu] : PAIKAT)
    .map((p) => ({ ...p, auki: aukiMaara(tilat(p.lista, aukiolot)) }))
    .map((p) => ({ ...p, naytettavat: vainAuki && aukiolot.kuva ? tilat(p.lista, aukiolot).filter((x) => x.tila?.auki).map((x) => x.r) : p.lista }))
    .filter((p) => p.naytettavat.length > 0);
  const aukiYhteensa = PAIKAT.reduce((n, p) => n + aukiMaara(tilat(p.lista, aukiolot)), 0);

  return (
    <>
      <title>{t('restaurants.title')}</title>
      <meta name="description" content={t('restaurants.description')} />
      <Hreflang path="/restaurants" />
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://laplanddining.com/' },
          { '@type': 'ListItem', position: 2, name: 'Restaurants', item: 'https://laplanddining.com/restaurants' },
        ],
      }} />
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Restaurants in and around Finnish Lapland',
        numberOfItems: restaurants.length,
        itemListElement: restaurants.map((r, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': 'Restaurant',
            name: r.name,
            ...(cuisineLabel(r) ? { servesCuisine: cuisineLabel(r) } : {}),
            priceRange: r.priceRange,
            ...(r.website ? { url: r.website } : {}),
            ...(r.menuUrl ? { hasMenu: r.menuUrl } : {}),
            address: { '@type': 'PostalAddress', streetAddress: r.address, addressLocality: r.city, addressCountry: r.country === 'Finland' ? 'FI' : 'SE' },
            geo: { '@type': 'GeoCoordinates', latitude: r.location.latitude, longitude: r.location.longitude },
            ...(r.googleMapsUrl ? { hasMap: r.googleMapsUrl } : {}),
          },
        })),
      }} />

      <PageHero
        nimi={HERO}
        otsikko={t('restaurants.heroH1')}
        johdanto={t('restaurants.heroLeadTemplate', { restaurantCount: restaurants.length, cityCount: cities.length })}
        matala
      >
        <p className="ld-pieni ld-vain-leveat">{t('restaurants.introP2')}</p>
      </PageHero>

      {/* Myydyt paikat: alasivun banneri, premium-paikat ja listan kärki. Vapaata paikkaa ei näytetä kävijälle. */}
      <SubpageAd partner={PARTNERS.pages['/restaurants']?.[0] ?? null} siteSlug={AD_SLOTS.siteSlug} slotId="restaurants" locale={locale} surface="light" />

      <section ref={listaRef} className="ld-luettelo" style={taustat('jaa', 'lumi')}>
        <div className="ld-suodatin">
          <div className="ev-sisus">
            <label htmlFor="ravintolat-paikka">{t('valitsin.paikkakunta')}</label>
            <span className="ld-valitsin">
              <PaikanValinta arvo={valittu?.id ?? ''} vie={valitse}>
                <option value="">{t('restaurants.filterAll')}</option>
                {PAIKAT.map((p) => <option key={p.id} value={p.id}>{nimi(p)}</option>)}
              </PaikanValinta>
            </span>
            {aukiolot.juhla ? <p className="ld-suodatin-juhla">{JUHLAPYHA_TEKSTI[locale]}</p> : (
              <label className="ld-kytkin">
                <AukiKytkin arvo={vainAuki} vie={vaihdaAuki} />
                <span className="ld-vain-leveat">{t('valitsin.aukiNyt')}</span>
                <span className="ld-vain-kapea">{t('home.heroCities.openNow')}</span>
                {aukiYhteensa > 0 && <em className="ld-merkki ld-merkki--vihrea">{t('home.heroCities.openCount', { count: valittu ? aukiMaara(tilat(valittu.lista, aukiolot)) : aukiYhteensa })}</em>}
              </label>
            )}
          </div>
        </div>

        <div className="ev-sisus">
          {aukiolot.kuva && <p className="ld-lahde ld-lahde--ylla">{t('kortti.luettu', { d: paivays(aukiolot.kuva.generatedAt, locale) })}</p>}
          <PremiumSpotGrid spots={AD_SLOTS.spots} siteSlug={AD_SLOTS.siteSlug} locale={locale} surface="light" />
          {PARTNERS.listingTop !== null && <PartnerSlot variant="banner" partner={PARTNERS.listingTop} locale={locale} surface="light" />}
          {nakyvat.length === 0 && <p className="ld-paneeli ld-iso">{t('valitsin.eiAuki')}</p>}

          {nakyvat.map((p) => {
            const kaikki = Boolean(valittu) || vainAuki || avatut.has(p.id);
            const kuvalliset = p.naytettavat.filter(oikeaKuva);
            const lista: Restaurant[] = kaikki ? p.naytettavat : (kuvalliset.length ? kuvalliset : p.naytettavat).slice(0, NAKYVISSA);
            const piilossa = p.naytettavat.length - lista.length;
            const retket = RETKET[p.city];
            return (
              <section key={p.id} id={p.id} className="ld-paikka">
                <header>
                  <div>
                    <h2>{p.slug ? <Link to={to(`/city/${p.slug}`)}>{nimi(p)}</Link> : nimi(p)}</h2>
                    {vibes[p.city] && <p>{vibes[p.city]}</p>}
                  </div>
                  {p.slug && (
                    <Link to={to(`/city/${p.slug}`)} className="ev-linkki">{ilmanNuolta(t('cities.shared.cityPageCta', { at: taivutus(p) }))}<Nuoli /></Link>
                  )}
                </header>
                <CityFeaturedSlot slug={paikkaSlug(p.city)} partner={PARTNERS.cityFeatured[p.city]} locale={locale} />
                <RavintolaLista lista={lista} aukiolot={aukiolot} rivina />
                {piilossa > 0 && (
                  <button type="button" className="ev-nappi ev-nappi--toinen ld-avaa" onClick={() => setAvatut((v) => new Set(v).add(p.id))}>
                    {t('restaurants.showAllInCity', { count: p.naytettavat.length, city: nimi(p) })}
                  </button>
                )}
                {retket && (
                  <div className="ld-linkkirivit">
                    <a href={gygCategoryLink(retket.citySlug, 'food-and-drink', retket.sid, locale)} target="_blank" rel="sponsored nofollow noopener">
                      <span><b>{t('restaurants.foodToursBtnTemplate', { at: taivutus(p) })}</b><small>{t('kortti.kumppanilinkki')}, GetYourGuide</small></span>
                      <Nuoli suunta="ulos" />
                    </a>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </section>

      <section className="ev-osio" style={taustat('lumi', 'lumi')}>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={t('restaurants.bottomHeadlineTemplate', { count: restaurants.length })} />
          <div className="ld-paneeli ld-tekstipaneeli">
            <p>{t('restaurants.bottomLead', { date: paivays(TARKISTETTU, locale) })}</p>
            <p>{t('restaurants.introP1')} {t('restaurants.introP2')}</p>
            <p>{t('restaurants.bottomPartner')} <a href="mailto:info@laplandvibes.com" className="ld-linkki">info@laplandvibes.com</a></p>
          </div>
        </div>
      </section>

      <WhereToNext yla="lumi" ala="jaa" />
      <KuvienTekijat kumppanit kuvat={[HERO]} ravintolat={PAIKAT.flatMap((p) => p.lista)} />
      <Newsletter />
    </>
  );
}
