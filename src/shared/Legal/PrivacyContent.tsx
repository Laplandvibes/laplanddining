import { Link } from 'react-router-dom';
import { localePath, hubUnsubscribeUrl } from './localePath';

/**
 * Shared LaplandVibes ecosystem Privacy Policy body.
 *
 * Renders ONLY the legal content (h1, sections, in-page nav links). Each site
 * wraps this with its own Nav, Footer, SEO/title meta tags.
 *
 * `siteName` defaults to LaplandVibes umbrella; spoke sites pass their own
 * (e.g. `siteName="LaplandStays"`) so the prose accurately names the publisher.
 *
 * `lang` chooses the rendered language. The same prose is embedded for
 * en / fi / de so the shared module remains self-contained, sites only need
 * to pass `lang={useLang()}` (or `useLocale().locale`) and the page renders in
 * the visitor's current locale instead of always-English.
 *
 * Updated 2026-05 to add FI + DE bodies. Prior history: 2026-04-25 GDPR Art. 6
 * / 13 / 22 / 77 expansion + EU-US DPF / SCC + Tietosuojavaltuutettu route.
 */

type Lang = 'en' | 'fi' | 'de' | 'ja' | 'es' | 'pt-BR' | 'zh-CN' | 'ko' | 'fr' | 'it' | 'nl' | 'sv';

interface PrivacyContentProps {
  siteName?: string;
  lang?: Lang;
  /** Site-specific "last updated" line (the site's own addenda move faster than the network body). */
  lastUpdated?: string;
  /**
   * Describe Microsoft Clarity (session recordings + heatmaps) in sections 2, 3, 4a, 6, 7 and 8a.
   * Only for sites that really load Clarity after cookie consent (the hub). Default false, so the
   * other sites' policies do not claim a recording tool they do not run. Same prop as CookieContent.
   */
  sessionRecording?: boolean;
  /**
   * `shop` = laplandstore.fi ja laplandgifts.com: lahjaoppaita, joiden kumppanit ovat suomalaisia kauppoja Adtractionin ja
   * Daisyconin kautta, ei matkavarauksia. Valitsee kohtien 3, 7, 8 ja 8a kumppanirivit (SHOP_PRIVACY / TRAVEL_PRIVACY
   * haravointimerkin alla tiedoston lopussa). Sama prop kuin TermsContentissa. Oletus (travel) on matkailusivustojen ennallaan oleva teksti.
   */
  variant?: 'travel' | 'shop';
  /**
   * Travelpayouts-lentohaku kohtiin 3 ja 7 (vain laplandflights.fi, jonka haku latautuu vasta suostumuksesta).
   * Sama prop kuin CookieContentissa. Oletus false. Teksti haravointimerkin alla (FLIGHT_SEARCH_PRIVACY).
   */
  flightSearch?: boolean;
  /**
   * Upotetut YouTube-videot (klikkisuostumus, youtube-nocookie.com) kohtiin 2a, 3, 4a/4b, 7 ja 8a. Vain sivustolle, jolla
   * upotuksia oikeasti on (lapland.blog /finnish-bands/, 25.10.2026). Sama prop kuin CookieContentissa. Oletus false.
   * Teksti haravointimerkin alla (YOUTUBE_PRIVACY).
   */
  youtubeEmbeds?: boolean;
  /**
   * Meta-pikseli (Facebook- ja Instagram-mainosten mittaus) kohtiin 2, 2a, 3, oma osio 4a/4b/4c, 6, 7, 8a ja 10. Vain
   * laplandvibes.com ja app.laplandvibes.com, joilla pikseli latautuu vasta evästebannerin hyväksynnästä (7.11.2026).
   * Sama prop kuin CookieContentissa. Oletus false. Teksti haravointimerkin alla (META_PIXEL_PRIVACY).
   */
  metaPixel?: boolean;
}

const COPY: Record<Lang, {
  h1: string;
  lastUpdated: string;
  s1Title: string;
  s1Body: (siteName: string) => React.ReactNode;
  s2Title: string;
  s2Body: string;
  /** Yhteydenottolomakkeet + Cloudflare Turnstile (1.12.2026). Linkki = Cloudflaren Turnstile Privacy Addendum, jonka viittausta
   *  näkymätön tarkistus edellyttää tietosuojaselosteessa. */
  s2Contact: (turnstileLink: React.ReactNode) => React.ReactNode;
  s2aContact: { strong: string; body: string };
  s7Turnstile: string;
  s2aTitle: string;
  s2aIntro: string;
  s2aItems: { strong: string; body: string }[];
  s3Title: string;
  s3Intro: string;
  s3Items: { strong: string; body: string }[];
  s3Tail: (cookieLink: React.ReactNode) => React.ReactNode;
  s4Title: string;
  s4Body: string;
  /** Umami Cloud: evästeetön kävijätilasto, joka sivustolla (lisätty 6.10.2026; klikkaukset ja työkalut samana päivänä, Vesan hyväksymä). */
  s4Umami: string;
  s4Partner: string;
  s5Title: string;
  s5Body: (unsubscribeLink: React.ReactNode) => React.ReactNode;
  s6Title: string;
  s6Body: string;
  s7Title: string;
  s7Intro: string;
  s7Items: string[];
  s8Title: string;
  s8Body1: (siteName: string) => string;
  s8aTitle: string;
  s8aIntro: string;
  s8aItems: { strong: string; body: string }[];
  s8aTail: string;
  s9Title: string;
  s9Intro: string;
  s9Items: { strong: string; body: string }[];
  s9Tail: (email: React.ReactNode) => React.ReactNode;
  s10Title: string;
  s10Body: string;
  s11Title: string;
  s11Body: string;
  s12Title: string;
  s12Body: string;
  backToHome: string;
  cookiePolicy: string;
}> = {
  en: {
    h1: 'Privacy Policy',
    lastUpdated: 'Last updated: December 2026',
    s1Title: '1. Controller',
    s1Body: () => <>LaPeso Oy (business ID 3309136-7), Finland. Email: <a href="mailto:info@laplandvibes.com" className="text-vibe-pink">info@laplandvibes.com</a></>,
    s2Title: '2. Data We Collect',
    s2Body: 'We collect pseudonymous analytics data via Google Analytics 4 and cookieless visitor statistics via Umami. If you subscribe to our newsletter, we store your email address securely. We do not collect any other personally identifiable information unless you contact us directly.',
    s2Contact: (link) => <>When you send a message through a contact form on our sites, we receive your name, email address and message by email. To keep automated spam out, the forms use Cloudflare Turnstile. It loads only when you start filling in a form and checks in the background that the message comes from a person. For this check, Cloudflare processes your IP address, the address of the site and technical information about your browser and device. Cloudflare also uses this information to improve its bot detection, as described in its {link}.</>,
    s2aContact: { strong: 'Legitimate interest (Art. 6(1)(f))', body: 'for using Cloudflare Turnstile to check that messages sent through our contact forms come from a person. Our interest is keeping automated spam out so that real messages reach us; the check runs only when you use a form.' },
    s7Turnstile: 'Cloudflare Turnstile: spam protection for our contact forms, only when you start filling in a form',
    s2aTitle: '2a. Legal Basis for Processing (GDPR Art. 6)',
    s2aIntro: 'We rely on the following legal bases for each processing activity:',
    s2aItems: [
      { strong: 'Consent (Art. 6(1)(a))', body: 'for analytics cookies (Google Analytics 4), GetYourGuide\'s partner script and any other non-essential cookies. You give consent via the cookie banner and can withdraw it at any time.' },
      { strong: 'Consent (Art. 6(1)(a))', body: 'for newsletter subscription. You give consent by submitting the signup form; you can withdraw at any time via the unsubscribe link.' },
      { strong: 'Legitimate interest (Art. 6(1)(f))', body: 'for storing your consent choice in your browser\'s localStorage and for fraud-prevention / security logs. Our interest is operating a functioning website; this is balanced against your reasonable expectations.' },
      { strong: 'Legitimate interest (Art. 6(1)(f))', body: 'for affiliate-link click attribution. Our interest is being paid the commission we have earned editorially; the data collected is minimal (referral source) and you can decline by not clicking affiliate links.' },
      { strong: 'Legitimate interest (Art. 6(1)(f))', body: 'for cookieless visitor statistics with Umami (section 4). Our interest is knowing which pages and forms work; Umami stores nothing on your device and does not keep your IP address.' },
    ],
    s3Title: '3. Cookies',
    s3Intro: 'Our website uses cookies to improve your browsing experience and to collect pseudonymous analytics data. These include:',
    s3Items: [
      { strong: 'Essential storage', body: "required for the website to function properly (your consent choice, kept in your browser's localStorage, not in a cookie). The site itself places no cookies before you accept them." },
      { strong: 'Analytics cookies', body: 'used by Google Analytics 4 to understand how visitors interact with our site. Collected pseudonymously.' },
      { strong: 'GetYourGuide cookies', body: "placed by GetYourGuide's partner script, which loads only after you accept cookies. They count activity widget views and clicks and attribute bookings to the site." },
    ],
    s3Tail: (cookieLink) => <>Analytics and GetYourGuide cookies are only placed after you give consent via the cookie banner. Umami visitor statistics (section 4) use no cookies. See our {cookieLink} for full details.</>,
    s4Title: '4. Google Analytics and Umami',
    s4Body: 'We use Google Analytics 4 with Consent Mode v2. If you decline cookies, no analytics data is collected. If you accept, usage data (pages viewed, time on site, device type, and location at country and city level) is sent to Google. The data is pseudonymous: we do not send your name, email address or other directly identifying information, but the random cookie ID and your IP address are personal data under the GDPR.',
    s4Umami: 'We also use Umami Cloud to count page views, clicks on some of our links and buttons (for example to our sister sites or our app) and the steps of our forms and tools, for example when a newsletter form is shown, started or submitted. Umami uses no cookies and stores nothing on your device, so it runs whether or not you accept cookies. It records the page address and title, the site you came from, your browser, operating system, device type, screen size, language and approximate location (country, region and city). Your IP address is used only to work out that location and a pseudonymous visit identifier, and it is never stored. The identifier is a hash that changes at the start of every month. These events record only what was clicked or chosen and which step it was (for example the sister site you opened) and, if a form stops you, the name of the field (for example "email"), never what you typed.',
    s4Partner: 'We also count, without cookies, how often the partner advertisements and the booking and partner links on our pages are shown (at least half of the link on screen for at least one second) and clicked, how long they stayed on screen and how many seconds passed between their appearance and the click. We report these totals to our partners. Each event records only the partner, the placement, the page and site, these timings, your browser, the device type and your approximate country and network operator. Your IP address is not stored and nothing is stored on your device, so the count runs whether or not you accept cookies. The legal basis is our legitimate interest (Art. 6(1)(f)) in showing our partners what their placements achieved.',
    s5Title: '5. Newsletter',
    s5Body: (unsub) => <>If you subscribe to our newsletter, your email address is stored securely via Resend and Supabase. Links in our newsletters are routed through Resend's servers so that we can see which ones are clicked, and each click is associated with your email address. We use this information only to improve the newsletter, and we do not track whether our emails are opened. You can unsubscribe at any time using the link in every email or via our {unsub}.</>,
    s6Title: '6. Data Retention',
    s6Body: 'Analytics data is retained for 14 months in Google Analytics and for up to 2 years in Umami. Newsletter emails are retained until you unsubscribe.',
    s7Title: '7. Third Parties',
    s7Intro: 'We do not sell your personal data. The following third-party services process data as part of our operations:',
    s7Items: [
      'Google Analytics: pseudonymous usage analytics',
      'Umami: cookieless visitor statistics and form step counts',
      'GetYourGuide: activity widgets and booking attribution, only after you accept cookies',
      'Resend: newsletter email delivery',
      'Supabase: backend database services',
      'Cloudflare: hosting and CDN',
    ],
    s8Title: '8. Advertising',
    s8Body1: (siteName) => `This site shows advertisements and paid partner placements from third parties. They are clearly marked, for example with an "Ad" or "Partner" label. Clicking them may take you to external websites with their own privacy policies. ${siteName} is not responsible for the data practices of external advertisers.`,
    s8aTitle: '8a. International Data Transfers',
    s8aIntro: 'Several of the third-party services we use are based in or transfer data to countries outside the European Economic Area (EEA), most commonly the United States:',
    s8aItems: [
      { strong: 'Google Analytics', body: '(Google LLC, USA): covered by the EU–US Data Privacy Framework (DPF).' },
      { strong: 'Umami', body: '(Umami Software, Inc., USA; servers in the US and the EU): covered by Standard Contractual Clauses.' },
      { strong: 'Cloudflare', body: '(Cloudflare Inc., USA): covered by the EU–US Data Privacy Framework and Standard Contractual Clauses (SCCs).' },
      { strong: 'Resend', body: '(Resend Inc., USA): covered by Standard Contractual Clauses.' },
      { strong: 'Supabase', body: '(Supabase Inc., USA, with EU region hosting available): covered by Standard Contractual Clauses.' },
      { strong: 'GetYourGuide', body: '(GetYourGuide GmbH, Germany): within the EEA.' },
    ],
    s8aTail: 'In each case the transfer is protected by an adequacy decision, the EU–US Data Privacy Framework, or Standard Contractual Clauses approved by the European Commission. You can request a copy of the relevant safeguards by contacting us.',
    s9Title: '9. Your Rights Under GDPR',
    s9Intro: 'As we operate from Finland and serve visitors from the European Union, the GDPR applies in full. You have the following rights:',
    s9Items: [
      { strong: 'Right of access (Art. 15)', body: 'request a copy of the personal data we hold about you.' },
      { strong: 'Right to rectification (Art. 16)', body: 'ask us to correct inaccurate or incomplete data.' },
      { strong: 'Right to erasure / "right to be forgotten" (Art. 17)', body: 'ask us to delete your data when there is no overriding reason to keep it.' },
      { strong: 'Right to restriction of processing (Art. 18)', body: 'ask us to pause processing while a question is being resolved.' },
      { strong: 'Right to data portability (Art. 20)', body: 'receive your data in a structured, machine-readable format.' },
      { strong: 'Right to object (Art. 21)', body: 'object to processing based on legitimate interest, including for direct marketing.' },
      { strong: 'Right to withdraw consent', body: 'at any time, with effect from the moment of withdrawal.' },
      { strong: 'Right to lodge a complaint (Art. 77)', body: 'with the Finnish Data Protection Ombudsman (Tietosuojavaltuutettu) at tietosuoja.fi, or with the supervisory authority of your habitual residence within the EU.' },
    ],
    s9Tail: (email) => <>To exercise any of these rights, contact us at {email}. We will respond within one month.</>,
    s10Title: '10. Automated Decision-Making',
    s10Body: 'We do not perform automated decision-making, profiling, or any process that produces legal or similarly significant effects about you within the meaning of GDPR Article 22.',
    s11Title: '11. Children',
    s11Body: 'This site and our newsletter are intended for adults. We do not knowingly collect data from children under 13 (the digital-services age threshold under Finnish law and the GDPR). If you believe a child has provided us with personal data, contact us and we will delete it.',
    s12Title: '12. Changes to This Policy',
    s12Body: 'We may update this Privacy Policy from time to time. The "Last updated" date at the top reflects the most recent revision. Material changes will be flagged on the homepage for at least 14 days.',
    backToHome: '← Back to home',
    cookiePolicy: 'Cookie Policy →',
  },
  fi: {
    h1: 'Tietosuojaseloste',
    lastUpdated: 'Viimeksi päivitetty: joulukuu 2026',
    s1Title: '1. Rekisterinpitäjä',
    s1Body: () => <>LaPeso Oy (Y-tunnus 3309136-7), Suomi. Sähköposti: <a href="mailto:info@laplandvibes.com" className="text-vibe-pink">info@laplandvibes.com</a></>,
    s2Title: '2. Mitä tietoja keräämme',
    s2Body: 'Keräämme pseudonyymejä kävijäanalytiikkatietoja Google Analytics 4:n kautta ja evästeettömiä kävijätilastoja Umamin kautta. Jos tilaat uutiskirjeemme, tallennamme sähköpostiosoitteesi turvallisesti. Emme kerää muuta tunnistettavaa henkilötietoa, ellet ota meihin yhteyttä suoraan.',
    s2Contact: (link) => <>Kun lähetät viestin sivustojemme yhteydenottolomakkeella, saamme nimesi, sähköpostiosoitteesi ja viestisi sähköpostiimme. Automaattisen roskapostin torjumiseksi lomakkeissa on käytössä Cloudflare Turnstile. Se latautuu vasta, kun alat täyttää lomaketta, ja tarkistaa taustalla, että viestin lähettää ihminen. Tarkistusta varten Cloudflare käsittelee IP-osoitettasi ja sivuston osoitetta sekä selaintasi ja laitettasi koskevia teknisiä tietoja. Cloudflare käyttää tietoja myös automaattisten ohjelmien tunnistuksen kehittämiseen, kuten Cloudflaren {link} -asiakirjassa kerrotaan.</>,
    s2aContact: { strong: 'Oikeutettu etu (6 art. 1 kohta f)', body: 'sen tarkistamiseen Cloudflare Turnstilella, että yhteydenottolomakkeidemme viestit lähettää ihminen. Oikeutettu etumme on pitää automaattinen roskaposti poissa, jotta aidot viestit tavoittavat meidät. Tarkistus tehdään vain, kun käytät lomaketta.' },
    s7Turnstile: 'Cloudflare Turnstile: yhteydenottolomakkeiden roskapostisuoja, vasta kun alat täyttää lomaketta',
    s2aTitle: '2a. Käsittelyn oikeusperuste (GDPR 6 artikla)',
    s2aIntro: 'Käsittelemme henkilötietoja seuraavilla oikeusperusteilla:',
    s2aItems: [
      { strong: 'Suostumus (6 art. 1 kohta a)', body: 'analytiikkaevästeitä (Google Analytics 4), GetYourGuiden kumppaniskriptiä ja muita ei-välttämättömiä evästeitä varten. Annat suostumuksen evästebannerista ja voit perua sen milloin tahansa.' },
      { strong: 'Suostumus (6 art. 1 kohta a)', body: 'uutiskirjeen tilaamista varten. Annat suostumuksen lähettämällä tilauslomakkeen ja voit perua sen milloin tahansa peruutuslinkin kautta.' },
      { strong: 'Oikeutettu etu (6 art. 1 kohta f)', body: 'suostumusvalintasi tallentamisen selaimesi localStorage-tallenteeseen sekä petostentorjunnan / lokien osalta. Oikeutettu etumme on toimivan verkkosivuston ylläpito, ja se on tasapainotettu suhteessa kohtuullisiin odotuksiisi.' },
      { strong: 'Oikeutettu etu (6 art. 1 kohta f)', body: 'kumppanilinkkien klikkausten kohdentamiseen. Oikeutettu etumme on saada toimituksellisesti ansaitsemamme komissio; kerättävät tiedot ovat vähäisiä (viittaava sivusto) ja voit halutessasi olla klikkaamatta kumppanilinkkejä.' },
      { strong: 'Oikeutettu etu (6 art. 1 kohta f)', body: 'evästeettömiä kävijätilastoja varten (Umami, kohta 4). Oikeutettu etumme on tietää, mitkä sivut ja lomakkeet toimivat; Umami ei tallenna laitteellesi mitään eikä säilytä IP-osoitettasi.' },
    ],
    s3Title: '3. Evästeet',
    s3Intro: 'Sivustomme käyttää evästeitä parantaakseen selailukokemustasi ja kerätäkseen pseudonyymejä analytiikkatietoja. Käytämme seuraavia evästeitä:',
    s3Items: [
      { strong: 'Välttämätön tallennus', body: 'tarvitaan sivuston toiminnan kannalta (suostumusvalintasi, joka tallennetaan selaimesi localStorage-tallenteeseen eikä evästeeseen). Sivusto ei itse aseta evästeitä ennen kuin hyväksyt ne.' },
      { strong: 'Analytiikkaevästeet', body: 'Google Analytics 4 käyttää näitä ymmärtääkseen, miten kävijät käyttävät sivustoa. Kerätään pseudonyymisti.' },
      { strong: 'GetYourGuide-evästeet', body: 'GetYourGuiden kumppaniskripti asettaa ne vasta, kun olet hyväksynyt evästeet. Niiden avulla lasketaan aktiviteettiwidgettien näytöt ja klikkaukset ja kohdistetaan varaukset sivustolle.' },
    ],
    s3Tail: (cookieLink) => <>Analytiikka- ja GetYourGuide-evästeet asetetaan vasta sen jälkeen, kun olet antanut suostumuksesi evästebannerista. Umamin kävijätilastot (kohta 4) eivät käytä evästeitä. Katso täydelliset tiedot {cookieLink}.</>,
    s4Title: '4. Google Analytics ja Umami',
    s4Body: 'Käytämme Google Analytics 4:ää Consent Mode v2 ‑tilassa. Jos hylkäät evästeet, analytiikkatietoa ei kerätä. Jos hyväksyt, käyttötietoja (katsotut sivut, kävijän viipymä, laitetyyppi sekä sijainti maan ja kaupungin tarkkuudella) lähetetään Googlelle. Tiedot ovat pseudonyymejä: emme lähetä nimeä, sähköpostiosoitetta tai muuta suoraan tunnistavaa tietoa, mutta evästeen satunnainen tunniste ja IP-osoite ovat tietosuoja-asetuksen tarkoittamaa henkilötietoa.',
    s4Umami: 'Käytämme lisäksi Umami Cloud -palvelua sivujen katselukertojen, joidenkin linkkiemme ja painikkeidemme klikkausten (esimerkiksi sisarsivustoillemme tai sovellukseemme) sekä lomakkeidemme ja työkalujemme vaiheiden laskemiseen, esimerkiksi kun uutiskirjelomake näytetään, sen täyttäminen aloitetaan tai se lähetetään. Umami ei käytä evästeitä eikä tallenna laitteellesi mitään, joten se toimii riippumatta siitä, hyväksytkö evästeet. Se tallentaa sivun osoitteen ja otsikon, sivuston, jolta tulit, selaimen, käyttöjärjestelmän, laitetyypin, näytön koon, kielen ja likimääräisen sijainnin (maa, alue ja kaupunki). IP-osoitettasi käytetään vain tämän sijainnin ja pseudonyymin käyntitunnisteen laskemiseen, eikä sitä tallenneta koskaan. Tunniste on tiiviste, joka vaihtuu jokaisen kuukauden alussa. Näihin tapahtumiin tallentuu vain se, mitä klikattiin tai valittiin ja mikä vaihe oli kyseessä (esimerkiksi sisarsivusto, jolle siirryit), ja jos lomake pysäyttää sinut, kentän nimi (esimerkiksi "email"), ei koskaan kirjoittamaasi tekstiä.',
    s4Partner: 'Laskemme lisäksi ilman evästeitä, kuinka usein sivujemme kumppanimainokset sekä varaus- ja kumppanilinkit näkyvät (vähintään puolet linkistä ruudulla vähintään sekunnin ajan) ja kuinka usein niitä klikataan, kuinka kauan ne olivat näkyvissä ja kuinka monta sekuntia niiden ilmestymisestä kului klikkaukseen. Raportoimme nämä yhteismäärät kumppaneillemme. Kuhunkin tapahtumaan tallentuu vain kumppani, sijoituspaikka, sivu ja sivusto, nämä ajat, selaimesi, laitetyyppi sekä likimääräinen maasi ja verkko-operaattorisi. IP-osoitettasi ei tallenneta eikä laitteellesi tallenneta mitään, joten laskenta toimii riippumatta siitä, hyväksytkö evästeet. Oikeusperusteena on oikeutettu etumme kertoa kumppaneillemme, mitä niiden mainospaikat saivat aikaan (6 art. 1 kohta f).',
    s5Title: '5. Uutiskirje',
    s5Body: (unsub) => <>Kun tilaat uutiskirjeemme, sähköpostiosoitteesi tallennetaan turvallisesti Resendin ja Supabasen kautta. Jotta näemme, mitä uutiskirjeidemme linkkejä klikataan, linkit kulkevat Resendin palvelimen kautta ja jokainen klikkaus yhdistetään sähköpostiosoitteeseesi. Käytämme tietoa vain uutiskirjeen kehittämiseen emmekä seuraa, avataanko viestejämme. Voit perua tilauksesi milloin tahansa jokaisesta viestistä löytyvällä linkillä tai {unsub}.</>,
    s6Title: '6. Tietojen säilytys',
    s6Body: 'Analytiikkatietoja säilytetään Google Analyticsissä 14 kuukautta ja Umamissa enintään 2 vuotta. Uutiskirjeen sähköpostiosoitteet säilytetään, kunnes perut tilauksen.',
    s7Title: '7. Kolmannet osapuolet',
    s7Intro: 'Emme myy henkilötietojasi. Seuraavat palveluntarjoajat käsittelevät tietoja toimintamme yhteydessä:',
    s7Items: [
      'Google Analytics: pseudonyymi käyttöanalytiikka',
      'Umami: evästeettömät kävijätilastot ja lomakkeiden vaiheiden laskenta',
      'GetYourGuide: aktiviteettiwidgetit ja varausten kohdistus, vasta kun hyväksyt evästeet',
      'Resend: uutiskirjeiden lähetys',
      'Supabase: taustatietokantapalvelut',
      'Cloudflare: sivuston ylläpito ja CDN',
    ],
    s8Title: '8. Mainonta',
    s8Body1: (siteName) => `Sivustolla näytetään kolmansien osapuolten mainoksia ja maksettuja kumppanipaikkoja. Ne on merkitty selkeästi, esimerkiksi tunnisteella "Mainos" tai "Kumppani". Niiden klikkaaminen voi ohjata sinut ulkoiselle sivustolle, jolla on oma tietosuojakäytäntönsä. ${siteName} ei vastaa ulkoisten mainostajien tietosuojakäytännöistä.`,
    s8aTitle: '8a. Kansainväliset tiedonsiirrot',
    s8aIntro: 'Useat käyttämämme palveluntarjoajat sijaitsevat ETA-alueen ulkopuolella tai siirtävät tietoja sen ulkopuolelle, useimmiten Yhdysvaltoihin:',
    s8aItems: [
      { strong: 'Google Analytics', body: '(Google LLC, Yhdysvallat): kuuluu EU–US Data Privacy Framework (DPF) -järjestelyyn.' },
      { strong: 'Umami', body: '(Umami Software, Inc., Yhdysvallat; palvelimet Yhdysvalloissa ja EU:ssa): hyödyntää vakiosopimuslausekkeita (SCC).' },
      { strong: 'Cloudflare', body: '(Cloudflare Inc., Yhdysvallat): kuuluu EU–US Data Privacy Framework -järjestelyyn ja hyödyntää vakiosopimuslausekkeita (SCC).' },
      { strong: 'Resend', body: '(Resend Inc., Yhdysvallat): hyödyntää vakiosopimuslausekkeita (SCC).' },
      { strong: 'Supabase', body: '(Supabase Inc., Yhdysvallat, EU-alueen palvelinvaihtoehto saatavilla): hyödyntää vakiosopimuslausekkeita (SCC).' },
      { strong: 'GetYourGuide', body: '(GetYourGuide GmbH, Saksa): ETA-alueen sisäpuolella.' },
    ],
    s8aTail: 'Jokaisessa tapauksessa siirto on suojattu joko komission riittävyyspäätöksellä, EU–US Data Privacy Framework -järjestelyllä tai Euroopan komission hyväksymillä vakiosopimuslausekkeilla. Voit pyytää meiltä kopion sovellettavista suojatoimista.',
    s9Title: '9. Oikeutesi GDPR:n nojalla',
    s9Intro: 'Koska toimimme Suomesta ja palvelemme EU-kävijöitä, GDPR pätee täysimääräisesti. Sinulla on seuraavat oikeudet:',
    s9Items: [
      { strong: 'Oikeus saada pääsy tietoihin (15 art.)', body: 'pyytää kopio meillä olevista henkilötiedoistasi.' },
      { strong: 'Oikeus tietojen oikaisuun (16 art.)', body: 'pyytää virheellisten tai puutteellisten tietojen korjaamista.' },
      { strong: 'Oikeus tulla unohdetuksi (17 art.)', body: 'pyytää tietojesi poistamista, kun säilyttämiselle ei ole pakottavaa syytä.' },
      { strong: 'Oikeus käsittelyn rajoittamiseen (18 art.)', body: 'pyytää käsittelyn keskeyttämistä, kunnes kysymys on ratkaistu.' },
      { strong: 'Oikeus tietojen siirtämiseen (20 art.)', body: 'saada tietosi koneellisesti luettavassa muodossa.' },
      { strong: 'Oikeus vastustaa käsittelyä (21 art.)', body: 'vastustaa käsittelyä, joka perustuu oikeutettuun etuun, mukaan lukien suoramarkkinointi.' },
      { strong: 'Oikeus peruuttaa suostumus', body: 'milloin tahansa, peruutushetkestä alkaen.' },
      { strong: 'Oikeus tehdä valitus valvontaviranomaiselle (77 art.)', body: 'Tietosuojavaltuutetun toimistoon osoitteessa tietosuoja.fi tai vakinaisen asuinmaasi valvontaviranomaiselle EU:ssa.' },
    ],
    s9Tail: (email) => <>Oikeuksien käyttämistä varten ota yhteyttä osoitteeseen {email}. Vastaamme kuukauden kuluessa.</>,
    s10Title: '10. Automatisoitu päätöksenteko',
    s10Body: 'Emme tee automatisoitua päätöksentekoa, profilointia tai muuta GDPR:n 22 artiklan tarkoittamaa käsittelyä, jolla olisi oikeudellisia tai muuten merkittäviä vaikutuksia sinuun.',
    s11Title: '11. Lapset',
    s11Body: 'Sivustomme ja uutiskirjeemme on suunnattu aikuisille. Emme tietoisesti kerää tietoa alle 13-vuotiailta lapsilta (Suomen lain ja GDPR:n mukainen digipalveluiden ikäraja). Jos epäilet, että lapsi on antanut meille henkilötietoja, ota yhteyttä ja poistamme ne.',
    s12Title: '12. Selosteen muutokset',
    s12Body: 'Voimme päivittää tätä tietosuojaselostetta aika ajoin. Yläosan "Viimeksi päivitetty" -päivämäärä kertoo viimeisimmän muutoksen. Olennaisista muutoksista ilmoitetaan etusivulla vähintään 14 päivän ajan.',
    backToHome: '← Takaisin etusivulle',
    cookiePolicy: 'Evästekäytäntö →',
  },
  de: {
    h1: 'Datenschutzerklärung',
    lastUpdated: 'Zuletzt aktualisiert: Dezember 2026',
    s1Title: '1. Verantwortlicher',
    s1Body: () => <>LaPeso Oy (Handelsregisternummer 3309136-7), Finnland. E-Mail: <a href="mailto:info@laplandvibes.com" className="text-vibe-pink">info@laplandvibes.com</a></>,
    s2Title: '2. Welche Daten wir erheben',
    s2Body: 'Wir erheben pseudonyme Analysedaten über Google Analytics 4 und cookielose Besucherstatistiken über Umami. Wenn Sie unseren Newsletter abonnieren, speichern wir Ihre E-Mail-Adresse sicher. Weitere personenbezogene Daten erheben wir nicht, sofern Sie uns nicht direkt kontaktieren.',
    s2Contact: (link) => <>Wenn Sie uns über ein Kontaktformular auf unseren Websites schreiben, erhalten wir Ihren Namen, Ihre E-Mail-Adresse und Ihre Nachricht per E-Mail. Zum Schutz vor automatisiertem Spam verwenden die Formulare Cloudflare Turnstile. Turnstile wird erst geladen, wenn Sie beginnen, ein Formular auszufüllen, und prüft im Hintergrund, ob die Nachricht von einem Menschen stammt. Für diese Prüfung verarbeitet Cloudflare Ihre IP-Adresse, die Adresse der Website sowie technische Angaben zu Ihrem Browser und Gerät. Cloudflare nutzt diese Angaben auch, um seine Bot-Erkennung zu verbessern; Näheres steht im {link} von Cloudflare.</>,
    s2aContact: { strong: 'Berechtigtes Interesse (Art. 6 Abs. 1 lit. f)', body: 'für die Prüfung mit Cloudflare Turnstile, ob über unsere Kontaktformulare gesendete Nachrichten von einem Menschen stammen. Unser Interesse ist, automatisierten Spam fernzuhalten, damit uns echte Nachrichten erreichen; die Prüfung läuft nur, wenn Sie ein Formular nutzen.' },
    s7Turnstile: 'Cloudflare Turnstile: Spamschutz für unsere Kontaktformulare, erst wenn Sie beginnen, ein Formular auszufüllen',
    s2aTitle: '2a. Rechtsgrundlage der Verarbeitung (Art. 6 DSGVO)',
    s2aIntro: 'Wir stützen uns auf folgende Rechtsgrundlagen:',
    s2aItems: [
      { strong: 'Einwilligung (Art. 6 Abs. 1 lit. a)', body: 'für Analyse-Cookies (Google Analytics 4), das Partnerskript von GetYourGuide und sonstige nicht erforderliche Cookies. Sie erteilen die Einwilligung über das Cookie-Banner und können sie jederzeit widerrufen.' },
      { strong: 'Einwilligung (Art. 6 Abs. 1 lit. a)', body: 'für das Newsletter-Abonnement. Sie erteilen die Einwilligung durch das Absenden des Anmeldeformulars und können sie jederzeit über den Abmeldelink widerrufen.' },
      { strong: 'Berechtigtes Interesse (Art. 6 Abs. 1 lit. f)', body: 'für die Speicherung Ihrer Einwilligungswahl im localStorage Ihres Browsers sowie für Betrugs- und Sicherheitsprotokolle. Unser Interesse ist der Betrieb einer funktionsfähigen Website; dieses Interesse wird gegen Ihre vernünftigen Erwartungen abgewogen.' },
      { strong: 'Berechtigtes Interesse (Art. 6 Abs. 1 lit. f)', body: 'für die Zuordnung von Klicks auf Partnerlinks. Unser Interesse besteht darin, die redaktionell verdiente Provision zu erhalten; die erhobenen Daten sind minimal (Referrer) und Sie können auf das Anklicken der Partnerlinks verzichten.' },
      { strong: 'Berechtigtes Interesse (Art. 6 Abs. 1 lit. f)', body: 'für cookielose Besucherstatistiken mit Umami (Abschnitt 4). Unser Interesse ist zu wissen, welche Seiten und Formulare funktionieren; Umami speichert nichts auf Ihrem Gerät und bewahrt Ihre IP-Adresse nicht auf.' },
    ],
    s3Title: '3. Cookies',
    s3Intro: 'Unsere Website verwendet Cookies, um Ihr Surferlebnis zu verbessern und pseudonyme Analysedaten zu erheben. Dazu zählen:',
    s3Items: [
      { strong: 'Essenzielle Speicherung', body: 'für die Funktion der Website erforderlich (Ihre Einwilligungswahl, die im localStorage Ihres Browsers gespeichert wird, nicht in einem Cookie). Die Website selbst setzt keine Cookies, bevor Sie sie akzeptieren.' },
      { strong: 'Analyse-Cookies', body: 'werden von Google Analytics 4 verwendet, um zu verstehen, wie Besucher die Website nutzen. Pseudonyme Erfassung.' },
      { strong: 'GetYourGuide-Cookies', body: 'werden vom Partnerskript von GetYourGuide gesetzt, das erst geladen wird, wenn Sie Cookies akzeptieren. Mit ihnen werden Aufrufe und Klicks der Aktivitäten-Widgets gezählt und Buchungen der Website zugeordnet.' },
    ],
    s3Tail: (cookieLink) => <>Analyse- und GetYourGuide-Cookies werden erst nach Ihrer Einwilligung über das Cookie-Banner gesetzt. Die Besucherstatistik von Umami (Abschnitt 4) verwendet keine Cookies. Vollständige Angaben finden Sie in {cookieLink}.</>,
    s4Title: '4. Google Analytics und Umami',
    s4Body: 'Wir verwenden Google Analytics 4 mit Consent Mode v2. Wenn Sie Cookies ablehnen, werden keine Analysedaten erhoben. Wenn Sie zustimmen, werden Nutzungsdaten (aufgerufene Seiten, Verweildauer, Gerätetyp und Standort auf Land- und Stadtebene) an Google gesendet. Die Daten sind pseudonym: Wir übermitteln weder Namen noch E-Mail-Adresse oder andere direkt identifizierende Angaben, aber die zufällige Cookie-Kennung und Ihre IP-Adresse sind personenbezogene Daten im Sinne der DSGVO.',
    s4Umami: 'Zusätzlich nutzen wir Umami Cloud, um Seitenaufrufe, Klicks auf einige unserer Links und Schaltflächen (zum Beispiel zu unseren Schwesterseiten oder unserer App) und die Schritte unserer Formulare und Tools zu zählen, etwa wenn ein Newsletter-Formular angezeigt, begonnen oder abgeschickt wird. Umami verwendet keine Cookies und speichert nichts auf Ihrem Gerät; es läuft daher unabhängig davon, ob Sie Cookies akzeptieren. Erfasst werden Adresse und Titel der Seite, die Website, von der Sie kommen, Ihr Browser, Betriebssystem, Gerätetyp, Bildschirmgröße, Sprache und ungefährer Standort (Land, Region und Stadt). Ihre IP-Adresse wird nur verwendet, um diesen Standort und eine pseudonyme Besuchskennung zu berechnen, und nie gespeichert. Die Kennung ist ein Hashwert, der sich zu Beginn jedes Monats ändert. Diese Ereignisse erfassen nur, was angeklickt oder ausgewählt wurde und um welchen Schritt es sich handelt (zum Beispiel die Schwesterseite, die Sie geöffnet haben), und, falls ein Formular Sie aufhält, den Namen des Feldes (zum Beispiel „email“), nie Ihre Eingaben.',
    s4Partner: 'Außerdem zählen wir ohne Cookies, wie oft die Partneranzeigen sowie die Buchungs- und Partnerlinks auf unseren Seiten angezeigt (mindestens die Hälfte des Links mindestens eine Sekunde lang sichtbar) und angeklickt werden, wie lange sie sichtbar waren und wie viele Sekunden zwischen ihrem Erscheinen und dem Klick vergingen. Diese Summen teilen wir unseren Partnern mit. Jedes Ereignis erfasst nur den Partner, die Platzierung, Seite und Website, diese Zeiten, Ihren Browser, den Gerätetyp sowie Ihr ungefähres Land und Ihren Netzbetreiber. Ihre IP-Adresse wird nicht gespeichert, und auf Ihrem Gerät wird nichts gespeichert; die Zählung läuft daher unabhängig davon, ob Sie Cookies akzeptieren. Rechtsgrundlage ist unser berechtigtes Interesse (Art. 6 Abs. 1 lit. f DSGVO), unseren Partnern zu zeigen, was ihre Platzierungen erreicht haben.',
    s5Title: '5. Newsletter',
    s5Body: (unsub) => <>Wenn Sie unseren Newsletter abonnieren, wird Ihre E-Mail-Adresse über Resend und Supabase sicher gespeichert. Die Links in unseren Newslettern werden über die Server von Resend geleitet, damit wir sehen können, welche Links angeklickt werden; jeder Klick wird dabei Ihrer E-Mail-Adresse zugeordnet. Wir verwenden diese Daten ausschließlich, um den Newsletter zu verbessern, und erfassen nicht, ob unsere E-Mails geöffnet werden. Sie können sich jederzeit über den Link in jeder E-Mail oder auf {unsub} abmelden.</>,
    s6Title: '6. Speicherdauer',
    s6Body: 'Analysedaten werden in Google Analytics 14 Monate und in Umami höchstens 2 Jahre gespeichert. Newsletter-E-Mail-Adressen werden bis zur Abmeldung gespeichert.',
    s7Title: '7. Dritte',
    s7Intro: 'Wir verkaufen Ihre personenbezogenen Daten nicht. Folgende Dienste verarbeiten im Rahmen unseres Betriebs Daten:',
    s7Items: [
      'Google Analytics: pseudonyme Nutzungsanalyse',
      'Umami: cookielose Besucherstatistik und Zählung von Formularschritten',
      'GetYourGuide: Aktivitäten-Widgets und Zuordnung von Buchungen, erst wenn Sie Cookies akzeptieren',
      'Resend: Newsletter-Versand',
      'Supabase: Backend- und Datenbankdienste',
      'Cloudflare: Hosting und CDN',
    ],
    s8Title: '8. Werbung',
    s8Body1: (siteName) => `Diese Website zeigt Anzeigen und bezahlte Partnerplatzierungen Dritter. Diese sind eindeutig gekennzeichnet, etwa mit „Anzeige“ oder „Partner“. Wenn Sie darauf klicken, werden Sie ggf. auf externe Websites mit eigenen Datenschutzrichtlinien weitergeleitet. ${siteName} ist nicht für die Datenpraxis externer Werbetreibender verantwortlich.`,
    s8aTitle: '8a. Internationale Datenübermittlungen',
    s8aIntro: 'Einige der von uns genutzten Dienste haben ihren Sitz außerhalb des Europäischen Wirtschaftsraums (EWR) oder übermitteln Daten dorthin, meist in die USA:',
    s8aItems: [
      { strong: 'Google Analytics', body: '(Google LLC, USA): abgedeckt durch das EU-US Data Privacy Framework (DPF).' },
      { strong: 'Umami', body: '(Umami Software, Inc., USA; Server in den USA und in der EU): abgedeckt durch Standardvertragsklauseln.' },
      { strong: 'Cloudflare', body: '(Cloudflare Inc., USA): abgedeckt durch das EU-US Data Privacy Framework und Standardvertragsklauseln (SCC).' },
      { strong: 'Resend', body: '(Resend Inc., USA): abgedeckt durch Standardvertragsklauseln.' },
      { strong: 'Supabase', body: '(Supabase Inc., USA, EU-Region verfügbar): abgedeckt durch Standardvertragsklauseln.' },
      { strong: 'GetYourGuide', body: '(GetYourGuide GmbH, Deutschland): innerhalb des EWR.' },
    ],
    s8aTail: 'In jedem Fall ist die Übermittlung durch einen Angemessenheitsbeschluss, das EU-US Data Privacy Framework oder von der Europäischen Kommission genehmigte Standardvertragsklauseln abgesichert. Eine Kopie der relevanten Schutzmaßnahmen erhalten Sie auf Anfrage.',
    s9Title: '9. Ihre Rechte nach DSGVO',
    s9Intro: 'Da wir aus Finnland tätig sind und Besucher aus der Europäischen Union bedienen, gilt die DSGVO vollumfänglich. Sie haben folgende Rechte:',
    s9Items: [
      { strong: 'Auskunftsrecht (Art. 15)', body: 'Anforderung einer Kopie der über Sie gespeicherten personenbezogenen Daten.' },
      { strong: 'Recht auf Berichtigung (Art. 16)', body: 'Berichtigung unrichtiger oder unvollständiger Daten.' },
      { strong: 'Recht auf Löschung („Recht auf Vergessenwerden“, Art. 17)', body: 'Löschung Ihrer Daten, sofern kein vorrangiger Grund zur Speicherung besteht.' },
      { strong: 'Recht auf Einschränkung der Verarbeitung (Art. 18)', body: 'Pausieren der Verarbeitung, solange eine Frage geprüft wird.' },
      { strong: 'Recht auf Datenübertragbarkeit (Art. 20)', body: 'Erhalt Ihrer Daten in einem strukturierten, maschinenlesbaren Format.' },
      { strong: 'Widerspruchsrecht (Art. 21)', body: 'Widerspruch gegen Verarbeitung auf Grundlage berechtigter Interessen, einschließlich Direktwerbung.' },
      { strong: 'Recht auf Widerruf der Einwilligung', body: 'jederzeit mit Wirkung ab Widerruf.' },
      { strong: 'Beschwerderecht (Art. 77)', body: 'bei der finnischen Datenschutzbehörde (Tietosuojavaltuutettu) unter tietosuoja.fi oder bei der Aufsichtsbehörde Ihres gewöhnlichen Aufenthaltsorts in der EU.' },
    ],
    s9Tail: (email) => <>Zur Ausübung dieser Rechte wenden Sie sich an {email}. Wir antworten innerhalb eines Monats.</>,
    s10Title: '10. Automatisierte Entscheidungsfindung',
    s10Body: 'Wir führen keine automatisierten Entscheidungen, kein Profiling und keine sonstige Verarbeitung im Sinne von Art. 22 DSGVO durch, die Sie rechtlich oder vergleichbar erheblich beeinträchtigt.',
    s11Title: '11. Kinder',
    s11Body: 'Diese Website und unser Newsletter richten sich an Erwachsene. Wir erheben wissentlich keine Daten von Kindern unter 13 Jahren (Altersgrenze für digitale Dienste nach finnischem Recht und DSGVO). Sollte ein Kind uns personenbezogene Daten überlassen haben, kontaktieren Sie uns, wir löschen sie.',
    s12Title: '12. Änderungen dieser Erklärung',
    s12Body: 'Wir können diese Datenschutzerklärung gelegentlich aktualisieren. Das oben angegebene Datum „Zuletzt aktualisiert“ zeigt die jüngste Überarbeitung. Wesentliche Änderungen werden mindestens 14 Tage auf der Startseite hervorgehoben.',
    backToHome: '← Zurück zur Startseite',
    cookiePolicy: 'Cookie-Richtlinie →',
  },
  ja: {
    h1: 'プライバシーポリシー',
    lastUpdated: '最終更新：2026年12月',
    s1Title: '1. 管理者',
    s1Body: () => <>LaPeso Oy（ID 3309136-7）、フィンランド。メール：<a href="mailto:info@laplandvibes.com" className="text-vibe-pink">info@laplandvibes.com</a></>,
    s2Title: '2. 収集するデータ',
    s2Body: 'Google Analytics 4 を通じて仮名化されたアクセス解析データを、Umami を通じてクッキーを使用しない訪問者統計を収集しています。ニュースレターにご登録いただいた場合は、メールアドレスを安全に保管します。それ以外の個人を識別できる情報は、お客様から直接ご連絡をいただかない限り収集しません。',
    s2Contact: (link) => <>当サイトのお問い合わせフォームからメッセージを送信されると、お名前、メールアドレス、メッセージがメールで当方に届きます。自動送信によるスパムを防ぐため、フォームでは Cloudflare Turnstile を使用しています。Turnstile はフォームへの入力を始めたときにのみ読み込まれ、送信者が人であることをバックグラウンドで確認します。この確認のため、Cloudflare は IP アドレス、サイトのアドレス、ブラウザと端末に関する技術情報を処理します。Cloudflare はこれらの情報をボット検知の改善にも利用しており、その内容は Cloudflare の {link} に記載されています。</>,
    s2aContact: { strong: '正当な利益（第6条第1項(f)）', body: 'Cloudflare Turnstile によるお問い合わせフォームの送信者確認について。当方の利益は、自動送信のスパムを防ぎ、実際のメッセージが当方に届くようにすることです。確認はフォームをご利用になるときにのみ行われます。' },
    s7Turnstile: 'Cloudflare Turnstile：お問い合わせフォームのスパム対策（フォームへの入力を始めたときのみ）',
    s2aTitle: '2a. 処理の法的根拠（GDPR 第6条）',
    s2aIntro: '各処理活動について、以下の法的根拠に基づいて処理しています：',
    s2aItems: [
      { strong: '同意（第6条第1項(a)）', body: '解析クッキー（Google Analytics 4）、GetYourGuide のパートナースクリプト、およびその他の非必須クッキーについて。クッキーバナーで同意していただき、いつでも撤回できます。' },
      { strong: '同意（第6条第1項(a)）', body: 'ニュースレターの登録について。登録フォームの送信で同意となり、配信停止リンクからいつでも撤回できます。' },
      { strong: '正当な利益（第6条第1項(f)）', body: 'ブラウザの localStorage への同意設定の保存、および不正防止・セキュリティログについて。当方の利益は機能するウェブサイトの運営であり、お客様の合理的な期待とバランスが取れています。' },
      { strong: '正当な利益（第6条第1項(f)）', body: 'アフィリエイトリンクのクリック帰属について。当方の利益は編集上獲得した紹介料を受け取ることです。収集されるデータは最小限（参照元）で、アフィリエイトリンクをクリックしないことで回避できます。' },
      { strong: '正当な利益（第6条第1項(f)）', body: 'Umami によるクッキーを使用しない訪問者統計について（第4項）。当方の利益は、どのページやフォームが機能しているかを知ることです。Umami はお客様の端末に何も保存せず、IP アドレスも保持しません。' },
    ],
    s3Title: '3. クッキー',
    s3Intro: 'ブラウジング体験の向上と仮名化されたアクセス解析のため、当サイトではクッキーを使用しています。以下が含まれます：',
    s3Items: [
      { strong: '必須の保存データ', body: 'ウェブサイトの正常な動作に必要（クッキーではなくブラウザの localStorage に保存される同意設定）。本サイト自体は、同意をいただくまでクッキーを設定しません。' },
      { strong: '解析クッキー', body: 'Google Analytics 4 がサイトの利用状況を把握するために使用。仮名化された形で収集。' },
      { strong: 'GetYourGuide のクッキー', body: 'GetYourGuide のパートナースクリプトが設定します。このスクリプトはクッキーに同意した後にのみ読み込まれます。アクティビティのウィジェットの表示回数とクリック数を数え、予約をサイトに帰属させます。' },
    ],
    s3Tail: (cookieLink) => <>解析クッキーと GetYourGuide のクッキーは、クッキーバナーで同意をいただいた後にのみ設定されます。Umami の訪問者統計（第4項）はクッキーを使用しません。詳細は{cookieLink}をご覧ください。</>,
    s4Title: '4. Google Analytics と Umami',
    s4Body: '当サイトでは Consent Mode v2 を有効にした Google Analytics 4 を使用しています。クッキーを拒否した場合、アナリティクスデータは収集されません。同意された場合、閲覧ページ、滞在時間、デバイスの種類、国および都市レベルの所在地といった利用データが Google に送信されます。これらは仮名化されたデータです：氏名やメールアドレスなど直接個人を特定できる情報は送信しませんが、クッキーのランダムな識別子と IP アドレスは GDPR 上の個人データに当たります。',
    s4Umami: 'また、Umami Cloud を使って、ページの閲覧数、一部のリンクやボタンのクリック（姉妹サイトやアプリへのリンクなど）、フォームやツールの各段階（ニュースレターのフォームが表示された、入力が始まった、送信された など）を数えています。Umami はクッキーを使用せず、お客様の端末に何も保存しないため、クッキーに同意されたかどうかにかかわらず動作します。記録されるのは、ページのアドレスとタイトル、参照元のサイト、ブラウザ、OS、端末の種類、画面サイズ、言語、おおよその所在地（国・地域・都市）です。IP アドレスはこの所在地と仮名化された訪問識別子を算出するためだけに使われ、保存されることはありません。識別子はハッシュ値で、毎月初めに変わります。これらのイベントに記録されるのは、何がクリック・選択されたか、どの段階か（例：開いた姉妹サイト）と、フォームで先に進めなかった場合の項目名（例：「email」）だけで、入力した内容が記録されることはありません。',
    s4Partner: 'また、当サイトのパートナー広告や予約・パートナーへのリンクについて、クッキーを使わずに、表示された回数（リンクの半分以上が1秒以上画面に表示された場合）とクリックされた回数、画面に表示されていた時間、表示されてからクリックされるまでの秒数を数えています。これらの合計はパートナーに報告します。各記録に含まれるのは、パートナー、掲載位置、ページとサイト、これらの時間、ブラウザ、端末の種類、おおよその国と通信事業者のみです。IPアドレスは保存せず、お客様の端末にも何も保存しないため、クッキーに同意されたかどうかにかかわらず計測されます。法的根拠は、パートナーに掲載の成果を示すという当社の正当な利益（第6条第1項(f)）です。',
    s5Title: '5. ニュースレター',
    s5Body: (unsub) => <>ニュースレターにご登録いただくと、メールアドレスは Resend と Supabase を通じて安全に保管されます。ニュースレター内のリンクは、どのリンクがクリックされたかを把握するために Resend のサーバーを経由しており、クリックはお客様のメールアドレスと紐付けて記録されます。この情報はニュースレターの改善にのみ使用し、メールが開封されたかどうかは記録していません。配信停止は、各メール内のリンクまたは{unsub}からいつでも可能です。</>,
    s6Title: '6. データの保管期間',
    s6Body: '解析データは Google Analytics 内で14⁠ヶ⁠月⁠間、Umami 内で最長2⁠年⁠間保管されます。ニュースレターのメールアドレスは、配信停止までの間保管されます。',
    s7Title: '7. 第三者',
    s7Intro: '個人情報を販売することはありません。運営の一環として、以下の第三者サービスがデータを処理しています：',
    s7Items: [
      'Google Analytics：仮名化された利用分析',
      'Umami：クッキーを使用しない訪問者統計とフォームの段階の集計',
      'GetYourGuide：アクティビティのウィジェットと予約の帰属（クッキーへの同意後のみ）',
      'Resend：ニュースレターの配信',
      'Supabase：バックエンド・データベースサービス',
      'Cloudflare：ホスティングと CDN',
    ],
    s8Title: '8. 広告',
    s8Body1: (siteName) => `本サイトには第三者の広告と有料のパートナー掲載が表示されます。これらには「広告」などのラベルを付けて明確に区別しています。クリックすると、独自のプライバシーポリシーを持つ外部サイトに移動する場合があります。${siteName} は外部広告主のデータ取り扱いについて責任を負いません。`,
    s8aTitle: '8a. 国際的なデータ移転',
    s8aIntro: '当方が利用している第三者サービスの一部は、欧州経済領域（EEA）外、特に米国を拠点としているか、データを移転しています：',
    s8aItems: [
      { strong: 'Google Analytics', body: '（Google LLC、米国）：EU–米国データプライバシーフレームワーク（DPF）の対象。' },
      { strong: 'Umami', body: '（Umami Software, Inc.、米国。サーバーは米国と EU）：標準契約条項（SCC）の対象。' },
      { strong: 'Cloudflare', body: '（Cloudflare Inc.、米国）：EU–米国データプライバシーフレームワークと標準契約条項（SCC）の対象。' },
      { strong: 'Resend', body: '（Resend Inc.、米国）：標準契約条項（SCC）の対象。' },
      { strong: 'Supabase', body: '（Supabase Inc.、米国、EU リージョン利用可能）：標準契約条項（SCC）の対象。' },
      { strong: 'GetYourGuide', body: '（GetYourGuide GmbH、ドイツ）：EEA 内。' },
    ],
    s8aTail: 'いずれの場合も、移転は欧州委員会の十分性決定、EU–米国データプライバシーフレームワーク、または欧州委員会承認の標準契約条項によって保護されています。関連する保護措置のコピーは、お問い合わせにより提供可能です。',
    s9Title: '9. GDPR に基づくお客様の権利',
    s9Intro: '当方はフィンランドを拠点に EU 居住者にサービスを提供しているため、GDPR が完全に適用されます。お客様には以下の権利があります：',
    s9Items: [
      { strong: 'アクセス権（第15条）', body: '当方が保持しているお客様の個人データのコピーを請求できます。' },
      { strong: '訂正権（第16条）', body: '不正確または不完全なデータの訂正を求めることができます。' },
      { strong: '削除権（忘れられる権利、第17条）', body: '保管する優先理由がない場合、データの削除を求めることができます。' },
      { strong: '処理制限権（第18条）', body: '問題が解決するまで処理を一時停止するよう求めることができます。' },
      { strong: 'データポータビリティ権（第20条）', body: '構造化された機械可読形式でデータを受け取れます。' },
      { strong: '異議権（第21条）', body: '正当な利益に基づく処理（ダイレクトマーケティングを含む）に異議を申し立てられます。' },
      { strong: '同意撤回権', body: 'いつでも、撤回時点から効力を持って撤回できます。' },
      { strong: '監督機関への苦情申立権（第77条）', body: 'フィンランドのデータ保護オンブズマン（Tietosuojavaltuutettu、tietosuoja.fi）、または EU 内のお客様の常居所地の監督機関に申立てられます。' },
    ],
    s9Tail: (email) => <>これらの権利を行使するには、{email} までご連絡ください。1⁠ヶ⁠月以内に対応いたします。</>,
    s10Title: '10. 自動化された意思決定',
    s10Body: 'GDPR 第22条の意味における、お客様に法的または同等に重要な影響を与える自動意思決定、プロファイリング、その他の処理は行っていません。',
    s11Title: '11. 子ども',
    s11Body: '本サイトおよびニュースレターは成人を対象としています。13歳未満の子ども（フィンランド法および GDPR でのデジタルサービス年齢基準）から意図的にデータを収集することはありません。子どもが個人情報を提供したと思われる場合は、お知らせください。削除いたします。',
    s12Title: '12. 本ポリシーの変更',
    s12Body: '本プライバシーポリシーは随時更新されることがあります。冒頭の「最終更新」日付が直近の改訂を反映しています。重要な変更については、ホームページで少なくとも14⁠日⁠間お知らせします。',
    backToHome: '← ホームへ戻る',
    cookiePolicy: 'クッキーポリシー →',
  },
  es: {
    h1: 'Política de Privacidad',
    lastUpdated: 'Última actualización: diciembre de 2026',
    s1Title: '1. Responsable del Tratamiento',
    s1Body: () => <>LaPeso Oy (ID 3309136-7), Finlandia. Correo electrónico: <a href="mailto:info@laplandvibes.com" className="text-vibe-pink">info@laplandvibes.com</a></>,
    s2Title: '2. Datos que recopilamos',
    s2Body: 'Recopilamos datos analíticos seudonimizados a través de Google Analytics 4 y estadísticas de visitas sin cookies a través de Umami. Si se suscribe a nuestro boletín, almacenamos su dirección de correo electrónico de forma segura. No recogemos ningún otro dato personal identificable salvo que usted nos contacte directamente.',
    s2Contact: (link) => <>Cuando nos envía un mensaje a través de un formulario de contacto de nuestros sitios, recibimos por correo electrónico su nombre, su dirección de correo electrónico y su mensaje. Para evitar el spam automatizado, los formularios utilizan Cloudflare Turnstile. Solo se carga cuando usted empieza a rellenar un formulario y comprueba en segundo plano que el mensaje lo envía una persona. Para esta comprobación, Cloudflare trata su dirección IP, la dirección del sitio e información técnica sobre su navegador y su dispositivo. Cloudflare también utiliza esta información para mejorar la detección de bots, tal como se describe en el {link} de Cloudflare.</>,
    s2aContact: { strong: 'Interés legítimo (Art. 6(1)(f))', body: 'para comprobar con Cloudflare Turnstile que los mensajes enviados a través de nuestros formularios de contacto proceden de una persona. Nuestro interés es mantener alejado el spam automatizado para que los mensajes reales nos lleguen; la comprobación solo se realiza cuando usted utiliza un formulario.' },
    s7Turnstile: 'Cloudflare Turnstile: protección contra el spam en nuestros formularios de contacto, solo cuando usted empieza a rellenar un formulario',
    s2aTitle: '2a. Base jurídica del tratamiento (Art. 6 RGPD)',
    s2aIntro: 'Nos basamos en las siguientes bases jurídicas para cada actividad de tratamiento:',
    s2aItems: [
      { strong: 'Consentimiento (Art. 6(1)(a))', body: 'para las cookies analíticas (Google Analytics 4), el script de afiliado de GetYourGuide y demás cookies no esenciales. Usted otorga su consentimiento a través del banner de cookies y puede retirarlo en cualquier momento.' },
      { strong: 'Consentimiento (Art. 6(1)(a))', body: 'para la suscripción al boletín. Usted otorga su consentimiento al enviar el formulario de alta y puede retirarlo en cualquier momento mediante el enlace para darse de baja.' },
      { strong: 'Interés legítimo (Art. 6(1)(f))', body: 'para guardar su elección de consentimiento en el localStorage de su navegador y para los registros de prevención de fraude y seguridad. Nuestro interés es operar un sitio web funcional; este interés se pondera frente a sus expectativas razonables.' },
      { strong: 'Interés legítimo (Art. 6(1)(f))', body: 'para la atribución de clics en enlaces de afiliados. Nuestro interés es cobrar la comisión editorial que hemos ganado; los datos recogidos son mínimos (fuente de referencia) y usted puede optar por no hacer clic en los enlaces de afiliados.' },
      { strong: 'Interés legítimo (Art. 6(1)(f))', body: 'para las estadísticas de visitas sin cookies con Umami (apartado 4). Nuestro interés es saber qué páginas y formularios funcionan; Umami no guarda nada en su dispositivo ni conserva su dirección IP.' },
    ],
    s3Title: '3. Cookies',
    s3Intro: 'Nuestro sitio web utiliza cookies para mejorar su experiencia de navegación y recopilar datos analíticos seudonimizados. Estas incluyen:',
    s3Items: [
      { strong: 'Almacenamiento esencial', body: 'necesario para el funcionamiento correcto del sitio (su elección de consentimiento, guardada en el localStorage de su navegador, no en una cookie). El propio sitio no establece ninguna cookie antes de que usted las acepte.' },
      { strong: 'Cookies analíticas', body: 'utilizadas por Google Analytics 4 para entender cómo interactúan los visitantes con nuestro sitio. Se recogen de forma seudonimizada.' },
      { strong: 'Cookies de GetYourGuide', body: 'las establece el script de afiliado de GetYourGuide, que solo se carga cuando usted acepta las cookies. Cuentan las visualizaciones y los clics de los widgets de actividades y atribuyen las reservas al sitio.' },
    ],
    s3Tail: (cookieLink) => <>Las cookies analíticas y las de GetYourGuide solo se establecen tras su consentimiento mediante el banner de cookies. Las estadísticas de visitas de Umami (apartado 4) no utilizan cookies. Consulte nuestra {cookieLink} para más detalles.</>,
    s4Title: '4. Google Analytics y Umami',
    s4Body: 'Utilizamos Google Analytics 4 con Consent Mode v2. Si rechaza las cookies, no se recoge ningún dato analítico. Si acepta, se envían a Google datos de uso (páginas vistas, tiempo en el sitio, tipo de dispositivo y ubicación a nivel de país y ciudad). Los datos son seudonimizados: no enviamos su nombre, dirección de correo electrónico ni otros datos que le identifiquen directamente, pero el identificador aleatorio de la cookie y su dirección IP son datos personales conforme al RGPD.',
    s4Umami: 'Además, utilizamos Umami Cloud para contar las visitas a páginas, los clics en algunos de nuestros enlaces y botones (por ejemplo, hacia nuestros sitios hermanos o nuestra app) y los pasos de nuestros formularios y herramientas, por ejemplo cuando se muestra, se empieza a rellenar o se envía un formulario del boletín. Umami no utiliza cookies ni guarda nada en su dispositivo, por lo que funciona tanto si acepta las cookies como si no. Registra la dirección y el título de la página, el sitio del que procede, su navegador, sistema operativo, tipo de dispositivo, tamaño de pantalla, idioma y ubicación aproximada (país, región y ciudad). Su dirección IP solo se utiliza para calcular esa ubicación y un identificador seudonimizado de la visita, y nunca se almacena. El identificador es un hash que cambia al comienzo de cada mes. Estos eventos registran solo en qué se hizo clic o qué se eligió y de qué paso se trata (por ejemplo, el sitio hermano que abrió) y, si un formulario le impide continuar, el nombre del campo (por ejemplo, «email»), nunca lo que usted ha escrito.',
    s4Partner: 'Además, contamos sin cookies cuántas veces se muestran los anuncios de nuestros socios y los enlaces de reserva y a nuestros socios en nuestras páginas (al menos la mitad del enlace en pantalla durante al menos un segundo) y cuántas veces se hace clic en ellos, cuánto tiempo estuvieron visibles y cuántos segundos pasaron desde que aparecieron hasta el clic. Comunicamos estos totales a nuestros socios. Cada evento registra solo el socio, la ubicación, la página y el sitio, estos tiempos, su navegador, el tipo de dispositivo y su país y operador de red aproximados. Su dirección IP no se guarda y no se guarda nada en su dispositivo, por lo que el recuento funciona tanto si acepta las cookies como si no. La base jurídica es nuestro interés legítimo (art. 6.1.f) en mostrar a nuestros socios lo que han conseguido sus espacios.',
    s5Title: '5. Boletín',
    s5Body: (unsub) => <>Si se suscribe a nuestro boletín, su dirección de correo electrónico se almacena de forma segura a través de Resend y Supabase. Los enlaces de nuestros boletines pasan por los servidores de Resend para que podamos saber en qué enlaces se hace clic, y cada clic queda asociado a su dirección de correo electrónico. Usamos esta información únicamente para mejorar el boletín y no registramos si se abren nuestros correos. Puede darse de baja en cualquier momento mediante el enlace de cada correo o a través de nuestra {unsub}.</>,
    s6Title: '6. Conservación de los datos',
    s6Body: 'Los datos analíticos se conservan durante 14 meses en Google Analytics y hasta 2 años en Umami. Las direcciones de correo del boletín se conservan hasta que usted se da de baja.',
    s7Title: '7. Terceros',
    s7Intro: 'No vendemos sus datos personales. Los siguientes servicios externos procesan datos como parte de nuestras operaciones:',
    s7Items: [
      'Google Analytics: analítica de uso seudonimizada',
      'Umami: estadísticas de visitas sin cookies y recuento de los pasos de los formularios',
      'GetYourGuide: widgets de actividades y atribución de reservas, solo si usted acepta las cookies',
      'Resend: envío de boletines por correo electrónico',
      'Supabase: servicios de base de datos en el backend',
      'Cloudflare: alojamiento y CDN',
    ],
    s8Title: '8. Publicidad',
    s8Body1: (siteName) => `Este sitio muestra anuncios de terceros y espacios pagados de colaboradores. Están claramente identificados, por ejemplo con la etiqueta "Anuncio" o "Colaborador". Al hacer clic en ellos puede ser redirigido a sitios externos con sus propias políticas de privacidad. ${siteName} no es responsable de las prácticas de tratamiento de datos de los anunciantes externos.`,
    s8aTitle: '8a. Transferencias internacionales de datos',
    s8aIntro: 'Varios de los servicios externos que utilizamos tienen su sede o transfieren datos a países fuera del Espacio Económico Europeo (EEE), normalmente Estados Unidos:',
    s8aItems: [
      { strong: 'Google Analytics', body: '(Google LLC, EE. UU.): amparado por el Marco de Privacidad de Datos UE–EE. UU. (DPF).' },
      { strong: 'Umami', body: '(Umami Software, Inc., EE. UU.; servidores en EE. UU. y en la UE): amparado por Cláusulas Contractuales Tipo.' },
      { strong: 'Cloudflare', body: '(Cloudflare Inc., EE. UU.): amparado por el Marco de Privacidad de Datos UE–EE. UU. y por Cláusulas Contractuales Tipo (CCT).' },
      { strong: 'Resend', body: '(Resend Inc., EE. UU.): amparado por Cláusulas Contractuales Tipo.' },
      { strong: 'Supabase', body: '(Supabase Inc., EE. UU., con alojamiento disponible en región UE): amparado por Cláusulas Contractuales Tipo.' },
      { strong: 'GetYourGuide', body: '(GetYourGuide GmbH, Alemania): dentro del EEE.' },
    ],
    s8aTail: 'En cada caso, la transferencia está protegida por una decisión de adecuación, el Marco de Privacidad de Datos UE–EE. UU. o Cláusulas Contractuales Tipo aprobadas por la Comisión Europea. Puede solicitar una copia de las garantías aplicables poniéndose en contacto con nosotros.',
    s9Title: '9. Sus derechos conforme al RGPD',
    s9Intro: 'Como operamos desde Finlandia y prestamos servicio a visitantes de la Unión Europea, el RGPD se aplica plenamente. Usted tiene los siguientes derechos:',
    s9Items: [
      { strong: 'Derecho de acceso (Art. 15)', body: 'solicitar una copia de los datos personales que tenemos sobre usted.' },
      { strong: 'Derecho de rectificación (Art. 16)', body: 'solicitar que corrijamos datos inexactos o incompletos.' },
      { strong: 'Derecho de supresión / "derecho al olvido" (Art. 17)', body: 'solicitar la eliminación de sus datos cuando no exista un motivo prevalente para conservarlos.' },
      { strong: 'Derecho a la limitación del tratamiento (Art. 18)', body: 'solicitar que paralicemos el tratamiento mientras se resuelve una cuestión.' },
      { strong: 'Derecho a la portabilidad de los datos (Art. 20)', body: 'recibir sus datos en un formato estructurado y legible por máquina.' },
      { strong: 'Derecho de oposición (Art. 21)', body: 'oponerse al tratamiento basado en el interés legítimo, incluido el marketing directo.' },
      { strong: 'Derecho a retirar el consentimiento', body: 'en cualquier momento, con efecto desde el momento de la retirada.' },
      { strong: 'Derecho a presentar una reclamación (Art. 77)', body: 'ante la Defensora de Protección de Datos de Finlandia (Tietosuojavaltuutettu) en tietosuoja.fi, o ante la autoridad de control de su residencia habitual en la UE.' },
    ],
    s9Tail: (email) => <>Para ejercer cualquiera de estos derechos, póngase en contacto con nosotros en {email}. Responderemos en el plazo de un mes.</>,
    s10Title: '10. Decisiones automatizadas',
    s10Body: 'No realizamos decisiones automatizadas, elaboración de perfiles ni ningún tratamiento que produzca efectos jurídicos o de relevancia similar sobre usted en el sentido del artículo 22 del RGPD.',
    s11Title: '11. Menores',
    s11Body: 'Este sitio y nuestro boletín están dirigidos a adultos. No recopilamos conscientemente datos de menores de 13 años (umbral de edad para servicios digitales conforme a la ley finlandesa y al RGPD). Si cree que un menor nos ha facilitado datos personales, póngase en contacto con nosotros y los eliminaremos.',
    s12Title: '12. Cambios en esta política',
    s12Body: 'Podemos actualizar esta Política de Privacidad ocasionalmente. La fecha de "Última actualización" en la parte superior refleja la revisión más reciente. Los cambios sustanciales se señalarán en la página de inicio durante al menos 14 días.',
    backToHome: '← Volver al inicio',
    cookiePolicy: 'Política de Cookies →',
  },
  'pt-BR': {
    h1: 'Política de Privacidade',
    lastUpdated: 'Última atualização: dezembro de 2026',
    s1Title: '1. Controlador',
    s1Body: () => <>LaPeso Oy (registro 3309136-7), Finlândia. E-mail: <a href="mailto:info@laplandvibes.com" className="text-vibe-pink">info@laplandvibes.com</a></>,
    s2Title: '2. Dados que coletamos',
    s2Body: 'Coletamos dados analíticos pseudonimizados por meio do Google Analytics 4 e estatísticas de visitas sem cookies por meio do Umami. Se você se inscrever em nosso boletim, armazenamos seu endereço de e-mail com segurança. Não coletamos nenhuma outra informação pessoal identificável, a menos que você entre em contato conosco diretamente.',
    s2Contact: (link) => <>Quando você nos envia uma mensagem por um formulário de contato dos nossos sites, recebemos por e-mail seu nome, seu endereço de e-mail e sua mensagem. Para barrar spam automatizado, os formulários usam o Cloudflare Turnstile. Ele só é carregado quando você começa a preencher um formulário e verifica em segundo plano se a mensagem é enviada por uma pessoa. Para essa verificação, a Cloudflare trata seu endereço IP, o endereço do site e informações técnicas sobre seu navegador e seu dispositivo. A Cloudflare também usa essas informações para aprimorar a detecção de bots, conforme descrito no {link} da Cloudflare.</>,
    s2aContact: { strong: 'Interesse legítimo (Art. 6(1)(f) GDPR / Art. 7º, IX LGPD)', body: 'para verificar com o Cloudflare Turnstile se as mensagens enviadas pelos nossos formulários de contato vêm de uma pessoa. Nosso interesse é barrar spam automatizado para que as mensagens reais cheguem até nós; a verificação só acontece quando você usa um formulário.' },
    s7Turnstile: 'Cloudflare Turnstile: proteção contra spam nos nossos formulários de contato, só quando você começa a preencher um formulário',
    s2aTitle: '2a. Base legal para o tratamento (Art. 6º do GDPR / Art. 7º da LGPD)',
    s2aIntro: 'Apoiamo-nos nas seguintes bases legais para cada atividade de tratamento (GDPR europeu e LGPD brasileira):',
    s2aItems: [
      { strong: 'Consentimento (Art. 6(1)(a) GDPR / Art. 7º, I LGPD)', body: 'para cookies analíticos (Google Analytics 4), o script de parceiro do GetYourGuide e demais cookies não essenciais. Você concede o consentimento pelo banner de cookies e pode retirá-lo a qualquer momento.' },
      { strong: 'Consentimento (Art. 6(1)(a) GDPR / Art. 7º, I LGPD)', body: 'para a inscrição no boletim. Você concede o consentimento ao enviar o formulário e pode retirá-lo a qualquer momento pelo link de cancelamento.' },
      { strong: 'Interesse legítimo (Art. 6(1)(f) GDPR / Art. 7º, IX LGPD)', body: 'para salvar sua escolha de consentimento no localStorage do seu navegador e para registros de prevenção a fraudes e segurança. Nosso interesse é manter um site funcional; esse interesse é ponderado em relação às suas expectativas razoáveis.' },
      { strong: 'Interesse legítimo (Art. 6(1)(f) GDPR / Art. 7º, IX LGPD)', body: 'para atribuição de cliques em links de afiliados. Nosso interesse é receber a comissão editorial conquistada; os dados coletados são mínimos (origem) e você pode optar por não clicar nos links de afiliados.' },
      { strong: 'Interesse legítimo (Art. 6(1)(f) GDPR / Art. 7º, IX LGPD)', body: 'para as estatísticas de visitas sem cookies com o Umami (seção 4). Nosso interesse é saber quais páginas e formulários funcionam; o Umami não armazena nada no seu dispositivo nem guarda o seu endereço IP.' },
    ],
    s3Title: '3. Cookies',
    s3Intro: 'Nosso site usa cookies para melhorar sua experiência de navegação e coletar dados analíticos pseudonimizados. Incluem:',
    s3Items: [
      { strong: 'Armazenamento essencial', body: 'necessário para o funcionamento adequado do site (sua escolha de consentimento, salva no localStorage do seu navegador, não em um cookie). O próprio site não define nenhum cookie antes de você aceitá-los.' },
      { strong: 'Cookies analíticos', body: 'usados pelo Google Analytics 4 para entender como os visitantes interagem com nosso site. Coletados de forma pseudonimizada.' },
      { strong: 'Cookies do GetYourGuide', body: 'definidos pelo script de parceiro do GetYourGuide, que só carrega depois que você aceita os cookies. Contam as exibições e os cliques dos widgets de atividades e atribuem as reservas ao site.' },
    ],
    s3Tail: (cookieLink) => <>Os cookies analíticos e os do GetYourGuide só são definidos após você consentir pelo banner. As estatísticas de visitas do Umami (seção 4) não usam cookies. Veja nossa {cookieLink} para mais detalhes.</>,
    s4Title: '4. Google Analytics e Umami',
    s4Body: 'Usamos o Google Analytics 4 com o Consent Mode v2. Se você recusar os cookies, nenhum dado analítico é coletado. Se aceitar, dados de uso (páginas visitadas, tempo no site, tipo de dispositivo e localização a nível de país e cidade) são enviados ao Google. Os dados são pseudonimizados: não enviamos seu nome, endereço de e-mail nem outros dados que o identifiquem diretamente, mas o identificador aleatório do cookie e o seu endereço IP são dados pessoais segundo o GDPR.',
    s4Umami: 'Também usamos o Umami Cloud para contar as visualizações de página, os cliques em alguns dos nossos links e botões (por exemplo, para os nossos sites irmãos ou o nosso app) e as etapas dos nossos formulários e ferramentas, por exemplo quando um formulário do boletim é exibido, começa a ser preenchido ou é enviado. O Umami não usa cookies nem armazena nada no seu dispositivo, por isso funciona quer você aceite os cookies, quer não. Ele registra o endereço e o título da página, o site de onde você veio, seu navegador, sistema operacional, tipo de dispositivo, tamanho da tela, idioma e localização aproximada (país, região e cidade). Seu endereço IP é usado apenas para calcular essa localização e um identificador pseudonimizado da visita, e nunca é armazenado. O identificador é um hash que muda no início de cada mês. Esses eventos registram apenas o que foi clicado ou escolhido e a etapa (por exemplo, o site irmão que você abriu) e, se um formulário impedir você de continuar, o nome do campo (por exemplo, "email"), nunca o que você digitou.',
    s4Partner: 'Também contamos, sem cookies, quantas vezes os anúncios dos nossos parceiros e os links de reserva e para parceiros das nossas páginas são exibidos (pelo menos metade do link na tela por pelo menos um segundo) e clicados, por quanto tempo ficaram visíveis e quantos segundos se passaram entre o momento em que apareceram e o clique. Informamos esses totais aos nossos parceiros. Cada evento registra apenas o parceiro, a posição, a página e o site, esses tempos, seu navegador, o tipo de dispositivo e seu país e operadora de rede aproximados. Seu endereço IP não é armazenado e nada é armazenado no seu dispositivo, por isso a contagem funciona quer você aceite os cookies, quer não. A base legal é o nosso interesse legítimo (art. 6(1)(f)) em mostrar aos nossos parceiros o que seus espaços alcançaram.',
    s5Title: '5. Boletim',
    s5Body: (unsub) => <>Ao se inscrever no nosso boletim, seu endereço de e-mail é armazenado com segurança pela Resend e pela Supabase. Os links dos nossos boletins passam pelos servidores da Resend para que possamos saber quais links são clicados, e cada clique fica associado ao seu endereço de e-mail. Usamos essa informação apenas para melhorar o boletim e não monitoramos se os nossos e-mails são abertos. Você pode cancelar a qualquer momento pelo link em cada e-mail ou pela nossa {unsub}.</>,
    s6Title: '6. Retenção de dados',
    s6Body: 'Os dados analíticos são retidos por 14 meses no Google Analytics e por até 2 anos no Umami. Os e-mails do boletim ficam armazenados até você cancelar a inscrição.',
    s7Title: '7. Terceiros',
    s7Intro: 'Não vendemos seus dados pessoais. Os seguintes serviços externos processam dados como parte de nossas operações:',
    s7Items: [
      'Google Analytics: analítica de uso pseudonimizada',
      'Umami: estatísticas de visitas sem cookies e contagem das etapas dos formulários',
      'GetYourGuide: widgets de atividades e atribuição de reservas, só depois que você aceita os cookies',
      'Resend: envio de boletins por e-mail',
      'Supabase: serviços de banco de dados no backend',
      'Cloudflare: hospedagem e CDN',
    ],
    s8Title: '8. Publicidade',
    s8Body1: (siteName) => `Este site exibe anúncios de terceiros e espaços pagos de parceiros. Eles são claramente identificados, por exemplo com a marcação "Anúncio", "Publicidade" ou "Parceiro". Clicar neles pode redirecioná-lo a sites externos com suas próprias políticas de privacidade. O ${siteName} não é responsável pelas práticas de dados de anunciantes externos.`,
    s8aTitle: '8a. Transferências internacionais de dados',
    s8aIntro: 'Vários dos serviços externos que utilizamos estão sediados ou transferem dados para países fora do Espaço Econômico Europeu (EEE), mais comumente os Estados Unidos:',
    s8aItems: [
      { strong: 'Google Analytics', body: '(Google LLC, EUA): coberto pelo Quadro de Privacidade de Dados UE–EUA (DPF).' },
      { strong: 'Umami', body: '(Umami Software, Inc., EUA; servidores nos EUA e na UE): coberto pelas Cláusulas Contratuais Padrão.' },
      { strong: 'Cloudflare', body: '(Cloudflare Inc., EUA): coberto pelo Quadro de Privacidade de Dados UE–EUA e pelas Cláusulas Contratuais Padrão (CCP).' },
      { strong: 'Resend', body: '(Resend Inc., EUA): coberto pelas Cláusulas Contratuais Padrão.' },
      { strong: 'Supabase', body: '(Supabase Inc., EUA, com hospedagem disponível na região UE): coberto pelas Cláusulas Contratuais Padrão.' },
      { strong: 'GetYourGuide', body: '(GetYourGuide GmbH, Alemanha): dentro do EEE.' },
    ],
    s8aTail: 'Em cada caso, a transferência está protegida por uma decisão de adequação, pelo Quadro de Privacidade de Dados UE–EUA ou pelas Cláusulas Contratuais Padrão aprovadas pela Comissão Europeia. Você pode solicitar uma cópia das garantias aplicáveis entrando em contato conosco.',
    s9Title: '9. Seus direitos sob o GDPR e a LGPD',
    s9Intro: 'Como operamos a partir da Finlândia e atendemos visitantes da União Europeia, o GDPR se aplica integralmente. Para usuários no Brasil, a LGPD (Lei nº 13.709/2018) também é observada. Você tem os seguintes direitos:',
    s9Items: [
      { strong: 'Direito de acesso (Art. 15 GDPR / Art. 18, II LGPD)', body: 'solicitar uma cópia dos dados pessoais que mantemos sobre você.' },
      { strong: 'Direito de retificação (Art. 16 GDPR / Art. 18, III LGPD)', body: 'pedir a correção de dados imprecisos ou incompletos.' },
      { strong: 'Direito de eliminação / "direito ao esquecimento" (Art. 17 GDPR / Art. 18, VI LGPD)', body: 'pedir a exclusão dos seus dados quando não houver motivo prevalente para mantê-los.' },
      { strong: 'Direito à limitação do tratamento (Art. 18 GDPR)', body: 'solicitar a pausa do tratamento enquanto uma questão é resolvida.' },
      { strong: 'Direito à portabilidade dos dados (Art. 20 GDPR / Art. 18, V LGPD)', body: 'receber seus dados em formato estruturado e legível por máquina.' },
      { strong: 'Direito de oposição (Art. 21 GDPR)', body: 'opor-se ao tratamento baseado em interesse legítimo, inclusive marketing direto.' },
      { strong: 'Direito de retirar o consentimento (Art. 8º, § 5º LGPD)', body: 'a qualquer momento, com efeito a partir da retirada.' },
      { strong: 'Direito de apresentar reclamação (Art. 77 GDPR / Art. 18, § 1º LGPD)', body: 'à Autoridade Finlandesa de Proteção de Dados (Tietosuojavaltuutettu) em tietosuoja.fi, à autoridade do seu país de residência habitual na UE, ou à ANPD no Brasil (anpd.gov.br).' },
    ],
    s9Tail: (email) => <>Para exercer qualquer um desses direitos, entre em contato em {email}. Responderemos no prazo de um mês.</>,
    s10Title: '10. Decisões automatizadas',
    s10Body: 'Não realizamos decisões automatizadas, criação de perfis nem qualquer outro tratamento que produza efeitos jurídicos ou de relevância similar sobre você, nos termos do Art. 22 do GDPR e do Art. 20 da LGPD.',
    s11Title: '11. Crianças',
    s11Body: 'Este site e nosso boletim são destinados a adultos. Não coletamos intencionalmente dados de crianças menores de 13 anos (idade mínima para serviços digitais segundo a lei finlandesa e o GDPR). Se você acredita que uma criança nos forneceu dados pessoais, entre em contato e os excluiremos.',
    s12Title: '12. Alterações nesta política',
    s12Body: 'Podemos atualizar esta Política de Privacidade periodicamente. A data de "Última atualização" no topo reflete a revisão mais recente. Mudanças relevantes serão sinalizadas na página inicial por pelo menos 14 dias.',
    backToHome: '← Voltar para a página inicial',
    cookiePolicy: 'Política de Cookies →',
  },
  'zh-CN': {
    h1: '隐私政策',
    lastUpdated: '最后更新：2026年12月',
    s1Title: '1. 数据控制者',
    s1Body: () => <>LaPeso Oy（企业代码 3309136-7），芬兰。电子邮件：<a href="mailto:info@laplandvibes.com" className="text-vibe-pink">info@laplandvibes.com</a></>,
    s2Title: '2. 我们收集的数据',
    s2Body: '我们通过 Google Analytics 4 收集假名化的访问分析数据，并通过 Umami 收集不使用 cookie 的访客统计。如果您订阅了我们的电子简报，我们会安全地存储您的电子邮件地址。除非您直接与我们联系，否则我们不会收集任何其他可识别个人身份的信息。',
    s2Contact: (link) => <>当您通过我们网站上的联系表单发送留言时，我们会通过电子邮件收到您的姓名、电子邮件地址和留言内容。为防止自动发送的垃圾信息，表单使用了 Cloudflare Turnstile。它仅在您开始填写表单时加载，并在后台确认留言由真人发送。为进行这项确认，Cloudflare 会处理您的 IP 地址、网站地址，以及有关您的浏览器和设备的技术信息。Cloudflare 还会将这些信息用于改进其机器人检测，详见 Cloudflare 的 {link}。</>,
    s2aContact: { strong: '合法利益（第6(1)(f)条）', body: '用于通过 Cloudflare Turnstile 确认经由我们联系表单发送的留言来自真人。我们的利益在于阻挡自动发送的垃圾信息，让真实留言能够送达；仅在您使用表单时才会进行确认。' },
    s7Turnstile: 'Cloudflare Turnstile：联系表单的垃圾信息防护（仅在您开始填写表单时）',
    s2aTitle: '2a. 处理的法律依据（通用数据保护条例第6条）',
    s2aIntro: '我们针对每一项处理活动依据以下法律依据进行处理：',
    s2aItems: [
      { strong: '同意（第6(1)(a)条）', body: '用于分析 cookie（Google Analytics 4）、GetYourGuide 合作伙伴脚本及其他非必要 cookie。您通过 cookie 横幅给予同意，并可随时撤回。' },
      { strong: '同意（第6(1)(a)条）', body: '用于电子简报订阅。您通过提交订阅表单给予同意，可随时通过取消订阅链接撤回。' },
      { strong: '合法利益（第6(1)(f)条）', body: '用于将您的同意选择保存在浏览器的 localStorage 中，以及用于防欺诈和安全日志。我们的利益是运营一个可正常使用的网站，并已与您的合理期望相平衡。' },
      { strong: '合法利益（第6(1)(f)条）', body: '用于联盟链接点击归因。我们的利益是获得编辑工作所应得的佣金；收集的数据极少（来源），您也可以选择不点击联盟链接。' },
      { strong: '合法利益（第6(1)(f)条）', body: '用于通过 Umami 进行不使用 cookie 的访客统计（第4节）。我们的利益在于了解哪些页面和表单有效；Umami 不会在您的设备上存储任何内容，也不会保留您的 IP 地址。' },
    ],
    s3Title: '3. Cookie',
    s3Intro: '我们的网站使用 cookie 以提升您的浏览体验并收集假名化分析数据。这些包括：',
    s3Items: [
      { strong: '必要存储', body: '网站正常运行所必需（您的同意选择，保存在浏览器的 localStorage 中，而非 cookie 中）。在您接受之前，本网站自身不会设置任何 cookie。' },
      { strong: '分析 cookie', body: 'Google Analytics 4 用于了解访客如何与本网站互动。以假名化方式收集。' },
      { strong: 'GetYourGuide cookie', body: '由 GetYourGuide 合作伙伴脚本设置，该脚本只有在您接受 cookie 后才会加载。用于统计活动小组件的展示和点击次数，并将预订归因于本网站。' },
    ],
    s3Tail: (cookieLink) => <>分析 cookie 和 GetYourGuide cookie 仅在您通过 cookie 横幅同意后才会设置。Umami 的访客统计（第4节）不使用 cookie。详情请参阅我们的 {cookieLink}。</>,
    s4Title: '4. Google Analytics 与 Umami',
    s4Body: '我们使用启用了 Consent Mode v2 的 Google Analytics 4。如果您拒绝 Cookie，则不会收集任何分析数据。如果您同意，使用数据（浏览的页面、停留时间、设备类型，以及国家和城市级别的位置）会发送给 Google。这些数据是假名化的：我们不会发送您的姓名、电子邮箱等可直接识别身份的信息，但 Cookie 中的随机标识符和您的 IP 地址属于 GDPR 所称的个人数据。',
    s4Umami: '我们还使用 Umami Cloud 统计页面浏览量、部分链接和按钮的点击（例如前往我们的姊妹网站或应用的链接）以及表单和工具的各个步骤，例如电子简报表单何时显示、何时开始填写、何时提交。Umami 不使用 cookie，也不会在您的设备上存储任何内容，因此无论您是否接受 cookie，它都会运行。它记录页面地址和标题、您来自的网站、浏览器、操作系统、设备类型、屏幕尺寸、语言以及大致位置（国家、地区和城市）。您的 IP 地址仅用于计算该位置和一个假名化的访问标识符，绝不会被存储。该标识符是一个哈希值，每月初更换。这些事件只记录点击或选择了什么、是哪个步骤（例如您打开的姊妹网站），以及在表单让您无法继续时对应的字段名称（例如“email”），绝不记录您输入的内容。',
    s4Partner: '此外，我们在不使用 cookie 的情况下，统计我们页面上的合作伙伴广告以及预订和合作伙伴链接被展示的次数（链接至少一半在屏幕上显示至少一秒）和被点击的次数、它们在屏幕上显示的时长，以及从出现到被点击经过了多少秒。我们会将这些总数报告给合作伙伴。每条记录只包含合作伙伴、展示位置、页面和网站、上述时间、您的浏览器、设备类型以及您的大致国家和网络运营商。我们不会存储您的 IP 地址，也不会在您的设备上存储任何内容，因此无论您是否接受 cookie，统计都会进行。法律依据是我们向合作伙伴展示其广告位效果的正当利益（第 6 条第 1 款 (f) 项）。',
    s5Title: '5. 电子简报',
    s5Body: (unsub) => <>如果您订阅了我们的电子简报，您的电子邮件地址将通过 Resend 和 Supabase 安全存储。我们电子简报中的链接会经过 Resend 的服务器，以便我们了解哪些链接被点击，每次点击都会关联到您的电子邮件地址。我们仅将这些信息用于改进电子简报，也不会追踪邮件是否被打开。您可以随时通过每封邮件中的链接或通过我们的{unsub}取消订阅。</>,
    s6Title: '6. 数据保留',
    s6Body: '分析数据在 Google Analytics 中保留14⁠个⁠月，在 Umami 中最多保留2⁠年。电子简报的电子邮件地址在您取消订阅前一直保留。',
    s7Title: '7. 第三方',
    s7Intro: '我们不会出售您的个人数据。作为运营的一部分，以下第三方服务会处理数据：',
    s7Items: [
      'Google Analytics：假名化使用分析',
      'Umami：不使用 cookie 的访客统计和表单步骤计数',
      'GetYourGuide：活动小组件与预订归因（仅在您接受 cookie 后）',
      'Resend：电子简报邮件发送',
      'Supabase：后端数据库服务',
      'Cloudflare：托管与 CDN',
    ],
    s8Title: '8. 广告',
    s8Body1: (siteName) => `本网站会展示第三方的广告和付费合作伙伴展示位。它们均有清晰标注，例如标有“广告”字样。点击后可能会将您重定向到拥有自身隐私政策的外部网站。${siteName} 不对外部广告主的数据处理做法负责。`,
    s8aTitle: '8a. 跨境数据传输',
    s8aIntro: '我们使用的若干第三方服务的总部或数据传输目的地位于欧洲经济区（EEA）以外，最常见的是美国：',
    s8aItems: [
      { strong: 'Google Analytics', body: '（Google LLC，美国）：受欧盟–美国数据隐私框架（DPF）保护。' },
      { strong: 'Umami', body: '（Umami Software, Inc.，美国；服务器位于美国和欧盟）：受标准合同条款（SCC）保护。' },
      { strong: 'Cloudflare', body: '（Cloudflare Inc.，美国）：受欧盟–美国数据隐私框架及标准合同条款（SCC）保护。' },
      { strong: 'Resend', body: '（Resend Inc.，美国）：受标准合同条款（SCC）保护。' },
      { strong: 'Supabase', body: '（Supabase Inc.，美国，亦可使用欧盟区域托管）：受标准合同条款（SCC）保护。' },
      { strong: 'GetYourGuide', body: '（GetYourGuide GmbH，德国）：位于欧洲经济区内。' },
    ],
    s8aTail: '在任何情形下，数据传输均通过欧盟委员会的充分性决定、欧盟–美国数据隐私框架或经欧盟委员会批准的标准合同条款进行保护。您可联系我们索取相应保护措施的副本。',
    s9Title: '9. 您在通用数据保护条例下的权利',
    s9Intro: '由于我们在芬兰运营并向欧盟访客提供服务，通用数据保护条例（GDPR）完全适用。您享有以下权利：',
    s9Items: [
      { strong: '访问权（第15条）', body: '请求获取我们持有的关于您个人数据的副本。' },
      { strong: '更正权（第16条）', body: '要求我们更正不准确或不完整的数据。' },
      { strong: '删除权/“被遗忘权”（第17条）', body: '在不存在压倒性保留理由时，要求我们删除您的数据。' },
      { strong: '限制处理权（第18条）', body: '在问题正在解决期间，要求我们暂停处理。' },
      { strong: '数据可携带权（第20条）', body: '以结构化、机器可读的格式获取您的数据。' },
      { strong: '反对权（第21条）', body: '反对基于合法利益的处理，包括直接营销。' },
      { strong: '撤回同意权', body: '可随时撤回，自撤回时刻起生效。' },
      { strong: '投诉权（第77条）', body: '向芬兰数据保护专员公署（Tietosuojavaltuutettu，tietosuoja.fi）或您在欧盟惯常居住地的监管机构投诉。' },
    ],
    s9Tail: (email) => <>如需行使上述任何权利，请通过 {email} 与我们联系。我们将在一个月内回复。</>,
    s10Title: '10. 自动化决策',
    s10Body: '我们不会进行 GDPR 第22条所述的、对您产生法律或类似重大影响的自动化决策、用户画像或其他相关处理。',
    s11Title: '11. 未成年人',
    s11Body: '本网站及我们的电子简报面向成年人。我们不会有意收集13岁以下儿童的数据（芬兰法律及通用数据保护条例规定的数字服务年龄门槛）。如果您认为某位儿童向我们提供了个人数据，请联系我们，我们将予以删除。',
    s12Title: '12. 本政策的变更',
    s12Body: '我们可能会不时更新本隐私政策。顶部的“最后更新”日期反映最新修订。重大变更将在主页上至少醒目展示14⁠天。',
    backToHome: '← 返回首页',
    cookiePolicy: 'Cookie 政策 →',
  },
  ko: {
    h1: '개인정보 처리방침',
    lastUpdated: '최종 업데이트: 2026년 12월',
    s1Title: '1. 관리자',
    s1Body: () => <>LaPeso Oy(ID 3309136-7), 핀란드. 이메일: <a href="mailto:info@laplandvibes.com" className="text-vibe-pink">info@laplandvibes.com</a></>,
    s2Title: '2. 수집하는 데이터',
    s2Body: '당사는 Google Analytics 4를 통해 가명 처리된 분석 데이터를, Umami를 통해 쿠키를 사용하지 않는 방문자 통계를 수집합니다. 뉴스레터를 구독하시면 귀하의 이메일 주소를 안전하게 보관합니다. 귀하가 당사에 직접 연락하시지 않는 한, 그 외의 식별 가능한 개인정보는 수집하지 않습니다.',
    s2Contact: (link) => <>당사 사이트의 문의 양식으로 메시지를 보내시면 귀하의 이름, 이메일 주소, 메시지가 이메일로 당사에 전달됩니다. 자동화된 스팸을 막기 위해 양식에는 Cloudflare Turnstile이 사용됩니다. Turnstile은 양식 작성을 시작하실 때에만 로드되며, 메시지를 사람이 보내는지 백그라운드에서 확인합니다. 이 확인을 위해 Cloudflare는 귀하의 IP 주소, 사이트 주소, 브라우저 및 기기에 관한 기술 정보를 처리합니다. Cloudflare는 이 정보를 봇 탐지 개선에도 사용하며, 자세한 내용은 Cloudflare의 {link}에 나와 있습니다.</>,
    s2aContact: { strong: '정당한 이익(제6조 제1항 (f))', body: 'Cloudflare Turnstile을 이용한 문의 양식 발신자 확인. 당사의 이익은 자동화된 스팸을 막아 실제 메시지가 당사에 전달되도록 하는 것이며, 확인은 귀하가 양식을 이용하실 때에만 이루어집니다.' },
    s7Turnstile: 'Cloudflare Turnstile: 문의 양식 스팸 방지(양식 작성을 시작하실 때에만)',
    s2aTitle: '2a. 처리의 법적 근거(GDPR 제6조)',
    s2aIntro: '당사는 각 처리 활동에 대해 다음 법적 근거에 의존합니다:',
    s2aItems: [
      { strong: '동의(제6조 제1항 (a))', body: '분석 쿠키(Google Analytics 4), GetYourGuide 파트너 스크립트 및 기타 비필수 쿠키. 쿠키 배너를 통해 동의하시며 언제든지 철회하실 수 있습니다.' },
      { strong: '동의(제6조 제1항 (a))', body: '뉴스레터 구독. 신청 양식 제출로 동의하시며 구독 해지 링크를 통해 언제든지 철회하실 수 있습니다.' },
      { strong: '정당한 이익(제6조 제1항 (f))', body: '브라우저의 localStorage에 귀하의 동의 선택 저장 및 사기 방지·보안 로그. 당사의 이익은 정상적으로 작동하는 웹사이트 운영이며, 귀하의 합리적 기대와 균형을 이룹니다.' },
      { strong: '정당한 이익(제6조 제1항 (f))', body: '제휴 링크 클릭 귀속. 당사의 이익은 콘텐츠를 통해 발생한 제휴 수수료를 받는 것이며 수집되는 데이터는 최소한(추천 출처)이고 제휴 링크를 클릭하지 않으시면 회피하실 수 있습니다.' },
      { strong: '정당한 이익(제6조 제1항 (f))', body: 'Umami를 이용한 쿠키 없는 방문자 통계(제4항). 당사의 이익은 어떤 페이지와 양식이 제대로 작동하는지 아는 것이며, Umami는 귀하의 기기에 아무것도 저장하지 않고 IP 주소도 보관하지 않습니다.' },
    ],
    s3Title: '3. 쿠키',
    s3Intro: '당사 웹사이트는 브라우징 경험 향상과 가명 처리된 분석 데이터 수집을 위해 쿠키를 사용합니다. 다음을 포함합니다:',
    s3Items: [
      { strong: '필수 저장 항목', body: '웹사이트의 정상 작동에 필요(쿠키가 아닌 브라우저의 localStorage에 저장되는 귀하의 동의 선택). 본 사이트는 귀하가 동의하시기 전에는 자체적으로 쿠키를 설정하지 않습니다.' },
      { strong: '분석 쿠키', body: 'Google Analytics 4가 방문자의 사이트 이용 방식을 이해하는 데 사용. 가명 처리되어 수집됩니다.' },
      { strong: 'GetYourGuide 쿠키', body: 'GetYourGuide 파트너 스크립트가 설정하며, 이 스크립트는 쿠키에 동의하신 후에만 불러옵니다. 액티비티 위젯의 노출 수와 클릭 수 집계 및 예약의 사이트 귀속에 사용됩니다.' },
    ],
    s3Tail: (cookieLink) => <>분석 쿠키와 GetYourGuide 쿠키는 쿠키 배너를 통한 동의 후에만 설정됩니다. Umami 방문자 통계(제4항)는 쿠키를 사용하지 않습니다. 자세한 내용은 당사의 {cookieLink}을 참조하십시오.</>,
    s4Title: '4. Google Analytics 및 Umami',
    s4Body: '당사는 Consent Mode v2를 적용한 Google Analytics 4를 사용합니다. 쿠키를 거부하시면 분석 데이터는 수집되지 않습니다. 동의하시면 이용 데이터(조회한 페이지, 체류 시간, 기기 유형, 국가 및 도시 단위의 위치)가 Google로 전송됩니다. 이 데이터는 가명 처리된 정보입니다. 이름이나 이메일 주소처럼 직접 신원을 알 수 있는 정보는 전송하지 않지만, 쿠키의 임의 식별자와 IP 주소는 GDPR상 개인정보에 해당합니다.',
    s4Umami: '또한 당사는 Umami Cloud를 사용해 페이지 조회수, 일부 링크와 버튼의 클릭(예: 자매 사이트나 앱으로 연결되는 링크), 양식과 도구의 각 단계(예: 뉴스레터 양식이 표시되거나, 작성이 시작되거나, 제출된 경우)를 집계합니다. Umami는 쿠키를 사용하지 않고 귀하의 기기에 아무것도 저장하지 않으므로, 쿠키 동의 여부와 관계없이 작동합니다. 페이지 주소와 제목, 유입 사이트, 브라우저, 운영체제, 기기 유형, 화면 크기, 언어, 대략적인 위치(국가, 지역, 도시)를 기록합니다. IP 주소는 이 위치와 가명 처리된 방문 식별자를 계산하는 데에만 사용되며 저장되지 않습니다. 이 식별자는 매월 초에 바뀌는 해시값입니다. 이러한 이벤트에는 무엇을 클릭하거나 선택했는지와 어떤 단계인지(예: 열어 본 자매 사이트), 그리고 양식에서 더 진행할 수 없었을 경우 해당 항목 이름(예: "email")만 기록되며, 입력한 내용은 기록되지 않습니다.',
    s4Partner: '또한 당사는 쿠키 없이, 사이트에 게재된 파트너 광고와 예약 및 파트너 링크가 표시된 횟수(링크의 절반 이상이 1초 이상 화면에 보인 경우)와 클릭된 횟수, 화면에 표시된 시간, 표시된 후 클릭까지 걸린 초 수를 집계합니다. 이 합계는 파트너에게 보고합니다. 각 기록에는 파트너, 게재 위치, 페이지와 사이트, 이 시간, 귀하의 브라우저, 기기 유형, 대략적인 국가와 통신사만 저장됩니다. 귀하의 IP 주소는 저장되지 않으며 귀하의 기기에도 아무것도 저장되지 않으므로, 쿠키 동의 여부와 관계없이 집계됩니다. 법적 근거는 파트너에게 게재 성과를 보여 주려는 당사의 정당한 이익(제6조 제1항 (f))입니다.',
    s5Title: '5. 뉴스레터',
    s5Body: (unsub) => <>뉴스레터를 구독하시면 귀하의 이메일 주소는 Resend와 Supabase를 통해 안전하게 보관됩니다. 당사 뉴스레터의 링크는 어떤 링크가 클릭되는지 확인할 수 있도록 Resend의 서버를 거치며, 각 클릭은 귀하의 이메일 주소와 연결되어 기록됩니다. 이 정보는 뉴스레터 개선에만 사용하며, 이메일 열람 여부는 추적하지 않습니다. 각 이메일의 링크 또는 당사의 {unsub}를 통해 언제든지 구독을 해지하실 수 있습니다.</>,
    s6Title: '6. 데이터 보관',
    s6Body: '분석 데이터는 Google Analytics에서 14개월간, Umami에서 최대 2년간 보관됩니다. 뉴스레터 이메일은 구독 해지 시까지 보관됩니다.',
    s7Title: '7. 제3자',
    s7Intro: '당사는 귀하의 개인정보를 판매하지 않습니다. 운영의 일환으로 다음 제3자 서비스가 데이터를 처리합니다:',
    s7Items: [
      'Google Analytics: 가명 처리된 이용 분석',
      'Umami: 쿠키를 사용하지 않는 방문자 통계 및 양식 단계 집계',
      'GetYourGuide: 액티비티 위젯 및 예약 귀속(쿠키 동의 후에만)',
      'Resend: 뉴스레터 이메일 발송',
      'Supabase: 백엔드 데이터베이스 서비스',
      'Cloudflare: 호스팅 및 CDN',
    ],
    s8Title: '8. 광고',
    s8Body1: (siteName) => `본 사이트는 제3자의 광고와 유료 파트너 게재를 표시합니다. 이는 "광고" 등의 라벨로 명확히 구분됩니다. 클릭하시면 자체 개인정보 처리방침을 가진 외부 사이트로 이동할 수 있습니다. ${siteName} 사이트는 외부 광고주의 데이터 처리 관행에 대해 책임지지 않습니다.`,
    s8aTitle: '8a. 국제 데이터 이전',
    s8aIntro: '당사가 이용하는 일부 제3자 서비스는 유럽경제지역(EEA) 외부, 주로 미국에 소재하거나 데이터를 이전합니다:',
    s8aItems: [
      { strong: 'Google Analytics', body: '(Google LLC, 미국): EU–미국 데이터 프라이버시 프레임워크(DPF) 적용.' },
      { strong: 'Umami', body: '(Umami Software, Inc., 미국; 서버는 미국과 EU에 위치): 표준계약조항(SCC) 적용.' },
      { strong: 'Cloudflare', body: '(Cloudflare Inc., 미국): EU–미국 데이터 프라이버시 프레임워크 및 표준계약조항(SCC) 적용.' },
      { strong: 'Resend', body: '(Resend Inc., 미국): 표준계약조항(SCC) 적용.' },
      { strong: 'Supabase', body: '(Supabase Inc., 미국, EU 지역 호스팅 가능): 표준계약조항(SCC) 적용.' },
      { strong: 'GetYourGuide', body: '(GetYourGuide GmbH, 독일): EEA 내.' },
    ],
    s8aTail: '각 경우에 이전은 적정성 결정, EU–미국 데이터 프라이버시 프레임워크 또는 유럽연합 집행위원회 승인 표준계약조항에 의해 보호됩니다. 해당 보호 조치의 사본은 당사에 문의하여 요청하실 수 있습니다.',
    s9Title: '9. GDPR에 따른 귀하의 권리',
    s9Intro: '당사는 핀란드에서 운영하며 유럽연합 방문자에게 서비스를 제공하므로 GDPR이 전면 적용됩니다. 귀하에게는 다음 권리가 있습니다:',
    s9Items: [
      { strong: '열람권(제15조)', body: '당사가 보유한 귀하의 개인정보 사본을 요청하실 수 있습니다.' },
      { strong: '정정권(제16조)', body: '부정확하거나 불완전한 데이터의 수정을 요청하실 수 있습니다.' },
      { strong: '삭제권 / "잊힐 권리"(제17조)', body: '우선하는 보관 사유가 없는 경우 데이터 삭제를 요청하실 수 있습니다.' },
      { strong: '처리 제한권(제18조)', body: '문제 해결 중에는 처리 일시 정지를 요청하실 수 있습니다.' },
      { strong: '데이터 이동권(제20조)', body: '구조화된 기계 판독 가능 형식으로 데이터를 받으실 수 있습니다.' },
      { strong: '반대권(제21조)', body: '직접 마케팅을 포함하여 정당한 이익에 근거한 처리에 반대하실 수 있습니다.' },
      { strong: '동의 철회권', body: '언제든지 철회하실 수 있으며, 철회 시점부터 효력이 발생합니다.' },
      { strong: '감독기관에 대한 불만 제기권(제77조)', body: '핀란드 개인정보 보호 옴부즈맨(Tietosuojavaltuutettu, tietosuoja.fi) 또는 EU 내 상시 거주지의 감독기관에 제기하실 수 있습니다.' },
    ],
    s9Tail: (email) => <>이 권리를 행사하시려면 {email} 주소로 연락하십시오. 한 달 이내에 답변드리겠습니다.</>,
    s10Title: '10. 자동화된 의사결정',
    s10Body: '당사는 GDPR 제22조의 의미에서 귀하에게 법적 또는 그에 준하는 중대한 영향을 미치는 자동화된 의사결정, 프로파일링 또는 기타 처리를 수행하지 않습니다.',
    s11Title: '11. 아동',
    s11Body: '본 사이트와 뉴스레터는 성인을 대상으로 합니다. 당사는 13세 미만 아동(핀란드 법률 및 GDPR의 디지털 서비스 연령 기준)으로부터 의도적으로 데이터를 수집하지 않습니다. 아동이 개인정보를 제공했다고 생각하시면 당사로 연락 주시면 삭제하겠습니다.',
    s12Title: '12. 본 정책의 변경',
    s12Body: '당사는 본 개인정보 처리방침을 수시로 업데이트할 수 있습니다. 상단의 "최종 업데이트" 날짜가 최신 개정을 반영합니다. 중대한 변경 사항은 홈페이지에 최소 14일간 표시됩니다.',
    backToHome: '← 홈으로 돌아가기',
    cookiePolicy: '쿠키 정책 →',
  },
  fr: {
    h1: 'Politique de Confidentialité',
    lastUpdated: 'Dernière mise à jour : décembre 2026',
    s1Title: '1. Responsable du traitement',
    s1Body: () => <>LaPeso Oy (n° 3309136-7), Finlande. Courriel : <a href="mailto:info@laplandvibes.com" className="text-vibe-pink">info@laplandvibes.com</a></>,
    s2Title: '2. Données que nous collectons',
    s2Body: 'Nous collectons des données analytiques pseudonymes via Google Analytics 4 et des statistiques de visite sans cookies via Umami. Si vous vous inscrivez à notre newsletter, nous stockons votre adresse e-mail en toute sécurité. Nous ne collectons aucune autre information personnelle identifiable, sauf si vous nous contactez directement.',
    s2Contact: (link) => <>Lorsque vous nous écrivez via un formulaire de contact de nos sites, nous recevons par e-mail votre nom, votre adresse e-mail et votre message. Pour écarter le spam automatisé, les formulaires utilisent Cloudflare Turnstile. Il ne se charge que lorsque vous commencez à remplir un formulaire et vérifie en arrière-plan que le message est envoyé par une personne. Pour cette vérification, Cloudflare traite votre adresse IP, l'adresse du site et des informations techniques sur votre navigateur et votre appareil. Cloudflare utilise aussi ces informations pour améliorer sa détection des robots, comme l'explique son {link}.</>,
    s2aContact: { strong: 'Intérêt légitime (Art. 6(1)(f))', body: 'pour vérifier avec Cloudflare Turnstile que les messages envoyés via nos formulaires de contact proviennent d\'une personne. Notre intérêt est d\'écarter le spam automatisé afin que les vrais messages nous parviennent ; la vérification n\'a lieu que lorsque vous utilisez un formulaire.' },
    s7Turnstile: 'Cloudflare Turnstile : protection anti-spam de nos formulaires de contact, uniquement lorsque vous commencez à remplir un formulaire',
    s2aTitle: '2a. Base légale du traitement (Art. 6 RGPD)',
    s2aIntro: 'Nous nous appuyons sur les bases légales suivantes pour chaque activité de traitement :',
    s2aItems: [
      { strong: 'Consentement (Art. 6(1)(a))', body: 'pour les cookies analytiques (Google Analytics 4), le script partenaire de GetYourGuide et autres cookies non essentiels. Vous donnez votre consentement via le bandeau de cookies et pouvez le retirer à tout moment.' },
      { strong: 'Consentement (Art. 6(1)(a))', body: 'pour l\'abonnement à la newsletter. Vous donnez votre consentement en soumettant le formulaire et pouvez le retirer à tout moment via le lien de désinscription.' },
      { strong: 'Intérêt légitime (Art. 6(1)(f))', body: 'pour l\'enregistrement de votre choix de consentement dans le localStorage de votre navigateur et pour les journaux de prévention de la fraude/sécurité. Notre intérêt est l\'exploitation d\'un site web fonctionnel ; cet intérêt est mis en balance avec vos attentes raisonnables.' },
      { strong: 'Intérêt légitime (Art. 6(1)(f))', body: 'pour l\'attribution des clics sur les liens d\'affiliation. Notre intérêt est de percevoir la commission éditoriale que nous avons gagnée ; les données collectées sont minimales (source de référence) et vous pouvez choisir de ne pas cliquer sur les liens d\'affiliation.' },
      { strong: 'Intérêt légitime (Art. 6(1)(f))', body: 'pour les statistiques de visite sans cookies avec Umami (section 4). Notre intérêt est de savoir quelles pages et quels formulaires fonctionnent ; Umami n\'enregistre rien sur votre appareil et ne conserve pas votre adresse IP.' },
    ],
    s3Title: '3. Cookies',
    s3Intro: 'Notre site utilise des cookies pour améliorer votre expérience de navigation et collecter des données analytiques pseudonymes. Cela comprend :',
    s3Items: [
      { strong: 'Stockage essentiel', body: 'nécessaire au bon fonctionnement du site (votre choix de consentement, enregistré dans le localStorage de votre navigateur et non dans un cookie). Le site lui-même ne dépose aucun cookie avant que vous les acceptiez.' },
      { strong: 'Cookies analytiques', body: 'utilisés par Google Analytics 4 pour comprendre l\'usage du site par les visiteurs. Collectés de manière pseudonyme.' },
      { strong: 'Cookies GetYourGuide', body: "déposés par le script partenaire de GetYourGuide, qui ne se charge qu'après votre acceptation des cookies. Ils comptent les affichages et les clics des widgets d'activités et attribuent les réservations au site." },
    ],
    s3Tail: (cookieLink) => <>Les cookies analytiques et les cookies GetYourGuide ne sont déposés qu'après votre consentement via le bandeau. Les statistiques de visite d'Umami (section 4) n'utilisent pas de cookies. Voir notre {cookieLink} pour plus de détails.</>,
    s4Title: '4. Google Analytics et Umami',
    s4Body: 'Nous utilisons Google Analytics 4 avec le Consent Mode v2. Si vous refusez les cookies, aucune donnée analytique n’est collectée. Si vous acceptez, des données d’usage (pages consultées, temps passé sur le site, type d’appareil et localisation au niveau du pays et de la ville) sont envoyées à Google. Ces données sont pseudonymes : nous n’envoyons ni nom, ni adresse e-mail, ni aucune autre donnée vous identifiant directement, mais l’identifiant aléatoire du cookie et votre adresse IP sont des données personnelles au sens du RGPD.',
    s4Umami: 'Nous utilisons aussi Umami Cloud pour compter les pages vues, les clics sur certains de nos liens et boutons (par exemple vers les autres sites de notre réseau ou notre application) et les étapes de nos formulaires et outils, par exemple lorsqu\'un formulaire de newsletter s\'affiche, est commencé ou est envoyé. Umami n\'utilise pas de cookies et n\'enregistre rien sur votre appareil ; il fonctionne donc que vous acceptiez les cookies ou non. Il enregistre l\'adresse et le titre de la page, le site d\'où vous venez, votre navigateur, votre système d\'exploitation, le type d\'appareil, la taille de l\'écran, la langue et la localisation approximative (pays, région et ville). Votre adresse IP sert uniquement à déterminer cette localisation et un identifiant de visite pseudonyme, et elle n\'est jamais conservée. L\'identifiant est un hachage qui change au début de chaque mois. Ces événements enregistrent seulement ce qui a été cliqué ou choisi et de quelle étape il s\'agit (par exemple le site du réseau que vous avez ouvert) et, si un formulaire vous bloque, le nom du champ (par exemple « email »), jamais ce que vous avez saisi.',
    s4Partner: 'Nous comptons également, sans cookies, combien de fois les publicités de nos partenaires et les liens de réservation et vers nos partenaires s\'affichent sur nos pages (au moins la moitié du lien à l\'écran pendant au moins une seconde) et sont cliqués, combien de temps ils sont restés visibles et combien de secondes se sont écoulées entre leur apparition et le clic. Nous communiquons ces totaux à nos partenaires. Chaque événement n\'enregistre que le partenaire, l\'emplacement, la page et le site, ces durées, votre navigateur, le type d\'appareil ainsi que votre pays approximatif et votre opérateur réseau. Votre adresse IP n\'est pas enregistrée et rien n\'est stocké sur votre appareil ; le comptage fonctionne donc que vous acceptiez les cookies ou non. La base juridique est notre intérêt légitime (art. 6, paragraphe 1, point f) à montrer à nos partenaires ce que leurs emplacements ont produit.',
    s5Title: '5. Newsletter',
    s5Body: (unsub) => <>Si vous vous inscrivez à notre newsletter, votre adresse e-mail est stockée en toute sécurité via Resend et Supabase. Les liens de nos newsletters passent par les serveurs de Resend afin que nous puissions voir sur quels liens vous cliquez, et chaque clic est associé à votre adresse e-mail. Nous utilisons ces informations uniquement pour améliorer la newsletter et ne suivons pas l'ouverture de nos e-mails. Vous pouvez vous désinscrire à tout moment via le lien dans chaque e-mail ou via notre {unsub}.</>,
    s6Title: '6. Conservation des données',
    s6Body: 'Les données analytiques sont conservées 14 mois dans Google Analytics et jusqu\'à 2 ans dans Umami. Les adresses e-mail de la newsletter sont conservées jusqu\'à votre désinscription.',
    s7Title: '7. Tiers',
    s7Intro: 'Nous ne vendons pas vos données personnelles. Les services tiers suivants traitent des données dans le cadre de notre activité :',
    s7Items: [
      'Google Analytics : analyse d\'usage pseudonyme',
      'Umami : statistiques de visite sans cookies et comptage des étapes des formulaires',
      "GetYourGuide : widgets d'activités et attribution des réservations, uniquement après votre acceptation des cookies",
      'Resend : envoi de la newsletter par e-mail',
      'Supabase : services de base de données back-end',
      'Cloudflare : hébergement et CDN',
    ],
    s8Title: '8. Publicité',
    s8Body1: (siteName) => `Ce site affiche des publicités et des emplacements partenaires payants de tiers. Ils sont clairement identifiés, par exemple par la mention « Annonce », « Publicité » ou « Partenaire ». Cliquer dessus peut vous rediriger vers des sites externes ayant leur propre politique de confidentialité. ${siteName} n'est pas responsable des pratiques en matière de données des annonceurs externes.`,
    s8aTitle: '8a. Transferts internationaux de données',
    s8aIntro: 'Plusieurs services tiers que nous utilisons sont établis hors de l\'Espace économique européen (EEE) ou y transfèrent des données, le plus souvent vers les États-Unis :',
    s8aItems: [
      { strong: 'Google Analytics', body: '(Google LLC, États-Unis) : couvert par le cadre de protection des données UE–États-Unis (DPF).' },
      { strong: 'Umami', body: '(Umami Software, Inc., États-Unis ; serveurs aux États-Unis et dans l\'UE) : couvert par les clauses contractuelles types.' },
      { strong: 'Cloudflare', body: '(Cloudflare Inc., États-Unis) : couvert par le cadre de protection des données UE–États-Unis et les clauses contractuelles types (CCT).' },
      { strong: 'Resend', body: '(Resend Inc., États-Unis) : couvert par les clauses contractuelles types.' },
      { strong: 'Supabase', body: '(Supabase Inc., États-Unis, hébergement région UE disponible) : couvert par les clauses contractuelles types.' },
      { strong: 'GetYourGuide', body: '(GetYourGuide GmbH, Allemagne) : au sein de l\'EEE.' },
    ],
    s8aTail: 'Dans chaque cas, le transfert est protégé par une décision d\'adéquation, le cadre de protection des données UE–États-Unis ou les clauses contractuelles types approuvées par la Commission européenne. Vous pouvez nous demander une copie des garanties applicables.',
    s9Title: '9. Vos droits au titre du RGPD',
    s9Intro: 'Comme nous opérons depuis la Finlande et servons des visiteurs de l\'Union européenne, le RGPD s\'applique pleinement. Vous disposez des droits suivants :',
    s9Items: [
      { strong: 'Droit d\'accès (Art. 15)', body: 'demander une copie des données personnelles que nous détenons à votre sujet.' },
      { strong: 'Droit de rectification (Art. 16)', body: 'demander la correction de données inexactes ou incomplètes.' },
      { strong: 'Droit à l\'effacement / « droit à l\'oubli » (Art. 17)', body: 'demander la suppression de vos données lorsqu\'aucune raison prépondérante ne justifie leur conservation.' },
      { strong: 'Droit à la limitation du traitement (Art. 18)', body: 'demander la suspension du traitement le temps qu\'une question soit résolue.' },
      { strong: 'Droit à la portabilité (Art. 20)', body: 'recevoir vos données dans un format structuré et lisible par machine.' },
      { strong: 'Droit d\'opposition (Art. 21)', body: 'vous opposer au traitement fondé sur l\'intérêt légitime, y compris le marketing direct.' },
      { strong: 'Droit de retirer le consentement', body: 'à tout moment, avec effet à compter du retrait.' },
      { strong: 'Droit de déposer une plainte (Art. 77)', body: 'auprès de la médiatrice finlandaise de la protection des données (Tietosuojavaltuutettu, tietosuoja.fi), de l\'autorité de contrôle de votre résidence habituelle dans l\'UE, ou de la CNIL en France (cnil.fr).' },
    ],
    s9Tail: (email) => <>Pour exercer l'un de ces droits, contactez-nous à {email}. Nous répondrons dans un délai d'un mois.</>,
    s10Title: '10. Décision automatisée',
    s10Body: 'Nous ne procédons à aucune décision automatisée, à aucun profilage ni à aucun autre traitement produisant des effets juridiques ou similaires importants à votre égard au sens de l\'article 22 du RGPD.',
    s11Title: '11. Enfants',
    s11Body: 'Ce site et notre newsletter s\'adressent à des adultes. Nous ne collectons pas sciemment de données auprès d\'enfants de moins de 13 ans (seuil d\'âge pour les services numériques selon le droit finlandais et le RGPD). Si vous pensez qu\'un enfant nous a transmis des données, contactez-nous, nous les supprimerons.',
    s12Title: '12. Modifications de la présente politique',
    s12Body: 'Nous pouvons mettre à jour la présente Politique de Confidentialité ponctuellement. La date « Dernière mise à jour » en haut reflète la révision la plus récente. Les modifications substantielles seront signalées en page d\'accueil pendant au moins 14 jours.',
    backToHome: '← Retour à l\'accueil',
    cookiePolicy: 'Politique de Cookies →',
  },
  it: {
    h1: 'Informativa sulla Privacy',
    lastUpdated: 'Ultimo aggiornamento: dicembre 2026',
    s1Title: '1. Titolare del trattamento',
    s1Body: () => <>LaPeso Oy (ID 3309136-7), Finlandia. Email: <a href="mailto:info@laplandvibes.com" className="text-vibe-pink">info@laplandvibes.com</a></>,
    s2Title: '2. Dati che raccogliamo',
    s2Body: 'Raccogliamo dati analitici pseudonimi tramite Google Analytics 4 e statistiche di visita senza cookie tramite Umami. Se Lei si iscrive alla nostra newsletter, conserviamo il Suo indirizzo email in modo sicuro. Non raccogliamo altre informazioni personali identificabili, salvo Lei ci contatti direttamente.',
    s2Contact: (link) => <>Quando Lei ci scrive tramite un modulo di contatto dei nostri siti, riceviamo via email il Suo nome, il Suo indirizzo email e il Suo messaggio. Per tenere lontano lo spam automatico, i moduli usano Cloudflare Turnstile. Si carica solo quando Lei inizia a compilare un modulo e verifica in background che il messaggio sia inviato da una persona. Per questa verifica Cloudflare tratta il Suo indirizzo IP, l'indirizzo del sito e informazioni tecniche sul Suo browser e sul Suo dispositivo. Cloudflare usa queste informazioni anche per migliorare il proprio rilevamento dei bot, come descritto nel suo {link}.</>,
    s2aContact: { strong: 'Legittimo interesse (Art. 6(1)(f))', body: 'per verificare con Cloudflare Turnstile che i messaggi inviati tramite i nostri moduli di contatto provengano da una persona. Il nostro interesse è tenere lontano lo spam automatico, così che i messaggi reali ci raggiungano; la verifica avviene solo quando Lei usa un modulo.' },
    s7Turnstile: 'Cloudflare Turnstile: protezione antispam dei nostri moduli di contatto, solo quando Lei inizia a compilare un modulo',
    s2aTitle: '2a. Base giuridica del trattamento (Art. 6 GDPR)',
    s2aIntro: 'Ci basiamo sulle seguenti basi giuridiche per ciascuna attività di trattamento:',
    s2aItems: [
      { strong: 'Consenso (Art. 6(1)(a))', body: 'per i cookie analitici (Google Analytics 4), lo script partner di GetYourGuide e altri cookie non essenziali. Lei presta il consenso tramite il banner dei cookie e può ritirarlo in qualsiasi momento.' },
      { strong: 'Consenso (Art. 6(1)(a))', body: 'per l\'iscrizione alla newsletter. Lei presta il consenso inviando il modulo di iscrizione e può ritirarlo in qualsiasi momento tramite il link di disiscrizione.' },
      { strong: 'Legittimo interesse (Art. 6(1)(f))', body: 'per la memorizzazione della Sua scelta di consenso nel localStorage del Suo browser e per i registri di prevenzione frodi/sicurezza. Il nostro interesse è l\'esercizio di un sito web funzionante; tale interesse è bilanciato con le Sue ragionevoli aspettative.' },
      { strong: 'Legittimo interesse (Art. 6(1)(f))', body: 'per l\'attribuzione dei clic sui link di affiliazione. Il nostro interesse è ricevere la commissione editoriale guadagnata; i dati raccolti sono minimi (fonte di riferimento) e Lei può scegliere di non cliccare sui link di affiliazione.' },
      { strong: 'Legittimo interesse (Art. 6(1)(f))', body: 'per le statistiche di visita senza cookie con Umami (sezione 4). Il nostro interesse è sapere quali pagine e moduli funzionano; Umami non salva nulla sul Suo dispositivo e non conserva il Suo indirizzo IP.' },
    ],
    s3Title: '3. Cookie',
    s3Intro: 'Il nostro sito utilizza cookie per migliorare la Sua esperienza di navigazione e raccogliere dati analitici pseudonimi. Tra questi:',
    s3Items: [
      { strong: 'Archiviazione essenziale', body: 'necessaria al corretto funzionamento del sito (la Sua scelta di consenso, salvata nel localStorage del Suo browser e non in un cookie). Il sito stesso non imposta alcun cookie prima che Lei li accetti.' },
      { strong: 'Cookie analitici', body: 'utilizzati da Google Analytics 4 per comprendere come i visitatori interagiscono con il sito. Raccolti in forma pseudonima.' },
      { strong: 'Cookie di GetYourGuide', body: 'impostati dallo script partner di GetYourGuide, che si carica solo dopo che Lei ha accettato i cookie. Contano le visualizzazioni e i clic dei widget delle attività e attribuiscono le prenotazioni al sito.' },
    ],
    s3Tail: (cookieLink) => <>I cookie analitici e quelli di GetYourGuide vengono impostati solo dopo il Suo consenso tramite il banner. Le statistiche di visita di Umami (sezione 4) non usano cookie. Per dettagli completi, consulti la nostra {cookieLink}.</>,
    s4Title: '4. Google Analytics e Umami',
    s4Body: 'Utilizziamo Google Analytics 4 con Consent Mode v2. Se Lei rifiuta i cookie, non viene raccolto alcun dato analitico. Se accetta, a Google vengono inviati dati di utilizzo (pagine visitate, tempo di permanenza, tipo di dispositivo e posizione a livello di paese e città). I dati sono pseudonimi: non inviamo il Suo nome, l’indirizzo e-mail né altri dati che La identifichino direttamente, ma l’identificatore casuale del cookie e il Suo indirizzo IP sono dati personali ai sensi del GDPR.',
    s4Umami: 'Utilizziamo inoltre Umami Cloud per contare le visualizzazioni di pagina, i clic su alcuni dei nostri link e pulsanti (ad esempio verso i nostri siti gemelli o la nostra app) e i passaggi dei nostri moduli e strumenti, ad esempio quando un modulo della newsletter viene mostrato, iniziato o inviato. Umami non usa cookie e non salva nulla sul Suo dispositivo, quindi funziona sia che Lei accetti i cookie sia che non li accetti. Registra indirizzo e titolo della pagina, il sito da cui proviene, il browser, il sistema operativo, il tipo di dispositivo, le dimensioni dello schermo, la lingua e la posizione approssimativa (paese, regione e città). Il Suo indirizzo IP viene usato solo per ricavare tale posizione e un identificativo pseudonimo della visita, e non viene mai memorizzato. L\'identificativo è un hash che cambia all\'inizio di ogni mese. Questi eventi registrano solo che cosa è stato cliccato o scelto e di quale passaggio si tratta (ad esempio il sito gemello che ha aperto) e, se un modulo La blocca, il nome del campo (ad esempio «email»), mai ciò che ha scritto.',
    s4Partner: 'Contiamo inoltre, senza cookie, quante volte le pubblicità dei partner e i link di prenotazione e verso i partner presenti nelle nostre pagine vengono mostrati (almeno metà del link sullo schermo per almeno un secondo) e cliccati, per quanto tempo sono rimasti visibili e quanti secondi sono trascorsi dalla loro comparsa al clic. Comunichiamo questi totali ai nostri partner. Ogni evento registra soltanto il partner, la posizione, la pagina e il sito, questi tempi, il Suo browser, il tipo di dispositivo, il paese approssimativo e l\'operatore di rete. Il Suo indirizzo IP non viene salvato e sul Suo dispositivo non viene salvato nulla, quindi il conteggio funziona sia che Lei accetti i cookie sia che non li accetti. La base giuridica è il nostro legittimo interesse (art. 6, par. 1, lett. f) a mostrare ai nostri partner che cosa hanno ottenuto i loro spazi.',
    s5Title: '5. Newsletter',
    s5Body: (unsub) => <>Se Lei si iscrive alla nostra newsletter, il Suo indirizzo email viene conservato in modo sicuro tramite Resend e Supabase. I link delle nostre newsletter passano attraverso i server di Resend affinché possiamo sapere quali link vengono cliccati, e ogni clic viene associato al Suo indirizzo email. Utilizziamo queste informazioni esclusivamente per migliorare la newsletter e non monitoriamo l'apertura delle email. Può disiscriversi in qualsiasi momento tramite il link presente in ogni email o tramite la nostra {unsub}.</>,
    s6Title: '6. Conservazione dei dati',
    s6Body: 'I dati analitici sono conservati per 14 mesi in Google Analytics e fino a 2 anni in Umami. Gli indirizzi email della newsletter sono conservati fino alla disiscrizione.',
    s7Title: '7. Terzi',
    s7Intro: 'Non vendiamo i Suoi dati personali. I seguenti servizi di terze parti trattano dati nell’ambito delle nostre operazioni:',
    s7Items: [
      'Google Analytics: analisi pseudonima dell\'utilizzo',
      'Umami: statistiche di visita senza cookie e conteggio dei passaggi dei moduli',
      'GetYourGuide: widget delle attività e attribuzione delle prenotazioni, solo dopo che Lei ha accettato i cookie',
      'Resend: invio della newsletter via email',
      'Supabase: servizi di database back-end',
      'Cloudflare: hosting e CDN',
    ],
    s8Title: '8. Pubblicità',
    s8Body1: (siteName) => `Questo sito mostra annunci di terze parti e spazi a pagamento dei partner. Sono chiaramente contrassegnati, ad esempio con l'etichetta "Annuncio", "Pubblicità" o "Partner". Facendo clic su di essi, Lei può essere reindirizzato a siti esterni con proprie informative sulla privacy. ${siteName} non è responsabile delle pratiche sui dati degli inserzionisti esterni.`,
    s8aTitle: '8a. Trasferimenti internazionali di dati',
    s8aIntro: 'Diversi servizi terzi che utilizziamo hanno sede o trasferiscono dati fuori dallo Spazio Economico Europeo (SEE), per lo più negli Stati Uniti:',
    s8aItems: [
      { strong: 'Google Analytics', body: '(Google LLC, USA): coperto dall\'EU–US Data Privacy Framework (DPF).' },
      { strong: 'Umami', body: '(Umami Software, Inc., USA; server negli USA e nell\'UE): coperto dalle clausole contrattuali tipo.' },
      { strong: 'Cloudflare', body: '(Cloudflare Inc., USA): coperto dall\'EU–US Data Privacy Framework e dalle clausole contrattuali tipo (SCC).' },
      { strong: 'Resend', body: '(Resend Inc., USA): coperto dalle clausole contrattuali tipo.' },
      { strong: 'Supabase', body: '(Supabase Inc., USA, con hosting in regione UE disponibile): coperto dalle clausole contrattuali tipo.' },
      { strong: 'GetYourGuide', body: '(GetYourGuide GmbH, Germania): all\'interno del SEE.' },
    ],
    s8aTail: 'In ogni caso, il trasferimento è protetto da una decisione di adeguatezza, dall\'EU–US Data Privacy Framework o da clausole contrattuali tipo approvate dalla Commissione europea. Può richiedere una copia delle garanzie applicabili contattandoci.',
    s9Title: '9. I Suoi diritti ai sensi del GDPR',
    s9Intro: 'Poiché operiamo dalla Finlandia e serviamo visitatori dell\'Unione europea, il GDPR si applica integralmente. Lei ha i seguenti diritti:',
    s9Items: [
      { strong: 'Diritto di accesso (Art. 15)', body: 'richiedere una copia dei dati personali che La riguardano.' },
      { strong: 'Diritto di rettifica (Art. 16)', body: 'chiedere la correzione di dati inesatti o incompleti.' },
      { strong: 'Diritto alla cancellazione / "diritto all\'oblio" (Art. 17)', body: 'chiedere la cancellazione dei Suoi dati quando non vi sia un motivo prevalente per conservarli.' },
      { strong: 'Diritto alla limitazione del trattamento (Art. 18)', body: 'chiedere la sospensione del trattamento in attesa di chiarimenti.' },
      { strong: 'Diritto alla portabilità (Art. 20)', body: 'ricevere i Suoi dati in un formato strutturato e leggibile da macchina.' },
      { strong: 'Diritto di opposizione (Art. 21)', body: 'opporsi al trattamento basato sul legittimo interesse, incluso il marketing diretto.' },
      { strong: 'Diritto di revocare il consenso', body: 'in qualsiasi momento, con effetto dal momento della revoca.' },
      { strong: 'Diritto di reclamo (Art. 77)', body: 'al Garante finlandese per la protezione dei dati (Tietosuojavaltuutettu, tietosuoja.fi), all\'autorità di controllo della Sua residenza abituale nell\'UE, oppure al Garante per la protezione dei dati personali in Italia (garanteprivacy.it).' },
    ],
    s9Tail: (email) => <>Per esercitare uno qualsiasi di questi diritti, ci contatti a {email}. Risponderemo entro un mese.</>,
    s10Title: '10. Decisioni automatizzate',
    s10Body: 'Non effettuiamo decisioni automatizzate, profilazione o altri trattamenti che producano effetti giuridici o similmente significativi nei Suoi confronti, ai sensi dell\'art. 22 GDPR.',
    s11Title: '11. Minori',
    s11Body: 'Questo sito e la nostra newsletter sono destinati a persone adulte. Non raccogliamo consapevolmente dati da minori di 13 anni (soglia di età per i servizi digitali secondo la legge finlandese e il GDPR). Se ritiene che un minore ci abbia fornito dati personali, ci contatti e provvederemo alla cancellazione.',
    s12Title: '12. Modifiche alla presente informativa',
    s12Body: 'Possiamo aggiornare la presente Informativa sulla Privacy periodicamente. La data di "Ultimo aggiornamento" in alto riflette la revisione più recente. Le modifiche sostanziali saranno segnalate nella home page per almeno 14 giorni.',
    backToHome: '← Torna alla home',
    cookiePolicy: 'Informativa sui Cookie →',
  },
  nl: {
    h1: 'Privacybeleid',
    lastUpdated: 'Laatst bijgewerkt: december 2026',
    s1Title: '1. Verwerkingsverantwoordelijke',
    s1Body: () => <>LaPeso Oy (ondernemingsnummer 3309136-7), Finland. E-mail: <a href="mailto:info@laplandvibes.com" className="text-vibe-pink">info@laplandvibes.com</a></>,
    s2Title: '2. Welke gegevens wij verzamelen',
    s2Body: 'Wij verzamelen gepseudonimiseerde analysegegevens via Google Analytics 4 en bezoekersstatistieken zonder cookies via Umami. Als u zich abonneert op onze nieuwsbrief, slaan wij uw e-mailadres veilig op. Wij verzamelen geen andere identificeerbare persoonsgegevens, tenzij u rechtstreeks contact met ons opneemt.',
    s2Contact: (link) => <>Als u ons via een contactformulier op onze sites een bericht stuurt, ontvangen wij uw naam, uw e-mailadres en uw bericht per e-mail. Om geautomatiseerde spam te weren, gebruiken de formulieren Cloudflare Turnstile. Dit wordt pas geladen wanneer u begint met het invullen van een formulier en controleert op de achtergrond of het bericht door een persoon wordt verstuurd. Voor deze controle verwerkt Cloudflare uw IP-adres, het adres van de site en technische gegevens over uw browser en apparaat. Cloudflare gebruikt deze gegevens ook om de eigen botdetectie te verbeteren, zoals beschreven in het {link} van Cloudflare.</>,
    s2aContact: { strong: 'Gerechtvaardigd belang (Art. 6(1)(f))', body: 'om met Cloudflare Turnstile te controleren of berichten via onze contactformulieren van een persoon afkomstig zijn. Ons belang is geautomatiseerde spam te weren, zodat echte berichten ons bereiken; de controle vindt alleen plaats wanneer u een formulier gebruikt.' },
    s7Turnstile: 'Cloudflare Turnstile: spambescherming voor onze contactformulieren, pas wanneer u begint met het invullen van een formulier',
    s2aTitle: '2a. Rechtsgrondslag voor verwerking (Art. 6 AVG)',
    s2aIntro: 'Wij baseren ons op de volgende rechtsgrondslagen voor elke verwerkingsactiviteit:',
    s2aItems: [
      { strong: 'Toestemming (Art. 6(1)(a))', body: 'voor analysecookies (Google Analytics 4), het partnerscript van GetYourGuide en andere niet-essentiële cookies. U geeft toestemming via de cookiebanner en kunt deze op elk moment intrekken.' },
      { strong: 'Toestemming (Art. 6(1)(a))', body: 'voor het abonnement op de nieuwsbrief. U geeft toestemming door het inschrijfformulier in te dienen en kunt deze op elk moment intrekken via de afmeldlink.' },
      { strong: 'Gerechtvaardigd belang (Art. 6(1)(f))', body: 'voor de opslag van uw toestemmingskeuze in de localStorage van uw browser en voor fraudepreventie/beveiligingslogs. Ons belang is het exploiteren van een werkende website; dit belang is afgewogen tegen uw redelijke verwachtingen.' },
      { strong: 'Gerechtvaardigd belang (Art. 6(1)(f))', body: 'voor de toewijzing van klikken op affiliatelinks. Ons belang is het ontvangen van de redactioneel verdiende commissie; de verzamelde gegevens zijn minimaal (verwijzingsbron) en u kunt ervoor kiezen geen affiliatelinks aan te klikken.' },
      { strong: 'Gerechtvaardigd belang (Art. 6(1)(f))', body: 'voor bezoekersstatistieken zonder cookies met Umami (sectie 4). Ons belang is weten welke pagina\'s en formulieren werken; Umami slaat niets op uw apparaat op en bewaart uw IP-adres niet.' },
    ],
    s3Title: '3. Cookies',
    s3Intro: 'Onze website gebruikt cookies om uw surfervaring te verbeteren en gepseudonimiseerde analysegegevens te verzamelen. Deze omvatten:',
    s3Items: [
      { strong: 'Essentiële opslag', body: 'vereist voor de juiste werking van de website (uw toestemmingskeuze, opgeslagen in de localStorage van uw browser en niet in een cookie). De site zelf plaatst geen cookies voordat u ze accepteert.' },
      { strong: 'Analysecookies', body: 'gebruikt door Google Analytics 4 om te begrijpen hoe bezoekers onze site gebruiken. Gepseudonimiseerd verzameld.' },
      { strong: 'GetYourGuide-cookies', body: 'geplaatst door het partnerscript van GetYourGuide, dat pas wordt geladen nadat u cookies heeft geaccepteerd. Ze tellen weergaven van en klikken op de activiteitenwidgets en wijzen boekingen toe aan de site.' },
    ],
    s3Tail: (cookieLink) => <>Analysecookies en GetYourGuide-cookies worden pas geplaatst nadat u toestemming heeft gegeven via de cookiebanner. De bezoekersstatistieken van Umami (sectie 4) gebruiken geen cookies. Zie ons {cookieLink} voor volledige details.</>,
    s4Title: '4. Google Analytics en Umami',
    s4Body: 'We gebruiken Google Analytics 4 met Consent Mode v2. Als u cookies weigert, worden er geen analysegegevens verzameld. Als u accepteert, worden gebruiksgegevens (bekeken pagina’s, tijd op de site, apparaattype en locatie op land- en stadsniveau) naar Google gestuurd. De gegevens zijn gepseudonimiseerd: we sturen geen naam, e-mailadres of andere direct identificerende gegevens, maar de willekeurige cookie-identificatie en uw IP-adres zijn persoonsgegevens volgens de AVG.',
    s4Umami: 'Daarnaast gebruiken wij Umami Cloud om paginaweergaven, klikken op sommige van onze links en knoppen (bijvoorbeeld naar onze zustersites of onze app) en de stappen van onze formulieren en hulpmiddelen te tellen, bijvoorbeeld wanneer een nieuwsbriefformulier wordt getoond, ingevuld of verzonden. Umami gebruikt geen cookies en slaat niets op uw apparaat op, dus het werkt ongeacht of u cookies accepteert. Het registreert het adres en de titel van de pagina, de site waar u vandaan komt, uw browser, besturingssysteem, apparaattype, schermformaat, taal en globale locatie (land, regio en stad). Uw IP-adres wordt alleen gebruikt om die locatie en een gepseudonimiseerde bezoek-ID te berekenen en wordt nooit opgeslagen. De ID is een hash die aan het begin van elke maand verandert. Deze gebeurtenissen registreren alleen waarop is geklikt of wat is gekozen en om welke stap het gaat (bijvoorbeeld de zustersite die u hebt geopend) en, als een formulier u tegenhoudt, de naam van het veld (bijvoorbeeld "email"), nooit wat u hebt ingevuld.',
    s4Partner: 'Daarnaast tellen wij zonder cookies hoe vaak de advertenties van onze partners en de boekings- en partnerlinks op onze pagina\'s worden getoond (minstens de helft van de link minstens één seconde in beeld) en aangeklikt, hoe lang ze in beeld waren en hoeveel seconden er verstreken tussen hun verschijnen en de klik. Deze totalen rapporteren wij aan onze partners. Elke gebeurtenis legt alleen de partner, de plaatsing, de pagina en site, deze tijden, uw browser, het apparaattype en uw globale land en netwerkprovider vast. Uw IP-adres wordt niet opgeslagen en er wordt niets op uw apparaat opgeslagen, dus de telling werkt ongeacht of u cookies accepteert. De rechtsgrond is ons gerechtvaardigd belang (art. 6, lid 1, onder f AVG) om onze partners te laten zien wat hun plaatsingen hebben opgeleverd.',
    s5Title: '5. Nieuwsbrief',
    s5Body: (unsub) => <>Als u zich abonneert op onze nieuwsbrief, wordt uw e-mailadres veilig opgeslagen via Resend en Supabase. De links in onze nieuwsbrieven lopen via de servers van Resend, zodat wij kunnen zien op welke links wordt geklikt, en elke klik wordt aan uw e-mailadres gekoppeld. Wij gebruiken deze gegevens alleen om de nieuwsbrief te verbeteren en houden niet bij of onze e-mails worden geopend. U kunt zich op elk moment afmelden via de link in elke e-mail of via onze {unsub}.</>,
    s6Title: '6. Bewaartermijn',
    s6Body: 'Analysegegevens worden 14 maanden bewaard in Google Analytics en maximaal 2 jaar in Umami. Nieuwsbrief-e-mailadressen worden bewaard totdat u zich afmeldt.',
    s7Title: '7. Derden',
    s7Intro: 'Wij verkopen uw persoonsgegevens niet. De volgende externe diensten verwerken gegevens als onderdeel van onze activiteiten:',
    s7Items: [
      'Google Analytics: gepseudonimiseerde gebruiksanalyse',
      'Umami: bezoekersstatistieken zonder cookies en telling van formulierstappen',
      'GetYourGuide: activiteitenwidgets en toewijzing van boekingen, pas nadat u cookies heeft geaccepteerd',
      'Resend: verzending van de nieuwsbrief via e-mail',
      'Supabase: back-end databasediensten',
      'Cloudflare: hosting en CDN',
    ],
    s8Title: '8. Advertenties',
    s8Body1: (siteName) => `Deze site toont advertenties en betaalde partnerplaatsingen van derden. Ze zijn duidelijk aangeduid, bijvoorbeeld met de markering "Advertentie" of "Partner". Als u erop klikt, kunt u worden doorverwezen naar externe websites met hun eigen privacybeleid. ${siteName} is niet verantwoordelijk voor de gegevenspraktijken van externe adverteerders.`,
    s8aTitle: '8a. Internationale gegevensoverdrachten',
    s8aIntro: 'Verschillende externe diensten die wij gebruiken zijn gevestigd in of dragen gegevens over naar landen buiten de Europese Economische Ruimte (EER), meestal de Verenigde Staten:',
    s8aItems: [
      { strong: 'Google Analytics', body: '(Google LLC, VS): gedekt door het EU–US Data Privacy Framework (DPF).' },
      { strong: 'Umami', body: '(Umami Software, Inc., VS; servers in de VS en de EU): gedekt door de standaardcontractbepalingen.' },
      { strong: 'Cloudflare', body: '(Cloudflare Inc., VS): gedekt door het EU–US Data Privacy Framework en de standaardcontractbepalingen (SCC).' },
      { strong: 'Resend', body: '(Resend Inc., VS): gedekt door de standaardcontractbepalingen.' },
      { strong: 'Supabase', body: '(Supabase Inc., VS, met EU-regio-hosting beschikbaar): gedekt door de standaardcontractbepalingen.' },
      { strong: 'GetYourGuide', body: '(GetYourGuide GmbH, Duitsland): binnen de EER.' },
    ],
    s8aTail: 'In elk geval wordt de overdracht beschermd door een adequaatheidsbesluit, het EU–US Data Privacy Framework of door de Europese Commissie goedgekeurde standaardcontractbepalingen. U kunt een kopie van de relevante waarborgen opvragen door contact met ons op te nemen.',
    s9Title: '9. Uw rechten onder de AVG',
    s9Intro: 'Omdat wij vanuit Finland opereren en bezoekers uit de Europese Unie bedienen, is de AVG (GDPR) volledig van toepassing. U heeft de volgende rechten:',
    s9Items: [
      { strong: 'Recht op inzage (Art. 15)', body: 'een kopie opvragen van de persoonsgegevens die wij over u bewaren.' },
      { strong: 'Recht op rectificatie (Art. 16)', body: 'ons vragen onjuiste of onvolledige gegevens te corrigeren.' },
      { strong: 'Recht op wissen / "recht om vergeten te worden" (Art. 17)', body: 'ons vragen uw gegevens te wissen wanneer er geen zwaarwegende reden is om deze te bewaren.' },
      { strong: 'Recht op beperking van de verwerking (Art. 18)', body: 'ons vragen de verwerking te pauzeren terwijl een kwestie wordt opgelost.' },
      { strong: 'Recht op gegevensoverdraagbaarheid (Art. 20)', body: 'uw gegevens ontvangen in een gestructureerd, machineleesbaar formaat.' },
      { strong: 'Recht van bezwaar (Art. 21)', body: 'bezwaar maken tegen verwerking op basis van gerechtvaardigd belang, inclusief direct marketing.' },
      { strong: 'Recht om toestemming in te trekken', body: 'op elk moment, met ingang van het moment van intrekking.' },
      { strong: 'Recht om een klacht in te dienen (Art. 77)', body: 'bij de Finse Autoriteit Persoonsgegevens (Tietosuojavaltuutettu) op tietosuoja.fi, bij de toezichthouder van uw gebruikelijke verblijfplaats in de EU, of bij de Autoriteit Persoonsgegevens in Nederland (autoriteitpersoonsgegevens.nl).' },
    ],
    s9Tail: (email) => <>Om een van deze rechten uit te oefenen, neemt u contact met ons op via {email}. Wij reageren binnen één maand.</>,
    s10Title: '10. Geautomatiseerde besluitvorming',
    s10Body: 'Wij verrichten geen geautomatiseerde besluitvorming, profilering of enige andere verwerking die rechtsgevolgen of soortgelijk significante gevolgen voor u heeft in de zin van artikel 22 AVG.',
    s11Title: '11. Kinderen',
    s11Body: 'Deze site en onze nieuwsbrief zijn bedoeld voor volwassenen. Wij verzamelen niet bewust gegevens van kinderen jonger dan 13 jaar (leeftijdsgrens voor digitale diensten volgens de Finse wet en de AVG). Als u denkt dat een kind ons persoonsgegevens heeft verstrekt, neem dan contact met ons op en wij verwijderen deze.',
    s12Title: '12. Wijzigingen in dit beleid',
    s12Body: 'Wij kunnen dit privacybeleid van tijd tot tijd bijwerken. De datum "Laatst bijgewerkt" bovenaan weerspiegelt de meest recente herziening. Belangrijke wijzigingen worden ten minste 14 dagen op de homepage gemarkeerd.',
    backToHome: '← Terug naar home',
    cookiePolicy: 'Cookiebeleid →',
  },
  sv: {
    h1: 'Integritetspolicy',
    lastUpdated: 'Senast uppdaterad: december 2026',
    s1Title: '1. Personuppgiftsansvarig',
    s1Body: () => <>LaPeso Oy (FO-nummer 3309136-7), Finland. E-post: <a href="mailto:info@laplandvibes.com" className="text-vibe-pink">info@laplandvibes.com</a></>,
    s2Title: '2. Uppgifter vi samlar in',
    s2Body: 'Vi samlar in pseudonym analysdata via Google Analytics 4 och besöksstatistik utan cookies via Umami. Om du prenumererar på vårt nyhetsbrev lagrar vi din e-postadress säkert. Vi samlar inte in några andra personuppgifter som kan identifiera dig, om du inte kontaktar oss direkt.',
    s2Contact: (link) => <>När du skickar ett meddelande via ett kontaktformulär på våra webbplatser får vi ditt namn, din e-postadress och ditt meddelande via e-post. För att stoppa automatiserad skräppost använder formulären Cloudflare Turnstile. Det laddas först när du börjar fylla i ett formulär och kontrollerar i bakgrunden att meddelandet skickas av en människa. För kontrollen behandlar Cloudflare din IP-adress, webbplatsens adress och teknisk information om din webbläsare och enhet. Cloudflare använder också informationen för att förbättra sin botdetektering, enligt Cloudflares {link}.</>,
    s2aContact: { strong: 'Berättigat intresse (artikel 6.1 f)', body: 'för att med Cloudflare Turnstile kontrollera att meddelanden via våra kontaktformulär kommer från en människa. Vårt intresse är att hålla automatiserad skräppost borta så att riktiga meddelanden når oss; kontrollen görs bara när du använder ett formulär.' },
    s7Turnstile: 'Cloudflare Turnstile: skydd mot skräppost i våra kontaktformulär, först när du börjar fylla i ett formulär',
    s2aTitle: '2a. Rättslig grund för behandling (GDPR artikel 6)',
    s2aIntro: 'Vi grundar varje behandlingsaktivitet på följande rättsliga grunder:',
    s2aItems: [
      { strong: 'Samtycke (artikel 6.1 a)', body: 'för analyscookies (Google Analytics 4), GetYourGuides partnerskript och andra icke nödvändiga cookies. Du lämnar samtycke via cookiebannern och kan när som helst återkalla det.' },
      { strong: 'Samtycke (artikel 6.1 a)', body: 'för prenumeration på nyhetsbrevet. Du lämnar samtycke genom att skicka in anmälningsformuläret och kan när som helst återkalla det via avregistreringslänken.' },
      { strong: 'Berättigat intresse (artikel 6.1 f)', body: 'för lagring av ditt samtyckesval i webbläsarens localStorage samt för bedrägeriförebyggande och säkerhetsloggar. Vårt intresse är att driva en fungerande webbplats, avvägt mot dina rimliga förväntningar.' },
      { strong: 'Berättigat intresse (artikel 6.1 f)', body: 'för attribution av klick på affiliatelänkar. Vårt intresse är att få den provision vi redaktionellt har tjänat in; uppgifterna som samlas in är minimala (hänvisningskälla) och du kan avstå genom att låta bli att klicka på affiliatelänkar.' },
      { strong: 'Berättigat intresse (artikel 6.1 f)', body: 'för besöksstatistik utan cookies med Umami (avsnitt 4). Vårt intresse är att veta vilka sidor och formulär som fungerar; Umami sparar ingenting på din enhet och behåller inte din IP-adress.' },
    ],
    s3Title: '3. Cookies',
    s3Intro: 'Vår webbplats använder cookies för att förbättra din surfupplevelse och samla in pseudonym analysdata. Dessa omfattar:',
    s3Items: [
      { strong: 'Nödvändig lagring', body: 'krävs för att webbplatsen ska fungera korrekt (ditt samtyckesval, som sparas i webbläsarens localStorage och inte i en cookie). Webbplatsen själv placerar inga cookies innan du har accepterat dem.' },
      { strong: 'Statistik-/analyscookies', body: 'används av Google Analytics 4 för att förstå hur besökare interagerar med vår webbplats. Samlas in pseudonymt.' },
      { strong: 'GetYourGuide-cookies', body: 'placeras av GetYourGuides partnerskript, som laddas först när du accepterar cookies. De räknar visningar av och klick på aktivitetswidgetarna och kopplar bokningar till webbplatsen.' },
    ],
    s3Tail: (cookieLink) => <>Analyscookies och GetYourGuide-cookies placeras endast efter att du gett samtycke via cookiebannern. Umamis besöksstatistik (avsnitt 4) använder inga cookies. Se vår {cookieLink} för fullständig information.</>,
    s4Title: '4. Google Analytics och Umami',
    s4Body: 'Vi använder Google Analytics 4 med Consent Mode v2. Om du avböjer cookies samlas ingen analysdata in. Om du accepterar skickas användningsdata (besökta sidor, tid på webbplatsen, enhetstyp och plats på land- och stadsnivå) till Google. Uppgifterna är pseudonyma: vi skickar inte namn, e-postadress eller andra direkt identifierande uppgifter, men cookiens slumpmässiga identifierare och din IP-adress är personuppgifter enligt GDPR.',
    s4Umami: 'Vi använder också Umami Cloud för att räkna sidvisningar, klick på vissa av våra länkar och knappar (till exempel till våra systersajter eller vår app) och stegen i våra formulär och verktyg, till exempel när ett nyhetsbrevsformulär visas, påbörjas eller skickas. Umami använder inga cookies och sparar ingenting på din enhet, så det fungerar oavsett om du godkänner cookies eller inte. Det registrerar sidans adress och titel, webbplatsen du kom från, din webbläsare, ditt operativsystem, enhetstyp, skärmstorlek, språk och ungefärlig plats (land, region och stad). Din IP-adress används bara för att räkna fram platsen och en pseudonym besöksidentifierare och sparas aldrig. Identifieraren är en hash som byts i början av varje månad. Dessa händelser registrerar bara vad som klickades på eller valdes och vilket steg det gäller (till exempel systersajten du öppnade) och, om ett formulär stoppar dig, fältets namn (till exempel "email"), aldrig det du har skrivit.',
    s4Partner: 'Vi räknar också, utan cookies, hur ofta partnerannonserna och boknings- och partnerlänkarna på våra sidor visas (minst halva länken på skärmen i minst en sekund) och klickas, hur länge de syntes och hur många sekunder som gick från att de dök upp till klicket. Vi rapporterar summorna till våra partner. Varje händelse registrerar bara partnern, placeringen, sidan och webbplatsen, dessa tider, din webbläsare, enhetstyp samt ditt ungefärliga land och din nätoperatör. Din IP-adress sparas inte och ingenting sparas på din enhet, så räkningen fungerar oavsett om du godkänner cookies eller inte. Den rättsliga grunden är vårt berättigade intresse (art. 6.1 f) av att visa våra partner vad deras placeringar har gett.',
    s5Title: '5. Nyhetsbrev',
    s5Body: (unsub) => <>Om du prenumererar på vårt nyhetsbrev lagras din e-postadress säkert via Resend och Supabase. Länkarna i våra nyhetsbrev går via Resends servrar så att vi kan se vilka länkar som klickas på, och varje klick kopplas till din e-postadress. Vi använder informationen endast för att förbättra nyhetsbrevet och spårar inte om våra e-postmeddelanden öppnas. Du kan avregistrera dig när som helst med länken i varje e-postmeddelande eller via vår {unsub}.</>,
    s6Title: '6. Lagringstid',
    s6Body: 'Analysdata sparas i 14 månader i Google Analytics och i högst 2 år i Umami. E-postadresser till nyhetsbrevet sparas tills du avregistrerar dig.',
    s7Title: '7. Tredje part',
    s7Intro: 'Vi säljer inte dina personuppgifter. Följande tredjepartstjänster behandlar uppgifter som en del av vår verksamhet:',
    s7Items: [
      'Google Analytics: pseudonym användningsanalys',
      'Umami: besöksstatistik utan cookies och räkning av formulärsteg',
      'GetYourGuide: aktivitetswidgetar och koppling av bokningar, först när du accepterar cookies',
      'Resend: utskick av nyhetsbrev',
      'Supabase: databastjänster i backend',
      'Cloudflare: hosting och CDN',
    ],
    s8Title: '8. Annonsering',
    s8Body1: (siteName) => `Den här webbplatsen visar annonser och betalda partnerplaceringar från tredje part. De är tydligt märkta, till exempel med etiketten "Annons" eller "Partner". Om du klickar på dem kan du hamna på externa webbplatser med egna integritetspolicyer. ${siteName} ansvarar inte för externa annonsörers hantering av uppgifter.`,
    s8aTitle: '8a. Internationella dataöverföringar',
    s8aIntro: 'Flera av de tredjepartstjänster vi använder har sitt säte i, eller överför uppgifter till, länder utanför Europeiska ekonomiska samarbetsområdet (EES), oftast USA:',
    s8aItems: [
      { strong: 'Google Analytics', body: '(Google LLC, USA): omfattas av EU–US Data Privacy Framework (DPF).' },
      { strong: 'Umami', body: '(Umami Software, Inc., USA; servrar i USA och EU): omfattas av standardavtalsklausuler.' },
      { strong: 'Cloudflare', body: '(Cloudflare Inc., USA): omfattas av EU–US Data Privacy Framework och standardavtalsklausuler (SCC).' },
      { strong: 'Resend', body: '(Resend Inc., USA): omfattas av standardavtalsklausuler.' },
      { strong: 'Supabase', body: '(Supabase Inc., USA, med EU-regionshosting tillgänglig): omfattas av standardavtalsklausuler.' },
      { strong: 'GetYourGuide', body: '(GetYourGuide GmbH, Tyskland): inom EES.' },
    ],
    s8aTail: 'I varje enskilt fall skyddas överföringen av ett beslut om adekvat skyddsnivå, EU–US Data Privacy Framework eller standardavtalsklausuler godkända av Europeiska kommissionen. Du kan begära en kopia av de relevanta skyddsåtgärderna genom att kontakta oss.',
    s9Title: '9. Dina rättigheter enligt GDPR',
    s9Intro: 'Eftersom vi verkar från Finland och betjänar besökare från Europeiska unionen gäller dataskyddsförordningen (GDPR) fullt ut. Du har följande rättigheter:',
    s9Items: [
      { strong: 'Rätt till tillgång (artikel 15)', body: 'begära en kopia av de personuppgifter vi har om dig.' },
      { strong: 'Rätt till rättelse (artikel 16)', body: 'be oss rätta felaktiga eller ofullständiga uppgifter.' },
      { strong: 'Rätt till radering / "rätten att bli bortglömd" (artikel 17)', body: 'be oss radera dina uppgifter när det inte finns något överordnat skäl att behålla dem.' },
      { strong: 'Rätt till begränsning av behandling (artikel 18)', body: 'be oss pausa behandlingen medan en fråga utreds.' },
      { strong: 'Rätt till dataportabilitet (artikel 20)', body: 'få dina uppgifter i ett strukturerat, maskinläsbart format.' },
      { strong: 'Rätt att invända (artikel 21)', body: 'invända mot behandling som grundas på berättigat intresse, inklusive direktmarknadsföring.' },
      { strong: 'Rätt att återkalla samtycke', body: 'när som helst, med verkan från och med återkallandet.' },
      { strong: 'Rätt att lämna in klagomål (artikel 77)', body: 'till dataombudsmannen i Finland (Tietosuojavaltuutettu) på tietosuoja.fi, eller till tillsynsmyndigheten där du stadigvarande bor inom EU.' },
    ],
    s9Tail: (email) => <>För att utöva någon av dessa rättigheter, kontakta oss på {email}. Vi svarar inom en månad.</>,
    s10Title: '10. Automatiserat beslutsfattande',
    s10Body: 'Vi utför inte automatiserat beslutsfattande, profilering eller någon annan behandling som ger rättsliga eller liknande betydande effekter för dig i den mening som avses i artikel 22 i GDPR.',
    s11Title: '11. Barn',
    s11Body: 'Den här webbplatsen och vårt nyhetsbrev riktar sig till vuxna. Vi samlar inte medvetet in uppgifter från barn under 13 år (åldersgränsen för digitala tjänster enligt finsk lag och GDPR). Om du tror att ett barn har lämnat personuppgifter till oss, kontakta oss så raderar vi dem.',
    s12Title: '12. Ändringar av denna policy',
    s12Body: 'Vi kan uppdatera denna integritetspolicy då och då. Datumet "Senast uppdaterad" högst upp återspeglar den senaste revideringen. Väsentliga ändringar flaggas på startsidan i minst 14 dagar.',
    backToHome: '← Tillbaka till startsidan',
    cookiePolicy: 'Cookiepolicy →',
  },
};

export default function PrivacyContent({
  lastUpdated: lastUpdatedOverride,
  siteName = 'LaplandVibes',
  lang = 'en',
  sessionRecording = false,
  variant = 'travel',
  flightSearch = false,
  youtubeEmbeds = false,
  metaPixel = false,
}: PrivacyContentProps = {}) {
  const base = COPY[lang] ?? COPY.en;
  const kumppanit = variant === 'shop' ? SHOP_PRIVACY : TRAVEL_PRIVACY;
  const k = kumppanit[lang] ?? kumppanit.en;
  /* Kumppanirivit ovat haravointimerkin alla tiedoston lopussa, koska ne riippuvat variantista: COPYssa ne päätyivät jokaisen sivuston
     staattiseen HTML:ään (storen tietosuojasivu nimesi matkailukumppanit, mitattu 6.10.2026). Ne palaavat tässä
     alkuperäisille paikoilleen, joten matkailusivuston valmis sivu on sama kuin ennen siirtoa. */
  const t = {
    ...base,
    s3Items: [...base.s3Items.slice(0, 2), k.s3Affiliate, ...base.s3Items.slice(2)],
    s7Items: [...base.s7Items.slice(0, 2), k.s7Affiliate, ...base.s7Items.slice(2)],
    s8Body2: k.s8Body2,
    s8aItems: [...base.s8aItems.slice(0, 5), k.s8aAffiliate, ...base.s8aItems.slice(5)],
  };
  const rec = SESSION_RECORDING[lang] ?? SESSION_RECORDING.en;
  /* Label/description separator. ja + zh-CN take the fullwidth colon with no space; fr puts a no-break
     space before the colon, as every fr string in this file does ("Durée : 1 an"); ko uses the halfwidth one. */
  const cjk = lang === 'ja' || lang === 'zh-CN';
  const sep = cjk ? '：' : lang === 'fr' ? '\u00a0:' : ':';
  const gap = cjk ? '' : ' ';
  const email = <a href="mailto:info@laplandvibes.com" className="text-vibe-pink">info@laplandvibes.com</a>;
  const turnstileLink = <a href="https://www.cloudflare.com/turnstile-privacy-policy/" target="_blank" rel="noopener" className="text-vibe-pink">Turnstile Privacy Addendum</a>;
  const cookieLink = <Link to={localePath('/cookie-policy', lang)} className="text-vibe-pink">{
    lang === 'fi' ? 'evästekäytännöstämme'
    : lang === 'de' ? 'unserer Cookie-Richtlinie'
    : lang === 'ja' ? 'クッキーポリシー'
    : lang === 'es' ? 'Política de Cookies'
    : lang === 'pt-BR' ? 'Política de Cookies'
    : lang === 'zh-CN' ? 'Cookie 政策'
    : lang === 'ko' ? '쿠키 정책'
    : lang === 'fr' ? 'Politique de Cookies'
    : lang === 'it' ? 'Informativa sui Cookie'
    : lang === 'nl' ? 'Cookiebeleid'
    : lang === 'sv' ? 'cookiepolicy'
    : 'Cookie Policy'
  }</Link>;
  const unsubLink = <a href={hubUnsubscribeUrl(lang)} target="_blank" rel="noopener" className="text-vibe-pink">{
    lang === 'fi' ? 'peruutussivulta'
    : lang === 'de' ? 'unserer Abmeldeseite'
    : lang === 'ja' ? '配信停止ページ'
    : lang === 'es' ? 'página para darse de baja'
    : lang === 'pt-BR' ? 'página de cancelamento'
    : lang === 'zh-CN' ? '取消订阅页面'
    : lang === 'ko' ? '구독 해지 페이지'
    : lang === 'fr' ? 'page de désinscription'
    : lang === 'it' ? 'pagina di disiscrizione'
    : lang === 'nl' ? 'afmeldpagina'
    : lang === 'sv' ? 'avregistreringssida'
    : 'unsubscribe page'
  }</a>;
  // Microsoft redirects this address to the reader's own language version.
  const msLink = <a href="https://www.microsoft.com/privacy/privacystatement" target="_blank" rel="noopener" className="text-vibe-pink">{rec.msPrivacy}</a>;
  /* Lentohaku (vain flightSearch) kohdan 3 loppuun ja kohdassa 7 heti GetYourGuide-rivin jälkeen
     (GA, Umami, kumppaniverkostot, GetYourGuide, Travelpayouts-haku, Resend, …). */
  const fl = flightSearch ? (FLIGHT_SEARCH_PRIVACY[lang] ?? FLIGHT_SEARCH_PRIVACY.en) : null;
  /* YouTube (vain youtubeEmbeds): oma osio kohdan 4 (ja Clarityn 4a:n) jälkeen, rivit kohtiin 2a, 3, 7 (GetYourGuiden ja
     lentohaun jälkeen) ja 8a (Google Analyticsin ja Clarityn jälkeen, sama Google-konserni). */
  const yt = youtubeEmbeds ? (YOUTUBE_PRIVACY[lang] ?? YOUTUBE_PRIVACY.en) : null;
  const ytNo = sessionRecording ? '4b' : '4a';
  const googleLink = yt ? <a href={`https://policies.google.com/privacy?hl=${lang}`} target="_blank" rel="noopener" className="text-vibe-pink">{yt.googlePrivacy}</a> : null;
  const s2aItems = yt ? [...t.s2aItems, yt.s2aItem(ytNo)] : t.s2aItems;
  const s3Base = fl ? [...t.s3Items, fl.s3Flight] : t.s3Items;
  const s3Items = yt ? [...s3Base, yt.s3Item(ytNo)] : s3Base;
  const s7Flight = fl ? [...t.s7Items.slice(0, 4), fl.s7Flight, ...t.s7Items.slice(4)] : t.s7Items;
  const s7Base = yt ? [...s7Flight.slice(0, fl ? 5 : 4), yt.s7Item, ...s7Flight.slice(fl ? 5 : 4)] : s7Flight;
  /* Clarity rows go right after Google Analytics, the other analytics service, in both lists. */
  const s7Items = sessionRecording ? [s7Base[0], rec.s7Item, ...s7Base.slice(1)] : s7Base;
  const s8aClarity = sessionRecording ? [t.s8aItems[0], rec.s8aItem, ...t.s8aItems.slice(1)] : t.s8aItems;
  const s8aGoogle = sessionRecording ? 2 : 1;
  const s8aYoutube = yt ? [...s8aClarity.slice(0, s8aGoogle), yt.s8aItem, ...s8aClarity.slice(s8aGoogle)] : s8aClarity;
  /* Meta-pikseli (vain metaPixel): oma osio Clarityn ja YouTuben jälkeen (hubissa 4b, appissa 4a), suostumusrivi kohdan 2a
     ensimmäisen suostumusrivin perään, evästerivi kohdan 3 loppuun, kohtaan 7 ennen Resendiä, Supabasea ja Cloudflarea
     (kolme viimeistä joka kielellä) ja kohtaan 8a Googlen ja Microsoftin rivien perään. */
  const mp = metaPixel ? (META_PIXEL_PRIVACY[lang] ?? META_PIXEL_PRIVACY.en) : null;
  const mpNo = `4${'abc'[(sessionRecording ? 1 : 0) + (yt ? 1 : 0)]}`;
  const metaLink = mp ? <a href="https://www.facebook.com/privacy/policy" target="_blank" rel="noopener" className="text-vibe-pink">{mp.metaPrivacy}</a> : null;
  const adPrefsLink = mp ? <a href="https://www.facebook.com/adpreferences" target="_blank" rel="noopener" className="text-vibe-pink">{mp.adPrefs}</a> : null;
  const s2aMp = mp ? [s2aItems[0], mp.s2aItem(mpNo), ...s2aItems.slice(1)] : s2aItems;
  /* Turnstile-rivit viimeisiksi kohtiin 2a ja 7, jotta yllä olevat paikkalaskelmat (slice(-3) jne.) pysyvät ennallaan. */
  const s2aAll = [...s2aMp, t.s2aContact];
  const s3All = mp ? [...s3Items, mp.s3Item(mpNo)] : s3Items;
  const s7Mp = mp ? [...s7Items.slice(0, -3), mp.s7Item(mpNo), ...s7Items.slice(-3)] : s7Items;
  const s7All = [...s7Mp, t.s7Turnstile];
  const s8aMeta = s8aGoogle + (yt ? 1 : 0);
  const s8aItems = mp ? [...s8aYoutube.slice(0, s8aMeta), mp.s8aItem, ...s8aYoutube.slice(s8aMeta)] : s8aYoutube;

  return (
    <div className="min-h-screen bg-deep-night pt-24 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-heading font-semibold text-4xl sm:text-5xl text-snow tracking-wide leading-tight mb-2 break-words">{t.h1}</h1>
        <p className="text-snow/70 text-sm mb-10">{lastUpdatedOverride ?? t.lastUpdated}</p>
        <div className="space-y-8 text-snow/60 leading-relaxed">

          <section>
            <h2 className="font-heading font-semibold text-xl text-snow tracking-wide mb-3">{t.s1Title}</h2>
            <p>{t.s1Body(siteName)}</p>
          </section>

          <section>
            <h2 className="font-heading font-semibold text-xl text-snow tracking-wide mb-3">{t.s2Title}</h2>
            <p>{t.s2Body}</p>
            {sessionRecording && <p className="mt-3">{rec.s2}</p>}
            {mp && <p className="mt-3">{mp.s2(mpNo)}</p>}
            <p className="mt-3">{t.s2Contact(turnstileLink)}</p>
          </section>

          <section>
            <h2 className="font-heading font-semibold text-xl text-snow tracking-wide mb-3">{t.s2aTitle}</h2>
            <p>{t.s2aIntro}</p>
            <ul className="list-disc pl-5 mt-3 space-y-1">
              {s2aAll.map((it, i) => (
                <li key={i}><strong className="text-snow/80">{it.strong}{sep}</strong>{gap}{it.body}</li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="font-heading font-semibold text-xl text-snow tracking-wide mb-3">{t.s3Title}</h2>
            <p>{t.s3Intro}</p>
            <ul className="list-disc pl-5 mt-3 space-y-1">
              {s3All.map((it, i) => (
                // Item 1 is the analytics-cookie row in every language.
                <li key={i}><strong className="text-snow/80">{it.strong}{sep}</strong>{gap}{sessionRecording && i === 1 ? rec.s3Analytics : it.body}</li>
              ))}
            </ul>
            <p className="mt-3">{t.s3Tail(cookieLink)}</p>
          </section>

          <section>
            <h2 className="font-heading font-semibold text-xl text-snow tracking-wide mb-3">{t.s4Title}</h2>
            <p>{t.s4Body}</p>
            <p className="mt-3">{t.s4Umami}</p>
            <p className="mt-3">{t.s4Partner}</p>
          </section>

          {sessionRecording && (
            <section>
              <h2 className="font-heading font-semibold text-xl text-snow tracking-wide mb-3">{rec.s4aTitle}</h2>
              <p>{rec.s4aBody1}</p>
              <p className="mt-3">{rec.s4aBody2(msLink)}</p>
            </section>
          )}

          {yt && (
            <section>
              <h2 className="font-heading font-semibold text-xl text-snow tracking-wide mb-3">{ytNo}. {yt.title}</h2>
              <p>{yt.body(ytNo, googleLink)}</p>
            </section>
          )}

          {mp && (
            <section>
              <h2 className="font-heading font-semibold text-xl text-snow tracking-wide mb-3">{mpNo}. {mp.title}</h2>
              <p>{mp.body1}</p>
              <p className="mt-3">{mp.body2(metaLink, adPrefsLink)}</p>
            </section>
          )}

          <section>
            <h2 className="font-heading font-semibold text-xl text-snow tracking-wide mb-3">{t.s5Title}</h2>
            <p>{t.s5Body(unsubLink)}</p>
          </section>

          <section>
            <h2 className="font-heading font-semibold text-xl text-snow tracking-wide mb-3">{t.s6Title}</h2>
            <p>{t.s6Body}{sessionRecording && <>{gap}{rec.s6}</>}{mp && <>{gap}{mp.s6}</>}</p>
          </section>

          <section>
            <h2 className="font-heading font-semibold text-xl text-snow tracking-wide mb-3">{t.s7Title}</h2>
            <p>{sessionRecording ? rec.s7Intro : t.s7Intro}</p>
            <ul className="list-disc pl-5 mt-3 space-y-1">
              {s7All.map((it, i) => <li key={i}>{it}</li>)}
            </ul>
          </section>

          <section>
            <h2 className="font-heading font-semibold text-xl text-snow tracking-wide mb-3">{t.s8Title}</h2>
            <p>{t.s8Body1(siteName)}</p>
            <p className="mt-3">{t.s8Body2}</p>
          </section>

          <section>
            <h2 className="font-heading font-semibold text-xl text-snow tracking-wide mb-3">{t.s8aTitle}</h2>
            <p>{t.s8aIntro}</p>
            <ul className="list-disc pl-5 mt-3 space-y-1">
              {s8aItems.map((it, i) => (
                <li key={i}><strong className="text-snow/80">{it.strong}</strong>{gap}{it.body}</li>
              ))}
            </ul>
            <p className="mt-3">{t.s8aTail}</p>
          </section>

          <section>
            <h2 className="font-heading font-semibold text-xl text-snow tracking-wide mb-3">{t.s9Title}</h2>
            <p>{t.s9Intro}</p>
            <ul className="list-disc pl-5 mt-3 space-y-1.5">
              {t.s9Items.map((it, i) => (
                <li key={i}><strong className="text-snow/80">{it.strong}{sep}</strong>{gap}{it.body}</li>
              ))}
            </ul>
            <p className="mt-3">{t.s9Tail(email)}</p>
          </section>

          <section>
            <h2 className="font-heading font-semibold text-xl text-snow tracking-wide mb-3">{t.s10Title}</h2>
            <p>{mp ? mp.s10(mpNo) : t.s10Body}</p>
          </section>

          <section>
            <h2 className="font-heading font-semibold text-xl text-snow tracking-wide mb-3">{t.s11Title}</h2>
            <p>{t.s11Body}</p>
          </section>

          <section>
            <h2 className="font-heading font-semibold text-xl text-snow tracking-wide mb-3">{t.s12Title}</h2>
            <p>{t.s12Body}</p>
          </section>

        </div>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link to={localePath('/', lang)} className="text-vibe-pink hover:text-pink-300 no-underline font-medium">{t.backToHome}</Link>
          <Link to={localePath('/cookie-policy', lang)} className="text-snow/75 hover:text-snow no-underline font-medium">{t.cookiePolicy}</Link>
        </div>
      </div>
    </div>
  );
}

/**
 * @harvest-stop — esirenderöinnin haravointi loppuu tähän.
 *
 * Kaikki tämän alapuolella oleva on ehdollista tekstiä: `sessionRecording` (Microsoft Clarity), jota näyttää vain
 * sivusto, joka oikeasti lataa Clarityn (hubi), varianttikohtaiset kumppanirivit, `flightSearch` (laplandflights.fi), `youtubeEmbeds` (lapland.blog)
 * ja `metaPixel` (Meta-pikseli, vain hubi ja appi).
 * Crawlable-body-haravoija lukee tiedostosta JOKAISEN
 * kielilohkon ja leikkaa tämän merkin kohdalta. Kun nämä tekstit olivat COPY-kielilohkoissa, ne
 * päätyivät myös muiden sivustojen staattiseen tietosuojasivuun, vaikka sivusto ei käytä Claritya
 * (mitattu tuotannosta 5.10.2026: evästesivu 21 sivustolla, tietosuojasivu nightlife ja tours).
 * Ehdollinen teksti kuuluu tämän merkin alle, ei COPY:yn. Merkkijonoa ei saa mainita tiedostossa
 * aiemmin: haravoija leikkaa ENSIMMÄISESTÄ osumasta.
 */
/** Microsoft Clarity, rendered only when `sessionRecording` is on. */
interface SessionRecordingCopy {
  /** Extra paragraph after s2Body. */
  s2: string;
  /** Replaces the body of the analytics-cookie item (s3Items[1]). */
  s3Analytics: string;
  s4aTitle: string;
  s4aBody1: string;
  /** Microsoft's own role and uses, with a link to the Microsoft Privacy Statement (Clarity terms 4.4 b). */
  s4aBody2: (msLink: React.ReactNode) => React.ReactNode;
  /** Link text, in the grammatical form s4aBody2 needs. */
  msPrivacy: string;
  /** Appended to s6Body. */
  s6: string;
  /** Replaces s7Intro: Microsoft receives the data as an independent controller, so "we do not share" would be untrue. */
  s7Intro: string;
  /** Inserted after Google Analytics in s7Items. */
  s7Item: string;
  /** Inserted after Google Analytics in s8aItems. */
  s8aItem: { strong: string; body: string };
}

const SESSION_RECORDING: Record<Lang, SessionRecordingCopy> = {
  en: {
    s2: 'If you accept cookies, we also use Microsoft Clarity to collect clicks, scrolling and mouse movement for session recordings and heatmaps. Section 4a explains how it works.',
    s3Analytics: 'used by Google Analytics 4 and Microsoft Clarity to understand how visitors interact with our site. Collected pseudonymously.',
    s4aTitle: '4a. Microsoft Clarity',
    s4aBody1: 'If you accept cookies, Microsoft Clarity records clicks, scrolling and mouse movement on our pages. We view them as session recordings and heatmaps to see which parts of a page confuse people. Anything you type into a form field is masked in your browser and never sent to Microsoft. Clarity links visits from the same browser with a random ID stored in a cookie. The data contains no name or email address, but the ID makes it pseudonymous personal data under the GDPR. If you decline cookies, Clarity does not load at all.',
    s4aBody2: (ms) => <>We do not use Clarity data for advertising. When you accept cookies, our site gives Clarity consent for analytics only, not for advertising. However, Microsoft is an independent controller of this data: under the Clarity terms of use, it may also use the data for its own purposes, including product improvement and advertising (Microsoft Advertising). The {ms} explains how Microsoft handles personal data.</>,
    msPrivacy: 'Microsoft Privacy Statement',
    s6: 'Microsoft Clarity keeps session recordings for 30 days and heatmap and click data for 9 months. A recording that we save is kept for 9 months.',
    s7Intro: 'We do not sell your personal data. The following third-party services process data as part of our operations:',
    s7Item: 'Microsoft Clarity: session recordings and heatmaps (Microsoft is an independent controller, see section 4a)',
    s8aItem: { strong: 'Microsoft Clarity', body: '(Microsoft Ireland Operations Limited, Ireland, EU; Microsoft Corporation, USA): transfers from Microsoft Ireland to Microsoft Corporation are covered by Standard Contractual Clauses, and Microsoft Corporation is certified under the EU–US Data Privacy Framework.' },
  },
  fi: {
    s2: 'Jos hyväksyt evästeet, käytämme lisäksi Microsoft Clarity -palvelua, joka kokoaa klikkauksista, vierityksestä ja hiiren liikkeistä istuntotallenteita ja lämpökarttoja. Kohdassa 4a kerrotaan, miten se toimii.',
    s3Analytics: 'Google Analytics 4 ja Microsoft Clarity käyttävät näitä ymmärtääkseen, miten kävijät käyttävät sivustoa. Kerätään pseudonyymisti.',
    s4aTitle: '4a. Microsoft Clarity',
    s4aBody1: 'Jos hyväksyt evästeet, Microsoft Clarity tallentaa klikkaukset, vierityksen ja hiiren liikkeet sivuillamme. Katsomme niitä istuntotallenteina ja lämpökarttoina nähdäksemme, mitkä kohdat sivusta hämmentävät kävijöitä. Lomakekenttään kirjoittamasi teksti peitetään jo selaimessasi eikä sitä lähetetä Microsoftille. Clarity yhdistää samasta selaimesta tehdyt käynnit evästeeseen tallennetulla satunnaisella tunnisteella. Tiedoissa ei ole nimeäsi eikä sähköpostiosoitettasi, mutta tunnisteen vuoksi ne ovat tietosuoja-asetuksen tarkoittamia pseudonyymejä henkilötietoja. Jos hylkäät evästeet, Clarity ei lataudu lainkaan.',
    s4aBody2: (ms) => <>Emme käytä Clarityn tietoja mainontaan. Kun hyväksyt evästeet, sivustomme antaa Claritylle suostumuksen vain analytiikkaan, ei mainontaan. Microsoft on kuitenkin näiden tietojen itsenäinen rekisterinpitäjä: Clarityn käyttöehtojen mukaan se voi käyttää tietoja myös omiin tarkoituksiinsa, kuten tuotteidensa kehittämiseen ja mainontaan (Microsoft Advertising). {ms} näet, miten yhtiö käsittelee henkilötietoja.</>,
    msPrivacy: 'Microsoftin tietosuojaselosteesta',
    s6: 'Microsoft Clarity säilyttää istuntotallenteet 30 päivää sekä lämpökartta- ja klikkaustiedot 9 kuukautta. Tallenne, jonka otamme talteen, säilyy 9 kuukautta.',
    s7Intro: 'Emme myy henkilötietojasi. Seuraavat palveluntarjoajat käsittelevät tietoja toimintamme yhteydessä:',
    s7Item: 'Microsoft Clarity: istuntotallenteet ja lämpökartat (Microsoft on itsenäinen rekisterinpitäjä, ks. kohta 4a)',
    s8aItem: { strong: 'Microsoft Clarity', body: '(Microsoft Ireland Operations Limited, Irlanti, EU; Microsoft Corporation, Yhdysvallat): siirrot Microsoftin irlantilaisesta yhtiöstä Microsoft Corporationille on katettu vakiosopimuslausekkein (SCC) ja Microsoft Corporation kuuluu EU–US Data Privacy Framework -järjestelyyn.' },
  },
  de: {
    s2: 'Wenn Sie Cookies akzeptieren, nutzen wir außerdem Microsoft Clarity, um Klicks, Scrollen und Mausbewegungen für Sitzungsaufzeichnungen und Heatmaps zu erfassen. Wie das funktioniert, erklärt Abschnitt 4a.',
    s3Analytics: 'werden von Google Analytics 4 und Microsoft Clarity verwendet, um zu verstehen, wie Besucher die Website nutzen. Pseudonyme Erfassung.',
    s4aTitle: '4a. Microsoft Clarity',
    s4aBody1: 'Wenn Sie Cookies akzeptieren, erfasst Microsoft Clarity Klicks, Scrollen und Mausbewegungen auf unseren Seiten. Wir sehen sie uns in Form von Sitzungsaufzeichnungen und Heatmaps an, um zu erkennen, welche Stellen einer Seite verwirren. Was Sie in ein Formularfeld eingeben, wird bereits in Ihrem Browser maskiert und nie an Microsoft gesendet. Clarity verknüpft Besuche aus demselben Browser über eine zufällige Kennung in einem Cookie. Die Daten enthalten weder Ihren Namen noch Ihre E-Mail-Adresse, aber durch die Kennung sind sie pseudonyme personenbezogene Daten im Sinne der DSGVO. Wenn Sie Cookies ablehnen, wird Clarity gar nicht erst geladen.',
    s4aBody2: (ms) => <>Wir nutzen Clarity-Daten nicht für Werbung. Wenn Sie Cookies akzeptieren, übermittelt unsere Website an Clarity eine Einwilligung nur für Analysezwecke, nicht für Werbezwecke. Microsoft ist für diese Daten jedoch eigenständiger Verantwortlicher: Nach den Nutzungsbedingungen von Clarity darf Microsoft sie auch für eigene Zwecke verwenden, etwa zur Verbesserung seiner Produkte und für Werbung (Microsoft Advertising). Wie Microsoft personenbezogene Daten verarbeitet, erfahren Sie in der {ms}.</>,
    msPrivacy: 'Datenschutzerklärung von Microsoft',
    s6: 'Microsoft Clarity speichert Sitzungsaufzeichnungen 30 Tage lang sowie Heatmap- und Klickdaten 9 Monate lang. Sichern wir eine Aufzeichnung, bleibt sie 9 Monate erhalten.',
    s7Intro: 'Wir verkaufen Ihre personenbezogenen Daten nicht. Folgende Dienste verarbeiten im Rahmen unseres Betriebs Daten:',
    s7Item: 'Microsoft Clarity: Sitzungsaufzeichnungen und Heatmaps (Microsoft ist eigenständiger Verantwortlicher, siehe Abschnitt 4a)',
    s8aItem: { strong: 'Microsoft Clarity', body: '(Microsoft Ireland Operations Limited, Irland, EU; Microsoft Corporation, USA): Übermittlungen von der irischen Microsoft-Gesellschaft an die Microsoft Corporation sind durch Standardvertragsklauseln abgedeckt, und die Microsoft Corporation ist nach dem EU-US Data Privacy Framework zertifiziert.' },
  },
  ja: {
    s2: 'クッキーに同意された場合は、Microsoft Clarity も利用して、クリック、スクロール、マウスの動きをセッション記録とヒートマップのために収集します。仕組みについては「4a. Microsoft Clarity」で説明しています。',
    s3Analytics: 'Google Analytics 4 と Microsoft Clarity がサイトの利用状況を把握するために使用。仮名化された形で収集。',
    s4aTitle: '4a. Microsoft Clarity',
    s4aBody1: 'クッキーに同意された場合、Microsoft Clarity は当サイトのページ上でのクリック、スクロール、マウスの動きを記録します。当方はこれをセッション記録やヒートマップとして確認し、ページのどの部分が分かりにくいかを把握します。フォームの入力欄に入力された内容はブラウザ上でマスクされ、Microsoft に送信されることはありません。Clarity は、クッキーに保存されたランダムな識別子によって、同じブラウザからの訪問を関連付けます。データに氏名やメールアドレスは含まれませんが、この識別子により、GDPR 上の仮名化された個人データに当たります。クッキーを拒否された場合、Clarity は一切読み込まれません。',
    s4aBody2: (ms) => <>当方は Clarity のデータを広告に使用しません。クッキーに同意された場合も、当サイトが Clarity に伝える同意は分析目的に限られ、広告目的は含みません。ただし、Microsoft はこのデータについて独立した管理者であり、Clarity の利用規約に基づき、製品の改善や広告（Microsoft Advertising）など、自社の目的にもデータを使用することがあります。Microsoft による個人データの取り扱いについては、{ms}をご覧ください。</>,
    msPrivacy: 'Microsoft のプライバシーに関する声明',
    s6: 'Microsoft Clarity は、セッション記録を30⁠日⁠間、ヒートマップとクリックのデータを9⁠ヶ⁠月⁠間保管します。当方が保存した記録は9⁠ヶ⁠月⁠間保管されます。',
    s7Intro: '個人情報を販売することはありません。運営の一環として、以下の第三者サービスがデータを処理しています：',
    s7Item: 'Microsoft Clarity：セッション記録とヒートマップ（Microsoft は独立した管理者。「4a. Microsoft Clarity」を参照）',
    s8aItem: { strong: 'Microsoft Clarity', body: '（Microsoft Ireland Operations Limited（アイルランド、EU）、Microsoft Corporation（米国））：アイルランドの Microsoft 法人から Microsoft Corporation への移転は標準契約条項（SCC）の対象で、Microsoft Corporation は EU–米国データプライバシーフレームワークの認証を受けています。' },
  },
  es: {
    s2: 'Si acepta las cookies, también usamos Microsoft Clarity, que recopila clics, desplazamiento y movimientos del ratón para crear grabaciones de sesión y mapas de calor. La sección 4a explica cómo funciona.',
    s3Analytics: 'utilizadas por Google Analytics 4 y Microsoft Clarity para entender cómo interactúan los visitantes con nuestro sitio. Se recogen de forma seudonimizada.',
    s4aTitle: '4a. Microsoft Clarity',
    s4aBody1: 'Si acepta las cookies, Microsoft Clarity registra los clics, el desplazamiento y los movimientos del ratón en nuestras páginas. Los revisamos como grabaciones de sesión y mapas de calor para ver qué partes de una página confunden. Lo que usted escribe en un campo de formulario se enmascara en su navegador y nunca se envía a Microsoft. Clarity vincula las visitas desde el mismo navegador mediante un identificador aleatorio guardado en una cookie. Los datos no incluyen su nombre ni su dirección de correo electrónico, pero el identificador los convierte en datos personales seudonimizados conforme al RGPD. Si rechaza las cookies, Clarity no se carga en absoluto.',
    s4aBody2: (ms) => <>No usamos los datos de Clarity con fines publicitarios. Cuando usted acepta las cookies, nuestro sitio le comunica a Clarity un consentimiento solo para fines analíticos, no publicitarios. Sin embargo, Microsoft es responsable independiente del tratamiento de estos datos: según las condiciones de uso de Clarity, también puede usarlos para sus propios fines, como la mejora de sus productos y la publicidad (Microsoft Advertising). La {ms} explica cómo trata Microsoft los datos personales.</>,
    msPrivacy: 'Declaración de privacidad de Microsoft',
    s6: 'Microsoft Clarity conserva las grabaciones de sesión durante 30 días y los datos de mapas de calor y de clics durante 9 meses. Si guardamos una grabación, se conserva durante 9 meses.',
    s7Intro: 'No vendemos sus datos personales. Los siguientes servicios externos procesan datos como parte de nuestras operaciones:',
    s7Item: 'Microsoft Clarity: grabaciones de sesión y mapas de calor (Microsoft es responsable independiente del tratamiento; véase la sección 4a)',
    s8aItem: { strong: 'Microsoft Clarity', body: '(Microsoft Ireland Operations Limited, Irlanda, UE; Microsoft Corporation, EE. UU.): las transferencias de la empresa irlandesa de Microsoft a Microsoft Corporation están amparadas por Cláusulas Contractuales Tipo, y Microsoft Corporation está certificada en el Marco de Privacidad de Datos UE–EE. UU.' },
  },
  'pt-BR': {
    s2: 'Se você aceitar os cookies, também usamos o Microsoft Clarity, que coleta cliques, rolagem e movimentos do mouse para criar gravações de sessão e mapas de calor. A seção 4a explica como funciona.',
    s3Analytics: 'usados pelo Google Analytics 4 e pelo Microsoft Clarity para entender como os visitantes interagem com nosso site. Coletados de forma pseudonimizada.',
    s4aTitle: '4a. Microsoft Clarity',
    s4aBody1: 'Se você aceitar os cookies, o Microsoft Clarity registra cliques, rolagem e movimentos do mouse em nossas páginas. Analisamos esses dados como gravações de sessão e mapas de calor para ver quais partes de uma página confundem. O que você digita em um campo de formulário é mascarado no seu navegador e nunca é enviado à Microsoft. O Clarity vincula as visitas feitas no mesmo navegador por meio de um identificador aleatório guardado em um cookie. Os dados não incluem seu nome nem seu endereço de e-mail, mas o identificador faz deles dados pessoais pseudonimizados segundo o GDPR. Se você recusar os cookies, o Clarity nem chega a ser carregado.',
    s4aBody2: (ms) => <>Não usamos os dados do Clarity para publicidade. Quando você aceita os cookies, nosso site informa ao Clarity um consentimento apenas para fins analíticos, não publicitários. A Microsoft, porém, é controladora independente desses dados: de acordo com os termos de uso do Clarity, ela também pode usá-los para fins próprios, como a melhoria de seus produtos e a publicidade (Microsoft Advertising). A {ms} explica como a Microsoft trata dados pessoais.</>,
    msPrivacy: 'Política de Privacidade da Microsoft',
    s6: 'O Microsoft Clarity retém as gravações de sessão por 30 dias e os dados de mapas de calor e de cliques por 9 meses. Se salvarmos uma gravação, ela fica guardada por 9 meses.',
    s7Intro: 'Não vendemos seus dados pessoais. Os seguintes serviços externos processam dados como parte de nossas operações:',
    s7Item: 'Microsoft Clarity: gravações de sessão e mapas de calor (a Microsoft é controladora independente; veja a seção 4a)',
    s8aItem: { strong: 'Microsoft Clarity', body: '(Microsoft Ireland Operations Limited, Irlanda, UE; Microsoft Corporation, EUA): as transferências da empresa irlandesa da Microsoft para a Microsoft Corporation são cobertas pelas Cláusulas Contratuais Padrão, e a Microsoft Corporation é certificada no Quadro de Privacidade de Dados UE–EUA.' },
  },
  'zh-CN': {
    s2: '如果您同意使用 Cookie，我们还会使用 Microsoft Clarity 收集点击、滚动和鼠标移动数据，用于生成会话记录和热图。其工作方式详见“4a. Microsoft Clarity”。',
    s3Analytics: 'Google Analytics 4 和 Microsoft Clarity 用于了解访客如何与本网站互动。以假名化方式收集。',
    s4aTitle: '4a. Microsoft Clarity',
    s4aBody1: '如果您同意使用 Cookie，Microsoft Clarity 会记录您在我们页面上的点击、滚动和鼠标移动。我们以会话记录和热图的形式查看这些数据，以了解页面的哪些部分让人困惑。您在表单输入框中输入的内容会在您的浏览器中被遮蔽，绝不会发送给 Microsoft。Clarity 通过 Cookie 中存储的随机标识符，将同一浏览器的多次访问相互关联。这些数据不包含您的姓名或电子邮件地址，但由于该标识符的存在，它们属于 GDPR 所称的假名化个人数据。如果您拒绝 Cookie，Clarity 根本不会加载。',
    s4aBody2: (ms) => <>我们不会将 Clarity 数据用于广告。您同意使用 Cookie 时，本网站向 Clarity 传达的同意仅限于分析用途，不包括广告用途。不过，Microsoft 是这些数据的独立数据控制者：根据 Clarity 使用条款，Microsoft 也可将其用于自身目的，包括改进产品和广告（Microsoft Advertising）。有关 Microsoft 如何处理个人数据，请参阅 {ms}。</>,
    msPrivacy: 'Microsoft 隐私声明',
    s6: 'Microsoft Clarity 将会话记录保留30⁠天，热图和点击数据保留9⁠个⁠月。我们保存的记录保留9⁠个⁠月。',
    s7Intro: '我们不会出售您的个人数据。作为运营的一部分，以下第三方服务会处理数据：',
    s7Item: 'Microsoft Clarity：会话记录和热图（Microsoft 为独立数据控制者，详见“4a. Microsoft Clarity”）',
    s8aItem: { strong: 'Microsoft Clarity', body: '（Microsoft Ireland Operations Limited，爱尔兰，欧盟；Microsoft Corporation，美国）：从 Microsoft 爱尔兰公司向 Microsoft Corporation 的传输受标准合同条款（SCC）保护，且 Microsoft Corporation 已通过欧盟–美国数据隐私框架认证。' },
  },
  ko: {
    s2: '쿠키에 동의하시면 당사는 Microsoft Clarity도 사용하여 클릭, 스크롤, 마우스 움직임을 수집하고 이를 세션 기록과 히트맵으로 만듭니다. 작동 방식은 4a항에서 설명합니다.',
    s3Analytics: 'Google Analytics 4와 Microsoft Clarity가 방문자의 사이트 이용 방식을 이해하는 데 사용. 가명 처리되어 수집됩니다.',
    s4aTitle: '4a. Microsoft Clarity',
    s4aBody1: '쿠키에 동의하시면 Microsoft Clarity가 당사 페이지에서의 클릭, 스크롤, 마우스 움직임을 기록합니다. 당사는 이를 세션 기록과 히트맵으로 확인하여 페이지의 어느 부분이 혼란을 주는지 파악합니다. 양식 입력란에 입력하신 내용은 브라우저에서 가려지며 Microsoft로 전송되지 않습니다. Clarity는 쿠키에 저장된 임의의 식별자로 같은 브라우저에서 이루어진 방문을 서로 연결합니다. 이 데이터에는 성명이나 이메일 주소가 포함되지 않지만, 이 식별자로 인해 GDPR상 가명 처리된 개인정보에 해당합니다. 쿠키를 거부하시면 Clarity는 아예 로드되지 않습니다.',
    s4aBody2: (ms) => <>당사는 Clarity 데이터를 광고에 사용하지 않습니다. 쿠키에 동의하시면 당사 사이트는 Clarity에 분석 목적의 동의만 전달하며 광고 목적의 동의는 전달하지 않습니다. 다만 Microsoft는 이 데이터의 독립적인 관리자로서, Clarity 이용약관에 따라 제품 개선 및 광고(Microsoft Advertising)를 포함한 자체 목적으로도 데이터를 사용할 수 있습니다. Microsoft의 개인정보 처리 방식은 {ms}에서 확인하실 수 있습니다.</>,
    msPrivacy: 'Microsoft 개인정보처리방침',
    s6: 'Microsoft Clarity는 세션 기록을 30일간, 히트맵과 클릭 데이터를 9개월간 보관합니다. 당사가 저장한 기록은 9개월간 보관됩니다.',
    s7Intro: '당사는 귀하의 개인정보를 판매하지 않습니다. 운영의 일환으로 다음 제3자 서비스가 데이터를 처리합니다:',
    s7Item: 'Microsoft Clarity: 세션 기록 및 히트맵(Microsoft는 독립적인 관리자, 4a항 참조)',
    s8aItem: { strong: 'Microsoft Clarity', body: '(Microsoft Ireland Operations Limited, 아일랜드, EU; Microsoft Corporation, 미국): 아일랜드 Microsoft 법인에서 Microsoft Corporation으로의 이전에는 표준계약조항(SCC)이 적용되며, Microsoft Corporation은 EU–미국 데이터 프라이버시 프레임워크 인증을 받았습니다.' },
  },
  fr: {
    s2: 'Si vous acceptez les cookies, nous utilisons aussi Microsoft Clarity, qui recueille les clics, le défilement et les mouvements de souris pour en tirer des enregistrements de session et des cartes de chaleur. La section 4a en explique le fonctionnement.',
    s3Analytics: 'utilisés par Google Analytics 4 et Microsoft Clarity pour comprendre l’usage du site par les visiteurs. Collectés de manière pseudonyme.',
    s4aTitle: '4a. Microsoft Clarity',
    s4aBody1: 'Si vous acceptez les cookies, Microsoft Clarity enregistre les clics, le défilement et les mouvements de souris sur nos pages. Nous les consultons sous forme d’enregistrements de session et de cartes de chaleur pour repérer les parties d’une page qui prêtent à confusion. Ce que vous saisissez dans un champ de formulaire est masqué dans votre navigateur et n’est jamais envoyé à Microsoft. Clarity relie les visites effectuées depuis le même navigateur grâce à un identifiant aléatoire stocké dans un cookie. Les données ne contiennent ni votre nom ni votre adresse e-mail, mais cet identifiant en fait des données personnelles pseudonymes au sens du RGPD. Si vous refusez les cookies, Clarity ne se charge pas du tout.',
    s4aBody2: (ms) => <>Nous n’utilisons pas les données de Clarity à des fins publicitaires. Lorsque vous acceptez les cookies, notre site ne transmet à Clarity qu’un consentement à des fins d’analyse, et non à des fins publicitaires. Microsoft est toutefois responsable du traitement indépendant pour ces données : selon les conditions d’utilisation de Clarity, Microsoft peut aussi les utiliser à ses propres fins, notamment l’amélioration de ses produits et la publicité (Microsoft Advertising). La {ms} explique comment Microsoft traite les données personnelles.</>,
    msPrivacy: 'Déclaration de confidentialité de Microsoft',
    s6: 'Microsoft Clarity conserve les enregistrements de session pendant 30 jours et les données de cartes de chaleur et de clics pendant 9 mois. Un enregistrement que nous sauvegardons est conservé 9 mois.',
    s7Intro: 'Nous ne vendons pas vos données personnelles. Les services tiers suivants traitent des données dans le cadre de notre activité :',
    s7Item: 'Microsoft Clarity : enregistrements de session et cartes de chaleur (Microsoft est responsable du traitement indépendant, voir la section 4a)',
    s8aItem: { strong: 'Microsoft Clarity', body: '(Microsoft Ireland Operations Limited, Irlande, UE ; Microsoft Corporation, États-Unis) : les transferts de la société irlandaise de Microsoft vers Microsoft Corporation sont couverts par les clauses contractuelles types, et Microsoft Corporation est certifiée au titre du cadre de protection des données UE–États-Unis.' },
  },
  it: {
    s2: 'Se Lei accetta i cookie, utilizziamo anche Microsoft Clarity, che raccoglie clic, scorrimento e movimenti del mouse per ricavarne registrazioni di sessione e mappe di calore. La sezione 4a ne spiega il funzionamento.',
    s3Analytics: 'utilizzati da Google Analytics 4 e Microsoft Clarity per comprendere come i visitatori interagiscono con il sito. Raccolti in forma pseudonima.',
    s4aTitle: '4a. Microsoft Clarity',
    s4aBody1: 'Se Lei accetta i cookie, Microsoft Clarity registra clic, scorrimento e movimenti del mouse sulle nostre pagine. Li consultiamo come registrazioni di sessione e mappe di calore per capire quali parti di una pagina creano confusione. Ciò che Lei digita nei campi dei moduli viene mascherato nel Suo browser e non viene mai inviato a Microsoft. Clarity collega le visite effettuate dallo stesso browser tramite un identificatore casuale salvato in un cookie. I dati non contengono il Suo nome né il Suo indirizzo e-mail, ma l’identificatore li rende dati personali pseudonimi ai sensi del GDPR. Se Lei rifiuta i cookie, Clarity non viene caricato affatto.',
    s4aBody2: (ms) => <>Non utilizziamo i dati di Clarity per la pubblicità. Quando Lei accetta i cookie, il nostro sito trasmette a Clarity un consenso solo per finalità di analisi, non pubblicitarie. Microsoft è tuttavia titolare autonomo del trattamento di questi dati: in base alle condizioni d’uso di Clarity, può utilizzarli anche per finalità proprie, tra cui il miglioramento dei suoi prodotti e la pubblicità (Microsoft Advertising). L’{ms} spiega come Microsoft tratta i dati personali.</>,
    msPrivacy: 'Informativa sulla privacy di Microsoft',
    s6: 'Microsoft Clarity conserva le registrazioni di sessione per 30 giorni e i dati delle mappe di calore e dei clic per 9 mesi. Una registrazione che salviamo viene conservata per 9 mesi.',
    s7Intro: 'Non vendiamo i Suoi dati personali. I seguenti servizi di terze parti trattano dati nell’ambito delle nostre operazioni:',
    s7Item: 'Microsoft Clarity: registrazioni di sessione e mappe di calore (Microsoft è titolare autonomo del trattamento, si veda la sezione 4a)',
    s8aItem: { strong: 'Microsoft Clarity', body: '(Microsoft Ireland Operations Limited, Irlanda, UE; Microsoft Corporation, USA): i trasferimenti dalla società irlandese di Microsoft a Microsoft Corporation sono coperti dalle clausole contrattuali tipo e Microsoft Corporation è certificata nell’ambito dell’EU–US Data Privacy Framework.' },
  },
  nl: {
    s2: 'Als u cookies accepteert, gebruiken wij ook Microsoft Clarity om klikken, scrollen en muisbewegingen vast te leggen voor sessieopnamen en heatmaps. In paragraaf 4a leest u hoe dat werkt.',
    s3Analytics: 'gebruikt door Google Analytics 4 en Microsoft Clarity om te begrijpen hoe bezoekers onze site gebruiken. Gepseudonimiseerd verzameld.',
    s4aTitle: '4a. Microsoft Clarity',
    s4aBody1: 'Als u cookies accepteert, legt Microsoft Clarity klikken, scrollen en muisbewegingen op onze pagina’s vast. Wij bekijken die als sessieopnamen en heatmaps om te zien welke delen van een pagina verwarrend zijn. Wat u in een formulierveld typt, wordt al in uw browser gemaskeerd en nooit naar Microsoft verzonden. Clarity koppelt bezoeken vanuit dezelfde browser aan elkaar via een willekeurige identificatiecode in een cookie. De gegevens bevatten geen naam of e-mailadres, maar door die code zijn het gepseudonimiseerde persoonsgegevens in de zin van de AVG. Als u cookies weigert, wordt Clarity helemaal niet geladen.',
    s4aBody2: (ms) => <>Wij gebruiken Clarity-gegevens niet voor advertenties. Als u cookies accepteert, geeft onze site Clarity alleen toestemming voor analyse, niet voor advertenties. Microsoft is echter zelfstandig verwerkingsverantwoordelijke voor deze gegevens: volgens de gebruiksvoorwaarden van Clarity mag Microsoft ze ook voor eigen doeleinden gebruiken, onder meer om zijn producten te verbeteren en voor advertenties (Microsoft Advertising). In de {ms} leest u hoe Microsoft met persoonsgegevens omgaat.</>,
    msPrivacy: 'privacyverklaring van Microsoft',
    s6: 'Microsoft Clarity bewaart sessieopnamen 30 dagen en heatmap- en klikgegevens 9 maanden. Een opname die wij opslaan, blijft 9 maanden bewaard.',
    s7Intro: 'Wij verkopen uw persoonsgegevens niet. De volgende externe diensten verwerken gegevens als onderdeel van onze activiteiten:',
    s7Item: 'Microsoft Clarity: sessieopnamen en heatmaps (Microsoft is zelfstandig verwerkingsverantwoordelijke, zie paragraaf 4a)',
    s8aItem: { strong: 'Microsoft Clarity', body: '(Microsoft Ireland Operations Limited, Ierland, EU; Microsoft Corporation, VS): doorgiften van de Ierse Microsoft-vennootschap aan Microsoft Corporation worden gedekt door de standaardcontractbepalingen, en Microsoft Corporation is gecertificeerd onder het EU–US Data Privacy Framework.' },
  },
  sv: {
    s2: 'Om du godkänner cookies använder vi också Microsoft Clarity, som samlar in klick, scrollning och musrörelser för sessionsinspelningar och värmekartor. I avsnitt 4a förklarar vi hur det fungerar.',
    s3Analytics: 'används av Google Analytics 4 och Microsoft Clarity för att förstå hur besökare interagerar med vår webbplats. Samlas in pseudonymt.',
    s4aTitle: '4a. Microsoft Clarity',
    s4aBody1: 'Om du godkänner cookies registrerar Microsoft Clarity klick, scrollning och musrörelser på våra sidor. Vi tittar på dem som sessionsinspelningar och värmekartor för att se vilka delar av en sida som förvirrar. Det du skriver i ett formulärfält maskeras redan i din webbläsare och skickas aldrig till Microsoft. Clarity kopplar ihop besök från samma webbläsare med en slumpmässig identifierare som sparas i en cookie. Uppgifterna innehåller inte ditt namn eller din e-postadress, men identifieraren gör dem till pseudonyma personuppgifter enligt GDPR. Om du avböjer cookies laddas Clarity inte alls.',
    s4aBody2: (ms) => <>Vi använder inte Clarity-data för annonsering. När du godkänner cookies ger vår webbplats Clarity samtycke endast för analys, inte för annonsering. Microsoft är dock självständigt personuppgiftsansvarig för dessa uppgifter: enligt Claritys användarvillkor får Microsoft även använda dem för egna ändamål, bland annat för att förbättra sina produkter och för annonsering (Microsoft Advertising). I {ms} kan du läsa hur Microsoft hanterar personuppgifter.</>,
    msPrivacy: 'Microsofts sekretesspolicy',
    s6: 'Microsoft Clarity sparar sessionsinspelningar i 30 dagar och data från värmekartor och klick i 9 månader. En inspelning som vi väljer att spara finns kvar i 9 månader.',
    s7Intro: 'Vi säljer inte dina personuppgifter. Följande tredjepartstjänster behandlar uppgifter som en del av vår verksamhet:',
    s7Item: 'Microsoft Clarity: sessionsinspelningar och värmekartor (Microsoft är självständigt personuppgiftsansvarig, se avsnitt 4a)',
    s8aItem: { strong: 'Microsoft Clarity', body: '(Microsoft Ireland Operations Limited, Irland, EU; Microsoft Corporation, USA): överföringar från Microsofts irländska bolag till Microsoft Corporation omfattas av standardavtalsklausuler, och Microsoft Corporation är certifierat enligt EU–US Data Privacy Framework.' },
  },
};

/**
 * Kumppanirivit kohtiin 3, 7, 8 ja 8a, varianttikohtaisesti (6.10.2026). Ne ovat @harvest-stop-merkin alla, koska
 * esirenderöinti haravoi kaiken merkin yläpuolisen jokaisen sivuston staattiseen HTML:ään. Hinta: myös matkailusivustojen
 * staattisesta tietosuojasivusta puuttuvat nämä neljä riviä; selaimessa piirtyvä sivu on ennallaan.
 */
interface PartnerPrivacyCopy {
  s3Affiliate: { strong: string; body: string };
  s7Affiliate: string;
  s8Body2: string;
  s8aAffiliate: { strong: string; body: string };
}
/** Matkailusivustot (oletus): siirretty sanasta sanaan COPYsta. */
const TRAVEL_PRIVACY: Record<Lang, PartnerPrivacyCopy> = {
  en: {
    s3Affiliate: { strong: 'Affiliate cookies', body: 'placed when you click affiliate links (e.g. Adtraction, Daisycon or Travelpayouts tracking). These help us attribute referral commissions.' },
    s7Affiliate: 'Adtraction, Daisycon, Travelpayouts and Trip.com: affiliate link tracking when you click booking or partner links',
    s8Body2: 'We participate in affiliate programmes through the Adtraction, Daisycon and Travelpayouts networks and in the Trip.com partner programme; partners include Sembo, Lomarengas, Trip.com, DiscoverCars and EconomyBookings. When you click an affiliate link and make a purchase or booking, we may receive a commission at no additional cost to you.',
    s8aAffiliate: { strong: 'Adtraction / Daisycon / Travelpayouts / Trip.com', body: '(Adtraction AB, Sweden, EU; Daisycon B.V., the Netherlands, EU; Travelpayouts and Trip.com, international): transfers outside the EU/EEA are covered by Standard Contractual Clauses.' },
  },
  fi: {
    s3Affiliate: { strong: 'Kumppanievästeet', body: 'asetetaan, kun klikkaat kumppanilinkkiä (esim. Adtraction-, Daisycon- tai Travelpayouts-seuranta). Näiden avulla varauspalvelut kohdistavat komission oikealle lähteelle.' },
    s7Affiliate: 'Adtraction, Daisycon, Travelpayouts ja Trip.com: varaus- ja kumppanilinkkien klikkausten seuranta',
    s8Body2: 'Osallistumme kumppaniohjelmiin Adtraction-, Daisycon- ja Travelpayouts-verkostojen sekä Trip.comin kumppaniohjelman kautta; kumppaneitamme ovat mm. Sembo, Lomarengas, Trip.com, DiscoverCars ja EconomyBookings. Kun klikkaat kumppanilinkkiä ja teet ostoksen tai varauksen, voimme saada pienen komission ilman lisäkustannuksia sinulle.',
    s8aAffiliate: { strong: 'Adtraction / Daisycon / Travelpayouts / Trip.com', body: '(Adtraction AB, Ruotsi, EU; Daisycon B.V., Alankomaat, EU; Travelpayouts ja Trip.com, kansainväliset): EU/ETA-alueen ulkopuoliset siirrot on katettu vakiosopimuslausekkein (SCC).' },
  },
  de: {
    s3Affiliate: { strong: 'Partner-Cookies', body: 'werden gesetzt, wenn Sie auf Partnerlinks klicken (z. B. Adtraction-, Daisycon- oder Travelpayouts-Tracking). So lassen sich Provisionen korrekt zuordnen.' },
    s7Affiliate: 'Adtraction, Daisycon, Travelpayouts und Trip.com: Tracking von Klicks auf Buchungs- und Partnerlinks',
    s8Body2: 'Wir nehmen über die Netzwerke Adtraction, Daisycon und Travelpayouts sowie am Partnerprogramm von Trip.com an Partnerprogrammen teil; zu unseren Partnern zählen Sembo, Lomarengas, Trip.com, DiscoverCars und EconomyBookings. Wenn Sie über einen Partnerlink eine Buchung oder einen Kauf tätigen, erhalten wir ggf. eine kleine Provision, für Sie ohne zusätzliche Kosten.',
    s8aAffiliate: { strong: 'Adtraction / Daisycon / Travelpayouts / Trip.com', body: '(Adtraction AB, Schweden, EU; Daisycon B.V., die Niederlande, EU; Travelpayouts und Trip.com, international): Übermittlungen außerhalb der EU/des EWR sind durch Standardvertragsklauseln abgedeckt.' },
  },
  ja: {
    s3Affiliate: { strong: 'アフィリエイトクッキー', body: 'アフィリエイトリンク（例：Adtraction / Daisycon / Travelpayouts のトラッキング）をクリックしたときに設定されます。紹介料の帰属に役立ちます。' },
    s7Affiliate: 'Adtraction、Daisycon、Travelpayouts、Trip.com：予約・パートナーリンクのクリック追跡',
    s8Body2: 'Adtraction、Daisycon、Travelpayouts の各ネットワーク、および Trip.com のパートナープログラムを通じてアフィリエイトプログラムに参加しています（パートナー例：Sembo、Lomarengas、Trip.com、DiscoverCars、EconomyBookings）。アフィリエイトリンクからご予約・ご購入された場合、お客様には追加費用なしで当社が手数料を受け取ることがあります。',
    s8aAffiliate: { strong: 'Adtraction / Daisycon / Travelpayouts / Trip.com', body: '（Adtraction AB（スウェーデン、EU）、Daisycon B.V.（オランダ、EU）、Travelpayouts と Trip.com（国際））：EU/EEA 域外への移転は標準契約条項（SCC）の対象です。' },
  },
  es: {
    s3Affiliate: { strong: 'Cookies de afiliados', body: 'se establecen cuando hace clic en enlaces de afiliados (por ejemplo, seguimiento de Adtraction, Daisycon o Travelpayouts). Permiten atribuir las comisiones por referencia.' },
    s7Affiliate: 'Adtraction, Daisycon, Travelpayouts y Trip.com: seguimiento de clics en enlaces de reserva y de afiliados',
    s8Body2: 'Participamos en programas de afiliación a través de las redes Adtraction, Daisycon y Travelpayouts y del programa de socios de Trip.com; entre nuestros socios están Sembo, Lomarengas, Trip.com, DiscoverCars y EconomyBookings. Cuando hace clic en un enlace de afiliado y realiza una compra o reserva, podemos recibir una comisión sin costo adicional para usted.',
    s8aAffiliate: { strong: 'Adtraction / Daisycon / Travelpayouts / Trip.com', body: '(Adtraction AB, Suecia, UE; Daisycon B.V., Países Bajos, UE; Travelpayouts y Trip.com, internacionales): las transferencias fuera de la UE/EEE están amparadas por Cláusulas Contractuales Tipo.' },
  },
  'pt-BR': {
    s3Affiliate: { strong: 'Cookies de afiliados', body: 'definidos quando você clica em links de afiliados (por exemplo, rastreamento da Adtraction, da Daisycon ou da Travelpayouts). Ajudam a atribuir as comissões de indicação.' },
    s7Affiliate: 'Adtraction, Daisycon, Travelpayouts e Trip.com: rastreamento de cliques em links de reserva e afiliados',
    s8Body2: 'Participamos de programas de afiliados por meio das redes Adtraction, Daisycon e Travelpayouts e do programa de parceiros da Trip.com; entre os parceiros estão Sembo, Lomarengas, Trip.com, DiscoverCars e EconomyBookings. Quando você clica em um link de afiliado e faz uma compra ou reserva, podemos receber uma comissão sem custo adicional para você.',
    s8aAffiliate: { strong: 'Adtraction / Daisycon / Travelpayouts / Trip.com', body: '(Adtraction AB, Suécia, UE; Daisycon B.V., Países Baixos, UE; Travelpayouts e Trip.com, internacionais): transferências para fora da UE/EEE são cobertas pelas Cláusulas Contratuais Padrão.' },
  },
  'zh-CN': {
    s3Affiliate: { strong: '联盟 cookie', body: '当您点击联盟链接（例如 Adtraction、Daisycon 或 Travelpayouts 追踪）时设置，用于归因推荐佣金。' },
    s7Affiliate: 'Adtraction、Daisycon、Travelpayouts 与 Trip.com：点击预订与合作伙伴链接的追踪',
    s8Body2: '我们通过 Adtraction、Daisycon 和 Travelpayouts 网络以及 Trip.com 合作伙伴计划参与联盟计划，合作伙伴包括 Sembo、Lomarengas、Trip.com、DiscoverCars 和 EconomyBookings。当您点击联盟链接并完成购买或预订时，我们可能获得佣金，而您无需承担任何额外费用。',
    s8aAffiliate: { strong: 'Adtraction / Daisycon / Travelpayouts / Trip.com', body: '（Adtraction AB，瑞典，欧盟；Daisycon B.V.，荷兰，欧盟；Travelpayouts 与 Trip.com，国际）：欧盟/欧洲经济区以外的传输受标准合同条款（SCC）保护。' },
  },
  ko: {
    s3Affiliate: { strong: '제휴 쿠키', body: '제휴 링크 클릭 시 설정(예: Adtraction, Daisycon, Travelpayouts 추적). 추천 수수료 귀속에 사용됩니다.' },
    s7Affiliate: 'Adtraction, Daisycon, Travelpayouts, Trip.com: 예약·파트너 링크 클릭 추적',
    s8Body2: '당사는 Adtraction, Daisycon, Travelpayouts 네트워크와 Trip.com 파트너 프로그램을 통해 제휴 프로그램에 참여합니다. 파트너로는 Sembo, Lomarengas, Trip.com, DiscoverCars, EconomyBookings 등이 있습니다. 제휴 링크를 통해 구매 또는 예약을 하시면 귀하에게 추가 비용이 발생하지 않으며, 당사가 수수료를 받습니다.',
    s8aAffiliate: { strong: 'Adtraction / Daisycon / Travelpayouts / Trip.com', body: '(Adtraction AB, 스웨덴, EU; Daisycon B.V., 네덜란드, EU; Travelpayouts 및 Trip.com, 국제): EU/EEA 역외 이전에는 표준계약조항(SCC)이 적용됩니다.' },
  },
  fr: {
    s3Affiliate: { strong: 'Cookies d\'affiliation', body: 'déposés lorsque vous cliquez sur un lien d\'affiliation (par exemple suivi Adtraction, Daisycon ou Travelpayouts). Ils permettent d\'attribuer les commissions de référencement.' },
    s7Affiliate: 'Adtraction, Daisycon, Travelpayouts et Trip.com : suivi des clics sur les liens de réservation et d\'affiliation',
    s8Body2: 'Nous participons à des programmes d\'affiliation via les réseaux Adtraction, Daisycon et Travelpayouts ainsi qu\'au programme partenaire de Trip.com ; nos partenaires incluent Sembo, Lomarengas, Trip.com, DiscoverCars et EconomyBookings. Lorsque vous cliquez sur un lien d\'affiliation et effectuez un achat ou une réservation, nous pouvons percevoir une commission sans coût supplémentaire pour vous.',
    s8aAffiliate: { strong: 'Adtraction / Daisycon / Travelpayouts / Trip.com', body: '(Adtraction AB, Suède, UE ; Daisycon B.V., Pays-Bas, UE ; Travelpayouts et Trip.com, internationaux) : les transferts hors UE/EEE sont couverts par les clauses contractuelles types.' },
  },
  it: {
    s3Affiliate: { strong: 'Cookie di affiliazione', body: 'impostati quando Lei clicca su link di affiliazione (ad esempio tracciamento Adtraction, Daisycon o Travelpayouts). Permettono di attribuire le commissioni di affiliazione.' },
    s7Affiliate: 'Adtraction, Daisycon, Travelpayouts e Trip.com: tracciamento dei clic su link di prenotazione e affiliazione',
    s8Body2: 'Partecipiamo a programmi di affiliazione tramite le reti Adtraction, Daisycon e Travelpayouts e il programma partner di Trip.com; tra i nostri partner figurano Sembo, Lomarengas, Trip.com, DiscoverCars ed EconomyBookings. Quando Lei clicca su un link di affiliazione ed effettua un acquisto o una prenotazione, potremmo ricevere una commissione senza costi aggiuntivi per Lei.',
    s8aAffiliate: { strong: 'Adtraction / Daisycon / Travelpayouts / Trip.com', body: '(Adtraction AB, Svezia, UE; Daisycon B.V., Paesi Bassi, UE; Travelpayouts e Trip.com, internazionali): i trasferimenti al di fuori dell\'UE/SEE sono coperti dalle clausole contrattuali tipo.' },
  },
  nl: {
    s3Affiliate: { strong: 'Affiliatecookies', body: 'geplaatst wanneer u op affiliatelinks klikt (bijv. Adtraction-, Daisycon- of Travelpayouts-tracking). Deze helpen ons verwijzingscommissies toe te wijzen.' },
    s7Affiliate: 'Adtraction, Daisycon, Travelpayouts en Trip.com: tracking van klikken op boekings- en affiliatelinks',
    s8Body2: 'Wij nemen deel aan affiliateprogramma\'s via de netwerken Adtraction, Daisycon en Travelpayouts en via het partnerprogramma van Trip.com; tot onze partners behoren Sembo, Lomarengas, Trip.com, DiscoverCars en EconomyBookings. Wanneer u op een affiliatelink klikt en een aankoop of boeking doet, kunnen wij een commissie ontvangen zonder extra kosten voor u.',
    s8aAffiliate: { strong: 'Adtraction / Daisycon / Travelpayouts / Trip.com', body: '(Adtraction AB, Zweden, EU; Daisycon B.V., Nederland, EU; Travelpayouts en Trip.com, internationaal): doorgiften buiten de EU/EER worden gedekt door de standaardcontractbepalingen.' },
  },
  sv: {
    s3Affiliate: { strong: 'Affiliatecookies', body: 'placeras när du klickar på affiliatelänkar (t.ex. Adtraction-, Daisycon- eller Travelpayouts-spårning). De hjälper oss att attribuera hänvisningsprovisioner.' },
    s7Affiliate: 'Adtraction, Daisycon, Travelpayouts och Trip.com: spårning av affiliatelänkar när du klickar på boknings- eller partnerlänkar',
    s8Body2: 'Vi deltar i affiliateprogram via nätverken Adtraction, Daisycon och Travelpayouts samt i Trip.coms partnerprogram; bland våra partner finns Sembo, Lomarengas, Trip.com, DiscoverCars och EconomyBookings. När du klickar på en affiliatelänk och gör ett köp eller en bokning kan vi få en provision utan extra kostnad för dig.',
    s8aAffiliate: { strong: 'Adtraction / Daisycon / Travelpayouts / Trip.com', body: '(Adtraction AB, Sverige, EU; Daisycon B.V., Nederländerna, EU; Travelpayouts och Trip.com, internationella): överföringar utanför EU/EES omfattas av standardavtalsklausuler.' },
  },
};
/**
 * Kauppaversio (`variant="shop"`): laplandstore.fi ja laplandgifts.com. Kaupat linkittävät suomalaisiin kauppoihin Adtractionin
 * (Kulta-Center, Scandinavian Outdoor, Halti, Finlayson, Ivalo.com, Sukkamestarit) ja Daisyconin (Suomikauppa, Nordicbuddies)
 * kautta (redirect-workerin PARTNERS 6.10.2026); kumppanilista sama kuin TermsContentin kauppaversiossa. Vesan hyväksymä 6.10.2026.
 */
const SHOP_PRIVACY: Record<Lang, PartnerPrivacyCopy> = {
  en: {
    s3Affiliate: { strong: 'Affiliate cookies', body: 'placed when you click affiliate links (e.g. Adtraction or Daisycon tracking). These help us attribute referral commissions.' },
    s7Affiliate: 'Adtraction and Daisycon: affiliate link tracking when you click shop or partner links',
    s8Body2: 'We participate in affiliate programmes through the Adtraction and Daisycon networks; partners include Finnish shops and brands such as Suomikauppa, Nordicbuddies, Finlayson and Scandinavian Outdoor. We also link to shops that pay us nothing. When you click an affiliate link and make a purchase, we may receive a commission at no additional cost to you.',
    s8aAffiliate: { strong: 'Adtraction / Daisycon', body: '(Adtraction AB, Sweden, EU; Daisycon B.V., the Netherlands, EU): within the EEA.' },
  },
  fi: {
    s3Affiliate: { strong: 'Kumppanievästeet', body: 'asetetaan, kun klikkaat kumppanilinkkiä (esim. Adtraction- tai Daisycon-seuranta). Näiden avulla kaupat kohdistavat komission oikealle lähteelle.' },
    s7Affiliate: 'Adtraction ja Daisycon: kauppa- ja kumppanilinkkien klikkausten seuranta',
    s8Body2: 'Osallistumme kumppaniohjelmiin Adtraction- ja Daisycon-verkostojen kautta; kumppaneitamme ovat muun muassa suomalaiset kaupat ja brändit Suomikauppa, Nordicbuddies, Finlayson ja Scandinavian Outdoor. Linkitämme myös kauppoihin, joista emme saa mitään. Kun klikkaat kumppanilinkkiä ja teet ostoksen, voimme saada pienen komission ilman lisäkustannuksia sinulle.',
    s8aAffiliate: { strong: 'Adtraction / Daisycon', body: '(Adtraction AB, Ruotsi, EU; Daisycon B.V., Alankomaat, EU): ETA-alueen sisäpuolella.' },
  },
  de: {
    s3Affiliate: { strong: 'Partner-Cookies', body: 'werden gesetzt, wenn Sie auf Partnerlinks klicken (z. B. Adtraction- oder Daisycon-Tracking). So lassen sich Provisionen korrekt zuordnen.' },
    s7Affiliate: 'Adtraction und Daisycon: Tracking von Klicks auf Shop- und Partnerlinks',
    s8Body2: 'Wir nehmen über die Netzwerke Adtraction und Daisycon an Partnerprogrammen teil; zu unseren Partnern zählen finnische Shops und Marken wie Suomikauppa, Nordicbuddies, Finlayson und Scandinavian Outdoor. Wir verlinken auch Shops, die uns nichts zahlen. Wenn Sie über einen Partnerlink einen Kauf tätigen, erhalten wir ggf. eine kleine Provision, für Sie ohne zusätzliche Kosten.',
    s8aAffiliate: { strong: 'Adtraction / Daisycon', body: '(Adtraction AB, Schweden, EU; Daisycon B.V., die Niederlande, EU): innerhalb des EWR.' },
  },
  ja: {
    s3Affiliate: { strong: 'アフィリエイトクッキー', body: 'アフィリエイトリンク（例：Adtraction / Daisycon のトラッキング）をクリックしたときに設定されます。紹介料の帰属に役立ちます。' },
    s7Affiliate: 'Adtraction、Daisycon：ショップ・パートナーリンクのクリック追跡',
    s8Body2: 'Adtraction と Daisycon の各ネットワークを通じてアフィリエイトプログラムに参加しています（パートナー例：Suomikauppa、Nordicbuddies、Finlayson、Scandinavian Outdoor などのフィンランドの店舗やブランド）。報酬の発生しない店舗にもリンクしています。アフィリエイトリンクからご購入された場合、お客様には追加費用なしで当社が手数料を受け取ることがあります。',
    s8aAffiliate: { strong: 'Adtraction / Daisycon', body: '（Adtraction AB（スウェーデン、EU）、Daisycon B.V.（オランダ、EU））：EEA 内。' },
  },
  es: {
    s3Affiliate: { strong: 'Cookies de afiliados', body: 'se establecen cuando hace clic en enlaces de afiliados (por ejemplo, seguimiento de Adtraction o Daisycon). Permiten atribuir las comisiones por referencia.' },
    s7Affiliate: 'Adtraction y Daisycon: seguimiento de clics en enlaces de tiendas y de afiliados',
    s8Body2: 'Participamos en programas de afiliación a través de las redes Adtraction y Daisycon; entre nuestros socios están tiendas y marcas finlandesas como Suomikauppa, Nordicbuddies, Finlayson y Scandinavian Outdoor. También enlazamos a tiendas que no nos pagan nada. Cuando hace clic en un enlace de afiliado y realiza una compra, podemos recibir una comisión sin costo adicional para usted.',
    s8aAffiliate: { strong: 'Adtraction / Daisycon', body: '(Adtraction AB, Suecia, UE; Daisycon B.V., Países Bajos, UE): dentro del EEE.' },
  },
  'pt-BR': {
    s3Affiliate: { strong: 'Cookies de afiliados', body: 'definidos quando você clica em links de afiliados (por exemplo, rastreamento da Adtraction ou da Daisycon). Ajudam a atribuir as comissões de indicação.' },
    s7Affiliate: 'Adtraction e Daisycon: rastreamento de cliques em links de lojas e afiliados',
    s8Body2: 'Participamos de programas de afiliados por meio das redes Adtraction e Daisycon; entre os parceiros estão lojas e marcas finlandesas como Suomikauppa, Nordicbuddies, Finlayson e Scandinavian Outdoor. Também direcionamos a lojas que não nos pagam nada. Quando você clica em um link de afiliado e faz uma compra, podemos receber uma comissão sem custo adicional para você.',
    s8aAffiliate: { strong: 'Adtraction / Daisycon', body: '(Adtraction AB, Suécia, UE; Daisycon B.V., Países Baixos, UE): dentro do EEE.' },
  },
  'zh-CN': {
    s3Affiliate: { strong: '联盟 cookie', body: '当您点击联盟链接（例如 Adtraction 或 Daisycon 追踪）时设置，用于归因推荐佣金。' },
    s7Affiliate: 'Adtraction 与 Daisycon：点击商店与合作伙伴链接的追踪',
    s8Body2: '我们通过 Adtraction 和 Daisycon 网络参与联盟计划，合作伙伴包括 Suomikauppa、Nordicbuddies、Finlayson、Scandinavian Outdoor 等芬兰商店和品牌。我们也会链接到不向我们付费的商店。当您点击联盟链接并完成购买时，我们可能获得佣金，而您无需承担任何额外费用。',
    s8aAffiliate: { strong: 'Adtraction / Daisycon', body: '（Adtraction AB，瑞典，欧盟；Daisycon B.V.，荷兰，欧盟）：位于欧洲经济区内。' },
  },
  ko: {
    s3Affiliate: { strong: '제휴 쿠키', body: '제휴 링크 클릭 시 설정(예: Adtraction, Daisycon 추적). 추천 수수료 귀속에 사용됩니다.' },
    s7Affiliate: 'Adtraction, Daisycon: 상점·파트너 링크 클릭 추적',
    s8Body2: '당사는 Adtraction과 Daisycon 네트워크를 통해 제휴 프로그램에 참여합니다. 파트너로는 Suomikauppa, Nordicbuddies, Finlayson, Scandinavian Outdoor 등 핀란드 상점과 브랜드가 있습니다. 당사에 아무런 대가를 지급하지 않는 상점으로도 연결합니다. 제휴 링크를 통해 구매를 하시면 귀하에게 추가 비용이 발생하지 않으며, 당사가 수수료를 받을 수 있습니다.',
    s8aAffiliate: { strong: 'Adtraction / Daisycon', body: '(Adtraction AB, 스웨덴, EU; Daisycon B.V., 네덜란드, EU): EEA 내.' },
  },
  fr: {
    s3Affiliate: { strong: 'Cookies d\'affiliation', body: 'déposés lorsque vous cliquez sur un lien d\'affiliation (par exemple suivi Adtraction ou Daisycon). Ils permettent d\'attribuer les commissions de référencement.' },
    s7Affiliate: 'Adtraction et Daisycon : suivi des clics sur les liens de boutique et d\'affiliation',
    s8Body2: 'Nous participons à des programmes d\'affiliation via les réseaux Adtraction et Daisycon ; nos partenaires incluent des boutiques et marques finlandaises telles que Suomikauppa, Nordicbuddies, Finlayson et Scandinavian Outdoor. Nous renvoyons également vers des boutiques qui ne nous versent rien. Lorsque vous cliquez sur un lien d\'affiliation et effectuez un achat, nous pouvons percevoir une commission sans coût supplémentaire pour vous.',
    s8aAffiliate: { strong: 'Adtraction / Daisycon', body: '(Adtraction AB, Suède, UE ; Daisycon B.V., Pays-Bas, UE) : au sein de l\'EEE.' },
  },
  it: {
    s3Affiliate: { strong: 'Cookie di affiliazione', body: 'impostati quando Lei clicca su link di affiliazione (ad esempio tracciamento Adtraction o Daisycon). Permettono di attribuire le commissioni di affiliazione.' },
    s7Affiliate: 'Adtraction e Daisycon: tracciamento dei clic su link di negozi e affiliazione',
    s8Body2: 'Partecipiamo a programmi di affiliazione tramite le reti Adtraction e Daisycon; tra i nostri partner figurano negozi e marchi finlandesi come Suomikauppa, Nordicbuddies, Finlayson e Scandinavian Outdoor. Rimandiamo anche a negozi che non ci corrispondono nulla. Quando Lei clicca su un link di affiliazione ed effettua un acquisto, potremmo ricevere una commissione senza costi aggiuntivi per Lei.',
    s8aAffiliate: { strong: 'Adtraction / Daisycon', body: '(Adtraction AB, Svezia, UE; Daisycon B.V., Paesi Bassi, UE): all\'interno del SEE.' },
  },
  nl: {
    s3Affiliate: { strong: 'Affiliatecookies', body: 'geplaatst wanneer u op affiliatelinks klikt (bijv. Adtraction- of Daisycon-tracking). Deze helpen ons verwijzingscommissies toe te wijzen.' },
    s7Affiliate: 'Adtraction en Daisycon: tracking van klikken op winkel- en affiliatelinks',
    s8Body2: 'Wij nemen deel aan affiliateprogramma\'s via de netwerken Adtraction en Daisycon; tot onze partners behoren Finse winkels en merken zoals Suomikauppa, Nordicbuddies, Finlayson en Scandinavian Outdoor. Wij verwijzen ook naar winkels die ons niets betalen. Wanneer u op een affiliatelink klikt en een aankoop doet, kunnen wij een commissie ontvangen zonder extra kosten voor u.',
    s8aAffiliate: { strong: 'Adtraction / Daisycon', body: '(Adtraction AB, Zweden, EU; Daisycon B.V., Nederland, EU): binnen de EER.' },
  },
  sv: {
    s3Affiliate: { strong: 'Affiliatecookies', body: 'placeras när du klickar på affiliatelänkar (t.ex. Adtraction- eller Daisycon-spårning). De hjälper oss att attribuera hänvisningsprovisioner.' },
    s7Affiliate: 'Adtraction och Daisycon: spårning av affiliatelänkar när du klickar på butiks- eller partnerlänkar',
    s8Body2: 'Vi deltar i affiliateprogram via nätverken Adtraction och Daisycon; bland våra partner finns finländska butiker och varumärken som Suomikauppa, Nordicbuddies, Finlayson och Scandinavian Outdoor. Vi länkar även till butiker som inte betalar oss något. När du klickar på en affiliatelänk och gör ett köp kan vi få en provision utan extra kostnad för dig.',
    s8aAffiliate: { strong: 'Adtraction / Daisycon', body: '(Adtraction AB, Sverige, EU; Daisycon B.V., Nederländerna, EU): inom EES.' },
  },
};

/**
 * Lentohaku (Travelpayouts), vain `flightSearch`-propilla (laplandflights.fi): rivi kohtaan 3 ja kohtaan 7.
 * Haravointimerkin alla samasta syystä kuin kumppanirivit: muut sivustot eivät lataa hakua.
 */
interface FlightSearchPrivacyCopy {
  s3Flight: { strong: string; body: string };
  s7Flight: string;
}

const FLIGHT_SEARCH_PRIVACY: Record<Lang, FlightSearchPrivacyCopy> = {
  en: {
    s3Flight: { strong: 'Flight search cookies', body: 'placed by the Travelpayouts flight search, which loads only after you accept cookies. Our Cookie Policy lists their names and durations.' },
    s7Flight: 'Travelpayouts: flight search, only after you accept cookies (results from Aviasales and its partners)',
  },
  fi: {
    s3Flight: { strong: 'Lentohaun evästeet', body: 'Travelpayoutsin lentohaku asettaa ne vasta, kun olet hyväksynyt evästeet. Evästekäytännössämme luetellaan niiden nimet ja kestot.' },
    s7Flight: 'Travelpayouts: lentohaku, vasta kun hyväksyt evästeet (tulokset Aviasalesilta ja sen kumppaneilta)',
  },
  de: {
    s3Flight: { strong: 'Cookies der Flugsuche', body: 'werden von der Flugsuche von Travelpayouts gesetzt, die erst geladen wird, wenn Sie Cookies akzeptieren. Namen und Speicherdauer stehen in unserer Cookie-Richtlinie.' },
    s7Flight: 'Travelpayouts: Flugsuche, erst wenn Sie Cookies akzeptieren (Ergebnisse von Aviasales und dessen Partnern)',
  },
  ja: {
    s3Flight: { strong: 'フライト検索のクッキー', body: 'Travelpayouts のフライト検索が設定します。この検索はクッキーに同意した後にのみ読み込まれます。名称と保存期間はクッキーポリシーに記載しています。' },
    s7Flight: 'Travelpayouts：フライト検索（クッキーへの同意後のみ、検索結果は Aviasales とそのパートナーが提供）',
  },
  es: {
    s3Flight: { strong: 'Cookies del buscador de vuelos', body: 'las establece el buscador de vuelos de Travelpayouts, que solo se carga cuando usted acepta las cookies. Nuestra Política de Cookies indica sus nombres y su duración.' },
    s7Flight: 'Travelpayouts: buscador de vuelos, solo si usted acepta las cookies (resultados de Aviasales y sus socios)',
  },
  'pt-BR': {
    s3Flight: { strong: 'Cookies da busca de voos', body: 'definidos pela busca de voos da Travelpayouts, que só carrega depois que você aceita os cookies. Nossa Política de Cookies lista os nomes e a duração deles.' },
    s7Flight: 'Travelpayouts: busca de voos, só depois que você aceita os cookies (resultados da Aviasales e de seus parceiros)',
  },
  'zh-CN': {
    s3Flight: { strong: '机票搜索 cookie', body: '由 Travelpayouts 机票搜索设置，该搜索只有在您接受 cookie 后才会加载。其名称和保留期限列于我们的 Cookie 政策中。' },
    s7Flight: 'Travelpayouts：机票搜索（仅在您接受 cookie 后；结果来自 Aviasales 及其合作伙伴）',
  },
  ko: {
    s3Flight: { strong: '항공권 검색 쿠키', body: 'Travelpayouts 항공권 검색이 설정하며, 이 검색은 쿠키에 동의하신 후에만 불러옵니다. 이름과 보관 기간은 쿠키 정책에 나와 있습니다.' },
    s7Flight: 'Travelpayouts: 항공권 검색(쿠키 동의 후에만, 검색 결과는 Aviasales와 그 파트너 제공)',
  },
  fr: {
    s3Flight: { strong: 'Cookies de la recherche de vols', body: "déposés par la recherche de vols de Travelpayouts, qui ne se charge qu'après votre acceptation des cookies. Notre politique de cookies indique leurs noms et leurs durées." },
    s7Flight: "Travelpayouts : recherche de vols, uniquement après votre acceptation des cookies (résultats d'Aviasales et de ses partenaires)",
  },
  it: {
    s3Flight: { strong: 'Cookie della ricerca voli', body: 'impostati dalla ricerca voli di Travelpayouts, che si carica solo dopo che Lei ha accettato i cookie. La nostra Informativa sui Cookie ne indica i nomi e la durata.' },
    s7Flight: 'Travelpayouts: ricerca voli, solo dopo che Lei ha accettato i cookie (risultati di Aviasales e dei suoi partner)',
  },
  nl: {
    s3Flight: { strong: 'Cookies van de vluchtzoeker', body: 'geplaatst door de vluchtzoeker van Travelpayouts, die pas wordt geladen nadat u cookies heeft geaccepteerd. Ons Cookiebeleid vermeldt hun namen en bewaartermijnen.' },
    s7Flight: 'Travelpayouts: vluchtzoeker, pas nadat u cookies heeft geaccepteerd (resultaten van Aviasales en zijn partners)',
  },
  sv: {
    s3Flight: { strong: 'Cookies för flygsökningen', body: 'placeras av Travelpayouts flygsök, som laddas först när du accepterar cookies. Namn och varaktighet finns i vår cookiepolicy.' },
    s7Flight: 'Travelpayouts: flygsök, först när du accepterar cookies (resultat från Aviasales och dess partner)',
  },
};

/**
 * Upotetut YouTube-videot, vain `youtubeEmbeds`-propilla (lapland.blog /finnish-bands/, Vesa hyväksyi 25.10.2026).
 * Kohdat 2a, 3, 4a/4b (oma osio heti kohdan 4 ja Clarityn 4a:n jälkeen), 7 ja 8a. Haravointimerkin alla samasta
 * syystä kuin lentohaku: muut sivustot eivät upota YouTubea, joten teksti ei saa päätyä niiden staattiseen sivuun.
 * Väitteet mitattu livesivulta 25.10.2026 (Playwright, Chrome-UA): ennen painallusta 0 pyyntöä Googlen/YouTuben
 * palvelimiin ja 0 evästettä; painalluksen jälkeen pyynnöt youtube-nocookie.com, google.com, googlevideo.com,
 * ytimg.com, gstatic.com ja googleapis.com, ja youtube-nocookie.com-kehykseen localStorage-merkintöjä (yt-…,
 * ytidb::…). Evästeitä ei syntynyt mittauksessa, mutta Google ei lupaa, ettei niitä synny ⇒ "voi asettaa".
 * Rekisterinpitäjä EU:ssa: Google Ireland Limited (policies.google.com/privacy, luettu 25.10.2026).
 */
interface YoutubePrivacyCopy {
  /** Osion otsikko ilman numeroa; numero (4a tai 4b) lisätään piirrossa. */
  title: string;
  /** Linkkiteksti Googlen tietosuojakäytäntöön. */
  googlePrivacy: string;
  body: (n: string, googleLink: React.ReactNode) => React.ReactNode;
  s2aItem: (n: string) => { strong: string; body: string };
  s3Item: (n: string) => { strong: string; body: string };
  s7Item: string;
  s8aItem: { strong: string; body: string };
}

const YOUTUBE_PRIVACY: Record<Lang, YoutubePrivacyCopy> = {
  en: {
    title: 'Embedded YouTube videos',
    googlePrivacy: 'Google Privacy Policy',
    body: (_n, g) => <>Some of our pages contain videos from YouTube, a service provided in the EU by Google Ireland Limited (Gordon House, Barrow Street, Dublin 4, Ireland). Before you press play, the page shows our own photo in place of the video and loads nothing from YouTube or Google. Only when you press play on a video does your browser load the YouTube player from youtube-nocookie.com, YouTube's privacy-enhanced mode. From then on, Google receives your IP address, details of your browser and device, and the address of our site. YouTube may also place cookies or store similar information in your browser (for example in localStorage) on its own domains. How Google uses this information is described in the {g}. The legal basis is your consent (Art. 6(1)(a)), which you give by pressing play. If you do not press play, nothing is sent to YouTube, and the rest of the page works without the video. You can delete what YouTube has stored through your browser settings. We count presses of the play button with Umami (section 4), without cookies.</>,
    s2aItem: (n) => ({ strong: 'Consent (Art. 6(1)(a))', body: `for playing embedded YouTube videos (section ${n}). You give consent by pressing play on a video; until then, nothing is loaded from YouTube.` }),
    s3Item: (n) => ({ strong: 'YouTube cookies', body: `may be placed by YouTube only after you press play on an embedded video (section ${n}).` }),
    s7Item: 'YouTube (Google): embedded videos, only after you press play',
    s8aItem: { strong: 'YouTube', body: '(Google Ireland Limited, Ireland; Google LLC, USA): Google LLC is covered by the EU–US Data Privacy Framework (DPF).' },
  },
  fi: {
    title: 'Upotetut YouTube-videot',
    googlePrivacy: 'Googlen tietosuojakäytännössä',
    body: (_n, g) => <>Osalla sivuistamme on YouTube-videoita. YouTube on palvelu, jota EU:ssa tarjoaa Google Ireland Limited (Gordon House, Barrow Street, Dublin 4, Irlanti). Ennen kuin painat toistopainiketta, sivulla näkyy videon paikalla oma valokuvamme, eikä sivu lataa mitään YouTubesta tai Googlesta. Vasta kun painat videon toistopainiketta, selaimesi lataa YouTube-soittimen osoitteesta youtube-nocookie.com, joka on YouTuben tehostetun yksityisyyden tila. Siitä lähtien Google saa IP-osoitteesi, tietoja selaimestasi ja laitteestasi sekä sivustomme osoitteen, ja YouTube voi asettaa selaimeesi evästeitä tai tallentaa sinne muuta vastaavaa tietoa (esimerkiksi localStorage-tallenteeseen) omissa verkkotunnuksissaan. Tietojen käytöstä kerrotaan {g}. Käsittelyn oikeusperuste on suostumuksesi (6 art. 1 kohta a), jonka annat painamalla toistopainiketta. Jos et paina sitä, YouTubeen ei lähetetä mitään, ja sivun muu sisältö toimii ilman videota. Voit poistaa YouTuben tallentamat tiedot selaimesi asetuksista. Laskemme toistopainikkeen painallukset Umamilla (kohta 4) ilman evästeitä.</>,
    s2aItem: (n) => ({ strong: 'Suostumus (6 art. 1 kohta a)', body: `upotettujen YouTube-videoiden toistamista varten (kohta ${n}). Annat suostumuksen painamalla videon toistopainiketta; sitä ennen YouTubesta ei ladata mitään.` }),
    s3Item: (n) => ({ strong: 'YouTuben evästeet', body: `YouTube voi asettaa niitä vasta, kun painat upotetun videon toistopainiketta (kohta ${n}).` }),
    s7Item: 'YouTube (Google): upotetut videot, vasta kun painat toistopainiketta',
    s8aItem: { strong: 'YouTube', body: '(Google Ireland Limited, Irlanti; Google LLC, Yhdysvallat): Google LLC kuuluu EU–US Data Privacy Framework (DPF) -järjestelyyn.' },
  },
  de: {
    title: 'Eingebettete YouTube-Videos',
    googlePrivacy: 'Datenschutzerklärung von Google',
    body: (_n, g) => <>Einige unserer Seiten enthalten Videos von YouTube, einem Dienst, der in der EU von Google Ireland Limited (Gordon House, Barrow Street, Dublin 4, Irland) angeboten wird. Bevor Sie auf die Wiedergabeschaltfläche klicken, zeigt die Seite anstelle des Videos ein Foto von uns und lädt nichts von YouTube oder Google. Erst wenn Sie bei einem Video auf die Wiedergabeschaltfläche klicken, lädt Ihr Browser den YouTube-Player im erweiterten Datenschutzmodus von YouTube (youtube-nocookie.com). Ab dann erhält Google Ihre IP-Adresse, Angaben zu Ihrem Browser und Gerät sowie die Adresse unserer Website, und YouTube kann auf seinen eigenen Domains Cookies setzen oder ähnliche Informationen in Ihrem Browser speichern (zum Beispiel im localStorage). Wie Google diese Informationen verwendet, steht in der {g}. Rechtsgrundlage ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO), die Sie mit dem Klick auf die Wiedergabeschaltfläche erteilen. Wenn Sie nicht auf die Wiedergabeschaltfläche klicken, wird nichts an YouTube übermittelt, und die übrige Seite funktioniert ohne das Video. Was YouTube gespeichert hat, können Sie in Ihren Browsereinstellungen löschen. Klicks auf die Wiedergabeschaltfläche zählen wir mit Umami (Abschnitt 4), ohne Cookies.</>,
    s2aItem: (n) => ({ strong: 'Einwilligung (Art. 6 Abs. 1 lit. a)', body: `für die Wiedergabe eingebetteter YouTube-Videos (Abschnitt ${n}). Sie erteilen die Einwilligung mit dem Klick auf die Wiedergabeschaltfläche; bis dahin wird nichts von YouTube geladen.` }),
    s3Item: (n) => ({ strong: 'YouTube-Cookies', body: `kann YouTube erst setzen, nachdem Sie bei einem eingebetteten Video auf die Wiedergabeschaltfläche geklickt haben (Abschnitt ${n}).` }),
    s7Item: 'YouTube (Google): eingebettete Videos, erst nach Ihrem Klick auf die Wiedergabeschaltfläche',
    s8aItem: { strong: 'YouTube', body: '(Google Ireland Limited, Irland; Google LLC, USA): Google LLC ist durch das EU-US Data Privacy Framework (DPF) abgedeckt.' },
  },
  ja: {
    title: '埋め込み YouTube 動画',
    googlePrivacy: 'Google プライバシー ポリシー',
    body: (_n, g) => <>当サイトの一部のページには YouTube の動画を掲載しています。YouTube は、EU では Google Ireland Limited（Gordon House, Barrow Street, Dublin 4, Ireland）が提供するサービスです。再生ボタンを押すまでは、動画の代わりに当方の写真を表示し、YouTube や Google からは何も読み込みません。動画の再生ボタンを押したときに初めて、お使いのブラウザが YouTube のプライバシー強化モードである youtube-nocookie.com からプレーヤーを読み込みます。それ以降、Google はお客様の IP アドレス、ブラウザと端末に関する情報、および当サイトのアドレスを受け取ります。また、YouTube は自社のドメイン上で、お客様のブラウザにクッキーを設定したり、同様の情報（localStorage など）を保存したりすることがあります。Google がこれらの情報をどのように利用するかは、{g}に記載されています。法的根拠はお客様の同意（第6条第1項(a)）で、再生ボタンを押すことで、お客様が同意を与えることになります。再生ボタンを押さなければ YouTube には何も送信されず、動画以外のページ内容はそのままご利用いただけます。YouTube が保存した情報は、ブラウザの設定から削除できます。再生ボタンが押された回数は、クッキーを使用せずに Umami で数えています（第4項）。</>,
    s2aItem: (n) => ({ strong: '同意（第6条第1項(a)）', body: `埋め込み YouTube 動画の再生について（第${n}項）。動画の再生ボタンを押すことで、お客様が同意を与えることになります。それまでは YouTube から何も読み込みません。` }),
    s3Item: (n) => ({ strong: 'YouTube のクッキー', body: `埋め込み動画の再生ボタンを押した後にのみ、YouTube が設定することがあります（第${n}項）。` }),
    s7Item: 'YouTube（Google）：埋め込み動画（再生ボタンを押した後のみ）',
    s8aItem: { strong: 'YouTube', body: '（Google Ireland Limited、アイルランド。Google LLC、米国）：Google LLC は EU–米国データプライバシーフレームワーク（DPF）の対象。' },
  },
  es: {
    title: 'Videos de YouTube insertados',
    googlePrivacy: 'Política de Privacidad de Google',
    body: (_n, g) => <>Algunas de nuestras páginas contienen videos de YouTube, un servicio que en la UE presta Google Ireland Limited (Gordon House, Barrow Street, Dublin 4, Irlanda). Antes de que usted haga clic en el botón de reproducción, la página muestra una foto nuestra en lugar del video y no carga nada de YouTube ni de Google. Solo cuando usted hace clic en el botón de reproducción de un video, su navegador carga el reproductor de YouTube desde youtube-nocookie.com, el modo de privacidad mejorada de YouTube. A partir de ese momento, Google recibe su dirección IP, datos de su navegador y dispositivo y la dirección de nuestro sitio, y YouTube puede establecer cookies o guardar información similar en su navegador (por ejemplo, en localStorage) en sus propios dominios. La forma en que Google utiliza esta información se describe en la {g}. La base jurídica es su consentimiento (Art. 6(1)(a)), que usted otorga al hacer clic en el botón de reproducción. Si no hace clic en él, no se envía nada a YouTube y el resto de la página funciona sin el video. Puede borrar lo que YouTube haya guardado desde la configuración de su navegador. Contamos los clics en el botón de reproducción con Umami (apartado 4), sin cookies.</>,
    s2aItem: (n) => ({ strong: 'Consentimiento (Art. 6(1)(a))', body: `para reproducir videos de YouTube insertados (apartado ${n}). Usted otorga su consentimiento al hacer clic en el botón de reproducción de un video; hasta entonces no se carga nada de YouTube.` }),
    s3Item: (n) => ({ strong: 'Cookies de YouTube', body: `YouTube solo puede establecerlas después de que usted haga clic en el botón de reproducción de un video insertado (apartado ${n}).` }),
    s7Item: 'YouTube (Google): videos insertados, solo después de que usted haga clic en el botón de reproducción',
    s8aItem: { strong: 'YouTube', body: '(Google Ireland Limited, Irlanda; Google LLC, EE. UU.): Google LLC está amparada por el Marco de Privacidad de Datos UE–EE. UU. (DPF).' },
  },
  'pt-BR': {
    title: 'Vídeos do YouTube incorporados',
    googlePrivacy: 'Política de Privacidade do Google',
    body: (_n, g) => <>Algumas das nossas páginas contêm vídeos do YouTube, um serviço oferecido na UE pela Google Ireland Limited (Gordon House, Barrow Street, Dublin 4, Irlanda). Antes de você clicar em reproduzir, a página mostra uma foto nossa no lugar do vídeo e não carrega nada do YouTube nem do Google. Só quando você clica em reproduzir em um vídeo é que o seu navegador carrega o player do YouTube a partir de youtube-nocookie.com, o modo de privacidade avançada do YouTube. A partir daí, o Google recebe o seu endereço IP, informações sobre o seu navegador e dispositivo e o endereço do nosso site, e o YouTube pode definir cookies ou guardar informações semelhantes no seu navegador (por exemplo, no localStorage) nos domínios do próprio YouTube. A forma como o Google usa essas informações está descrita na {g}. A base legal é o seu consentimento (Art. 6(1)(a) GDPR / Art. 7º, I LGPD), que você dá ao clicar em reproduzir. Se você não clicar em reproduzir, nada é enviado ao YouTube, e o restante da página funciona sem o vídeo. Você pode apagar o que o YouTube guardou nas configurações do seu navegador. Contamos os cliques no botão de reprodução com o Umami (seção 4), sem cookies.</>,
    s2aItem: (n) => ({ strong: 'Consentimento (Art. 6(1)(a) GDPR / Art. 7º, I LGPD)', body: `para reproduzir vídeos do YouTube incorporados (seção ${n}). Você dá o consentimento ao clicar em reproduzir em um vídeo; até lá, nada é carregado do YouTube.` }),
    s3Item: (n) => ({ strong: 'Cookies do YouTube', body: `podem ser definidos pelo YouTube somente depois que você clica em reproduzir em um vídeo incorporado (seção ${n}).` }),
    s7Item: 'YouTube (Google): vídeos incorporados, só depois que você clica em reproduzir',
    s8aItem: { strong: 'YouTube', body: '(Google Ireland Limited, Irlanda; Google LLC, EUA): a Google LLC é coberta pelo Quadro de Privacidade de Dados UE–EUA (DPF).' },
  },
  'zh-CN': {
    title: '嵌入的 YouTube 视频',
    googlePrivacy: 'Google 隐私权政策',
    body: (_n, g) => <>我们的部分页面包含 YouTube 视频。YouTube 在欧盟由 Google Ireland Limited（Gordon House, Barrow Street, Dublin 4, Ireland）提供。在您点击播放按钮之前，页面会在视频位置显示我们自己的照片，不会从 YouTube 或 Google 加载任何内容。只有当您点击某个视频的播放按钮时，您的浏览器才会从 youtube-nocookie.com（YouTube 的隐私权保护增强模式）加载 YouTube 播放器。此后，Google 会收到您的 IP 地址、有关您的浏览器和设备的信息以及我们网站的地址，YouTube 也可能在其自有域名下向您的浏览器设置 cookie 或存储类似信息（例如在 localStorage 中）。Google 如何使用这些信息，请参阅 {g}。法律依据是您的同意（第6(1)(a)条），您点击播放按钮即表示同意。如果您不点击播放按钮，则不会向 YouTube 发送任何内容，页面的其余部分在没有视频的情况下也能正常使用。您可以在浏览器设置中删除 YouTube 存储的信息。我们使用 Umami 统计播放按钮的点击次数（第4节），不使用 cookie。</>,
    s2aItem: (n) => ({ strong: '同意（第6(1)(a)条）', body: `用于播放嵌入的 YouTube 视频（第${n}节）。您点击视频的播放按钮即表示同意；在此之前，不会从 YouTube 加载任何内容。` }),
    s3Item: (n) => ({ strong: 'YouTube cookie', body: `仅在您点击嵌入视频的播放按钮后，YouTube 才可能设置（第${n}节）。` }),
    s7Item: 'YouTube（Google）：嵌入的视频（仅在您点击播放按钮后）',
    s8aItem: { strong: 'YouTube', body: '（Google Ireland Limited，爱尔兰；Google LLC，美国）：Google LLC 受欧盟–美国数据隐私框架（DPF）保护。' },
  },
  ko: {
    title: '삽입된 YouTube 동영상',
    googlePrivacy: 'Google 개인정보처리방침',
    body: (_n, g) => <>당사의 일부 페이지에는 YouTube 동영상이 있습니다. YouTube는 EU에서 Google Ireland Limited(Gordon House, Barrow Street, Dublin 4, Ireland)가 제공하는 서비스입니다. 재생 버튼을 누르기 전에는 동영상 자리에 당사의 사진이 표시되며, YouTube나 Google에서 아무것도 불러오지 않습니다. 동영상의 재생 버튼을 누를 때에만 브라우저가 YouTube의 개인 정보 보호 강화 모드인 youtube-nocookie.com에서 YouTube 플레이어를 불러옵니다. 그때부터 Google은 귀하의 IP 주소, 브라우저와 기기에 관한 정보, 당사 사이트의 주소를 받으며, YouTube는 자체 도메인에서 귀하의 브라우저에 쿠키를 설정하거나 이와 유사한 정보(예: localStorage)를 저장할 수 있습니다. Google이 이 정보를 어떻게 사용하는지는 {g}에 설명되어 있습니다. 법적 근거는 귀하의 동의(제6조 제1항 (a))이며, 재생 버튼을 누르시면 동의하신 것으로 봅니다. 재생 버튼을 누르지 않으면 YouTube로 아무것도 전송되지 않으며, 동영상 외의 페이지 내용은 그대로 이용하실 수 있습니다. YouTube가 저장한 정보는 브라우저 설정에서 삭제하실 수 있습니다. 당사는 재생 버튼을 누른 횟수를 쿠키 없이 Umami로 집계합니다(제4항).</>,
    s2aItem: (n) => ({ strong: '동의(제6조 제1항 (a))', body: `삽입된 YouTube 동영상 재생(제${n}항). 동영상의 재생 버튼을 누르시면 동의하신 것으로 보며, 그 전에는 YouTube에서 아무것도 불러오지 않습니다.` }),
    s3Item: (n) => ({ strong: 'YouTube 쿠키', body: `삽입된 동영상의 재생 버튼을 누르신 후에만 YouTube가 설정할 수 있습니다(제${n}항).` }),
    s7Item: 'YouTube(Google): 삽입된 동영상(재생 버튼을 누르신 후에만)',
    s8aItem: { strong: 'YouTube', body: '(Google Ireland Limited, 아일랜드; Google LLC, 미국): Google LLC는 EU–미국 데이터 프라이버시 프레임워크(DPF) 적용.' },
  },
  fr: {
    title: 'Vidéos YouTube intégrées',
    googlePrivacy: 'Règles de confidentialité de Google',
    body: (_n, g) => <>Certaines de nos pages contiennent des vidéos YouTube, un service fourni dans l'UE par Google Ireland Limited (Gordon House, Barrow Street, Dublin 4, Irlande). Avant que vous n'appuyiez sur le bouton de lecture, la page affiche l'une de nos propres photos à la place de la vidéo et ne charge rien depuis YouTube ni Google. C'est seulement lorsque vous appuyez sur le bouton de lecture d'une vidéo que votre navigateur charge le lecteur YouTube depuis youtube-nocookie.com, le mode de confidentialité avancé de YouTube. À partir de ce moment, Google reçoit votre adresse IP, des informations sur votre navigateur et votre appareil ainsi que l'adresse de notre site, et YouTube peut déposer des cookies ou enregistrer des informations similaires dans votre navigateur (par exemple dans le localStorage) sur ses propres domaines. L'usage que Google fait de ces informations est décrit dans les {g}. La base juridique est votre consentement (Art. 6(1)(a)), que vous donnez en appuyant sur le bouton de lecture. Si vous n'appuyez pas sur ce bouton, rien n'est envoyé à YouTube, et le reste de la page fonctionne sans la vidéo. Vous pouvez supprimer, dans les paramètres de votre navigateur, ce que YouTube a enregistré. Nous comptons les clics sur le bouton de lecture avec Umami (section 4), sans cookies.</>,
    s2aItem: (n) => ({ strong: 'Consentement (Art. 6(1)(a))', body: `pour la lecture des vidéos YouTube intégrées (section ${n}). Vous donnez votre consentement en appuyant sur le bouton de lecture d'une vidéo ; jusque-là, rien n'est chargé depuis YouTube.` }),
    s3Item: (n) => ({ strong: 'Cookies YouTube', body: `YouTube ne peut les déposer qu'après que vous avez appuyé sur le bouton de lecture d'une vidéo intégrée (section ${n}).` }),
    s7Item: 'YouTube (Google) : vidéos intégrées, uniquement après que vous avez appuyé sur le bouton de lecture',
    s8aItem: { strong: 'YouTube', body: '(Google Ireland Limited, Irlande ; Google LLC, États-Unis) : Google LLC est couverte par le cadre de protection des données UE–États-Unis (DPF).' },
  },
  it: {
    title: 'Video di YouTube incorporati',
    googlePrivacy: 'Norme sulla privacy di Google',
    body: (_n, g) => <>Alcune nostre pagine contengono video di YouTube, un servizio fornito nell'UE da Google Ireland Limited (Gordon House, Barrow Street, Dublin 4, Irlanda). Prima che Lei prema il pulsante di riproduzione, la pagina mostra al posto del video una foto nostra e non carica nulla da YouTube né da Google. Solo quando Lei preme il pulsante di riproduzione di un video, il Suo browser carica il player di YouTube da youtube-nocookie.com, la modalità di privacy avanzata di YouTube. Da quel momento Google riceve il Suo indirizzo IP, informazioni sul Suo browser e sul Suo dispositivo e l'indirizzo del nostro sito, e YouTube può impostare cookie o salvare informazioni simili nel Suo browser (per esempio nel localStorage) sui propri domini. Il modo in cui Google utilizza queste informazioni è descritto nelle {g}. La base giuridica è il Suo consenso (Art. 6(1)(a)), che Lei presta premendo il pulsante di riproduzione. Se non lo preme, a YouTube non viene inviato nulla e il resto della pagina funziona senza il video. Può cancellare ciò che YouTube ha salvato dalle impostazioni del Suo browser. Con Umami (sezione 4), senza cookie, conteggiamo quante volte viene premuto il pulsante di riproduzione.</>,
    s2aItem: (n) => ({ strong: 'Consenso (Art. 6(1)(a))', body: `per la riproduzione dei video di YouTube incorporati (sezione ${n}). Lei presta il consenso premendo il pulsante di riproduzione di un video; fino ad allora non viene caricato nulla da YouTube.` }),
    s3Item: (n) => ({ strong: 'Cookie di YouTube', body: `YouTube può impostarli solo dopo che Lei ha premuto il pulsante di riproduzione di un video incorporato (sezione ${n}).` }),
    s7Item: 'YouTube (Google): video incorporati, solo dopo che Lei ha premuto il pulsante di riproduzione',
    s8aItem: { strong: 'YouTube', body: '(Google Ireland Limited, Irlanda; Google LLC, USA): Google LLC è coperta dall\'EU–US Data Privacy Framework (DPF).' },
  },
  nl: {
    title: "Ingesloten YouTube-video's",
    googlePrivacy: 'privacybeleid van Google',
    body: (_n, g) => <>Sommige van onze pagina's bevatten video's van YouTube, een dienst die in de EU wordt aangeboden door Google Ireland Limited (Gordon House, Barrow Street, Dublin 4, Ierland). Voordat u op de afspeelknop drukt, toont de pagina op de plaats van de video een eigen foto en laadt ze niets van YouTube of Google. Pas wanneer u op de afspeelknop van een video drukt, laadt uw browser de YouTube-speler van youtube-nocookie.com, de privacymodus van YouTube. Vanaf dat moment ontvangt Google uw IP-adres, gegevens over uw browser en apparaat en het adres van onze website, en kan YouTube op zijn eigen domeinen cookies plaatsen of vergelijkbare informatie in uw browser opslaan (bijvoorbeeld in localStorage). Hoe Google deze informatie gebruikt, staat in het {g}. De rechtsgrond is uw toestemming (Art. 6(1)(a)), die u geeft door op de afspeelknop te drukken. Als u niet op de afspeelknop drukt, wordt er niets naar YouTube verzonden en werkt de rest van de pagina zonder de video. Wat YouTube heeft opgeslagen, kunt u verwijderen via de instellingen van uw browser. Wij tellen het aantal keren dat op de afspeelknop wordt gedrukt met Umami (sectie 4), zonder cookies.</>,
    s2aItem: (n) => ({ strong: 'Toestemming (Art. 6(1)(a))', body: `voor het afspelen van ingesloten YouTube-video's (sectie ${n}). U geeft toestemming door op de afspeelknop van een video te drukken; tot dan wordt er niets van YouTube geladen.` }),
    s3Item: (n) => ({ strong: 'YouTube-cookies', body: `kunnen door YouTube pas worden geplaatst nadat u op de afspeelknop van een ingesloten video heeft gedrukt (sectie ${n}).` }),
    s7Item: "YouTube (Google): ingesloten video's, pas nadat u op de afspeelknop heeft gedrukt",
    s8aItem: { strong: 'YouTube', body: '(Google Ireland Limited, Ierland; Google LLC, VS): Google LLC is gedekt door het EU–US Data Privacy Framework (DPF).' },
  },
  sv: {
    title: 'Inbäddade YouTube-videor',
    googlePrivacy: 'Googles integritetspolicy',
    body: (_n, g) => <>Några av våra sidor innehåller videor från YouTube, en tjänst som i EU tillhandahålls av Google Ireland Limited (Gordon House, Barrow Street, Dublin 4, Irland). Innan du trycker på uppspelningsknappen visar sidan ett eget foto i stället för videon och laddar ingenting från YouTube eller Google. Först när du trycker på uppspelningsknappen för en video laddar din webbläsare YouTube-spelaren från youtube-nocookie.com, YouTubes avancerade integritetsläge. Från och med då tar Google emot din IP-adress, uppgifter om din webbläsare och enhet och adressen till vår webbplats, och YouTube kan placera cookies eller spara liknande information i din webbläsare (till exempel i localStorage) på sina egna domäner. Hur Google använder informationen beskrivs i {g}. Den rättsliga grunden är ditt samtycke (artikel 6.1 a), som du lämnar genom att trycka på uppspelningsknappen. Om du inte trycker på den skickas ingenting till YouTube, och resten av sidan fungerar utan videon. Du kan radera det som YouTube har sparat via webbläsarens inställningar. Vi räknar tryck på uppspelningsknappen med Umami (avsnitt 4), utan cookies.</>,
    s2aItem: (n) => ({ strong: 'Samtycke (artikel 6.1 a)', body: `för uppspelning av inbäddade YouTube-videor (avsnitt ${n}). Du lämnar samtycke genom att trycka på uppspelningsknappen för en video; innan dess laddas ingenting från YouTube.` }),
    s3Item: (n) => ({ strong: 'YouTube-cookies', body: `kan placeras av YouTube först när du har tryckt på uppspelningsknappen för en inbäddad video (avsnitt ${n}).` }),
    s7Item: 'YouTube (Google): inbäddade videor, först när du trycker på uppspelningsknappen',
    s8aItem: { strong: 'YouTube', body: '(Google Ireland Limited, Irland; Google LLC, USA): Google LLC omfattas av EU–US Data Privacy Framework (DPF).' },
  },
};

/**
 * Meta-pikseli, vain `metaPixel`-propilla (laplandvibes.com ja app.laplandvibes.com, Vesa 7.11.2026). Kohdat 2, 2a, 3,
 * oma osio (4a/4b/4c Clarityn ja YouTuben jälkeen), 6, 7, 8a ja 10. Haravointimerkin alla, koska muut sivustot eivät lataa
 * pikseliä. Väitteet: lataaja (hubin index.html, appin src/lib/metaPixel.ts) vasta suostumuksesta, autoConfig pois, ei
 * advanced matchingia, tapahtuma PageView; yhteisrekisterinpitäjyys keruusta ja siirrosta (GDPR 26 art., Metan Controller
 * Addendum), sen jälkeen Meta itsenäisenä rekisterinpitäjänä; siirrot Yhdysvaltoihin DPF:n varassa. Metan omaa
 * säilytysaikaa ei tiedetä, joten kohta 6 kertoo vain evästeiden keston. Kohta 10
 * (s10) korvaa "emme profiloi" -lauseen: emme itse profiloi, mutta Meta voi kohdentaa mainoksia omana rekisterinpitäjänään.
 */
interface MetaPixelPrivacyCopy {
  /** Kappale kohdan 2 perään; n = osion numero. */
  s2: (n: string) => string;
  s2aItem: (n: string) => { strong: string; body: string };
  s3Item: (n: string) => { strong: string; body: string };
  /** Osion otsikko ilman numeroa; numero lisätään piirrossa. */
  title: string;
  body1: string;
  body2: (metaLink: React.ReactNode, adPrefsLink: React.ReactNode) => React.ReactNode;
  /** Linkkiteksti Metan tietosuojakäytäntöön, body2:n tarvitsemassa muodossa. */
  metaPrivacy: string;
  /** Linkkiteksti Facebookin mainosasetuksiin, body2:n tarvitsemassa muodossa. */
  adPrefs: string;
  /** Kohdan 6 perään. */
  s6: string;
  s7Item: (n: string) => string;
  s8aItem: { strong: string; body: string };
  /** Kohdan 10 teksti pikselin kanssa: emme itse profiloi, Meta voi kohdentaa mainoksia (n = Meta-osion numero). */
  s10: (n: string) => string;
}

const META_PIXEL_PRIVACY: Record<Lang, MetaPixelPrivacyCopy> = {
  en: {
    s2: (n) => `If you accept cookies, the Meta pixel also sends Meta information about your visit so that we can measure our Facebook and Instagram ads. Section ${n} explains how it works.`,
    s2aItem: (n) => ({ strong: 'Consent (Art. 6(1)(a))', body: `for the Meta pixel (section ${n}). You give consent by accepting cookies in the cookie banner and can withdraw it at any time with the "Change cookie choice" button in our Cookie Policy.` }),
    s3Item: (n) => ({ strong: 'Meta pixel cookies', body: `_fbp on this site's own domain, _fbc on the same domain if you arrive from a Facebook or Instagram link with the click ID fbclid in its address (such as our ad) and, if your browser allows Facebook cookies, Meta's fr cookie on facebook.com. They are placed only after you accept cookies, and each lasts 90 days (section ${n}).` }),
    title: 'Meta pixel (Facebook and Instagram ads)',
    body1: 'If you accept cookies, this site loads the Meta pixel (ID 1492705142722059) from connect.facebook.net. Only laplandvibes.com and app.laplandvibes.com use it. We use it to measure how well our Facebook and Instagram ads work, that is, whether an ad brought a visitor to the site, and to help Meta show our ads to people who are more likely to be interested in them. The pixel sends Meta the address of the page and of the previous page (referrer), a page view event, details of your browser and device, your IP address, a timestamp, the ID in the _fbp cookie and, if you arrive from a Facebook or Instagram link with the click ID fbclid in its address (such as our ad), the click ID in the _fbc cookie. It sends no form content, no name and no email address (we do not use "advanced matching"), and the automatic collection of buttons and page metadata is switched off. If you are logged in to Facebook in the same browser, Meta can link this information to your account. If you decline cookies, the pixel script is not loaded and nothing is sent to Meta.',
    body2: (meta, ads) => <>LaPeso Oy and Meta Platforms Ireland Ltd (4 Grand Canal Square, Grand Canal Harbour, Dublin 2, Ireland) are joint controllers for collecting this data and transmitting it to Meta (Art. 26 GDPR and Meta's "Controller Addendum"). After that, Meta processes the data as an independent controller under its own {meta}. Meta may transfer data to the United States; Meta Platforms, Inc. is certified under the EU–US Data Privacy Framework. The legal basis is your consent (Art. 6(1)(a)). You can withdraw it at any time with the "Change cookie choice" button in our Cookie Policy, which also deletes the _fbp and _fbc cookies. You can manage your ad settings on Facebook in {ads}.</>,
    metaPrivacy: 'Privacy Policy',
    adPrefs: 'Ad preferences',
    s6: "The Meta pixel's cookies _fbp, _fbc and fr last 90 days. How long Meta keeps the data it has received is decided by Meta under its own privacy policy.",
    s7Item: (n) => `Meta (Facebook, Instagram): measuring our ads, only after you accept cookies (joint controller, see section ${n})`,
    s8aItem: { strong: 'Meta', body: '(Meta Platforms Ireland Ltd, Ireland, EU; Meta Platforms, Inc., USA): Meta may transfer data to the United States; Meta Platforms, Inc. is certified under the EU–US Data Privacy Framework (DPF).' },
    s10: (n) => `We do not profile anyone ourselves, and we do not carry out automated decision-making or any other processing that produces legal or similarly significant effects for you within the meaning of GDPR Article 22. If you have accepted cookies, however, Meta may use the data from the Meta pixel to target ads, as an independent controller (section ${n}).`,
  },
  fi: {
    s2: (n) => `Jos hyväksyt evästeet, Meta-pikseli lähettää lisäksi Metalle tietoja käynnistäsi, jotta voimme mitata Facebook- ja Instagram-mainostemme toimivuutta. Kohdassa ${n} kerrotaan, miten se toimii.`,
    s2aItem: (n) => ({ strong: 'Suostumus (6 art. 1 kohta a)', body: `Meta-pikseliä varten (kohta ${n}). Annat suostumuksen hyväksymällä evästeet evästebannerissa ja voit perua sen milloin tahansa evästekäytäntömme Muuta evästevalintaa -painikkeella.` }),
    s3Item: (n) => ({ strong: 'Meta-pikselin evästeet', body: `_fbp tämän sivuston omassa domainissa, _fbc samassa domainissa, jos tulet sivustolle Facebookin tai Instagramin linkistä, jonka osoitteessa on klikkaustunniste fbclid (esimerkiksi mainoksestamme), ja Metan fr-eväste facebook.com-domainissa, jos selaimesi sallii Facebookin evästeet. Ne asetetaan vasta, kun hyväksyt evästeet, ja kukin säilyy 90 päivää (kohta ${n}).` }),
    title: 'Meta-pikseli (Facebook- ja Instagram-mainokset)',
    body1: 'Jos hyväksyt evästeet, sivusto lataa Meta-pikselin (tunnus 1492705142722059) osoitteesta connect.facebook.net. Pikseli on käytössä vain sivustoilla laplandvibes.com ja app.laplandvibes.com. Mittaamme sillä Facebook- ja Instagram-mainostemme toimivuutta eli sitä, toiko mainos kävijän sivustolle, ja autamme Metaa näyttämään mainoksiamme ihmisille, joita ne todennäköisemmin kiinnostavat. Pikseli lähettää Metalle sivun osoitteen ja sen sivun osoitteen, jolta tulit, sivunäyttötapahtuman, selaimesi ja laitteesi tiedot, IP-osoitteesi, aikaleiman sekä _fbp-evästeen ja mahdollisen _fbc-evästeen tunnisteet (_fbc syntyy vain, jos tulet sivustolle Facebookin tai Instagramin linkistä, jonka osoitteessa on klikkaustunniste fbclid, esimerkiksi mainoksestamme). Lomakkeiden sisältöä, nimeäsi tai sähköpostiosoitettasi se ei lähetä (emme käytä Metan edistynyttä vastaavuuksien hakua), ja painikkeiden ja sivun metatietojen automaattinen keruu on poistettu käytöstä. Jos olet kirjautuneena Facebookiin samassa selaimessa, Meta voi yhdistää tiedot tiliisi. Jos hylkäät evästeet, pikselin skriptiä ei ladata eikä Metalle lähetetä mitään.',
    body2: (meta, ads) => <>LaPeso Oy ja Meta Platforms Ireland Ltd (4 Grand Canal Square, Grand Canal Harbour, Dublin 2, Irlanti) ovat yhteisrekisterinpitäjiä näiden tietojen keräämisessä ja siirtämisessä Metalle (tietosuoja-asetuksen 26 artikla ja Metan ”Controller Addendum”). Siitä eteenpäin Meta käsittelee tietoja omana rekisterinpitäjänään oman {meta} mukaisesti. Meta voi siirtää tietoja Yhdysvaltoihin; Meta Platforms, Inc. kuuluu EU–US Data Privacy Framework -järjestelyyn. Käsittelyn oikeusperuste on suostumuksesi (6 art. 1 kohta a). Voit perua sen milloin tahansa evästekäytäntömme Muuta evästevalintaa -painikkeella, joka poistaa myös _fbp- ja _fbc-evästeet. Facebookin mainosasetuksesi löydät sivulta {ads}.</>,
    metaPrivacy: 'tietosuojakäytäntönsä',
    adPrefs: 'Mainosasetukset',
    s6: 'Meta-pikselin evästeet _fbp, _fbc ja fr säilyvät 90 päivää. Kuinka kauan Meta säilyttää saamansa tiedot, päättää Meta oman tietosuojakäytäntönsä mukaisesti.',
    s7Item: (n) => `Meta (Facebook, Instagram): mainostemme mittaus, vasta kun hyväksyt evästeet (yhteisrekisterinpitäjä, ks. kohta ${n})`,
    s8aItem: { strong: 'Meta', body: '(Meta Platforms Ireland Ltd, Irlanti, EU; Meta Platforms, Inc., Yhdysvallat): Meta voi siirtää tietoja Yhdysvaltoihin; Meta Platforms, Inc. kuuluu EU–US Data Privacy Framework (DPF) -järjestelyyn.' },
    s10: (n) => `Emme itse profiloi ketään emmekä tee automatisoitua päätöksentekoa tai muuta GDPR:n 22 artiklan tarkoittamaa käsittelyä, jolla olisi oikeudellisia tai muuten merkittäviä vaikutuksia sinuun. Jos olet hyväksynyt evästeet, Meta voi kuitenkin käyttää Meta-pikselin tietoja mainosten kohdentamiseen omana rekisterinpitäjänään (kohta ${n}).`,
  },
  de: {
    s2: (n) => `Wenn Sie Cookies akzeptieren, sendet das Meta-Pixel außerdem Angaben zu Ihrem Besuch an Meta, damit wir unsere Anzeigen auf Facebook und Instagram messen können. Wie das funktioniert, erklärt Abschnitt ${n}.`,
    s2aItem: (n) => ({ strong: 'Einwilligung (Art. 6 Abs. 1 lit. a)', body: `für das Meta-Pixel (Abschnitt ${n}). Sie erteilen die Einwilligung, indem Sie im Cookie-Banner Cookies akzeptieren, und können sie jederzeit über die Schaltfläche „Cookie-Auswahl ändern“ in unserer Cookie-Richtlinie widerrufen.` }),
    s3Item: (n) => ({ strong: 'Cookies des Meta-Pixels', body: `_fbp auf der eigenen Domain dieser Website, _fbc auf derselben Domain, wenn Sie über einen Link von Facebook oder Instagram mit der Klick-ID fbclid in der Adresse kommen (etwa über unsere Anzeige), und, wenn Ihr Browser Facebook-Cookies zulässt, das Cookie fr von Meta auf facebook.com. Sie werden erst gesetzt, wenn Sie Cookies akzeptieren, und bleiben jeweils 90 Tage gespeichert (Abschnitt ${n}).` }),
    title: 'Meta-Pixel (Werbung auf Facebook und Instagram)',
    body1: 'Wenn Sie Cookies akzeptieren, lädt diese Website das Meta-Pixel (ID 1492705142722059) von connect.facebook.net. Es wird nur auf laplandvibes.com und app.laplandvibes.com eingesetzt. Damit messen wir, wie unsere Anzeigen auf Facebook und Instagram wirken, also ob eine Anzeige einen Besucher auf die Website gebracht hat, und helfen Meta, unsere Anzeigen Menschen zu zeigen, die sich eher dafür interessieren. Das Pixel sendet an Meta die Adresse der Seite und die der zuvor besuchten Seite (Referrer), das Ereignis „Seitenaufruf“, Angaben zu Ihrem Browser und Gerät, Ihre IP-Adresse, einen Zeitstempel, die Kennung aus dem Cookie _fbp und, wenn Sie über einen Link von Facebook oder Instagram mit der Klick-ID fbclid in der Adresse kommen (etwa über unsere Anzeige), die Klick-ID aus dem Cookie _fbc. Formularinhalte, Ihren Namen und Ihre E-Mail-Adresse sendet es nicht (den „erweiterten Abgleich“ von Meta nutzen wir nicht), und die automatische Erfassung von Schaltflächen und Seitenmetadaten ist abgeschaltet. Sind Sie im selben Browser bei Facebook angemeldet, kann Meta diese Angaben Ihrem Konto zuordnen. Wenn Sie Cookies ablehnen, wird das Pixel-Skript nicht geladen und nichts an Meta gesendet.',
    body2: (meta, ads) => <>Für die Erhebung dieser Daten und ihre Übermittlung an Meta sind LaPeso Oy und Meta Platforms Ireland Ltd (4 Grand Canal Square, Grand Canal Harbour, Dublin 2, Irland) gemeinsam Verantwortliche (Art. 26 DSGVO und das „Controller Addendum“ von Meta). Danach verarbeitet Meta die Daten als eigenständiger Verantwortlicher nach seiner eigenen {meta}. Meta kann Daten in die USA übermitteln; die Meta Platforms, Inc. ist nach dem EU-US Data Privacy Framework zertifiziert. Rechtsgrundlage ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO). Sie können sie jederzeit über die Schaltfläche „Cookie-Auswahl ändern“ in unserer Cookie-Richtlinie widerrufen; dabei werden auch die Cookies _fbp und _fbc gelöscht. Ihre Werbeeinstellungen bei Facebook verwalten Sie unter {ads}.</>,
    metaPrivacy: 'Datenschutzrichtlinie',
    adPrefs: 'Werbepräferenzen',
    s6: 'Die Cookies _fbp, _fbc und fr des Meta-Pixels bleiben 90 Tage gespeichert. Wie lange Meta die erhaltenen Daten aufbewahrt, legt Meta nach seiner eigenen Datenschutzrichtlinie fest.',
    s7Item: (n) => `Meta (Facebook, Instagram): Messung unserer Anzeigen, erst nachdem Sie Cookies akzeptiert haben (gemeinsam Verantwortlicher, siehe Abschnitt ${n})`,
    s8aItem: { strong: 'Meta', body: '(Meta Platforms Ireland Ltd, Irland, EU; Meta Platforms, Inc., USA): Meta kann Daten in die USA übermitteln; die Meta Platforms, Inc. ist nach dem EU-US Data Privacy Framework (DPF) zertifiziert.' },
    s10: (n) => `Wir selbst betreiben kein Profiling und führen keine automatisierten Entscheidungen oder sonstige Verarbeitung im Sinne von Art. 22 DSGVO durch, die Sie rechtlich oder vergleichbar erheblich beeinträchtigt. Wenn Sie Cookies akzeptiert haben, kann Meta die Daten des Meta-Pixels jedoch als eigenständiger Verantwortlicher für zielgerichtete Werbung nutzen (Abschnitt ${n}).`,
  },
  ja: {
    s2: (n) => `クッキーに同意された場合は、当方が Facebook 広告と Instagram 広告の効果を測定できるよう、Meta ピクセルが訪問に関する情報を Meta にも送信します。仕組みについては第${n}項で説明しています。`,
    s2aItem: (n) => ({ strong: '同意（第6条第1項(a)）', body: `Meta ピクセルについて（第${n}項）。クッキーバナーで同意していただき、クッキーポリシーの「クッキーの選択を変更」ボタンからいつでも撤回できます。` }),
    s3Item: (n) => ({ strong: 'Meta ピクセルのクッキー', body: `クッキーに同意された後にのみ設定されます。当サイト自身のドメインの _fbp、当方の広告などアドレスにクリック ID「fbclid」が付いた Facebook または Instagram のリンクからアクセスされた場合は同じドメインの _fbc、ブラウザが Facebook のクッキーを許可している場合は facebook.com 上の Meta のクッキー fr です。いずれも保存期間は90⁠日です（第${n}項）。` }),
    title: 'Meta ピクセル（Facebook 広告・Instagram 広告）',
    body1: 'クッキーに同意された場合、当サイトは connect.facebook.net から Meta ピクセル（ID 1492705142722059）を読み込みます。使用しているのは laplandvibes.com と app.laplandvibes.com のみです。当方はこれを、Facebook 広告と Instagram 広告の効果、つまり広告をきっかけにサイトへの訪問があったかどうかの測定に使用し、また広告に関心を持つ可能性が高い人に当方の広告を表示できるよう Meta を支援するために使用します。ピクセルは、ページのアドレスと直前のページのアドレス（リファラー）、「ページビュー」イベント、ブラウザと端末に関する情報、IP アドレス、タイムスタンプ、および _fbp クッキーの識別子を Meta に送信します。当方の広告など、アドレスにクリック ID「fbclid」が付いた Facebook または Instagram のリンクからアクセスされた場合は、_fbc クッキーのクリック ID も送信します。フォームの入力内容、氏名、メールアドレスは送信しません（「詳細マッチング」は使用していません）。また、ボタンやページのメタデータの自動収集は無効にしています。同じブラウザで Facebook にログインしている場合、Meta はこれらの情報をお客様のアカウントと関連付けることがあります。クッキーを拒否された場合、ピクセルのスクリプトは読み込まれず、Meta には何も送信されません。',
    body2: (meta, ads) => <>これらのデータの収集と Meta への送信については、LaPeso Oy と Meta Platforms Ireland Ltd（4 Grand Canal Square, Grand Canal Harbour, Dublin 2, Ireland）が共同管理者となります（GDPR 第26条および Meta の「Controller Addendum」）。その後、Meta は独立した管理者として、自社の{meta}に従ってデータを処理します。Meta はデータを米国に移転することがあり、Meta Platforms, Inc. は EU–米国データプライバシーフレームワークの認証を受けています。法的根拠はお客様の同意（第6条第1項(a)）です。同意は、クッキーポリシーの「クッキーの選択を変更」ボタンからいつでも撤回でき、その際 _fbp と _fbc のクッキーも削除されます。Facebook の{ads}で、表示される広告を管理できます。</>,
    metaPrivacy: 'プライバシーポリシー',
    adPrefs: '広告表示の設定',
    s6: 'Meta ピクセルのクッキー _fbp、_fbc、fr の保存期間は90⁠日です。Meta が受け取ったデータをどのくらいの期間保管するかは、Meta が自社のプライバシーポリシーに従って決定します。',
    s7Item: (n) => `Meta（Facebook、Instagram）：広告の測定（クッキーに同意された後のみ。共同管理者、第${n}項を参照）`,
    s8aItem: { strong: 'Meta', body: '（Meta Platforms Ireland Ltd（アイルランド、EU）、Meta Platforms, Inc.（米国））：Meta はデータを米国に移転することがあり、Meta Platforms, Inc. は EU–米国データプライバシーフレームワーク（DPF）の認証を受けています。' },
    s10: (n) => `当方自身がプロファイリングを行うことはなく、GDPR 第22条の意味における、お客様に法的または同等に重要な影響を与える自動意思決定やその他の処理も行っていません。ただし、クッキーに同意された場合、Meta は独立した管理者として、Meta ピクセルのデータを広告のターゲティングに使用することがあります（第${n}項）。`,
  },
  es: {
    s2: (n) => `Si acepta las cookies, el píxel de Meta también envía a Meta información sobre su visita para que podamos medir nuestros anuncios en Facebook e Instagram. La sección ${n} explica cómo funciona.`,
    s2aItem: (n) => ({ strong: 'Consentimiento (Art. 6(1)(a))', body: `para el píxel de Meta (sección ${n}). Usted otorga su consentimiento al aceptar las cookies en el banner de cookies y puede retirarlo en cualquier momento con el botón "Cambiar la elección de cookies" de nuestra Política de Cookies.` }),
    s3Item: (n) => ({ strong: 'Cookies del píxel de Meta', body: `_fbp en el dominio propio de este sitio; _fbc en el mismo dominio, si usted llega desde un enlace de Facebook o Instagram con el identificador de clic fbclid en la dirección (por ejemplo, desde nuestro anuncio), y, si su navegador admite las cookies de Facebook, la cookie fr de Meta en facebook.com. Se establecen solo después de que usted acepte las cookies y cada una dura 90 días (sección ${n}).` }),
    title: 'Píxel de Meta (anuncios en Facebook e Instagram)',
    body1: 'Si usted acepta las cookies, este sitio carga el píxel de Meta (ID 1492705142722059) desde connect.facebook.net. Solo lo usan laplandvibes.com y app.laplandvibes.com. Lo usamos para medir cómo funcionan nuestros anuncios en Facebook e Instagram, es decir, si un anuncio trajo a un visitante al sitio, y para ayudar a Meta a mostrar nuestros anuncios a las personas con más probabilidades de interesarse por ellos. El píxel envía a Meta la dirección de la página y la de la página anterior (URL de referencia), el evento "vista de página", datos de su navegador y dispositivo, su dirección IP, una marca de tiempo, el identificador de la cookie _fbp y, si usted llega desde un enlace de Facebook o Instagram con el identificador de clic fbclid en la dirección (por ejemplo, desde nuestro anuncio), el identificador de clic de la cookie _fbc. No envía el contenido de los formularios, su nombre ni su dirección de correo electrónico (no usamos las "coincidencias avanzadas" de Meta), y la recopilación automática de botones y metadatos de la página está desactivada. Si usted tiene una sesión iniciada en Facebook en el mismo navegador, Meta puede vincular esta información con su cuenta. Si rechaza las cookies, el script del píxel no se carga y no se envía nada a Meta.',
    body2: (meta, ads) => <>LaPeso Oy y Meta Platforms Ireland Ltd (4 Grand Canal Square, Grand Canal Harbour, Dublin 2, Irlanda) son corresponsables del tratamiento en la recopilación de estos datos y su transmisión a Meta (artículo 26 del RGPD y el "Controller Addendum" de Meta). A partir de ahí, Meta trata los datos como responsable independiente del tratamiento, conforme a su propia {meta}. Meta puede transferir datos a los Estados Unidos; Meta Platforms, Inc. está certificada en el Marco de Privacidad de Datos UE–EE. UU. La base jurídica es su consentimiento (Art. 6(1)(a)). Puede retirarlo en cualquier momento con el botón "Cambiar la elección de cookies" de nuestra Política de Cookies, que también borra las cookies _fbp y _fbc. Puede administrar su configuración de anuncios de Facebook en {ads}.</>,
    metaPrivacy: 'Política de privacidad',
    adPrefs: 'Preferencias de anuncios',
    s6: 'Las cookies _fbp, _fbc y fr del píxel de Meta duran 90 días. Cuánto tiempo conserva Meta los datos recibidos lo decide Meta conforme a su propia política de privacidad.',
    s7Item: (n) => `Meta (Facebook, Instagram): medición de nuestros anuncios, solo después de que usted acepte las cookies (corresponsable del tratamiento; véase la sección ${n})`,
    s8aItem: { strong: 'Meta', body: '(Meta Platforms Ireland Ltd, Irlanda, UE; Meta Platforms, Inc., EE. UU.): Meta puede transferir datos a los Estados Unidos; Meta Platforms, Inc. está certificada en el Marco de Privacidad de Datos UE–EE. UU. (DPF).' },
    s10: (n) => `Nosotros no elaboramos perfiles de nadie ni tomamos decisiones automatizadas, ni realizamos ningún otro tratamiento que produzca efectos jurídicos o de relevancia similar sobre usted en el sentido del artículo 22 del RGPD. Sin embargo, si usted ha aceptado las cookies, Meta puede usar los datos del píxel de Meta para segmentar anuncios, como responsable independiente del tratamiento (sección ${n}).`,
  },
  'pt-BR': {
    s2: (n) => `Se você aceitar os cookies, o pixel da Meta também envia à Meta informações sobre a sua visita, para que possamos medir nossos anúncios no Facebook e no Instagram. A seção ${n} explica como funciona.`,
    s2aItem: (n) => ({ strong: 'Consentimento (Art. 6(1)(a) GDPR / Art. 7º, I LGPD)', body: `para o pixel da Meta (seção ${n}). Você dá o consentimento ao aceitar os cookies no banner de cookies e pode retirá-lo a qualquer momento pelo botão "Alterar escolha de cookies" da nossa Política de Cookies.` }),
    s3Item: (n) => ({ strong: 'Cookies do pixel da Meta', body: `_fbp no domínio do próprio site; _fbc no mesmo domínio, se você chegar por um link do Facebook ou do Instagram com o identificador de clique fbclid no endereço (por exemplo, pelo nosso anúncio); e, se o seu navegador permitir cookies do Facebook, o cookie fr da Meta em facebook.com. São definidos só depois que você aceita os cookies, e cada um dura 90 dias (seção ${n}).` }),
    title: 'Pixel da Meta (anúncios no Facebook e no Instagram)',
    body1: 'Se você aceitar os cookies, este site carrega o pixel da Meta (ID 1492705142722059) a partir de connect.facebook.net. Só laplandvibes.com e app.laplandvibes.com o utilizam. Nós o usamos para medir como funcionam nossos anúncios no Facebook e no Instagram, ou seja, se um anúncio trouxe um visitante ao site, e para ajudar a Meta a mostrar nossos anúncios a pessoas com mais chance de se interessar por eles. O pixel envia à Meta o endereço da página e o da página anterior (URL de referência), o evento "visualização de página", informações sobre o seu navegador e dispositivo, o seu endereço IP, um registro de data e hora, o identificador do cookie _fbp e, se você chegar por um link do Facebook ou do Instagram com o identificador de clique fbclid no endereço (por exemplo, pelo nosso anúncio), o identificador de clique do cookie _fbc. Ele não envia o conteúdo de formulários, o seu nome nem o seu endereço de e-mail (não usamos a "correspondência avançada" da Meta), e a coleta automática de botões e metadados da página está desativada. Se você tiver uma sessão do Facebook aberta no mesmo navegador, a Meta pode vincular essas informações à sua conta. Se você recusar os cookies, o script do pixel não é carregado e nada é enviado à Meta.',
    body2: (meta, ads) => <>A LaPeso Oy e a Meta Platforms Ireland Ltd (4 Grand Canal Square, Grand Canal Harbour, Dublin 2, Irlanda) são controladoras conjuntas na coleta desses dados e na sua transmissão à Meta (art. 26 do GDPR e o "Controller Addendum" da Meta). Depois disso, a Meta trata os dados como controladora independente, de acordo com a própria {meta}. A Meta pode transferir dados para os Estados Unidos; a Meta Platforms, Inc. é certificada no Quadro de Privacidade de Dados UE–EUA. A base legal é o seu consentimento (Art. 6(1)(a) GDPR / Art. 7º, I LGPD). Você pode retirá-lo a qualquer momento pelo botão "Alterar escolha de cookies" da nossa Política de Cookies, que também apaga os cookies _fbp e _fbc. Você pode gerenciar as suas configurações de anúncios do Facebook em {ads}.</>,
    metaPrivacy: 'Política de Privacidade',
    adPrefs: 'Preferências de anúncios',
    s6: 'Os cookies _fbp, _fbc e fr do pixel da Meta duram 90 dias. Por quanto tempo a Meta guarda os dados recebidos é decidido pela Meta de acordo com a própria política de privacidade.',
    s7Item: (n) => `Meta (Facebook, Instagram): medição dos nossos anúncios, só depois que você aceita os cookies (controladora conjunta; veja a seção ${n})`,
    s8aItem: { strong: 'Meta', body: '(Meta Platforms Ireland Ltd, Irlanda, UE; Meta Platforms, Inc., EUA): a Meta pode transferir dados para os Estados Unidos; a Meta Platforms, Inc. é certificada no Quadro de Privacidade de Dados UE–EUA (DPF).' },
    s10: (n) => `Nós mesmos não criamos perfis de ninguém nem tomamos decisões automatizadas, nem realizamos qualquer outro tratamento que produza efeitos jurídicos ou de relevância similar sobre você, nos termos do Art. 22 do GDPR e do Art. 20 da LGPD. Porém, se você aceitou os cookies, a Meta pode usar os dados do pixel da Meta para direcionar anúncios, como controladora independente (seção ${n}).`,
  },
  'zh-CN': {
    s2: (n) => `如果您同意使用 Cookie，Meta 像素还会向 Meta 发送有关您访问的信息，以便我们衡量 Facebook 和 Instagram 广告的效果。其工作方式详见第${n}节。`,
    s2aItem: (n) => ({ strong: '同意（第6(1)(a)条）', body: `用于 Meta 像素（第${n}节）。您通过 Cookie 横幅给予同意，并可随时通过我们 Cookie 政策中的“更改 Cookie 选择”按钮撤回。` }),
    s3Item: (n) => ({ strong: 'Meta 像素 Cookie', body: `本网站自身域名下的 _fbp；当您通过网址中带有点击标识符 fbclid 的 Facebook 或 Instagram 链接（例如我们的广告）访问时，同一域名下的 _fbc；以及在您的浏览器允许 Facebook Cookie 时 Meta 在 facebook.com 上的 Cookie fr。这些 Cookie 仅在您同意使用 Cookie 后设置，均保留90⁠天（第${n}节）。` }),
    title: 'Meta 像素（Facebook 和 Instagram 广告）',
    body1: '如果您同意使用 Cookie，本网站会从 connect.facebook.net 加载 Meta 像素（ID 1492705142722059）。只有 laplandvibes.com 和 app.laplandvibes.com 使用该像素。我们用它衡量我们在 Facebook 和 Instagram 上的广告效果，即广告是否为网站带来了访客，并帮助 Meta 将我们的广告展示给更可能感兴趣的人。像素会向 Meta 发送页面地址和上一个页面的地址（引荐来源）、“页面浏览”事件、您的浏览器和设备信息、IP 地址、时间戳以及 _fbp Cookie 中的标识符；如果您是通过网址中带有点击标识符 fbclid 的 Facebook 或 Instagram 链接（例如我们的广告）访问的，还会发送 _fbc Cookie 中的点击标识符。它不会发送表单内容、您的姓名或电子邮件地址（我们不使用“高级匹配”），并且已关闭对按钮和页面元数据的自动收集。如果您在同一浏览器中登录了 Facebook，Meta 可能会将这些信息与您的账户关联。如果您拒绝 Cookie，则不会加载像素脚本，也不会向 Meta 发送任何内容。',
    body2: (meta, ads) => <>就收集这些数据并将其传输给 Meta 而言，LaPeso Oy 与 Meta Platforms Ireland Ltd（4 Grand Canal Square, Grand Canal Harbour, Dublin 2, Ireland）为共同数据控制者（GDPR 第26条及 Meta 的“Controller Addendum”）。此后，Meta 作为独立数据控制者，依据其自身的{meta}处理这些数据。Meta 可能将数据传输至美国；Meta Platforms, Inc. 已通过欧盟–美国数据隐私框架认证。法律依据是您的同意（第6(1)(a)条）。您可随时通过我们 Cookie 政策中的“更改 Cookie 选择”按钮撤回同意，该按钮也会删除 _fbp 和 _fbc Cookie。您可以在{ads}中管理您的 Facebook 广告设置。</>,
    metaPrivacy: '隐私政策',
    adPrefs: '广告偏好',
    s6: 'Meta 像素的 Cookie _fbp、_fbc 和 fr 保留90⁠天。Meta 将其收到的数据保存多久，由 Meta 依据其自身的隐私政策决定。',
    s7Item: (n) => `Meta（Facebook、Instagram）：衡量我们的广告（仅在您同意使用 Cookie 后；共同数据控制者，详见第${n}节）`,
    s8aItem: { strong: 'Meta', body: '（Meta Platforms Ireland Ltd，爱尔兰，欧盟；Meta Platforms, Inc.，美国）：Meta 可能将数据传输至美国；Meta Platforms, Inc. 已通过欧盟–美国数据隐私框架（DPF）认证。' },
    s10: (n) => `我们自己不会对任何人进行用户画像，也不会进行 GDPR 第22条所述的、对您产生法律或类似重大影响的自动化决策或其他相关处理。但如果您同意使用 Cookie，Meta 可能会作为独立数据控制者，将 Meta 像素的数据用于广告定向（第${n}节）。`,
  },
  ko: {
    s2: (n) => `쿠키에 동의하시면 당사가 Facebook과 Instagram 광고를 측정할 수 있도록 Meta 픽셀이 방문에 관한 정보를 Meta에도 전송합니다. 작동 방식은 제${n}항에서 설명합니다.`,
    s2aItem: (n) => ({ strong: '동의(제6조 제1항 (a))', body: `Meta 픽셀(제${n}항). 쿠키 배너를 통해 동의하시며, 쿠키 정책의 "쿠키 선택 변경" 버튼으로 언제든지 철회하실 수 있습니다.` }),
    s3Item: (n) => ({ strong: 'Meta 픽셀 쿠키', body: `쿠키에 동의하신 후에만 설정됩니다. 이 사이트 자체 도메인의 _fbp, 당사 광고처럼 주소에 클릭 식별자 fbclid가 붙은 Facebook 또는 Instagram 링크로 방문하신 경우 같은 도메인의 _fbc, 브라우저가 Facebook 쿠키를 허용하는 경우 facebook.com의 Meta 쿠키 fr입니다. 모두 90일간 보관됩니다(제${n}항).` }),
    title: 'Meta 픽셀(Facebook·Instagram 광고)',
    body1: '쿠키에 동의하시면 이 사이트는 connect.facebook.net에서 Meta 픽셀(ID 1492705142722059)을 불러옵니다. 이 픽셀은 laplandvibes.com과 app.laplandvibes.com에서만 사용됩니다. 당사는 이를 통해 Facebook과 Instagram 광고의 효과, 즉 광고를 통해 사이트를 방문한 사람이 있었는지를 측정하고, 광고에 관심을 가질 가능성이 높은 사람들에게 당사 광고를 보여 줄 수 있도록 Meta를 돕습니다. 픽셀은 페이지 주소와 이전 페이지 주소(리퍼러), "페이지 조회" 이벤트, 브라우저와 기기에 관한 정보, IP 주소, 타임스탬프, _fbp 쿠키의 식별자를 Meta로 전송하며, 당사 광고처럼 주소에 클릭 식별자 fbclid가 붙은 Facebook 또는 Instagram 링크로 방문하신 경우에는 _fbc 쿠키의 클릭 식별자도 전송합니다. 양식에 입력하신 내용, 성명, 이메일 주소는 전송하지 않으며("고급 매칭"을 사용하지 않음), 버튼과 페이지 메타데이터의 자동 수집은 꺼져 있습니다. 같은 브라우저에서 Facebook에 로그인되어 있으면 Meta가 이 정보를 귀하의 계정과 연결할 수 있습니다. 쿠키를 거부하시면 픽셀 스크립트를 불러오지 않으며 Meta로 아무것도 전송하지 않습니다.',
    body2: (meta, ads) => <>이러한 데이터의 수집과 Meta로의 전송에 대해서는 LaPeso Oy와 Meta Platforms Ireland Ltd(4 Grand Canal Square, Grand Canal Harbour, Dublin 2, Ireland)가 공동 관리자입니다(GDPR 제26조 및 Meta의 "Controller Addendum"). 그 이후에는 Meta가 독립적인 관리자로서 자체 {meta}에 따라 데이터를 처리합니다. Meta는 데이터를 미국으로 이전할 수 있으며, Meta Platforms, Inc.는 EU–미국 데이터 프라이버시 프레임워크 인증을 받았습니다. 법적 근거는 귀하의 동의(제6조 제1항 (a))입니다. 쿠키 정책의 "쿠키 선택 변경" 버튼으로 언제든지 동의를 철회하실 수 있으며, 이때 _fbp 및 _fbc 쿠키도 삭제됩니다. Facebook 광고 설정은 {ads}에서 관리하실 수 있습니다.</>,
    metaPrivacy: '개인정보처리방침',
    adPrefs: '광고 기본 설정',
    s6: 'Meta 픽셀의 쿠키 _fbp, _fbc, fr은 90일간 보관됩니다. Meta가 받은 데이터를 얼마 동안 보관할지는 Meta가 자체 개인정보처리방침에 따라 결정합니다.',
    s7Item: (n) => `Meta(Facebook, Instagram): 광고 측정(쿠키에 동의하신 후에만, 공동 관리자, 제${n}항 참조)`,
    s8aItem: { strong: 'Meta', body: '(Meta Platforms Ireland Ltd, 아일랜드, EU; Meta Platforms, Inc., 미국): Meta는 데이터를 미국으로 이전할 수 있으며, Meta Platforms, Inc.는 EU–미국 데이터 프라이버시 프레임워크(DPF) 인증을 받았습니다.' },
    s10: (n) => `당사는 직접 프로파일링을 하지 않으며, GDPR 제22조의 의미에서 귀하에게 법적 또는 그에 준하는 중대한 영향을 미치는 자동화된 의사결정이나 기타 처리도 수행하지 않습니다. 다만 쿠키에 동의하신 경우 Meta가 독립적인 관리자로서 Meta 픽셀의 데이터를 광고 타기팅에 사용할 수 있습니다(제${n}항).`,
  },
  fr: {
    s2: (n) => `Si vous acceptez les cookies, le pixel Meta envoie aussi à Meta des informations sur votre visite, afin que nous puissions mesurer nos publicités Facebook et Instagram. La section ${n} en explique le fonctionnement.`,
    s2aItem: (n) => ({ strong: 'Consentement (Art. 6(1)(a))', body: `pour le pixel Meta (section ${n}). Vous donnez votre consentement en acceptant les cookies dans le bandeau cookies et pouvez le retirer à tout moment avec le bouton « Modifier le choix des cookies » de notre politique de cookies.` }),
    s3Item: (n) => ({ strong: 'Cookies du pixel Meta', body: `_fbp sur le domaine de ce site, _fbc sur le même domaine si vous arrivez par un lien Facebook ou Instagram dont l'adresse contient l'identifiant de clic fbclid (par exemple depuis notre publicité) et, si votre navigateur accepte les cookies de Facebook, le cookie fr de Meta sur facebook.com. Ils ne sont déposés qu'après que vous avez accepté les cookies et durent chacun 90 jours (section ${n}).` }),
    title: 'Pixel Meta (publicités Facebook et Instagram)',
    body1: "Si vous acceptez les cookies, ce site charge le pixel Meta (identifiant 1492705142722059) depuis connect.facebook.net. Seuls laplandvibes.com et app.laplandvibes.com l'utilisent. Il nous sert à mesurer l'efficacité de nos publicités Facebook et Instagram, c'est-à-dire à savoir si une publicité a amené un visiteur sur le site, et à aider Meta à montrer nos publicités aux personnes les plus susceptibles de s'y intéresser. Le pixel envoie à Meta l'adresse de la page et celle de la page précédente (référent), l'événement « page vue », des informations sur votre navigateur et votre appareil, votre adresse IP, un horodatage, l'identifiant du cookie _fbp et, si vous arrivez par un lien Facebook ou Instagram dont l'adresse contient l'identifiant de clic fbclid (par exemple depuis notre publicité), l'identifiant de clic du cookie _fbc. Il n'envoie ni le contenu des formulaires, ni votre nom, ni votre adresse e-mail (nous n'utilisons pas la « correspondance avancée » de Meta), et la collecte automatique des boutons et des métadonnées de la page est désactivée. Si vous avez une session Facebook ouverte dans le même navigateur, Meta peut rattacher ces informations à votre compte. Si vous refusez les cookies, le script du pixel n'est pas chargé et rien n'est envoyé à Meta.",
    body2: (meta, ads) => <>LaPeso Oy et Meta Platforms Ireland Ltd (4 Grand Canal Square, Grand Canal Harbour, Dublin 2, Irlande) sont responsables conjoints de la collecte de ces données et de leur transmission à Meta (article 26 du RGPD et le « Controller Addendum » de Meta). Ensuite, Meta traite les données en tant que responsable du traitement indépendant, selon sa propre {meta}. Meta peut transférer des données vers les États-Unis ; Meta Platforms, Inc. est certifiée au titre du cadre de protection des données UE–États-Unis. La base juridique est votre consentement (Art. 6(1)(a)). Vous pouvez le retirer à tout moment avec le bouton « Modifier le choix des cookies » de notre politique de cookies, qui supprime aussi les cookies _fbp et _fbc. Vous pouvez gérer vos paramètres publicitaires sur Facebook dans les {ads}.</>,
    metaPrivacy: 'politique de confidentialité',
    adPrefs: 'Préférences publicitaires',
    s6: 'Les cookies _fbp, _fbc et fr du pixel Meta durent 90 jours. La durée pendant laquelle Meta conserve les données reçues est fixée par Meta selon sa propre politique de confidentialité.',
    s7Item: (n) => `Meta (Facebook, Instagram) : mesure de nos publicités, uniquement après que vous avez accepté les cookies (responsable conjoint, voir la section ${n})`,
    s8aItem: { strong: 'Meta', body: '(Meta Platforms Ireland Ltd, Irlande, UE ; Meta Platforms, Inc., États-Unis) : Meta peut transférer des données vers les États-Unis ; Meta Platforms, Inc. est certifiée au titre du cadre de protection des données UE–États-Unis (DPF).' },
    s10: (n) => `Nous ne procédons nous-mêmes à aucun profilage, à aucune décision automatisée ni à aucun autre traitement produisant des effets juridiques ou similaires importants à votre égard au sens de l'article 22 du RGPD. Toutefois, si vous avez accepté les cookies, Meta peut utiliser les données du pixel Meta pour cibler des publicités, en tant que responsable du traitement indépendant (section ${n}).`,
  },
  it: {
    s2: (n) => `Se Lei accetta i cookie, il pixel di Meta invia inoltre a Meta informazioni sulla Sua visita, per consentirci di misurare i nostri annunci su Facebook e Instagram. La sezione ${n} ne spiega il funzionamento.`,
    s2aItem: (n) => ({ strong: 'Consenso (Art. 6(1)(a))', body: `per il pixel di Meta (sezione ${n}). Lei presta il consenso accettando i cookie nel banner dei cookie e può revocarlo in qualsiasi momento con il pulsante «Modifica la scelta sui cookie» della nostra informativa sui cookie.` }),
    s3Item: (n) => ({ strong: 'Cookie del pixel di Meta', body: `_fbp sul dominio di questo sito, _fbc sullo stesso dominio se Lei arriva da un link di Facebook o Instagram con l'identificativo di clic fbclid nell'indirizzo (ad esempio dal nostro annuncio) e, se il Suo browser accetta i cookie di Facebook, il cookie fr di Meta su facebook.com. Vengono impostati solo dopo che Lei ha accettato i cookie e durano ciascuno 90 giorni (sezione ${n}).` }),
    title: 'Pixel di Meta (annunci su Facebook e Instagram)',
    body1: "Se Lei accetta i cookie, questo sito carica il pixel di Meta (ID 1492705142722059) da connect.facebook.net. Lo usano solo laplandvibes.com e app.laplandvibes.com. Lo utilizziamo per misurare il rendimento dei nostri annunci su Facebook e Instagram, cioè se un annuncio ha portato un visitatore sul sito, e per aiutare Meta a mostrare i nostri annunci alle persone che hanno più probabilità di esserne interessate. Il pixel invia a Meta l'indirizzo della pagina e quello della pagina precedente (referrer), l'evento «visualizzazione di pagina», informazioni sul Suo browser e sul Suo dispositivo, il Suo indirizzo IP, una marca temporale, l'identificativo contenuto nel cookie _fbp e, se Lei arriva da un link di Facebook o Instagram con l'identificativo di clic fbclid nell'indirizzo (ad esempio dal nostro annuncio), l'identificativo di clic contenuto nel cookie _fbc. Non invia il contenuto dei moduli, il Suo nome né il Suo indirizzo e-mail (non utilizziamo l'«associazione avanzata» di Meta) e la raccolta automatica dei pulsanti e dei metadati della pagina è disattivata. Se ha effettuato l'accesso a Facebook nello stesso browser, Meta può collegare queste informazioni al Suo account. Se Lei rifiuta i cookie, lo script del pixel non viene caricato e a Meta non viene inviato nulla.",
    body2: (meta, ads) => <>LaPeso Oy e Meta Platforms Ireland Ltd (4 Grand Canal Square, Grand Canal Harbour, Dublin 2, Irlanda) sono contitolari del trattamento per la raccolta di questi dati e la loro trasmissione a Meta (art. 26 del GDPR e il «Controller Addendum» di Meta). Successivamente Meta tratta i dati come titolare autonomo del trattamento secondo la propria {meta}. Meta può trasferire dati negli Stati Uniti; Meta Platforms, Inc. è certificata nell'ambito dell'EU–US Data Privacy Framework. La base giuridica è il Suo consenso (Art. 6(1)(a)). Può revocarlo in qualsiasi momento con il pulsante «Modifica la scelta sui cookie» della nostra informativa sui cookie, che elimina anche i cookie _fbp e _fbc. Può gestire le Sue impostazioni pubblicitarie su Facebook nelle {ads}.</>,
    metaPrivacy: 'Informativa sulla privacy',
    adPrefs: 'Preferenze relative alle inserzioni',
    s6: 'I cookie _fbp, _fbc e fr del pixel di Meta durano 90 giorni. Per quanto tempo Meta conserva i dati ricevuti lo decide Meta secondo la propria informativa sulla privacy.',
    s7Item: (n) => `Meta (Facebook, Instagram): misurazione dei nostri annunci, solo dopo che Lei ha accettato i cookie (contitolare del trattamento, si veda la sezione ${n})`,
    s8aItem: { strong: 'Meta', body: "(Meta Platforms Ireland Ltd, Irlanda, UE; Meta Platforms, Inc., USA): Meta può trasferire dati negli Stati Uniti; Meta Platforms, Inc. è certificata nell'ambito dell'EU–US Data Privacy Framework (DPF)." },
    s10: (n) => `Noi stessi non effettuiamo profilazione né decisioni automatizzate o altri trattamenti che producano effetti giuridici o similmente significativi nei Suoi confronti, ai sensi dell'art. 22 GDPR. Tuttavia, se Lei ha accettato i cookie, Meta può utilizzare i dati del pixel di Meta per indirizzare gli annunci, come titolare autonomo del trattamento (sezione ${n}).`,
  },
  nl: {
    s2: (n) => `Als u cookies accepteert, stuurt de Meta-pixel ook gegevens over uw bezoek naar Meta, zodat wij onze advertenties op Facebook en Instagram kunnen meten. In paragraaf ${n} leest u hoe dat werkt.`,
    s2aItem: (n) => ({ strong: 'Toestemming (Art. 6(1)(a))', body: `voor de Meta-pixel (paragraaf ${n}). U geeft toestemming door in de cookiebanner cookies te accepteren en kunt die op elk moment intrekken met de knop "Cookiekeuze wijzigen" in ons cookiebeleid.` }),
    s3Item: (n) => ({ strong: 'Cookies van de Meta-pixel', body: `_fbp op het eigen domein van deze site, _fbc op hetzelfde domein als u via een link van Facebook of Instagram met de klik-ID fbclid in het adres komt (bijvoorbeeld via onze advertentie) en, als uw browser cookies van Facebook toestaat, de cookie fr van Meta op facebook.com. Ze worden pas geplaatst nadat u cookies heeft geaccepteerd en blijven elk 90 dagen bewaard (paragraaf ${n}).` }),
    title: 'Meta-pixel (advertenties op Facebook en Instagram)',
    body1: 'Als u cookies accepteert, laadt deze site de Meta-pixel (ID 1492705142722059) vanaf connect.facebook.net. Alleen laplandvibes.com en app.laplandvibes.com gebruiken hem. Daarmee meten wij hoe goed onze advertenties op Facebook en Instagram werken, dus of een advertentie een bezoeker naar de site heeft gebracht, en helpen wij Meta onze advertenties te tonen aan mensen die er waarschijnlijk meer in geïnteresseerd zijn. De pixel stuurt Meta het adres van de pagina en dat van de vorige pagina (referrer), de gebeurtenis "paginaweergave", gegevens over uw browser en apparaat, uw IP-adres, een tijdstempel, de code uit de cookie _fbp en, als u via een link van Facebook of Instagram met de klik-ID fbclid in het adres komt (bijvoorbeeld via onze advertentie), de klik-ID uit de cookie _fbc. Formulierinhoud, uw naam en uw e-mailadres stuurt hij niet door (wij gebruiken de functie "Geavanceerd overeenkomsten zoeken" van Meta niet), en het automatisch verzamelen van knoppen en metagegevens van de pagina staat uit. Bent u in dezelfde browser bij Facebook ingelogd, dan kan Meta deze gegevens aan uw account koppelen. Als u cookies weigert, wordt het pixelscript niet geladen en wordt er niets naar Meta verzonden.',
    body2: (meta, ads) => <>LaPeso Oy en Meta Platforms Ireland Ltd (4 Grand Canal Square, Grand Canal Harbour, Dublin 2, Ierland) zijn gezamenlijk verwerkingsverantwoordelijk voor het verzamelen van deze gegevens en het doorgeven ervan aan Meta (artikel 26 AVG en het "Controller Addendum" van Meta). Daarna verwerkt Meta de gegevens als zelfstandig verwerkingsverantwoordelijke volgens zijn eigen {meta}. Meta kan gegevens doorgeven aan de Verenigde Staten; Meta Platforms, Inc. is gecertificeerd onder het EU–US Data Privacy Framework. De rechtsgrond is uw toestemming (Art. 6(1)(a)). U kunt die op elk moment intrekken met de knop "Cookiekeuze wijzigen" in ons cookiebeleid; daarmee worden ook de cookies _fbp en _fbc verwijderd. Uw advertentie-instellingen bij Facebook beheert u via {ads}.</>,
    metaPrivacy: 'privacybeleid',
    adPrefs: 'Advertentievoorkeuren',
    s6: 'De cookies _fbp, _fbc en fr van de Meta-pixel blijven 90 dagen bewaard. Hoe lang Meta de ontvangen gegevens bewaart, bepaalt Meta volgens zijn eigen privacybeleid.',
    s7Item: (n) => `Meta (Facebook, Instagram): meten van onze advertenties, pas nadat u cookies heeft geaccepteerd (gezamenlijk verwerkingsverantwoordelijke, zie paragraaf ${n})`,
    s8aItem: { strong: 'Meta', body: '(Meta Platforms Ireland Ltd, Ierland, EU; Meta Platforms, Inc., VS): Meta kan gegevens doorgeven aan de Verenigde Staten; Meta Platforms, Inc. is gecertificeerd onder het EU–US Data Privacy Framework (DPF).' },
    s10: (n) => `Wij doen zelf niet aan profilering en verrichten geen geautomatiseerde besluitvorming of enige andere verwerking die rechtsgevolgen of soortgelijk significante gevolgen voor u heeft in de zin van artikel 22 AVG. Als u cookies heeft geaccepteerd, kan Meta de gegevens van de Meta-pixel echter als zelfstandig verwerkingsverantwoordelijke gebruiken voor gerichte advertenties (paragraaf ${n}).`,
  },
  sv: {
    s2: (n) => `Om du godkänner cookies skickar Meta-pixeln också uppgifter om ditt besök till Meta, så att vi kan mäta våra annonser på Facebook och Instagram. I avsnitt ${n} förklarar vi hur det fungerar.`,
    s2aItem: (n) => ({ strong: 'Samtycke (artikel 6.1 a)', body: `för Meta-pixeln (avsnitt ${n}). Du lämnar samtycke genom att godkänna cookies i cookiebannern och kan när som helst återkalla det med knappen ”Ändra cookieval” i vår cookiepolicy.` }),
    s3Item: (n) => ({ strong: 'Meta-pixelns cookies', body: `_fbp på webbplatsens egen domän, _fbc på samma domän om du kommer via en länk från Facebook eller Instagram med klick-id:t fbclid i adressen (till exempel från vår annons) och, om din webbläsare tillåter cookies från Facebook, Metas cookie fr på facebook.com. De placeras först när du godkänner cookies, och var och en finns kvar i 90 dagar (avsnitt ${n}).` }),
    title: 'Meta-pixeln (annonser på Facebook och Instagram)',
    body1: 'Om du godkänner cookies laddar webbplatsen Meta-pixeln (id 1492705142722059) från connect.facebook.net. Den används bara på laplandvibes.com och app.laplandvibes.com. Med den mäter vi hur väl våra annonser på Facebook och Instagram fungerar, alltså om en annons ledde en besökare till webbplatsen, och hjälper Meta att visa våra annonser för personer som sannolikt är mer intresserade av dem. Pixeln skickar till Meta sidans adress och adressen till föregående sida (referrer), händelsen sidvisning, uppgifter om din webbläsare och enhet, din IP-adress, en tidsstämpel, identifieraren i cookien _fbp och, om du kommer via en länk från Facebook eller Instagram med klick-id:t fbclid i adressen (till exempel från vår annons), klick-id:t i cookien _fbc. Den skickar inte formulärinnehåll, ditt namn eller din e-postadress (vi använder inte Metas ”avancerad matchning”), och den automatiska insamlingen av knappar och sidans metadata är avstängd. Om du är inloggad på Facebook i samma webbläsare kan Meta koppla uppgifterna till ditt konto. Om du avböjer cookies laddas pixelns skript inte och ingenting skickas till Meta.',
    body2: (meta, ads) => <>LaPeso Oy och Meta Platforms Ireland Ltd (4 Grand Canal Square, Grand Canal Harbour, Dublin 2, Irland) är gemensamt personuppgiftsansvariga för insamlingen av uppgifterna och överföringen av dem till Meta (artikel 26 i GDPR och Metas ”Controller Addendum”). Därefter behandlar Meta uppgifterna som självständigt personuppgiftsansvarig enligt sin egen {meta}. Meta kan föra över uppgifter till USA; Meta Platforms, Inc. är certifierat enligt EU–US Data Privacy Framework. Den rättsliga grunden är ditt samtycke (artikel 6.1 a). Du kan när som helst återkalla det med knappen ”Ändra cookieval” i vår cookiepolicy, som också raderar _fbp och _fbc. Dina annonsinställningar på Facebook hanterar du under {ads}.</>,
    metaPrivacy: 'integritetspolicy',
    adPrefs: 'Annonsinställningar',
    s6: 'Meta-pixelns cookies _fbp, _fbc och fr finns kvar i 90 dagar. Hur länge Meta sparar de uppgifter företaget har fått bestämmer Meta enligt sin egen integritetspolicy.',
    s7Item: (n) => `Meta (Facebook, Instagram): mätning av våra annonser, först när du godkänner cookies (gemensamt personuppgiftsansvarig, se avsnitt ${n})`,
    s8aItem: { strong: 'Meta', body: '(Meta Platforms Ireland Ltd, Irland, EU; Meta Platforms, Inc., USA): Meta kan föra över uppgifter till USA; Meta Platforms, Inc. är certifierat enligt EU–US Data Privacy Framework (DPF).' },
    s10: (n) => `Vi gör själva ingen profilering och utför inte automatiserat beslutsfattande eller någon annan behandling som ger rättsliga eller liknande betydande effekter för dig i den mening som avses i artikel 22 i GDPR. Om du har godkänt cookies kan Meta dock använda uppgifterna från Meta-pixeln för att rikta annonser, som självständigt personuppgiftsansvarig (avsnitt ${n}).`,
  },
};
