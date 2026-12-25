/**
 * Verkoston appimainos — shared/appPromo/. Kanoninen lv-opsissa; jokaisella sivustolla tavu tavulta sama vendoroitu
 * kopio src/shared/appPromo/ (gate:apppromo-kopiot). Sivuston oma src/components/AppPromo.tsx on ohut kääre, joka
 * valitsee aiheen (focus) — sivustokohtainen koodi kuuluu sinne, ei tähän tiedostoon.
 *
 *  AppPromoHero   etusivun kiinteä lohko.
 *  AppPromoNudge  muualla: ilmestyy vasta kun lukija on sitoutunut (puolet sivusta, 45 s tai osoitin kohti välilehtipalkkia),
 *                 kerran per kävijä, alanurkkaan ankkuroituna. 🔴 Ei välisivua: Google rankaisee mobiilisivua, jonka sisällön
 *                 ponnahdus peittää saapuessa, ja hakuliikenne on verkoston moottori (Vesa 1.8.2026 pyysi ponnahdusta joka
 *                 sivulle, sopi tähän).
 *
 * ── TAITTO (Vesa 1.10.2026: "tilaa ei käytetä tarpeeksi hyödyksi ja ei ole mietitty miksi mikäkin on ja missä") ──
 * Jokainen hyöty on appin oikea näkymä: otsake = appin välilehden nimi, rivi = mitä siellä on, linkki = syvälinkki juuri
 * siihen näkymään (oma Umami-pinta promo_<näkymä>, eli klikit mittautuvat hyödyittäin).
 *
 * 🔴🔴 KORTIN LEVEYS RATKAISEE, EI IKKUNAN (Vesa 4.10.2026 stayinlaplandilla ~2560 px:n näytöllä: *"tuo qr koodi ei ole
 * tasapainossa ja aivan liian pienellä … kasvattaa puhelimien näyttöjä jotta niiden kuvien navit näkyisi"* ja *"vieläkään
 * ole optimoinut mainosta joka näytölle"*). Kortti istuu sivustoilla eri levyisissä konteissa (max-w-5xl hubilla ja
 * blogissa, 7xl muualla), joten ikkunan leveys ei kertonut, paljonko tilaa kortissa on: 900 px:n ikkunassa näkymät olivat
 * 251 × 290 -laatikoita ja 1216 px:n kortissa 592 px näkymiä + 510 px:n palsta, jonka alaosa oli tyhjä. Nyt .lvap on
 * container-kysely (container-type: inline-size) ja jokainen raja on kortin leveys.
 *  - Näkymä on KOKO appiruutu kuvasuhteessaan 480 × 1039 puhelinkehyksessä, myös appin alapalkki (Etusivu, Lähellä …).
 *    Ennen kuva rajattiin kiinteään korkeuteen (184 × 360) ja alaosa häivytettiin, joten alapalkki ei näkynyt millään leveydellä.
 *  - kortti < 560 px (puhelin): ensimmäinen näkymä ja kolme hyötyä sen vieressä pystykeskitettynä, nappi koko leveydeltä.
 *    Näkymän leveys = kortti − 212 px (hyödyille jää ≥ 156 px), 96–176 px; alle 320 px:n kortissa 84–120 px.
 *  - kortti 560–899 px (tabletti, kapea ikkuna): kolme näkymää rinnakkain, enintään 224 px, reunat tekstin linjassa;
 *    nappi vasemmalla ja QR-paneeli oikealla (alle 720 px:n kortissa QR:n teksti alla, muuten vieressä).
 *  - kortti ≥ 900 px (tietokone): logo ja otsikko koko kortin levyisinä (Vesa 3.10.: *"ihan kauhea"*, kun otsikko oli
 *    318 px:n palstassa neljällä rivillä), alla vasen palsta ja kolme näkymää. Näkymä = (kortti − 492 px) / 3, 150–224 px,
 *    joten palstalle jää ≥ 340 px. Palstan kolme osaa jaetaan näkymien korkeudelle: ingressi ylös, nappi keskelle,
 *    QR-paneeli alas näkymien kuvatekstien linjaan (ei enää tyhjää aluetta pienen QR:n alla).
 *  - QR omana paneelinaan (koodi 104–152 px + "Skannaa ja avaa puhelimessa" vieressä); oli 96 px ja 11 px:n teksti.
 *  - Otsikko katkeaa ensisijaisesti kysymyksen jälkeen (Lauseet: kumpikin lause oma inline-block), ei keskeltä lausetta.
 *  - QR vain hiiriruudulla (pointer: fine) ja vähintään 560 px:n kortissa: Vesan ~720 px:n selainpaneeli saa sen yhä
 *    (3.8.2026), mutta kosketustabletti ei, koska appi avautuu tabletilla suoraan (appin deviceTarget.ts päästää tabletit).
 *  - Nurkkakortti (AppPromoNudge, Vesa 4.10.2026 laplanddealsilla: *"itse laplandvibes app on liian pienellä suhteessa
 *    muihin fontteihin … jotenkin tosi epäselvä eikä kuva näy"*). Mitattu: kuva oli 64 × 88 px:n pala näkymän yläreunasta
 *    (appin välilehtinapit, joista ei erottanut mitään) ja sanamerkki 16 px, kortin pienin teksti 24 px:n otsikon rinnalla.
 *    Nyt koko appinäkymä samassa puhelinkehyksessä kuin lohkossa (alapalkki näkyy), 84 px puhelimella ja 116 px
 *    leveämmällä; sanamerkki 24 / 30 px eli otsikkoa (19 / 22 px) suurempi; 640 px:stä alkaen otsikon alla aiheen kolme
 *    näkymää nimeltä (mitä appissa on), ja nappi samassa palstassa. Sulje-nappi kortin kulmassa, logo väistää sitä.
 *    Alle 360 px:n näytöllä näkymä 64 px, sanamerkki 20 px ja asennusrivi pois: 320 px:llä sanamerkki rivittyi
 *    ("…VIBES / APP") ja kortti vei 42 % ruudusta (mitattu 4.10. 320 × 640).
 *  - Yhden näkymän yksiköt (laplandvisitin aurora/emergency): kuva ja QR sivupalstassa vasta 680 px:n kortista (560 px:llä
 *    otsikko jäi kolmelle riville). 🔴 Puhelinkomponentin inline-tyyli display:block ohitti piilotussäännön, joten näissä
 *    yksiköissä sama näkymä näkyi tabletilla ja tietokoneella KAHDESTI (mitattu livenä 4.10.) — inline-tyyli poistettu.
 *
 * Poistettu tietoisesti: UUTTA-pilleri (harvennettu versaali, eikä appi ole enää uusi), 2×2-luvut 31/211/105/478 (appin
 * varastolukuja, joista rinteet ja hissit eivät kuulu kelkka- tai majoitussivulle; luku näkyy nyt vain siellä missä se
 * kertoo jotain: hiihtoaiheen rivillä), 7 kohdan yleislista ja vihreä "Ota koko pohjoinen taskuusi" -rivi.
 * "Everything Lapland." kulkee logon mukana englanniksi, suomeksi hyväksytty muoto "Kaikki Lapista." (brändiohje §1, Hero
 * 23.12.2026). Muita käännöksiä iskulauseesta ei tehdä. Otsikko on kokonaan sivun kielellä. Logo on virallinen tiedosto
 * public/lv-logo-tumma.svg (Shared\brandi\logo-tummalle.svg) ja fontti sivuston oma (--font-body).
 *
 * 🔴 TYYLIT OVAT TÄSSÄ TIEDOSTOSSA, EI TAILWINDISSA. Kortti renderöidään 28 sivustolla, joista neljä on Tailwind v3:lla
 * (pointer-fine-varianttia ei ole), ja jaettujen kansioiden arbitrary-luokat ovat jääneet emittoimatta ennenkin (26.7.2026).
 * Kortti ei lue yhdenkään sivuston tokeneita, fontteja eikä utilityjä — siksi se ei voi rikkoutua sivustoittain
 * (kids ja gifts julkaisivat 2.8. värittömän napin, koska --color-vibe-pink puuttui niiltä). Luokat lvap-etuliitteellä.
 *
 * 🔴 KUVAT: /images/app-promo/<näkymä>-<kieli>.webp = appin oikea näkymä lukijan kielellä (lv-ops
 * scripts/app_promo_shots.mjs). Vanha app-screenshot.webp oli englanniksi kaikilla 12 kielellä.
 * Luvut tulevat ../appStats.ts:stä (laskettu appin datamoduuleista), ei käännöksestä.
 */
