/**
 * Ravintolan aukiolo viikoittaisesta tilannekuvasta: onko auki nyt, mihin asti, milloin avautuu ja mitkä ovat tämän päivän ajat.
 *
 * Tieto tulee appin tilannekuvasta (/api/ravintolat-nyt, functions/api/ravintolat-nyt.ts), ei live-hausta: ajossa ei ole yhtään
 * maksullista Google-kutsua (CLAUDE.md, aukiolot eivät ole live-haku). Auki/kiinni ratkaistaan verkoston yhteisellä laskennalla
 * (shared/openNow: betoni `c` seitsemän päivää, viikkorytmi `w` varalla, yli 30 vrk vanha tilannekuva ⇒ ei mitään). Tämä tiedosto
 * lisää vain kellonajat samoista kolmikoista.
 *
 * Kaikki minuutit ovat Helsingin seinäkelloa, kuten tilannekuvassa. Kellonaika näytetään ravintolan paikallisena aikana ja
 * 24 tunnin kellolla, koska lukija menee syömään sinne ja ravintolan ovessa lukee sama aika.
 */
import { dayDiff, openNowFromSnapshot, plusDays, SNAPSHOT_MAX_AGE_DAYS, type Snapshot, type SnapshotEntry } from '../../shared/openNow/openNow';
import { juhlapyha } from '../../shared/openNow/juhlapyhat';

export type Tila =
  | { auki: true; /** Sulkeutumisen seinäkellominuutti, null = ympäri vuorokauden. */ kiinni: number | null }
  | { auki: false; /** Seuraava avautuminen: päiviä tästä päivästä ja minuutti, tai null kun viikkoon ei ole avautumista. */ avautuu: { paiva: number; min: number } | null };

/** Tämän päivän ajat: ympäri vuorokauden, kiinni koko päivän (tyhjä lista) tai jaksot minuutteina keskiyöstä. */
export type PaivanAjat = 'ympari' | [number, number][];

type Kehys = Pick<Snapshot, 'base' | 'days'>;

const HELSINKI = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Helsinki', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false,
});
let edellinen: { ms: number; pvm: string; min: number } | null = null;

/** Helsingin päivä ja minuutti nyt. Sama hetki lasketaan kerran, vaikka sivulla on sata ravintolaa. */
function helsinki(now: Date): { pvm: string; min: number } {
  if (edellinen?.ms === now.getTime()) return edellinen;
  const o: Record<string, string> = {};
  for (const x of HELSINKI.formatToParts(now)) if (x.type !== 'literal') o[x.type] = x.value;
  const hh = o.hour === '24' ? 0 : Number(o.hour);
  edellinen = { ms: now.getTime(), pvm: `${o.year}-${o.month}-${o.day}`, min: hh * 60 + Number(o.minute) };
  return edellinen;
}

/** Viikonpäivä (0 = sunnuntai) päivälle `YYYY-MM-DD`. */
function viikonpaiva(pvm: string): number {
  const [y, m, d] = pvm.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** Aukiolojaksot minuutteina tämän päivän keskiyöstä (eilisestä huomisen jälkeiseen viikkoon). */
function jaksot(entry: SnapshotEntry, snap: Kehys, tanaan: string): [number, number][] {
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

const tuore = (snap: Kehys, pvm: string): boolean => {
  const ika = dayDiff(snap.base, pvm);
  return ika >= 0 && ika <= SNAPSHOT_MAX_AGE_DAYS;
};

/**
 * Ravintolan tila nyt, tai null kun tietoa ei ole (ei riviä tilannekuvassa, tilannekuva yli 30 vrk vanha tai tulevaisuudessa).
 * Auki/kiinni tulee aina yhteisestä laskennasta; jos kellonaikoja ei löydy samasta jaksosta, tila näytetään ilman aikaa.
 */
export function tilaNyt(entry: SnapshotEntry | undefined, snap: Kehys, now: Date = new Date()): Tila | null {
  if (!entry) return null;
  let m = MUISTI.get(entry);
  if (!m || m.ms !== now.getTime()) { m = { ms: now.getTime(), tila: laskeTila(entry, snap, now) }; MUISTI.set(entry, m); }
  return m.tila;
}

/** Sama ravintola on valikossa, laatoissa, listassa ja kortissa: tila lasketaan kerran minuutissa. */
const MUISTI = new WeakMap<SnapshotEntry, { ms: number; tila: Tila | null }>();

function laskeTila(entry: SnapshotEntry, snap: Kehys, now: Date): Tila | null {
  const auki = openNowFromSnapshot(entry, snap, now);
  if (auki === null) return null;
  if (entry.a === 1) return { auki: true, kiinni: null };
  const { pvm, min } = helsinki(now);
  if (!tuore(snap, pvm)) return null;
  const js = jaksot(entry, snap, pvm);
  if (auki) {
    const j = js.find(([a, b]) => a <= min && min < b);
    return { auki: true, kiinni: j ? j[1] % 1440 : null };
  }
  const seuraava = js.filter(([a]) => a > min).sort((x, y) => x[0] - y[0])[0];
  // Juhlapyhänä tavallinen aika ei pidä paikkaansa, joten sitä ei luvata edes seuraavaksi avautumiseksi.
  if (seuraava && juhlapyha(plusDays(pvm, Math.floor(seuraava[0] / 1440)))) return { auki: false, avautuu: null };
  return { auki: false, avautuu: seuraava ? { paiva: Math.floor(seuraava[0] / 1440), min: ((seuraava[0] % 1440) + 1440) % 1440 } : null };
}

/** Tämän päivän aukioloajat, tai null kun tietoa ei ole. */
export function paivanAjat(entry: SnapshotEntry | undefined, snap: Kehys, now: Date = new Date()): PaivanAjat | null {
  if (!entry) return null;
  const { pvm } = helsinki(now);
  if (!tuore(snap, pvm)) return null;
  if (entry.a === 1) return 'ympari';
  if (!entry.c?.length && !entry.w?.length) return null;
  return jaksot(entry, snap, pvm).filter(([a]) => a >= 0 && a < 1440).sort((x, y) => x[0] - y[0]);
}

/** Seinäkellominuutti lukijan kielen kellonajaksi: suomeksi 23.00, muilla kielillä 23:00. */
export function kello(min: number, lang: string): string {
  const h = Math.floor(min / 60) % 24;
  return `${String(h).padStart(2, '0')}${lang === 'fi' ? '.' : ':'}${String(min % 60).padStart(2, '0')}`;
}

/** Aikaväli: 12.00–23.00. Rivi ei katkea sen keskeltä (dining.css .ld-aikavali). */
export const kellovali = ([a, b]: [number, number], lang: string): string => `${kello(a, lang)}–${kello(b % 1440, lang)}`;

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

/** Päivä lukijan kielellä vuoden kanssa (fi 21.12.2026, en 21 December 2026, ja 2026年12月21日). */
export function paivays(iso: string, lang: string): string {
  try {
    return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : lang, { day: 'numeric', month: lang === 'fi' ? 'numeric' : 'long', year: 'numeric', timeZone: 'Europe/Helsinki' }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}
