import type { ReactNode } from 'react';

/**
 * Googlen arvosana korteissa ja listoissa (Vesa 31.12.2026): pinkki tähti, iso lihavoitu luku ja arvostelujen määrä linkkinä.
 * Sama osa ja samat mitat kuin laplandhuskysafarisissa. Tyylit arvosana.css. Kapeassa kortissa määrä on omalla rivillään luvun alla.
 */
export default function Arvosana({ arvo, maara, href, rel = 'nofollow noopener', title, nimi, lisa }: {
  /** Luku lukijan kielen muodossa, esimerkiksi "4,8". */
  arvo: string;
  /** Määrä ja lähde, esimerkiksi "107 arvostelua Googlessa". */
  maara: string;
  href?: string | null;
  rel?: string;
  title?: string;
  /** Koko lause ruudunlukijalle. */
  nimi?: string;
  lisa?: ReactNode;
}) {
  const sisus = (
    <>
      <span className="ev-arvosana-luku">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1.9l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.8l-6.3 3.5L7 14.2 1.8 9.3l7.1-.9z" /></svg>
        <b>{arvo}</b>
      </span>{' '}
      {/* Luku ja sana pysyvät yhdessä, eikä rivi katkea yhdysmerkin kohdalta. */}
      <span className="ev-arvosana-maara">{maara.replace(/(\d) (?=\D)/g, '$1\u00a0').replace(/-/g, '-\u2060')}</span>
      {lisa}
    </>
  );
  return (
    <div className="ev-arvosana-rivi">
      {href
        ? <a className="ev-arvosana" href={href} target="_blank" rel={rel} title={title} aria-label={nimi} data-google-rating={arvo}>{sisus}</a>
        : <p className="ev-arvosana" title={title}>{sisus}</p>}
    </div>
  );
}
