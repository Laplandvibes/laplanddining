import { use } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLang, useLocalePath } from '../i18n/useLang';
import { ARTICLE_BY_SLUG, ARTICLES, loadAllTexts, loadText, loadUi } from './registry';
import { formatDate, readingMinutes, readingTime, shortDate } from './format';
import Prose from './Prose';
import { otsikko } from './otsikko';
import { sido, sidoTeksti } from './sido';
import { Kuvateksti } from './kuvaEmbed';
import { JakoLoppu, TekijaRivi } from './TekijaRivi';
import { tekijanRivi } from './tekijanRivi';
import { NewsAds, NewsChrome, NotFoundPage, SITE, useNewsHead } from './site';
import type { NewsMeta } from './types';
import { Erotinrivi } from '../shared/Erotin';

/** Kuva on säiliön levyinen: enintään 1240 px (news.css .nwa-sailio). */
const KUVAN_KOOT = '(min-width: 1400px) 1240px, (min-width: 1024px) calc(100vw - 96px), 100vw';

export default function NewsArticle() {
  const { slug = '' } = useParams();
  const meta = ARTICLE_BY_SLUG[slug];
  if (!meta) return <NotFoundPage />;
  return <ArticleView key={meta.slug} meta={meta} />;
}

function ArticleView({ meta }: { meta: NewsMeta }) {
  const lang = useLang();
  const to = useLocalePath();
  const text = use(loadText(meta.slug, lang));
  const ui = use(loadUi(lang));
  const all = use(loadAllTexts(lang));
  const others = ARTICLES.filter((a) => a.slug !== meta.slug).slice(0, 3);
  const path = `${SITE.path}/${meta.slug}`;
  const canonical = `${SITE.origin}${to(path)}/`;
  const image = `${SITE.origin}${meta.hero.src}`;
  const isoin = meta.hero.srcLargeWidth ?? 2400;

  const head = useNewsHead({
    title: text.seoTitle ?? text.title,
    description: text.description,
    path,
    image,
    breadcrumbs: [
      { name: ui.ui.home, path: to('/') },
      { name: ui.section, path: to(SITE.path) },
      { name: text.title, path: to(path) },
    ],
    jsonLd: [{
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: text.title,
      description: text.description,
      image: [image],
      datePublished: meta.date,
      dateModified: meta.updated ?? meta.date,
      author: { '@type': 'Organization', name: SITE.name, url: SITE.origin },
      publisher: { '@type': 'Organization', name: SITE.name, logo: { '@type': 'ImageObject', url: `${SITE.origin}/favicon.svg` } },
      mainEntityOfPage: canonical,
      citation: meta.sources.map((s) => s.localized?.[lang]?.url ?? s.url),
    }],
  });

  const uutiset = to(SITE.path);
  return (
    <NewsChrome current={path}>
      {head}
      {/* Sama artikkelipohja kuin laplandvibes.comissa (sääntö 106, Vesa 23.12.2026: "artikkelin alku on ihan erilainen kuin
          muualla"): aihe, otsikko, johdanto, tekijärivi ja kuva samassa reunassa, sitten arkki ja sivupalsta. Kuvan päällä ei
          ole tekstiä eikä tummennusta, ja kuvateksti on kuvan alla vasemmalla. Älä palauta otsikkoa kuvan päälle. */}
      <div className="nwa nwa-juttu">
        <div className="nwa-sailio">
          <header className="nwa-alku">
            <p className="nwa-aihe"><Link to={uutiset}>{ui.section}</Link></p>
            <h1 className="nwa-otsikko">{otsikko(text.title, lang)}</h1>
            <p className="nwa-johdanto">{sidoTeksti(text.dek)}</p>
            <TekijaRivi
              lang={lang}
              title={text.title}
              nimi={ui.ui.byline}
              lyhyt={SITE.name}
              rooli={ui.ui.writtenIn}
              rivi={tekijanRivi({ julkaistu: meta.date, paivitetty: meta.updated, minuutit: readingMinutes(text.body, lang) }, lang)}
              tiedot={[
                { nimi: ui.ui.published, arvo: shortDate(meta.date, lang), aika: meta.date },
                ...(meta.updated && meta.updated !== meta.date ? [{ nimi: ui.ui.updated, arvo: shortDate(meta.updated, lang), aika: meta.updated }] : []),
                { nimi: ui.ui.readTime, arvo: readingTime(text.body, lang, ui.ui.minShort) },
              ]}
            />
          </header>

          <figure className="nwa-kuva">
            <picture>
              {meta.hero.avif && (
                <source type="image/avif" sizes={KUVAN_KOOT} srcSet={`${meta.hero.avif.small} 800w, ${meta.hero.avif.src} 1600w, ${meta.hero.avif.large} ${isoin}w`} />
              )}
              {/* webp-sarja omana sourcenaan, <img>:ssä vain src: kun sarja oli img:n srcSetissä,
                  puhelin latasi sekä 1600 px webp:n että avifin (mitattu 26.9.2026). */}
              <source type="image/webp" sizes={KUVAN_KOOT} srcSet={`${meta.hero.srcSmall} 800w, ${meta.hero.src} 1600w${meta.hero.srcLarge ? `, ${meta.hero.srcLarge} ${isoin}w` : ''}`} />
              <img
                src={meta.hero.src}
                width={meta.hero.width}
                height={meta.hero.height}
                alt={text.heroAlt}
                fetchPriority="high"
                decoding="async"
                style={meta.hero.position ? { objectPosition: meta.hero.position } : undefined}
              />
            </picture>
            <Kuvateksti aihe={text.heroCaption} credit={meta.hero.credit} ui={ui} />
          </figure>

          <div className="nwa-palstat">
            <article className="nw-sheet nwa-arkki">
              <Prose blocks={text.body} meta={meta} />
              <JakoLoppu lang={lang} title={text.title} />
              <section className="nw-sources" aria-labelledby="nw-sources-h">
                <h2 id="nw-sources-h" className="nw-sources-h">{ui.ui.sources}</h2>
                {(() => {
                  const rows = meta.sources.map((s, i) => {
                    const loc = s.localized?.[lang];
                    const when = s.date ? formatDate(s.date, lang) : s.read ? `${ui.ui.read} ${formatDate(s.read, lang)}` : '';
                    return (
                      <li key={i}>
                        <Erotinrivi as="span" osat={[<span className="nw-src-pub">{s.publisher}</span>, when ? <span className="nw-src-date">{sidoTeksti(when)}</span> : null]} />
                        {/* Lähteen oma otsikko jää alkuperäiskieleensä: <cite lang> kertoo kielen ruudunlukijalle ja
                            kielipuhtausportille. Lukijan kielinen versio (loc) on sivun kieltä, sille ei merkintää. */}
                        <a href={loc?.url ?? s.url} target="_blank" rel="noopener"><cite lang={loc ? undefined : s.lang}>{loc?.title ?? s.title}</cite></a>
                      </li>
                    );
                  });
                  // Pitkästä luettelosta kolme ensimmäistä (tärkein ensin meta.jsonissa), loput napin takana. <details>
                  // pitää kaikki linkit sivulla myös hakukoneelle ja toimii ilman tilaa.
                  const shown = rows.length > 4 ? 3 : rows.length;
                  return (
                    <>
                      <ol>{rows.slice(0, shown)}</ol>
                      {rows.length > shown && (
                        <details className="nw-src-more">
                          <summary>
                            <span className="nw-src-more-open">{ui.ui.allSources} ({rows.length})</span>
                            <span className="nw-src-more-close">{ui.ui.fewerSources}</span>
                          </summary>
                          <ol start={shown + 1}>{rows.slice(shown)}</ol>
                        </details>
                      )}
                    </>
                  );
                })()}
              </section>
            </article>

            {others.length > 0 && (
              <aside className="nwa-sivu" aria-labelledby="nwa-sivu-h">
                <h2 id="nwa-sivu-h">{ui.ui.moreNews}</h2>
                <ul>
                  {others.map((o) => (
                    <li key={o.slug}>
                      <Link to={to(`${SITE.path}/${o.slug}`)} data-umami-event="news_open" data-umami-event-surface="related">
                        <img src={o.hero.srcSmall} alt="" width={800} height={450} loading="lazy" decoding="async" style={o.hero.position ? { objectPosition: o.hero.position } : undefined} />
                        <span>{sido(all[o.slug].title)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link to={uutiset} className="nwa-sivu-kaikki" data-umami-event="news_open" data-umami-event-surface="related_all">{ui.ui.allNews} <span aria-hidden="true">→</span></Link>
              </aside>
            )}
          </div>
        </div>
      </div>

      <NewsAds meta={meta} />
    </NewsChrome>
  );
}
