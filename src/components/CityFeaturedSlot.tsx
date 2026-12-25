import PartnerSlot, { type Partner } from '../shared/PartnerSlot';
import { normalizeAdLocale, type AdLocale } from '../shared/adSlotsCopy';

/** Mainosmerkintä (KKV) jokaisella sivuston kielellä. */
const MAINOS: Record<AdLocale, string> = {
  fi: 'Mainos', en: 'Advertisement', sv: 'Annons', de: 'Anzeige', fr: 'Publicité', it: 'Pubblicità', es: 'Anuncio', nl: 'Advertentie',
  pt: 'Anúncio', ja: '広告', ko: '광고', zh: '广告',
};

/**
 * Myyty paikkakunnan esittelykumppani (PARTNERS.cityFeatured[city]): /restaurants-sivun paikkakuntaosion alussa ja paikkakunnan omalla
 * sivulla, samat tiedot kaikilla 12 kielellä (23.10.2026, Visit Inari). Vapaata paikkaa ei näytetä kävijälle.
 * Kortissa on yksi merkintä, "Mainos" (Hero 25.12.2026: ennen kolme eri sanaa samassa kortissa).
 */
export default function CityFeaturedSlot({ slug, partner, locale }: { slug: string; partner: Partner | null | undefined; locale: string }) {
  if (!partner) return null;
  return (
    <div className="ld-mainos" data-city-featured={slug}>
      <PartnerSlot variant="card" layout="wide" partner={{ ...partner, badgeLabel: MAINOS[normalizeAdLocale(locale)] }} locale={locale} surface="light" />
    </div>
  );
}
