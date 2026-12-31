/**
 * Fine dining -sivun ravintolat. Sivu lupaa monen ruokalajin illallisen, joten mukana on vain ravintola, jonka oma sivu tai ruokalista
 * näyttää joko valmiin menun (vähintään kolme ruokalajia) tai illallislistan, jossa on omat alkuruoat, pääruoat ja jälkiruoat Lapin
 * raaka-aineista. Jokainen luettiin ravintolan omalta sivulta 31.12.2026 (Heron päätös samana päivänä):
 *   Aanaar 5 ruokalajin maistelumenut · Arctic Restaurant Arctic Menu 56 € · Nili à la carte, jouluna oma menu · Saamen Kammi menu 69 € ·
 *   Sky Kitchen & View yllätysmenu 99 € · Laanilan Kievari à la carte · Huttuhippu menut 62 ja 69 € · Kieppi Menu 66 € ·
 *   Riipisen Riistaravintola talon menut 49-73 €
 *
 * Pois tältä sivulta samana päivänä, mutta yhä ravintolaluettelossa ja paikkakuntasivulla: Muotkan Ruoktu (keittoja, burgereita ja yksittäisiä
 * annoksia), Hotelli Hetan Majatalo (pitopöytä tilauksesta), Lapland Restaurant Kotahovi (suljetaan klo 17, ei illallista), Fieno
 * (italialainen ravintola ja pizzeria) ja Bistro Vanha Pappila (ruokalistaa ei löydy). Ruka Trek ja Sallatunturin Tuvat jäivät pois jo 25.12.
 * Sama joukko on palvelimen HTML:ssä (scripts/ravintolat-html.mjs).
 */
export const FINE_DINING: ReadonlySet<string> = new Set([
  'inari-restaurant-aanaar',
  'rovaniemi-arctic-restaurant',
  'rovaniemi-nili-restaurant',
  'kittila-saamen-kammi',
  'posio-restaurant-sky-kitchen-view',
  'saariselka-laanilan-kievari',
  'pyhatunturi-huttuhippu',
  'saariselka-kieppi-kitchen-bar',
  'kuusamo-riipisen-riistaravintola',
]);
