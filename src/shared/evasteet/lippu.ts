/**
 * Evästelippu: kyltti salon juurella ja lippu, joka vedetään salkoon (Vesan hyväksymä versio 2, 23.12.2026 klo 13.35).
 *
 * Kolme kokoa. levea = sivun vasemmassa reunassa on tyhjää, salko on 45 % ikkunan korkeudesta. tiivis = tavallinen tietokone ja
 * tabletti, kortti vasemmassa alakulmassa. puhelin = alareunan laatikko, enintään noin 100 px. Asetukset avautuvat samaan kylttiin.
 *
 * Tavallista DOMia ilman Reactia: haetaan omana pakettinaan vasta, kun lippu näytetään. Sivuston omat tyylit eivät vaikuta (all: revert).
 */
import type { Evasteryhma, Kieli, Valinta } from './asetukset';
import { DT, H, luoKangas, luoPiirto, veto } from './kangas';
import { TEKSTIT } from './tekstit';

export type Nakyma = 'kysymys' | 'asetukset';
export interface LippuTiedot {
  kieli: Kieli;
  /** Evästekäytännön osoite tällä kielellä. */
  kaytanto: string;
  ryhmat: Evasteryhma[];
  nakyma: Nakyma;
  /** Nykyinen valinta, tai null jos kävijä ei ole vastannut. */
  tila: Valinta | null;
  /** Elementti, josta asetukset avattiin. Kohdistus palaa siihen. */
  avaaja?: HTMLElement | null;
  vastaa(valinta: Valinta): void;
  siirry(osoite: string): void;
  suljettiin(): void;
}
export interface Lippu {
  nayta(nakyma: Nakyma, avaaja?: HTMLElement | null): void;
  /** Kieli tai sivu vaihtui. */
  paivita(kieli: Kieli, kaytanto: string): void;
  /** Lippu alas ilman vastausta (kävijä vastasi toisessa välilehdessä). */
  sulje(): void;
  /** Kaikki pois heti. */
  pois(): void;
}

/* Sanaväli: Schibsted Groteskin välilyönti on lihavana vain 0,19 em eli tavallisella näytöllä 3 px, jolloin "Käytämme evästeitä" näytti yhdeltä
   sanalta (Hero 23.12.2026). word-spacing palauttaa normaalin välin, eikä kirjaimia tiivistetä. */
