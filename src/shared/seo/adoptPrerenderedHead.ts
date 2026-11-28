/**
 * adoptPrerenderedHead — esirenderöity head-tagi väistyy, kun JS kirjoittaa saman tagin samalla arvolla.
 *
 * MIKSI (28.11.2026, gate:og-js 601 löydöstä 21 sivustolla, 588 luokkaa "tupla"): esirenderöijä kirjoittaa
 * description-, robots-, og:*-, twitter:*-, canonical- ja hreflang-tagit staattiseen HTML:ään (Facebook ja
 * WhatsApp lukevat vain sen), ja sivujen JSX kirjoittaa samat tagit uudelleen. React 19 ottaa headissa
 * valmiina olevan samanlaisen tagin omakseen VAIN hydratessaan (react-dom-client: HostHoistable luodaan
 * `isHydrating || createElement(...)`), mutta jokainen sivusto käynnistyy `createRoot`illa ⇒ React luo aina
 * uuden elementin esirenderöidyn viereen. Googlen renderöimässä sivussa oli siksi canonical ×2, description ×2
 * ja hreflang 13 → 26. Sama koskee DOM-koukkuja (LocaleHead, useSEO, Helmet), jotka lisäävät omat tagit.
 *
 * Tämä tekee saman, minkä hydraatio tekisi: kun headiin tulee latauksen jälkeen tagi, jolla on sama avain JA
 * sama arvo kuin latauksessa olleella tagilla, latauksessa ollut poistetaan. Uusi (Reactin tai koukun) tagi jää,
 * joten sivun sisäinen navigointi päivittää edelleen sitä. Head ei siis koskaan menetä yhtään avain+arvo-paria:
 *   - eri arvo (ristiriita) jää molempina näkyviin, jotta gate:og-js ja Search Console näkevät sen;
 *   - Reactin omaa elementtiä ei kosketa (React poistaa sen itse, ja vieras poisto kaataisi sen myöhemmin);
 *   - poisto on monijoukko: yksi esirenderöity kopio väistyy yhtä uutta kopiota kohden.
 * Title jää tästä pois (gate sallii React 19:n toisen <title>-elementin samalla tekstillä).
 *
 * Kutsu kerran src/main.tsx:ssä ENNEN createRoot(...).render(): kutsuhetken head on "esirenderöity".
 * Palauttaa hallinnan testejä varten (retire() ajaa siivouksen heti, stop() lopettaa seurannan).
 */

const META_AVAIN = /^(description|robots|googlebot|og:.+|twitter:.+|article:.+)$/;
const norm = (v: string | null): string => String(v ?? '').replace(/\s+/g, ' ').trim();

/** Tagin avain+arvo samalla tavalla kuin gate:og-js sen poimii, tai null jos tagi ei ole hakukonetagi. */
export function headTagKey(el: Element): string | null {
  const tag = el.tagName.toLowerCase();
  if (tag === 'meta') {
    const k = (el.getAttribute('property') || el.getAttribute('name') || '').trim().toLowerCase();
    return META_AVAIN.test(k) ? `meta ${k} ${norm(el.getAttribute('content'))}` : null;
  }
  if (tag === 'link') {
    const rel = (el.getAttribute('rel') || '').toLowerCase().split(/\s+/);
    if (rel.includes('canonical')) return `canonical ${norm(el.getAttribute('href'))}`;
    if (rel.includes('alternate') && el.hasAttribute('hreflang')) {
      return `hreflang ${el.getAttribute('hreflang')} ${norm(el.getAttribute('href'))}`;
    }
  }
  return null;
}

export interface HeadAdoption {
  /** Poistaa latauksessa olleet tagit, joille on tullut uusi kopio. Palauttaa poistettujen määrän. */
  retire(): number;
  /** Lopettaa seurannan. */
  stop(): void;
  /** Latauksessa olleita, vielä paikallaan olevia hakukonetageja. */
  readonly pending: number;
}

let asennettu: HeadAdoption | null = null;

export function adoptPrerenderedHead(doc: Document | undefined = typeof document === 'undefined' ? undefined : document): HeadAdoption | null {
  if (!doc || !doc.head) return null;
  if (doc === (typeof document === 'undefined' ? undefined : document) && asennettu) return asennettu;

  const esirenderoidyt = new Set<Element>();
  for (const el of doc.head.querySelectorAll('meta, link')) if (headTagKey(el)) esirenderoidyt.add(el);

  // Uusi tagi, joka on jo korvannut yhden esirenderöidyn, ei korvaa toista (monijoukko yli kierrosten:
  // poisto käynnistää havainnoijan uudelleen, ja ilman tätä toinen kierros veisi myös staattisen tuplan).
  const kaytetyt = new WeakSet<Element>();
  let havainnoija: MutationObserver | null = null;
  const retire = (): number => {
    const uudet = new Map<string, Element[]>();
    for (const el of doc.head.querySelectorAll('meta, link')) {
      if (esirenderoidyt.has(el) || kaytetyt.has(el)) continue;
      const k = headTagKey(el);
      if (k) uudet.set(k, [...(uudet.get(k) || []), el]);
    }
    let poistettu = 0;
    for (const el of [...esirenderoidyt]) {
      if (!el.isConnected) { esirenderoidyt.delete(el); continue; }
      const k = headTagKey(el);
      const korvaaja = k ? uudet.get(k)?.shift() : undefined;
      if (!korvaaja) continue;
      kaytetyt.add(korvaaja);
      el.remove();
      esirenderoidyt.delete(el);
      poistettu++;
    }
    if (!esirenderoidyt.size) havainnoija?.disconnect();
    return poistettu;
  };

  const hallinta: HeadAdoption = {
    retire,
    stop: () => havainnoija?.disconnect(),
    get pending() { return [...esirenderoidyt].filter((el) => el.isConnected).length; },
  };
  if (!esirenderoidyt.size) return hallinta;

  const MO = doc.defaultView?.MutationObserver;
  if (MO) {
    havainnoija = new MO(() => { retire(); });
    havainnoija.observe(doc.head, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['content', 'href', 'hreflang', 'name', 'property', 'rel'],
    });
  }
  if (doc === (typeof document === 'undefined' ? undefined : document)) asennettu = hallinta;
  return hallinta;
}

export default adoptPrerenderedHead;
