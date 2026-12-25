import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLocale } from '../i18n/useLocale';
import type { Locale } from '../i18n/config';
import { creditFor } from '../data/photoCredits';
import { OMAT_KUVAT, OTHER_PHOTO_PLACES, omaKuvaTeksti } from '../data/photoCredit';
import { DINING_CITIES } from '../data/diningCities';
import type { Restaurant } from '../data/restaurants';
import type { PhotoCredit } from '../news/types';
import { licenseLabel } from '../lib/a11yNimet';
import { oikeaKuva } from './RavintolaKortti';

/**
 * Kuvien tekijät yhtenä avattavana rivinä sivun lopussa ennen uutiskirjekorttia (SAANNOT 15, 83 c, 121). Kuvan päällä ei näytetä
 * kuvatekstiä, tekijää eikä lisenssiä. Avoimen lisenssin kuvasta on tekijä, lisenssi ja lähde linkkeineen (CC BY 4.0 §3(a)),
 * ravintolan omasta kuvasta sivuston osoite ja omasta kuvasta paikka ja kuukausi.
 */
const OTSIKKO: Record<Locale, string> = {
  en: 'Photo credits', fi: 'Kuvien tekijät', de: 'Bildnachweise', ja: '写真のクレジット', es: 'Créditos de las fotos',
  'pt-BR': 'Créditos das fotos', 'zh-CN': '图片来源', ko: '사진 출처', fr: 'Crédits photo', it: 'Crediti fotografici', nl: 'Fotocredits', sv: 'Fotografer',
};

/** "rajattu" lukijan kielellä: CC BY 4.0 §3(a)(1)(B) vaatii kertomaan muokkauksesta (`modified` photoCredits.ts:ssä). */
const RAJATTU: Record<Locale, string> = {
  en: 'cropped', fi: 'rajattu', de: 'zugeschnitten', ja: 'トリミング', es: 'recortada', 'pt-BR': 'recortada',
  'zh-CN': '已裁剪', ko: '잘라냄', fr: 'recadrée', it: 'ritagliata', nl: 'bijgesneden', sv: 'beskuren',
};

/** Avoimen lisenssin kuvan paikka tiedostonimen alusta. Paikkakunnan nimi tulee paikkakuntasivun omasta käännöksestä. */
const paikanSlug = (nimi: string): string | undefined => DINING_CITIES.find((c) => nimi.startsWith(`commons/${c.slug}-`))?.slug;

export function KumppaniLause() {
  const { t } = useTranslation('pages');
  const { to } = useLocale();
  return <p>{t('home.stayAffiliateNote')} <Link to={to('/about')}>{t('home.stayAffiliateLink')}</Link></p>;
}

export default function KuvienTekijat({ kuvat, ravintolat = [], uutiskuvat = [], kumppanit = false, pohja = '#DCE9F7' }: {
  /** Sivulla näkyvien kuvien nimet (images.ts). */
  kuvat: string[];
  /** Ravintolat, joiden kuva on sivulla. */
  ravintolat?: Restaurant[];
  /** Sivulla näkyvien uutiskorttien pääkuvien tekijät (jutun meta.json). */
  uutiskuvat?: PhotoCredit[];
  /** Sivulla on kumppanilinkkejä: niistä kertova lause on sivun lopussa (SAANNOT 63). */
  kumppanit?: boolean;
  pohja?: string;
}) {
  const { t } = useTranslation('pages');
  const { locale } = useLocale();
  const vali = locale === 'ja' || locale === 'zh-CN' ? '、' : ', ';
  const ulos = { target: '_blank', rel: 'noopener' } as const;
  const paikka = (slug: string): string => OTHER_PHOTO_PLACES[slug]?.[locale] ?? (t(`cities.${slug}.name`) as string);

  const rivit: { avain: string; sisalto: ReactNode }[] = [];
  for (const nimi of [...new Set(kuvat)]) {
    const c = creditFor(`/images/${nimi}.webp`);
    const oma = OMAT_KUVAT[nimi];
    if (c) {
      const slug = paikanSlug(nimi);
      rivit.push({
        avain: nimi,
        sisalto: (
          <>
            {slug && <>{paikka(slug)}{vali}</>}
            <span translate="no">{c.author}</span>{vali}
            <a href={c.licenseUrl} target="_blank" rel="license noopener">{licenseLabel(c.license, locale)}</a>{vali}
            <a href={c.sourceUrl} {...ulos} translate="no">{c.source ?? 'Wikimedia Commons'}</a>
            {c.modified && <>{vali}{RAJATTU[locale]}</>}
          </>
        ),
      });
    } else if (oma) {
      rivit.push({ avain: nimi, sisalto: omaKuvaTeksti(oma.place ? paikka(oma.place) : '', oma.month, locale) });
    }
  }
  for (const r of ravintolat.filter(oikeaKuva)) {
    const c = r.photoCommons;
    rivit.push({
      avain: r.slug,
      sisalto: c ? (
        <>
          <span translate="no">{r.name}</span>{vali}<span translate="no">{c.author}</span>{vali}
          <a href={c.licenseUrl} target="_blank" rel="license noopener">{licenseLabel(c.license, locale)}</a>{vali}
          <a href={c.sourceUrl} {...ulos} translate="no">Wikimedia Commons</a>
        </>
      ) : <span translate="no">{r.name}{vali}{r.photoCredit}</span>,
    });
  }

  for (const c of uutiskuvat) {
    const oma = c.license.replace(/^©\s*/, '') === c.author;
    rivit.push({
      avain: c.assetId,
      sisalto: oma ? <span translate="no">{c.author}</span> : (
        <>
          <span translate="no">{c.author}</span>{vali}<a href={c.licenseUrl} target="_blank" rel="license noopener">{licenseLabel(c.license, locale)}</a>{vali}
          <a href={c.sourceUrl} {...ulos} translate="no">{c.sourceName}</a>
        </>
      ),
    });
  }

  if (!rivit.length && !kumppanit) return null;
  return (
    <div className="ld-loppu" style={{ '--ld-loppu-pohja': pohja } as CSSProperties}>
      <div className="ev-sisus">
        {kumppanit && <div className="ld-kumppanit"><KumppaniLause /></div>}
        {rivit.length > 0 && (
          <details className="ld-tekijat" data-lv-kuvalahteet="">
            <summary>{OTSIKKO[locale]} ({rivit.length})</summary>
            <ul>{rivit.map((r) => <li key={r.avain}>{r.sisalto}</li>)}</ul>
          </details>
        )}
      </div>
    </div>
  );
}
