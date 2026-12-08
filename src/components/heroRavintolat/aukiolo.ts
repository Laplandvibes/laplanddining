/**
 * Ravintolan tila juuri nyt etusivun aloitukseen (8.12.2026): auki ja milloin sulkeutuu, tai kiinni ja milloin avautuu.
 *
 * Tieto on appin viikoittaisesta aukiolotilannekuvasta (/api/ravintolat-nyt, functions/api/ravintolat-nyt.ts), ei live-hausta:
 * ajossa ei ole yhtään maksullista Google-kutsua (CLAUDE.md, aukiolot eivät ole live-haku). Auki/kiinni ratkaistaan verkoston
 * yhteisellä laskennalla (shared/openNow: betoni `c` seitsemän päivää, viikkorytmi `w` varalla, yli 30 vrk vanha tilannekuva ⇒
 * ei mitään). Tämä tiedosto lisää vain kellonajat samoista kolmikoista: sulkeutumisen ja seuraavan avautumisen.
 *
 * Kaikki minuutit ovat Helsingin seinäkelloa, kuten tilannekuvassa. Kellonaika näytetään ravintolan paikallisena aikana, koska
 * lukija menee syömään sinne.
 */
import { dayDiff, openNowFromSnapshot, plusDays, SNAPSHOT_MAX_AGE_DAYS, type Snapshot, type SnapshotEntry } from '../../shared/openNow/openNow';

export type Tila =
  | { auki: true; /** Sulkeutumisen seinäkellominuutti, null = ympäri vuorokauden. */ kiinni: number | null }
  | { auki: false; /** Seuraava avautuminen: päiviä tästä päivästä ja minuutti, tai null kun viikkoon ei ole avautumista. */ avautuu: { paiva: number; min: number } | null };

/** Helsingin päivä ja minuutti nyt. */
function helsinki(now: Date): { pvm: string; min: number } {
  const f = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Helsinki', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false,
  });
  const o: Record<string, string> = {};
  for (const x of f.formatToParts(now)) if (x.type !== 'literal') o[x.type] = x.value;
  const hh = o.hour === '24' ? 0 : Number(o.hour);
  return { pvm: `${o.year}-${o.month}-${o.day}`, min: hh * 60 + Number(o.minute) };
}

/** Viikonpäivä (0 = sunnuntai) päivälle `YYYY-MM-DD`. */
function viikonpaiva(pvm: string): number {
  const [y, m, d] = pvm.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** Aukiolojaksot minuutteina tämän päivän keskiyöstä (eilisestä huomisen jälkeiseen viikkoon). */
function jaksot(entry: SnapshotEntry, snap: Pick<Snapshot, 'base' | 'days'>, tanaan: string): [number, number][] {
  const ika = dayDiff(snap.base, tanaan);
  if (entry.c?.length && ika < (snap.days || 7)) {
    return entry.c.map(([off, a, b]) => [(off - ika) * 1440 + a, (off - ika) * 1440 + b]);
  }
  const out: [number, number][] = [];
  if (!entry.w?.length) return out;
  const vpv = viikonpaiva(tanaan);
  for (let k = -1; k <= 7; k++) {
    const d = (((vpv + k) % 7) + 7) % 7;
    for (const [wd, a, b] of entry.w) if (wd === d) out.push([k * 1440 + a, k * 1440 + b]);
  }
  return out;
}

/**
 * Ravintolan tila nyt, tai null kun tietoa ei ole (ei riviä tilannekuvassa, tilannekuva yli 30 vrk vanha tai tulevaisuudessa).
 * Auki/kiinni tulee aina yhteisestä laskennasta; jos kellonaikoja ei löydy samasta jaksosta, tila näytetään ilman aikaa.
 */
export function tilaNyt(entry: SnapshotEntry | undefined, snap: Pick<Snapshot, 'base' | 'days'>, now: Date = new Date()): Tila | null {
  if (!entry) return null;
  const auki = openNowFromSnapshot(entry, snap, now);
  if (auki === null) return null;
  if (entry.a === 1) return { auki: true, kiinni: null };
  const { pvm, min } = helsinki(now);
  const ika = dayDiff(snap.base, pvm);
  if (ika < 0 || ika > SNAPSHOT_MAX_AGE_DAYS) return null;
  const js = jaksot(entry, snap, pvm);
  if (auki) {
    const j = js.find(([a, b]) => a <= min && min < b);
    return { auki: true, kiinni: j ? j[1] % 1440 : null };
  }
  const seuraava = js.filter(([a]) => a > min).sort((x, y) => x[0] - y[0])[0];
  return { auki: false, avautuu: seuraava ? { paiva: Math.floor(seuraava[0] / 1440), min: ((seuraava[0] % 1440) + 1440) % 1440 } : null };
}

/** Seinäkellominuutti lukijan kielen kellonajaksi (fi 23.00, en-US 11:00 PM, de 23:00). */
export function kello(min: number, lang: string): string {
  const h = Math.floor(min / 60) % 24;
  const m = min % 60;
  try {
    return new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }).format(Date.UTC(2026, 0, 5, h, m));
  } catch {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }
}

/** Viikonpäivän nimi `paiva` päivän päästä (Helsingin päivästä) lukijan kielellä. */
export function viikonpaivanNimi(paiva: number, lang: string, now: Date = new Date()): string {
  const pvm = plusDays(helsinki(now).pvm, paiva);
  const [y, m, d] = pvm.split('-').map(Number);
  try {
    return new Intl.DateTimeFormat(lang, { weekday: 'long', timeZone: 'UTC' }).format(Date.UTC(y, m - 1, d, 12));
  } catch {
    return pvm;
  }
}

/** Tilannekuvan päivityspäivä lukijan kielellä (fi 7.12., en 7 Dec, ja 12月7日). */
export function paivitetty(iso: string, lang: string): string {
  try {
    return new Intl.DateTimeFormat(lang, { day: 'numeric', month: lang === 'fi' ? 'numeric' : 'short', timeZone: 'Europe/Helsinki' }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}
