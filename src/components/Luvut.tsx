import type { ReactNode } from 'react';
import { Trans } from 'react-i18next';
import { useLocale } from '../i18n/useLocale';
import { kuva } from '../data/images';
import { imageAlt } from '../data/imageAlts';

export interface Luku {
  title: string;
  paragraphs: string[];
  /** Luvun ydin yhtenä lauseena. */
  quote?: string;
  /** Numerot riveinä: nimi vasemmalla, luku oikealla. */
  figures?: { value: string; label: string }[];
  figuresLabel?: string;
}

/** Sivun luvut yhdellä silmäyksellä: numero ja otsikko, napautus vie lukuun. */
export function LukuLista({ otsikko, luvut }: { otsikko: string; luvut: Luku[] }) {
  return (
    <nav className="ld-lukulista" aria-label={otsikko}>
      <p>{otsikko}</p>
      <ol>
        {luvut.map((l, i) => (
          <li key={l.title}><a href={`#chapter-${i + 1}`}><b aria-hidden="true">{i + 1}</b><span>{l.title}</span></a></li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * Artikkelisivun luvut (ruokahistoria, lähiruoka): kuva ja teksti rinnakkain samassa paneelissa, kuva vuorotellen vasemmalla ja oikealla.
 * Otsikko kertoo väitteen, sen alla on ydin tai numerot ennen leipätekstiä (Vesa 7.9.2026: "en usko että tänä päivänä moni jaksa lukea").
 */
export default function Luvut({ avain, luvut, kuvat, lisa }: {
  /** pages.json-polku, esim. 'foodHistory.sections'. */
  avain: string;
  luvut: Luku[];
  /** `suurennus` rajaa näytöllä pois arkistokuvan mustan skannausreunan. Tiedostoa ei muokata. */
  kuvat: { nimi: string; kohta?: string; suurennus?: number }[];
  lisa?: (i: number) => ReactNode;
}) {
  const { locale } = useLocale();
  return (
    <div className="ld-luvut">
      {luvut.map((l, i) => {
        const x = kuvat[i] ?? kuvat[0];
        const k = kuva(x.nimi);
        return (
          <article key={l.title} id={`chapter-${i + 1}`} className={`ev-paneeli ev-jako${i % 2 ? ' ld-jako-oikea' : ''}`}>
            <div className="ev-jako-kuva">
              <img src={k.src} srcSet={k.srcSet} sizes={`(min-width: 1024px) max(790px, ${Math.round((560 * k.w) / k.h)}px), 100vw`} alt={imageAlt(k.src, locale)} width={k.w} height={k.h} loading="lazy" decoding="async" style={x.kohta || x.suurennus ? { objectPosition: x.kohta, transform: x.suurennus ? `scale(${x.suurennus})` : undefined } : undefined} />
            </div>
            <div className="ev-jako-teksti ev-jako-teksti--vasen ld-luku-teksti">
              <h2 className="ev-h2">{l.title}</h2>
              {l.figures && l.figures.length > 0 ? (
                <div className="ld-numerot">
                  {l.figuresLabel && <p>{l.figuresLabel}</p>}
                  <dl>{l.figures.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl>
                </div>
              ) : l.quote ? <p className="ld-ydin">{l.quote}</p> : null}
              {l.paragraphs.map((p, j) => (
                <p key={p}><Trans ns="pages" i18nKey={`${avain}.${i}.paragraphs.${j}`} components={{ em: <em />, strong: <strong /> }} defaults={p} /></p>
              ))}
              {lisa?.(i)}
            </div>
          </article>
        );
      })}
    </div>
  );
}
