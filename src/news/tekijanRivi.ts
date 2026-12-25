import { shortDate } from './format';
import { leveys } from './kortti';
import type { NewsLang } from './types';

/**
 * Puhelimen tekijärivin toinen rivi: "17.9.2026, päivitetty 23.12.2026, lukuaika 7 min". Sama kuin hubin src/blog/bylineLine.ts
 * (6b33da44), samat sanat 12 kielellä. Kun rivi ei mahdu, päivityspäivä jää pois ja julkaisupäivä pysyy. Osan leveystarve (em) menee
 * tyyleille muuttujana --tarve, ja mitat.css näyttää osan vain, kun koko rivi mahtuu.
 */
const PAIVITETTY: Record<NewsLang, string> = {
  en: 'updated {d}', fi: 'päivitetty {d}', sv: 'uppdaterad {d}', de: 'aktualisiert {d}', fr: 'mis à jour le {d}', it: 'aggiornato il {d}',
  nl: 'bijgewerkt {d}', es: 'actualizado el {d}', 'pt-BR': 'atualizado em {d}', ja: '{d}更新', ko: '{d} 수정', 'zh-CN': '{d}更新',
};
const LUKUAIKA: Record<NewsLang, string> = {
  en: '{n} min read', fi: 'lukuaika {n} min', sv: 'lästid {n} min', de: 'Lesezeit {n} Min.', fr: '{n} min de lecture', it: '{n} min di lettura',
  nl: 'leestijd {n} min', es: '{n} min de lectura', 'pt-BR': '{n} min de leitura', ja: '読了時間{n}分', ko: '읽는 시간 {n}분', 'zh-CN': '阅读时间{n}分钟',
};
const VALI: Partial<Record<NewsLang, string>> = { ja: '、', 'zh-CN': '，' };

/** Leveys em-yksiköinä, 4 % varaa: osa ei saa leikkautua. leveys() on lihavan ja tiivistetyn otsikon mitta. */
const tarve = (s: string) => Math.ceil(leveys(s) * 1.04 * 10 + 3) / 10;

export type RivinOsa = { teksti: string; tarve: number };

export function tekijanRivi({ julkaistu, paivitetty, minuutit }: { julkaistu: string; paivitetty?: string; minuutit: number }, lang: NewsLang): { paiva: string; paivitys?: RivinOsa; luku: RivinOsa } {
  const vali = VALI[lang] ?? ', ';
  const paiva = shortDate(julkaistu, lang);
  const luku = `${vali}${LUKUAIKA[lang].replace('{n}', String(minuutit))}`;
  const uusi = paivitetty && paivitetty !== julkaistu ? `${vali}${PAIVITETTY[lang].replace('{d}', shortDate(paivitetty, lang))}` : '';
  return { paiva, ...(uusi ? { paivitys: { teksti: uusi, tarve: tarve(paiva + uusi + luku) } } : {}), luku: { teksti: luku, tarve: tarve(paiva + luku) } };
}

/** Tekijän nimen tarve (em, lihava ilman tiivistystä). Kun koko nimi ei mahdu puhelimen riville, siitä näkyy sivuston nimi. */
export const nimenTarve = (nimi: string) => Math.ceil((leveys(nimi) + 0.025 * [...nimi].length) * 1.02 * 10) / 10;
