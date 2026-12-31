import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '../i18n/useLocale';
import type { Locale } from '../i18n/config';
import { composeCardBody, googleReviewsUrl, KAVIMME, lajiTeksti, type Restaurant } from '../data/restaurants';
import { monthYear } from '../data/photoCredit';
import { withReferral } from '../lib/outbound';
import { reviewsAria } from '../lib/a11yNimet';
import { JUHLAPYHA_TEKSTI } from '../shared/openNow/juhlapyhat';
import { Nuoli } from './evOsat';
import { kellovali, paivanAjat, tilaNyt } from './aukiolo/aukiolo';
import type { Aukiolot } from './aukiolo/useAukiolot';

/**
 * Ravintolan kortti (SAANNOT 45, 107, 108): ylärivillä vasemmalla ruoka tai paikan tyyppi ja oikealla "Auki nyt", sitten nimi, Googlen
 * arvosana ja arvostelujen määrä, lyhyt kuvaus, omilla riveillään osoite ja tämän päivän ajat, alimpana napit. Sama järjestys jokaisessa
 * kortissa. Arvosana ja ajat näkyvät vain, kun ne ovat viikoittaisessa tilannekuvassa, ja niiden lukupäivä on listan otsikon alla
 * tai alla. Vanhaa toukokuun arvosanaa (restaurants-from-maps.json) ei näytetä missään. Juhlapyhänä ei näytetä auki tai kiinni -merkkiä
 * eikä tavallista aikaa, vaan kehotus tarkistaa aukiolo.
 */

/** Liian pieni kuva leveään korttiin: Luoston Skiknoolin kuva on 480 px, ja kortti on tietokoneella yli 700 px. */
const LIIAN_PIENI = new Set(['luosto-skiknooli']);

/** Kuva, joka esittää juuri tätä ravintolaa. Kuvituskuvaa ei näytetä (sääntö: vain aitoja kuvia). */
export const oikeaKuva = (r: Restaurant): string | undefined =>
  r.photo && !LIIAN_PIENI.has(r.slug) && (r.photoKind === 'partner' || r.photoKind === 'photo' || r.photoKind === 'commons') ? r.photo : undefined;

/** Suomenkielinen kävijä saa ravintolan suomenkielisen listan, muut englanninkielisen, jos sellainen on. */
export function ruokalista(r: Restaurant, locale: Locale): { url: string; pdf: boolean } | null {
  const en = locale !== 'fi' && Boolean(r.menuUrlEn);
  const url = en ? r.menuUrlEn : r.menuUrl;
  return url ? { url, pdf: (en ? r.menuKindEn : r.menuKind) === 'pdf' } : null;
}

export type Kampanja = 'restaurants' | 'toppicks' | 'finedining';

const osoite = (r: Restaurant): string => (r.shortAddress ?? r.address).replace(/,\s*[^,]*$/, '').replace(/(\d) - (\d)/g, '$1–$2').trim() || r.address;
const luku = (n: number, locale: Locale): string => new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(n);

/** Auki- tai kiinni-merkki. Tyhjä, kun ravintolan aukioloja ei tiedetä. */
export function TilaMerkki({ r, aukiolot }: { r: Restaurant; aukiolot: Aukiolot }) {
  const { t } = useTranslation('pages');
  const tila = aukiolot.kuva && !aukiolot.juhla ? tilaNyt(aukiolot.kuva.places[r.googlePlaceId], aukiolot.kuva, aukiolot.nyt) : null;
  if (!tila) return null;
  return tila.auki
    ? <span className="ld-merkki ld-merkki--vihrea">{t('home.heroCities.openNow')}</span>
    : <span className="ld-merkki">{t('kortti.kiinni')}</span>;
}

/** Tämän päivän ajat, juhlapyhänä kehotus tarkistaa ne, tai null kun tietoa ei ole. */
export function useTanaan(): (r: Restaurant, a: Aukiolot) => ReactNode {
  const { t } = useTranslation('pages');
  const { locale } = useLocale();
  return (r, a) => {
    if (a.juhla) return <span className="ld-juhla">{JUHLAPYHA_TEKSTI[locale]}</span>;
    const ajat = a.kuva ? paivanAjat(a.kuva.places[r.googlePlaceId], a.kuva, a.nyt) : null;
    if (!ajat) return null;
    if (ajat === 'ympari') return t('kortti.ympariVuorokauden');
    if (!ajat.length) return t('kortti.kiinniTanaan');
    return ajat.map((x, i) => <span key={x[0]} className="ld-aikavali">{kellovali(x, locale)}{i < ajat.length - 1 && ','}</span>);
  };
}