import { Fragment, useEffect, useState, type CSSProperties } from 'react';
import { useLocation } from 'react-router-dom';
import { CalendarDays, CloudSun, Car, ChevronRight, Download, MapPin, Mountain, Phone as PhoneIcon, Route, Sun, Ticket, TreePine, Wrench, X, type LucideIcon } from 'lucide-react';
import APP_STATS from '../appStats';
import { merkitseNosto, odotettava, seuraaOmaaVieritysta, VALI_MS } from '../nostot';
import { COPY, UNIT_COPY, type Copy, type TextFocus } from './copy';
import { FOCUS_SCREENS, SCREEN_TAB, shotSrc, type Focus, type Screen } from './screens';

export type { Focus } from './screens';

/** Kieli suoraan URL:sta, jotta tiedosto toimii jokaisella sivustolla ilman sivuston i18n-apureita. /br = pt-BR, /cn = zh-CN. */
const SEGMENT_LOCALE: Record<string, string> = {
  fi: 'fi', sv: 'sv', de: 'de', fr: 'fr', it: 'it', nl: 'nl',
  es: 'es', br: 'pt-BR', cn: 'zh-CN', ja: 'ja', ko: 'ko', kr: 'ko',
};
const localeFromPath = (pathname: string): string =>
  SEGMENT_LOCALE[pathname.split('/').filter(Boolean)[0] ?? ''] ?? 'en';
const isFrontPage = (pathname: string): boolean => {
  const segs = pathname.split('/').filter(Boolean);
  return segs.length === 0 || (segs.length === 1 && segs[0] in SEGMENT_LOCALE);
};
const CJK = new Set(['ja', 'ko', 'zh-CN']);

/** ?install=1 avaa appin suoraan asennustarjoukseen; tab= vie hyödyn näkymään. Sivusto ei voi asentaa toisen originin
 *  sovellusta, joten tämä on lyhin rehellinen polku napista appiin (Vesa 1.8.2026). */
const appUrl = (tab: string, content: string): string =>
  `https://app.laplandvibes.com/?install=1${tab ? `&tab=${tab}` : ''}&utm_source=web&utm_medium=promo&utm_content=${content}`;
/** Hubin artikkeli, joka käy appin kaikki näkymät läpi kuvakaappauksin lukijan kielellä (Vesa 24.10.2026: "linkki siihen
 *  appimainoksiin"). Hubin blogin kielipolut: en ilman etuliitettä, pt-BR = br, zh-CN = cn, ko = kr. */
const ARTICLE_PREFIX: Record<string, string> = {
  en: '', fi: 'fi/', sv: 'sv/', de: 'de/', fr: 'fr/', it: 'it/', nl: 'nl/',
  es: 'es/', 'pt-BR': 'br/', ja: 'ja/', ko: 'kr/', 'zh-CN': 'cn/',
};
const articleUrl = (locale: string): string =>
  `https://laplandvibes.com/${ARTICLE_PREFIX[locale] ?? ''}blog/laplandvibes-app-features/`;
const QR_SRC = '/images/app-qr.svg';
const SEEN_KEY = 'lv_app_promo_seen';
/** Kelluvan kortin malli. Valinta tehdään esikatselun jälkeen, toinen malli poistetaan. */
const NUDGE_VARIANT: 'a' | 'b' = 'b';

const copyFor = (locale: string): Copy => COPY[locale] ?? COPY.en;
/** Ruudunlukijalle ja listoille: ilman | -merkkejä ja pehmeitä tavuviivoja (\u00AD: pitkän sanan katkokohta kapeassa kortissa). */
const plain = (s: string): string => s.replace(/[|\u00AD]/g, '');
/** CJK-fraasirajat: | ⇒ <wbr>, ja otsikolle keep-all (cjk_otsikot_rivitys_20260927). Muilla kielillä | ei esiinny. */
function Phr({ text }: { text: string }) {
  const osat = text.split('|');
  return <>{osat.map((o, i) => <Fragment key={i}>{i > 0 && <wbr />}{o}</Fragment>)}</>;
}
/** Otsikko kahtena lauseena: kysymys | vastaus. Kumpikin on oma inline-block, joten rivi katkeaa ensin lauseiden välistä
 *  ("PERILLÄ LAPISSA? / KAIKKI TARPEELLINEN TASKUSSA.") ja vasta sitten lauseen sisältä. Raja = ensimmäinen ? ？ 、 tai ，
 *  (ja/zh-otsikoissa kysymyksen paikalla on joskus pilkku). Ilman rajaa (revontuli- ja hätäyksiköt) yksi lause. */
