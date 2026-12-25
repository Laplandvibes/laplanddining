/**
 * Juhlapyhät, joina ravintolan, baarin tai kaupan tavallinen aukioloaika ei pidä paikkaansa (Hero 25.12.2026).
 *
 * Aukiolot luetaan Googlesta kerran viikossa, eikä juhlapyhän poikkeusaika ole aina siellä. Siksi sivu ei näytä näinä päivinä merkkiä
 * "Auki nyt" tai "Kiinni nyt" eikä tavallista aikaa, vaan tekstin JUHLAPYHA_TEKSTI. Tieto olisi muuten väärä juuri silloin, kun
 * matkailijalla on vähiten vaihtoehtoja.
 *
 * Päivät: jouluaatto, joulupäivä ja tapaninpäivä, uudenvuodenaatto ja -päivä, loppiainen, pitkäperjantai, pääsiäispäivä ja toinen
 * pääsiäispäivä, vapunaatto ja vappu, juhannusaatto ja juhannuspäivä sekä itsenäisyyspäivä. Pääsiäinen ja juhannus lasketaan, joten
 * tiedostoa ei tarvitse päivittää vuosittain.
 *
 * Tiedosto ei tuo mitään muuta sivustolta. Sen voi kopioida sellaisenaan (laplandbars, laplandnightlife):
 *   if (juhlapyhaNyt(now)) näytä JUHLAPYHA_TEKSTI[lang]; muuten auki tai kiinni ja ajat
 *   if (juhlapyha('2026-12-24')) seuraava avautumisaika on juhlapyhänä, joten sitä ei näytetä
 * Testi: scripts/lib/juhlapyhat.test.mjs
 */

/** Kiinteät päivät muodossa KK-PP. */
const KIINTEAT = new Set(['12-24', '12-25', '12-26', '12-31', '01-01', '01-06', '04-30', '05-01', '12-06']);

const kaksi = (n: number): string => String(n).padStart(2, '0');
const paivaksi = (d: Date): string => `${d.getUTCFullYear()}-${kaksi(d.getUTCMonth() + 1)}-${kaksi(d.getUTCDate())}`;

/** Pääsiäissunnuntai (gregoriaaninen laskukaava), UTC-keskiyö. */
export function paasiainen(vuosi: number): Date {
  const a = vuosi % 19;
  const b = Math.floor(vuosi / 100);
  const c = vuosi % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const x = h + l - 7 * m + 114;
  return new Date(Date.UTC(vuosi, Math.floor(x / 31) - 1, (x % 31) + 1));
}

/** Juhannuspäivä: lauantai 20.–26. kesäkuuta. */
export function juhannus(vuosi: number): Date {
  const d = new Date(Date.UTC(vuosi, 5, 20));
  return new Date(Date.UTC(vuosi, 5, 20 + ((6 - d.getUTCDay() + 7) % 7)));
}

const siirto = (d: Date, paivia: number): string => paivaksi(new Date(d.getTime() + paivia * 86_400_000));
const LASKETUT = new Map<number, Set<string>>();

/** Onko päivä `YYYY-MM-DD` juhlapyhä. */
export function juhlapyha(pvm: string): boolean {
  if (KIINTEAT.has(pvm.slice(5))) return true;
  const vuosi = Number(pvm.slice(0, 4));
  let paivat = LASKETUT.get(vuosi);
  if (!paivat) {
    const p = paasiainen(vuosi);
    const j = juhannus(vuosi);
    paivat = new Set([siirto(p, -2), siirto(p, 0), siirto(p, 1), siirto(j, -1), siirto(j, 0)]);
    LASKETUT.set(vuosi, paivat);
  }
  return paivat.has(pvm);
}

/** Onko hetki `now` juhlapyhä Suomessa. */
export function juhlapyhaNyt(now: Date = new Date(), aikavyohyke = 'Europe/Helsinki'): boolean {
  return juhlapyha(new Intl.DateTimeFormat('sv-SE', { timeZone: aikavyohyke, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now));
}

/** Teksti merkin ja kellonajan tilalle. Avaimet ovat verkoston kielitunnukset. */
export const JUHLAPYHA_TEKSTI: Record<'fi' | 'en' | 'sv' | 'de' | 'es' | 'fr' | 'it' | 'nl' | 'pt-BR' | 'ja' | 'ko' | 'zh-CN', string> = {
  fi: 'Juhlapyhä, tarkista aukiolo',
  en: 'Public holiday, check opening hours',
  sv: 'Helgdag, kontrollera öppettiderna',
  de: 'Feiertag, bitte Öffnungszeiten prüfen',
  es: 'Día festivo, consulte el horario',
  fr: 'Jour férié, vérifiez les horaires',
  it: 'Giorno festivo, verifichi gli orari',
  nl: 'Feestdag, controleer de openingstijden',
  'pt-BR': 'Feriado, confira o horário',
  ja: '祝日のため、営業時間をご確認ください',
  ko: '공휴일이니 영업시간을 확인하세요',
  'zh-CN': '节假日，请先确认营业时间',
};
