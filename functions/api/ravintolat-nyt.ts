/**
 * /api/ravintolat-nyt — ravintoloiden aukiolot, Googlen arvosana ja arvostelujen määrä etusivulle, paikkakuntasivuille ja ravintolaluetteloon:
 * appin viikoittaisen aukiolotilannekuvan rivit tämän sivuston ravintoloille (8.12.2026, arvosana ja määrä 25.12.2026). Malli: laplandbarsin /api/kylat-nyt ja laplandnaturen /api/puistot-nyt.
 *
 *  - Lähde: https://app.laplandvibes.com/data/openhours.json, staattinen tiedosto, jonka appin `npm run openhours:refresh`
 *    kirjoittaa kerran viikossa (CLAUDE.md: aukiolot eivät ole live-haku). Tämä funktio ei kutsu Googlea eikä appin
 *    maksullista /api/openhours-päätepistettä: maksullisia kutsuja ajossa 0.
 *  - Vain tämän sivuston ravintolat (generated/restaurants-from-maps.json, googlePlaceId): appin tiedosto on ~100 kt kuudelle
 *    sadalle paikalle, tämä vastaus muutaman kilotavun. Auki-tila lasketaan selaimessa (shared/openNow), koska se muuttuu
 *    minuutin välein ja tämä vastaus vain kerran viikossa.
 *
 * Reunavälimuisti 1 h, selain 30 min. Ei vastausta lähteeltä ⇒ 502 no-store, ja sivu näyttää ravintolat ilman aukioloja ja arvosanoja.
 */
import ravintolat from '../../src/data/generated/restaurants-from-maps.json';

const LAHDE = 'https://app.laplandvibes.com/data/openhours.json';
const AIKARAJA_MS = 8_000;
const SELAIN_S = 1800;
const REUNA_S = 3600;

interface Rivi { w?: number[][]; c?: number[][]; a?: 1; r?: number; rc?: number }
interface Tilannekuva { generatedAt: string; base: string; days: number; places: Record<string, Rivi & Record<string, unknown>> }

const OMAT = new Set(
  (ravintolat as Array<{ googlePlaceId?: string }>).map((r) => r.googlePlaceId).filter((id): id is string => typeof id === 'string'),
);

function vastaa(body: unknown, status: number, cacheControl: string): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cacheControl },
  });
}

function reunaValimuisti(): Cache | undefined {
  return typeof caches === 'undefined' ? undefined : (caches as unknown as { default?: Cache }).default;
}

export const onRequestGet: PagesFunction = async (context) => {
  const url = new URL(context.request.url);
  // v=2: vastauksessa on myös arvosana ja määrä, joten vanha reunavälimuistin rivi ei kelpaa.
  const avain = new Request(`${url.origin}/api/ravintolat-nyt?v=2`);
  const valimuisti = reunaValimuisti();
  if (valimuisti) {
    try {
      const osuma = await valimuisti.match(avain);
      if (osuma) return vastaa(await osuma.json(), 200, `public, max-age=${SELAIN_S}`);
    } catch { /* välimuisti on vain nopeutus */ }
  }

  let kuva: Tilannekuva | null = null;
  try {
    const res = await fetch(LAHDE, { signal: AbortSignal.timeout(AIKARAJA_MS), headers: { accept: 'application/json' } });
    if (res.ok) kuva = (await res.json()) as Tilannekuva;
  } catch { kuva = null; }
  if (!kuva || !kuva.places || typeof kuva.base !== 'string') return vastaa({ virhe: 'lähde ei vastannut' }, 502, 'no-store');

  // Aukiolojaksot sekä Googlen arvosana ja arvostelujen määrä. Sivu näyttää arvosanan vain yhdessä lukupäivän (generatedAt) kanssa.
  // Hintaluokka jää appiin (Vesa 7.9.2026: euromerkit pois).
  const places: Record<string, Rivi> = {};
  for (const [id, r] of Object.entries(kuva.places)) {
    if (!OMAT.has(id)) continue;
    const rivi: Rivi = {};
    if (r.a === 1) rivi.a = 1;
    if (Array.isArray(r.w) && r.w.length) rivi.w = r.w;
    if (Array.isArray(r.c) && r.c.length) rivi.c = r.c;
    if (typeof r.r === 'number' && typeof r.rc === 'number' && r.rc > 0) { rivi.r = r.r; rivi.rc = r.rc; }
    if (rivi.a || rivi.w || rivi.c || rivi.r) places[id] = rivi;
  }
  const body = { generatedAt: kuva.generatedAt, base: kuva.base, days: kuva.days || 7, places };

  if (valimuisti) {
    const tallenne = vastaa(body, 200, `public, max-age=${REUNA_S}`);
    context.waitUntil(valimuisti.put(avain, tallenne).catch(() => {}));
  }
  return vastaa(body, 200, `public, max-age=${SELAIN_S}`);
};
