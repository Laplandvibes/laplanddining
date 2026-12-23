import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Clock, UtensilsCrossed } from 'lucide-react';
import { useLocale } from '../../i18n/useLocale';
import type { Locale } from '../../i18n/config';
import AffiliateCTA from '../AffiliateCTA';
import { CreditLinks } from '../PhotoCredit';
import { PHOTO, photoSrcSet, seasonal } from '../../data/images';
import { creditFor } from '../../data/photoCredits';
import { creditPrefix } from '../../data/photoCredit';
import { restaurantsForCity } from '../../data/diningCities';
import { PHOTO_BY, type Restaurant } from '../../data/restaurants';
import type { Snapshot } from '../../shared/openNow/openNow';
import { kello, paivitetty, tilaNyt, viikonpaivanNimi, type Tila } from './aukiolo';
import { KYLAT, type RavintolaKyla } from './data';
import './heroRavintolat.css';

/**
 * Front-page hero: "where to eat?", answered with eight of the site's own city pages and which of their restaurants are open
 * right now (8.12.2026).
 *
 * Same structure as the network hub's approved hero (laplandvibes HeroKohteet) and the December 2026 heroes of
 * laplandhoteldeals, laplandweddings, laplanddeals, laplandnature and laplandbars (HeroKylat, whose CSS this copies): the
 * photograph, the reader's question as the headline, a list to pick from, and one cream card that answers for the picked place
 * with one booking button. Each row's datum is how many of the place's restaurants are open now.
 *
 * Opening hours come from /api/ravintolat-nyt (functions/api/ravintolat-nyt.ts): the app's weekly opening-hours snapshot for this
 * site's restaurants, never a live Google call. Open or closed is worked out here in the browser by the network's shared rule
 * (shared/openNow) and refreshed every minute. A place without data keeps its row and card (restaurants, photo, lodging) and
 * says the hours are missing; the places are the site's own content, not a feed.
 *
 * The card's photograph is one of the place's restaurants in its own picture (restaurant-images.json, kind partner), picked by
 * eye per place in data.ts. Named under the place, so the picture never stands for the town in general.
 *
 *  - Desktop (1024 px+): photo behind everything with one gradient on the text side, headline and the list left, the card right.
 *  - Narrower: the photo is its own clean band on top (no text on it), then the headline, the list as a swipeable row with
 *    arrows, then the card with the button first.
 */

const CJK = /[぀-ヿ㐀-鿿가-힯＀-￯]/;
/** No-break space as a code point: a pasted U+00A0 literal had turned into a plain space here, so units and arrows broke onto their own line. */
const NBSP = String.fromCharCode(0xa0);
/** Word joiner before a restaurant's time: no line break between the name's last word and the time, also where the time starts
 *  with an ideograph ("营业至"), so the time never drops alone onto a line of its own. As a code point, like NBSP above. */
const WJ = String.fromCharCode(0x2060);
/** Lodging partner by page language (Worker SEMBO_MARKETS; CLAUDE.md: name the partner the button reaches). */
const SEMBO_LANGS: Locale[] = ['fi', 'sv', 'de', 'en'];
/** Open restaurants named in the card; the rest are on the city page. */
const NIMETTY = 3;

/** The old hero's seasonal photo (Kemi's Meripuisto pavilion dining room, CC0), now with an 800 px rung for phones. */
const HERO_SRC = seasonal(PHOTO.pavilionWinter, PHOTO.pavilionSummer);

/** Line width in em: a Bebas Neue capital is about 0.42 em (measured 8.12.2026: "SYÖMÄÄN?" 200 px at 60 px; the bars
 *  estimate 0.4 let "MINNE SYÖMÄÄN?" wrap on a 360 px phone), a CJK glyph about 1.05 em. */
const emWidth = (s: string): number =>
  [...s].reduce((w, ch) => w + (CJK.test(ch) ? 1.05 : ch === ' ' || ch === NBSP ? 0.25 : 0.42), 0);

