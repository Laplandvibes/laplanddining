/**
 * Etusivun aloituksen "Minne syömään?" paikkakunnat (8.12.2026): kaupunkisivujen (DINING_CITIES) järjestyksessä ne kahdeksan,
 * joiden ravintoloista viikoittainen aukiolotilannekuva tuntee valtaosan. Nimet, sijamuodot ja kuvausrivi tulevat sivuston omista
 * 12 kielen teksteistä (pages.json cities.<slug>), ravintolat kaupunkisivun listasta (restaurantsForCity), majoitushaku
 * kaupungin nimestä kuten kaupunkisivun majoitusnapissa.
 *
 * 🔴 Kattavuus mitattu 8.12.2026 (appin tilannekuva 7.12., aukiolot tiedossa / ravintoloita kaupunkisivulla): Rovaniemi 7/8,
 * Levi 4/8, Ylläs 6/7, Saariselkä 5/8, Kemi 4/5, Tornio 3/5, Sodankylä 5/5, Pyhä 4/6. Pois jätetyt: Ruka 3/12, Luosto 1/4,
 * Inari 2/4, Kuusamo 2/5, Kemijärvi 2/5 ja Haaparanta 0/5 (myös Ruotsin aika). Niissä "N auki" kertoisi enemmän puuttuvasta tiedosta kuin
 * paikkakunnasta. Kun diningin ravintolat lisätään appin viikkoajoon, nekin voi palauttaa listaan.
 */
export type RavintolaKyla = 'rovaniemi' | 'levi' | 'yllas' | 'saariselka' | 'kemi' | 'tornio' | 'sodankyla' | 'pyhatunturi';

export interface Kyla {
  slug: RavintolaKyla;
  /** Täsmälleen sama merkkijono kuin Restaurant.city ja DiningCity.city. */
  city: string;
  /**
   * Kortin kuva: tämän ravintolan oma kuva (restaurant-images.json, kind partner). Valittu katsomalla 8.12.2026 paikkakunnan
   * kaikkien hyväksyttyjen kuvien kontaktiarkista: annos tai sisätila, joka käy talvella ja kesällä, ei kesäistä julkisivua
   * eikä tekoälykuvitusta. Jos kuva poistuu, kortti ottaa paikkakunnan ensimmäisen ravintolan, jolla on oma tai avoimen
   * lisenssin kuva.
   */
  kuvaRavintola: string;
}

export const KYLAT: readonly Kyla[] = [
  { slug: 'rovaniemi', city: 'Rovaniemi', kuvaRavintola: 'Nili Restaurant' },
  { slug: 'levi', city: 'Levi', kuvaRavintola: 'Ravintola Ämmilä' },
  { slug: 'yllas', city: 'Ylläs', kuvaRavintola: 'Velhon Kota' },
  { slug: 'saariselka', city: 'Saariselkä', kuvaRavintola: 'Gáldu Restaurant' },
  { slug: 'kemi', city: 'Kemi', kuvaRavintola: 'Ravintola Mori Kemi' },
  { slug: 'tornio', city: 'Tornio', kuvaRavintola: 'Ravintola Golden Flower Tornio' },
  { slug: 'sodankyla', city: 'Sodankylä', kuvaRavintola: 'Piitsi Pubi' },
  { slug: 'pyhatunturi', city: 'Pyhätunturi', kuvaRavintola: 'Ravintola Popolo' },
];
