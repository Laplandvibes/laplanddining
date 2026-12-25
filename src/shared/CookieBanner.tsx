import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

/**
 * Yhteinen evästelippu koko verkostolle (malli 19.12.2026, Vesa: "uusi evästelippu rakennetaan",
 * hubin esikatselu ensin). Lippu on yhä itse ikkuna ja nousee salkoon. Kangas piirretään
 * canvasille, teksti on tavallista HTML:ää. Tämä komponentti on itsenäinen: tyylit ovat mukana
 * komponentissa, joten sama ulkoasu toimii jokaisella sivustolla.
 *
 * MUUTOS 22.12.2026 klo 18.30: lippu ei nouse varausnapin päälle. Laplandbarsissa lippu nousi oikeaan kulmaan majoitusnapin
 * päälle, koska vasemmalla oli kuusi linkkiä. Varaus- ja kumppaninappi painaa nyt 100, linkki 3 ja pääotsikko 10. Kulma
 * valitaan vasta, kun sivu on latautunut ja mittaus pysyy samana, ja sen jälkeen se ei enää vaihdu (Hero 22.12.2026).
 * MUUTOS 22.12.2026 klo 20.10: kulmaa valittaessa luetaan koko sivu eikä vain main, koska osalla sivustoista yläosa on mainin ulkopuolella.
 */
export interface CookieBannerDict {
  label?: string;       // "Cookies" eyebrow
  body?: string;        // "We use cookies to improve your experience."
  policyLink?: string;  // "Cookie Policy"
  decline?: string;     // "Decline"
  accept?: string;      // "Accept"
  ariaLabel?: string;   // dialog aria-label, e.g. "Cookie consent"
}

/**
 * Built-in 12-language translations matching the LaplandVibes ecosystem
 * (en, fi, de, ja, es, pt-BR, zh-CN, ko, fr, it, nl, sv).
 *
 * Legally important: this banner is the FIRST consent prompt a non-English
 * visitor sees. Showing English copy on /kr /fr /it /nl /sv is a GDPR + ePrivacy
 * problem (consent must be given in a language the user understands).
 */
export const COOKIE_BANNER_LOCALES: Record<string, Required<CookieBannerDict>> = {
  en:      { label: 'Cookies',  body: 'We use cookies to improve your experience.',         policyLink: 'Cookie Policy', decline: 'Decline',  accept: 'Accept',    ariaLabel: 'Cookie consent' },
  fi:      { label: 'Evästeet', body: 'Käytämme evästeitä parantaaksemme käyttökokemustasi.', policyLink: 'Evästekäytäntö', decline: 'Hylkää',   accept: 'Hyväksy',   ariaLabel: 'Evästeiden hyväksyntä' },
  de:      { label: 'Cookies',  body: 'Wir verwenden Cookies, um Ihr Erlebnis zu verbessern.', policyLink: 'Cookie-Richtlinie', decline: 'Ablehnen', accept: 'Akzeptieren', ariaLabel: 'Cookie-Einwilligung' },
  ja:      { label: 'クッキー', body: '体験を向上させるためにクッキーを使用しています。',           policyLink: 'クッキーポリシー', decline: '拒否',     accept: '同意する',  ariaLabel: 'クッキーの同意' },
  es:      { label: 'Cookies',  body: 'Utilizamos cookies para mejorar su experiencia.',     policyLink: 'Política de Cookies', decline: 'Rechazar', accept: 'Aceptar',   ariaLabel: 'Consentimiento de cookies' },
  'pt-BR': { label: 'Cookies',  body: 'Usamos cookies para melhorar sua experiência.',        policyLink: 'Política de Cookies', decline: 'Recusar',  accept: 'Aceitar',   ariaLabel: 'Consentimento de cookies' },
  'zh-CN': { label: 'Cookie',   body: '我们使用 Cookie 来改善您的体验。',                       policyLink: 'Cookie 政策',  decline: '拒绝',     accept: '接受',      ariaLabel: 'Cookie 同意' },
  ko:      { label: '쿠키',     body: '더 나은 경험을 위해 쿠키를 사용합니다.',                  policyLink: '쿠키 정책',    decline: '거부',     accept: '동의',      ariaLabel: '쿠키 동의' },
  fr:      { label: 'Cookies',  body: 'Nous utilisons des cookies pour améliorer votre expérience.', policyLink: 'Politique des cookies', decline: 'Refuser',  accept: 'Accepter',  ariaLabel: 'Consentement aux cookies' },
  it:      { label: 'Cookie',   body: 'Utilizziamo i cookie per migliorare la Sua esperienza.', policyLink: 'Informativa sui Cookie', decline: 'Rifiuta',  accept: 'Accetta',   ariaLabel: 'Consenso ai cookie' },
  nl:      { label: 'Cookies',  body: 'We gebruiken cookies om uw ervaring te verbeteren.',   policyLink: 'Cookiebeleid', decline: 'Weigeren', accept: 'Accepteren', ariaLabel: 'Cookietoestemming' },
  sv:      { label: 'Cookies',  body: 'Vi använder cookies för att förbättra din upplevelse.', policyLink: 'Cookiepolicy', decline: 'Avvisa',   accept: 'Acceptera', ariaLabel: 'Samtycke till cookies' },
};

