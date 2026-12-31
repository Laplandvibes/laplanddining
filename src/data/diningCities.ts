import { isSummerSeason, seasonal } from './images';
import { restaurants } from './restaurants';

/**
 * Kaupunkisivujen rekisteri.
 *
 * MIKSI NÄMÄ SIVUT OVAT OLEMASSA (mitattu GSC:stä 7.9.2026). Sivustolla oli
 * kymmenen reittiä eikä yhtään kaupunkisivua, ja koko hakunäkyvyys kasautui
 * yhdelle `/restaurants/`-listalle: 2 158 näyttöä, 2 klikkiä, keskisijainti
 * 51,7. Google matchasi sitä 81 ravintolan nimilistana koko Suomen
 * ravintolahakuihin ("alastaron pizzeria", "aarla lapua"), ei Lapin
 * aihehakuihin. Sisarsivusto laplandnightlife.com, jolla on 14 kaupunkisivua,
 * rankkasi samaan aikaan sijoilla 8–12 ja keräsi ~19 klikkiä viikossa.
 *
 * 🔴 `city` ON SOPIMUS `Restaurant.city`:n kanssa — merkkijonon on täsmättävä
 * täsmälleen, myös ä/ö. Sivu väittää otsikossaan "ravintolat kaupungissa X"
 * 12 kielellä, joten väärä arvo ei ole lajitteluvirhe vaan julkaistu väite.
 * Portti `scripts/check-city-tags.mjs` mittaa jokaisen ravintolan
 * koordinaateista, että se on siinä kaupungissa jonka nimissä se esiintyy.
 *
 * 🔴 Kittilällä EI ole omaa sivua, vaikka `Restaurant.city` tunsi sen 7.9.2026
 * asti. Kaikki neljä "Kittilän" ravintolaa mitattiin Levin keskustaan 0,0–1,7
 * km:n päähän ja Kittilän kirkonkylästä 16–17 km:n päähän. Levi on Kittilän
 * kunnassa, joten Maps ei valehdellut — mutta kaupunkisivu ei ole kunta.
 * Ne kuuluvat Levin sivulle; ks. restaurant-overrides.ts.
 *
 * 🔴 Alaraja on NELJÄ ravintolaa. Muonio (3), Hetta (3), Salla (2) ja Posio (1)
 * ovat tarkoituksella ilman omaa sivua: kolmen kortin sivu 12 kielellä on
 * ohutta sisältöä, joka syö crawl-budjettia eikä vastaa kenenkään hakuun.
 * Ne näkyvät edelleen `/restaurants/`-listalla. Jos kaupunki kasvaa neljään,
 * lisää se tähän — ÄLÄ laske alarajaa.
 */
export interface DiningCity {
  /** URL-pala: /city/{slug}. ASCII-taivutettu kaupungin nimestä. */
  slug: string;
  /** TÄSMÄLLEEN sama merkkijono kuin `Restaurant.city`. */
  city: string;
  /** Näyttönimi otsikossa (EN-perusta; lokalisoidaan pages.json:issa). */
  name: string;
  /**
   * Kortin ja sivun kuva (images.ts:n nimi), talvi ja kesä `seasonal()`-kytkimellä (1.10.–30.4. talvi). Kaikki ovat aitoja valokuvia
   * juuri siltä paikkakunnalta: oma kuva ensin, muuten avoimen lisenssin kuva. Tekijä ja lisenssi ovat sivun lopun rivissä
   * "Kuvien tekijät" (KuvienTekijat.tsx), eivät kuvan päällä.
   */
  kuva: string;
  /** Kuvan `object-position`, kun aihe ei ole keskellä. */
  kohta?: string;
  /** Oman kuvan kuvauspaikka (cities-slug tai OTHER_PHOTO_PLACES) ja kuukausi. Vain LaplandVibesin omille kuville. */
  photoCredit?: { place: string; month: string };
  /** Jakokortin kuva, kun se on eri kuin sivun kuva ja sen tekijä pitää mainita (CC BY). Tekijä tulee sivun lopun riville. */
  jakokuva?: string;
  /** Sitemapin prioriteetti: iso keskus 0.8, pieni kylä 0.6. */
  priority: number;
}

const TALVI = !isSummerSeason();

