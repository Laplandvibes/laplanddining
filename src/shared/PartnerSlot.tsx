/**
 * PartnerSlot, shared kumppanikortti/-banneri/-listaus
 *
 * Käyttö kaikissa LaplandVibes-ekosysteemisivustoissa.
 *
 * SURFACE-TYYLI -huomio:
 *   Perusrakenne käyttää Tailwind-utilityja jotka toimivat dark-sivustoilla
 *   (hub, skiresorts, husky, dining…). Kevyet/lämpimät teemat (laplandchristmas,
 *   laplandstays) voivat ylikirjoittaa pintatyylit `className`-propilla, 
 *   esim. className="bg-white border-black/10 text-gray-900".
 *   Oletuspinta: bg-white/5 backdrop-blur-sm border border-white/15
 *   (toimii dark-sivustoilla; light-sivustot ohittavat className:lla).
 *
 * DOM-tunniste: jokainen renderöity slot saa data-partner-slot-attribuutin.
 *   Tyhjä paikka ILMAN placeholder-propsia ei tuota DOM:ia lainkaan;
 *   placeholder-propsilla tyhjä paikka renderöi house-adin
 *   (data-partner-slot="house-ad") joka linkittää LV Media -portaaliin.
 *
 * Affiliate-huomio: maksetun mainospaikan linkki käyttää AINA
 *   rel="sponsored nofollow noopener" — samaa LV-speciä kuin shared/ads/AdUnit.
 *   Dofollow-arvo jonka kumppani osti asuu esittelyartikkelin linkeissä, EI
 *   mainos-CTA:ssa (ks. shared/ads/advertisers/bearkuusamo.ts). noreferrer ei
 *   kuulu mihinkään: Worker-reititetty kumppanilinkki lukee Refererin
 *   klikkilokiin, ja suoralle linkille se on tarpeeton.
 */

import { adSlotsCopy, mediaSiteUrl, fireAdvertiseHereClick, normalizeAdLocale } from './adSlotsCopy';

export type Partner = {
  name: string;
  tagline?: string;
  taglineEn?: string;
  /** Swedish tagline for /sv rails (falls back to taglineEn → tagline). */
  taglineSv?: string;
  url: string;
  /**
   * Suomenkielisen sivun linkkikohde, jos kumppanin oma sivusto on kieliversioitu
   * (Niina/Bear 2026-07-30: linkin pitää viedä oikeaan kieliversioon, ei
   * EN-etusivulle). Fallback: `url`. Kortit näkyvät vain fi/en/sv-lokaaleilla,
   * joten fi riittää — sv-versiota kumppaneilla ei toistaiseksi ole.
   */
  urlFi?: string;
  imageSrc?: string;
  /**
   * Kokovaihtoehdot kortin kuvalle: `srcset` ja `sizes` sellaisenaan.
   *
   * 🔴 MIKSI SIVUSTO ANTAA NAMA, EI KOMPONENTTI: kapeat kopiot generoidaan
   * sivustokohtaisesti (`scripts/gen_responsive_images.mjs`) ja niiden lista on
   * sivuston omassa datassa. Jaettu komponentti ei voi tietaa mille kuville
   * kopioita on olemassa, ja arvaus tuottaisi srcset-rivin tiedostoon jota ei
   * ole — se nakyisi lukijalle rikkinaisena kuvana.
   *
   * 🔴 `sizes` on pakko antaa `srcSet`:n kanssa. Ilman sita selain olettaa kuvan
   * olevan koko ikkunan levyinen ja valitsee kortillekin suurimman tiedoston,
   * eli mitaan ei saasty. Mitattu laplandactivitiesissa 20.9.2026.
   *
   * Jos naita ei anneta, kortti toimii tasmalleen kuten ennen.
   */
  imageSrcSet?: string;
  imageSizes?: string;
  /** Lifestyle/mood photo for ad units that show both a photo and the logo. */
  photoSrc?: string;
  /**
   * Kumppanin oma logo, näytetään kortin kuvan oikeassa yläkulmassa valkoisella
   * chipillä (Vesa 2026-07-29).
   *
   * 🔴 MIKSI TÄMÄ ON OLEMASSA: kortti näytti kuvan, nimen ja CTA:n mutta EI
   * kumppanin logoa, vaikka logot olivat jo sivustojen `public/images/partners/`
   * -kansiossa ja `shared/ads/AdUnit.tsx` renderöi ne alasivujen mainoksissa.
   * Maksava kumppani näkyi siis brändinään alasivulla mutta ei etusivulla.
   *
   * Polku on kuluttajasivuston `public/`-juuresta, esim.
   * `/images/partners/bearkuusamo.png`. Käytä TUMMAA/värillistä logoversiota:
   * chip on aina valkoinen, koska logo istuu valokuvan päällä eikä kortin
   * pinnalla — valkoinen tausta takaa kontrastin sekä vaaleilla että tummilla
   * sivustoilla ja millä tahansa kuvalla. Älä siis anna tähän `-white.png`-
   * versiota (se katoaisi chippiin).
   */
  logoSrc?: string;
  /** Logon alt-teksti. Oletus: kumppanin nimi (logo kertoo nimen; "{name} logo" oli englantia kaikilla 12 kielellä, gate:a11y-nimet 24.10.2026). Anna jos brändinimi eroaa. */
  logoAlt?: string;
  badgeLabel?: string;
  /**
   * CTA-napin teksti (perusmuoto = fi). 🔴 ANNA TÄMÄ AINA myydylle paikalle.
   * Ilman sitä kortti jää pelkäksi kuvaksi ja nimeksi, jolloin viereinen tyhjä
   * "Varaa mainospaikka" -house-ad näyttää houkuttelevammalta kuin maksava
   * asiakas (Vesa 2026-07-27). Käytä kumppanin hyväksymää CTA-tekstiä.
   */
  ctaLabel?: string;
  ctaLabelEn?: string;
  ctaLabelSv?: string;
  /** Kumppanin brändiväri CTA-napissa. Oletus: LV vibe-pink. */
  accent?: string;
  /**
   * Pidempi kuvaus. Näytetään VAIN sm-koosta ylöspäin: desktopissa korttiin
   * mahtuu enemmän tekstiä, mobiilissa se veisi kortin liian pitkäksi
   * (Vesa 2026-07-27). Käytä kumppanin hyväksymää copya.
   */
  description?: string;
  descriptionEn?: string;
  descriptionSv?: string;
  /**
   * Linkki kumppanin esittelyartikkeliin (LaplandVibes-blogin `Kumppanit`-tagi).
   * 🔴 Kuuluu myytyyn tuotteeseen: mainoksesta pitää päästä myös artikkeliin,
   * ei pelkästään kumppanin omalle sivulle (Vesa 2026-07-27). Tämä on
   * TOIMITUKSELLINEN linkki → ei `sponsored`, ei Worker-reititystä.
   */
  articleUrl?: string;
  articleUrlEn?: string;
  articleUrlSv?: string;
  articleLabel?: string;
  articleLabelEn?: string;
  articleLabelSv?: string;
  /**
   * Käännökset lopuille kielille, avaimena normalizeAdLocale-koodi
   * (de/fr/it/es/pt/nl/ja/ko/zh). 🔴 MYYTY kortti näkyy KAIKILLA 12 kielellä
   * (Vesa 2026-07-30, Bear-palaute) — kumppani maksoi näkyvyydestä, joten
   * pelkät en/fi/sv-kentät eivät riitä. `url` tässä ohittaa myös linkin
   * (esim. Worker-dest kumppanin omaan kieliversioon). Puuttuva kieli
   * putoaa en-fallbackiin.
   */
  i18n?: Partial<Record<string, {
    tagline?: string;
    description?: string;
    cta?: string;
    articleLabel?: string;
    articleUrl?: string;
    url?: string;
  }>>;
};