const CSS = `
.lvl{position:fixed;left:0;bottom:0;width:0;height:0;z-index:9999;font-family:"Schibsted Grotesk",system-ui,sans-serif;font-size:16px;font-weight:400;font-style:normal;line-height:1.4;color:#0F172A;letter-spacing:0;word-spacing:0;text-align:left;text-transform:none;text-shadow:none;white-space:normal}
.lvl:lang(ja){font-family:"Schibsted Grotesk","Hiragino Sans","Yu Gothic UI",Meiryo,"Noto Sans JP",sans-serif}
.lvl:lang(ko){font-family:"Schibsted Grotesk","Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif}
.lvl:lang(zh){font-family:"Schibsted Grotesk","PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif}
.lvl :not(:where(svg,svg *)){all:revert;box-sizing:border-box}
.lvl .lvl-ala{position:absolute;pointer-events:none;width:0}
.lvl .lvl-salko{position:absolute;bottom:0;left:0;height:100%;filter:drop-shadow(-.7px 0 .4px rgba(0,33,77,.4)) drop-shadow(1px 0 1px rgba(0,33,77,.18))}
.lvl .lvl-salko i{position:absolute;inset:0;background:linear-gradient(90deg,#7D90AC 0,#C2CDDC 13%,#F6F8FB 32%,#FFF 46%,#D3DCE7 74%,#7B8EA8 100%);clip-path:polygon(18% 0,82% 0,100% 100%,0 100%)}
.lvl .lvl-nuppi{position:absolute;left:50%;border-radius:50%;background:radial-gradient(circle at 35% 28%,#FFF8E0 0,#F1CB67 30%,#BC8522 74%,#8C5F14 100%);box-shadow:0 1px 3px rgba(0,33,77,.35)}
.lvl .lvl-naru{position:absolute;left:0;bottom:0;overflow:visible;pointer-events:none;max-width:none}
.lvl .lvl-kangas{position:absolute;left:0;top:0;max-width:none;pointer-events:none;will-change:transform;filter:drop-shadow(0 1px 1.5px rgba(0,33,77,.42)) drop-shadow(0 7px 9px rgba(0,33,77,.16))}
.lvl .lvl-jalusta{position:absolute;bottom:0;left:-60px;pointer-events:none}
.lvl .lvl-jalusta svg{display:block;max-width:none}
.lvl .lvl-pidin{position:absolute;height:9px;border-radius:2px;background:linear-gradient(#F4F7FB,#A7B5C8 55%,#7D8DA4);box-shadow:0 1px 2px rgba(0,33,77,.35)}
.lvl .lvl-kyltti{position:fixed;background:#fff;border:1px solid #9DB4D2;border-radius:14px;box-shadow:0 1px 0 #fff inset,0 2px 4px rgba(0,33,77,.14),0 14px 30px -8px rgba(0,33,77,.32)}
.lvl .lvl-nakyma{padding:13px 12px 8px}
.lvl .lvl-nakyma[hidden]{display:none}
.lvl .lvl-ots{margin:0;font-size:17px;line-height:1.25;font-weight:800;letter-spacing:0;word-spacing:.1em;color:#002F6C;font-family:inherit;outline:0}
.lvl:is(:lang(ja),:lang(ko),:lang(zh)) .lvl-ots{font-weight:700}
.lvl .lvl-napit{display:grid;grid-template-columns:minmax(max-content,1fr) minmax(max-content,1fr);gap:8px;margin-top:9px}
.lvl .lvl-nappi{min-height:44px;min-width:0;border-radius:999px;border:2px solid #002F6C;font-family:inherit;font-weight:700;font-size:14.5px;line-height:1.15;word-spacing:.06em;cursor:pointer;padding:0 8px;margin:0;white-space:nowrap;transition:background .15s,transform .12s;touch-action:manipulation}
.lvl .lvl-nappi:active{transform:scale(.97)}
.lvl .lvl-ei{background:#fff;color:#002F6C}
.lvl .lvl-ei:hover{background:#E6EEFA}
.lvl .lvl-joo{background:#002F6C;color:#fff}
.lvl .lvl-joo:hover{background:#0A4590}
.lvl .lvl-vain,.lvl .lvl-a{position:relative;display:inline-block;margin:0;padding:5px 0;border:0;background:none;font-family:inherit;font-size:14px;line-height:18px;font-weight:600;word-spacing:.06em;color:#002F6C;text-decoration:underline;text-underline-offset:3px;cursor:pointer;touch-action:manipulation}
.lvl .lvl-vain{margin-top:3px}
.lvl .lvl-vain::after{content:"";position:absolute;inset:-1px -10px -8px}
.lvl .lvl-vain:hover,.lvl .lvl-a:hover{color:#0A4590;text-decoration-thickness:2px}
.lvl .lvl-nappi:focus-visible,.lvl .lvl-kytkin:focus-visible{outline:3px solid #DB2777;outline-offset:2px}
.lvl .lvl-vain:focus-visible,.lvl .lvl-a:focus-visible{outline:3px solid #DB2777;outline-offset:1px;border-radius:4px}
.lvl .lvl-lista{margin-top:7px}
.lvl .lvl-rivi{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;column-gap:10px;padding:7px 0;border-top:1px solid #C9D7E8}
.lvl .lvl-rivi:first-child{border-top:0;padding-top:3px}
.lvl label.lvl-rivi{cursor:pointer}
.lvl .lvl-nimi{font-size:15px;line-height:1.3;font-weight:700;word-spacing:.06em;color:#0F172A}
.lvl .lvl-aina{font-size:14px;line-height:1.3;font-weight:500;color:#334155}
.lvl .lvl-lause{grid-column:1/-1;margin-top:2px;font-size:14px;line-height:1.32;font-weight:450;color:#334155;text-wrap:balance}
.lvl .lvl-kytkin{appearance:none;-webkit-appearance:none;position:relative;width:44px;height:26px;margin:0;border:0;border-radius:13px;background:#5B6B82;cursor:pointer;transition:background .16s}
.lvl .lvl-kytkin::before{content:"";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.3);transition:transform .16s}
.lvl .lvl-kytkin:checked{background:#002F6C}
.lvl .lvl-kytkin:checked::before{transform:translateX(18px)}
.lvl .lvl-loppu{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:4px;padding-bottom:5px}
.lvl .lvl-loppu .lvl-nappi{min-width:76px;padding:0 16px}
.lvl .lvl-loppu .lvl-a{text-align:right;letter-spacing:-.01em}
.lvl .lvl-nayttamo{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#C9DCF2 0,#E3EDF9 58%,#F6F9FD 100%);border-right:1px solid #C4D3E6}
.lvl .lvl-lumi{position:absolute;left:0;right:0;bottom:0;width:100%;max-width:none}
.lvl[data-koko=tiivis] .lvl-nayttamo{width:92px;border-radius:13px 0 0 13px}
.lvl[data-koko=tiivis] .lvl-lumi{clip-path:inset(0 round 0 0 0 13px)}
.lvl[data-koko=tiivis] .lvl-nakyma{margin-left:92px;padding:10px 12px 5px}
.lvl[data-koko=tiivis] .lvl-napit{margin-top:7px}
.lvl[data-koko=tiivis] .lvl-vain{margin-top:1px;padding:4px 0}
.lvl[data-koko=puhelin] .lvl-kyltti{border-width:1px 0 0;border-radius:16px 16px 0 0;box-shadow:0 -8px 28px rgba(0,33,77,.22)}
.lvl[data-koko=puhelin] .lvl-nayttamo{width:var(--lava);border-radius:16px 0 0 0}
.lvl[data-koko=puhelin] .lvl-nakyma{margin-left:var(--lava);padding:5px 12px calc(2px + env(safe-area-inset-bottom)) 11px}
.lvl[data-koko=puhelin] .lvl-ots{font-size:15.5px;line-height:18px}
.lvl[data-koko=puhelin] .lvl-napit{margin-top:5px}
.lvl[data-koko=puhelin] .lvl-vain{margin-top:0;padding:3px 0}
.lvl[data-koko=puhelin] .lvl-as{padding-top:10px;padding-bottom:calc(6px + env(safe-area-inset-bottom))}
@media(max-height:340px){.lvl .lvl-as{max-height:calc(100vh - 14px);overflow-y:auto}}
@media(forced-colors:active){.lvl .lvl-kytkin{border:2px solid ButtonText;forced-color-adjust:none}}
html[data-lv-lippu] body{padding-bottom:var(--lv-lippu-korkeus)}
@media print{.lvl{display:none}}
`;

