// Ravintoloiden tekstit palvelimen HTML:ään (25.12.2026).
//
// Kaupunkisivun kortit piirtyvät vasta selaimessa, joten hakukoneelle menevässä HTML:ssä oli vain johdanto ja vinkit: 14 kaupunkisivua ja
// fine dining olivat alle 300 sanaa (valmismittari). Tämä kirjoittaa ennen esirenderöintiä jokaiselle kielelle ja sivulle saman tekstin,
// jonka kortit näyttävät: nimi, ruoka tai paikan tyyppi, osoite (tässä postinumeroineen) ja kuvaus. Lähde on sama data kuin sivulla (src/data/restaurants.ts), joten
// teksti ei voi erota kortista. scripts/routes.json viittaa tiedostoihin kentällä harvestRecord (mode jsonFile).
//
// Tiedostot syntyvät joka rakennuksessa kansioon scripts/.sivutekstit (ei versionhallintaan). Sivuston oma TypeScript-data luetaan Viten
// moduulilataajalla, joten sama koodi toimii myös Node 20:lla (GitHubin rakennuskone), joka ei lue TypeScriptiä itse.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createServer } from 'vite';

const JUURI = join(dirname(fileURLToPath(import.meta.url)), '..');
const vite = await createServer({ root: JUURI, configFile: false, appType: 'custom', logLevel: 'error', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } });
const lue = (tiedosto) => vite.ssrLoadModule(`/src/data/${tiedosto}`);
const { restaurants, cities, composeCardBody, lajiTeksti } = await lue('restaurants.ts');
const { DINING_CITIES, slugForCity } = await lue('diningCities.ts');
const { FINE_DINING } = await lue('fineDining.ts');

const KIELET = ['en', 'fi', 'de', 'ja', 'es', 'pt-BR', 'zh-CN', 'ko', 'fr', 'it', 'nl', 'sv'];
const ULOS = join(JUURI, 'scripts', '.sivutekstit');
rmSync(ULOS, { recursive: true, force: true });

/** Koko osoite postinumeroineen ilman maata. Kun kortin osoite on korjattu käsin (restaurant-overrides.ts), käytetään sitä. */
const osoite = (r) => {
  const koko = r.address.replace(/,\s*(Finland|Sweden)\s*$/i, '').trim();
  const katu = (r.shortAddress ?? '').split(',')[0].trim();
  return !katu || koko.startsWith(`${katu},`) ? koko : r.shortAddress.trim();
};
/** Yksi ravintola yhtenä kappaleena, samat tiedot kuin kortissa. */
const rivi = (r, l) => {
  const piste = l === 'ja' || l === 'zh-CN' ? '。' : '. ';
  return [`${r.name}, ${lajiTeksti(r, l)}`, osoite(r), composeCardBody(r, l)].filter(Boolean).map((x) => x.replace(/[.。]\s*$/, '')).join(piste) + piste.trim();
};

let n = 0;
for (const l of KIELET) {
  const kansio = join(ULOS, l);
  mkdirSync(kansio, { recursive: true });
  const kirjoita = (nimi, rivit) => { writeFileSync(join(kansio, `${nimi}.json`), JSON.stringify(rivit)); n++; };
  for (const c of DINING_CITIES) kirjoita(`city-${c.slug}`, restaurants.filter((r) => r.city === c.city).map((r) => rivi(r, l)));
  kirjoita('fine-dining', restaurants.filter((r) => FINE_DINING.has(r.slug)).map((r) => rivi(r, l)));
  // Koko luettelo: paikkakunta ja sen ravintoloiden nimet yhtenä kappaleena, ettei sama kuvaus ole kahdella sivulla.
  const paikat = JSON.parse(readFileSync(join(JUURI, 'src', 'locales', l, 'pages.json'), 'utf8')).cities;
  kirjoita('restaurants', cities.map((c) => `${paikat[slugForCity(c)]?.name ?? c}, ${restaurants.filter((r) => r.city === c).map((r) => r.name).join(', ')}`));
}
await vite.close();
console.log(`[ravintolat-html] ${n} tiedostoa, ${restaurants.length} ravintolaa, ${KIELET.length} kieltä`);
