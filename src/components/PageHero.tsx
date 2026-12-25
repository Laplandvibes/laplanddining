import type { ReactNode } from 'react';
import { useLocale } from '../i18n/useLocale';
import { kuva } from '../data/images';
import { imageAlt } from '../data/imageAlts';
import PageBreadcrumb from './PageBreadcrumb';

/**
 * Alasivun yläosa (malli laplandskiresorts.com, SAANNOT 101, 113, 117, 121): puhelimella kuva ylhäällä liukuen pohjaan ja teksti alla,
 * tietokoneella valkoinen pyöristetty kortti, jossa teksti vasemmalla ja puhdas valokuva oikealla ilman tummennusta tai kuvatekstiä.
 * Kuvan tekijä on sivun lopussa (KuvienTekijat).
 */
export default function PageHero({ nimi, kohta, otsikko, johdanto, sivunNimi, matala = false, children }: {
  /** Kuvan nimi images.ts:ssä. */
  nimi: string;
  /** object-position, kun kuvan aihe ei ole keskellä. */
  kohta?: string;
  otsikko: ReactNode;
  johdanto?: ReactNode;
  /** Murupolun viimeinen osa, kun sivu ei ole valikossa (paikkakunta). */
  sivunNimi?: string;
  /** Puhelimella matalampi kuva, jotta valinta tai lista alkaa ensimmäisellä ruudulla. */
  matala?: boolean;
  children?: ReactNode;
}) {
  const { locale } = useLocale();
  const k = kuva(nimi);
  // Kuva täyttää laatikon korkeussuunnassa, joten leveä kuva tarvitsee laatikkoa leveämmän tiedoston.
  const leveys = (korkeus: number) => Math.round((korkeus * k.w) / k.h);
  return (
    <section className={`ld-hero${matala ? ' ld-hero--matala' : ''}`}>
      <div className="ev-sisus">
        <div className="ld-hero-kortti">
          <div className="ld-hero-kuva">
            <img
              src={k.src}
              srcSet={k.srcSet}
              sizes={`(min-width: 1024px) max(min(52vw, 780px), ${leveys(500)}px), (min-width: 640px) max(100vw, ${leveys(340)}px), max(100vw, ${leveys(240)}px)`}
              alt={imageAlt(k.src, locale) || sivunNimi || ''}
              width={k.w}
              height={k.h}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              style={kohta ? { objectPosition: kohta } : undefined}
            />
          </div>
          <div className="ld-levy">
            <div className="ld-murut"><PageBreadcrumb nimi={sivunNimi} /></div>
            <h1>{otsikko}</h1>
            {johdanto && <p className="ld-levy-johdanto">{johdanto}</p>}
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