const DEFAULT_DICT: Required<CookieBannerDict> = COOKIE_BANNER_LOCALES.en;

/*
  Lipun paikka tietokoneella: aina ikkunan alakulmassa, tanko nousee ikkunan alareunasta (Vesa 22.12.2026:
  "mihin evästelippu nyt menee tai nousee?"). Ennen lippu haki tyhjää kohtaa koko sivulta, jolloin se seisoi
  keskellä ja pitkä tanko kulki sivun tekstien ja numeroiden yli. Nyt paikkoja on kaksi, vasen ja oikea alakulma.
  Vasen on oletus; oikea valitaan vain, jos lippu peittäisi vasemmalla enemmän. Varaus- ja kumppaninappi ja sen mainosmerkintä
  painavat eniten (100), sitten pääotsikko (10), muut otsikot, linkit ja napit (3) ja muu teksti (1). Jos nappi on molemmissa kulmissa,
  valitaan kulma, jossa pisteitä on vähemmän.
*/
type FlagSpot = { left: number; bottom: number };
const FLAG_W = 420;
const FLAG_H = (FLAG_W * 11) / 18;
const FLAG_MQ = '(min-width: 1024px) and (min-height: 700px)'; // 900 px:n rajalla 800 px korkean ikkunan laatikko peitti varausnapin (22.12.2026)
const FLAG_BOTTOM = 34;
const FLAG_SIDE = 22; // tanko on ikkunan reunassa, jottei lipun viereen jää otsikon alkukirjainta
const FLAG_BLOCKERS = 'h1,h2,h3,p,a,button,input,select,textarea,label,li,figcaption';
const FLAG_HEAVY = /^(H1|H2|A|BUTTON|INPUT|SELECT)$/;

const FLAG_BUY = 100;
const FLAG_BUY_PATH = /\/(varaa|varaus|book|booking|checkout|kassa)(\/|$)/i;

/** Napin kokoinen varaus- tai kumppanilinkki. Tekstin seassa oleva linkki ja kokonainen korttilinkki eivät ole nappeja. */
function isBuyButton(el: Element, r: DOMRect): boolean {
  if (!/^(A|BUTTON)$/.test(el.tagName) || r.height < 36 || r.height > 96) return false;
  if (getComputedStyle(el).display === 'inline') return false;
  if (el.closest('[data-affbutton]')) return true;
  if (el.tagName !== 'A') return false;
  const a = el as HTMLAnchorElement;
  return a.relList.contains('sponsored') || a.hostname === 'go.laplandvibes.com' || FLAG_BUY_PATH.test(a.pathname);
}