function el<K extends keyof HTMLElementTagNameMap>(tagi: K, luokka: string, ...lapset: (Node | string)[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tagi);
  e.className = luokka;
  e.append(...lapset);
  return e;
}
const raj = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const pehmea = (x: number) => 1 - Math.pow(1 - raj(x), 3);

/** Leveän ruudun kyltti on 264 px. Se vaatii tyhjää tilaa kyltin, salon ja reunan verran. */
const KYLTTI = 264, REUNA = 26, SALOSTA = 16;
const OSUUS = 0.45; // salon korkeus ikkunan korkeudesta

/** Sivun vapaa vasen reuna: vasemmanpuoleisin teksti tai nappi, joka voi osua lipun kohdalle. */
function vapaaReuna(salko: number): number {
  const vasen: number[] = [];
  document.querySelectorAll('h1,h2,h3,p,a,button,input,select').forEach((e) => {
    if (e.closest('.lvl,header,[role=banner]')) return;
    const r = e.getBoundingClientRect();
    if (r.width < 8 || r.height < 8 || r.left < 4 || r.left > innerWidth / 2 || !e.textContent?.trim()) return;
    if (r.bottom + scrollY < innerHeight - salko - 40) return; // sivun yläosa ei koskaan vieritä lipun korkeudelle
    vasen.push(r.left);
  });
  vasen.sort((a, b) => a - b);
  // Sisältö on vähintään 1280 px leveä, vaikka alempi osa sivusta ei olisi vielä latautunut.
  const sailio = Math.max(0, (document.documentElement.clientWidth - 1280) / 2);
  return vasen.length ? Math.min(vasen[Math.floor(vasen.length * 0.01)], sailio) : 0;
}

interface Mitat { koko: 'levea' | 'tiivis' | 'puhelin'; lippu: number; salko: number; x: number; lava: number; /** Vapaa tila sivun vasemmassa reunassa. */ vapaa: number }
function mitoita(): Mitat {
  const vw = document.documentElement.clientWidth, vh = innerHeight;
  if (vw < 640) return vw < 380 ? { koko: 'puhelin', lippu: 19.5, salko: 0, x: 7, lava: 44, vapaa: 0 } : { koko: 'puhelin', lippu: 22.5, salko: 0, x: 10, lava: 57, vapaa: 0 };
  const salko = Math.min(720, Math.max(vh * OSUUS, Math.min(390, vh * 0.6)));
  const reuna = vh >= 680 ? vapaaReuna(salko) : 0;
  if (reuna >= REUNA + SALOSTA + KYLTTI + 4) return { koko: 'levea', lippu: salko / 4.5, salko, x: Math.max(REUNA, Math.round((reuna - KYLTTI - SALOSTA) / 2)), lava: 0, vapaa: reuna };
  return { koko: 'tiivis', lippu: 27, salko: 0, x: 19, lava: 92, vapaa: reuna };
}

