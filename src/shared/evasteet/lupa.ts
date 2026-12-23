/// <reference lib="dom" />
// ^ vite.config.ts tuo tämän tiedoston, ja sen tyyppiasetuksista selaimen kirjasto puuttuu.
import type { Lupa, Valinta } from './asetukset';

/** Palvelun tunnus ja skriptin osoite. Liitännäinen antaa vain ne palvelut, joita sivusto käyttää. */
export interface Palvelu { id: string; src: string }
export interface Skriptiasetukset {
  avain: string;
  ryhmat: string[];
  kysymys: number;
  domain: string;
  omatSivunaytot: boolean;
  palvelut: { ga?: Palvelu; clarity?: Palvelu; meta?: Palvelu; gyg?: Palvelu };
}

/**
 * Evästelupa ja mittausten lataajat. evasteetPlugin.ts kirjoittaa tämän funktion sellaisenaan index.html:n <head>iin, joten se ei
 * saa viitata mihinkään ulkopuoliseen eikä käyttää uudempaa kieltä kuin ES2017.
 *
 * Tallennettu arvo: 'accepted' = kaikki ryhmät, 'declined' = ei yhtään, 'partial:analytics' = vain luetellut. Kaksi ensimmäistä ovat
 * samat kuin vanhassa lipussa, joten jo vastanneelta ei kysytä uudelleen. '@2' lopussa = vastaus kysymyksen versioon 2.
 *
 * Mikään alla olevista palveluista ei lataudu eikä lähetä mitään ennen lupaa. Vain tuotannossa: kehityskone, esikatselut
 * (*.pages.dev), QA-lippu (?w=qa, pois ?w=live) ja automaatioselain ilman lv_measure=1:tä eivät mittaa.
 */