/**
 * Napin alla tai vieressä oleva lyhyt merkintä ("Kumppanilinkki", "Mainos"). Se kuuluu nappiin: lippu ei saa peittää kumpaakaan
 * (hubin Aja Lappiin, 1280 x 800, 22.12.2026). Merkintä on usein pelkkä span, joten se etsitään napin sisaruksista, ei tagin mukaan.
 */
function buyNotes(el: Element, r: DOMRect): DOMRect[] {
  const out: DOMRect[] = [];
  let lapsi: Element = el;
  for (let taso = 0; taso < 2 && lapsi.parentElement && lapsi.parentElement !== document.body; taso++) {
    const vanhempi: Element = lapsi.parentElement;
    for (const s of vanhempi.children) {
      if (s === lapsi || s.querySelector('a,button,input,select,h1,h2,h3') || /^(A|BUTTON|INPUT|SELECT|H1|H2|H3)$/.test(s.tagName)) continue;
      const teksti = s.textContent?.trim() ?? '';
      if (teksti.length < 2 || teksti.length > 40) continue;
      const m = s.getBoundingClientRect();
      if (m.width < 1 || m.height < 1 || m.height > 48) continue;
      const alla = m.top >= r.bottom - 4 && m.top - r.bottom <= 28 && m.left < r.right && m.right > r.left;
      const vieressa = m.top < r.bottom && m.bottom > r.top && (m.left >= r.right ? m.left - r.right : r.left - m.right) <= 28;
      if (alla || vieressa) out.push(m);
    }
    lapsi = vanhempi;
  }
  return out;
}

function pickFlagSpot(current: FlagSpot | null = null): FlagSpot | null {
  if (typeof window === 'undefined' || !window.matchMedia(FLAG_MQ).matches) return null;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const shown = (el: Element) =>
    (el as Element & { checkVisibility?: (o: object) => boolean })
      .checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) !== false;
  const inView = (r: DOMRect) => r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < vh;
  const obstacles: [DOMRect, number][] = [];
  // Koko sivu, ei pelkkä main: esim. laplandvisitissä yläosa on mainin ulkopuolella, ja lippu nousi sen pääpainikkeiden päälle (22.12.2026).
  const root = document.body;
  root.querySelectorAll(FLAG_BLOCKERS).forEach((el) => {
    if (el.closest('[data-lv-cookie]')) return;
    const r = el.getBoundingClientRect();
    if (!inView(r)) return;
    if (!el.textContent?.trim() && !/^(INPUT|BUTTON|SELECT|TEXTAREA)$/.test(el.tagName)) return;
    if (!shown(el)) return;
    const small = parseFloat(getComputedStyle(el).fontSize) < 13;
    const buyButton = isBuyButton(el, r);
    if (buyButton) for (const m of buyNotes(el, r)) if (inView(m)) obstacles.push([m, FLAG_BUY]);
    obstacles.push([r, buyButton ? FLAG_BUY : el.tagName === 'H1' ? 10 : small ? 1 : FLAG_HEAVY.test(el.tagName) ? 3 : 1]);
  });
  document.body.querySelectorAll('*').forEach((el) => {
    if (el.closest('[data-lv-cookie]') || getComputedStyle(el).position !== 'fixed') return;
    const r = el.getBoundingClientRect();
    if (!inView(r) || r.width * r.height > vw * vh * 0.5 || !el.textContent?.trim() || !shown(el)) return;
    // Kiinteä palkki, jossa on varausnappi, painaa kuten nappi. Sivun omassa sisällössä oleva nappi on laskettu jo yllä.
    const buy = [...el.querySelectorAll('a,button')].some((x) => isBuyButton(x, x.getBoundingClientRect()));
    obstacles.push([r, buy ? FLAG_BUY : 3]);
  });
  const left = FLAG_SIDE;
  const right = vw - FLAG_SIDE - FLAG_W;
  const scoreAt = (x: number, b: number) => {
    const y = vh - b - FLAG_H;
    let score = 0;
    for (const [r, weight] of obstacles) {
      const w = Math.min(x + FLAG_W + 8, r.right) - Math.max(x - 17, r.left);
      const h = Math.min(y + FLAG_H + 8, r.bottom) - Math.max(y - 8, r.top);
      if (w > 4 && h > 4) score += weight;
    }
    return score;
  };
  // Kerran valittu kulma pysyy, jottei lippu hyppää puolelta toiselle, kun sivu latautuu loppuun.
  if (current && (current.left === left || current.left === right)) return current;
  const x = scoreAt(right, FLAG_BOTTOM) < scoreAt(left, FLAG_BOTTOM) ? right : left;
  return { left: x, bottom: FLAG_BOTTOM };
}

