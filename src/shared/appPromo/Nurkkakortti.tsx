/**
 * Sovelluksen ponnahduskortti (AppPromoNudge piirtää tämän). Sama tiedosto jokaisella sivustolla, kanoninen lv-opsissa.
 *
 * TAITTO (1.1.2027, aiempi malli painoi sisällön vasempaan reunaan):
 *  - Tietokone (640 px alkaen): puhelin nousee kortin yläreunasta, ja kaikki on samalla keskilinjalla. Korkeus enintään 400 px, kun ikkuna
 *    on alle 1000 px korkea. Sulkunappi on puhelimen vieressä, joten se ei kavenna otsikkoa.
 *  - Puhelimessa on appin oikea näkymä, rajattuna yhteen asiaan (<näkymä>-<kieli>-lahi.webp, lv-ops scripts/app_promo_shots.mjs --lahi).
 *    Kuva näkyy kokonaan, ja rajaus on mitattu niin, ettei yksikään teksti tai nappi katkea reunaan. Appin yläpalkki on pois, koska logo on jo kortissa.
 *  - Puhelin (alle 640 px): kuvake, otsikko ja sulkunappi samalla rivillä, kolme etua yhdellä rivillä ja nappi. Enintään 150 px.
 */
import type { LucideIcon } from 'lucide-react';
import { CalendarDays, Car, CloudSun, Download, MapPin, Mountain, Phone as PhoneIcon, Route, Sun, Ticket, TreePine, Wrench, X } from 'lucide-react';
import { Fragment, useEffect, useState, type Ref, type RefObject } from 'react';
import type { Copy, TextFocus } from './copy';
import { FOCUS_SCREENS, type Screen } from './screens';

/** Lähikuvien sisällön tunnus (?v=), jotta uusi kuva ei jää välimuistin taakse. lv-ops scripts/app_promo_shots.mjs --lahi päivittää rivin. */
const LAHI_V = '20270101';

