import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { fraasiLapset } from '../cjk/otsikko';
import { OPAS, TEKSTIT, type Kieli } from './tekstit';
import { KORTIN_FONTTI, KORTIN_TYYLIT } from './tyylit';

/**
 * Verkoston uutiskirjekortti: sama kuin laplandvibes.comin etusivulla, kaikilla sivustoilla ja 12 kielellä.
 *
 * Sivusto valitsee vain nämä:
 *   source   tilauksen lähdetunnus. Pidä sivuston nykyinen tunnus, jotta tilausluvut jatkuvat.
 *   intro    johdannon aihe sivuston omilla, jo käännetyillä lauseilla. Ilman tätä näkyy verkoston yhteinen johdanto.
 *   guide    vain laplandtransport.com, jossa tilaaja saa liikenneoppaan ja kortilla on oppaan otsikko.
 *   guides   vain laplandgifts.com, jossa tilaajalle on luvattu kaksi opasta. Otsikko on sama kuin muilla, ja lupaus on johdannossa.
 *            Oppaat ladataan napeista tilauksen jälkeen, myös silloin, kun osoite oli jo listalla.
 *   topColor osion yläväri, kun yllä oleva osio on tumma: sama väri kuin sen alareunassa, esimerkiksi "#0F172A". Tausta alkaa siitä
 *            ja liukuu suoraan alaosan siniseen. Väri voi vaihdella sivuittain. Vaalean osion alla kenttää ei anneta.
 * Otsikko, nappi, logo, pinkki viiva, Vesan kuva, mitat, kortin värit ja suostumus ovat kaikilla samat, eikä niille ole valitsinta.
 *
 *   <UutiskirjeKortti siteId="laplandactivities" source="laplandactivities-inline" lang={lang} intro={JOHDANTO}
 *     supabaseUrl={SUPABASE_URL} supabaseAnonKey={SUPABASE_ANON_KEY} onSubscribed={trackNewsletterSignup} />
 *
 * Tyylit tulevat mukana (tyylit.ts), joten sivuston tyylitiedostoihin ei lisätä mitään. Sivuston public-kansiossa pitää olla
 * lv-logo-vaalea.svg, vesa-founder.webp ja kirje/schibsted-grotesk-latin.woff2 (lv-ops: scripts/assets/uutiskirjeikkuna).
 * Kortti on sivun viimeinen osio, koska sen tausta jatkuu alaosan siniseen.
 */
export interface UutiskirjeKorttiProps {
  /** Sivuston tunnus, esimerkiksi 'laplandstays'. */
  siteId: string;
  /** Sivun kieli. Myös lyhenteet br, cn, kr ja jp kelpaavat. */
  lang: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  /** Tilauksen lähdetunnus. Oletus `<siteId>-inline`. */
  source?: string;
  intro?: Partial<Record<Kieli, string>>;
  guide?: { href: string };
  /** `label` on oppaan nimi sivun kielellä. */
  guides?: readonly { href: string; label: string }[];
  /** Yllä olevan tumman osion väri. Ilman tätä osion tausta alkaa vaaleansinisestä. */
  topColor?: string;
  /** Tietosuojaselosteen polku ilman kielietuliitettä. */
  privacyHref?: string;
  /** Uusi tilaus onnistui (ei silloin, kun osoite oli jo listalla). */
  onSubscribed?: (source: string) => void;
}

const POLUT: Partial<Record<Kieli, string>> = { 'pt-BR': 'br', 'zh-CN': 'cn', ko: 'kr' };

export function kortinKieli(lang: string | undefined): Kieli {
  const l = (lang || 'en').toLowerCase();
  if (/^(pt|br)/.test(l)) return 'pt-BR';
  if (/^(zh|cn)/.test(l)) return 'zh-CN';
  if (/^(ko|kr)/.test(l)) return 'ko';
  if (/^(ja|jp)/.test(l)) return 'ja';
  const k = l.split('-')[0];
  return k in TEKSTIT ? (k as Kieli) : 'en';
}