/* ── Lippukankaan piirto ───────────────────────────────────────────────────
   Litteä lippu piirretään pystysiivuina, joita aalto nostaa. Valo tulee aallon
   kaltevuudesta. Sama kangas piirretään sekä tietokoneen lipulle että puhelimen
   pienelle lipulle. */
function createFabric(cv: HTMLCanvasElement, w: number, h: number, reuna: number) {
  // Kangas piirretään enintään kaksinkertaisena ja kahden pikselin siivuina: työtä on alle puolet aiemmasta eikä eroa näe (22.12.2026).
  const d = 2;
  const tila = h * reuna;
  cv.width = Math.round((w + 12) * d);
  cv.height = Math.round((h + tila * 2) * d);
  cv.style.width = `${w + 12}px`;
  cv.style.height = `${h + tila * 2}px`;
  const p = document.createElement('canvas');
  p.width = Math.round(w * d);
  p.height = Math.round(h * d);
  const g = p.getContext('2d');
  if (!g) return () => {};
  g.scale(d, d);
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#002F6C'; g.fillRect(w * 5 / 18, 0, w * 3 / 18, h); g.fillRect(0, h * 4 / 11, w, h * 3 / 11);
  g.globalAlpha = 0.014; g.fillStyle = '#001a3d'; for (let y = 0; y < h; y += 3) g.fillRect(0, y, w, 1); g.globalAlpha = 1;
  g.fillStyle = 'rgba(0,33,77,0.10)'; g.fillRect(0, 0, 5, h); g.fillRect(w - 3, 0, 3, h); g.fillRect(0, 0, w, 1); g.fillRect(0, h - 1, w, 1);
  const c = cv.getContext('2d');
  if (!c) return () => {};
  return (t: number, voima: number, auki: number) => {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, cv.width, cv.height);
    const L = w * auki;
    const n = Math.ceil(L * d);
    const kokoon = 1 - auki;
    for (let i = 0; i < n; i += 2) {
      const u = i / n;
      const x = u * w;
      const a = voima * (0.12 + 0.88 * u) * h * 0.05;
      const vaihe = u * (7.2 + kokoon * 22) - t * 3.1;
      const y = a * (Math.sin(vaihe) + 0.35 * Math.sin(vaihe * 1.9 + 1.3)) + kokoon * u * h * 0.16;
      const kalt = Math.cos(vaihe) + 0.5 * Math.cos(vaihe * 1.9 + 1.3);
      const pit = 1 - kokoon * 0.22 * u;
      c.drawImage(p, Math.min(p.width - 3, x * d), 0, 3, p.height, i + 2 * d, (tila + y + h * (1 - pit) / 2) * d, 3, h * pit * d);
      const v = kalt * (0.35 + voima * 0.65) * 0.1 * (0.3 + 0.7 * u) + kokoon * 0.12 * Math.cos(vaihe);
      c.fillStyle = v > 0 ? `rgba(0,20,55,${Math.min(0.34, v)})` : `rgba(255,255,255,${Math.min(0.3, -v * 1.5)})`;
      c.fillRect(i + 2 * d, (tila + y + h * (1 - pit) / 2) * d, 2, h * pit * d);
    }
  };
}