/**
 * House-ad-konfiguraatio tyhjälle paikalle. Kun partner === null JA tämä on
 * annettu, slotti renderöi "Haluatko mainoksesi tähän?" -house-adin joka
 * linkittää LV Media -portaaliin. Ilman tätä tyhjä paikka ei renderöidy
 * lainkaan (vanha käytös säilyy).
 */
export type SlotPlaceholder = {
  /** LV Median sivuslug (lv_sites.slug), esim. 'laplandstays' */
  siteSlug: string;
  /** GA4-tunniste, esim. 'sponsor_1' */
  slotId: string;
  /** Tekstin kohdennus: pääsponsori-paikka vai premium-paikka */
  level?: 'sponsor' | 'premium' | 'card';
  /** Pieni yläkulmalabel, esim. "Pääkumppani" — oletus adSlotsCopy.slotOpen */
  label?: string;
};

export type PartnerSlotProps = {
  partner: Partner | null;
  variant: 'card' | 'banner' | 'listing';
  locale?: string;
  className?: string;
  /** Tyhjän paikan house-ad — ks. SlotPlaceholder */
  placeholder?: SlotPlaceholder;
  /**
   * House-adin äänenvoimakkuus per sivusto (Vesa 2026-08-16, huskysafaris:
   * "mainospaikat vie liikaa huomiota tällä sivulla"). 'loud' = nykyinen
   * lumipinta + hehku (oletus, verkoston standardi); 'subtle' = tumma lasi,
   * ei hehkua, outline-CTA — paikka näkyy muttei kilpaile sisällön kanssa.
   * Koskee VAIN house-adia; myyty kumppanikortti renderöityy aina samoin.
   */
  houseAdTone?: 'loud' | 'subtle';
  /** 'wide' = kuva vasemmalla, teksti oikealla md:stä ylöspäin. Käytetään kun
   *  sivulla on vain yksi myyty kortti ja se istuu tuoterivien rinnalla. */
  layout?: 'stack' | 'wide';
  /** Vaaleat sivustot (christmas/stays/hoteldeals/nature): 'light' säätää house-adin värit */
  surface?: 'dark' | 'light';
};

function getBadgeLabel(partner: Partner, locale?: string): string {
  if (partner.badgeLabel) return partner.badgeLabel;
  return adSlotsCopy(locale).badge;
}

/**
 * Locale-valinta kumppanikentille. `base` on perusmuoto (fi), `en`/`sv` ovat
 * ohitukset. Ennen 2026-07-27 kortti ja banneri lukivat `partner.tagline`n
 * raakana, joten suomenkielinen tagline näkyi sellaisenaan /en- ja /sv-sivuilla
 * vaikka tyyppi määritteli ohituskentät. Mainospaikat on portitettu fi/en/sv:hen,
 * joten vain nämä kolme merkitsevät.
 */
function pickLocalized(
  locale: string | undefined,
  base?: string,
  en?: string,
  sv?: string,
): string | undefined {
  const lang = (locale || '').slice(0, 2).toLowerCase();
  if (lang === 'sv') return sv ?? en ?? base;
  if (lang === 'fi') return base ?? en;
  return en ?? base;
}

