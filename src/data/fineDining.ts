import { restaurants } from './restaurants';

/**
 * Fine dining -sivun ravintolat: paikkakunnan oma nosto, kun hintataso on vähintään €€€ tai Googlen arvosana on vähintään 4,5, ja kolme
 * illallisravintolaa, jotka paikkakunnan nosto jätti ennen pois: Aanaar (Googlen luokka fine dining, 4,8), Arctic Restaurant (€€€, 4,7) ja
 * Sky Kitchen & View (4,5). Arvosanat tilannekuvasta 21.12.2026. Ennen 25.12.2026 sivulta puuttui Aanaar, vaikka etusivun vastaus nimeää
 * sen ensimmäisenä. Sama joukko on palvelimen HTML:ssä (scripts/ravintolat-html.mjs).
 *
 * Pois on jätetty kaksi paikkaa, jotka vanha sääntö toi listalle pelkän arvosanan takia: Ruka Trek (kahvila ja vierashuoneita, kiinni
 * klo 17) ja Sallatunturin Tuvat (mökkikylä ja pubi). Kumpikaan ei ole monen ruokalajin illallispaikka. Ne näkyvät ravintolaluettelossa.
 */
const LISAKSI = new Set(['inari-restaurant-aanaar', 'rovaniemi-arctic-restaurant', 'posio-restaurant-sky-kitchen-view']);
const EI_ILLALLISIA = new Set(['kuusamo-ruka-trek-gasthaus-hard-trek-cafe', 'salla-sallatunturin-tuvat']);

export const FINE_DINING: ReadonlySet<string> = new Set(
  restaurants
    .filter((r) => LISAKSI.has(r.slug) || (!EI_ILLALLISIA.has(r.slug) && r.topPick && (r.priceRange === '€€€' || r.priceRange === '€€€€' || (r.rating ?? 0) >= 4.5)))
    .map((r) => r.slug),
);