const pehmea = (x: number) => 1 - Math.pow(1 - x, 3);
const rajaa = (x: number) => Math.max(0, Math.min(1, x));
/* Nosto kolmella vedolla, kuten köydestä vedettäessä. */
const veto = (x: number) => {
  const k = rajaa(x) * 3;
  const i = Math.min(2, Math.floor(k));
  return (i + pehmea(k - i)) / 3;
};

/* Matala tai kapea puhelin (alle 700 px korkea tai alle 380 px leveä): sama lippu pienempänä ja tiiviimpi laatikko, noin 105–125 px,
   jotta sivun ensimmäinen varausnappi jää näkyviin. Napit pysyvät 44 px korkeina ja teksti 14 px:nä (23.12.2026). */
const COOKIE_CSS = `
.lv-cb-card{position:fixed;z-index:9999;color:#002F6C;font-family:inherit;transform:translateY(110vh);will-change:transform}
.lv-cb-card.is-leaving{transform:translateY(112vh)!important;transition:transform .8s cubic-bezier(.4,0,.8,.3)!important}
.lv-cb-canvas{position:absolute;left:-2px;top:-46px;pointer-events:none;filter:drop-shadow(0 14px 18px rgba(0,33,77,.24)) drop-shadow(0 2px 3px rgba(0,33,77,.18))}
.lv-cb-sisus{position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,8fr) minmax(0,10fr);grid-template-rows:4fr 3fr 4fr;opacity:0;transition:opacity .35s;pointer-events:none}
.lv-cb-card.is-ready .lv-cb-sisus{opacity:1;pointer-events:auto}
.lv-cb-a,.lv-cb-b,.lv-cb-c{grid-column:2;display:flex;padding:0 16px 0 18px;min-width:0}
.lv-cb-a{flex-direction:column;justify-content:center;align-items:flex-start;gap:0}
.lv-cb-a b{font-size:22px;line-height:1.15;letter-spacing:-.02em;font-weight:800;color:#002F6C}
.lv-cb-a a{font-size:14px;font-weight:600;color:#002F6C;text-underline-offset:3px;padding:5px 0}
.lv-cb-b{align-items:center;color:#fff;font-size:14.5px;line-height:1.32;font-weight:500;text-align:left;text-wrap:pretty}
.lv-cb-c{align-items:center;gap:9px}
.lv-cb-btn{flex:1;min-height:44px;border-radius:999px;font-family:inherit;font-size:14px;font-weight:700;line-height:1.15;border:2px solid #002F6C;cursor:pointer;transition:transform .12s,background .15s;padding:0 6px}
.lv-cb-btn:active{transform:scale(.97)}
.lv-cb-ei{background:#fff;color:#002F6C}
.lv-cb-ei:hover{background:#E6EEFA}
.lv-cb-joo{background:#002F6C;color:#fff}
.lv-cb-joo:hover{background:#0A4590}
.lv-cb-btn:focus-visible,.lv-cb-a a:focus-visible,.lv-cb-mbody a:focus-visible{outline:3px solid #DB2777;outline-offset:2px}
.lv-cb-pole{position:fixed;z-index:9997;bottom:0;width:9px;border-radius:6px 6px 0 0;background:linear-gradient(90deg,#C3CEDD 0,#FFF 34%,#F4F7FB 52%,#A9B8CC 100%);box-shadow:3px 0 10px -2px rgba(0,33,77,.28);transform:translateY(100%);animation:lv-cb-pole .55s cubic-bezier(.22,1,.36,1) forwards;pointer-events:none}
.lv-cb-pole::after{content:"";position:absolute;left:-4px;top:6px;bottom:0;width:1.5px;background:#8FA0B6}
.lv-cb-finial{position:absolute;left:50%;top:-15px;width:19px;height:19px;margin-left:-9.5px;border-radius:50%;background:radial-gradient(circle at 34% 30%,#FFF6D8 0,#F0C65A 34%,#B77F1B 78%,#8A5C10 100%);box-shadow:0 2px 5px rgba(0,33,77,.35)}
.lv-cb-kinos{position:fixed;z-index:9998;bottom:-2px;width:150px;height:30px;pointer-events:none;opacity:0;animation:lv-cb-esiin .5s .25s forwards}
.lv-cb-kinos svg{display:block}
.lv-cb-sheet{position:fixed;inset:auto 0 0;z-index:9999;background:#fff;border-radius:22px 22px 0 0;box-shadow:0 -10px 34px rgba(0,33,77,.22);color:#0F172A;padding:14px 16px calc(14px + env(safe-area-inset-bottom)) 14px;display:grid;grid-template-columns:104px 1fr;gap:4px 12px;transform:translateY(110%);animation:lv-cb-pole .6s cubic-bezier(.22,1,.36,1) forwards}
.lv-cb-sheet.is-leaving{transform:translateY(110%)!important;transition:transform .6s cubic-bezier(.5,0,.8,.3)!important;animation:none!important}
.lv-cb-mflag{position:relative;width:104px;min-height:74px}
.lv-cb-mpole{position:absolute;left:0;top:14px;bottom:-14px;width:6px;border-radius:6px 6px 0 0;background:linear-gradient(90deg,#C3CEDD 0,#FFF 34%,#F4F7FB 52%,#A9B8CC 100%);box-shadow:3px 0 10px -2px rgba(0,33,77,.28)}
.lv-cb-mpole .lv-cb-finial{top:-11px;width:13px;height:13px;margin-left:-6.5px}
.lv-cb-mcanvas{position:absolute;left:5px;top:6px;display:block;filter:drop-shadow(0 4px 5px rgba(0,33,77,.22))}
.lv-cb-mcontent{min-width:0}
.lv-cb-mbody{margin:0;font-size:15px;line-height:1.36;color:#0F172A;text-align:left;text-wrap:pretty}
.lv-cb-mbody a{color:#002F6C;font-weight:700;text-underline-offset:3px}
.lv-cb-mbuttons{display:flex;gap:8px;margin-top:10px}
@media (max-height:699.98px),(max-width:639.98px){
.lv-cb-sheet{padding:9px 12px calc(9px + env(safe-area-inset-bottom));grid-template-columns:74px 1fr;gap:0 10px;border-radius:18px 18px 0 0}
.lv-cb-mflag{width:74px;min-height:56px}
.lv-cb-mpole{top:12px;bottom:-9px;width:5px}
.lv-cb-mcanvas{left:4px;top:5px;transform:scale(.76);transform-origin:0 0}
.lv-cb-mbody{font-size:14px;line-height:1.28}
.lv-cb-mbuttons{margin-top:7px}
}
@keyframes lv-cb-pole{to{transform:none}}
@keyframes lv-cb-esiin{to{opacity:1}}
@keyframes lv-cb-flutter{0%,100%{transform:rotate(0deg)}20%{transform:rotate(-.5deg)}55%{transform:rotate(.3deg)}80%{transform:rotate(-.2deg)}}
@media (prefers-reduced-motion: reduce){
  .lv-cb-card,.lv-cb-sheet{animation:none!important;transform:none!important}
  .lv-cb-pole,.lv-cb-kinos{animation:none!important;opacity:1!important;transform:none!important}
  .lv-cb-sisus{opacity:1!important;transition:none!important;pointer-events:auto!important}
}
`;

