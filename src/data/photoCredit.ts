import type { Locale } from '../i18n/config';

/**
 * Oman valokuvan tekijärivi lukijan kielellä sivun lopussa (KuvienTekijat.tsx): "Levi, LaplandVibes, heinäkuu 2026".
 *
 * Jokainen osa tulee kielestä: paikka (kaupunkisivun oma `cities.<slug>.name` tai `OTHER_PHOTO_PLACES`) ja kuukausi (Intl).
 * Kaupunkisivujen herossa rivi oli kirjoitettu JSX:ään suomeksi ja näkyi suomeksi kaikilla 12 kielellä.
 * Kielipuhtausportti lukee esirenderöityä HTML:ää, eikä tämä rivi ole siellä: se piirtyy
 * vasta selaimessa. Siksi rakenne pakottaa kielen, ja `scripts/lib/photo-credit.test.mjs`
 * vahtii jokaisen kielen tuloksen.
 *
 * Moduulissa ei ole ajonaikaisia importteja, jotta Node voi testata sen suoraan.
 */

/**
 * Kuvauskuukausi 'YYYY-MM' kuukautena ja vuotena lukijan kielellä: "heinäkuu 2026",
 * "July 2026", "julio de 2026", "2026年7月", "2026년 7월".
 *
 * 🔴 Päivä rakennetaan ja muotoillaan UTC:ssä. `new Date('2026-07')` on UTC-keskiyö
 * 1.7., jonka Amerikan aikavyöhykkeellä oleva lukija näkee kesäkuuna.
 * Virheellinen arvo palauttaa tyhjän, jolloin kuvateksti jää ilman kuukautta
 * eikä sivu kaadu (Intl heittää RangeErrorin NaN-päivästä).
 */
export function monthYear(month: string, locale: Locale): string {
  const m = /^(\d{4})-(\d{2})$/.exec(month);
  if (!m) return '';
  const monthIndex = Number(m[2]) - 1;
  if (monthIndex < 0 || monthIndex > 11) return '';
  return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(Date.UTC(Number(m[1]), monthIndex, 15));
}

/** Osien väli: japanissa ja kiinassa "、", muissa ", ". */
const VALI: Partial<Record<Locale, string>> = { ja: '、', 'zh-CN': '、' };

/**
 * Oman kuvan rivi sivun lopussa: "Levi, LaplandVibes, heinäkuu 2026", "レヴィ、LaplandVibes、2026年7月".
 * `place` = paikan nimi jo lukijan kielellä, `month` = 'YYYY-MM'. Virheellinen kuukausi jää pois.
 */
export function omaKuvaTeksti(place: string, month: string, locale: Locale): string {
  return [place, 'LaplandVibes', monthYear(month, locale)].filter(Boolean).join(VALI[locale] ?? ', ');
}

/** LaplandVibesin omat valokuvat: images.ts:n nimi, kuvauspaikka (cities-slug tai OTHER_PHOTO_PLACES) ja kuukausi. */
export const OMAT_KUVAT: Record<string, { place?: string; month: string }> = {
  'cities/rovaniemi': { place: 'rovaniemi', month: '2026-10' },
  'cities/levi': { place: 'levi', month: '2026-07' },
  'cities/tornio': { place: 'tornio', month: '2026-07' },
  'cities/pyhatunturi': { place: 'pyhatunturi', month: '2026-07' },
  'cities/ruka': { place: 'ruka', month: '2026-10' },
  'cities/kemijarvi': { place: 'kemijarvi', month: '2026-10' },
  'own/levi-lit-slopes-october': { place: 'levi', month: '2026-10' },
  'own/ruka-riipinen-hearth': { place: 'ruka', month: '2026-10' },
  'own/ruka-terrace-july': { place: 'ruka', month: '2026-07' },
  'own/kieppi-lappish-plate': { place: 'saariselka', month: '2026-10' },
  'own/vesa-kultahippu-ivalo': { place: 'ivalo', month: '2026-10' },
  'own/lapland-river-july': { month: '2026-07' },
  'own/rovaniemi-kota-winter': { place: 'rovaniemi', month: '2026-11' },
  'own/pyhatunturi-fell-july': { place: 'pyhatunturi', month: '2026-07' },
};

/**
 * Kuvauspaikat, joilla ei ole omaa kaupunkisivua. Kaupunkisivun paikan nimi luetaan
 * sen omasta käännöksestä (`cities.<slug>.name`), jotta kuvateksti ja sivun otsikko
 * käyttävät samaa muotoa. Muodot verkoston kanonista: japani katakanana, kiina ja
 * korea omalla kirjoitusjärjestelmällään (GLOSSARY-TIER3.md, kielipassit).
 */
export const OTHER_PHOTO_PLACES: Record<string, Record<Locale, string>> = {
  ruka: {
    en: 'Ruka', fi: 'Ruka', de: 'Ruka', ja: 'ルカ', es: 'Ruka', 'pt-BR': 'Ruka',
    'zh-CN': '鲁卡', ko: '루카', fr: 'Ruka', it: 'Ruka', nl: 'Ruka', sv: 'Ruka',
  },
  // /about-hero 18.10.2026: Hotelli Ravintola Kultahippu on Ivalossa, ~30 km Saariselästä pohjoiseen.
  ivalo: {
    en: 'Ivalo', fi: 'Ivalo', de: 'Ivalo', ja: 'イヴァロ', es: 'Ivalo', 'pt-BR': 'Ivalo',
    'zh-CN': '伊瓦洛', ko: '이발로', fr: 'Ivalo', it: 'Ivalo', nl: 'Ivalo', sv: 'Ivalo',
  },
};