export default function PartnerSlot({ partner, variant, locale, className, placeholder, surface = 'dark', houseAdTone = 'loud', layout = 'stack' }: PartnerSlotProps) {
  // Tyhjä paikka: house-ad jos placeholder annettu, muuten ei DOM:ia lainkaan
  if (partner === null) {
    if (!placeholder) return null;
    // 🔴 ONE house-ad per page (Vesa 2026-09-04: "poistaa hieman niitä vapaita
    // mainospaikka juttuja"). Measured live the same day: laplanddining.com/fi/
    // restaurants carried SEVEN "Haluatko mainoksesi tähän?" banners on one
    // page, laplandstays.com/fi three — the main-partner banner plus a
    // section-level "Esittelykumppani" placeholder under every content block.
    // A page that asks seven times reads as unsold, and an unsold-looking page
    // does not sell the eighth slot either. Only the main-partner banner
    // (slotId 'main_partner_1', mounted once per page by MainPartnerBanner)
    // still renders a placeholder; every other EMPTY slot renders nothing.
    // Sold slots are untouched: a partner that paid for a section banner still
    // gets it — this branch only runs when `partner === null`.
    if (placeholder.slotId !== 'main_partner_1') return null;
    const t = adSlotsCopy(locale);
    const light = surface === 'light';
    const sub =
      placeholder.level === 'premium' ? t.premiumOpen
      : placeholder.level === 'card' ? t.cardSub
      : t.sponsorSub;
    const topLabel = placeholder.label || t.slotOpen;

    // 🔴 HOUSE-AD KÄÄNTYY PINNAN MUKAAN (Vesa 2026-08-02: "haluatko mainoksesi
    // tähän -osio on vaalea vaaleaa vasten").
    //
    // Paikka oli aiemmin AINA vaalea (`bg-[#F9FAFB]`) riippumatta pinnasta.
    // Tummilla sivustoilla se toimii, mutta vaaleilla (gifts, nature, stays,
    // christmas, hoteldeals) kortti oli lähes sama väri kuin sivu:
    // mitattuna #F9FAFB vs laplandgiftsin #FBF9F5 = 1.01:1, eli ero on
    // olematon. Ainoa erottava tekijä oli katkoviivareunus.
    //
    // Vaaleilla pinnoilla kortti on nyt tumma: #0F172A vs #FBF9F5 = 16.98:1.
    // Väri on verkoston oma deep-night, joten myyntipaikka näyttää
    // tarkoitukselliselta eikä tyhjältä alueelta. Kokeilin myös pinkkejä
    // täyttöjä, mutta ne jäivät 1.31–1.72:1 eli eivät ratkaisseet ongelmaa.
    //
    // Tummilla pinnoilla mikään ei muutu.
    const subtle = houseAdTone === 'subtle';
    // Rauhallinen värilinja 16.11.2026: tyhjä mainospaikka on neutraali (harmaa katkoviiva, tumma varjo,
    // tumma tai vaalea nappi). Pinkki kuuluu sivun varausnappiin, eikä tyhjä paikka saa kilpailla sen kanssa.
    const houseFill = subtle
      ? 'bg-white/[0.04] border-white/20 hover:border-white/45'
      : light
      ? 'bg-[#0F172A] border-white/35 hover:border-white/60'
      : 'bg-[#F9FAFB] border-[#64748B]/55 hover:border-[#0F172A]/60';
    const houseTitle = subtle ? 'text-[#F9FAFB]/90' : light ? 'text-[#F9FAFB]' : 'text-[#0F172A]';
    const houseLabel = subtle ? 'text-[#F9FAFB]/60' : light ? 'text-[#F9FAFB]/70' : 'text-[#0F172A]/70';
    const houseSub = subtle ? 'text-[#F9FAFB]/65' : light ? 'text-[#F9FAFB]/75' : 'text-[#0F172A]/65';
    const houseBorderW = subtle ? 'border border-dashed' : 'border-2 border-dashed';
    const houseGlow = subtle
      ? undefined
      : { boxShadow: light ? '0 8px 24px rgba(15,23,42,0.14)' : '0 12px 40px rgba(2,6,23,0.45)' };
    const houseCta = subtle
      ? 'border border-white/35 text-[#F9FAFB] bg-transparent group-hover:bg-white/10 group-hover:text-white'
      : light
      ? 'bg-[#F9FAFB] text-[#0F172A] shadow-sm group-hover:bg-white'
      : 'bg-[#0F172A] text-white shadow-sm group-hover:bg-[#1E293B]';

    // BANNER-variantin house-ad: kompakti vaakarivi (heron alle, ei työnnä sisältöä)
    if (variant === 'banner') {
      return (
        <a
          data-partner-slot="house-ad-banner"
          href={mediaSiteUrl(placeholder.siteSlug, locale, placeholder.slotId)}
          onClick={() => fireAdvertiseHereClick(placeholder.siteSlug, placeholder.slotId)}
          className={[
            'group relative flex flex-wrap items-center justify-between gap-x-6 gap-y-3 w-full',
            // Vaalea lumipinta myyntipaikalle (Vesa 2026-07-24): erottuu sekä
            // tummilta että vaaleilta sivustoilta, dashed-pinkki = "vapaa paikka".
            'rounded-2xl px-5 py-4 sm:px-7 sm:py-5 transition-all duration-300',
            houseBorderW,
            houseFill,
            className,
          ]
            .filter(Boolean)
            .join(' ')}
          // Pinkki hehku inline-tyylinä, EI arbitrary `shadow-[...]`-luokkana:
          // Tailwind v4:n source-skannaus ei emitoi shared/-kansiossa esiintyviä
          // arbitrary-luokkia kaikissa repoissa (todettu 2026-07-26: nightlife
          // 0 kpl `shadow-[`-selektoria, wellness 7), joten hehku katosi
          // hiljaa osalta sivustoja. Arvot ovat samat kuin luokkaversiossa.
          style={houseGlow}
          aria-label={`${topLabel}: ${t.wantYourAd}`}
        >
          {/* Leima AINA otsikon YLLÄ, ei koskaan vieressä eikä katkaistuna.
              Vanha sm:flex-row pani katkaistun leiman ("MISSÄ YÖPYÄ S…")
              rivittyvän otsikon RINNALLE, jolloin kapeassa kontekstissa
              (esim. staysin kohdepaneelin puolikas palsta) leima, otsikko ja
              pilleri asettuivat kolmeen eri linjaan — "ei yhtään visuaalisesti
              nätti" (Vesa 2026-08-09). Pino on robusti joka leveydellä; leveällä
              bannerilla teksti vasemmalla + pilleri oikealla kuten ennenkin,
              ~20 px korkeampana. */}
          <span className="min-w-0 flex-1 basis-60">
            <span className="flex items-center gap-2 mb-1">
              <span aria-hidden="true" className="shrink-0 inline-block w-2 h-2 rounded-full bg-[#94A3B8]" />
              <span className={`text-xs font-semibold leading-snug ${houseLabel}`}>
                {topLabel}
              </span>
            </span>
            <span className={`block font-heading text-xl sm:text-2xl tracking-wide leading-tight ${houseTitle}`}>
              {t.wantYourAd}
            </span>
          </span>
          <span className={`shrink-0 inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold group-hover:translate-x-0.5 transition-all duration-200 ${houseCta}`}>
            {t.bookCta}
          </span>
        </a>
      );
    }

    return (
      <a
        data-partner-slot="house-ad"
        href={mediaSiteUrl(placeholder.siteSlug, locale, placeholder.slotId)}
        onClick={() => fireAdvertiseHereClick(placeholder.siteSlug, placeholder.slotId)}
        className={[
          'group relative flex h-full flex-col items-center justify-center text-center gap-2.5',
          // Vaalea lumipinta myyntipaikalle (Vesa 2026-07-24): ks. banner-variantti.
          'rounded-2xl px-6 py-8 sm:py-10 transition-all duration-300',
          houseBorderW,
          houseFill,
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        // Ks. banner-variantti: inline-hehku, koska arbitrary shadow ei emitoidu.
        style={houseGlow}
        aria-label={t.wantYourAd}
      >
        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold leading-snug ${houseLabel}`}>
          <span aria-hidden="true" className="inline-block w-2 h-2 rounded-full bg-[#94A3B8]" />
          {topLabel}
        </span>
        <p className={`font-heading text-2xl sm:text-3xl tracking-wide leading-tight ${houseTitle}`}>
          {t.wantYourAd}
        </p>
        <p className={`text-sm leading-snug max-w-xs ${houseSub}`}>
          {sub}
        </p>
        <span className={`mt-1.5 inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold group-hover:translate-x-0.5 transition-all duration-200 ${houseCta}`}>
          {t.bookCta}
        </span>
      </a>
    );
  }

  const badge = getBadgeLabel(partner, locale);

  // Käännökset i18n-mapista (avain = normalisoitu kieli); en/fi/sv-kentät
  // toimivat fallbackina pickLocalized-polun kautta.
  const i18nLoc = partner.i18n?.[normalizeAdLocale(locale)];

  // Linkki kumppanin oman sivuston kieliversioon: i18n-mapin url ensin,
  // sitten fi-erikoiskenttä, sitten oletus-`url`. (Niina/Bear 2026-07-30.)
  const partnerHref =
    i18nLoc?.url ??
    ((locale || '').slice(0, 2).toLowerCase() === 'fi' && partner.urlFi ? partner.urlFi : partner.url);

  // Gradient-placeholder kuvattomille kumppaneille (LV brand-palette)
  const gradientBg = 'bg-gradient-to-br from-[#0d2818] via-[#0F172A] to-[#1e1b4b]';

  /** Pieni badge-pilleri, aina näkyvissä kuluttajansuojalain edellyttämänä */
  function Badge() {
    return (
      <span className="absolute top-2 left-2 z-10 inline-flex items-center gap-1 rounded-full bg-[#BE185D] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-white shadow-sm">
        {badge}
      </span>
    );
  }

  // ────────────────────────────────────────────────────────────────────────────
  // CARD variant, kuva (tai gradient) + nimi + tagline
  // ────────────────────────────────────────────────────────────────────────────
  const tagline = i18nLoc?.tagline ?? pickLocalized(locale, partner.tagline, partner.taglineEn, partner.taglineSv);
  // A sold card must be legible on the surface it sits on. The card variant used
  // to hardcode dark styling (bg-white/5 + text-snow), so on the cream sites
  // (nature, stays, christmas, hoteldeals) a real partner card rendered as
  // near-white text on near-white — invisible. `surface` now drives it, exactly
  // like the house-ad placeholder above (Vesa 2026-07-27).
  const lightCard = surface === 'light';
  const cta = i18nLoc?.cta ?? pickLocalized(locale, partner.ctaLabel, partner.ctaLabelEn, partner.ctaLabelSv);
  const description = i18nLoc?.description ?? pickLocalized(locale, partner.description, partner.descriptionEn, partner.descriptionSv);
  const articleLabel = i18nLoc?.articleLabel ?? pickLocalized(locale, partner.articleLabel, partner.articleLabelEn, partner.articleLabelSv);
  // Artikkelilinkki per kieli: hubin blogi on EN juuressa ja muut kielet
  // etuliitteen takana, joten yhtä URLia ei voi käyttää kaikille.
  const articleUrl = i18nLoc?.articleUrl ?? pickLocalized(locale, partner.articleUrl, partner.articleUrlEn, partner.articleUrlSv);

  if (variant === 'card') {
    return (
      // 🔴 JUURI ON <div>, EI <a> (Vesa 2026-07-27). Kortissa on nyt KAKSI eri
      // kohdetta: varaus kumppanin sivulle ja linkki esittelyartikkeliin. Linkkiä
      // ei voi upottaa toisen linkin sisään (epävalidi HTML + rikkoo näppäimistö-
      // navigoinnin), joten kortti on säiliö ja linkit ovat sen sisällä.
      <div
        data-partner-slot="card"
        className={[
          // 🔴 Vesa 5.9.2026: "kumppaniosuus ei sovi yhtään tähän, ihan eri
          // tasolla suomikaupan kanssa." Kortti oli kapea reunaviivakortti
          // kelluvan tuoterivikehyksen vieressä. Nyt sama kehys kuin
          // shared/ads/ProductRail: 28 px pyöristys, kerrostettu varjo, ei
          // reunaviivaa; layout='wide' asettaa kuvan vasemmalle ja tekstin
          // oikealle md:stä ylöspäin.
          'group relative flex flex-col overflow-hidden rounded-[28px] transition-[transform,box-shadow] duration-300',
          layout === 'wide' ? 'md:flex-row md:items-stretch' : '',
          lightCard
            ? 'bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_28px_56px_-30px_rgba(15,23,42,0.28)] hover:shadow-[0_2px_4px_rgba(15,23,42,0.05),0_32px_60px_-28px_rgba(15,23,42,0.34)]'
            : 'bg-white/[0.045] shadow-[0_1px_0_rgba(255,255,255,0.06)_inset,0_28px_56px_-28px_rgba(0,0,0,0.65)]',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <a
          href={partnerHref}
          target="_blank"
          rel="sponsored nofollow noopener"
          aria-label={`${badge}: ${partner.name}`}
          className={[
            'block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vibe-pink',
            layout === 'wide' ? 'md:w-1/2 md:shrink-0' : '',
          ].filter(Boolean).join(' ')}
        >
        {/* KUVA + TEKSTI KUVAN PÄÄLLÄ.
            Vesa 2026-07-27: aiemmin kortti oli kuva + nimi + tagline erillisessä
            valkoisessa alaosassa eikä siinä ollut CTA:ta lainkaan. Vieressä oleva
            TYHJÄ paikka taas huusi "HALUATKO MAINOKSESI TÄHÄN?" + iso pinkki
            "Varaa mainospaikka" -nappi, joten vapaa paikka näytti houkuttele-
            vammalta kuin maksava asiakas. Maksetun paikan pitää viestiä että
            tuon voi varata: teksti kuvan päälle scrimin kanssa + oma CTA-nappi,
            samalla logiikalla kuin alasivujen AdUnit. */}
        <div className={['relative aspect-[16/10] overflow-hidden', layout === 'wide' ? 'md:aspect-auto md:h-full md:min-h-[20rem]' : ''].filter(Boolean).join(' ')}>
          {partner.imageSrc ? (
            <img
              src={partner.imageSrc}
              srcSet={partner.imageSrcSet}
              sizes={partner.imageSrcSet ? partner.imageSizes : undefined}
              alt={partner.name}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
          ) : (
            <div className={`w-full h-full ${gradientBg}`} />
          )}
          <Badge />
          {/* KUMPPANIN LOGO, kuvan oikea yläkulma (Vesa 2026-07-29).
              Valkoinen chip: logo istuu VALOKUVAN päällä, ei kortin pinnalla,
              joten sen kontrastia ei voi jättää kortin surface-arvon varaan.
              Valkoinen tausta toimii millä tahansa kuvalla ja sekä vaaleilla
              että tummilla sivustoilla — siksi tässä käytetään aina tummaa
              logoversiota, ei `-white.png`:tä.
              "Kumppani"-badge on vasemmassa yläkulmassa → ei törmäystä.
              🔴 Mitat ja pinta INLINE-TYYLINÄ, ei arbitrary-luokkina
              (`h-[40px]`, `max-w-[160px]`, `shadow-[…]`): Tailwind v4:n
              source-skannaus ei emitoi shared/-kansiossa esiintyviä arbitrary-
              luokkia kaikissa repoissa (sama ansa kuin house-adin hehkussa
              yllä — todettu 2026-07-26). */}
          {partner.logoSrc && (
            <div
              className="absolute z-10"
              style={{
                top: '0.5rem',
                right: '0.5rem',
                background: 'rgba(255,255,255,0.96)',
                borderRadius: '0.75rem',
                padding: '0.375rem 0.625rem',
                boxShadow: '0 4px 14px rgba(15,23,42,0.28)',
              }}
            >
              <img
                src={partner.logoSrc}
                alt={partner.logoAlt ?? partner.name}
                // 🔴 EI `loading="lazy"`: kortin oma valokuva latautuu eagerinä,
                // joten lazy logo saapuisi sen jälkeen ja maksaneen kumppanin
                // brändimerkki "poksahtaisi" paikalleen viiveellä. Logo on
                // ~30 kt, eli säästö ei ole sen arvoinen.
                decoding="async"
                className="block h-14 xl:h-10 w-auto object-contain"
                style={{ maxWidth: '160px' }}
              />
            </div>
          )}
          {/* Scrim: tumma vain alaosassa, jotta kuva itsessään säilyy kirkkaana. */}
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to top, rgba(15,23,42,0.92) 0%, rgba(15,23,42,0.55) 38%, rgba(15,23,42,0.05) 72%)',
            }}
          />
          {/* Desktopissa korttiin mahtuu enemmän ja isompaa tekstiä (Vesa
              2026-07-27), mobiilissa pidetään tiiviinä ettei kortti veny. */}
          <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
            <p
              className="font-heading text-2xl sm:text-3xl md:text-4xl tracking-wide leading-tight text-white"
              style={{ textShadow: '0 2px 10px rgba(0,0,0,0.55)' }}
            >
              {partner.name}
            </p>
            {tagline && (
              <p
                className="text-white/90 text-sm sm:text-base md:text-lg leading-snug mt-1 sm:mt-1.5"
                style={{ textShadow: '0 1px 8px rgba(0,0,0,0.55)' }}
              >
                {tagline}
              </p>
            )}
          </div>
        </div>
        </a>

        {(cta || description || (articleUrl && articleLabel)) && (
          <div className={['p-5 sm:p-6 flex flex-1 flex-col gap-3 sm:gap-4', layout === 'wide' ? 'md:flex-1 md:justify-center md:p-8 lg:p-10' : ''].filter(Boolean).join(' ')}>
            {/* Pidempi kuvaus vain sm+: desktopissa on tilaa, mobiilissa ei. */}
            {description && (
              <p
                className={[
                  'hidden sm:block text-sm md:text-base leading-relaxed',
                  lightCard ? 'text-[#0F172A]/70' : 'text-snow/70',
                ].join(' ')}
              >
                {description}
              </p>
            )}
            <div className={[layout === 'wide' ? 'flex flex-wrap items-center gap-x-5 gap-y-3' : 'mt-auto flex flex-col items-start gap-3'].join(' ')}>
              {/* CTA. Renderöityy vain kun kumppanille on annettu ctaLabel —
                  vanhat kumppanit ilman sitä säilyttävät entisen ulkoasunsa. */}
              {cta && (
                <a
                  href={partnerHref}
                  target="_blank"
                  rel="sponsored nofollow noopener"
                  className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 sm:px-6 sm:py-3 text-sm sm:text-base font-semibold text-white shadow-sm transition-all duration-200 hover:translate-x-0.5"
                  style={{ backgroundColor: partner.accent || '#DB2777' }}
                >
                  {cta}
                  <span aria-hidden="true">&rarr;</span>
                </a>
              )}
              {/* Linkki esittelyartikkeliin. TOIMITUKSELLINEN linkki: ei
                  `sponsored`, ei Worker-reititystä — artikkeli on osa myytyä
                  tuotetta ja siitä pitää päästä perille myös mainoksesta. */}
              {articleUrl && articleLabel && (
                <a
                  href={articleUrl}
                  target="_blank"
                  rel="noopener"
                  className={[
                    'inline-flex items-center gap-1.5 text-sm sm:text-base font-semibold underline underline-offset-4 transition-colors',
                    lightCard
                      ? 'text-[#0F172A]/75 decoration-[#0F172A]/25 hover:text-pink-700 hover:decoration-pink-700'
                      : 'text-snow/80 decoration-snow/30 hover:text-[#BAE6FD] hover:decoration-[#BAE6FD]',
                  ].join(' ')}
                >
                  {articleLabel}
                  <span aria-hidden="true">&rarr;</span>
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ────────────────────────────────────────────────────────────────────────────
  // BANNER variant: puhelimessa kuvakortti, tabletista ylöspäin leveä matala rivi
  // ────────────────────────────────────────────────────────────────────────────
  if (variant === 'banner') {
    // Mainosmerkintä (KSL 2:4) tummana laattana, ei pinkkinä pillerinä: rauhallinen värilinja
    // (16.11.2026) varaa pinkin logolle ja varausnapille. Sama laatta toimii valokuvan päällä
    // ja kortin pinnalla (valokuvan päällä pieni teksti saa aina oman tumman laatan).
    const marker = (
      <span
        className="inline-flex items-center rounded-full font-semibold uppercase text-white"
        style={{
          background: 'rgba(15,23,42,0.82)',
          border: '1px solid rgba(255,255,255,0.22)',
          padding: '0.2rem 0.6rem',
          fontSize: '10px',
          letterSpacing: '0.14em',
        }}
      >
        {badge}
      </span>
    );
    return (
      <a
        data-partner-slot="banner"
        href={partnerHref}
        target="_blank"
        rel="sponsored nofollow noopener"
        className={['group relative block overflow-hidden rounded-2xl w-full transition-all duration-300', className]
          .filter(Boolean)
          .join(' ')}
        /* 🔴 Ilme uusiksi 6.9.2026 (Vesa: "onhan tällainen mainos ihan kamalan
           näköinen"): umpinainen kortti, kumppanin oma väri pystyviivana, iso kuva,
           logo ja oikea CTA-nappi. Mitat ja pinnat INLINE-tyyleinä, koska Tailwind v4:n
           source-skannaus ei emitoi shared/-kansion arbitrary-luokkia kaikissa repoissa
           (sama ansa kuin logo-chipissä yllä, todettu 2026-07-26). */
        style={{
          background: lightCard ? '#FFFFFF' : 'rgba(255,255,255,0.05)',
          border: `1px solid ${lightCard ? 'rgba(15,23,42,0.10)' : 'rgba(255,255,255,0.14)'}`,
          boxShadow: lightCard
            ? '0 1px 2px rgba(15,23,42,0.05), 0 18px 40px -28px rgba(15,23,42,0.45)'
            : '0 18px 44px -30px rgba(0,0,0,0.85)',
        }}
        aria-label={`${badge}: ${partner.name}`}
      >
        {/* PUHELIN (alle sm): kuva edellä, kuten myydyssä etusivukortissa. 24.11.2026 asti
            rivi pilkkoutui puhelimella neljäksi irralliseksi palaksi: 64 px:n peukalonkuva,
            pinkki merkki, kuvaa suurempi valkoinen logolaatta omalla rivillään ja paljas
            nuoli (Vesa Bear Kuusamon esimerkistä: "aivan kamalan näköinen tuo mainos").
            Nyt kuva on kortin levyinen, nimi ja iskulause sen päällä, logo kuvan kulmassa
            ja varausnappi koko leveydeltä. */}
        <div className="sm:hidden">
          <div className="relative overflow-hidden" style={{ aspectRatio: '16 / 10' }}>
            {partner.imageSrc ? (
              <img
                src={partner.imageSrc}
                alt={partner.name}
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <div className={`absolute inset-0 ${gradientBg}`} />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(to top, rgba(15,23,42,0.92) 0%, rgba(15,23,42,0.55) 42%, rgba(15,23,42,0) 72%)',
              }}
            />
            <span className="absolute z-10" style={{ top: '0.75rem', left: '0.75rem' }}>
              {marker}
            </span>
            {partner.logoSrc && (
              <span
                className="absolute z-10 inline-flex items-center"
                style={{
                  top: '0.625rem',
                  right: '0.625rem',
                  background: 'rgba(255,255,255,0.96)',
                  borderRadius: '0.625rem',
                  padding: '0.3rem 0.5rem',
                  boxShadow: '0 4px 14px rgba(15,23,42,0.28)',
                }}
              >
                <img
                  src={partner.logoSrc}
                  alt={partner.logoAlt ?? partner.name}
                  decoding="async"
                  className="block w-auto object-contain"
                  style={{ height: '34px', maxWidth: '120px' }}
                />
              </span>
            )}
            <div className="absolute inset-x-0 bottom-0" style={{ padding: '0 1rem 0.875rem' }}>
              <p
                className="font-heading tracking-wide text-white"
                style={{ fontSize: '1.75rem', lineHeight: 1.05, textShadow: '0 2px 10px rgba(0,0,0,0.55)' }}
              >
                {partner.name}
              </p>
              {tagline && (
                <p
                  className="text-white text-sm leading-snug"
                  style={{
                    marginTop: '0.3rem',
                    opacity: 0.92,
                    textShadow: '0 1px 8px rgba(0,0,0,0.55)',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {tagline}
                </p>
              )}
            </div>
          </div>
          {cta && (
            <div style={{ padding: '0.75rem 0.875rem 0.875rem' }}>
              {/* Talon pinkki #DB2777 valkoisella tekstillä (4,6:1), ei kumppanin aksenttia. */}
              <span
                className="flex w-full items-center justify-center gap-2 rounded-full font-semibold text-white"
                style={{ background: '#DB2777', padding: '0.75rem 1rem', fontSize: '0.95rem' }}
              >
                {cta}
                <span aria-hidden="true">→</span>
              </span>
            </div>
          )}
        </div>

        {/* TABLETTI JA TIETOKONE (sm+): yksi matala rivi, joka ei rivity. Ennen 24.11.2026
            logo ja nappi putosivat xl:n alla omalle rivilleen, ja tabletilla iso valkoinen
            logolaatta jäi yksin tyhjän tilan viereen (sama pirstoutuminen kuin puhelimella). */}
        <div className="hidden sm:flex items-center gap-4 sm:gap-5 px-4 py-3.5 sm:px-5 sm:py-4">
          {/* Kumppanin oma väri pystyviivana: antaa paikalle identiteetin ilman
              että brändiväri joutuu tekstin taakse (kontrasti ei ole makuasia). */}
          <span
            aria-hidden="true"
            style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '4px', background: partner.accent ?? '#94A3B8' }}
          />
          {/* Kuva: 72 → 96 px. Peukalonkuva ei myy kumppanin työtä. */}
          {partner.imageSrc ? (
            <div
              className="shrink-0 overflow-hidden rounded-xl"
              style={{ width: 'clamp(72px, 9vw, 96px)', height: 'clamp(72px, 9vw, 96px)' }}
            >
              <img
                src={partner.imageSrc}
                alt={partner.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
              />
            </div>
          ) : (
            <div
              className={`shrink-0 rounded-xl ${gradientBg}`}
              style={{ width: 'clamp(72px, 9vw, 96px)', height: 'clamp(72px, 9vw, 96px)' }}
            />
          )}

          {/* Teksti. Alle lg:n logo on merkinnän vieressä, ettei se vie omaa riviä. */}
          <div className="flex flex-1 flex-col gap-0.5 min-w-0">
            <div className="flex items-center gap-2">
              {marker}
              {partner.logoSrc && (
                <span
                  className="lg:hidden inline-flex items-center"
                  style={{ background: 'rgba(255,255,255,0.96)', borderRadius: '0.5rem', padding: '0.2rem 0.45rem' }}
                >
                  <img
                    src={partner.logoSrc}
                    alt={partner.logoAlt ?? partner.name}
                    decoding="async"
                    className="block w-auto object-contain"
                    style={{ height: '22px', maxWidth: '96px' }}
                  />
                </span>
              )}
            </div>
            {/* 🔴 Musteet PINNAN mukaan. Nämä kaksi riviä olivat kovakoodatut
                `text-snow` / `text-snow/65`, eli valkoista — ja vaalealla sivustolla
                (surface="light") maksavan kumppanin nimi ja iskulause renderöityivät
                VALKOISENA VALKOISELLA. Mitattu laplandstoren dististä 6.9.2026:
                rgb(255,255,255) taustalla rgb(255,255,255). Vika näkyi vasta nyt,
                koska tämä oli ensimmäinen kerta kun vaalean sivuston pääkumppani-
                paikkaan tuli oikea kumppani — aiemmin siinä oli house-ad, jolla on
                omat värinsä. Sama ansa kuin logojen polariteetissa (CLAUDE.md). */}
            <p
              className={`font-heading text-lg sm:text-xl tracking-wide leading-tight transition-colors truncate ${
                lightCard ? 'text-[#0F172A] group-hover:text-[#BE185D]' : 'text-snow group-hover:text-[#BAE6FD]'
              }`}
            >
              {partner.name}
            </p>
            {tagline && (
              <p
                className={`text-sm leading-snug ${lightCard ? 'text-[#0F172A]/70' : 'text-snow/65'}`}
                style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
              >
                {tagline}
              </p>
            )}
          </div>

          {/* Oikea reuna: kumppanin logo (lg+) + oikea CTA-nappi. Paljas nuoli ei kerro
              mihin klikkaus vie eikä anna maksaneelle kumppanille brändinäkyvyyttä.
              Logo istuu aina valkoisella chipillä (sama sääntö kuin korttivariantissa:
              merkin kontrastia ei jätetä sivuston pinnan varaan). */}
          <span className="ml-auto flex shrink-0 items-center gap-3 sm:gap-4">
            {partner.logoSrc && (
              <span
                className="hidden lg:flex items-center justify-center"
                style={{
                  background: 'rgba(255,255,255,0.96)',
                  borderRadius: '0.625rem',
                  padding: '0.35rem 0.6rem',
                  boxShadow: '0 2px 10px rgba(15,23,42,0.16)',
                }}
              >
                <img
                  src={partner.logoSrc}
                  alt={partner.logoAlt ?? partner.name}
                  decoding="async"
                  className="block w-auto object-contain"
                  style={{ height: '30px', maxWidth: '124px' }}
                />
              </span>
            )}
            {cta ? (
              <span
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-full font-heading tracking-wide text-white transition-colors"
                /* Talon pinkki #DB2777, ei kumppanin aksenttia: valkoinen teksti
                   kumppanin omalla värillä ei ole taattu luettavaksi (Keloan
                   metsänvihreä oli sivupalstan kortissa 1,83:1). */
                style={{ background: '#DB2777', padding: '0.6rem 1.15rem', fontSize: '0.95rem' }}
              >
                {cta}
                <span aria-hidden="true">→</span>
              </span>
            ) : (
              <span
                aria-hidden="true"
                className="shrink-0 text-xl transition-transform duration-200 group-hover:translate-x-1"
                style={{ color: lightCard ? '#BE185D' : '#BAE6FD' }}
              >
                →
              </span>
            )}
          </span>
        </div>
      </a>
    );
  }

  // ────────────────────────────────────────────────────────────────────────────
  // LISTING variant, rivimuoto (esim. ravintola/aktiviteettilistan korostus)
  // ────────────────────────────────────────────────────────────────────────────
  // variant === 'listing'
  return (
    <a
      data-partner-slot="listing"
      href={partnerHref}
      target="_blank"
      rel="sponsored nofollow noopener"
      className={[
        'group relative flex items-center gap-3 overflow-hidden rounded-xl border',
        'border-white/15 bg-white/[0.04] px-4 py-3',
        'hover:bg-white/[0.08] hover:border-white/30 transition-all duration-200 w-full',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      aria-label={`${badge}: ${partner.name}`}
    >
      {/* Väripilkku tai pikkukuva */}
      {partner.imageSrc ? (
        <div className="shrink-0 w-10 h-10 rounded-lg overflow-hidden">
          <img
            src={partner.imageSrc}
            alt={partner.name}
            className="w-full h-full object-cover"
          />
        </div>
      ) : (
        <div className={`shrink-0 w-10 h-10 rounded-lg ${gradientBg}`} />
      )}

      {/* Teksti */}
      <div className="flex flex-col gap-0.5 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center rounded-full bg-[#1E293B] border border-white/20 px-1.5 py-px text-[9px] font-semibold uppercase tracking-widest text-white">
            {badge}
          </span>
          <p className="font-body font-semibold text-sm text-snow group-hover:text-[#BAE6FD] transition-colors truncate">
            {partner.name}
          </p>
        </div>
        {tagline && (
          <p className="text-snow/55 text-xs leading-snug truncate">{tagline}</p>
        )}
      </div>

      <span
        aria-hidden="true"
        className="ml-auto shrink-0 text-[#BAE6FD]/70 group-hover:text-[#BAE6FD] group-hover:translate-x-0.5 transition-all duration-200 text-sm"
      >
        →
      </span>
    </a>
  );
}