interface CookieBannerProps {
  consentKey?: string;
  lang?: string;
  dict?: CookieBannerDict;
  policyHref?: string;
}

export default function CookieBanner({
  consentKey = 'laplandvibes_cookie_consent',
  lang,
  dict,
  policyHref,
}: CookieBannerProps) {
  const { pathname } = useLocation();
  const _seg = pathname.split('/')[1] || '';
  const _href = policyHref ?? (/^(fi|de|ja|es|br|cn|kr|fr|it|nl|sv)$/.test(_seg) ? `/${_seg}/cookie-policy` : '/cookie-policy');
  const D: Required<CookieBannerDict> = {
    ...DEFAULT_DICT,
    ...(lang && COOKIE_BANNER_LOCALES[lang] ? COOKIE_BANNER_LOCALES[lang] : {}),
    ...(dict ?? {}),
  };
  const [visible, setVisible] = useState(false);
  const [dismissing, setDismissing] = useState(false);
  const [desktop, setDesktop] = useState(false);
  const [spot, setSpot] = useState<FlagSpot | null>(null);
  const spotRef = useRef<FlagSpot | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia(FLAG_MQ);
    const sync = () => setDesktop(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  useEffect(() => {
    if (localStorage.getItem(consentKey)) return;
    // Lippu odottaa, että sivu on latautunut ja kulma on sama kolmessa peräkkäisessä mittauksessa, jotta myöhään latautuva
    // varausnappi ehtii mukaan ennen nousua. Puhelimen ja matalan ikkunan laatikko ei tarvitse paikkaa, joten se tulee heti.
    const alku = performance.now();
    let edellinen = '';
    let samoja = 0;
    let t = 0;
    const mittaa = () => {
      const paikka = pickFlagSpot(null);
      const nyt = paikka ? String(paikka.left) : '';
      samoja = nyt === edellinen ? samoja + 1 : 0;
      edellinen = nyt;
      const valmis = document.readyState === 'complete' && samoja >= 2;
      if (!paikka || valmis || performance.now() - alku > 4000) setVisible(true);
      else t = window.setTimeout(mittaa, 250);
    };
    t = window.setTimeout(mittaa, 1000);
    return () => window.clearTimeout(t);
  }, [consentKey]);

  useLayoutEffect(() => {
    if (!visible || !desktop) return;
    let live = true;
    const recheck = () => {
      if (!live) return;
      const next = pickFlagSpot(spotRef.current);
      spotRef.current = next;
      setSpot(next);
    };
    // Viimeinen mittaus juuri ennen kuin lippu näkyy. Sen jälkeen kulma vaihtuu vain, jos ikkunan koko muuttuu.
    recheck();
    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (!live) return;
        const next = pickFlagSpot(null);
        spotRef.current = next;
        setSpot(next);
      }, 150);
    };
    window.addEventListener('resize', onResize);
    return () => {
      live = false;
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
    };
  }, [visible, desktop, pathname]);

  useEffect(() => {
    if (!visible || dismissing) return;
    const cv = canvasRef.current;
    if (!cv) return;
    const card = cardRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const w = desktop ? FLAG_W : 88;
    const h = desktop ? FLAG_H : 53.8;
    const reuna = desktop ? 46 / h : 0.16;
    let paint: ReturnType<typeof createFabric>;
    try {
      paint = createFabric(cv, w, h, reuna);
    } catch {
      return;
    }
    const start = performance.now();
    const matka = FLAG_H + 500;
    let raf = 0;
    // Hidas laite: jos neljä ruutua kestää yli 90 ms, liehuminen loppuu heti ja lippu on valmiina paikallaan, jottei sivu jumitu.
    let edellinen = 0;
    let hitaita = 0;
    let pysaytetty = reduced;
    const frame = (now: number) => {
      if (edellinen && now - edellinen > 90) hitaita += 1;
      edellinen = now;
      if (hitaita >= 4) pysaytetty = true;
      const t = pysaytetty ? 99 : (now - start) / 1000;
      if (desktop) {
        const nousu = veto((t - 0.45) / 1.9);
        const auki = 0.2 + 0.8 * pehmea(rajaa((t - 1.9) / 0.9));
        const voima = t < 2.5 ? 2 : t < 3.5 ? 2 - 1.5 * (t - 2.5) : t < 8 ? 0.5 : Math.max(0.2, 0.5 - (t - 8) / 8);
        if (card) card.style.transform = `translateY(${(1 - nousu) * matka}px)`;
        paint(t, voima, auki);
        if (t > 2.75) card?.classList.add('is-ready');
        if (!pysaytetty && t < 12.2) raf = requestAnimationFrame(frame);
      } else {
        const auki = 0.2 + 0.8 * pehmea(rajaa((t - 0.3) / 0.9));
        const voima = t < 6 ? 1.5 : 1.5 * Math.max(0.25, 1 - (t - 6) / 3);
        paint(t, voima, Math.min(1, auki));
        if (!pysaytetty && t < 9.2) raf = requestAnimationFrame(frame);
      }
    };
    if (desktop && !reduced && card) card.style.transform = `translateY(${matka}px)`;
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [visible, desktop, dismissing]);

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  const dismiss = (value: 'accepted' | 'declined') => {
    if (dismissing) return;
    setDismissing(true);
    if (value === 'accepted') {
      (window as any).gtag?.('consent', 'update', { analytics_storage: 'granted' });
      (window as any).lvLoadClarity?.();
    }
    timerRef.current = window.setTimeout(() => {
      localStorage.setItem(consentKey, value);
      setVisible(false);
      setDismissing(false);
    }, 800);
  };
  const accept = () => dismiss('accepted');
  const decline = () => dismiss('declined');

  if (!visible) return null;

  const activeSpot = spot ?? { left: FLAG_SIDE, bottom: FLAG_BOTTOM };

  return (
    <>
      <style>{COOKIE_CSS}</style>
      {desktop ? (
        <>
          <div
            data-lv-cookie="pole"
            className="lv-cb-pole"
            style={{ left: activeSpot.left - 11, height: Math.round(activeSpot.bottom + FLAG_H + 16) }}
            aria-hidden="true"
          >
            <i className="lv-cb-finial" />
          </div>
          <div data-lv-cookie="kinos" className="lv-cb-kinos" style={{ left: activeSpot.left - 82 }} aria-hidden="true">
            <svg viewBox="0 0 150 30" width="150" height="30">
              <path d="M0 30C22 28 38 12 70 8c34-4 52 18 80 22z" fill="#fff" />
              <path d="M0 30C22 28 38 12 70 8c34-4 52 18 80 22" fill="none" stroke="#b9cbe2" strokeWidth="1.5" />
              <path d="M60 14c14-5 34-1 44 8" fill="none" stroke="#d5e1f0" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <div
            ref={cardRef}
            data-lv-cookie="card" data-lv-cookie-prompt="true"
            className={`lv-cb-card${dismissing ? ' is-leaving' : ''}`}
            style={{ left: activeSpot.left, bottom: activeSpot.bottom, width: FLAG_W, height: FLAG_H }}
            role="dialog"
            aria-label={D.ariaLabel}
            aria-modal="true"
          >
            <canvas ref={canvasRef} className="lv-cb-canvas" aria-hidden="true" />
            <div className="lv-cb-sisus">
              <div className="lv-cb-a">
                <b>{D.label}</b>
                <Link to={_href} className="lv-cb-policy">{D.policyLink}</Link>
              </div>
              <div className="lv-cb-b">{D.body}</div>
              <div className="lv-cb-c">
                <button type="button" onClick={decline} className="lv-cb-btn lv-cb-ei">{D.decline}</button>
                <button type="button" onClick={accept} className="lv-cb-btn lv-cb-joo">{D.accept}</button>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div
          data-lv-cookie="sheet" data-lv-cookie-prompt="true"
          className={`lv-cb-sheet${dismissing ? ' is-leaving' : ''}`}
          role="dialog"
          aria-label={D.ariaLabel}
          aria-modal="true"
        >
          <div className="lv-cb-mflag" aria-hidden="true">
            <div className="lv-cb-mpole"><i className="lv-cb-finial" /></div>
            <canvas ref={canvasRef} className="lv-cb-mcanvas" />
          </div>
          <div className="lv-cb-mcontent">
            <p className="lv-cb-mbody">
              {D.body}{' '}
              <Link to={_href}>{D.policyLink}</Link>
            </p>
            <div className="lv-cb-mbuttons">
              <button type="button" onClick={decline} className="lv-cb-btn lv-cb-ei">{D.decline}</button>
              <button type="button" onClick={accept} className="lv-cb-btn lv-cb-joo">{D.accept}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