/** One line when it fits the desktop column, otherwise two lines split at the most even space. */
const ONE_LINE_EM = 6.1;
function titleLines(s: string, cjk: boolean): string[] {
  if (cjk) {
    const i = s.search(/[、，,]\s*/);
    return i > 0 ? [s.slice(0, i + 1), s.slice(i + 1).trim()] : [s];
  }
  if (emWidth(s) <= ONE_LINE_EM) return [s];
  let best: string[] = [s];
  let least = Infinity;
  for (let i = s.indexOf(' '); i > 0; i = s.indexOf(' ', i + 1)) {
    const r = [s.slice(0, i), s.slice(i + 1)];
    const m = Math.max(...r.map(emWidth));
    if (m < least) { least = m; best = r; }
  }
  return best;
}

/** The restaurant whose own picture the card shows: the one picked by eye in data.ts, else the first of the place with a
 *  picture of its own or under an open licence (never an AI illustration). */
function kuvaRavintola(list: Restaurant[], valittu: string) {
  const ok = (r: Restaurant) => !!r.photo && (r.photoKind === 'partner' || r.photoKind === 'photo' || r.photoKind === 'commons');
  return list.find((r) => r.name === valittu && ok(r)) ?? list.find(ok) ?? null;
}

const LISTAT = Object.fromEntries(KYLAT.map((k) => [k.slug, restaurantsForCity(k.city)])) as Record<RavintolaKyla, Restaurant[]>;
const KUVAT = Object.fromEntries(KYLAT.map((k) => [k.slug, kuvaRavintola(LISTAT[k.slug], k.kuvaRavintola)])) as Record<RavintolaKyla, Restaurant | null>;

interface Rivi { r: Restaurant; tila: Tila }