/** Kuvaus enintään kolmella rivillä (SAANNOT 107). Pidemmän voi avata: teksti ei katkea ilman, että loppu löytyy (Vesa 19.10.2026). */
function Kuvaus({ teksti }: { teksti: string | null }) {
  const { t } = useTranslation('pages');
  const ref = useRef<HTMLParagraphElement>(null);
  const [auki, setAuki] = useState(false);
  const [pitka, setPitka] = useState(false);
  useEffect(() => {
    const p = ref.current;
    if (!p || auki) return;
    const mittaa = () => setPitka(p.scrollHeight > p.clientHeight + 3);
    mittaa();
    const vahti = new ResizeObserver(mittaa);
    vahti.observe(p);
    return () => vahti.disconnect();
  }, [auki, teksti]);
  return (
    <div className="ld-rk-kuvaus">
      {teksti && <p ref={ref} className={auki ? undefined : 'ld-kolme-rivia'}>{teksti}</p>}
      {pitka && !auki && <button type="button" onClick={() => setAuki(true)}>{t('kortti.lueLisaa')}</button>}
    </div>
  );
}

/** "Kävimme täällä 10/2026": vain ravintolat, joissa söimme itse. */
function Kaynti({ r }: { r: Restaurant }) {
  const { t } = useTranslation('pages');
  const { locale } = useLocale();
  const kk = KAVIMME[r.slug];
  if (!kk) return null;
  const cjk = locale === 'ja' || locale === 'ko' || locale === 'zh-CN';
  return <span className="ld-kaynti">{t('kortti.kavimme', { kk: cjk ? monthYear(kk, locale) : kk.split('-').reverse().join('/') })}</span>;
}

function Arvio({ r, aukiolot }: { r: Restaurant; aukiolot: Aukiolot }) {
  const { t } = useTranslation('pages');
  const { locale } = useLocale();
  const rivi = aukiolot.kuva?.places[r.googlePlaceId];
  if (typeof rivi?.r !== 'number' || !rivi.rc) return null;
  const maara = new Intl.NumberFormat(locale).format(rivi.rc);
  return (
    <a className="ld-rk-arvio" href={googleReviewsUrl(r.googlePlaceId)} target="_blank" rel="nofollow noopener" aria-label={`${luku(rivi.r, locale)}, ${reviewsAria(rivi.rc, r.name, locale)}`}>
      <span className="ld-tahti" aria-hidden="true">★</span>
      <span>{luku(rivi.r, locale)}</span>
      <span className="ld-rk-maara">{t('kortti.arvosteluja', { count: maara as unknown as number })}</span>
    </a>
  );
}

function Napit({ r, kampanja, lisa }: { r: Restaurant; kampanja: Kampanja; lisa?: ReactNode }) {
  const { t } = useTranslation('pages');
  const { locale } = useLocale();
  const lista = ruokalista(r, locale);
  const ulos = { target: '_blank', rel: 'nofollow noopener' } as const;
  const napit: ReactNode[] = [];
  if (lista) {
    napit.push(
      <a key="lista" className="ev-nappi" href={withReferral(lista.url, `dining_menu_${kampanja}`)} {...ulos}>
        {lista.pdf ? t('restaurants.menuLabelPdf') : t('restaurants.menuLabel')}<Nuoli suunta="ulos" />
      </a>,
    );
  }
  if (r.website) {
    napit.push(
      <a key="sivu" className={`ev-nappi${lista ? ' ev-nappi--toinen' : ''}`} href={withReferral(r.website, `dining_${kampanja}`)} {...ulos}>
        {t('restaurants.websiteLabel')}<Nuoli suunta="ulos" />
      </a>,
    );
  }
  if (!napit.length) {
    napit.push(<a key="kartta" className="ev-nappi ev-nappi--toinen" href={r.googleMapsUrl} {...ulos}>{t('restaurants.mapsLabel')}<Nuoli suunta="ulos" /></a>);
  }
  return <div className="ld-rk-napit">{napit}{lisa}</div>;
}

