/**
 * AUKI NYT — ilman yhtäkään Google-kutsua ajossa.
 *
 * Tausta mitattuna, ei muistinvaraisesti:
 *
 * - 24.8.2026 Google veloitti 100 €, ja laskutusraportin mukaan **100 % siitä
 *   oli yksi SKU**: Places API (New) → Place Details Enterprise, eli appin
 *   `/api/openhours`. 2 senttiä per paikka per kutsu.
 * - 10.9.2026 budjettihälytys (50 €/kk) laukesi 90 %:ssa jo kuun 10. päivänä.
 *   Syy ei ollut uusi vuoto vaan aritmetiikka: päiväkiintiö 1 000–1 500 kutsua
 *   sallii 550–820 €/kk. Katto ja budjetti eivät olleet koskaan sama luku.
 *
 * Siksi aukiolot eivät enää ole live-haku. Ne haetaan **kerran viikossa
 * buildissa** (`scripts/refresh-openhours.mjs`) yhteen tilannekuvaan, ja tämä
 * moduuli laskee auki-tilan siitä selaimessa. Ajossa maksullisia kutsuja: 0.
 *
 * Kaksi asiaa, jotka tilannekuva säilyttää tarkoituksella:
 *
 * 1. **Poikkeukset.** Googlen `currentOpeningHours` tietää juhlapyhät ja
 *    kausimuutokset; `regularOpeningHours` ei. Lapissa juuri joulu on se
 *    viikko jolloin aukiolot poikkeavat, joten tilannekuvassa on molemmat:
 *    `c` = seuraavat 7 päivää betonina, `w` = ikivihreä viikkorytmi.
 * 2. **Vaikeneminen.** Kun `c`-ikkuna on ohitettu, lasketaan `w`:stä; kun koko
 *    tilannekuva on yli 30 vrk vanha, vastaus on `null` = ei merkkiä lainkaan.
 *    Väärä "Auki" lähettää ihmisen lukitulle ovelle pimeässä — se on pahempaa
 *    kuin ettei sanota mitään.
 */

/** Googlen aukiolojakson muoto (sekä päivämäärällinen että viikonpäiväinen). */
export interface GooglePeriodPoint {
  day?: number;
  hour?: number;
  minute?: number;
  date?: { year: number; month: number; day: number };
}
export interface GooglePeriod {
  open?: GooglePeriodPoint;
  close?: GooglePeriodPoint;
}

/**
 * Yksi paikka tilannekuvassa. Kentät ovat lyhyitä, koska tiedosto ladataan
 * puhelimeen: 467 paikkaa pitkillä nimillä olisi satoja kilotavuja, kolmikoina
 * se on kymmeniä.
 *
 * `[viikonpäivä|päiväsiirtymä, avausminuutti, sulkemisminuutti]`, minuutit
 * keskiyöstä. Sulkeminen yli 1440 = seuraava vuorokausi (yökahvila).
 */
export interface SnapshotEntry {
  /** Ikivihreä viikkorytmi: viikonpäivä 0 = sunnuntai. */
  w?: number[][];
  /** Seuraavat `days` päivää: päiväsiirtymä 0 = `base`. */
  c?: number[][];
  /** Ympäri vuorokauden auki (Google palauttaa jakson ilman sulkemista). */
  a?: 1;
  /** Google-tähdet ja hintaluokka samasta kutsusta — ei omaa hintaa. Puhelinta ei tallenneta: mikään näkymä ei lue sitä. */
  r?: number | null;
  rc?: number | null;
  pl?: string | null;
}

export interface Snapshot {
  generatedAt: string;
  /** Ensimmäinen `c`-taulukon kattama päivä, `YYYY-MM-DD` Helsingin aikaa. */
  base: string;
  /** Montako päivää `c` kattaa (Google antaa 7). */
  days: number;
  places: Record<string, SnapshotEntry>;
}

/** Tilannekuva vaikenee kokonaan tämän jälkeen. Viikkorytmikin vanhenee. */
export const SNAPSHOT_MAX_AGE_DAYS = 30;

/** Helsingin seinäkelloaika: leimana (YYYYMMDDHHmm), viikonpäivänä ja minuutteina. */
function helsinkiNyt(d: Date) {
  const f = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Helsinki', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false,
  });
  const o: Record<string, string> = {};
  for (const x of f.formatToParts(d)) if (x.type !== 'literal') o[x.type] = x.value;
  const hh = o.hour === '24' ? '00' : o.hour;
  const DOW: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return {
    leima: Number(`${o.year}${o.month}${o.day}${hh}${o.minute}`),
    vpv: DOW[o.weekday] ?? 0,
    min: Number(hh) * 60 + Number(o.minute),
    pvm: `${o.year}-${o.month}-${o.day}`,
  };
}

const kaksi = (n: number) => String(n).padStart(2, '0');
const leimaksi = (x?: GooglePeriodPoint) =>
  x && x.date
    ? Number(`${x.date.year}${kaksi(x.date.month)}${kaksi(x.date.day)}${kaksi(x.hour || 0)}${kaksi(x.minute || 0)}`)
    : null;