const CSS = `
@font-face{font-family:"Schibsted Grotesk";font-weight:400 900;font-display:swap;src:url(/fonts/SchibstedGrotesk-latin.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:"Schibsted Grotesk";font-weight:400 900;font-display:swap;src:url(/fonts/SchibstedGrotesk-latin-ext.woff2) format("woff2");unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1E9F,U+1EF2-1EFF,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF}
.lvn{position:fixed;left:0;right:0;bottom:0;z-index:40;padding:10px 10px calc(10px + env(safe-area-inset-bottom));font-family:"Schibsted Grotesk",system-ui,-apple-system,"Segoe UI",sans-serif;font-weight:450;color:#0F172A;pointer-events:none;transition:transform .32s cubic-bezier(.22,1,.36,1),visibility 0s}
.lvn[data-vaisty]{transform:translateY(110%);visibility:hidden;transition:transform .32s cubic-bezier(.22,1,.36,1),visibility 0s .32s}
.lvn *{box-sizing:border-box}
.lvn-card{pointer-events:auto;position:relative;margin:0 auto;max-width:480px;border-radius:18px;border:1px solid #9DB4D2;background:#fff;padding:11px 12px 12px;box-shadow:0 20px 44px -16px rgba(0,47,108,.5),0 2px 8px rgba(0,47,108,.14)}
.lvn-yla{display:grid;grid-template-columns:38px minmax(0,1fr) 38px;align-items:center;gap:8px}
.lvn-ikoni{display:block;width:38px;height:38px;border-radius:10px;margin:0}
.lvn-puh,.lvn-logo,.lvn-note{display:none}
.lvn-ots{margin:0;font-size:15.5px;line-height:1.25;font-weight:800;letter-spacing:-.012em;color:#002F6C;text-align:center;text-wrap:balance;overflow-wrap:break-word}
.lvn-cjk .lvn-ots{letter-spacing:0;word-break:keep-all;overflow-wrap:anywhere;font-size:14.5px;line-height:1.35;font-weight:700}
.lvn-x{display:inline-flex;align-items:center;justify-content:center;position:relative;width:38px;height:38px;padding:0;border:0;border-radius:999px;background:#EDF3FB;color:#334155;cursor:pointer}
.lvn-x::after{content:"";position:absolute;inset:-5px}
.lvn-x:hover{background:#D5E4F5;color:#0F172A}
.lvn-x:focus-visible{outline:3px solid #002F6C;outline-offset:2px}
.lvn-x svg{width:19px;height:19px}
.lvn-hyodyt{display:grid;grid-template-columns:1fr auto 1fr;gap:6px;margin:8px 2px 0;padding:0;list-style:none}
.lvn-hyodyt li:last-child{justify-self:end}
.lvn-hyodyt li{display:flex;min-width:max-content;align-items:center;gap:4px;margin:0;padding:0;font-size:13.5px;line-height:1.25;font-weight:650;color:#002F6C;white-space:nowrap}
.lvn-hyodyt svg{flex:none;width:16px;height:16px;color:#DB2777}
.lvn-cta{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:44px;margin:9px 0 0;padding:8px 18px;border-radius:999px;background:#DB2777;font-size:16px;font-weight:700;line-height:1.2;text-align:center;color:#fff;text-decoration:none;transition:background .15s}
.lvn-cta:hover{background:#BE185D;color:#fff}
.lvn-cta svg{width:18px;height:18px;flex:none}
.lvn-cta:focus-visible{outline:3px solid #002F6C;outline-offset:3px}
.lvn-leveat .lvn-hyodyt{display:flex;justify-content:space-between}
@media (max-width:639.98px){.lvn-vainteksti .lvn-hyodyt svg{display:none}.lvn-lauseet .lvn-s{display:inline-block}.lvn-pieni .lvn-ots{font-size:14.5px}}
@media (max-width:379.98px){.lvn-yla{grid-template-columns:34px minmax(0,1fr) 34px;gap:6px}.lvn-ikoni,.lvn-x{width:34px;height:34px}.lvn-ots{font-size:14.5px}.lvn-pieni .lvn-ots{font-size:13.5px}.lvn-hyodyt{gap:4px}.lvn-hyodyt li{font-size:12.5px;gap:3px}.lvn-hyodyt svg{width:15px;height:15px}}
@media (min-width:640px){
 .lvn{left:auto;width:424px;padding:16px}
 .lvn-card{max-width:none;margin-top:40px;border-radius:24px;padding:0 20px 15px}
 .lvn-card::before{content:"";position:absolute;inset:0 0 auto;height:112px;border-radius:23px 23px 0 0;background:#D5E4F5}
 .lvn-puh{display:block;position:relative;box-sizing:border-box;width:226px;height:152px;margin:-40px auto 0;overflow:hidden;background:#F1F6FC;border:5px solid #0F2A4D;border-bottom:0;border-radius:28px 28px 0 0}
 .lvn-puh img{display:block;width:100%;height:100%;object-fit:cover;max-width:none}
 .lvn-lahde{position:absolute;right:4px;bottom:3px;padding:1px 5px;border-radius:5px;background:rgba(255,255,255,.88);font-size:10px;line-height:1.35;font-weight:500;color:#334155;white-space:nowrap}
 .lvn-runko{position:relative;padding-top:13px}
 .lvn-yla{grid-template-columns:minmax(0,1fr);justify-items:center;gap:7px}
 .lvn-ikoni{display:none}
 .lvn-logo{display:block;width:auto;height:22px;margin:0}
 .lvn-ots,.lvn-cjk .lvn-ots{font-size:19px}
 .lvn-s{display:inline-block}
 .lvn-pitka.lvn-cjk .lvn-ots{font-size:15.5px}
 .lvn-x{position:absolute;top:-102px;right:-8px;width:40px;height:40px;background:#fff}
 .lvn-hyodyt{gap:8px;margin:10px 0 0}
 .lvn-leveat .lvn-hyodyt{justify-content:space-evenly}
 .lvn-hyodyt li,.lvn-hyodyt li:last-child{justify-self:center}
 .lvn-hyodyt li{flex-direction:column;gap:3px;font-size:14px}
 .lvn-hyodyt svg{width:21px;height:21px}
 .lvn-cta{min-height:46px;margin-top:11px;font-size:17px}
 .lvn-note{display:block;margin:8px 0 0;font-size:13px;line-height:1.35;color:#475569;text-align:center;white-space:nowrap}
}
@media (min-width:640px) and (min-height:1000px){
 .lvn-card::before{height:142px}
 .lvn-puh{width:270px;height:182px}
 .lvn-x{top:-132px}
}
@media (prefers-reduced-motion:reduce){.lvn,.lvn[data-vaisty],.lvn-cta{transition:none}}
`;