export default function HeroRavintolat() {
  const { t } = useTranslation('pages');
  const { to, locale: lang } = useLocale();
  const h = (k: string, o?: Record<string, unknown>) => t(`home.heroCities.${k}`, o) as string;

  const [kuva, setKuva] = useState<Snapshot | null>(null);
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let alive = true;
    fetch('/api/ravintolat-nyt', { headers: { accept: 'application/json' } })
      .then((r) => (r.ok ? (r.json() as Promise<Snapshot>) : null))
      .catch(() => null)
      .then((d) => {
        if (!alive) return;
        if (d && d.places && typeof d.base === 'string') setKuva(d); else setFailed(true);
      });
    // Open and closed change by the minute; the snapshot does not.
    const tick = window.setInterval(() => setNow(new Date()), 60_000);
    return () => { alive = false; window.clearInterval(tick); };
  }, []);

  const [picked, setPicked] = useState<RavintolaKyla>(KYLAT[0].slug);
  const [touched, setTouched] = useState(false);
  const [wide, setWide] = useState(false);
  const intent = useRef(0);
  const listRef = useRef<HTMLUListElement | null>(null);
  const scrolled = useRef<RavintolaKyla | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => { mq.removeEventListener('change', on); window.clearTimeout(intent.current); };
  }, []);

  const pick = useCallback((k: RavintolaKyla) => {
    window.clearTimeout(intent.current);
    setTouched(true);
    setPicked(k);
  }, []);
  /** The pointer picks after a short pause, so crossing the list does not flicker the card. */
  const hover = (k: RavintolaKyla) => {
    window.clearTimeout(intent.current);
    intent.current = window.setTimeout(() => pick(k), 90);
  };

  // Every place's restaurants with a known state now: open first (closing latest first), then closed (opening soonest first).
  const tilat = useMemo(() => {
    const out = {} as Record<RavintolaKyla, Rivi[] | null>;
    for (const k of KYLAT) {
      if (!kuva) { out[k.slug] = null; continue; }
      const rivit: Rivi[] = [];
      for (const r of LISTAT[k.slug]) {
        const tila = tilaNyt(kuva.places[r.googlePlaceId], kuva, now);
        if (tila) rivit.push({ r, tila });
      }
      // Open: the one open longest first (a closing time before 5 am belongs to the night after today).
      const avain = (x: Rivi) => x.tila.auki
        ? -(10_000 + (x.tila.kiinni == null ? 9_999 : (x.tila.kiinni < 300 ? x.tila.kiinni + 1440 : x.tila.kiinni)))
        : (x.tila.avautuu ? x.tila.avautuu.paiva * 1440 + x.tila.avautuu.min : 99_999);
      rivit.sort((a, b) => avain(a) - avain(b));
      out[k.slug] = rivit.length ? rivit : null;
    }
    return out;
  }, [kuva, now]);

  const loading = !kuva && !failed;
  const partner = lang === 'en' ? 'Sembo or Trip.com' : SEMBO_LANGS.includes(lang) ? 'Sembo' : 'Trip.com';
  const name = (s: RavintolaKyla) => t(`cities.${s}.name`) as string;
  const at = (s: RavintolaKyla) => t(`cities.${s}.at`) as string;
  const aukiMaara = (s: RavintolaKyla) => (tilat[s] ?? []).filter((x) => x.tila.auki).length;

  const idx = Math.max(0, KYLAT.findIndex((k) => k.slug === picked));
  const kyla = KYLAT[idx];
  const prev = idx > 0 ? KYLAT[idx - 1] : null;
  const next = idx < KYLAT.length - 1 ? KYLAT[idx + 1] : null;

  // Narrow screens: bring the picked place into the middle of the row (the row moves, the page does not).
  useEffect(() => {
    if (!touched || scrolled.current === picked || wide) return;
    scrolled.current = picked;
    const ul = listRef.current;
    const li = ul?.querySelector<HTMLElement>('button.drh-on')?.parentElement;
    if (!ul || !li) return;
    const left = li.offsetWidth > ul.clientWidth - 28 ? li.offsetLeft - 8 : li.offsetLeft - (ul.clientWidth - li.offsetWidth) / 2;
    ul.scrollTo({ left: Math.max(0, left), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [wide, picked, touched]);

  // The row fades only on the side that has more places (heroRavintolat.css: data-alku-ohi, data-lopussa).
  useEffect(() => {
    const ul = listRef.current;
    if (!ul || wide) return;
    const update = () => {
      const max = ul.scrollWidth - ul.clientWidth;
      ul.toggleAttribute('data-alku-ohi', ul.scrollLeft > 1);
      ul.toggleAttribute('data-lopussa', ul.scrollLeft >= max - 1);
    };
    update();
    ul.addEventListener('scroll', update, { passive: true });
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    if (ro) { ro.observe(ul); ul.querySelectorAll('li').forEach((li) => ro.observe(li)); }
    return () => { ul.removeEventListener('scroll', update); ro?.disconnect(); };
  }, [wide]);

  // ── The picked place's card ─────────────────────────────────────────
  const rivit = tilat[kyla.slug];
  const auki = (rivit ?? []).filter((x) => x.tila.auki);
  const seuraava = !auki.length ? (rivit ?? []).find((x) => !x.tila.auki && x.tila.avautuu) ?? null : null;
  const ctaSid = `hero_city_${kyla.slug}`;
  const kuvaR = KUVAT[kyla.slug];
  const maara = LISTAT[kyla.slug].length;

  const avautuuTeksti = (a: { paiva: number; min: number }) => {
    const time = kello(a.min, lang);
    if (a.paiva <= 0) return h('at', { time });
    if (a.paiva === 1) return h('tomorrowAt', { time });
    return h('dayAt', { day: viikonpaivanNimi(a.paiva, lang, now), time });
  };

  // ── Headline: the site's own h1 words stay as the small line, the question is the large one ──
  const oldH1 = (t('home.heroH1') as string).replace(/\s+/g, ' ').trim()
    // The small line is a label: a closing full stop goes.
    .replace(/[.。]$/, '');
  const title = h('title');
  const cjkTitle = CJK.test(title);
  // CJK lines break after the comma with no space between them (the h1 reads as one sentence).
  const lines = titleLines(title, cjkTitle);
  const em = Math.max(...lines.map(emWidth), 1);
  const lead = h('lead');
  // The desktop list is set as large as its longest name allows (name in em plus the open count beside it).
  const listEm = Math.max(1, ...KYLAT.map((k) => emWidth(name(k.slug)) + 2.6)) * 1.05;

  // ── Photograph: the same seasonal photo the old hero showed ──
  const heroCredit = creditFor(HERO_SRC);

  const linkit = (
    <>
      <Link to={to('/restaurants')} className="drh-linkki" data-umami-event="hero_cities_kaikki">{(t('cities.shared.allRestaurants') as string).replace(/\s*→\s*$/, '')}{NBSP}&rarr;</Link>
      <Link to={to('/fine-dining')} className="drh-linkki" data-umami-event="hero_cities_fine">{t('home.heroCtaFine')}{NBSP}&rarr;</Link>
    </>
  );

  return (
    <section className="drh" aria-labelledby="drh-h1">
      <div className="drh-kehys">
        <div className="drh-media">
          <img src={HERO_SRC} srcSet={photoSrcSet(HERO_SRC)} sizes="100vw" alt={t('home.heroAlt')} className="drh-kuva"
            fetchPriority="high" decoding="async" loading="eager" width={2560} height={1707} />
          <div className="drh-liuku" aria-hidden="true" />
        </div>
      </div>

      <div className="drh-in">
        <div className="drh-vasen">
          <h1 id="drh-h1" className="drh-h1">
            <span className="drh-yla">{oldH1}</span>{' '}
            <span className="drh-iso" data-rivit={lines.length} style={{ ['--h1-em' as string]: em.toFixed(2) } as CSSProperties}>
              {lines.map((r, i) => <span key={i} className="drh-rivi-o">{r}{i < lines.length - 1 && !cjkTitle ? ' ' : ''}</span>)}
            </span>
          </h1>
          <p className={`drh-lead${(CJK.test(lead) ? lead.length > 48 : lead.length > 105) ? ' drh-lead-pitka' : ''}`}>{lead}</p>

          <div className="drh-karuselli" style={{ ['--lista-em' as string]: listEm.toFixed(2) } as CSSProperties}>
            <button type="button" className="drh-nuoli drh-nuoli-e" disabled={!prev} aria-label={prev ? name(prev.slug) : undefined}
              onClick={() => prev && pick(prev.slug)} data-umami-event="hero_cities_nuoli" data-umami-event-suunta="edellinen">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
            </button>
            <ul className="drh-lista" ref={listRef} aria-label={h('listLabel')}>
              {KYLAT.map((k, i) => {
                const on = i === idx;
                const tiedossa = tilat[k.slug];
                const n = aukiMaara(k.slug);
                return (
                  <li key={k.slug}>
                    <button
                      type="button"
                      className={on ? 'drh-on' : undefined}
                      aria-pressed={on}
                      onMouseEnter={() => hover(k.slug)}
                      onMouseLeave={() => window.clearTimeout(intent.current)}
                      onFocus={() => pick(k.slug)}
                      onClick={() => pick(k.slug)}
                      data-umami-event="hero_cities_valinta"
                      data-umami-event-kyla={k.slug}
                    >
                      <span className="drh-nimi">{name(k.slug)}</span>
                      {loading ? <span className="drh-arvo" aria-busy="true">…</span>
                        : tiedossa ? (
                          <span className={`drh-arvo${n ? '' : ' drh-arvo-0'}`}>
                            {n > 0 && <span className="drh-piste" aria-hidden="true" />}
                            {h('openCount', { count: n })}
                          </span>
                        ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
            <button type="button" className="drh-nuoli drh-nuoli-s" disabled={!next} aria-label={next ? name(next.slug) : undefined}
              onClick={() => next && pick(next.slug)} data-umami-event="hero_cities_nuoli" data-umami-event-suunta="seuraava">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
            </button>
          </div>
          <p className="drh-linkit drh-kaikki-tk">{linkit}</p>
        </div>

        <div className="drh-tieto" aria-live="polite" aria-busy={loading || undefined} data-kyla={kyla.slug}>
          <div className="drh-paa">
            <div className="drh-foto-s">
              <div className="drh-foto-k">
                {/* Card photo box: about 130 px on phones, 330 px on tablets, 440 px on desktop. The restaurant's own picture is
                    800 px wide (Mori 605 px), so one file serves every width. */}
                {kuvaR?.photo && (
                  <img key={kuvaR.photo} className="drh-foto" src={kuvaR.photo} alt={kuvaR.name} decoding="async" />
                )}
              </div>
              {/* The source under the photo on phones, in its corner from tablets up (the restaurant cards' own rule:
                  "Kuva: <domain>", small at the photo's lower edge). */}
              {kuvaR?.photoCredit && (
                <p className="drh-kuvaaja">{creditPrefix(PHOTO_BY[lang], lang)}<span translate="no">{kuvaR.photoCredit}</span></p>
              )}
            </div>
            <div className="drh-paa-t">
              <p className="drh-tieto-nimi">{name(kyla.slug)}</p>
              {kuvaR && <p className="drh-meta"><span>{h('pictured', { name: kuvaR.name })}</span></p>}
              <p className="drh-kuvaus">{t(`cities.${kyla.slug}.tagline`)}</p>
            </div>
          </div>

          {/* Facts and the button: one column beside the photo on tablets (button first there), plain flow elsewhere. */}
          <div className="drh-oikea">
            <ul className="drh-faktat">
              {loading ? (
                <li className="drh-lataa-rivi" aria-hidden="true"><Clock aria-hidden="true" /><span className="drh-viiva" /></li>
              ) : !rivit ? (
                <li><Clock aria-hidden="true" /><span className="drh-ala">{h('noHours')}</span></li>
              ) : auki.length > 0 ? (
                <li>
                  <Clock aria-hidden="true" />
                  <span className="drh-auki">
                    <b>{h('openNow')}</b>
                    {auki.slice(0, NIMETTY).map((x) => (
                      <span key={x.r.googlePlaceId} className="drh-ravintola">
                        <span className="drh-rnimi" translate="no">{x.r.name}</span>
                        {x.tila.auki && x.tila.kiinni != null && <span className="drh-aika">{WJ}{h('until', { time: kello(x.tila.kiinni, lang) })}</span>}
                      </span>
                    ))}
                    {auki.length > NIMETTY && <span className="drh-ala">{h('andMore', { count: auki.length - NIMETTY })}</span>}
                  </span>
                </li>
              ) : seuraava && !seuraava.tila.auki && seuraava.tila.avautuu ? (
                // None of the known ones is open: say which opens next. No "all closed": the rest of the place's hours are unknown.
                <li>
                  <Clock aria-hidden="true" />
                  <span className="drh-auki">
                    <b>{h('nextOpen')}</b>
                    <span className="drh-ravintola">
                      <span className="drh-rnimi" translate="no">{seuraava.r.name}</span>
                      <span className="drh-aika">{WJ}{avautuuTeksti(seuraava.tila.avautuu)}</span>
                    </span>
                  </span>
                </li>
              ) : (
                <li><Clock aria-hidden="true" /><span className="drh-ala">{h('noHours')}</span></li>
              )}
              <li>
                <UtensilsCrossed aria-hidden="true" />
                <span>
                  <b>{t('cities.shared.countLabel', { count: maara, at: at(kyla.slug) })}</b>
                  <Link to={to(`/city/${kyla.slug}`)} className="drh-opas" data-umami-event="hero_cities_opas" data-umami-event-kyla={kyla.slug}>
                    {(t('cities.shared.cityPageCta', { at: at(kyla.slug) }) as string).replace(/\s*→\s*$/, '')}{NBSP}&rarr;
                  </Link>
                </span>
              </li>
            </ul>

            <div className="drh-tieto-ala">
              <div className="drh-rivi">
                <p className="drh-missa">{h('priceAt', { partner })}</p>
                <AffiliateCTA partner="hotels" sid={ctaSid} destination={kyla.city} className="drh-nappi drh-varaa">
                  {t('cities.shared.stayCta', { at: at(kyla.slug) })}
                </AffiliateCTA>
              </div>
              {kuva && rivit && (
                <p className="drh-nahty"><span className="drh-piste" aria-hidden="true" />{h('read', { d: paivitetty(kuva.generatedAt, lang) })}</p>
              )}
              <p className="drh-ilmoitus">{h('disclosure')}</p>
            </div>
          </div>
        </div>

        <p className="drh-linkit drh-kaikki-kapea">{linkit}</p>

        {heroCredit && (
          <p className="drh-krediitti">
            {creditPrefix(PHOTO_BY[lang], lang)}
            <CreditLinks c={heroCredit} locale={lang} linkClass="" />
          </p>
        )}
      </div>
    </section>
  );
}
