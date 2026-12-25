/**
 * Uutisosio — tietomalli (kopioitu laplandflights.fi:n mallista 24.9.2026; laplandskiresorts.com
 * 28.9.2026 laplandworkin kopiosta + laplandnaturen isot/AVIF-herot, a6547fe).
 *
 * Kaksi tiedostotyyppiä per juttu, ei koskaan tekstiä koodissa:
 *   articles/<slug>/meta.json   kieliriippumaton: päivä, kuva + lisenssikuitti, lähteet, upotukset
 *   articles/<slug>/<lang>.json yksi kieli: otsikko, metakuvaus, ingressi, runko
 * Sivuston oma käyttöliittymäteksti: i18n/<lang>.json.
 *
 * Miksi JSON eikä TS: (1) build-skripti scripts/news-prerender.mjs lukee samat
 * tiedostot Nodella (metat, reitit, sivukartta, portit) ilman kääntäjää, ja (2)
 * esirenderin ryömittävä runko (`harvestRecord` + `mode: 'jsonFile'`) poimii
 * kielitiedoston tekstit sellaisenaan ⇒ robotti ja lukija näkevät saman tekstin.
 * 🔴 Kielitiedostoon vain lukijalle näkyvää tekstiä: kaikki ≥40 merkin merkkijonot
 * päätyvät ryömittävään runkoon. URLit, kuvapolut ja lähteiden alkuperäiskieliset
 * otsikot kuuluvat meta.jsoniin.
 */
import type { Lang } from '../i18n/useLang';

export type NewsLang = Lang;

/** Rungon lohko. Rakenne (t + id) on identtinen kaikissa 12 kielessä — portti tarkistaa. */
export type NewsBlock =
  | { t: 'p'; text: string }
  | { t: 'h2'; text: string }
  | { t: 'ul'; items: string[] }
  | { t: 'note'; text: string }
  /** Kappale + sisäinen linkki sivuston omalle sivulle. Linkki omana kenttänään eikä
   *  tekstin sisällä: ryömittävä runko poimii tekstin sellaisenaan, ja markdown-merkit
   *  ("[..](..)") näkyisivät siellä raakana. `href` ilman kieliprefiksiä. */
  | { t: 'link'; text: string; label: string; href: string }
  /** Sivuston oma komponentti (laplandnaturella aitakuva; skiresortsilla ei vielä upotuksia). Kieliriippumaton data meta.jsonin
   *  `embeds[id]`:ssä, kielikohtaiset tekstit tässä lohkossa.
   *  🔴 `items` on laplandnaturen lisäys flightsin malliin (24.9.2026): kuvan selitteet
   *  ovat lukijalle näkyvää tekstiä, ja `items`-nimisenä ne kulkevat portin läpi
   *  samoilla tarkistuksilla kuin listan kohdat (rakenne, luvut, välimerkit) ilman
   *  riviäkään uutta porttikoodia. */
  | { t: 'embed'; id: string; title?: string; text?: string; items?: string[] };

export interface NewsText {
  /** Sivun H1 ja kortin otsikko. */
  title: string;
  /** Hakutuloksen otsikko, jos se eroaa H1:stä (≤60 merkkiä). */
  seoTitle?: string;
  /** Metakuvaus 70–160 merkkiä. */
  description: string;
  /** Ingressi H1:n alla ja kortissa. Ei toista otsikon lukua (11-artikkelin-viimeistely §4d). */
  dek: string;
  heroAlt: string;
  heroCaption?: string;
  body: NewsBlock[];
}

export interface PhotoCredit {
  author: string;
  license: string;
  /** Kuvaa on rajattu: lisenssi vaatii maininnan. */
  cropped?: boolean;
  licenseUrl: string;
  /** Kuvan sivu lähteessä (Commons-tiedostosivu tms.). */
  sourceUrl: string;
  /** Kuitti: tiedoston tunniste lähteessä. */
  assetId: string;
  /** Lähde näytettävänä (esim. "Wikimedia Commons"). */
  sourceName: string;
  taken?: string;
  retrieved: string;
}

export interface NewsSource {
  publisher: string;
  /** Lähteen oma otsikko alkuperäiskielellä. */
  title: string;
  /** Otsikon kieli (BCP 47, esim. "fi", "en"), luettuna lähdesivun omasta <html lang> -merkinnästä.
   *  Sivu merkitsee otsikon <cite lang>:lla, koska otsikkoa ei käännetä lukijan kielelle. */
  lang: string;
  url: string;
  /** Julkaisupäivä ISO. */
  date?: string;
  /** Kun sivulla ei ole julkaisupäivää (reittisivu): milloin luettiin, ISO. */
  read?: string;
  /** Sama lähde lukijan kielellä, jos julkaisija tarjoaa sen (Finavian fi/en). */
  localized?: Partial<Record<NewsLang, { title: string; url: string }>>;
}

export interface NewsHero {
  /** Suurin versio (1600 px), polku public/-juuresta. */
  src: string;
  /** Pieni versio kortteihin (800 px). */
  srcSmall: string;
  /**
   * laplandnature 26.9.2026 (Vesa: "pikselöityy"): 2 000 px:n näytöllä 1600 px:n kuva venyi.
   * Isoin versio (2400 px) juttusivun herolle; kortit eivät tarvitse sitä.
   */
  srcLarge?: string;
  /** Isoimman version leveys, kun alkuperäinen on alle 2400 px (oletus 2400). */
  srcLargeWidth?: number;
  /** Sama kolmen koon sarja AVIF-muodossa (800 / 1600 / 2400), sama järjestys kuin webp. */
  avif?: { small: string; src: string; large: string };
  width: number;
  height: number;
  /** object-position 16:9-kehyksessä, kun kuva on eri kuvasuhteessa (vain näyttö, tiedostoa ei rajata). */
  position?: string;
  credit: PhotoCredit;
}

export interface NewsMeta {
  slug: string;
  /** Julkaisupäivä ISO. */
  date: string;
  updated?: string;
  hero: NewsHero;
  sources: NewsSource[];
  /** Upotusten asetukset id:n mukaan; sivustokohtainen tulkinta src/news/embeds.tsx. */
  embeds?: Record<string, Record<string, unknown>>;
  /** Kontekstuaalinen mainosruudukko jutun alla (sivustokohtainen). */
  ads?: Record<string, unknown>;
  /**
   * Jakokortti (scripts/news-prerender.mjs → routes.json → scripts/og/gen_page_cards.mjs).
   * `hero` = kortin oma kuva, kun jutun hero on CC BY-SA (§34.2, laplandskiresorts 2.10.2026);
   * ilman sitä kortti tehdään jutun herosta. `credit` on kortin kuvan kuitti (ei näy sivulla).
   */
  ogCard?: { line: string; focus?: string; hero?: string; credit?: Omit<PhotoCredit, 'licenseUrl'> & { licenseUrl?: string } };
}

export interface NewsUi {
  section: string;
  nav: string;
  index: {
    seoTitle: string;
    description: string;
    h1: string;
    lead: string;
    aboutTitle: string;
    aboutText: string;
    allRoutes: string;
  };
  ui: {
    home: string;
    readMore: string;
    published: string;
    updated: string;
    byline: string;
    sources: string;
    allSources: string;
    fewerSources: string;
    source: string;
    read: string;
    photo: string;
    latest: string;
    allNews: string;
    moreNews: string;
    /** Tekijärivin tiedot (TekijaRivi.tsx), samat sanat kuin hubin artikkeleissa, ja BY- ja BY-SA-kuvan merkintä "rajattu". */
    readTime: string;
    minShort: string;
    writtenIn: string;
    cropped: string;
  };
}