/** Edun kuvake: jokainen etu on appin oma näkymä. */
const KUVAKE: Record<Screen, LucideIcon> = {
  now: Sun, near: MapPin, weather: CloudSun, sos: PhoneIcon, routes: Route, ski: Mountain, taxi: Car, carhelp: Wrench,
  outdoors: TreePine, activities: Ticket, events: CalendarDays, aurora: Sun,
};
const CJK = new Set(['ja', 'ko', 'zh-CN']);
const plain = (s: string): string => s.split('|').join('');
const Phr = ({ text }: { text: string }) => <>{text.split('|').map((o, i) => <Fragment key={i}>{i > 0 && <wbr />}{o}</Fragment>)}</>;
/** Otsikko katkeaa ensisijaisesti kysymyksen jälkeen: kumpikin lause on oma lohkonsa. */
const LAUSERAJA = /^(.+?[?？、，])\s*(\S.*)$/;
function Otsikko({ text }: { text: string }) {
  const m = LAUSERAJA.exec(text);
  if (!m) return <Phr text={text} />;
  const eka = m[1].replace(/\|$/, '');
  return <><span className="lvn-s"><Phr text={eka} /></span>{/[？、，]$/.test(eka) ? <wbr /> : ' '}<span className="lvn-s"><Phr text={m[2].replace(/^\|/, '')} /></span></>;
}

/**
 * Kortti ei peitä sivun linkkejä, nappeja eikä kenttiä: kun vieritys pysähtyy ja kortin alle jää jokin niistä,
 * kortti väistyy alas ja palaa, kun paikka on vapaa. offsetTop ja offsetLeft eivät muutu väistön siirrosta, joten paikka on aina tiedossa.
 */
const OHJAIMET = 'a[href],button,input,select,textarea,summary,[role="button"],iframe';
export function useVaisto(ref: RefObject<HTMLDivElement | null>, paalla: boolean): boolean {
  const [vaisty, setVaisty] = useState(true);
  useEffect(() => {
    if (!paalla) return;
    let ajastin = 0;
    const tarkista = () => {
      const k = ref.current, kortti = k?.querySelector<HTMLElement>('.lvn-card');
      if (!k || !kortti) return;
      const v = k.offsetLeft + kortti.offsetLeft, y = k.offsetTop, o = v + kortti.offsetWidth, a = k.offsetTop + kortti.offsetTop + kortti.offsetHeight;
      const edessa = [...document.querySelectorAll<HTMLElement>(OHJAIMET)].some((e) => {
        if (k.contains(e)) return false;
        const r = e.getBoundingClientRect();
        return r.width > 1 && r.height > 1 && r.right > v && r.left < o && r.bottom > y && r.top < a && (e.checkVisibility?.({ visibilityProperty: true, opacityProperty: true }) ?? true);
      });
      // Väistö heti, paluu vasta kun sivu on ollut sekunnin paikallaan. Näin kortti ei hypi ylös ja alas kesken lukemisen.
      if (edessa) setVaisty(true); else ajastin = window.setTimeout(() => setVaisty(false), 900);
    };
    const pian = () => { window.clearTimeout(ajastin); ajastin = window.setTimeout(tarkista, 140); };
    pian();
    window.addEventListener('scroll', pian, { passive: true });
    window.addEventListener('resize', pian);
    document.addEventListener('click', pian);
    return () => { window.clearTimeout(ajastin); window.removeEventListener('scroll', pian); window.removeEventListener('resize', pian); document.removeEventListener('click', pian); };
  }, [ref, paalla]);
  return vaisty;
}