const lumi = (korkeus: number) => `<svg class="lvl-lumi" viewBox="0 0 120 22" preserveAspectRatio="none" height="${korkeus}"><path d="M0 22V12C18 5 30 6 46 9s34 8 50 5 18-4 24-4v12z" fill="#fff"/><path d="M0 12C18 5 30 6 46 9s34 8 50 5 18-4 24-4" fill="none" stroke="#B4C7E0" stroke-width="1"/></svg>`;
/** Sinkitty holkki, betonijalka ja lumi. d = holkin puolikas leveys. */
const jalusta = (d: number) => `<svg width="190" height="62" viewBox="0 0 190 62"><defs>
<linearGradient id="lvlt" x1="0" x2="1"><stop offset="0" stop-color="#7C8BA1"/><stop offset=".32" stop-color="#EDF2F8"/><stop offset=".55" stop-color="#C6D0DD"/><stop offset="1" stop-color="#66758C"/></linearGradient>
<linearGradient id="lvlb" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#D3DAE3"/><stop offset="1" stop-color="#8D9BAE"/></linearGradient>
<linearGradient id="lvll" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#DCE7F4"/></linearGradient></defs>
<path d="M38 60l5-20q1-3 4-3h26q3 0 4 3l5 20z" fill="url(#lvlb)"/>
<rect x="${60 - d}" y="4" width="${d * 2}" height="37" rx="2" fill="url(#lvlt)"/><rect x="${57 - d}" y="35" width="${d * 2 + 6}" height="5" rx="1.5" fill="url(#lvlt)"/>
<circle cx="60" cy="13" r="1.8" fill="#4B5A70"/><circle cx="60" cy="27" r="1.8" fill="#4B5A70"/>
<path d="M0 62C14 60 22 49 40 48c13-1 18 5 32 5 18 0 26-7 46-5 26 2 44 12 72 14z" fill="url(#lvll)"/>
<path d="M0 62C14 60 22 49 40 48c13-1 18 5 32 5 18 0 26-7 46-5 26 2 44 12 72 14" fill="none" stroke="#A9BDD8" stroke-width="1.2"/></svg>`;