const LAUSERAJA = /^(.+?[?？、，])\s*(\S.*)$/;
function Lauseet({ text }: { text: string }) {
  const m = LAUSERAJA.exec(text);
  if (!m) return <Phr text={text} />;
  const [eka, toka] = [m[1].replace(/\|$/, ''), m[2].replace(/^\|/, '')];
  // ja/zh: ei välilyöntiä lauseiden väliin, vain katkokohta (sama kuin | ⇒ <wbr>).
  const raja = /[？、，]$/.test(eka) ? <wbr /> : ' ';
  return <><span className="lvap-s"><Phr text={eka} /></span>{raja}<span className="lvap-s"><Phr text={toka} /></span></>;
}
/** Otsikon pisimmän lauseen arvioitu leveys em-yksikköinä: matalassa puhelinkortissa kumpikin lause mahtuu omalle rivilleen. */
const lauseenLeveys = (title: string, cjk: boolean): number => {
  const m = LAUSERAJA.exec(title);
  const pisin = Math.max(...(m ? [m[1], m[2]] : [title]).map((o) => [...plain(o)].length));
  return Math.round(pisin * (cjk ? 0.95 : 0.47) * 10) / 10;
};
const fill = (s: string): string =>
  s.replace('{slopes}', String(APP_STATS.slopes)).replace('{lifts}', String(APP_STATS.lifts)).replace('{resorts}', String(APP_STATS.skiResorts));