export function RavintolaKortti({ r, aukiolot, kampanja = 'restaurants', paikka, lisa }: {
  r: Restaurant;
  aukiolot: Aukiolot;
  kampanja?: Kampanja;
  /** Paikkakunnan nimi, kun samassa listassa on monta paikkakuntaa. */
  paikka?: string;
  /** Rivi nappien alla, esimerkiksi majoitus samalla paikkakunnalla. */
  lisa?: ReactNode;
}) {
  const { t } = useTranslation('pages');
  const { locale } = useLocale();
  const tanaan = useTanaan()(r, aukiolot);
  const kuva = oikeaKuva(r);
  const laji = paikka ?? lajiTeksti(r, locale);
  return (
    <article id={r.slug} className="ld-rk">
      {kuva && (
        <div className="ld-rk-kuva">
          <img src={kuva} alt={r.name} width={800} height={533} loading="lazy" decoding="async" translate="no" />
          <Kaynti r={r} />
        </div>
      )}
      <div className="ld-rk-yla">
        <span className="ld-rk-laji">{laji}</span>
        <TilaMerkki r={r} aukiolot={aukiolot} />
      </div>
      <h3 translate="no">{r.name}</h3>
      <div className="ld-rk-arviorivi"><Arvio r={r} aukiolot={aukiolot} /></div>
      <Kuvaus teksti={composeCardBody(r, locale)} />
      <dl className="ld-rk-tiedot">
        <div>
          <dt>{t('kortti.osoite')}</dt>
          <dd><a href={r.googleMapsUrl} target="_blank" rel="nofollow noopener" aria-label={`${osoite(r)}, ${t('restaurants.mapsLabel')}`} translate="no">{osoite(r)}</a></dd>
        </div>
        {tanaan && <div><dt>{t('kortti.tanaan')}</dt><dd className="ld-aika">{tanaan}</dd></div>}
      </dl>
      <Napit r={r} kampanja={kampanja} lisa={lisa} />
    </article>
  );
}

/** Ravintolat, joista ei ole aitoa kuvaa: samat tiedot tasaisina riveinä, ei tyhjiä kuvapaikkoja eikä kuvituskuvia. */
export function RavintolaRivit({ lista, aukiolot, kampanja = 'restaurants', paikka, lisa }: {
  lista: Restaurant[];
  aukiolot: Aukiolot;
  kampanja?: Kampanja;
  paikka?: (r: Restaurant) => string;
  lisa?: (r: Restaurant) => ReactNode;
}) {
  const { t } = useTranslation('pages');
  const { locale } = useLocale();
  const tanaan = useTanaan();
  if (!lista.length) return null;
  return (
    <ul className="ld-rivilista">
      {lista.map((r) => {
        const ajat = tanaan(r, aukiolot);
        return (
          <li key={r.slug} id={r.slug}>
            <div className="ld-rivilista-nimi">
              <h3 translate="no">{r.name}</h3>
              <p className="ld-rk-laji">{paikka?.(r) ?? lajiTeksti(r, locale)}</p>
              <Arvio r={r} aukiolot={aukiolot} />
            </div>
            <div className="ld-rivilista-teksti"><Kuvaus teksti={composeCardBody(r, locale)} /></div>
            <dl className="ld-rk-tiedot">
              <div>
                <dt>{t('kortti.osoite')}</dt>
                <dd><a href={r.googleMapsUrl} target="_blank" rel="nofollow noopener" aria-label={`${osoite(r)}, ${t('restaurants.mapsLabel')}`} translate="no">{osoite(r)}</a></dd>
              </div>
              {ajat && <div><dt>{t('kortti.tanaan')}</dt><dd className="ld-aika">{ajat}</dd></div>}
            </dl>
            <Napit r={r} kampanja={kampanja} lisa={lisa?.(r)} />
          </li>
        );
      })}
    </ul>
  );
}

/** Kuvalliset kortit ruudukossa ja kuvattomat riveinä niiden alla. */
export function RavintolaLista({ lista, aukiolot, kampanja = 'restaurants', rivina = false, lisaaOtsikko, paikka, lisa }: {
  lista: Restaurant[];
  aukiolot: Aukiolot;
  kampanja?: Kampanja;
  /** Puhelimella matalat rivikortit (pitkä luettelo). */
  rivina?: boolean;
  /** Väliotsikko kuvattomien rivien yläpuolelle. */
  lisaaOtsikko?: string;
  /** Paikkakunnan nimi luokan tilalla, kun listassa on monta paikkakuntaa. */
  paikka?: (r: Restaurant) => string;
  lisa?: (r: Restaurant) => ReactNode;
}) {
  const kuvalliset = lista.filter(oikeaKuva);
  const kuvattomat = lista.filter((r) => !oikeaKuva(r));
  return (
    <>
      {kuvalliset.length > 0 && (
        <div className={`ld-rk-ruudukko${rivina ? ' ld-rk-ruudukko--rivit' : ''}`} data-maara={kuvalliset.length}>
          {kuvalliset.map((r) => <RavintolaKortti key={r.slug} r={r} aukiolot={aukiolot} kampanja={kampanja} paikka={paikka?.(r)} lisa={lisa?.(r)} />)}
        </div>
      )}
      {kuvattomat.length > 0 && kuvalliset.length > 0 && lisaaOtsikko && <h3 className="ld-valiotsikko">{lisaaOtsikko}</h3>}
      <RavintolaRivit lista={kuvattomat} aukiolot={aukiolot} kampanja={kampanja} paikka={paikka} lisa={lisa} />
    </>
  );
}