/**
 * Onko paikka auki juuri nyt aukiolojaksojen perusteella.
 * true / false / null (ei tietoa). Päivämäärälliset jaksot ratkaistaan
 * seinäkellovertailuna, jolloin kesäaika ei vaadi omaa laskentaa; jaksot ilman
 * päivämäärää käsitellään viikonpäivinä ja osaavat ylittää keskiyön.
 *
 * Siirretty 11.9.2026 Workerista tähän: laskenta tapahtuu nyt selaimessa, eikä
 * Workerin tarvitse enää katsoa kelloa lainkaan.
 */
export function openNowFromPeriods(periods: GooglePeriod[] | null | undefined, now: Date = new Date()): boolean | null {
  if (!Array.isArray(periods) || periods.length === 0) return null;
  const t = helsinkiNyt(now);
  for (const j of periods) {
    const o = j && j.open;
    if (!o) continue;
    if (!j.close) return true; // ympäri vuorokauden auki
    const a = leimaksi(o), b = leimaksi(j.close);
    if (a !== null && b !== null) {
      if (t.leima >= a && t.leima < b) return true;
      continue;
    }
    const am = (o.day ?? 0) * 1440 + (o.hour || 0) * 60 + (o.minute || 0);
    const bm = (j.close.day ?? 0) * 1440 + (j.close.hour || 0) * 60 + (j.close.minute || 0);
    const nm = t.vpv * 1440 + t.min;
    if (am <= bm ? nm >= am && nm < bm : nm >= am || nm < bm) return true;
  }
  return false;
}

/** `YYYY-MM-DD` + n vuorokautta → `YYYY-MM-DD` (UTC-laskenta, ei aikavyöhykettä). */
export function plusDays(isoDate: string, n: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return `${t.getUTCFullYear()}-${kaksi(t.getUTCMonth() + 1)}-${kaksi(t.getUTCDate())}`;
}

/** Päivien määrä kahden `YYYY-MM-DD`-päivän välillä (b - a). */
export function dayDiff(a: string, b: string): number {
  const [ay, am, ad] = a.split('-').map(Number);
  const [by, bm, bd] = b.split('-').map(Number);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86400000);
}

const pisteAika = (min: number) => ({ hour: Math.floor((min % 1440) / 60), minute: (min % 1440) % 60 });

/** Kolmikot → päivämäärälliset jaksot. `base` on `c`-taulukon nollapäivä. */
export function decodeDated(triples: number[][], base: string): GooglePeriod[] {
  const out: GooglePeriod[] = [];
  for (const [offset, openMin, closeMin] of triples) {
    const openPvm = plusDays(base, offset);
    const closePvm = plusDays(base, offset + Math.floor(closeMin / 1440));
    const [oy, om, od] = openPvm.split('-').map(Number);
    const [cy, cm, cd] = closePvm.split('-').map(Number);
    out.push({
      open: { ...pisteAika(openMin), date: { year: oy, month: om, day: od } },
      close: { ...pisteAika(closeMin), date: { year: cy, month: cm, day: cd } },
    });
  }
  return out;
}

/** Kolmikot → viikonpäiväiset jaksot (ilman päivämäärää). */
export function decodeWeekly(triples: number[][]): GooglePeriod[] {
  return triples.map(([day, openMin, closeMin]) => ({
    open: { day, ...pisteAika(openMin) },
    close: { day: (day + Math.floor(closeMin / 1440)) % 7, ...pisteAika(closeMin) },
  }));
}

/**
 * Auki-tila yhdelle paikalle tilannekuvasta.
 *
 * Järjestys on tarkoituksellinen: betoni ensin, viikkorytmi varalla, sitten
 * hiljaisuus. Jokainen pudotus on askel epävarmempaan tietoon, eikä viimeistä
 * askelta oteta lainkaan.
 */
export function openNowFromSnapshot(
  entry: SnapshotEntry | undefined,
  snap: Pick<Snapshot, 'base' | 'days'>,
  now: Date = new Date(),
): boolean | null {
  if (!entry) return null;
  if (entry.a === 1) return true;
  const t = helsinkiNyt(now);
  const ika = dayDiff(snap.base, t.pvm);
  if (ika < 0 || ika > SNAPSHOT_MAX_AGE_DAYS) return null; // liian vanha ⇒ ei merkkiä
  if (entry.c?.length && ika < (snap.days || 7)) {
    return openNowFromPeriods(decodeDated(entry.c, snap.base), now);
  }
  if (entry.w?.length) return openNowFromPeriods(decodeWeekly(entry.w), now);
  return null;
}

/** Onko tilannekuva vielä kelvollinen (kertoo myös milloin se vanhenee). */
export function snapshotAgeDays(snap: Pick<Snapshot, 'base'>, now: Date = new Date()): number {
  return dayDiff(snap.base, helsinkiNyt(now).pvm);
}