function track(placement: string) {
  try {
    (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag?.('event', 'app_promo_click', { placement });
  } catch {
    /* analytiikka ei saa koskaan rikkoa linkkiä */
  }
}

/*
 * @container (max-width:559.98px): puhelimella (alle 560 px) otsikko, ingressi ja huomautus keskelle. Vasemmalle
 * tasattuna koko paino jäi kortin vasempaan laitaan, kun puhelinkuvakin on vasemmalla (Vesa 6.10.2026: "appi mainos
 * oli liian vasemman painotteinen mobiilissa").
 * 18.10.2026 (Vesa: "puhelimella lista puhelinkuvan alle koko leveydelle"): alle 560 px puhelinkuva keskelle ja hyötylista
 * sen alle koko kortin levyisenä. Vieressä listalle jäi ~170 px, ja kuvaukset ("Varattavat retket kohteittain",
 * "Tunneittain, Ilmatieteen laitos") katkesivat kahdelle riville. Ingressi vasemmalle tasattuna (Vesa 18.10.: pitkä
 * teksti vasemmalle, otsikot ja napit keskelle), otsikko ja logo keskellä.
 * 13.11.2026 JUTUN ARKKI (.blog-sheet blogissa, .nw-sheet uutisissa): kun yksikkö on jutun rungossa, johdanto ja
 * asennushuomautus ovat jutun leipätekstin kokoisia, vähintään 16 px, ja huomautuksen muste /85 (lv_permanent_rules §33:
 * täysi virke on leipätekstiä). Portti blogiarkki mittaa arkin jokaisen yli 80 merkin kappaleen ja kaatui carrentalin
 * revontulijutussa (johdanto 15 px, huomautus 12 px); staysin revontuliuutisessa sama 15/12 px, jota portti ei näe
 * (mittaa vain /blog/). Hubilla sääntö oli sivuston omassa index.css:ssä; nyt se kulkee komponentin mukana jokaiselle
 * sivustolle, joka upottaa yksikön juttuun. Johdannon sääntö vain alle 900 px:n kortissa: leveämmässä se on jo 16–18 px.
 * 6.12.2026 KORTIN LIUKUVÄRIN ALKU #4a1236 → #3a0e2b: sanamerkin VIBES (logon pinkki #EC4899, ei muuteta) oli kortin
 * vasemmassa yläkulmassa 4,3–4,4:1 (kirjainmaski, hubin vaaleat sivut). Tummempi alkupää nostaa sen yli 4,5:1; keski- ja
 * loppusävy ennallaan.
 * 🔴 Selitykset tänne, EI CSS-merkkijonon sisään: CSS-kommentti merkkijonossa päätyy sellaisenaan JS-pakettiin ja
 * selaimelle (gate:kommentit, hubi 6.10.2026). JS-kommentin minifioija poistaa.
 */
const CSS = `
.lvap{width:100%;margin:32px 0;font-family:var(--font-body,'Schibsted Grotesk'),system-ui,sans-serif;color:#F9FAFB;container-type:inline-size}
.lvap *{box-sizing:border-box}
.lvap-card{position:relative;overflow:hidden;border-radius:24px;border:1px solid rgba(255,255,255,.16);background:linear-gradient(to bottom right,#3a0e2b,#241a3f,#123152);padding:20px}
/* Ei sumeita väripalloja. Elementti jää DOMiin, jotta rakenne ei muutu. */
.lvap-glow{display:none}
.lvap-in{position:relative;display:grid;grid-template-columns:minmax(0,1fr);gap:20px}
.lvap-title,.lvap-lead,.lvap-lab,.lvap-line,.lvap-feat{overflow-wrap:break-word}
.lvap-lockup{margin:0;display:flex;flex-wrap:wrap;align-items:center;column-gap:14px;row-gap:6px}
.lvap-logo{display:block;width:auto;height:22px;margin:0;max-width:none}
.lvap-slogan{font-size:15px;font-weight:600;line-height:1.3;color:rgba(249,250,251,.85)}
.lvap-title{margin:18px 0 0;font-family:inherit;font-weight:750;font-size:clamp(20px,6.4cqi,26px);line-height:1.14;letter-spacing:-.02em;color:#F9FAFB;text-wrap:balance;text-transform:none}
/* Leipäteksti: korean sana ei katkea keskeltä, japani katkeaa sanojen väliin. */
.lvap:lang(ko) .lvap-in{word-break:keep-all;overflow-wrap:break-word}
.lvap:lang(ja) .lvap-in{word-break:auto-phrase}
.lvap-cjk .lvap-title,.lvap-cjk .lvap-lab{word-break:keep-all;overflow-wrap:anywhere;letter-spacing:0;line-height:1.15;font-weight:700}
.lvap-cjk .lvap-title{font-size:23px}
.lvap-s{display:inline-block}
.lvap-col{min-width:0}
.lvap-lead{margin:12px 0 0;max-width:60ch;font-size:15px;line-height:1.6;color:rgba(249,250,251,.85);text-wrap:pretty}
.lvap-phone{position:relative;flex-shrink:0;display:block;padding:4px;border-radius:15%/7%;border:1px solid rgba(255,255,255,.22);background:#05080F;box-shadow:0 22px 44px -14px rgba(0,0,0,.8)}
.lvap-phone img{display:block;width:100%;height:auto;aspect-ratio:480/1039;border-radius:12.5%/6%;margin:0;max-width:none}
.lvap-a{display:flex;align-items:center;gap:16px}
.lvap-a .lvap-phone{width:146px;width:clamp(96px,calc(100cqi - 212px),176px)}
.lvap-list{margin:0;padding:0;list-style:none;min-width:0;flex:1}
.lvap-list li{margin:0;padding:0;border-top:1px solid rgba(255,255,255,.1)}
.lvap-list li:last-child{border-bottom:1px solid rgba(255,255,255,.1)}
.lvap-row{display:flex;align-items:flex-start;gap:8px;min-height:44px;padding:12px 0;color:#F9FAFB;text-decoration:none}
.lvap-row:hover .lvap-chev{transform:translateX(2px)}
.lvap .lvap-row:hover,.lvap .lvap-b a:hover{color:#F9FAFB}
.lvap-txt{min-width:0;flex:1}
.lvap-lab{display:block;font-family:inherit;font-weight:700;font-size:17px;line-height:1.25;letter-spacing:-.005em;color:#F9FAFB}
.lvap-line{display:block;margin-top:4px;font-size:13px;line-height:1.4;color:rgba(249,250,251,.75);text-wrap:pretty}
.lvap-feat{display:block;padding:12px 0;font-size:14px;line-height:1.45;color:rgba(249,250,251,.85)}
.lvap-chev{flex-shrink:0;width:16px;height:16px;margin-top:2px;color:#BAE6FD;transition:transform .2s cubic-bezier(.22,1,.36,1)}
.lvap-b{display:none;margin:0;padding:0;list-style:none}
.lvap-b li{margin:0;padding:0;min-width:0}
.lvap-b a{display:block;color:#F9FAFB;text-decoration:none}
.lvap-b .lvap-phone{width:100%}
.lvap-b .lvap-lab{margin-top:14px;display:flex;align-items:center;gap:4px}
.lvap-side{display:none}
.lvap-act{display:grid;gap:16px}
.lvap-cta{display:inline-flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:52px;border-radius:9999px;background:#DB2777;padding:14px 28px;font-family:var(--font-body,'Schibsted Grotesk'),system-ui,sans-serif;font-size:16px;font-weight:700;line-height:1.2;color:#fff;text-decoration:none;box-shadow:0 10px 30px -12px rgba(2,6,23,.6);transition:transform .15s ease,background-color .15s ease}
.lvap-cta:hover{background:#BE185D;color:#fff}
.lvap-cta:active{transform:scale(.98)}
.lvap-cta svg{width:20px;height:20px;flex-shrink:0}
.lvap-note{margin:10px 0 0;font-size:12px;line-height:1.45;color:rgba(249,250,251,.6);text-wrap:pretty}
.lvap-more{display:inline-flex;align-items:center;gap:4px;margin:10px 0 0;min-height:44px;font-size:14px;font-weight:600;line-height:1.3;color:#BAE6FD;text-decoration:underline;text-decoration-color:rgba(186,230,253,.45);text-underline-offset:3px}
.lvap-more:hover{color:#FBCFE8;text-decoration-color:rgba(251,207,232,.8)}
.lvap-more svg{width:16px;height:16px;flex-shrink:0}
.lvap-qr{display:none;align-items:center;gap:16px;flex-shrink:0;padding:12px 20px 12px 12px;border-radius:22px;border:1px solid rgba(255,255,255,.14);background:rgba(15,23,42,.4)}
.lvap-qr img{display:block;flex-shrink:0;width:120px;height:120px;border-radius:14px;background:#fff;padding:9px;box-shadow:0 12px 24px -8px rgba(0,0,0,.5);margin:0}
.lvap-qr span{max-width:156px;font-size:14px;font-weight:600;line-height:1.4;color:rgba(249,250,251,.88);text-wrap:pretty}
.lvap-wide{display:none}
.lvap a:focus-visible{outline:2px solid #BAE6FD;outline-offset:3px;border-radius:12px}
@container (max-width:559.98px){
 .lvap-txt0{text-align:center}
 .lvap-lockup{justify-content:center}
 .lvap-lead{margin-left:auto;margin-right:auto;text-align:left}
 .lvap-note{margin:10px auto 0;width:fit-content;max-width:100%;text-align:left}
 .lvap-more{display:flex;justify-content:center;text-align:center}
 .lvap-a{flex-direction:column;align-items:stretch;gap:16px}
 .lvap-a .lvap-phone{align-self:center;width:clamp(132px,44cqi,176px)}
 .lvap-list{width:100%}
}
@container (max-width:319.98px){
 .lvap-card{padding:16px}
 .lvap-title{font-size:20px}
 .lvap-a{gap:12px}
 .lvap-a .lvap-phone{width:clamp(120px,44cqi,140px)}
 .lvap-lab{font-size:16px}
}
@container (min-width:560px){
 .lvap-card{padding:28px}
 .lvap-logo{height:26px}
 .lvap-title{font-size:31px}
 .lvap-cjk .lvap-title{font-size:29px}
 .lvap-in{gap:24px}
 .lvap-three .lvap-a{display:none}
 .lvap-three .lvap-b{display:grid;grid-template-columns:repeat(3,minmax(0,224px));justify-content:space-between;gap:20px}
 .lvap-act{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:24px}
 .lvap-act .lvap-ctaw{flex:1 1 260px;min-width:0}
 .lvap-act .lvap-qr{flex-direction:column;gap:10px;padding:12px;text-align:center}
 .lvap-act .lvap-qr img{width:104px;height:104px;padding:8px}
 .lvap-act .lvap-qr span{max-width:128px;font-size:13px}
 .lvap-cta{width:auto;font-size:18px;white-space:nowrap}
}
@container (min-width:680px){
 .lvap-title{font-size:34px}
 .lvap-cjk .lvap-title{font-size:32px}
 .lvap-one .lvap-in{grid-template-columns:minmax(0,1fr) auto;align-items:center;column-gap:32px}
 .lvap-one .lvap-a .lvap-phone{display:none}
 .lvap-one .lvap-side{display:flex;flex-direction:column;align-items:center;gap:20px;grid-row:1/span 3;grid-column:2}
 .lvap-one .lvap-side .lvap-phone{width:196px}
 .lvap-one .lvap-side .lvap-qr{flex-direction:column;padding:12px;text-align:center}
 .lvap-one .lvap-side .lvap-qr span{max-width:144px}
 .lvap-one .lvap-act{justify-content:flex-start}
}
@container (min-width:720px){
 .lvap-act .lvap-qr{flex-direction:row;gap:16px;padding:12px 20px 12px 12px;text-align:left}
 .lvap-act .lvap-qr img{width:120px;height:120px;padding:9px}
 .lvap-act .lvap-qr span{max-width:156px;font-size:14px}
}
@media (pointer:fine){@container (min-width:560px){.lvap-qr{display:flex}}}
@container (min-width:900px){
 .lvap-card{padding:36px}
 .lvap-logo{height:28px}
 .lvap-title{font-size:36px}
 .lvap-lead{font-size:16px}
 .lvap-three .lvap-in{grid-template-columns:minmax(0,1fr) auto;column-gap:40px;row-gap:0}
 .lvap-three .lvap-txt0{display:contents}
 .lvap-three .lvap-lockup,.lvap-three .lvap-title{grid-column:1/-1}
 .lvap-three .lvap-col{grid-column:1;grid-row:3;margin-top:28px;display:flex;flex-direction:column}
 .lvap-three .lvap-lead{margin-top:0}
 .lvap-three .lvap-b{grid-column:2;grid-row:3;margin-top:28px;grid-template-columns:repeat(3,clamp(150px,calc((100cqi - 492px) / 3),224px));justify-content:start;gap:20px}
 .lvap-three .lvap-narrow{display:none}
 .lvap-three .lvap-col{justify-content:space-between;align-items:flex-start;gap:28px}
 .lvap-three .lvap-wide{display:contents}
 .lvap-one .lvap-side{flex-direction:row}
 .lvap-one .lvap-side .lvap-phone{width:220px}
 .lvap-qr img{width:140px;height:140px;padding:10px}
}
@container (min-width:1100px){
 .lvap-title{font-size:40px}
 .lvap-lead{font-size:18px}
 .lvap-qr img{width:152px;height:152px}
 .lvap-qr span{font-size:15px}
}
@container (max-width:899.98px){.blog-sheet .lvap-lead,.nw-sheet .lvap-lead{font-size:16px}}
.blog-sheet .lvap-note,.nw-sheet .lvap-note{font-size:16px;color:rgba(249,250,251,.85)}
@container (max-width:559.98px){
 .lvap-three .lvap-card{padding:0 0 18px}
 .lvap-three .lvap-in{display:flex;flex-direction:column;gap:0}
 .lvap-three .lvap-b{order:-1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;height:200px;padding:26px 14px 0;overflow:hidden}
 .lvap-three .lvap-b li:nth-child(2){margin-top:-14px}
 .lvap-three .lvap-b .lvap-lab,.lvap-three .lvap-b .lvap-line{display:none}
 .lvap-three .lvap-txt0{padding:14px 20px 0;text-align:left}
 .lvap-three .lvap-lockup{justify-content:flex-start;flex-wrap:nowrap;column-gap:10px}
 .lvap-three .lvap-logo{height:19px}
 .lvap-three .lvap-slogan{font-size:14.5px;white-space:nowrap}
 .lvap-three .lvap-title{margin-top:10px;font-size:clamp(16px,min(5.95cqi,(100cqi - 40px)/var(--lvap-em,14)),24px);line-height:1.13}
 .lvap-three .lvap-lead{margin:7px 0 0;max-width:none;text-align:left;font-size:14.5px;line-height:21px;text-wrap:pretty}
 .lvap-three .lvap-a{padding:12px 20px 0;display:block}
 .lvap-three .lvap-a .lvap-phone,.lvap-three .lvap-a .lvap-line,.lvap-three .lvap-a .lvap-chev{display:none}
 .lvap-three .lvap-list{display:grid;grid-template-columns:minmax(0,1fr) max-content minmax(0,1fr);column-gap:5px;border:solid var(--lvap-viiva,rgba(255,255,255,.16));border-width:1px 0}
 .lvap-three .lvap-list li{border-top:0}
 .lvap-three .lvap-list li:last-child{border-bottom:0}
 .lvap-three .lvap-list li+li{border-left:1px solid var(--lvap-viiva,rgba(255,255,255,.16));padding-left:5px}
 .lvap-three .lvap-list li:nth-child(2){padding-right:6px;text-align:center}
 .lvap-three .lvap-list li:nth-child(3){text-align:right}
 .lvap-three .lvap-row{min-height:44px;align-items:center;padding:0}
 .lvap-three .lvap-a .lvap-lab{font-size:14px;line-height:17px}
 .lvap-three .lvap-act{padding:14px 20px 0;gap:0}
 .lvap-three .lvap-cta{min-height:50px;padding:12px 20px}
 .lvap-three .lvap-note,.lvap-three .lvap-more{display:none}
}
@container (max-width:339.98px){
 .lvap-three .lvap-lockup{column-gap:8px}
 .lvap-three .lvap-logo{height:16.5px}
 .lvap-three .lvap-slogan{font-size:14px;letter-spacing:-.01em}
}
@media (prefers-reduced-motion:reduce){.lvap-chev,.lvap-cta{transition:none}}
`;

function Lockup({ lang }: { lang: string }) {
  return (
    <p className="lvap-lockup">
      <img className="lvap-logo" src="/lv-logo-tumma.svg" alt="LaplandVibes" width={183} height={22} decoding="async" />
      {lang === 'fi' ? <span className="lvap-slogan">Kaikki Lapista.</span> : <span lang="en" className="lvap-slogan">Everything Lapland.</span>}
    </p>
  );
}

function Phone({ screen, lang, alt }: { screen: Screen; lang: string; alt: string }) {
  return (
    <span className="lvap-phone">
      <img src={shotSrc(screen, lang)} alt={alt} width={480} height={1039} loading="lazy" decoding="async" />
    </span>
  );
}

function Qr({ c }: { c: Copy }) {
  return (
    <div className="lvap-qr">
      <img src={QR_SRC} alt="" width={144} height={144} loading="lazy" />
      <span>{c.scan}</span>
    </div>
  );
}

type Props = { focus: Focus; placement?: string };

/* ──────────────────────────────────────────────────────────────────────────
   Etusivun kiinteä lohko (ja laplandvisitin sää- ja hätäsivujen yksiköt: focus aurora / emergency).
   ────────────────────────────────────────────────────────────────────────── */
export function AppPromoHero({ focus, placement = 'hero' }: Props) {
  const { pathname } = useLocation();
  const lang = localeFromPath(pathname);
  const c = copyFor(lang);
  const screens = FOCUS_SCREENS[focus];
  const unit = focus === 'aurora' || focus === 'emergency' ? (UNIT_COPY[focus][lang] ?? UNIT_COPY[focus].en) : null;
  const title = unit ? unit.title : c.title[focus as TextFocus];
  const lead = unit ? unit.lead : c.lead;
  const note = unit ? `${c.note} ${unit.note}` : c.note;
  const surface = unit ? focus : 'promo';
  const label = (s: Screen) => (s === 'aurora' ? (unit?.title ?? '') : plain(c.screens[s][0]));
  const one = screens.length === 1;

  const cta = (
    <div className="lvap-ctaw">
      <a href={appUrl(unit ? SCREEN_TAB[screens[0]] : '', 'cta')} data-umami-event="app_cta" data-umami-event-surface={surface} onClick={() => track(placement)} className="lvap-cta">
        <Download aria-hidden />
        {c.cta}
      </a>
      <p className="lvap-note">{note}</p>
      <a href={articleUrl(lang)} data-umami-event="app_article" data-umami-event-surface={surface} className="lvap-more">
        {c.more}
        <ChevronRight aria-hidden />
      </a>
    </div>
  );

  // Hyödyt: kolmen näkymän aiheessa jokainen on syvälinkki näkymäänsä; yksikössä (aurora/emergency) tekstiä.
  const rows = unit
    ? unit.features.map((f) => (
        <li key={f}><span className="lvap-feat">{f}</span></li>
      ))
    : screens.map((s) => (
        <li key={s}>
          <a href={appUrl(SCREEN_TAB[s], s)} data-umami-event="app_cta" data-umami-event-surface={`promo_${s}`} onClick={() => track(`${placement}_${s}`)} className="lvap-row">
            <span className="lvap-txt">
              <span className="lvap-lab"><Phr text={c.screens[s as Exclude<Screen, 'aurora'>][0]} /></span>
              <span className="lvap-line">{fill(c.screens[s as Exclude<Screen, 'aurora'>][1])}</span>
            </span>
            <ChevronRight aria-hidden className="lvap-chev" />
          </a>
        </li>
      ));

  return (
    <section className={`lvap not-prose ${one ? 'lvap-one' : 'lvap-three'}${CJK.has(lang) ? ' lvap-cjk' : ''}`} aria-label={plain(title)} style={{ '--lvap-em': lauseenLeveys(title, CJK.has(lang)) } as CSSProperties}>
      <style>{CSS}</style>
      <div className="lvap-card">
        <div aria-hidden className="lvap-glow" />
        <div className="lvap-in">
          <div className="lvap-txt0" style={{ minWidth: 0 }}>
            <Lockup lang={lang} />
            <h2 className="lvap-title"><Lauseet text={title} /></h2>
            <div className="lvap-col">
              <p className="lvap-lead">{lead}</p>
              {!one && (
                <div className="lvap-wide">
                  {cta}
                  <Qr c={c} />
                </div>
              )}
            </div>
          </div>

          {/* Puhelin: ensimmäinen näkymä isona ja hyödyt sen vieressä. Yksikössä sama myös leveämmällä, kuva sivupalstassa. */}
          <div className="lvap-a">
            <Phone screen={screens[0]} lang={lang} alt={`${c.alt}: ${label(screens[0])}`} />
            <ul className="lvap-list">{rows}</ul>
          </div>

          {!one && (
            <ul className="lvap-b">
              {screens.map((s) => (
                <li key={s}>
                  <a href={appUrl(SCREEN_TAB[s], s)} data-umami-event="app_cta" data-umami-event-surface={`promo_${s}`} onClick={() => track(`${placement}_${s}`)}>
                    <Phone screen={s} lang={lang} alt={`${c.alt}: ${label(s)}`} />
                    <span className="lvap-lab">
                      <Phr text={c.screens[s as Exclude<Screen, 'aurora'>][0]} />
                      <ChevronRight aria-hidden className="lvap-chev" />
                    </span>
                    <span className="lvap-line">{fill(c.screens[s as Exclude<Screen, 'aurora'>][1])}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}

          {one && (
            <div className="lvap-side">
              <Phone screen={screens[0]} lang={lang} alt={`${c.alt}: ${label(screens[0])}`} />
              <Qr c={c} />
            </div>
          )}

          <div className={`lvap-act${one ? '' : ' lvap-narrow'}`}>
            {cta}
            {!one && <Qr c={c} />}
          </div>
        </div>
      </div>
    </section>
  );
}


/*
 * Kelluva appinosto (20.12.2026, Vesa: "apin pop up mainos ei ole nyt meidän standardien mukainen, se pitää suunnitella uudestaan").
 * Vain vaalea. Oma fontti ja omat tyylit, joten sama kortti näyttää samalta jokaisella sivustolla (myös ennen sivuston omaa uutta ilmettä).
 * Logo vain tiedostosta lv-logo-vaalea.svg (Shared\brandi\logo-vaalealle.svg), aina yhdellä rivillä. Yksi nappi.
 */
const NUDGE_CSS = `
@font-face{font-family:"Schibsted Grotesk";font-weight:400 900;font-display:swap;src:url(/fonts/SchibstedGrotesk-latin.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:"Schibsted Grotesk";font-weight:400 900;font-display:swap;src:url(/fonts/SchibstedGrotesk-latin-ext.woff2) format("woff2");unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1E9F,U+1EF2-1EFF,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF}
.lvn{position:fixed;left:0;right:0;bottom:0;z-index:40;padding:10px 10px calc(10px + env(safe-area-inset-bottom));font-family:"Schibsted Grotesk",system-ui,-apple-system,"Segoe UI",sans-serif;font-weight:450;color:#0F172A;animation:lvnUp .4s cubic-bezier(.22,1,.36,1);pointer-events:none}
.lvn *{box-sizing:border-box}
.lvn-card{pointer-events:auto;position:relative;margin:0 auto;max-width:480px;border-radius:18px;border:1px solid #9DB4D2;background:#fff;padding:12px;box-shadow:0 20px 44px -16px rgba(0,47,108,.5),0 2px 8px rgba(0,47,108,.14)}
.lvn-top{display:flex;align-items:flex-start;gap:12px;padding-right:34px}
.lvn-ikoni{flex:none;width:40px;height:40px;border-radius:10px;margin:0}
.lvn-txt{min-width:0;flex:1}
.lvn-logo{display:none;width:auto;height:17px;margin:0 0 7px}
.lvn-ots{margin:0;font-size:15px;line-height:1.25;font-weight:800;letter-spacing:-.012em;color:#002F6C;text-wrap:balance;overflow-wrap:break-word}
.lvn-cjk .lvn-ots{letter-spacing:0;word-break:keep-all;overflow-wrap:anywhere;line-height:1.35;font-weight:700}
.lvn-hyodyt{display:none;grid-template-columns:repeat(3,auto);justify-content:space-between;gap:4px 8px;margin:10px 0 0;padding:0;list-style:none}
.lvn-hyodyt li{display:flex;align-items:flex-start;gap:5px;margin:0;padding:0;font-size:13px;line-height:1.25;font-weight:650;color:#002F6C;overflow-wrap:break-word}
.lvn-hyodyt svg{flex:none;width:16px;height:16px;margin-top:-0.5px;color:#DB2777}
.lvn-puh{display:none}
.lvn-cta{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:44px;margin:10px 0 0;padding:8px 20px;border-radius:999px;background:#DB2777;font-size:16px;font-weight:700;line-height:1.2;text-align:center;color:#fff;text-decoration:none;transition:background .15s}
.lvn-cta:hover{background:#BE185D;color:#fff}
.lvn-cta svg{width:18px;height:18px;flex:none}
.lvn-cta:focus-visible{outline:3px solid #002F6C;outline-offset:3px}
.lvn-note{display:none;margin:8px 0 0;font-size:13px;line-height:1.4;color:#475569;text-wrap:pretty}
.lvn-x{position:absolute;top:4px;right:4px;z-index:1;display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;padding:0;border:0;border-radius:999px;background:transparent;color:#475569;cursor:pointer}
.lvn-x:hover{background:#EDF3FB;color:#0F172A}
.lvn-x:focus-visible{outline:3px solid #002F6C;outline-offset:-3px}
.lvn-x svg{width:20px;height:20px}
.lvn[data-v="b"] .lvn-hyodyt{display:grid}
@media (min-width:640px){
 .lvn{left:auto;width:480px;max-width:calc(100vw - 16px);padding:16px}
 .lvn-card{max-width:none;padding:16px}
 .lvn-ots{font-size:19px}
 .lvn-ikoni{width:48px;height:48px;border-radius:12px}
 .lvn-cta{min-height:48px;margin-top:12px;padding:10px 20px}
 .lvn-hyodyt{grid-template-columns:minmax(0,1fr);justify-content:start;gap:6px;margin-top:12px}
 .lvn-hyodyt li{font-size:15px;gap:8px;align-items:center}
 .lvn-hyodyt svg{width:18px;height:18px;margin-top:0}
 .lvn[data-v="b"] .lvn-card{display:grid;grid-template-columns:112px minmax(0,1fr);column-gap:18px;align-items:center}
 .lvn[data-v="b"] .lvn-puh{display:block;padding:3px;border-radius:15%/7%;border:1px solid #9DB4D2;background:#F3F7FC}
 .lvn[data-v="b"] .lvn-puh img{display:block;width:100%;height:auto;aspect-ratio:480/1039;border-radius:12.5%/6%;margin:0;max-width:none}
 .lvn[data-v="b"] .lvn-ikoni{display:none}
 .lvn[data-v="b"] .lvn-logo{display:block}
 .lvn[data-v="b"] .lvn-top{padding-right:34px}
 .lvn[data-v="b"] .lvn-note{display:block}
}
@keyframes lvnUp{from{transform:translateY(110%);opacity:0}to{transform:translateY(0);opacity:1}}
@media (prefers-reduced-motion:reduce){.lvn{animation:none}.lvn-cta{transition:none}}
`;

/** Hyödyn pieni työkalukuvake (reitti, puhelu, kartta): jokainen on appin oma näkymä. */
const SCREEN_ICON: Record<Screen, LucideIcon> = {
  now: Sun, near: MapPin, weather: CloudSun, sos: PhoneIcon, routes: Route, ski: Mountain, taxi: Car, carhelp: Wrench,
  outdoors: TreePine, activities: Ticket, events: CalendarDays, aurora: Sun,
};

type NudgeProps = { v: 'a' | 'b'; lang: string; c: Copy; focus: TextFocus; onClose?: () => void; onCta?: () => void };
/** Kortti ilman ajoitusta, jotta sen voi piirtää sellaisenaan (esikatselu, testit). */
export function NudgeCard({ v, lang, c, focus, onClose, onCta }: NudgeProps) {
  const first = FOCUS_SCREENS[focus][0];
  const title = c.title[focus];
  return (
    <div role="complementary" aria-label={plain(title)} data-v={v} className={`lvn${CJK.has(lang) ? ' lvn-cjk' : ''}`}>
      <style>{NUDGE_CSS}</style>
      <div className="lvn-card">
        <button type="button" onClick={onClose} aria-label={c.dismiss} className="lvn-x">
          <X aria-hidden strokeWidth={2.5} />
        </button>
        {v === 'b' && first !== 'aurora' && (
          <span className="lvn-puh" aria-hidden>
            <img src={shotSrc(first, lang)} alt="" width={480} height={1039} loading="lazy" decoding="async" />
          </span>
        )}
        <div>
          <div className="lvn-top">
            <img className="lvn-ikoni" src="/lv-app-ikoni.png" alt="" width={48} height={48} decoding="async" />
            <div className="lvn-txt">
              <img className="lvn-logo" src="/lv-logo-vaalea.svg" alt="LaplandVibes" width={137} height={17} decoding="async" />
              <p className="lvn-ots"><Phr text={title} /></p>
            </div>
          </div>
          <ul className="lvn-hyodyt">
            {FOCUS_SCREENS[focus].filter((s) => s !== 'aurora').map((s) => {
              const Ikoni = SCREEN_ICON[s];
              return <li key={s}><Ikoni aria-hidden />{plain(c.screens[s as Exclude<Screen, 'aurora'>][0])}</li>;
            })}
          </ul>
          <a href={appUrl('', 'nudge')} data-umami-event="app_cta" data-umami-event-surface="promo_nudge" onClick={onCta} className="lvn-cta">
            <Download aria-hidden />
            {c.cta}
          </a>
          <p className="lvn-note">{c.note}</p>
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
   Muualla: sitoutumisen jälkeen ilmestyvä kortti.
   ────────────────────────────────────────────────────────────────────────── */
export function AppPromoNudge({ focus }: Props) {
  const location = useLocation();
  const lang = localeFromPath(location.pathname);
  const c = copyFor(lang);
  const textFocus: TextFocus = focus === 'aurora' || focus === 'emergency' ? 'general' : focus;
  const [show, setShow] = useState(false);
  // Etusivulla on jo kiinteä lohko: kaksi pyyntöä samalla ruudulla näyttää siltä, että lohko epäonnistui.
  const onFrontPage = isFrontPage(location.pathname);

  useEffect(() => {
    if (onFrontPage) return;
    try {
      if (localStorage.getItem(SEEN_KEY)) return;
    } catch {
      return; // yksityinen tila: ei koskaan, ennemmin kuin joka sivulla
    }
    let done = false;
    let retry = 0;
    let puolivali = 0;
    // 🔴 Ei koskaan kahta pyyntöä yhtä aikaa: uutiskirjepopup on oikea modaali (60 s / 60 %), tämä laukeaa aiemmin.
    const modalUp = () => Boolean(document.querySelector('[role="dialog"][aria-modal="true"]'));
    const fire = () => {
      if (done) return;
      // Sivulla on jo kiinteä lohko (revontuli- tai hätäyksikkö): sama sääntö kuin etusivulla, yksi pyyntö per ruutu.
      // Laukaisijat jäävät kuuntelemaan, joten kortti voi tulla, kun lukija siirtyy sivulle jolla lohkoa ei ole.
      if (document.querySelector('.lvap')) return;
      // Uutiskirjeen jälkeen pidetään tauko: kaksi pyyntöä heti peräkkäin on lukijalle sama kuin kaksi yhtä aikaa.
      if (modalUp() || odotettava('sovellus') > 0) {
        if (retry++ > 20) return cleanup();
        window.setTimeout(fire, 6_000);
        return;
      }
      done = true;
      setShow(true);
      cleanup();
    };
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      // Hetken viive: nopeasti sivun loppuun vierittävä saa uutiskirjeen, ei molempia.
      if (!puolivali && max > 0 && window.scrollY / max >= 0.5) puolivali = window.setTimeout(fire, 2_500);
    };
    const onExit = (e: MouseEvent) => {
      if (e.clientY <= 0) fire();
    };
    const timer = window.setTimeout(fire, 45_000);
    // Vain lukijan oma vieritys lasketaan, ei linkin hyppyä sivun osioon.
    const lopetaVieritys = seuraaOmaaVieritysta(onScroll);
    document.addEventListener('mouseleave', onExit);
    function cleanup() {
      window.clearTimeout(timer);
      window.clearTimeout(puolivali);
      lopetaVieritys();
      document.removeEventListener('mouseleave', onExit);
    }
    return cleanup;
  }, [onFrontPage]);

  // 🔴 Väistä modaalia myös jälkikäteen (laplandvisit 9.9.2026): kortti oli jo ruudussa, kun uutiskirjemodaali nousi sen
  // päälle. Kortti piiloutuu modaalin ajaksi ja palaa sen jälkeen; nähdyksi sitä ei merkitä, koska sitä ei nähty.
  const [modalUp, setModalUp] = useState(false);
  useEffect(() => {
    if (!show) return;
    merkitseNosto('sovellus');
    let paluu = 0;
    let oliAuki = false;
    const check = () => {
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) {
        window.clearTimeout(paluu);
        paluu = 0;
        oliAuki = true;
        setModalUp(true);
      } else if (oliAuki && !paluu) {
        // Kortti palaa vasta tauon jälkeen, ei samalla hetkellä kun ikkuna suljetaan.
        paluu = window.setTimeout(() => { oliAuki = false; paluu = 0; setModalUp(false); }, VALI_MS);
      }
    };
    check();
    const mo = new MutationObserver(check);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { mo.disconnect(); window.clearTimeout(paluu); merkitseNosto('sovellus'); };
  }, [show]);

  const close = () => {
    setShow(false);
    try {
      localStorage.setItem(SEEN_KEY, '1');
    } catch {
      /* */
    }
  };

  // 🔴 Etusivutarkistus myös tässä: efekti päättää aloittamisesta, mutta ei piilota jo näkyvää korttia, kun lukija siirtyy
  // etusivulle (Vesa 1.8.2026: "se tulee itse asiassa laplandvibes sivulle myös nyt").
  if (!show || onFrontPage || modalUp) return null;
  return <NudgeCard v={NUDGE_VARIANT} lang={lang} c={c} focus={textFocus} onClose={close} onCta={() => { track('nudge'); close(); }} />;
}