export function nostaLippu(o: LippuTiedot): Lippu {
  let { kieli, kaytanto, nakyma } = o;
  let avaaja = o.avaaja ?? null;
  let loppu = false;
  const valinta: Valinta = {};
  for (const r of o.ryhmat) valinta[r.tunnus] = !!o.tila?.[r.tunnus];
  const kaikki = (paalla: boolean): Valinta => Object.fromEntries(o.ryhmat.map((r) => [r.tunnus, paalla]));

  if (!document.getElementById('lvl-tyyli')) {
    const tyyli = document.createElement('style');
    tyyli.id = 'lvl-tyyli';
    tyyli.textContent = CSS;
    document.head.append(tyyli);
  }

  /* ── Kyltti: kysymys ja asetukset ── */
  function teeKyltti(koko: Mitat['koko']) {
    const T = TEKSTIT[kieli];
    const nappi = (teko: string, luokka: string, teksti: string) => { const b = el('button', luokka, teksti); b.type = 'button'; b.dataset.t = teko; return b; };
    const alku = el('div', 'lvl-nakyma lvl-alku', el('h2', 'lvl-ots', T.otsikko),
      el('div', 'lvl-napit', nappi('kaikki', 'lvl-nappi lvl-joo', T.hyvaksy), nappi('asetukset', 'lvl-nappi lvl-ei', T.asetukset)),
      nappi('vain', 'lvl-vain', T.vainValttamattomat));
    const lista = el('div', 'lvl-lista', el('div', 'lvl-rivi', el('span', 'lvl-nimi', T.valttamattomat), el('span', 'lvl-aina', T.ainaPaalla), el('span', 'lvl-lause', T.valttamattomatLause)));
    for (const r of o.ryhmat) {
      const oma = r.tunnus === 'analytics' ? [T.kavijamittaus, T.kavijamittausLause] : r.tunnus === 'marketing' ? [T.markkinointi, T.markkinointiLause] : [r.tunnus, ''];
      const nimi = el('span', 'lvl-nimi', r.nimi?.[kieli] ?? oma[0]), lause = el('span', 'lvl-lause', r.selitys?.[kieli] ?? oma[1]), kytkin = el('input', 'lvl-kytkin');
      nimi.id = `lvl-n-${r.tunnus}`;
      lause.id = `lvl-l-${r.tunnus}`;
      kytkin.type = 'checkbox';
      kytkin.checked = valinta[r.tunnus];
      kytkin.dataset.t = `kytkin-${r.tunnus}`;
      kytkin.setAttribute('role', 'switch');
      kytkin.setAttribute('aria-labelledby', nimi.id);
      kytkin.setAttribute('aria-describedby', lause.id);
      kytkin.addEventListener('change', () => { valinta[r.tunnus] = kytkin.checked; });
      lista.append(el('label', 'lvl-rivi', nimi, kytkin, lause));
    }
    const linkki = el('a', 'lvl-a', T.evastekaytanto);
    linkki.href = kaytanto;
    linkki.dataset.t = 'kaytanto';
    const as = el('div', 'lvl-nakyma lvl-as', el('h2', 'lvl-ots', T.asetustenOtsikko), lista, el('div', 'lvl-loppu', nappi('tallenna', 'lvl-nappi lvl-joo', T.tallenna), linkki));
    const [otsikko1, otsikko2] = [alku, as].map((n) => n.firstElementChild as HTMLElement);
    otsikko1.id = 'lvl-o1';
    otsikko2.id = 'lvl-o2';
    otsikko2.tabIndex = -1;
    otsikko2.dataset.t = 'otsikko';
    const kyltti = el('div', 'lvl-kyltti', alku, as);
    kyltti.setAttribute('role', 'dialog');
    kyltti.dataset.lvCookie = koko === 'puhelin' ? 'sheet' : 'card';
    kyltti.dataset.lvCookiePrompt = 'true'; // uutiskirjeikkuna odottaa, kunnes tätä ei ole (NewsletterPopup.tsx)

    // Sovelluskortti (AppPromo.tsx) odottaa niin kauan kuin sivulla on aria-modal-ikkuna. Kyltti ei ole modaali, joten merkki on piilossa.
    const odota = el('i', 'lvl-odota');
    odota.hidden = true;
    odota.setAttribute('role', 'dialog');
    odota.setAttribute('aria-modal', 'true');
    kyltti.append(odota);

    const nayta = (n: Nakyma, kohdistus: HTMLElement | null, liiku = true) => {
      const uusi = n === 'asetukset' ? as : alku, vanha = n === 'asetukset' ? alku : as, h0 = vanha.offsetHeight, vaihtuu = uusi.hidden;
      alku.hidden = n === 'asetukset';
      as.hidden = n !== 'asetukset';
      kyltti.setAttribute('aria-labelledby', n === 'asetukset' ? 'lvl-o2' : 'lvl-o1');
      if (liiku && vaihtuu && !matchMedia('(prefers-reduced-motion: reduce)').matches) uusi.animate?.([{ height: `${h0}px`, overflow: 'hidden' }, { height: `${uusi.offsetHeight}px`, overflow: 'hidden' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
      kohdistus?.focus({ preventScroll: true });
    };
    kyltti.addEventListener('click', (e) => {
      const teko = (e.target as Element).closest<HTMLElement>('[data-t]')?.dataset.t;
      if (teko === 'asetukset') vaihda('asetukset');
      else if (teko === 'kaikki' || teko === 'vain') vastaa(kaikki(teko === 'kaikki'));
      else if (teko === 'tallenna') vastaa({ ...valinta });
      else if (teko === 'kaytanto' && !e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) { e.preventDefault(); o.siirry(kaytanto); }
    });
    kyltti.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || nakyma !== 'asetukset') return;
      e.preventDefault();
      e.stopPropagation();
      if (o.tila) sulje(); else vaihda('kysymys');
    });
    return { kyltti, nayta };
  }

  /* Puhelimella kysymys on koko alareunan levyinen. Sivuston oma alareunan palkki (esim. varausnappi) nousee sen yläpuolelle, kun sen
     tyylissä on bottom: var(--lv-lippu-korkeus, 0px), ja sivun viimeisetkin linkit saa vieritettyä näkyviin. */
  function varaaTila(korkeus: number) {
    const h = document.documentElement;
    if (korkeus) { h.style.setProperty('--lv-lippu-korkeus', `${korkeus}px`); h.dataset.lvLippu = 'auki'; } else { h.style.removeProperty('--lv-lippu-korkeus'); delete h.dataset.lvLippu; }
  }

  /* ── Salko, naru ja kangas ── */
  function rakenna(ylhaalla: boolean) {
    const M = mitoita(), LEVEA = M.koko === 'levea', PUHELIN = M.koko === 'puhelin';
    const vahennetty = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const juuri = el('div', 'lvl'), ala = el('div', 'lvl-ala'), { kyltti, nayta } = teeKyltti(M.koko);
    juuri.dataset.koko = M.koko;
    juuri.lang = kieli;
    ala.setAttribute('aria-hidden', 'true');
    juuri.append(kyltti);
    document.body.prepend(juuri);
    nayta('kysymys', null, false); // salon mitat otetaan aina kysymyksen korkeudesta
    let salko = M.salko;
    if (LEVEA) {
      Object.assign(kyltti.style, { left: `${M.x + SALOSTA}px`, bottom: '46px', width: `${KYLTTI}px` });
      Object.assign(ala.style, { left: `${M.x}px`, bottom: '0' });
      kyltti.before(ala);
    } else {
      const lava = el('div', 'lvl-nayttamo', ala);
      lava.setAttribute('aria-hidden', 'true');
      lava.insertAdjacentHTML('beforeend', lumi(PUHELIN ? 14 : 20));
      kyltti.prepend(lava);
      if (PUHELIN) { juuri.style.setProperty('--lava', `${M.lava}px`); Object.assign(kyltti.style, { left: '0', right: '0', bottom: '0' }); }
      else Object.assign(kyltti.style, { left: '16px', bottom: '12px', width: `min(358px, 100vw - 32px)` });
      salko = kyltti.offsetHeight - (PUHELIN ? 7 : 3);
      Object.assign(ala.style, { left: `${M.x}px`, bottom: PUHELIN ? '5px' : '8px' });
    }
    ala.style.height = `${salko}px`;
    const korkeus = kyltti.offsetHeight, U = M.lippu / H;
    if (PUHELIN) varaaTila(korkeus);
    const D0 = LEVEA ? Math.max(7.5, salko * 0.0138) : PUHELIN ? 3.4 : 4.4; // salon paksuus juurella
    const nup = LEVEA ? D0 * 1.6 : D0 * 1.75;
    const nuppi = el('b', 'lvl-nuppi'), tanko = el('div', 'lvl-salko', el('i', ''), nuppi);
    Object.assign(tanko.style, { width: `${D0}px`, left: `${-D0 / 2}px` });
    Object.assign(nuppi.style, { width: `${nup}px`, height: `${nup}px`, marginLeft: `${-nup / 2}px`, top: `${-nup * 0.82}px` });

    // naru: kaksi säiettä nupin alta knaapiin
    const naruX = D0 * 0.5 + (LEVEA ? 2.4 : 1.1), knaapi = LEVEA ? 46 + korkeus * 0.52 : salko * 0.16;
    ala.append(tanko);
    ala.insertAdjacentHTML('beforeend', `<svg class="lvl-naru" width="30" height="${salko}"><g fill="none" stroke="#5E708A" stroke-width="${LEVEA ? 1.1 : 0.6}" stroke-linecap="round"><path/><path stroke="#8596AE"/></g>${LEVEA ? `<path d="M${D0 / 2 - 1} ${salko - knaapi}h4.5m-2 -6v12" stroke="#55657D" stroke-width="2.4" stroke-linecap="round" fill="none"/>` : ''}</svg>`);
    const saie = ala.querySelectorAll('.lvl-naru g path');
    const pitimet: HTMLElement[] = [];
    if (LEVEA) {
      const jalka = el('div', 'lvl-jalusta');
      jalka.innerHTML = jalusta(D0 / 2 + 2.4);
      ala.append(jalka);
      for (const osa of [0.2, 0.8]) {
        const p = el('i', 'lvl-pidin');
        Object.assign(p.style, { left: `${-D0 / 2 - 2}px`, width: `${SALOSTA + D0 / 2 + 5}px`, bottom: `${46 + korkeus * (1 - osa) - 5}px` });
        ala.append(p);
        pitimet.push(p);
      }
    }

    // kangas
    const SK = Math.max(2, Math.min(4, Math.round((window.devicePixelRatio || 1) * (U < 5 ? 1.5 : 1)))), ALAX = 1.6, ALAY = 3;
    const cv = el('canvas', 'lvl-kangas');
    cv.width = Math.ceil(22.4 * U * SK);
    cv.height = Math.ceil(27 * U * SK);
    Object.assign(cv.style, { width: `${cv.width / SK}px`, height: `${cv.height / SK}px` });
    ala.append(cv);
    const c = cv.getContext('2d'), piirto = luoPiirto(cv.width, cv.height), kuva = new ImageData(piirto.kuva, cv.width, cv.height);
    const YLA = salko / U - (LEVEA ? 1.1 : 0.9), ALKU = (LEVEA ? 46 + korkeus + 12 : PUHELIN ? 10 : 16) / U + 5 * H / 15 + 0.35;
    const kangas = luoKangas({ rako: (naruX + (LEVEA ? 1.8 : 0.6)) / U });

    // aikajana sekunteina
    const matka = YLA - ALKU, VEDOT = matka * U > 260 ? 6 : 5, ALOITUS = 0.75, KESTO = LEVEA ? Math.min(3.3, Math.max(2.9, matka * U / 110)) : 2.9;
    let t = 0, simuloitu = 0, raf = 0, ed = 0, hitaita = 0, valmis = false, lasku = -1, laskuYla = 0, ylaNyt = ALKU, purettu = false, naruTila = '';

    function simuloi(s: number) { // s = sekuntia noston alusta
      const a = kangas.aset;
      if (lasku >= 0) {
        let x = raj((t - lasku) / 1.4);
        x = x * x * (3 - 2 * x);
        ylaNyt = laskuYla + (ALKU - laskuYla) * x;
        a.ohjaus = 34;
        kangas.askel(ylaNyt, 1 - 0.55 * x);
        return;
      }
      ylaNyt = ALKU + matka * veto(s / KESTO, VEDOT);
      const b = raj((s - KESTO + 0.5) / 0.4) * raj((KESTO + 1.6 - s) / 0.8);
      a.ohjaus = 34 + 150 * b;
      a.oikaisu = b;
      a.aalto = 0.6 - 0.12 * raj((s - KESTO - 1) / 2);
      kangas.askel(ylaNyt, Math.min(1, Math.max(0.1, (s - 0.25) / (KESTO * 0.82))));
    }
    function piirraNaru(s: number) {
      const nosto = lasku >= 0 || (s > 0 && s < KESTO), hei = nosto ? Math.sin(s / KESTO * VEDOT * Math.PI * 2) * (LEVEA ? 4 : 1.4) + 2 : 0.6, uusi = hei.toFixed(1);
      if (uusi === naruTila) return;
      naruTila = uusi;
      const ylos = 3, alas = salko - (LEVEA ? knaapi : 3);
      saie[0].setAttribute('d', `M${naruX} ${ylos}V${alas}`);
      saie[1].setAttribute('d', `M${naruX - 0.4} ${ylos}Q${naruX + 1.4 + Math.abs(hei) * 1.6} ${(ylos + alas) / 2} ${naruX} ${alas}`);
    }
    function kuvaa() { // salko ja jalusta nousevat ensin, kyltti on paikallaan heti
      const e = pehmea(t / 0.5), mitta = U * SK, d = piirto.piirra(kangas.P, mitta, ALAX * mitta, (ylaNyt + ALAY) * mitta);
      if (LEVEA) ala.style.transform = e < 1 ? `translateY(${(1 - e) * 100}%)` : '';
      piirraNaru(t - ALOITUS);
      if (d[2] > d[0] && d[3] > d[1]) c?.putImageData(kuva, 0, 0, d[0], d[1], d[2] - d[0], d[3] - d[1]);
      cv.style.transform = `translate3d(${-ALAX * U}px,${salko - (ylaNyt + ALAY) * U}px,0)`;
      if (lasku < 0) return;
      const h = raj((t - lasku - 1.25) / 0.45);
      juuri.style.opacity = String(1 - h);
      if (h >= 1) pura();
    }
    function ruutu(nyt: number) {
      if (purettu) return;
      raf = requestAnimationFrame(ruutu);
      if (!ed) { ed = nyt; return; }
      const dt = nyt - ed;
      if (t > ALOITUS + KESTO + 1.5 && lasku < 0 && dt < 30) return; // liehunta 30 kuvaa sekunnissa
      ed = nyt;
      if (dt > 90) { if (++hitaita >= 6 && lasku < 0) { cancelAnimationFrame(raf); valmiiksi(); return; } } else if (hitaita > 0) hitaita = Math.max(0, hitaita - 0.15); // jatkuvasti hidas laite: lippu heti ylös ja paikalleen
      const askel = Math.min(dt, lasku >= 0 ? 200 : 50) / 1000; // lasku kestää saman ajan myös kuormitetulla koneella
      t += askel;
      const s = t - ALOITUS;
      if (s > 0) {
        simuloitu += askel * (lasku < 0 && s > KESTO + 0.6 ? 0.8 : 1); // noston jälkeen liehunta on rauhallista
        const raja = lasku >= 0 ? 24 : 10;
        let n = 0;
        while (simuloitu >= DT && n < raja) { simuloi(s); simuloitu -= DT; n++; }
        if (n === raja) simuloitu = 0;
      }
      kuvaa();
    }
    function ylos() { // lippu suoraan salon huippuun liehuvaan asentoon
      t = ALOITUS + KESTO + 5;
      ylaNyt = YLA;
      kangas.auki(YLA);
      Object.assign(kangas.aset, { ohjaus: 34, oikaisu: 0, aalto: 0.48 });
      for (let i = 0; i < 70; i++) kangas.askel(YLA, 0.9);
    }
    function valmiiksi() { ylos(); valmis = true; kuvaa(); }
    function kaynnista() { if (valmis || purettu || raf) return; ed = 0; raf = requestAnimationFrame(ruutu); }
    function pysayta() { cancelAnimationFrame(raf); raf = 0; }
    const nakyvyys = () => { if (document.hidden) pysayta(); else kaynnista(); };
    function pura() { if (purettu) return; purettu = true; pysayta(); if (!kyltti.inert) varaaTila(0); document.removeEventListener('visibilitychange', nakyvyys); juuri.remove(); }
    function laske() { // kyltti pois heti, lippu laskeutuu ja salko häipyy
      kyltti.inert = true;
      kyltti.removeAttribute('data-lv-cookie-prompt');
      kyltti.querySelector('.lvl-odota')?.remove();
      varaaTila(0);
      Object.assign(kyltti.style, { transition: 'opacity .22s,transform .3s', pointerEvents: 'none', opacity: '0' });
      if (vahennetty || valmis || !LEVEA) {
        if (!vahennetty) kyltti.style.transform = PUHELIN ? 'translateY(105%)' : 'translateY(8px)';
        Object.assign(juuri.style, { transition: 'opacity .25s', opacity: '0' });
        setTimeout(pura, 320);
        return;
      }
      for (const p of pitimet) Object.assign(p.style, { transition: 'opacity .2s', opacity: '0' });
      lasku = t;
      laskuYla = ylaNyt;
      setTimeout(pura, 4000); // piilossa oleva välilehti ei piirrä, joten purku varmistetaan
    }

    nayta(nakyma, null, false);
    kangas.nippu(ALKU); // nippu asettuu painovoiman mukaan ennen kuin se näkyy
    for (let i = 0; i < 40; i++) kangas.askel(ALKU, 0.05);
    document.addEventListener('visibilitychange', nakyvyys);
    if (vahennetty) valmiiksi(); else { if (ylhaalla) ylos(); kuvaa(); kaynnista(); }
    return { koko: M.koko, oikea: M.x + SALOSTA + KYLTTI, kyltti, nayta, laske, pura };
  }

  let nyt = rakenna(false);
  const kohta = (t: string) => nyt.kyltti.querySelector<HTMLElement>(`[data-t="${t}"]`);

  function vaihda(n: Nakyma) {
    nakyma = n;
    nyt.nayta(n, kohta(n === 'asetukset' ? 'otsikko' : 'asetukset'));
  }
  function uusiksi() { // koko, kieli tai sivu vaihtui: sama näkymä, samat kytkimet ja sama kohdistus, lippu valmiiksi ylhäällä
    const a = document.activeElement as HTMLElement | null, merkki = a && nyt.kyltti.contains(a) ? a.dataset.t : undefined;
    nyt.pura();
    nyt = rakenna(true);
    if (merkki) kohta(merkki)?.focus({ preventScroll: true });
  }
  function lopeta() {
    loppu = true;
    clearTimeout(ajastin);
    clearTimeout(tarkistus);
    removeEventListener('resize', koko);
    o.suljettiin();
  }
  function sulje() {
    if (loppu) return;
    const oli = nyt.kyltti.contains(document.activeElement);
    lopeta();
    nyt.laske();
    if (oli) avaaja?.focus({ preventScroll: true });
  }
  function vastaa(v: Valinta) {
    if (loppu) return;
    sulje();
    o.vastaa(v);
  }

  let ajastin = 0, tarkistus = 0, leveys = innerWidth, korkeus = innerHeight;
  function koko() { // puhelimen osoitepalkin liike ei muuta mitään
    clearTimeout(ajastin);
    ajastin = window.setTimeout(() => {
      if (loppu || (innerWidth === leveys && Math.abs(innerHeight - korkeus) < 130)) return;
      leveys = innerWidth;
      korkeus = innerHeight;
      uusiksi();
    }, 250);
  }
  addEventListener('resize', koko);
  if (nakyma === 'asetukset') kohta('otsikko')?.focus({ preventScroll: true });

  return {
    nayta(n, uusiAvaaja) { avaaja = uusiAvaaja ?? avaaja; vaihda(n); },
    paivita(uusiKieli, uusiKaytanto) {
      const vaihtui = uusiKieli !== kieli;
      kieli = uusiKieli;
      kaytanto = uusiKaytanto;
      if (vaihtui) uusiksi(); else (kohta('kaytanto') as HTMLAnchorElement).href = kaytanto;
      clearTimeout(tarkistus);
      if (nyt.koko === 'levea') tarkistus = window.setTimeout(() => { // uudella sivulla ei ole ehkä tilaa salolle
        const M = mitoita();
        if (M.koko !== 'levea' || M.vapaa < nyt.oikea) uusiksi();
      }, 1200);
    },
    sulje,
    pois() { if (!loppu) lopeta(); nyt.pura(); },
  };
}