export const DINING_CITIES: DiningCity[] = [
  { slug: 'rovaniemi',   city: 'Rovaniemi',   name: 'Rovaniemi',   kuva: 'cities/rovaniemi', kohta: '38% 20%', photoCredit: { place: 'rovaniemi', month: '2026-10' }, priority: 0.8 },
  { slug: 'levi',        city: 'Levi',        name: 'Levi',        ...(TALVI ? { kuva: 'own/levi-lit-slopes-october', kohta: '62% 50%', photoCredit: { place: 'levi', month: '2026-10' } } : { kuva: 'cities/levi', photoCredit: { place: 'levi', month: '2026-07' } }), priority: 0.8 },
  { slug: 'yllas',       city: 'Ylläs',       name: 'Ylläs',       kuva: seasonal('commons/yllas-ski-lodge-winter', 'commons/yllas-fell-lake-summer'), kohta: seasonal('62% 60%', 'center 35%'), priority: 0.8 },
  { slug: 'saariselka',  city: 'Saariselkä',  name: 'Saariselkä',  kuva: seasonal('commons/saariselka-huippu-winter', 'commons/saariselka-kaunispaa-summer'), priority: 0.8 },
  { slug: 'inari',       city: 'Inari',       name: 'Inari',       kuva: seasonal('commons/inari-sajos-winter', 'commons/inari-juutua-river-summer'), priority: 0.7 },
  { slug: 'kemi',        city: 'Kemi',        name: 'Kemi',        kuva: seasonal('commons/kemi-lumikki-winter', 'commons/kemi-meripuisto-pavilion-summer'), priority: 0.7 },
  { slug: 'tornio',      city: 'Tornio',      name: 'Tornio',      ...(TALVI ? { kuva: 'commons/tornio-railway-bridge-winter' } : { kuva: 'cities/tornio', kohta: 'center 35%', photoCredit: { place: 'tornio', month: '2026-07' } }), priority: 0.7 },
  { slug: 'haparanda',   city: 'Haparanda',   name: 'Haparanda',   kuva: seasonal('commons/haparanda-stadshotell-winter', 'commons/haparanda-stadshotell-summer'), priority: 0.6 },
  { slug: 'sodankyla',   city: 'Sodankylä',   name: 'Sodankylä',   kuva: seasonal('commons/sodankyla-old-church-winter', 'commons/sodankyla-old-church-summer'), priority: 0.6 },
  // 25.12.2026 (Hero): kortissa oli pizza, muissa paikka. Talvella rinteet maaliskuussa, kesällä oma kuva tunturilta 19.7.2026.
  { slug: 'pyhatunturi', city: 'Pyhätunturi', name: 'Pyhätunturi', ...(TALVI ? { kuva: 'commons/pyhatunturi-slopes-winter', kohta: '50% 60%' } : { kuva: 'own/pyhatunturi-fell-july', kohta: '50% 62%', photoCredit: { place: 'pyhatunturi', month: '2026-07' } }), priority: 0.6 },
  { slug: 'luosto',      city: 'Luosto',      name: 'Luosto',      kuva: seasonal('commons/luosto-village-winter', 'commons/luosto-ukko-luosto-summer'), kohta: seasonal('50% 70%', '50% 60%'), priority: 0.6 },
  // 20.10.2026: Ruka omaksi sivuksi. Haku *ravintolat ruka* 1 300/kk vs *ravintolat kuusamo* 720/kk (OpenSEO 19.10.),
  // ja yhteinen sivu sai Ruka-haut vain sijoille 30–70 kun Kuusamo-haut olivat 11–25 (GSC 16.7.–16.10.).
  // Ruka ja Kuusamon keskusta ovat 22 km:n päässä toisistaan; kortti kuuluu sille sivulle, jonka kylässä se on.
  { slug: 'ruka',        city: 'Ruka',        name: 'Ruka',        kuva: 'cities/ruka', photoCredit: { place: 'ruka', month: '2026-10' }, priority: 0.8 },
  { slug: 'kuusamo',     city: 'Kuusamo',     name: 'Kuusamo',     kuva: seasonal('commons/kuusamo-church-winter', 'commons/kuusamo-keskusta-summer'), jakokuva: seasonal(undefined, 'commons/kuusamo-cloudberry'), priority: 0.7 },
  { slug: 'kemijarvi',   city: 'Kemijärvi',   name: 'Kemijärvi',   kuva: 'cities/kemijarvi', kohta: 'center 58%', photoCredit: { place: 'kemijarvi', month: '2026-10' }, priority: 0.6 },
];

/** Alaraja omalle kaupunkisivulle. Ks. tiedoston yläkommentti. */
export const MIN_RESTAURANTS_FOR_CITY_PAGE = 4;

const BY_SLUG = new Map(DINING_CITIES.map((c) => [c.slug, c]));
const BY_CITY = new Map(DINING_CITIES.map((c) => [c.city, c]));

/** Majoitushaun paikka. Sembo (fi, sv, de) ei tunne Haaparantaa ja vei etusivulleen, joten nappi vie sillan yli Tornioon ja kertoo sen. */
export const majoituspaikka = (city: DiningCity, locale: string): DiningCity =>
  city.slug === 'haparanda' && ['fi', 'sv', 'de'].includes(locale) ? DINING_CITIES.find((c) => c.slug === 'tornio') ?? city : city;

export function cityBySlug(slug: string | undefined): DiningCity | undefined {
  return slug ? BY_SLUG.get(slug) : undefined;
}

/** Kaupunkisivun slug kaupungin nimelle — `/restaurants/`-listan ristiinlinkitykseen. */
export function slugForCity(city: string): string | undefined {
  return BY_CITY.get(city)?.slug;
}

export function restaurantsForCity(city: string) {
  return restaurants.filter((r) => r.city === city);
}

/**
 * Todellinen ravintolamäärä per kaupunkisivu. Laskettu datasta eikä
 * kovakoodattu: luku näkyy kortissa ja otsikossa, joten sen on oltava sama
 * kuin sivulla oikeasti näkyvien korttien määrä.
 */
export function cityCounts(): Record<string, number> {
  const out: Record<string, number> = {};
  for (const c of DINING_CITIES) out[c.slug] = restaurantsForCity(c.city).length;
  return out;
}
