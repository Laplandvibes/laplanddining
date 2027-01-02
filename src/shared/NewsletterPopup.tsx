import { Fragment, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { asetaKirjeVuoro, kirjaaSivu, kortinVuorossa, kunRauhaOhi, merkitseNosto, merkitsePyynto, odotettava, onJuttu, ostosivu, pyyntoTehty, seuraaOmaaVieritysta, valintaTehty } from './nostot';

// Uutiskirjeen kieliohje sivun kielestä (ei <html lang>:sta, joka on esirenderöinnissä aina 'en').
// Kirjeitä lähtee vain suomeksi ja englanniksi, joten fi/en-sivulla ohje toistaisi itsestäänselvää
// eikä näy. Vesa 1.11.2026: "kuinka monta kertaa lukee sähköpostiosoite" (sama kuin skiresorts 92e9878).
const NL_LANG_NOTICE: Record<string, string> = {
  de: 'Die Newsletter werden auf Englisch versendet.', ja: 'ニュースレターは英語でお届けします。',
  es: 'Los boletines se envían en inglés.', pt: 'As newsletters são enviadas em inglês.', zh: '订阅邮件以英语发送。',
  ko: '뉴스레터는 영어로 발송됩니다.', fr: 'Les newsletters sont envoyées en anglais.', it: 'Le newsletter sono inviate in inglese.',
  nl: 'De nieuwsbrieven zijn in het Engels.', sv: 'Nyhetsbreven skickas på engelska.',
};
const NL_EMAIL_LABEL: Record<string, string> = {
  en: 'Email address', fi: 'Sähköpostiosoite', de: 'E-Mail-Adresse', ja: 'メールアドレス',
  es: 'Correo electrónico', pt: 'E-mail', zh: '电子邮箱', ko: '이메일 주소',
  fr: 'Adresse e-mail', it: 'Indirizzo e-mail', nl: 'E-mailadres', sv: 'E-postadress',
};
// Esimerkkiosoite kentän taustalle (4.11.2026): näyttää muodon, ei toista otsikkoa (1.11. poistettu toisto).
const NL_EMAIL_EXAMPLE: Record<string, string> = {
  en: 'name@example.com', fi: 'nimi@esimerkki.fi', de: 'name@beispiel.de', ja: 'name@example.com',
  es: 'nombre@ejemplo.es', pt: 'nome@exemplo.com.br', zh: 'name@example.com', ko: 'name@example.com',
  fr: 'nom@exemple.fr', it: 'nome@esempio.it', nl: 'naam@voorbeeld.nl', sv: 'namn@exempel.se',
};
const nlLang = (l?: string): string => {
  const x = (l || 'en').toLowerCase();
  return x === 'br' ? 'pt' : x === 'cn' ? 'zh' : x === 'kr' ? 'ko' : x === 'jp' ? 'ja' : x.split('-')[0];
};

/** `/privacy` → `/privacy/`: Cloudflare vastaa kauttaviivattomaan osoitteeseen 308:lla,
 *  ja Google kirjaa jokaisen sellaisen linkin uudelleenohjaukseksi (18.9.2026). */
const withSlash = (href: string) => href.replace(/^([^?#]*[^/?#])(?=[?#]|$)/, '$1/');

/**
 * Shared LaplandVibes ecosystem newsletter popup — founder edition (2026-08-09).
 *
 * Mounted once at the root of every site (laplandvibes.com, laplandstays.com,
 * laplandhuskysafaris.com, etc.). Avautuu säännön 148 mukaan (nostot.ts, 1.1.2027): evästevalinnasta 60 s rauhaa, sitten toinen sivu tai
 * 75 % jutusta, enintään yksi pyyntö käynnillä. Suppressed on policy / utility routes.
 *
 * 🔴 VERKOSTON MUISTI (Vesa 2026-09-09: *"uutiskirje tulee vähän liian nopeasti
 * kaikilla sivuilla … jos mennään toiselle sisarsivulle, tulee sama pyyntö"*).
 * Kaksi eri asiaa korjattu:
 *
 *  1. NOPEUS. Oli 60 s / 60 % ja muistutus 7 päivän päästä. Nyt 90 s / 75 % ja
 *     30 päivää. Kolmen sivun selailu ei enää tuota kolmea pyyntöä päivässä.
 *  2. SISARSIVUSTOT. localStorage on originkohtainen: laplandvisit.com ei voi
 *     lukea laplandstays.comin tilaa, eikä kolmannen osapuolen evästeitä enää
 *     ole. Ainoa kanava joka oikeasti toimii on se, jota lukija käyttää —
 *     OMA linkkimme. Kun kävijä on tilannut tai sulkenut popupin, jokainen
 *     klikkaus verkoston toiselle sivustolle saa `?lv_nl=1`, ja kohdesivusto
 *     lukee sen ennen kuin ehtii pyytää mitään (ja siivoaa parametrin pois
 *     osoiteriviltä). Rajoite, joka on rehellisempää sanoa kuin peittää: jos
 *     kävijä kirjoittaa sisarsivuston osoitteen käsin, muisti ei seuraa mukana.
 *     Affiliate-reittiä (`go.`) ei koskaan merkitä — parametri välittyisi
 *     kumppanille asti.
 *
 * The newsletter list is shared across the entire ecosystem, submissions land
 * in the same Supabase + Resend pipeline. The `source` tag differentiates the
 * referring site in GA4 / mailing-list analytics.
 *
 * Founder edition: Vesa's photo spirals in above the wordmark (one-time CSS
 * animation, fade-only under prefers-reduced-motion) and the default copy is a
 * personal founder note instead of an anonymous brand pitch. The success view
 * shows the Suomi-helmet trip photo + TikTok/Instagram/Facebook links. The
 * old default copy promised "aurora alerts" — no alert system exists, so that
 * promise is gone on every locale (same debt as the 2026-08-02 welcome-email
 * truth audit).
 *
 * Per-site dress (Vesa 2026-09-23: "tekstit ja värimaailma sivustokohtaisiksi"
 * → "kyllä, vie kaikille"). `theme` sets the card, top strip, photo ring,
 * focus ring, checkbox and CTA from the site's OWN palette, measured from its
 * live homepage. `copy` gives the founder note per language in the site's own
 * topic. The `#LAPLAND` wordmark stays network pink everywhere: it is the
 * network mark, not site chrome. A site that passes neither looks exactly as
 * before.
 *
 * Both images must exist in each consuming site's public/ dir
 * (`/vesa-founder.webp`, `/vesa-lapland.webp`). If the avatar 404s the popup
 * degrades gracefully to the pre-founder layout (no broken-image icon).
 */

/** Suljettu ikkuna palaa aikaisintaan 90 päivän päästä, ja kahdesti suljettu ei palaa (sääntö 148 f, 1.1.2027; oli 30 päivää). */
const REMIND_AFTER_MS = 90 * 24 * 60 * 60 * 1000;
/** Lukija saa olla uudella sivulla hetken ennen kuin ikkuna voi nousta. */
const SIVULLA_MS = 20_000;
const SUPPRESSED_PATHS = ['/privacy', '/terms', '/cookie-policy', '/unsubscribe'];

// ─── POPUP-KIELI ALKU (scripts/rollout_popup_kielietuliite.mjs lukee tämän lohkon) ─────────────
/**
 * Verkoston kielietuliitteet polun ensimmäisenä segmenttinä: sama taulu kuin shared/Footer.tsx:n
 * LOCALE_PATH_PREFIX (en asuu juuressa, pt-BR = /br, zh-CN = /cn, ko = /kr).
 */
const POPUP_LOCALE_SEGMENTS = new Set(['fi', 'de', 'ja', 'es', 'br', 'cn', 'kr', 'fr', 'it', 'nl', 'sv']);

/** Polun kielisegmentti tai '' (`/es/foo/` → `es`, `/foo/` → ''). */
function localeSegment(path: string): string {
  const seg = (path.split(/[?#]/)[0].split('/')[1] ?? '').toLowerCase();
  return POPUP_LOCALE_SEGMENTS.has(seg) ? seg : '';
}

/**
 * Tietosuojalinkki LUKIJAN kielessä: `/privacy` sivulla `/es/…` → `/es/privacy`.
 *
 * 🔴 Mitattu 27.9.2026 (gate:kielietuliite, renderöity DOM): laplandfood /br/ ja laplandtours /es/:
 * suostumusrivin linkki osoitti `/privacy/`:iin, eli lukija avasi englanninkielisen selosteen
 * juuri kun häneltä pyydettiin suostumusta. Oletus oli '/privacy', eikä yksikään kääre skiresortsia
 * lukuun ottamatta välittänyt lokalisoitua `privacyHref`iä. Kieli luetaan polusta eikä `lang`-propista,
 * kuten alatunnisteessa: linkin pitää olla sen sivun kielessä jolla lukija on, ja `lang` tulee kunkin
 * sivuston omasta tunnistuksesta (i18n.language, useLang, konteksti), jonka tyyppiliitoksista osa
 * ei edes tunne ruotsia.
 *
 * Idempotentti: jo etuliitteellinen polku (skiresortsin `tp('/privacy-policy')`) palautuu ennallaan,
 * ja englanninkielisellä sivulla funktio on identiteetti. Ulkoinen, protokollasuhteellinen ja
 * suhteellinen polku jätetään koskematta.
 */
function localizedPrivacyHref(href: string, pathname: string): string {
  const seg = localeSegment(pathname);
  if (!seg || !href.startsWith('/') || href.startsWith('//')) return href;
  if (localeSegment(href)) return href;
  return `/${seg}${href}`;
}

/**
 * `/es/privacy/` → `/privacy`, jotta tukahdutuslista osuu. Ennen 27.9.2026 listaa verrattiin
 * `location.pathname`iin sellaisenaan, eikä se osunut kauttaviivalliseen polkuun (verkoston muoto
 * 18.9. alkaen) eikä kielipolkuun: popup saattoi aueta sen tietosuojasivun päälle, jonka lukija
 * juuri avasi popupin omasta linkistä.
 */
function barePath(path: string): string {
  const osat = path.split(/[?#]/)[0].split('/');
  if (localeSegment(path)) osat.splice(1, 1);
  return osat.join('/').replace(/\/+$/, '') || '/';
}
// ─── POPUP-KIELI LOPPU ─────────────────────────────────────────────────────────────────────────

/** Official network profiles — single source of truth for the success view. */
const SOCIAL_LINKS = {
  tiktok: 'https://www.tiktok.com/@laplandvibes',
  instagram: 'https://www.instagram.com/laplandvibesofficial',
  facebook: 'https://www.facebook.com/laplandvibes',
};

/** Kirjoituskohta on lomakkeen kentässä tai toinen ikkuna on näkyvissä. */
function visitorBusy(): boolean {
  const el = document.activeElement;
  if (el?.matches('input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]), textarea, select, [contenteditable="true"]')) return true;
  return [...document.querySelectorAll<HTMLElement>('[role="dialog"][aria-modal="true"]')].some(
    (d) => d.getClientRects().length > 0 && getComputedStyle(d).visibility !== 'hidden',
  );
}

type Status = 'hidden' | 'visible' | 'loading' | 'success' | 'already' | 'error';

interface StoredState {
  subscribed?: number;
  dismissed?: number;
  /** Montako kertaa lukija on itse sulkenut ikkunan. */
  kerrat?: number;
}

/**
 * Optional dictionary of UI strings used inside the popup. Pass this to
 * localise the popup. If omitted, English defaults are used (preserves
 * backwards compatibility with sites that haven't migrated to i18n yet).
 */
export interface NewsletterPopupDict {
  successHeadline?: string;
  successBody?: string;
  alreadyHeadline?: string;
  alreadyBody?: string;
  emailPlaceholder?: string;
  submit?: string;
  loading?: string;
  later?: string;
  closeAria?: string;
  closeLabel?: string;
  trust?: string;
  errorGeneric?: string;
  /** Lead-in line above the social icons on the success view. */
  socialLead?: string;
  /** Alt text for the founder avatar photo. */
  founderAlt?: string;
  /**
   * [LV-CONSENT-V2 2026-08-14] Pakollisen suostumusvalinnan teksti ja
   * tietosuojalinkin teksti. `consent` on se teksti jonka tilaaja
   * tosiasiassa hyväksyy — se lähetetään myös palvelimelle ja tallennetaan
   * riville, koska GDPR edellyttää suostumuksen osoittamista jälkikäteen.
   */
  consent?: string;
  privacy?: string;
}

type SupportedLang = 'en' | 'fi' | 'de' | 'ja' | 'es' | 'pt-BR' | 'zh-CN' | 'ko' | 'fr' | 'it' | 'nl' | 'sv';

/** Ei vaikuta enää: ikkuna on sama joka sivustolla (Vesa 19.12.2026). Tyyppi säilyy, koska sivustojen omat tiedostot käyttävät sitä. */
export interface NewsletterPopupTheme {
  /** Card background. Network default: deep-night #0F172A. */
  surface?: string;
  /** Photo ring, top strip start, focus ring, checkbox. Default ice #BAE6FD (rauhallinen värilinja 16.11.2026: pinkki vain sanamerkissä ja tilausnapissa). */
  accent?: string;
  /** CTA fill and top strip end. Default #DB2777. */
  cta?: string;
  /** CTA label. Must reach 4.5:1 against `cta` (checked when the theme is chosen). */
  onCta?: string;
}

/** Ei vaikuta enää (19.12.2026), ks. NewsletterPopupTheme. Oman aiheen sivustot käyttävät NewsletterPopupLetteriä. */
export type NewsletterPopupCopy = Partial<Record<SupportedLang, { headline?: string; description: string; /** Button label; default the network's own. */ submit?: string }>>;

/**
 * Oman aiheen kirje: LaplandWork, LaplandWeddings ja LaplandGifts (Vesa 19.12.2026). Asettelu on sama kuin muilla, mutta lause, kolme
 * aihetta ja niiden kuvat ovat sivuston omasta kirjeestä. Kieli, joka puuttuu, saa verkoston yhteisen tekstin sillä kielellä.
 */
export type NewsletterPopupLetter = Partial<Record<SupportedLang, { text: string; topics: readonly [string, string, string]; images?: readonly [string, string, string] }>>;

interface NewsletterPopupProps {
  /**
   * Per-site identifier. Used for the localStorage key and the analytics
   * `source` tag. Examples: 'laplandvibes', 'laplandstays', 'laplandhuskysafaris'.
   */
  siteId: string;
  /** [LV-CONSENT-V2] Tietosuojaselosteen polku; vaihtelee sivustoittain. */
  privacyHref?: string;
  /**
   * Brand suffix in the `#LAPLAND<word>` logo at the top of the popup.
   * Defaults to 'VIBES'. Examples: 'STAYS', 'HUSKYSAFARIS', 'SKIRESORTS'.
   */
  brandWord?: string;
    /** Ei vaikuta enää (19.12.2026): otsikko, esittely, teema ja copy ovat kaikille samat, ks. LETTER ja `letter`. */
  headline?: string;
  /** Optional supporting paragraph override (rendered as-is, plain text). */
  description?: string;
  /** Optional translation dictionary, see NewsletterPopupDict. */
  dict?: NewsletterPopupDict;
  /** Per-site colour dress, see NewsletterPopupTheme. */
  theme?: NewsletterPopupTheme;
  /**
   * Per-site founder note per language, see NewsletterPopupCopy. Used when
   * `headline`/`description` are not passed; those two still win if given.
   */
  copy?: NewsletterPopupCopy;
  /** Sivuston oma kirje, jos se ei ole verkoston yhteinen matkailukirje. Ks. NewsletterPopupLetter. */
  letter?: NewsletterPopupLetter;
  /**
   * Current site locale. If provided AND `headline`/`description` are NOT
   * overridden, the popup picks built-in localized copy + dict.
   * Added 2026-05-23, fixes Vesa's flag that EN newsletter appeared on /fi /cn etc.
   */
  lang?: SupportedLang;
  /**
   * Optional analytics callback. Fires after a *new* successful subscription
   * (not when the email was already on the list). Use this to forward to
   * `trackNewsletterSignup` from your site's `lib/analytics`.
   */
  onSubscribed?: (source: string) => void;
  /**
   * Trigger thresholds. Pass `delaySeconds: 0` and `scrollPercent: 0` to
   * disable the auto-trigger and rely on a manual `defaultOpen` instead.
   */
  delaySeconds?: number;
  scrollPercent?: number;
  /** Sääntö 148 c: ikkuna odottaa toista sivua tai jutun lukemista. false = vain aika ja vieritys (laplandwork, jossa ikkuna toimii). */
  lukuehto?: boolean;
  /** If true the popup opens immediately on mount (debugging / preview). */
  defaultOpen?: boolean;
  /**
   * Optional same-origin proxy endpoint (e.g. `/api/newsletter`). When set,
   * the popup POSTs `{email, source}` here instead of calling Supabase
   * directly, useful for sister sites whose origins aren't yet on the
   * Supabase function's CORS allowlist. The proxy must accept the same
   * `{email, source}` payload and return `{message, alreadySubscribed?}`.
   *
   * If `endpoint` is set, `supabaseUrl` + `supabaseAnonKey` may be omitted.
   */
  endpoint?: string;
  /** Supabase project URL with the `send-welcome-email` function. Required if `endpoint` not set. */
  supabaseUrl?: string;
  /** Supabase publishable anon key. Required if `endpoint` not set. */
  supabaseAnonKey?: string;
  /** Founder avatar photo (circle, spirals in). Must exist in the site's public/. */
  founderImage?: string;
  /** Trip photo shown on the success view. Must exist in the site's public/. */
  thanksImage?: string;
}

/**
 * Tuliko kävijä tähän istuntoon maksetusta somemainoksesta? `paid_social` = omat merkinnät, `paid` = Metan automaattiset
 * URL-parametrit (utm_source=fb|ig&utm_medium=paid), jotka korvasivat omat 3/4 mainoksessa (mitattu Umamista 10.11.2026).
 */
export function paidSocialVisit(): boolean {
  try {
    const KEY = 'lv_paid_social';
    const medium = new URLSearchParams(window.location.search).get('utm_medium');
    if (medium === 'paid_social' || medium === 'paid') {
      sessionStorage.setItem(KEY, '1');
      return true;
    }
    return sessionStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

function readStored(key: string): StoredState | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeStored(key: string, s: StoredState) {
  try {
    localStorage.setItem(key, JSON.stringify(s));
  } catch {
    // ignore, Safari private mode etc.
  }
}

/* ── Verkoston muisti ────────────────────────────────────────────────────────
   Parametri jolla sivusto kertoo sisarsivustolle, että tämä kävijä on jo
   vastannut. Arvo on aina '1'; mitään henkilötietoa ei kulje mukana. */
const NL_PARAM = 'lv_nl';

/** Onko osoite verkoston oma sivusto (mutta ei affiliate-reititin)? */
function isNetworkHost(host: string): boolean {
  if (/^go\./i.test(host)) return false; // affiliate-Worker: parametri menisi kumppanille
  return /lapland/i.test(host) || /^stayinlapland\./i.test(host);
}

/**
 * 1) Lukee `?lv_nl=1`:n saapuvasta osoitteesta ja vaimentaa popupin tällä
 *    sivustolla. 2) Kun tila on olemassa, merkitsee ulos vievät verkoston
 *    linkit samalla parametrilla. Yksi delegoitu kuuntelija, ei muutoksia
 *    yhteenkään linkkikomponenttiin.
 */
function useNetworkMemory(storageKey: string, sessionShownKey: string) {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.get(NL_PARAM) === '1') {
        const stored = readStored(storageKey);
        if (!stored?.subscribed && !stored?.dismissed) {
          writeStored(storageKey, { ...(stored ?? {}), dismissed: Date.now() });
        }
        try { sessionStorage.setItem(sessionShownKey, '1'); } catch { /* private mode */ }
        url.searchParams.delete(NL_PARAM);
        window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
      }
    } catch { /* vanha selain: ei muistia, ei kaatumista */ }
  }, [storageKey, sessionShownKey]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const stored = readStored(storageKey);
    if (!stored?.subscribed && !stored?.dismissed) return;
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const a = target?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a) return;
      let u: URL;
      try { u = new URL(a.href, window.location.href); } catch { return; }
      if (u.hostname === window.location.hostname) return;
      if (!isNetworkHost(u.hostname)) return;
      if (u.searchParams.has(NL_PARAM)) return;
      u.searchParams.set(NL_PARAM, '1');
      a.href = u.toString();
    };
    // Kaappausvaiheessa, jotta ehdimme ennen reitittimen omia käsittelijöitä.
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [storageKey]);
}

/**
 * Ikkunan tekstit (Vesa hyväksyi 19.12.2026): minä-muoto, ei kirjeiden ajankohtia eikä lähetystahtia. `unsubscribe` on sama lause kuin
 * aiemmassa luottamusrivissä. Suostumus (`consent`) on LOCALE_DICTS-taulussa ja pysyy sanasta sanaan.
 */
const LETTER: Record<SupportedLang, { headline: string; intro: string; text: string; submit: string; photo: string; topics: readonly [string, string, string]; unsubscribe: string }> = {
  en: {
    headline: 'May I write to you about Lapland?',
    intro: 'I’m Vesa, the founder of LaplandVibes.',
    text: 'In my letters I tell you what is at its best in Lapland and what is worth booking early.',
    submit: 'Write to me', photo: 'Vesa Pesola by a lake',
    topics: ['Northern lights', 'Slopes', 'Autumn colours'],
    unsubscribe: 'Unsubscribe any time.',
  },
  fi: {
    headline: 'Saanko kirjoittaa sinulle Lapista?',
    intro: 'Olen Vesa, LaplandVibesin perustaja.',
    text: 'Kerron kirjeissäni, mikä Lapissa on parhaimmillaan ja mitä kannattaa varata ajoissa.',
    submit: 'Kirjoita minulle', photo: 'Vesa Pesola järven rannalla',
    topics: ['Revontulet', 'Rinteet', 'Ruska'],
    unsubscribe: 'Tilauksen voi perua koska tahansa.',
  },
  de: {
    headline: 'Darf ich Ihnen über Lappland schreiben?',
    intro: 'Ich bin Vesa und habe LaplandVibes gegründet.',
    text: 'In meinen Briefen erzähle ich Ihnen, was in Lappland gerade am schönsten ist und was Sie besser früh buchen.',
    submit: 'Schreiben Sie mir', photo: 'Vesa Pesola an einem See',
    topics: ['Polarlichter', 'Pisten', 'Herbstfarben'],
    unsubscribe: 'Jederzeit abbestellbar.',
  },
  ja: {
    headline: 'ラップランドの便りをお届けしてもいいですか？',
    intro: 'LaplandVibesを立ち上げたヴェサです。',
    text: 'ラップランドの今いちばんの見どころと、早めに予約しておきたいものをお便りでお伝えします。',
    submit: 'お便りを受け取る', photo: '湖畔のヴェサ・ペソラ',
    topics: ['オーロラ', 'ゲレンデ', '紅葉'],
    unsubscribe: 'いつでも解除可能。',
  },
  es: {
    headline: '¿Puedo escribirle sobre Laponia?',
    intro: 'Soy Vesa y fundé LaplandVibes.',
    text: 'En mis cartas le cuento qué está en su mejor momento en Laponia y qué conviene reservar con tiempo.',
    submit: 'Escríbame', photo: 'Vesa Pesola a la orilla de un lago',
    topics: ['Auroras boreales', 'Pistas', 'Otoño'],
    unsubscribe: 'Cancele cuando quiera.',
  },
  'pt-BR': {
    headline: 'Posso escrever para você sobre a Lapônia?',
    intro: 'Eu sou Vesa e fundei o LaplandVibes.',
    text: 'Nas minhas cartas, conto o que está no auge na Lapônia e o que vale a pena reservar com antecedência.',
    submit: 'Escreva para mim', photo: 'Vesa Pesola à beira de um lago',
    topics: ['Aurora boreal', 'Pistas', 'Outono'],
    unsubscribe: 'Cancele a qualquer momento.',
  },
  'zh-CN': {
    headline: '可以给您写信聊聊拉普兰吗？',
    intro: '我是Vesa，LaplandVibes的创始人。',
    text: '我会在信里告诉您，拉普兰此时最美的是什么，哪些值得提前预订。',
    submit: '给我写信', photo: '湖边的Vesa Pesola',
    topics: ['极光', '雪道', '秋色'],
    unsubscribe: '随时可取消。',
  },
  ko: {
    headline: '라플란드 소식을 보내드려도 될까요?',
    intro: '저는 LaplandVibes를 만든 베사입니다.',
    text: '지금 라플란드에서 가장 빛나는 것과 미리 예약해 두면 좋은 것을 편지로 알려드립니다.',
    submit: '편지 받기', photo: '호숫가의 베사 페솔라',
    topics: ['오로라', '슬로프', '단풍'],
    unsubscribe: '언제든 해지 가능.',
  },
  fr: {
    headline: 'Puis-je vous écrire au sujet de la Laponie ?',
    intro: 'Je suis Vesa, j’ai fondé LaplandVibes.',
    text: 'Dans mes lettres, je vous dis ce que la Laponie offre de plus beau en ce moment et ce qu’il vaut mieux réserver à l’avance.',
    submit: 'Écrivez-moi', photo: 'Vesa Pesola au bord d’un lac',
    topics: ['Aurores boréales', 'Pistes', 'Automne'],
    unsubscribe: 'Désabonnement à tout moment.',
  },
  it: {
    headline: 'Posso scriverLe della Lapponia?',
    intro: 'Sono Vesa e ho fondato LaplandVibes.',
    text: 'Nelle mie lettere Le racconto che cosa offre di meglio la Lapponia e che cosa conviene prenotare per tempo.',
    submit: 'Mi scriva', photo: 'Vesa Pesola in riva a un lago',
    topics: ['Aurora boreale', 'Piste', 'Autunno'],
    unsubscribe: 'Disiscrizione in qualsiasi momento.',
  },
  nl: {
    headline: 'Mag ik u schrijven over Lapland?',
    intro: 'Ik ben Vesa, de oprichter van LaplandVibes.',
    text: 'In mijn brieven vertel ik u wat in Lapland op zijn mooist is en wat u beter op tijd boekt.',
    submit: 'Schrijf mij', photo: 'Vesa Pesola aan een meer',
    topics: ['Noorderlicht', 'Pistes', 'Herfstkleuren'],
    unsubscribe: 'Op elk moment opzegbaar.',
  },
  sv: {
    headline: 'Får jag skriva till dig om Lappland?',
    intro: 'Jag heter Vesa och har grundat LaplandVibes.',
    text: 'I mina brev berättar jag vad som är som bäst i Lappland och vad som är värt att boka i god tid.',
    submit: 'Skriv till mig', photo: 'Vesa Pesola vid en sjö',
    topics: ['Norrsken', 'Backar', 'Höstfärger'],
    unsubscribe: 'Avsluta när du vill.',
  },
};

const LOCALE_DICTS: Record<SupportedLang, Required<NewsletterPopupDict>> = {
  en: {
    successHeadline: 'Almost there.',
    successBody: "I sent an email to {email}. Open it and press Confirm subscription. If you can't see it, check your spam folder.",
    alreadyHeadline: 'Already on the list!',
    alreadyBody: "You were already subscribed. You'll hear from me when there's something worth telling.",
    emailPlaceholder: 'Your email address',
    submit: 'Count me in!',
    loading: 'Subscribing…',
    later: 'Maybe later',
    closeAria: 'Close',
    closeLabel: 'Close',
    trust: "Only when there's something worth telling you about. Unsubscribe any time. We never share your email.",
    errorGeneric: 'Failed to subscribe. Please try again.',
    socialLead: 'Meanwhile, my posts from around Lapland:',
    founderAlt: 'Vesa, founder of LaplandVibes',
    consent: `Yes, send the LaplandVibes newsletter (travel tips, seasonal updates and offers) to this email address. I confirm I am 18 or over.`,
    privacy: `Privacy Policy`,
  },
  fi: {
    successHeadline: 'Melkein valmista.',
    successBody: 'Lähetin viestin osoitteeseen {email}. Avaa se ja paina Vahvista tilaus. Jos viestiä ei näy, katso roskapostikansio.',
    alreadyHeadline: 'Olit jo listalla.',
    alreadyBody: 'Tilauksesi oli jo voimassa. Kuulet minusta, kun on kerrottavaa.',
    emailPlaceholder: 'Sähköpostiosoitteesi',
    submit: 'Lähden mukaan!',
    loading: 'Tilataan…',
    later: 'Ehkä myöhemmin',
    closeAria: 'Sulje',
    closeLabel: 'Sulje',
    trust: 'Lähetämme vain silloin, kun on jotain kerrottavaa. Tilauksen voi perua koska tahansa. Sähköpostia ei jaeta kolmansille.',
    errorGeneric: 'Tilaus ei mennyt läpi. Kokeile vielä kerran.',
    socialLead: 'Sillä välin voit seurata postauksiani Lapin reissuilta:',
    founderAlt: 'Vesa, LaplandVibesin perustaja',
    consent: `LaplandVibes saa lähettää minulle uutiskirjettä (matkailuvinkkejä, sesonkitietoa ja tarjouksia) antamaani sähköpostiosoitteeseen. Olen täyttänyt 18 vuotta.`,
    privacy: `Tietosuojaseloste`,
  },
  de: {
    successHeadline: 'Fast geschafft.',
    successBody: 'Ich habe eine E-Mail an {email} geschickt. Öffnen Sie sie und klicken Sie auf „Confirm subscription“. Wenn Sie die E-Mail nicht sehen, schauen Sie bitte im Spam-Ordner nach.',
    alreadyHeadline: 'Schon auf der Liste!',
    alreadyBody: 'Sie waren bereits angemeldet. Sie hören von mir, wenn es etwas zu erzählen gibt.',
    emailPlaceholder: 'Ihre E-Mail-Adresse',
    submit: 'Ich bin dabei!',
    loading: 'Anmeldung läuft…',
    later: 'Vielleicht später',
    closeAria: 'Schließen',
    closeLabel: 'Schließen',
    trust: 'Nur wenn es etwas zu erzählen gibt. Jederzeit abbestellbar. Ihre E-Mail-Adresse geben wir nie weiter.',
    errorGeneric: 'Das Abonnement ist nicht durchgegangen. Bitte versuchen Sie es erneut.',
    socialLead: 'Bis dahin meine Posts aus Lappland:',
    founderAlt: 'Vesa, Gründer von LaplandVibes',
    consent: `Ja, LaplandVibes darf mir den Newsletter mit Reisetipps, Saisoninfos und Angeboten an diese E-Mail-Adresse senden. Ich bin mindestens 18 Jahre alt.`,
    privacy: `Datenschutzerklärung`,
  },
  ja: {
    successHeadline: 'あと少しです。',
    successBody: '{email} にメールをお送りしました。メールを開いて「Confirm subscription」を押してください。見当たらない場合は、迷惑メールフォルダをご確認ください。',
    alreadyHeadline: 'すでに登録済みです！',
    alreadyBody: 'すでにご登録いただいています。お伝えしたいことがあるときにご連絡します。',
    emailPlaceholder: 'メールアドレス',
    submit: '参加します！',
    loading: '登録中…',
    later: 'あとで',
    closeAria: '閉じる',
    closeLabel: '閉じる',
    trust: 'お伝えしたいことがあるときだけお届けします。いつでも解除可能。メールアドレスを第三者と共有しません。',
    errorGeneric: '登録に失敗しました。もう一度お試しください。',
    socialLead: 'それまでの間は、ラップランド各地からの私の投稿をご覧ください。',
    founderAlt: 'LaplandVibes創業者のヴェサ',
    consent: `入力したメールアドレス宛に、LaplandVibesがニュースレター（旅のヒント、シーズン情報、キャンペーン情報）を送ることに同意します。私は18歳以上です。`,
    privacy: `プライバシーポリシー`,
  },
  es: {
    successHeadline: 'Ya casi.',
    successBody: 'He enviado un correo a {email}. Ábralo y pulse «Confirm subscription». Si no lo ve, revise la carpeta de spam.',
    alreadyHeadline: '¡Usted ya estaba en la lista!',
    alreadyBody: 'Su suscripción ya estaba activa. Sabrá de mí cuando haya algo que contar.',
    emailPlaceholder: 'Su correo electrónico',
    submit: '¡Me apunto!',
    loading: 'Suscribiendo…',
    later: 'Quizá más tarde',
    closeAria: 'Cerrar',
    closeLabel: 'Cerrar',
    trust: 'Solo cuando hay algo que valga la pena. Cancele cuando quiera. Nunca compartimos su correo.',
    errorGeneric: 'Algo salió mal. Inténtelo de nuevo.',
    socialLead: 'Mientras tanto, mis publicaciones desde Laponia:',
    founderAlt: 'Vesa, fundador de LaplandVibes',
    consent: `Acepto recibir en mi correo el boletín de LaplandVibes (consejos de viaje, información de temporada y ofertas) y confirmo que tengo al menos 18 años.`,
    privacy: `Política de privacidad`,
  },
  'pt-BR': {
    successHeadline: 'Quase lá.',
    successBody: 'Enviei um e-mail para {email}. Abra a mensagem e toque em “Confirm subscription”. Se não encontrar, confira a pasta de spam.',
    alreadyHeadline: 'Já está na lista!',
    alreadyBody: 'Sua inscrição já estava ativa. Você vai saber de mim quando houver algo para contar.',
    emailPlaceholder: 'Seu e-mail',
    submit: 'Quero participar!',
    loading: 'Inscrevendo…',
    later: 'Talvez depois',
    closeAria: 'Fechar',
    closeLabel: 'Fechar',
    trust: 'Só quando há algo que vale a pena contar. Cancele a qualquer momento. Nunca compartilhamos seu e-mail.',
    errorGeneric: 'Algo deu errado. Tente novamente.',
    socialLead: 'Enquanto isso, meus posts da Lapônia:',
    founderAlt: 'Vesa, fundador do LaplandVibes',
    consent: `Aceito receber a newsletter do LaplandVibes no e-mail informado, com dicas de viagem, informações de temporada e ofertas. Tenho 18 anos ou mais.`,
    privacy: `Política de Privacidade`,
  },
  'zh-CN': {
    successHeadline: '就快好了。',
    successBody: '我已向 {email} 发送了一封邮件。请打开邮件并点击“Confirm subscription”。如果没有看到，请检查垃圾邮件文件夹。',
    alreadyHeadline: '您已在订阅列表中！',
    alreadyBody: '您的订阅已经生效。有值得分享的内容时，我会告诉您。',
    emailPlaceholder: '您的邮箱地址',
    submit: '算我一个！',
    loading: '订阅中…',
    later: '稍后再说',
    closeAria: '关闭',
    closeLabel: '关闭',
    trust: '只在有值得分享的内容时发送。随时可取消。我们绝不分享您的邮箱。',
    errorGeneric: '出错了，请重试。',
    socialLead: '在此期间，看看我在拉普兰的动态：',
    founderAlt: 'LaplandVibes创始人Vesa',
    consent: `我同意 LaplandVibes 向我填写的邮箱发送订阅邮件，内容包括拉普兰旅行建议、季节资讯和优惠信息，并确认本人已年满18周岁。`,
    privacy: `隐私政策`,
  },
  ko: {
    successHeadline: '거의 다 됐습니다.',
    successBody: "{email} 주소로 이메일을 보냈습니다. 이메일을 열고 'Confirm subscription'을 눌러 주세요. 보이지 않으면 스팸함을 확인해 주세요.",
    alreadyHeadline: '이미 구독 중입니다!',
    alreadyBody: '이미 구독하고 계십니다. 전할 소식이 있을 때 연락드리겠습니다.',
    emailPlaceholder: '이메일 주소',
    submit: '함께할게요!',
    loading: '구독 중…',
    later: '나중에',
    closeAria: '닫기',
    closeLabel: '닫기',
    trust: '전할 만한 소식이 있을 때만 보내드립니다. 언제든 해지 가능. 이메일을 공유하지 않습니다.',
    errorGeneric: '구독에 실패했습니다. 다시 시도해 주세요.',
    socialLead: '그동안 라플란드 여행 게시물을 만나보세요.',
    founderAlt: 'LaplandVibes 창립자 베사',
    consent: `입력한 이메일 주소로 LaplandVibes가 보내는 여행 팁·시즌 정보·프로모션 소식 뉴스레터 수신에 동의하며, 만 18세 이상임을 확인합니다.`,
    privacy: `개인정보처리방침`,
  },
  fr: {
    successHeadline: 'Presque fini.',
    successBody: 'J’ai envoyé un e-mail à {email}. Ouvrez-le et cliquez sur « Confirm subscription ». Si vous ne le voyez pas, regardez dans vos spams.',
    alreadyHeadline: 'Déjà inscrit·e !',
    alreadyBody: 'Votre inscription était déjà active. Vous aurez de mes nouvelles quand il y aura quelque chose à raconter.',
    emailPlaceholder: 'Votre adresse e-mail',
    submit: 'Je m\'inscris !',
    loading: 'Inscription…',
    later: 'Peut-être plus tard',
    closeAria: 'Fermer',
    closeLabel: 'Fermer',
    trust: 'Uniquement quand cela vaut le coup. Désabonnement à tout moment. Nous ne partageons jamais votre e-mail.',
    errorGeneric: "Une erreur s'est produite. Veuillez réessayer.",
    socialLead: 'En attendant, mes publications de Laponie :',
    founderAlt: 'Vesa, fondateur de LaplandVibes',
    consent: `J'accepte de recevoir la newsletter LaplandVibes (conseils voyage, infos saisonnières, offres) à cette adresse e-mail et je confirme avoir 18 ans ou plus.`,
    privacy: `Politique de confidentialité`,
  },
  it: {
    successHeadline: 'Ci siamo quasi.',
    successBody: 'Ho inviato un’e-mail a {email}. La apra e prema “Confirm subscription”. Se non la vede, controlli la cartella dello spam.',
    alreadyHeadline: 'È già nella lista!',
    alreadyBody: 'La Sua iscrizione era già attiva. Le scrivo quando c\'è qualcosa da raccontare.',
    emailPlaceholder: 'Il Suo indirizzo e-mail',
    submit: 'Ci sto!',
    loading: 'Iscrizione…',
    later: 'Forse più tardi',
    closeAria: 'Chiudi',
    closeLabel: 'Chiudi',
    trust: 'Solo quando c\'è qualcosa che vale la pena raccontarLe. Disiscrizione in qualsiasi momento. Non condividiamo mai il Suo indirizzo e-mail.',
    errorGeneric: 'Qualcosa è andato storto. Riprovi.',
    socialLead: 'Nel frattempo, i miei post dalla Lapponia:',
    founderAlt: 'Vesa, fondatore di LaplandVibes',
    consent: `Sì, desidero ricevere la newsletter di LaplandVibes (consigli di viaggio, novità stagionali e offerte) all'indirizzo indicato. Ho almeno 18 anni.`,
    privacy: `Informativa sulla privacy`,
  },
  nl: {
    successHeadline: 'Bijna klaar.',
    successBody: 'Ik heb een e-mail gestuurd naar {email}. Open die en klik op ‘Confirm subscription’. Ziet u de e-mail niet, kijk dan in uw spammap.',
    alreadyHeadline: 'Al op de lijst!',
    alreadyBody: 'U was al aangemeld. U hoort van mij als er iets te vertellen valt.',
    emailPlaceholder: 'Uw e-mailadres',
    submit: 'Ik doe mee!',
    loading: 'Bezig…',
    later: 'Misschien later',
    closeAria: 'Sluiten',
    closeLabel: 'Sluiten',
    trust: 'Alleen als er iets te vertellen valt. Op elk moment opzegbaar. We delen uw e-mailadres nooit.',
    errorGeneric: 'Er is iets misgegaan. Probeert u het opnieuw.',
    socialLead: 'Ondertussen vindt u hier mijn posts uit Lapland:',
    founderAlt: 'Vesa, oprichter van LaplandVibes',
    consent: `Ja, LaplandVibes mag de nieuwsbrief met reistips, seizoensinfo en aanbiedingen naar dit e-mailadres sturen. Ik ben 18 jaar of ouder.`,
    privacy: `Privacyverklaring`,
  },
  sv: {
    successHeadline: 'Nästan klart.',
    successBody: 'Jag har skickat ett mejl till {email}. Öppna det och tryck på ”Confirm subscription”. Om du inte ser det, titta i skräpposten.',
    alreadyHeadline: 'Du står redan på listan!',
    alreadyBody: 'Din prenumeration var redan aktiv. Du hör av mig när det finns något att berätta.',
    emailPlaceholder: 'Din e-postadress',
    submit: 'Jag är med!',
    loading: 'Prenumererar…',
    later: 'Kanske senare',
    closeAria: 'Stäng',
    closeLabel: 'Stäng',
    trust: 'Bara när något är värt att berätta. Avsluta när du vill. Vi delar aldrig din e-post.',
    errorGeneric: 'Prenumerationen gick inte igenom. Försök igen.',
    socialLead: 'Under tiden kan du följa mina inlägg från Lappland:',
    founderAlt: 'Vesa, grundare av LaplandVibes',
    consent: `Ja, jag vill ha nyhetsbrevet från LaplandVibes med restips, säsongsinfo och erbjudanden till min e-postadress. Jag är minst 18 år.`,
    privacy: `Integritetspolicy`,
  },
};

// Kept for back-compat with consumers that imported DEFAULT_DICT directly.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const DEFAULT_DICT: Required<NewsletterPopupDict> = LOCALE_DICTS.en;
void DEFAULT_DICT;

/**
 * Social glyphs as inline SVGs. Lucide has no TikTok icon and its newer
 * releases dropped the Instagram/Facebook brand icons entirely, so all three
 * live here — sites pin different lucide versions and imports would break.
 */
function TikTokIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  );
}

function InstagramIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function FacebookIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

/**
 * Ulkoasu: Vesan hyväksymä malli 2 (19.12.2026), sama joka sivustolla. Kaikki säännöt alkavat tuplaluokalla `.lvk.lvk`, jotta ne voittavat
 * sivuston omat otsikko- ja kenttätyylit ilman !importantia. Fontti haetaan omalta palvelimelta vasta, kun ikkuna avataan, ja vain jos sivulla
 * ei jo ole Schibsted Groteskia. Kuvat, sanamerkki ja fontti: public/kirje/.
 * Puhelin: alhaalta nouseva arkki, jossa lähetysnappi näkyy ilman vieritystä. Vaakapuhelin: kaksi palstaa, ei aihekuvia (LV-NL-VAAKA 8.10.2026).
 */
const KIRJE_KUVAT = ['/kirje/aihe-1.webp', '/kirje/aihe-2.webp', '/kirje/aihe-3.webp'] as const;
const KIRJE_FONT = "@font-face{font-family:'Schibsted Grotesk';font-weight:400 900;font-display:swap;src:url(/kirje/schibsted-grotesk-latin.woff2) format('woff2')}";
const KIRJE_STYLES = `
@keyframes lvk-nousu { from { transform: translateY(100%); } to { transform: none; } }
@keyframes lvk-esiin { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@keyframes lvk-haalea { from { opacity: 0; } to { opacity: 1; } }
.lvk.lvk { position: fixed; inset: 0; z-index: 9990; display: flex; align-items: center; justify-content: center; padding: 24px; box-sizing: border-box; font-family: 'Schibsted Grotesk', system-ui, sans-serif; color: #0F172A; text-align: left; }
.lvk.lvk *, .lvk.lvk *::before { box-sizing: border-box; font-family: inherit; text-transform: none; letter-spacing: normal; }
.lvk.lvk .lvk-tausta { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; padding: 0; border: 0; border-radius: 0; background: rgb(0 27 64 / .46); -webkit-backdrop-filter: blur(5px); backdrop-filter: blur(5px); cursor: default; animation: lvk-haalea .25s ease-out both; }
.lvk.lvk .lvk-kortti { position: relative; width: min(640px, 100%); max-height: calc(100vh - 32px); max-height: calc(100dvh - 32px); overflow: auto; overscroll-behavior: contain; padding: 41px 40px 30px; border: 0; border-radius: 24px; background: #fffdf8; box-shadow: 0 40px 90px -20px rgb(0 20 55 / .55); outline: none; animation: lvk-esiin .35s cubic-bezier(.22, 1, .36, 1) both; }
.lvk.lvk .lvk-kortti::before { content: ''; position: absolute; inset: 0 0 auto; height: 9px; background: repeating-linear-gradient(115deg, #002F6C 0 22px, #fff 22px 36px, #DB2777 36px 58px, #fff 58px 72px); }
.lvk.lvk .lvk-alku { display: grid; grid-template-columns: 148px minmax(0, 1fr); gap: 26px; align-items: center; }
.lvk.lvk .lvk-vesa { display: block; width: 148px; height: 172px; max-width: none; margin: 0; border: 0; border-radius: 18px; object-fit: cover; box-shadow: 0 12px 26px -12px rgb(0 20 55 / .55); }
.lvk.lvk .lvk-logo { display: block; width: auto; height: 19.6px; max-width: 100%; margin: 0; border-radius: 0; object-fit: contain; object-position: left center; font-size: 15px; font-weight: 800; }
.lvk.lvk .lvk-otsikko { margin: 14px 0 0; padding: 0; color: #0F172A; font-size: 33px; font-weight: 800; line-height: 1.08; letter-spacing: -.025em; text-align: left; text-shadow: none; text-wrap: balance; overflow-wrap: break-word; }
.lvk.lvk .lvk-teksti { margin: 22px 0 18px; padding: 0; max-width: none; color: #24324a; font-size: 17px; font-weight: 400; line-height: 1.48; text-align: left; text-wrap: pretty; }
.lvk.lvk .lvk-aiheet { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin: 0 0 22px; padding: 0; list-style: none; }
.lvk.lvk .lvk-aiheet li { display: flex; flex-direction: column; margin: 0; padding: 0; overflow: hidden; border-radius: 14px; background: #eaf0f8; color: #002F6C; font-size: 15px; font-weight: 700; line-height: 1.25; text-align: center; }
.lvk.lvk .lvk-aiheet li::before, .lvk.lvk .lvk-aiheet li::marker { content: none; }
.lvk.lvk .lvk-aiheet img { display: block; width: 100%; height: 92px; max-width: none; margin: 0; border-radius: 0; object-fit: cover; object-position: 50% 55%; }
.lvk.lvk .lvk-aiheet span { display: flex; flex: 1; align-items: center; justify-content: center; padding: 8px 6px 9px; color: inherit; font-size: inherit; hyphens: auto; overflow-wrap: anywhere; }
.lvk.lvk .lvk-lomake { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0 10px; margin: 0; padding: 0; background: none; border: 0; }
.lvk.lvk .lvk-nimi { grid-column: 1 / -1; display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 10px; margin: 0 0 6px; color: #0F172A; font-size: 15px; font-weight: 700; line-height: 1.4; }
.lvk.lvk .lvk-nimi label { margin: 0; color: inherit; font-size: inherit; font-weight: inherit; }
.lvk.lvk .lvk-nimi span { color: #33425a; font-size: 13.5px; font-weight: 400; }
.lvk.lvk .lvk-posti { grid-column: 1; width: 100%; min-width: 0; height: 52px; margin: 0; padding: 0 16px; border: 1.5px solid #7388a4; border-radius: 14px; background: #fff; color: #0F172A; -webkit-text-fill-color: #0F172A; font-size: 16px; font-weight: 500; line-height: 1.3; box-shadow: none; appearance: none; }
.lvk.lvk .lvk-posti::placeholder { color: #5d6b80; -webkit-text-fill-color: #5d6b80; opacity: 1; }
.lvk.lvk .lvk-posti:focus { outline: 3px solid #9cc2f5; outline-offset: 0; border-color: #002F6C; box-shadow: none; }
.lvk.lvk .lvk-nappi { display: inline-flex; align-items: center; justify-content: center; height: 52px; margin: 0; padding: 0 26px; border: 0; border-radius: 999px; background: #DB2777; color: #fff; font-size: 16px; font-weight: 750; line-height: 1.2; white-space: nowrap; box-shadow: 0 10px 20px -10px #DB2777; cursor: pointer; transition: background-color .15s; }
.lvk.lvk .lvk-nappi:hover { background: #BE185D; color: #fff; }
.lvk.lvk .lvk-nappi:disabled { opacity: .7; cursor: progress; }
.lvk.lvk .lvk-lomake .lvk-nappi { grid-column: 2; grid-row: 2; }
.lvk.lvk .lvk-lupa { grid-column: 1 / -1; display: flex; align-items: flex-start; gap: 11px; margin: 14px 0 0; padding: 0; color: #33425a; font-size: 13.5px; font-weight: 400; line-height: 1.42; text-align: left; cursor: pointer; }
.lvk.lvk .lvk-lupa input { flex: none; width: 22px; height: 22px; min-width: 22px; margin: 0; padding: 0; accent-color: #002F6C; cursor: pointer; }
.lvk.lvk .lvk-lupa span { min-width: 0; text-wrap: pretty; color: inherit; font-size: inherit; line-height: inherit; }
.lvk.lvk .lvk-lupa a { color: #002F6C; font-size: inherit; font-weight: 600; text-decoration: underline; text-underline-offset: 2px; }
.lvk.lvk .lvk-virhe { margin: 12px 0 0; padding: 0; color: #B91C1C; font-size: 14px; font-weight: 600; line-height: 1.4; }
.lvk.lvk .lvk-kiinni { position: absolute; right: 14px; top: 22px; z-index: 2; display: grid; place-items: center; width: 44px; height: 44px; min-width: 44px; margin: 0; padding: 0; border: 0; border-radius: 50%; background: #eaf0f8; color: #002F6C; cursor: pointer; transition: background-color .15s; }
.lvk.lvk .lvk-kiinni:hover { background: #d5e1f1; color: #002F6C; }
.lvk.lvk :is(.lvk-nappi, .lvk-kiinni, .lvk-some a, .lvk-lupa a, .lvk-lupa input):focus-visible { outline: 3px solid #002F6C; outline-offset: 3px; }
.lvk.lvk .lvk-ansa { position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0; }
.lvk.lvk .lvk-some { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin: 0 0 22px; padding: 0; color: #24324a; font-size: 15px; font-weight: 600; line-height: 1.4; }
.lvk.lvk .lvk-some p { flex: 1 1 100%; margin: 0; color: inherit; font-size: inherit; font-weight: inherit; }
.lvk.lvk .lvk-some a { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; color: #fff; text-decoration: none; }
.lvk.lvk .lvk-some a:hover { color: #fff; filter: brightness(1.08); }
.lvk.lvk .lvk-some .lvk-tt { background: #000; }
.lvk.lvk .lvk-some .lvk-tt svg { filter: drop-shadow(-1px -1px 0 #25F4EE) drop-shadow(1px 1px 0 #FE2C55); }
.lvk.lvk .lvk-some .lvk-ig { background: radial-gradient(circle at 30% 107%, #fdf497 0, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%); }
.lvk.lvk .lvk-some .lvk-fb { background: #0866FF; }
.lvk.lvk .lvk-otsikko:lang(ja), .lvk.lvk .lvk-teksti:lang(ja) { word-break: auto-phrase; }
.lvk.lvk .lvk-some p:lang(ja) { word-break: auto-phrase; }
.lvk.lvk .lvk-some p:lang(ko) { word-break: keep-all; }
.lvk.lvk .lvk-otsikko:lang(ko), .lvk.lvk .lvk-teksti:lang(ko), .lvk.lvk .lvk-lupa:lang(ko) { word-break: keep-all; }
.lvk.lvk .lvk-otsikko:is(:lang(ja), :lang(ko), :lang(zh)) { line-height: 1.22; letter-spacing: 0; }
@media (max-width: 700px) and (orientation: portrait), (max-width: 559px) {
  .lvk.lvk { align-items: flex-end; padding: 0; }
  .lvk.lvk .lvk-kortti { width: 100%; max-height: calc(100vh - 20px); max-height: calc(100dvh - 20px); padding: 27px 18px calc(18px + env(safe-area-inset-bottom)); border-radius: 24px 24px 0 0; animation: lvk-nousu .36s cubic-bezier(.22, 1, .36, 1) both; }
  .lvk.lvk .lvk-alku { grid-template-columns: 92px minmax(0, 1fr); gap: 15px; padding-right: 40px; }
  .lvk.lvk .lvk-vesa { width: 92px; height: 106px; border-radius: 16px; }
  .lvk.lvk .lvk-logo { height: 15.4px; }
  .lvk.lvk .lvk-otsikko { margin-top: 9px; font-size: 23px; }
  .lvk.lvk .lvk-teksti { margin: 15px 0 14px; font-size: 16px; }
  .lvk.lvk .lvk-aiheet { gap: 8px; margin-bottom: 15px; }
  .lvk.lvk .lvk-aiheet img { height: 64px; }
  .lvk.lvk .lvk-aiheet li { border-radius: 12px; font-size: 14px; }
  .lvk.lvk .lvk-aiheet span { padding: 6px 4px 7px; }
  .lvk.lvk .lvk-lomake { grid-template-columns: minmax(0, 1fr); }
  .lvk.lvk .lvk-posti { height: 50px; }
  .lvk.lvk .lvk-lupa { margin: 11px 0 13px; font-size: 13px; }
  .lvk.lvk .lvk-nappi { width: 100%; height: 50px; }
  .lvk.lvk .lvk-lomake .lvk-nappi { grid-column: 1; grid-row: auto; }
  .lvk.lvk .lvk-kiinni { right: 12px; top: 19px; }
  .lvk.lvk .lvk-virhe { margin: 14px 0 2px; }
  }
@media (max-width: 700px) and (orientation: portrait) and (max-height: 700px) {
  .lvk.lvk .lvk-aiheet img { height: 40px; }
  .lvk.lvk .lvk-teksti { margin: 11px 0 10px; font-size: 15px; line-height: 1.4; }
  .lvk.lvk .lvk-aiheet { margin-bottom: 10px; }
  .lvk.lvk .lvk-vesa { width: 78px; height: 90px; }
  .lvk.lvk .lvk-alku { grid-template-columns: 78px minmax(0, 1fr); }
  .lvk.lvk .lvk-aiheet li { font-size: 13px; }
  .lvk.lvk .lvk-aiheet span { padding: 5px 3px 6px; }
  .lvk.lvk .lvk-lupa { margin: 9px 0 11px; font-size: 12.5px; line-height: 1.36; }
}
@media (max-width: 700px) and (orientation: portrait) and (max-height: 650px) {
  .lvk.lvk .lvk-aiheet img { display: none; }
}
@media (max-width: 700px) and (orientation: portrait) and (max-height: 600px) {
  .lvk.lvk .lvk-aiheet { display: none; }
}
@media (max-height: 600px) and (min-width: 560px) and (orientation: landscape) {
  .lvk.lvk { padding: 10px 16px; }
  .lvk.lvk .lvk-kortti { width: min(820px, 100%); max-height: calc(100dvh - 20px); padding: 25px 24px 16px; }
  .lvk.lvk .lvk-kirje { display: grid; grid-template-columns: minmax(0, 10fr) minmax(0, 11fr); gap: 0 26px; align-items: center; }
  .lvk.lvk .lvk-alku { grid-template-columns: 84px minmax(0, 1fr); gap: 14px; }
  .lvk.lvk .lvk-vesa { width: 84px; height: 98px; border-radius: 14px; }
  .lvk.lvk .lvk-logo { height: 14px; }
  .lvk.lvk .lvk-otsikko { margin-top: 7px; font-size: 20px; }
  .lvk.lvk .lvk-teksti { margin: 12px 0 0; font-size: 14.5px; line-height: 1.42; }
  .lvk.lvk .lvk-aiheet { display: none; }
  .lvk.lvk .lvk-lomake { grid-column: 2; grid-row: 1 / span 2; grid-template-columns: minmax(0, 1fr); padding-right: 44px; }
  .lvk.lvk .lvk-posti, .lvk.lvk .lvk-nappi { height: 46px; }
  .lvk.lvk .lvk-lupa { margin: 9px 0 10px; font-size: 12.5px; line-height: 1.36; }
  .lvk.lvk .lvk-lomake .lvk-nappi { grid-column: 1; grid-row: auto; }
  .lvk.lvk .lvk-kiinni { right: 10px; top: 17px; }
}
.lvk.lvk .lvk-kortti-kiitos { width: min(600px, 100%); padding: 9px 0 0; overflow: hidden auto; }
.lvk.lvk .lvk-kortti-kiitos::before { z-index: 1; }
.lvk.lvk .lvk-kansi { display: block; width: 100%; height: 284px; max-width: none; margin: 0; border: 0; border-radius: 0; object-fit: cover; object-position: 50% 60%; }
.lvk.lvk .lvk-kiitos-sisus { padding: 24px 32px 30px; }
.lvk.lvk .lvk-kiitos .lvk-otsikko { margin: 0; padding: 0; font-size: 34px; }
.lvk.lvk .lvk-kiitos .lvk-teksti { margin: 8px 0 0; font-size: 18px; text-wrap: balance; }
/* Pitkä sähköpostiosoite jakautuu riville eikä levennä korttia. */
.lvk.lvk .lvk-osoite { font-weight: 700; color: inherit; overflow-wrap: anywhere; word-break: normal; }
.lvk.lvk .lvk-kiitos .lvk-some { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin: 20px 0 0; padding: 18px 0 0; border-top: 1px solid #dfe7f1; }
.lvk.lvk .lvk-kiitos .lvk-some p { grid-column: 1 / -1; text-wrap: balance; }
.lvk.lvk .lvk-kiitos .lvk-some a { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; height: 50px; border-radius: 999px; font-size: 16px; font-weight: 700; }
.lvk.lvk .lvk-kiitos .lvk-some .lvk-ig { background: linear-gradient(90deg, #d6246e, #a52bb0 55%, #5a4fd0); }
.lvk.lvk .lvk-kortti-kiitos .lvk-kiinni { background: #fffdf8; box-shadow: 0 6px 16px -6px rgb(0 20 55 / .5); }
@media (max-width: 700px) and (orientation: portrait), (max-width: 559px) {
  .lvk.lvk .lvk-kortti-kiitos { width: 100%; padding: 9px 0 0; }
  .lvk.lvk .lvk-kansi { height: 196px; object-position: 42% 24%; }
  .lvk.lvk .lvk-kiitos-sisus { padding: 18px 18px calc(20px + env(safe-area-inset-bottom)); }
  .lvk.lvk .lvk-kiitos .lvk-otsikko { font-size: 28px; }
  .lvk.lvk .lvk-kiitos .lvk-teksti { margin: 6px 0 0; font-size: 16.5px; }
  .lvk.lvk .lvk-kiitos .lvk-some { gap: 8px; margin: 16px 0 0; padding: 15px 0 0; }
  .lvk.lvk .lvk-kiitos .lvk-some a { height: 48px; gap: 6px; font-size: 14.5px; }
}
@media (max-width: 379px) {
  .lvk.lvk .lvk-kiitos .lvk-some { gap: 6px; }
  .lvk.lvk .lvk-kiitos .lvk-some a { gap: 4px; font-size: 13px; }
  .lvk.lvk .lvk-kiitos .lvk-some svg { width: 17px; height: 17px; }
}
@media (max-height: 600px) and (min-width: 560px) and (orientation: landscape) {
  .lvk.lvk .lvk-kortti-kiitos { width: min(760px, 100%); padding: 9px 0 0; }
  .lvk.lvk .lvk-kortti-kiitos .lvk-kiitos { display: grid; grid-template-columns: minmax(0, 9fr) minmax(0, 11fr); }
  .lvk.lvk .lvk-kansi { height: 100%; min-height: 240px; object-position: 36% 30%; }
  .lvk.lvk .lvk-kiitos-sisus { padding: 22px 24px 22px; }
  .lvk.lvk .lvk-kiitos .lvk-otsikko { padding-right: 44px; font-size: 25px; }
  .lvk.lvk .lvk-kiitos .lvk-teksti { font-size: 15.5px; }
  .lvk.lvk .lvk-kiitos .lvk-some { gap: 8px; margin: 14px 0 0; padding: 13px 0 0; }
  .lvk.lvk .lvk-kiitos .lvk-some a { height: 44px; font-size: 13.5px; gap: 5px; }
}
.lvk.lvk .lvk-kiitos-kuvaton { padding-right: 64px; }
@media (max-height: 600px) and (min-width: 560px) and (orientation: landscape) { .lvk.lvk .lvk-kortti-kiitos .lvk-kiitos:has(> .lvk-kiitos-kuvaton) { grid-template-columns: minmax(0, 1fr); } }
@media (prefers-reduced-motion: reduce) { .lvk.lvk .lvk-kortti { animation: lvk-haalea .2s ease-out both; } }
`;

/**
 * [LV-FUNNEL 2026-08-21] Lomakesuppilon eventit Umamiin (nl_view/nl_start/
 * nl_blocked/nl_submit/nl_success/nl_error/nl_dismiss + data.surface).
 * Paikallinen apuri per komponentti — EI jaettua importtia, koska vendoroitu
 * sync-shared on refresh-only eikä poimi uusia tiedostoja. Analytiikka ei saa
 * koskaan rikkoa lomaketta: umami voi puuttua (CSP/adblock) ja kutsu on
 * try/catchissa. Standardi: memory _procedural/lv_form_funnel_events.md.
 */
function track(event: string, data?: Record<string, unknown>) {
  try {
    (window as unknown as { umami?: { track: (e: string, d?: unknown) => void } }).umami?.track(event, data);
  } catch { /* ignore */ }
}

/** Lappi-sana pysyy yhdellä rivillä: japanissa ja kiinassa selain saa muuten katkaista rivin minkä tahansa merkin kohdalta. Safari ei tue auto-phrasea. */
const sidoLappi = (t: string): string => t.replace(/ラップランド|拉普兰/g, (w) => [...w].join('\u2060'));

export default function NewsletterPopup({
  siteId,
  // [LV-CONSENT-V2 2026-08-14] Tietosuojaselosteen polku vaihtelee
  // sivustoittain (`/privacy` 9:llä, `/privacy-policy` 3:lla — mitattu
  // App.tsx:n reiteistä 14.8.). 🔴 Älä todenna curlilla: SPA-kuori antaa
  // 200 mille tahansa polulle, joten se ei todista reitin olemassaoloa.
  privacyHref = '/privacy',
  dict,
  lang,
  letter,
  onSubscribed,
  delaySeconds = 90,
  scrollPercent = 75,
  lukuehto = true,
  defaultOpen = false,
  endpoint,
  supabaseUrl,
  supabaseAnonKey,
  founderImage = '/kirje/vesa.webp',
  thanksImage = '/kirje/kiitos-kansi.webp',
}: NewsletterPopupProps) {
  // Kieli: annettu `lang`, muuten englanti. Esittely on aina lukijan kielellä.
  const safeLang: SupportedLang = (lang && LETTER[lang]) ? lang : 'en';
  const K = LETTER[safeLang];
  const own = letter?.[safeLang];
  const topics = own?.topics ?? K.topics;
  const images = own?.images ?? KIRJE_KUVAT;
  const D = { ...LOCALE_DICTS[safeLang], ...(dict ?? {}) };
  const storageKey = `${siteId}_newsletter_popup`;
  // Per-session "already shown" guard (sessionStorage). Once the popup has
  // appeared once this browsing session it will NOT pop again on later page
  // views, even if the visitor never clicked dismiss (Vesa 2026-07-03: "ettei
  // joka sivulla tulisi vastaan, aika ärsyttävä"). Cleared when the browser
  // session ends. Layered on top of the localStorage dismiss (7 d) / subscribe.
  const sessionShownKey = `${siteId}_newsletter_shown`;
  const sourceTag = `${siteId}-popup`;
  useNetworkMemory(storageKey, sessionShownKey);
  // Kieli talteen liidiin. `safeLang` ei kelpaa tähän: se putoaa 'en':ään aina
  // kun `lang`-proppia ei anneta, jolloin kirjaisimme englannin sivustoille
  // jotka eivät vain välitä lang-proppia. Käytä annettua proppia, muuten
  // <html lang> -attribuuttia, muuten jätä tyhjäksi.
  const resolvedLang: string | undefined =
    lang ??
    (typeof document !== 'undefined' ? document.documentElement.lang || undefined : undefined);

  const [status, setStatus] = useState<Status>(defaultOpen ? 'visible' : 'hidden');
  const [email, setEmail] = useState('');
  /** Osoite, johon vahvistusviesti lähti. Kenttä tyhjenee tilauksen jälkeen, kiitosteksti näyttää tämän. */
  const [lahetetty, setLahetetty] = useState('');
  const [website, setWebsite] = useState(''); // honeypot, humans leave blank
  const [consented, setConsented] = useState(false); // [LV-CONSENT-V2] pakollinen
  const [errorMsg, setErrorMsg] = useState('');
  const [thanksBroken, setThanksBroken] = useState(false);
  const location = useLocation();
  const cardRef = useRef<HTMLDivElement>(null);
  const [ownFont] = useState(() => typeof document !== 'undefined' && [...(document.fonts ?? [])].some((f) => /Schibsted Grotesk/.test(f.family)));
  // [LV-FUNNEL] view/start kerran per mount; blocked kerran per submit-yritys
  // (natiivi invalid laukeaa per kenttä — ensimmäinen kertoo pysäyttäjän).
  const funnelData = { surface: 'popup', lang: resolvedLang };
  const viewTracked = useRef(false);
  const startTracked = useRef(false);
  const blockedTracked = useRef(false);
  const trackView = () => {
    if (viewTracked.current) return;
    viewTracked.current = true;
    track('nl_view', funnelData);
  };
  const trackStart = () => {
    if (startTracked.current) return;
    startTracked.current = true;
    track('nl_start', funnelData);
  };
  useEffect(() => {
    if (defaultOpen) trackView();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (defaultOpen) return;
    const bare = barePath(location.pathname);
    if (SUPPRESSED_PATHS.includes(bare) || bare === barePath(privacyHref)) return;

    const stored = readStored(storageKey);
    if (stored?.subscribed) return; // never show again after subscribe
    if (stored?.dismissed && ((stored.kerrat ?? 1) >= 2 || Date.now() - stored.dismissed < REMIND_AFTER_MS)) return;
    // Already shown once this session → do not re-arm on this (or any later)
    // page view. This is what stops it appearing on every page as you browse.
    try { if (sessionStorage.getItem(sessionShownKey)) return; } catch { /* private mode */ }
    // Maksetusta somemainoksesta tullut kävijä ei saa ikkunaa koko istunnon aikana (Vesa 6.11.2026:
    // mainoskävijälle aukesi evästeikkunan jälkeen koko ruudun uutiskirje). Tieto säilyy istunnon ajan,
    // koska UTM-kysely katoaa osoitteesta ensimmäisen sisälinkin jälkeen.
    if (paidSocialVisit()) return;

    const sivuja = kirjaaSivu(location.pathname);
    if (ostosivu(location.pathname) || pyyntoTehty()) return;
    // Juttusivulla (ja laplandworkissa joka sivulla) pyynnön vuoro on kirjeellä, muualla sovelluskortilla.
    asetaKirjeVuoro(() => !pyyntoTehty() && (!lukuehto || onJuttu(location.pathname)));

    let fired = false;
    let luettu = false;
    let rauha = false;
    let viipynyt = false;
    let jatko = 0;
    const trigger = () => {
      if (fired || pyyntoTehty()) return;
      // Evästekysymys on palannut (valinta muuttui toisessa välilehdessä tai kysymyksestä on uusi versio): ei avata tällä sivulla.
      if (!valintaTehty()) return;
      // Sovelluskortti on juuri noussut tai suljettu: odotetaan tauko, ettei lukija saa kahta pyyntöä heti peräkkäin.
      const odota = odotettava('kirje');
      if (odota > 0) { window.clearTimeout(jatko); jatko = window.setTimeout(trigger, odota + 50); return; }
      fired = true;
      // Kävijä kirjoittaa tai toinen ikkuna on auki (esim. alaosan yhteydenotto): ei avata tällä sivulla lainkaan. Ennen ikkuna
      // aukesi lomakkeen päälle ja vei kirjoituskohdan (Sivustovahti 24.12.2026). Seuraavalla sivulla ikkuna voi taas aueta.
      if (visitorBusy()) return;
      merkitsePyynto('kirje');
      try { sessionStorage.setItem(sessionShownKey, '1'); } catch { /* private mode */ }
      setStatus('visible');
      trackView();
    };
    /** Avataan vasta, kun rauha on ohi ja kävijä on lukenut: toinen sivu tai 75 % jutusta. Muualla kuin jutussa vuoro on ensin sovelluskortilla. */
    const kokeile = () => {
      if (!rauha) return;
      if (lukuehto ? (sivuja >= 2 && viipynyt && (onJuttu(location.pathname) || !kortinVuorossa())) || (luettu && onJuttu(location.pathname)) : viipynyt || luettu) trigger();
    };
    const lopetaRauha = kunRauhaOhi(() => { rauha = true; kokeile(); });
    const timer = lukuehto || delaySeconds > 0
      ? window.setTimeout(() => { viipynyt = true; kokeile(); }, lukuehto ? SIVULLA_MS : delaySeconds * 1000) : 0;

    const onScroll = () => {
      // Vieritysehto alkaa vasta evästevalinnasta (sääntö 148 a).
      if (scrollPercent <= 0 || luettu || !valintaTehty()) return;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (total <= 0) return;
      const pct = (window.scrollY / total) * 100;
      if (pct >= scrollPercent) { luettu = true; kokeile(); }
    };
    // Vain lukijan oma vieritys lasketaan, ei linkin hyppyä sivun osioon.
    const lopetaVieritys = scrollPercent > 0 ? seuraaOmaaVieritysta(onScroll) : undefined;

    return () => {
      asetaKirjeVuoro(null);
      lopetaRauha();
      if (timer) window.clearTimeout(timer);
      window.clearTimeout(jatko);
      lopetaVieritys?.();
    };
  }, [location.pathname, privacyHref, storageKey, sessionShownKey, defaultOpen, delaySeconds, scrollPercent, lukuehto]);

  // Kohdistus ikkunaan sen avautuessa ja takaisin sen sulkeutuessa. Kohde on ikkuna eikä sähköpostikenttä: kenttä avaisi puhelimen
  // näppäimistön ja kirjaisi nl_startin, vaikka lukija ei ole tehnyt mitään.
  const open = status !== 'hidden';
  useEffect(() => {
    if (!open) return;
    merkitseNosto('kirje');
    return () => merkitseNosto('kirje');
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    cardRef.current?.focus({ preventScroll: true });
    return () => { if (before && before !== document.body && before.isConnected) before.focus({ preventScroll: true }); };
  }, [open]);

  // Esc sulkee, Tab kiertää ikkunan sisällä.
  useEffect(() => {
    if (status === 'hidden') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { dismiss(); return; }
      const card = cardRef.current;
      if (e.key !== 'Tab' || !card) return;
      const stops = [...card.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],input:not([disabled]):not([tabindex="-1"])')];
      if (!stops.length) return;
      const first = stops[0], last = stops[stops.length - 1], now = document.activeElement;
      if (e.shiftKey ? now === first || now === card : now === last) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
      else if (!card.contains(now)) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  // Lock body scroll while open
  useEffect(() => {
    if (status === 'hidden') return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [status]);

  const dismiss = () => {
    const ennen = readStored(storageKey);
    writeStored(storageKey, { ...(ennen ?? {}), dismissed: Date.now(), kerrat: (ennen?.kerrat ?? (ennen?.dismissed ? 1 : 0)) + 1 });
    setStatus('hidden');
    track('nl_dismiss', funnelData);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !consented) {
      track('nl_blocked', { ...funnelData, reason: !email ? 'email' : 'consent' });
      return;
    }
    setStatus('loading');
    setErrorMsg('');
    track('nl_submit', funnelData);

    try {
      // Resolve URL + headers based on whether a proxy endpoint or direct
      // Supabase call is configured. Proxy doesn't need Authorization (the
      // server-side proxy injects it).
      const url = endpoint ?? `${supabaseUrl}/functions/v1/send-welcome-email`;
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (!endpoint && supabaseAnonKey) {
        headers.Authorization = `Bearer ${supabaseAnonKey}`;
      }
      const res = await fetch(url, {
        method: 'POST',
        headers,
        // `website` on hunajapurkki (send-welcome-emailin HONEYPOT_FIELDS) —
        // ihminen jättää sen tyhjäksi, botti täyttää. ÄLÄ laita siihen
        // sivuston nimeä tms.: epätyhjä arvo pudottaa tilauksen hiljaa.
        // Sivusto + kieli kulkevat omissa kentissään segmentointia varten.
        // `language` lähetetään vain kun se oikeasti tiedetään — ei arvata
        // 'en':ää, koska väärä kielileima on huonompi kuin tyhjä.
        body: JSON.stringify({
          email,
          source: sourceTag,
          website,
          site: siteId,
          language: resolvedLang,
          channel: 'popup',
          // [LV-CONSENT-V2 2026-08-14] Palvelin vaatii nämä (z.literal(true)).
          // `consentText` on se teksti jonka käyttäjä näki omalla kielellään.
          consent: true,
          ageConfirmed: true,
          consentText: D.consent,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || D.errorGeneric);

      if (data.alreadySubscribed) {
        setStatus('already');
        track('nl_success', { ...funnelData, already: true });
      } else {
        setStatus('success');
        track('nl_success', funnelData);
        onSubscribed?.(sourceTag);
      }
      writeStored(storageKey, { subscribed: Date.now() });
      setLahetetty(email.trim());
      setEmail('');
    } catch (err: any) {
      // Lukija saa virheen omalla kielellään. Palvelimen ja selaimen omat lauseet ("Failed to fetch") ovat englantia, joten ne
      // menevät vain mittaukseen (25.12.2026).
      setErrorMsg(D.errorGeneric);
      setStatus('error');
      track('nl_error', { ...funnelData, reason: String(err?.message ?? '').slice(0, 60) });
    }
  };

  if (status === 'hidden') return null;

  const isSuccess = status === 'success' || status === 'already';
  const langNotice = NL_LANG_NOTICE[nlLang(safeLang)];
  const gap = safeLang === 'ja' || safeLang === 'zh-CN' ? '' : ' '; // virkkeiden väli: ei japanissa eikä kiinassa

  return (
    <div className="lvk">
      <style>{(ownFont ? '' : KIRJE_FONT) + KIRJE_STYLES}</style>
      <button type="button" className="lvk-tausta" aria-label={D.closeAria} tabIndex={-1} onClick={dismiss} />
      <div ref={cardRef} className={isSuccess ? 'lvk-kortti lvk-kortti-kiitos' : 'lvk-kortti'} role="dialog" aria-modal="true" aria-labelledby="lv-newsletter-popup-title" tabIndex={-1}>
        <button type="button" className="lvk-kiinni" aria-label={D.closeAria} onClick={dismiss}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15" /></svg>
        </button>

        {isSuccess ? (
          <div className="lvk-kiitos">
            {!thanksBroken && <img className="lvk-kansi" src={thanksImage} alt={D.founderAlt} width={1180} height={580} onError={() => setThanksBroken(true)} />}
            <div className={thanksBroken ? 'lvk-kiitos-sisus lvk-kiitos-kuvaton' : 'lvk-kiitos-sisus'}>
              <h2 id="lv-newsletter-popup-title" className="lvk-otsikko">{status === 'success' ? D.successHeadline : D.alreadyHeadline}</h2>
              <p className="lvk-teksti">{(status === 'success' ? D.successBody : D.alreadyBody).replace(/\be-(?=mail)/gi, (m) => `${m[0]}\u2060-\u2060`).split('{email}').map((osa, i) => <Fragment key={i}>{i > 0 && <strong className="lvk-osoite" translate="no">{lahetetty}</strong>}{osa}</Fragment>)}</p>
              <div className="lvk-some">
                <p>{sidoLappi(D.socialLead)}</p>
                <a className="lvk-tt" href={SOCIAL_LINKS.tiktok} target="_blank" rel="noopener" aria-label="TikTok: @laplandvibes"><TikTokIcon />TikTok</a>
                <a className="lvk-ig" href={SOCIAL_LINKS.instagram} target="_blank" rel="noopener" aria-label="Instagram: @laplandvibesofficial"><InstagramIcon />Instagram</a>
                <a className="lvk-fb" href={SOCIAL_LINKS.facebook} target="_blank" rel="noopener" aria-label="Facebook: LaplandVibes"><FacebookIcon />Facebook</a>
              </div>
            </div>
          </div>
        ) : (
          <div className="lvk-kirje">
            <div className="lvk-alku">
              <img className="lvk-vesa" src={founderImage} alt={K.photo} width={148} height={172} />
              <div>
                <img className="lvk-logo notranslate" translate="no" src="/kirje/logo.svg" alt={`#${siteId.toUpperCase()}`} />
                <h2 id="lv-newsletter-popup-title" className="lvk-otsikko">{K.headline}</h2>
              </div>
            </div>
            <p className="lvk-teksti">{K.intro}{gap}{own?.text ?? K.text}</p>
            <ul className="lvk-aiheet">
              {topics.map((topic, i) => <li key={topic}><img src={images[i]} alt="" width={420} height={280} /><span>{topic}</span></li>)}
            </ul>
            <form
              className="lvk-lomake"
              onSubmit={handleSubmit}
              // [LV-FUNNEL] required-kentät estävät submitin natiivisti ennen
              // handleSubmitia — invalid-capture kertoo MIKÄ kenttä pysäytti.
              onInvalidCapture={(e) => {
                if (blockedTracked.current) return;
                blockedTracked.current = true;
                window.setTimeout(() => { blockedTracked.current = false; }, 400);
                const t = e.target as HTMLInputElement;
                track('nl_blocked', { ...funnelData, reason: t.type === 'checkbox' ? 'consent' : 'email' });
              }}
            >
              {/* Honeypot: off-screen, not focusable, hidden from a11y tree. Bots fill it; humans never see it. */}
              <input className="lvk-ansa" type="text" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" />
              <div className="lvk-nimi">
                <label htmlFor="lv-nl-popup-email">{NL_EMAIL_LABEL[nlLang(safeLang)] ?? NL_EMAIL_LABEL.en}</label>
                {langNotice && <span id="lv-nl-popup-email-lang">{langNotice}</span>}
              </div>
              <input
                id="lv-nl-popup-email"
                className="lvk-posti"
                aria-describedby={langNotice ? 'lv-nl-popup-email-lang' : undefined}
                type="email"
                value={email}
                onFocus={trackStart}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={status === 'loading'}
                autoComplete="email"
                placeholder={NL_EMAIL_EXAMPLE[nlLang(safeLang)] ?? NL_EMAIL_EXAMPLE.en}
              />
              {/* [LV-CONSENT-V2 2026-08-14] Pakollinen suostumus + ikävahvistus. Esivalitsematon: GDPR:n mukaan esivalittu ruutu ei ole
                  suostumus. Peruutusoikeus kerrotaan ennen suostumusta (GDPR 7 art. 3 kohta), mutta se ei kuulu hyväksyttävään tekstiin. */}
              <label className="lvk-lupa">
                <input type="checkbox" checked={consented} onChange={(e) => setConsented(e.target.checked)} required disabled={status === 'loading'} />
                <span>
                  {D.consent.replace(/(\d) (?=\S)/g, '$1\u00a0').replace(/(\d)(?=[周岁歳세])/g, '$1\u2060')}{gap}{K.unsubscribe}{' '}
                  <a href={withSlash(localizedPrivacyHref(privacyHref, location.pathname))} target="_blank" rel="noopener" onClick={(e) => e.stopPropagation()}>{D.privacy}</a>
                </span>
              </label>
              <button type="submit" className="lvk-nappi" disabled={status === 'loading'}>{status === 'loading' ? D.loading : K.submit}</button>
            </form>
            {status === 'error' && <p className="lvk-virhe" role="alert">{errorMsg}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
