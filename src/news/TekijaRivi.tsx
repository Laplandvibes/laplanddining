/**
 * Jutun tekijärivi ja jakolaatat, sama rakenne kuin laplandvibes.comin artikkeleissa (sääntö 106, Vesa 23.12.2026).
 * Malli: hubin src/blog/ArticleByline.tsx ja src/blog/ShareBar.tsx (6b33da44). Alle 1024 px:n leveydellä yksi matala rivi: kuvake,
 * nimi, sen alla päivä ja lukuaika, oikealla jakokuvake (Hero 23.12.2026). Tietokoneella yksi rivi, jossa tiedot ovat omissa
 * ruuduissaan ja --osia (ruutujen määrä) jakaa tyhjän tilan tasan. Tyylit: mitat.css "TEKIJÄRIVI". Jakotekstit tulevat
 * yhteisestä osasta src/shared/ShareBar/copy.ts, palvelujen merkit ovat niiden omissa väreissä (sääntö 69).
 */
import { useState, type CSSProperties, type ReactElement } from 'react';
import { SHARE_COPY, shareLang } from '../shared/ShareBar/copy';
import { nimenTarve, type RivinOsa } from './tekijanRivi';
import type { NewsLang } from './types';

type Net = 'whatsapp' | 'facebook' | 'linkedin' | 'x' | 'email';

