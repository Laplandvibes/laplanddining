import type { NewsBlock, NewsLang } from './types';

/**
 * Päivämäärän esitysmuoto lukijan kielellä. Englanti brittimuodossa ("18 September
 * 2026"): sivuston en-markkina on Britannia (OpenSEO 2826), ja jutun oma teksti
 * kirjoittaa päivät samassa järjestyksessä — en-US antaisi "September 18, 2026".
 */
const DATE_LOCALE: Record<NewsLang, string> = {
  en: 'en-GB', fi: 'fi-FI', de: 'de-DE', ja: 'ja-JP', es: 'es-ES', 'pt-BR': 'pt-BR',
  'zh-CN': 'zh-CN', ko: 'ko-KR', fr: 'fr-FR', it: 'it-IT', nl: 'nl-NL', sv: 'sv-SE',
};

export function formatDate(iso: string, lang: NewsLang): string {
  const [y, m, d] = iso.split('-').map(Number);
  try {
    return new Intl.DateTimeFormat(DATE_LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
      .format(new Date(Date.UTC(y, m - 1, d)));
  } catch {
    return iso;
  }
}

/** Luettelo lukijan kielellä: japanissa ja kiinassa luettelopilkku 、, muissa ", ". */
export function joinList(items: string[], lang: NewsLang): string {
  return items.join(lang === 'ja' || lang === 'zh-CN' ? '、' : ', ');
}

/** Kielet, joissa pelkät numerot ovat tavallinen tapa kirjoittaa päivä; muissa kuukausi on lyhenteenä (hubin lyhytPaiva). */
const NUMEROIN = new Set<NewsLang>(['fi', 'de', 'pt-BR', 'ja', 'ko', 'zh-CN']);

/** Päivä tekijärivin kapeaan ruutuun: 23.12.2026, 23 Dec 2026, 23 déc. 2026. */
export function shortDate(iso: string, lang: NewsLang): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat(DATE_LOCALE[lang], { day: 'numeric', month: NUMEROIN.has(lang) ? 'numeric' : 'short', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(Date.UTC(y, m - 1, d)));
}

/** Lukuaika minuutteina jutun omasta tekstistä: 200 sanaa minuutissa, kiinassa, japanissa ja koreassa 500 merkkiä. */
export function readingMinutes(blocks: NewsBlock[], lang: NewsLang): number {
  const teksti = blocks.map((b) => ('items' in b && b.items ? b.items.join(' ') : '') + ' ' + ('text' in b && b.text ? b.text : '')).join(' ');
  const maara = lang === 'ja' || lang === 'zh-CN' || lang === 'ko' ? teksti.replace(/\s/g, '').length / 500 : teksti.split(/\s+/).filter(Boolean).length / 200;
  return Math.max(1, Math.round(maara));
}

/** "5 min", japanissa, kiinassa ja koreassa "5分": luku ja yksikkö pysyvät samalla rivillä. */
export function readingTime(blocks: NewsBlock[], lang: NewsLang, yksikko: string): string {
  return `${readingMinutes(blocks, lang)}${lang === 'ja' || lang === 'zh-CN' || lang === 'ko' ? '' : '\u00a0'}${yksikko}`;
}