/** `/privacy` suomeksi: `/fi/privacy/`. Valmiiksi etuliitteellinen tai ulkoinen osoite jää ennalleen, loppuun tulee kauttaviiva. */
export function tietosuojaPolku(href: string, kieli: Kieli): string {
  const etu = kieli === 'en' ? '' : `/${POLUT[kieli] ?? kieli}`;
  const oma = href.startsWith('/') && !href.startsWith('//');
  const polku = oma && etu && href !== etu && !href.startsWith(`${etu}/`) ? etu + href : href;
  return polku.replace(/^([^?#]*[^/?#])(?=[?#]|$)/, '$1/');
}

function track(event: string, data: Record<string, unknown>) {
  try {
    (window as unknown as { umami?: { track: (e: string, d?: unknown) => void } }).umami?.track(event, data);
  } catch { /* mittaus ei saa estää tilausta */ }
}

type Tila = 'idle' | 'loading' | 'success' | 'already' | 'error';

/** Lomakkeen tilalle tuleva kiitos ja oppaat. */
export function KortinKiitos({ tila, kieli, guide, guides }: { tila: 'success' | 'already'; kieli: Kieli } & Pick<UutiskirjeKorttiProps, 'guide' | 'guides'>) {
  const t = TEKSTIT[kieli], uusi = tila === 'success', pinta = uusi ? 'signup_success' : 'already_subscribed';
  return (
    <div className="lvuk-oikea lvuk-valmis" role="status">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21.801 10A10 10 0 1 1 17 3.335" /><path d="m9 11 3 3L22 4" /></svg>
      <p><strong>{uusi ? t.successHeadline : t.alreadyHeadline}</strong></p>
      <p>{uusi ? t.successBody : t.alreadyBody}</p>
      {guide && (
        <a className="lvuk-nappi" href={guide.href} target="_blank" rel="noopener" data-umami-event="guide_download" data-umami-event-surface={pinta} data-umami-event-guide={kieli}>
          {uusi ? OPAS[kieli].download : OPAS[kieli].open}
        </a>
      )}
      {guides && guides.length > 0 && (
        <div className="lvuk-oppaat">
          {guides.map(({ href, label }) => (
            <a key={href} className="lvuk-nappi" href={href} download data-umami-event="guide_download" data-umami-event-surface={pinta} data-umami-event-guide={href.split('/').pop()}>
              {label}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 15V3M7 10l5 5 5-5M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /></svg>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

export default function UutiskirjeKortti({ siteId, lang, supabaseUrl, supabaseAnonKey, source = `${siteId}-inline`, intro, guide, guides, topColor, privacyHref = '/privacy', onSubscribed }: UutiskirjeKorttiProps) {
  const kieli = kortinKieli(lang);
  const t = TEKSTIT[kieli];
  const opas = guide ? OPAS[kieli] : null;
  const kieliohje = opas ? opas.letterLanguage : t.letterLanguage;
  const cjk = kieli === 'ja' || kieli === 'zh-CN' || kieli === 'ko';

  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [consented, setConsented] = useState(false);
  const [tila, setTila] = useState<Tila>('idle');
  const [virhe, setVirhe] = useState('');
  const [omaFontti] = useState(() => typeof document !== 'undefined' && [...(document.fonts ?? [])].some((f) => /Schibsted Grotesk/.test(f.family)));

  const mittaus = { surface: 'inline', lang: kieli };
  const osio = useRef<HTMLElement | null>(null);
  const aloitettu = useRef(false);
  const estettyJuuri = useRef(false);
  useEffect(() => {
    const el = osio.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      track('nl_view', mittaus);
      io.disconnect();
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const aloita = () => {
    if (aloitettu.current) return;
    aloitettu.current = true;
    track('nl_start', mittaus);
  };
  /** Selain pysäyttää lähetyksen tyhjään kenttään ennen onSubmitia. Yksi merkintä yritystä kohti. */
  const estetty = (e: FormEvent<HTMLFormElement>) => {
    if (estettyJuuri.current) return;
    estettyJuuri.current = true;
    window.setTimeout(() => { estettyJuuri.current = false; }, 400);
    track('nl_blocked', { ...mittaus, reason: (e.target as HTMLInputElement).type === 'checkbox' ? 'consent' : 'email' });
  };

  const laheta = async (e: FormEvent) => {
    e.preventDefault();
    if (tila === 'loading') return;
    if (!email || !consented) {
      track('nl_blocked', { ...mittaus, reason: !email ? 'email' : 'consent' });
      return;
    }
    setTila('loading');
    setVirhe('');
    track('nl_submit', mittaus);
    try {
      const res = await fetch(`${supabaseUrl}/functions/v1/send-welcome-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${supabaseAnonKey}` },
        body: JSON.stringify({ email, source, website, site: siteId, language: kieli, channel: 'inline', consent: true, ageConfirmed: true, consentText: t.consent }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t.error);
      if (data.alreadySubscribed) {
        setTila('already');
        track('nl_success', { ...mittaus, already: true });
      } else {
        setTila('success');
        track('nl_success', mittaus);
        onSubscribed?.(source);
      }
      setEmail('');
    } catch (err) {
      setTila('error');
      // Lukija saa virheen omalla kielellään. Palvelimen ja selaimen omat lauseet ("Failed to fetch") ovat englantia, joten ne
      // menevät vain mittaukseen (25.12.2026).
      setVirhe(t.error);
      track('nl_error', { ...mittaus, reason: err instanceof Error ? err.message.slice(0, 60) : '' });
    }
  };

  return (
    <section ref={osio} id="newsletter" className={`lvuk${cjk ? ' lvuk-cjk' : ''}${kieli === 'ko' ? ' lvuk-ko' : ''}${topColor ? ' lvuk-ylavari' : ''}`} style={topColor ? ({ '--lvuk-yla': topColor } as CSSProperties) : undefined}>
      <style>{(omaFontti ? '' : KORTIN_FONTTI) + KORTIN_TYYLIT}</style>
      <div className="lvuk-kortti">
        <div className="lvuk-vasen">
          <h2 className="lvuk-otsikko">
            <span className="lvuk-logo notranslate" translate="no"><img src="/lv-logo-vaalea.svg" alt="#LAPLANDVIBES" width={135} height={17} /></span>
            {fraasiLapset(opas ? opas.headline : t.headline)}
          </h2>
          <p className="lvuk-johdanto">{fraasiLapset(intro?.[kieli] ?? t.intro)}</p>
          <div className="lvuk-perustaja">
            <img src="/vesa-founder.webp" alt={t.founderAlt ?? t.founder} width={96} height={96} loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            <div>
              <p>{t.founder}</p>
              <p>{t.founderNote}</p>
            </div>
          </div>
        </div>
        {tila === 'success' || tila === 'already' ? (
          <KortinKiitos tila={tila} kieli={kieli} guide={guide} guides={guides} />
        ) : (
          <form className="lvuk-oikea" onSubmit={laheta} onInvalidCapture={estetty}>
            <input className="lvuk-ansa" type="text" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" data-1p-ignore data-lpignore data-form-type="other" aria-hidden="true" />
            <div className="lvuk-kentta">
              <label htmlFor="nl-inline-email">{t.email}</label>
              {kieliohje && <p id="nl-inline-email-lang" className="lvuk-kieli">{kieliohje}</p>}
              <input
                id="nl-inline-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                placeholder={t.example}
                aria-describedby={kieliohje ? 'nl-inline-email-lang' : undefined}
                disabled={tila === 'loading'}
                onFocus={aloita}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <label className="lvuk-suostumus">
              <input type="checkbox" required checked={consented} onChange={(e) => setConsented(e.target.checked)} />
              <span>{t.consent.replace(/(\d) (?=\S)/g, '$1\u00a0').replace(/(\d)(?=[周岁歳세])/g, '$1\u2060')}{' '}<a href={tietosuojaPolku(privacyHref, kieli)} target="_blank" rel="noopener">{t.privacy}</a></span>
            </label>
            <button type="submit" disabled={tila === 'loading'} className="lvuk-nappi">
              {tila === 'loading' && <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg>}
              {tila === 'loading' ? t.loading : t.submit}
            </button>
            <p className="lvuk-lupaus">{t.promise}</p>
            {tila === 'error' && (
              <p role="alert" className="lvuk-virhe">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" /></svg>
                {virhe}
              </p>
            )}
          </form>
        )}
      </div>
    </section>
  );
}
