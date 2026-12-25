/**
 * Jutun otsikot (h1, h2 ja noston otsikko) riveille oikein 12 kielellä.
 *
 * Japanissa sana, päivä ja laskusana pysyvät koossa: "11月 / 27日に" ja "競技 / 会場" menivät kahdelle riville, koska yhteinen
 * fraasijako (src/shared/cjk) katkaisee ne. Sääntö on hubin src/lib/splitHeadline.ts, jaPera (6b33da44). Kiinassa kaikki on
 * kanjia, joten siinä koossa pidetään vain päivä. Muiden kielten otsikot palautuvat merkkijonona, ja selain rivittää ne.
 */
import { Fragment, type ReactNode } from 'react';
import { fraasit, katakanaPalat } from '../shared/cjk/fraasit';
import { sido } from './sido';
import type { NewsLang } from './types';

/** Kuuluuko pala edellisen perään samalle riville: yhdyssana, laskusana (数か月), päivä (11月27日), W杯 tai merkki, joka ei aloita riviä. */
export function jaPera(edellinen: string, pala: string, japani: boolean): boolean {
  if (/^[｜：、。！？）」』・，]/u.test(pala) || (/月$/u.test(edellinen) && /^\d/u.test(pala))) return true;
  if (!japani || edellinen.length + pala.length > 14) return false;
  return (/\p{Script=Han}$/u.test(edellinen) && /^\p{Script=Han}/u.test(pala)) || (/[\d数何][かヶカ]$/u.test(edellinen) && /^[月国所年]/u.test(pala))
    || (/[A-Z]$/u.test(edellinen) && /^杯/u.test(pala));
}

/** Otsikko paloiksi, joiden välissä rivi saa vaihtua. を on aina partikkeli, ja pilkun jälkeen rivi saa vaihtua. */
export function otsikonPalat(teksti: string, japani: boolean): string[] {
  const palat: string[] = [];
  for (const p of fraasit(teksti).flatMap((x) => x.split(/(?<=、)/u))) {
    const viime = palat.length - 1;
    if (viime >= 0 && (p.startsWith('を') || jaPera(palat[viime], p, japani))) palat[viime] += p;
    else palat.push(p);
  }
  return palat;
}

function CjkOtsikko({ teksti, japani }: { teksti: string; japani: boolean }): ReactNode {
  return otsikonPalat(teksti, japani).map((p, i) => (
    <Fragment key={i}>
      {i > 0 && <wbr />}
      {/* Pitkä katakanasana katkeaa sisältä vain, jos se ei mahdu yksin riville (cjkOtsikotPlugin.ts, data-cjk-pitka). */}
      {katakanaPalat(p)?.some((k) => k.pitka) ? <span data-cjk-pitka="">{p}</span> : p}
    </Fragment>
  ));
}

export function otsikko(teksti: string, lang: NewsLang): ReactNode {
  // Sanaliitos (U+2060) sekoittaisi fraasijaon, eikä sitä tarvita: rivi vaihtuu vain palojen välissä.
  if (lang === 'ja' || lang === 'zh-CN') return <CjkOtsikko teksti={sido(teksti).replace(/\u2060/gu, '')} japani={lang === 'ja'} />;
  return sido(teksti);
}