const MERKKI: Record<Exclude<Net, 'email'>, { nimi: string; vari: string; d: string }> = {
  whatsapp: { nimi: 'WhatsApp', vari: '#25D366', d: 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z' },
  facebook: { nimi: 'Facebook', vari: '#0866FF', d: 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z' },
  linkedin: { nimi: 'LinkedIn', vari: '#0A66C2', d: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z' },
  x: { nimi: 'X', vari: '#000000', d: 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z' },
};

const pageUrl = () => (typeof window === 'undefined' ? '' : window.location.origin + window.location.pathname);

const jakoHref = (net: Net, url: string, title: string) => {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  switch (net) {
    case 'whatsapp': return `https://api.whatsapp.com/send?text=${u}`;
    case 'facebook': return `https://www.facebook.com/sharer/sharer.php?u=${u}`;
    case 'linkedin': return `https://www.linkedin.com/sharing/share-offsite/?url=${u}`;
    case 'x': return `https://twitter.com/intent/tweet?url=${u}&text=${t}`;
    case 'email': return `mailto:?subject=${t}&body=${u}`;
  }
};

/** Vain kosketusnäytöllä: tietokoneen oma jakoikkuna ei tunne verkkopalveluita. */
const laitteenJako = () =>
  typeof navigator !== 'undefined' && typeof navigator.share === 'function' &&
  typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

const viiva = { width: 28, height: 28, viewBox: '0 0 24 24', fill: 'none', stroke: '#002F6C', strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;
const Kirje = (): ReactElement => <svg {...viiva}><rect x="2.5" y="4.5" width="19" height="15" rx="2.6" /><path d="m3.4 6.6 8.6 6.6 8.6-6.6" /></svg>;
const Linkki = (): ReactElement => <svg {...viiva}><path d="M10 13.6a4.6 4.6 0 0 0 6.9.5l2.9-2.9a4.6 4.6 0 0 0-6.5-6.5l-1.6 1.6" /><path d="M14 10.4a4.6 4.6 0 0 0-6.9-.5l-2.9 2.9a4.6 4.6 0 0 0 6.5 6.5l1.6-1.6" /></svg>;

function Kohteet({ lang, title, surface }: { lang: NewsLang; title: string; surface: 'top' | 'end' }) {
  const c = SHARE_COPY[shareLang(lang)];
  const [copied, setCopied] = useState(false);
  const url = pageUrl();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch { /* leikepöytä estetty: osoite on yhä osoiterivillä */ }
  };
  return (
    <ul className="nwa-jako" role="list">
      {(['whatsapp', 'facebook', 'linkedin', 'x', 'email'] as const).map((net) => (
        <li key={net}>
          <a
            href={jakoHref(net, url, title)}
            target={net === 'email' ? undefined : '_blank'}
            rel={net === 'email' ? undefined : 'noopener'}
            className="nwa-jako-laatta"
            data-umami-event="share"
            data-umami-event-network={net}
            data-umami-event-surface={surface}
          >
            {net === 'email'
              ? <Kirje />
              : <svg viewBox="0 0 24 24" width={28} height={28} fill={MERKKI[net].vari} aria-hidden="true"><path d={MERKKI[net].d} /></svg>}
            {net === 'email' ? c.email : <span translate="no">{MERKKI[net].nimi}</span>}
          </a>
        </li>
      ))}
      <li>
        <button type="button" onClick={copy} className="nwa-jako-laatta" data-umami-event="share" data-umami-event-network="copy" data-umami-event-surface={surface}>
          <Linkki />
          <span aria-live="polite">{copied ? c.copied : c.copy}</span>
        </button>
      </li>
    </ul>
  );
}

export function TekijaRivi({ lang, title, nimi, lyhyt, rooli, rivi, tiedot }: {
  lang: NewsLang; title: string; nimi: string; rooli: string;
  /** Sivuston nimi: näkyy puhelimella nimen tilalla, kun koko nimi ei mahdu riville ("Redacción de LaplandSkiResorts"). */
  lyhyt: string;
  /** Päivä, päivityspäivä ja lukuaika yhdellä rivillä alle 1024 px:n leveydellä (tekijanRivi.ts). */
  rivi: { paiva: string; paivitys?: RivinOsa; luku: RivinOsa };
  tiedot: { nimi: string; arvo: string; aika?: string }[];
}) {
  const [open, setOpen] = useState(false);
  const click = async () => {
    if (laitteenJako()) {
      try { await navigator.share({ title, url: pageUrl() }); } catch { /* peruttu */ }
      return;
    }
    setOpen((o) => !o);
  };
  return (
    <div className="nwa-tekijakortti">
      <div className="nwa-tekija">
        <img src="/favicon.svg" alt="" width={50} height={50} decoding="async" />
        <div>
          <p className="nwa-tekija-nimi" style={{ '--tarve': nimenTarve(nimi) } as CSSProperties}>
            <span className="nwa-tekija-koko">{nimi}</span>{' '}<span className="nwa-tekija-lyhyt" aria-hidden="true">{lyhyt}</span>
          </p>
          <p className="nwa-tekija-rivi">
            <time dateTime={tiedot[0].aika}>{rivi.paiva}</time>
            {[rivi.paivitys, rivi.luku].map((osa) => osa && (
              <span key={osa.teksti} className="nwa-tekija-osa" style={{ '--tarve': osa.tarve } as CSSProperties}>{osa.teksti}</span>
            ))}
          </p>
          <p className="nwa-tekija-rooli">{rooli}</p>
        </div>
      </div>
      <dl className="nwa-tekija-tiedot" style={{ '--osia': tiedot.length } as CSSProperties}>
        {tiedot.map((t) => (
          <div key={t.nimi}>
            <dt>{t.nimi}</dt>
            <dd>{t.aika ? <time dateTime={t.aika}>{t.arvo}</time> : t.arvo}</dd>
          </div>
        ))}
      </dl>
      <div className="nwa-tekija-jako">
        <button type="button" onClick={click} aria-expanded={open} className="nwa-tekija-jaa" data-umami-event="share_open" data-umami-event-surface="top">
          <svg viewBox="0 0 24 24" width={18} height={18} fill="currentColor" aria-hidden="true"><path d="M18 16.1c-.8 0-1.5.3-2 .8l-7.1-4.1c.1-.3.1-.5.1-.8s0-.5-.1-.8l7-4.1c.5.5 1.3.8 2.1.8a3 3 0 1 0-3-3c0 .3 0 .5.1.8L8 9.8C7.5 9.3 6.8 9 6 9a3 3 0 1 0 0 6c.8 0 1.5-.3 2-.8l7.1 4.2c-.1.2-.1.5-.1.7a2.9 2.9 0 1 0 3-3Z" /></svg>
          <span>{SHARE_COPY[shareLang(lang)].heading}</span>
        </button>
      </div>
      {open && <div className="nwa-tekija-kohteet"><Kohteet lang={lang} title={title} surface="top" /></div>}
    </div>
  );
}

/** Jutun loppu: otsikko ja kuusi samanlaista laattaa aina näkyvissä. */
export function JakoLoppu({ lang, title }: { lang: NewsLang; title: string }) {
  return (
    <section className="nwa-jakoloppu">
      <h2>{SHARE_COPY[shareLang(lang)].heading}</h2>
      <Kohteet lang={lang} title={title} surface="end" />
    </section>
  );
}
