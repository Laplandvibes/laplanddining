import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';
import { useLang, useLocalePath } from '../i18n/useLang';
import { formatDate, readingTime } from './format';
import { johdannonLeveys, otsikkorivit, sovitaJohdanto } from './kortti';
import { SITE } from './site';
import { sido } from './sido';
import type { NewsMeta, NewsText, NewsUi } from './types';

/**
 * Juttukortti, sama kuin laplandvibes.comin juttulistassa: kuva 16:9, otsikko kahdella rivillä, johdanto kolmella, päivä ja
 * lukuaika sekä linkki. Rivimäärä on sama jokaisessa kortissa, joten rinnakkaisten korttien osat ovat samalla korkeudella
 * eikä mihinkään jää tyhjää (Vesa ja Hero 23.12.2026). Rivijako: kortti.ts, tyylit: news.css "Juttukortti", mittari:
 * OpenBot/Shared/portit/korttiportti.mjs. Lähteet ovat jutun lopussa, eivät kortissa.
 * `wide` = kuva vasemmalla ja teksti oikealla (yksin jäävä kortti ei näytä tyhjältä rivin puolikkaalta).
 * `level` = otsikkotaso sivun rakenteessa (listaussivulla h2, etusivun osiossa h3).
 *
 * Mittaus (06-mittaus): sisäinen linkki, ei lomake ⇒ vain data-umami-event-attribuutti,
 * pinta dataan. Ei JS:ää, ei vaikutusta linkin toimintaan.
 */
export default function NewsCard({ meta, text, ui, surface, wide = false, level = 2, eka = false }: {
  meta: NewsMeta; text: NewsText; ui: NewsUi; surface: string; wide?: boolean; level?: 2 | 3; /** Ensimmäisessä ruudussa näkyvä kortti: kuva ladataan heti. */ eka?: boolean;
}) {
  const lang = useLang();
  const to = useLocalePath();
  const href = to(`${SITE.path}/${meta.slug}`);
  const H = level === 2 ? 'h2' : 'h3';
  const track = { 'data-umami-event': 'news_open', 'data-umami-event-surface': surface, 'data-umami-event-slug': meta.slug };
  const { rivit, vali, em } = otsikkorivit(text.title, lang);
  const johdanto = sido(text.dek);

  // Pitkä johdanto päättyy kolmannella rivillä kokonaiseen sanaan. Lasketaan uudelleen, kun kortin leveys tai kirjasin vaihtuu.
  const dek = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const p = dek.current, runko = p?.parentElement;
    if (!p || !runko) return;
    let leveys = -1, elossa = true;
    const sovita = () => {
      if (!elossa || runko.clientWidth === leveys) return;
      leveys = runko.clientWidth;
      sovitaJohdanto(p, johdanto, lang);
    };
    sovita();
    const vahti = new ResizeObserver(sovita);
    vahti.observe(runko);
    document.fonts?.ready.then(() => { leveys = -1; sovita(); });
    return () => { elossa = false; vahti.disconnect(); };
  }, [johdanto, lang]);

  return (
    <article className={'nw-card' + (wide ? ' nw-card-wide' : '')}>
      <Link to={href} className="nw-card-img" tabIndex={-1} aria-hidden="true" {...track}>
        <img
          src={meta.hero.srcSmall}
          srcSet={`${meta.hero.srcSmall} 800w, ${meta.hero.src} 1600w`}
          sizes={wide ? '(min-width: 900px) 620px, 100vw' : '(min-width: 1024px) 600px, 100vw'}
          width={800}
          height={Math.round((800 * meta.hero.height) / meta.hero.width)}
          loading={eka ? 'eager' : 'lazy'}
          fetchPriority={eka ? 'high' : undefined}
          decoding="async"
          alt=""
          style={meta.hero.position ? { objectPosition: meta.hero.position } : undefined}
        />
      </Link>
      <div className="nw-card-body">
        <H className="nw-card-title" style={{ '--rivi': (em * 1.045).toFixed(2) } as CSSProperties}>
          <Link to={href} {...track}><span>{rivit[0]}</span>{rivit[1] && <>{vali}<span>{rivit[1]}</span></>}</Link>
        </H>
        <p ref={dek} className="nw-card-dek" style={{ '--mitta': `${(johdannonLeveys(johdanto) / 2.3).toFixed(1)}em` } as CSSProperties}>{johdanto}</p>
        <p className="nw-card-meta">
          <time dateTime={meta.date}>{formatDate(meta.date, lang)}</time>{' '}
          <span className="nw-card-aika"><Clock aria-hidden="true" />{readingTime(text.body, lang, ui.ui.minShort)}</span>
        </p>
        <Link to={href} className="nw-card-more" tabIndex={-1} aria-hidden="true" {...track}>{ui.ui.readMore} →</Link>
      </div>
    </article>
  );
}