export type NurkkakorttiProps = {
  lang: string; c: Copy; focus: TextFocus; href: string;
  /** Kortti väistää sivun nappeja ja linkkejä (AppPromoNudge). */
  vaisty?: boolean;
  onClose?: () => void; onCta?: () => void; ref?: Ref<HTMLDivElement>;
};

/** Näkymät, joiden kuvassa on kartta: lähdemerkintä kuvan alakulmaan (OpenStreetMap ODbL, LIPAS CC BY 4.0). */
const KARTTA = new Set<Screen>(['routes', 'outdoors']);

export function Nurkkakortti({ lang, c, focus, href, vaisty = false, onClose, onCta, ref }: NurkkakorttiProps) {
  const nakymat = FOCUS_SCREENS[focus].filter((s): s is Exclude<Screen, 'aurora'> => s !== 'aurora');
  const title = c.title[focus];
  const edut = nakymat.map((s) => plain(c.screens[s][0]));
  // Puhelimessa pitkä otsikko mahtuu kahdelle riville pienemmällä koolla, ja pitkät edut mahtuvat samalle riville ilman kuvakkeita.
  const luokat = ['lvn', CJK.has(lang) && 'lvn-cjk', CJK.has(lang) && lang !== 'ko' && plain(title).length > 29 && 'lvn-pitka', plain(title).length > (CJK.has(lang) ? 24 : 49) && 'lvn-pieni',
    plain(title).split(/(?<=[?？!！])\s*/).every((l) => l.length < (CJK.has(lang) ? 17 : 32)) && 'lvn-lauseet',
    edut.join('').length > 35 && 'lvn-vainteksti', (edut.join('').length > 35 || edut.some((e) => e.length > 12)) && 'lvn-leveat'].filter(Boolean).join(' ');
  return (
    <div ref={ref} role="complementary" aria-label={plain(title)} data-vaisty={vaisty ? '' : undefined} className={luokat}>
      <style>{CSS}</style>
      <div className="lvn-card">
        <span className="lvn-puh" aria-hidden>
          <img src={`/images/app-promo/${nakymat[0]}-${lang}-lahi.webp?v=${LAHI_V}`} alt="" width={582} height={396} decoding="async" />
          {KARTTA.has(nakymat[0]) && <span className="lvn-lahde">© OpenStreetMap, LIPAS CC BY 4.0</span>}
        </span>
        <div className="lvn-runko">
          <div className="lvn-yla">
            <img className="lvn-ikoni" src="/lv-app-ikoni.png" alt="" width={38} height={38} decoding="async" />
            <img className="lvn-logo" src="/lv-logo-vaalea.svg" alt="LaplandVibes" width={200} height={24} decoding="async" />
            <p className="lvn-ots"><Otsikko text={title} /></p>
            <button type="button" onClick={onClose} aria-label={c.dismiss} className="lvn-x"><X aria-hidden strokeWidth={2.5} /></button>
          </div>
          <ul className="lvn-hyodyt">
            {nakymat.map((s) => { const Kuvake = KUVAKE[s]; return <li key={s}><Kuvake aria-hidden /><span><Phr text={c.screens[s][0]} /></span></li>; })}
          </ul>
          <a href={href} data-umami-event="app_cta" data-umami-event-surface="promo_nudge" onClick={onCta} className="lvn-cta"><Download aria-hidden />{c.cta}</a>
          <p className="lvn-note">{c.note}</p>
        </div>
      </div>
    </div>
  );
}