export function lupaskripti(A: Skriptiasetukset): void {
  /* eslint-disable @typescript-eslint/no-explicit-any, prefer-rest-params */
  const w = window as any;
  const odottaa: Record<string, (() => void)[]> = {};
  const ajettu: Record<string, boolean> = {};
  let muisti: string | null = null; // selain voi estää tallennuksen, silloin valinta pätee tällä sivulla
  const SIIVOA = 'lv_lupa_siivoa';

  function tila(): Valinta | null {
    let arvo = muisti;
    try { arvo = localStorage.getItem(A.avain) || muisti; } catch (e) { /* estetty tallennus */ }
    if (!arvo) return null;
    const osat = arvo.split('@');
    if ((Number(osat[1]) || 1) < A.kysymys) return null;
    const luvat = osat[0] === 'accepted' ? A.ryhmat : osat[0].indexOf('partial:') === 0 ? osat[0].slice(8).split(',') : [];
    const t: Valinta = {};
    A.ryhmat.forEach(function (r) { t[r] = luvat.indexOf(r) >= 0; });
    return t;
  }
  function salli(r: string): boolean { const t = tila(); return !!t && !!t[r]; }
  function kun(r: string, aja: () => void): void {
    if (salli(r)) { ajettu[r] = true; aja(); } else (odottaa[r] = odottaa[r] || []).push(aja);
  }
  function kaynnista(): void {
    A.ryhmat.forEach(function (r) {
      if (!salli(r)) return;
      const jono = odottaa[r] || [];
      odottaa[r] = [];
      ajettu[r] = true;
      jono.forEach(function (aja) { aja(); });
    });
  }

  /* Ryhmän omat jäljet tällä domainilla. Muiden domainien evästeitä (esim. getyourguide.com) selain ei anna poistaa täältä. */
  function siivoa(r: string): void {
    const evasteet = r === 'analytics' ? ['_ga', '_gid', '_clck', '_clsk'] : r === 'marketing' ? ['_fbp', '_fbc', 'session_id', 'tpwl_locale', 'tpwl_currency'] : [];
    const alut = r === 'analytics' ? ['_ga_'] : r === 'marketing' ? ['_sp_id.', '_sp_ses.'] : [];
    try {
      document.cookie.split(';').forEach(function (pala) {
        const nimi = pala.split('=')[0].trim();
        if (evasteet.indexOf(nimi) < 0 && !alut.some(function (a) { return nimi.indexOf(a) === 0; })) return;
        const pois = nimi + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/', osat = location.hostname.split('.');
        document.cookie = pois;
        for (let i = 0; i < osat.length - 1; i++) document.cookie = pois + '; domain=.' + osat.slice(i).join('.');
      });
      if (r !== 'marketing') return;
      ['partner_id', 'snowplowOutQueue_sp', '__wlcc'].forEach(function (k) { localStorage.removeItem(k); });
      ['gyg_visitor_id', '__wlft', '__wlrt'].forEach(function (k) { sessionStorage.removeItem(k); });
    } catch (e) { /* estetty tallennus */ }
  }

  function tallenna(valinta: Valinta): boolean {
    const vanha = tila() || {};
    const luvat = A.ryhmat.filter(function (r) { return !!valinta[r]; });
    const suljettiin = A.ryhmat.some(function (r) { return !valinta[r] && (vanha[r] || ajettu[r]); });
    muisti = (luvat.length === A.ryhmat.length ? 'accepted' : luvat.length ? 'partial:' + luvat.join(',') : 'declined') + (A.kysymys > 1 ? '@' + A.kysymys : '');
    try { localStorage.setItem(A.avain, muisti); } catch (e) { /* estetty tallennus */ }
    A.ryhmat.forEach(function (r) { if (!valinta[r]) siivoa(r); });
    if (suljettiin) {
      /* Kerran ladattua skriptiä ei voi pysäyttää, joten sivu ladataan uudelleen. Skripti voi vielä poistuessaan kirjoittaa
         evästeensä, joten siivous tehdään toisen kerran uuden latauksen alussa. */
      try { sessionStorage.setItem(SIIVOA, '1'); } catch (e) { /* estetty tallennus */ }
      setTimeout(function () { location.reload(); }, 350);
    } else kaynnista();
    window.dispatchEvent(new Event('lv-consent-change'));
    return suljettiin;
  }

  try {
    if (sessionStorage.getItem(SIIVOA)) {
      sessionStorage.removeItem(SIIVOA);
      A.ryhmat.forEach(function (r) { if (!salli(r)) siivoa(r); });
    }
  } catch (e) { /* estetty tallennus */ }
  /* Vastaus toisessa välilehdessä käynnistää sallitut ryhmät myös tässä. */
  window.addEventListener('storage', function (e) {
    if (e.key !== A.avain || !e.newValue) return;
    kaynnista();
    window.dispatchEvent(new Event('lv-consent-change'));
  });
  const lupa: Lupa = { tila: tila, salli: salli, kun: kun, tallenna: tallenna };
  w.lvLupa = lupa;

  /* ── Mittaukset ── */
  const host = location.hostname;
  let qa = false;
  try {
    const q = new URLSearchParams(location.search).get('w');
    if (q === 'qa') localStorage.setItem('lv_qa', '1');
    if (q === 'live') { localStorage.removeItem('lv_qa'); localStorage.removeItem('umami.disabled'); }
    qa = localStorage.getItem('lv_qa') === '1' || (navigator.webdriver === true && localStorage.getItem('lv_measure') !== '1');
    if (qa) localStorage.setItem('umami.disabled', '1');
  } catch (e) { /* estetty tallennus */ }
  const mitataan = !qa && host !== 'localhost' && host !== '127.0.0.1' && host !== '[::1]' && host.indexOf('.pages.dev') < 0;

  function lataa(osoite: string, nimi?: string, arvo?: string): void {
    const s = document.createElement('script');
    s.async = true;
    s.src = osoite;
    if (nimi && arvo) s.setAttribute(nimi, arvo);
    document.head.appendChild(s);
  }

  /* Google Analytics 4. gtag()-kutsut jonoutuvat dataLayeriin, ja Google toistaa ne, kun skripti saapuu luvan jälkeen.
     Consent Mode v2: ETA-alueella kaikki neljä ovat oletuksena kiinni, ja lupa avaa vain kävijämittauksen. */
  const GA = A.palvelut.ga;
  if (GA) {
    w.dataLayer = w.dataLayer || [];
    w.gtag = function () { w.dataLayer.push(arguments); };
    w.gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', wait_for_update: 500 });
    if (mitataan) kun('analytics', function () { w.gtag('consent', 'update', { analytics_storage: 'granted' }); });
    w.gtag('js', new Date());
    if (!mitataan) { w['ga-disable-' + GA.id] = true; w.gtag = function () { /* ei mittausta */ }; }
    w.gtag('config', GA.id, { send_page_view: !A.omatSivunaytot, linker: { domains: [
      'laplandvibes.com', 'lapland.blog', 'laplandactivities.fi', 'laplandbars.com', 'laplandcarrental.com', 'laplandchristmas.com', 'laplanddeals.com',
      'laplanddining.com', 'laplandflights.fi', 'laplandfood.com', 'laplandgifts.com', 'laplandhoteldeals.com', 'laplandhuskysafaris.com', 'laplandkids.com',
      'laplandluxuryvillas.com', 'laplandnature.com', 'laplandnightlife.com', 'laplandskiresorts.com', 'laplandsnowmobile.com', 'laplandstays.com',
      'laplandstore.fi', 'laplandtours.online', 'laplandtransport.com', 'laplandvisit.com', 'laplandweddings.fi', 'laplandwellness.com', 'laplandwork.com',
      'stayinlapland.com',
    ] } });
    if (mitataan) kun('analytics', function () { lataa(GA.src); });
  }

  /* Microsoft Clarity: istuntotallennus ja lämpökartat. ad_Storage denied pitää Bingin tunnisteet pois. */
  const CLARITY = A.palvelut.clarity;
  if (CLARITY && mitataan) kun('analytics', function () {
    if (w.clarity) return;
    w.clarity = function () { (w.clarity.q = w.clarity.q || []).push(arguments); };
    w.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
    lataa(CLARITY.src);
  });

  /* Meta-pikseli. autoConfig pois: ei painikkeiden eikä sivun metatietojen keruuta. Sivunvaihdot pikseli laskee itse. */
  const META = A.palvelut.meta;
  if (META && mitataan && (host === A.domain || host === 'www.' + A.domain)) kun('marketing', function () {
    if (w.fbq) return;
    const n: any = w.fbq = w._fbq = function () { if (n.callMethod) n.callMethod.apply(n, arguments); else n.queue.push(arguments); };
    n.push = n;
    n.loaded = true;
    n.version = '2.0';
    n.queue = [];
    lataa(META.src);
    w.fbq('set', 'autoConfig', false, META.id);
    w.fbq('init', META.id);
    w.fbq('track', 'PageView');
  });

  /* GetYourGuiden kumppaniskripti piirtää aktiviteettien ikkunat ja kohdistaa varaukset sivustolle. Ilman lupaa näytetään omat kortit. */
  const GYG = A.palvelut.gyg;
  if (GYG) kun('marketing', function () { lataa(GYG.src, 'data-gyg-partner-id', GYG.id); });
}
