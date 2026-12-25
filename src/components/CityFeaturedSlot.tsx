import PartnerSlot, { type Partner } from '../shared/PartnerSlot';
import { normalizeAdLocale, type AdLocale } from '../shared/adSlotsCopy';

/** Mainosmerkintä (KKV) jokaisella sivuston kielellä. */
const MERKINTA: Record<AdLocale, { ad: string; featured: string }> = {
  fi: { ad: 'Mainos', featured: 'Esittelykumppani' },
  en: { ad: 'Advertisement', featured: 'Featured partner' },
  sv: { ad: 'Annons', featured: 'Utvald partner' },
  de: { ad: 'Anzeige', featured: 'Vorgestellter Partner' },
  fr: { ad: 'Publicité', featured: 'Partenaire à la une' },
  it: { ad: 'Pubblicità', featured: 'Partner in evidenza' },
  es: { ad: 'Anuncio', featured: 'Socio destacado' },
  nl: { ad: 'Advertentie', featured: 'Uitgelichte partner' },
  pt: { ad: 'Anúncio', featured: 'Parceiro em destaque' },
  ja: { ad: '広告', featured: '注目のパートナー' },
  ko: { ad: '광고', featured: '추천 파트너' },
  zh: { ad: '广告', featured: '精选合作伙伴' },
};

/**
 * Myyty paikkakunnan esittelykumppani (PARTNERS.cityFeatured[city]): /restaurants-sivun paikkakuntaosion alussa ja paikkakunnan omalla
 * sivulla, samat tiedot kaikilla 12 kielellä (23.10.2026, Visit Inari). Vapaata paikkaa ei näytetä kävijälle (Hero 25.12.2026).
 */
export default function CityFeaturedSlot({ city, slug, partner, locale }: { city: string; slug: string; partner: Partner | null | undefined; locale: string }) {
  if (!partner) return null;
  const m = MERKINTA[normalizeAdLocale(locale)];
  return (
    <div className="ld-mainos" data-city-featured={slug}>
      <p className="ld-mainos-merkinta"><b>{m.ad}</b> {m.featured}, {city}</p>
      <PartnerSlot variant="card" layout="wide" partner={partner} locale={locale} surface="light" />
    </div>
  );
}
