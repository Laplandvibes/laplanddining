import { use } from 'react';
import { Link } from 'react-router-dom';
import { useLang, useLocalePath } from '../i18n/useLang';
import { ARTICLES, loadAllTexts, loadUi } from './registry';
import type { Lang } from '../i18n/useLang';
import NewsCard from './NewsCard';
import { NewsChrome, SITE, useNewsHead } from './site';
import { sido } from './sido';
import type { NewsMeta } from './types';

const KUVIEN_TEKIJAT: Partial<Record<Lang, string>> & { en: string } = {
  en: 'Photo credits', fi: 'Kuvien tekijät', de: 'Bildnachweise', ja: '写真のクレジット', es: 'Créditos de las fotos', 'pt-BR': 'Créditos das fotos',
  'zh-CN': '图片来源', ko: '사진 출처', fr: 'Crédits photo', it: 'Crediti fotografici', nl: 'Fotocredits', sv: 'Bildkällor',
};

/**
 * Osion etusivu /news. Vesa 18.9.2026: *"katso että myös itse artikkelit osiosta tulee siisti"*
 * — listauksen pitää näyttää valmiilta jo kahdella jutulla. Asettelu valitaan jutun
 * määrästä, ettei ruudukkoon jää koskaan tyhjää paikkaa:
 *   1 juttu      yksi leveä kortti
 *   2 juttua     kaksi rinnakkain
 *   3+ juttua    uusin leveänä, loput kahteen tai kolmeen sarakkeeseen sen mukaan
 *                kumpi täyttää rivit (jäännös 0 kolmella ⇒ 3, muuten 2)
 */
// eslint-disable-next-line react-refresh/only-export-components -- puhdas apufunktio, sama kuin muissa kopioissa
export function layoutFor(n: number): { featured: boolean; cols: 2 | 3 } {
  // 14.10.2026: aina kaksi palstaa. Kolmen palstan kortissa otsikko kiersi 3–4 riville muissa kopioissa
  // (audit_otsikkorivit). Uusin leveänä vain kun loput täyttävät rivit pareittain (pariton määrä).
  if (n <= 1) return { featured: true, cols: 2 };
  return { featured: n % 2 === 1, cols: 2 };
}

export default function NewsIndex() {
  const lang = useLang();
  const to = useLocalePath();
  const ui = use(loadUi(lang));
  const texts = use(loadAllTexts(lang));
  const { featured, cols } = layoutFor(ARTICLES.length);
  const [first, ...rest] = ARTICLES;
  const listed: NewsMeta[] = featured ? rest : ARTICLES;

  const head = useNewsHead({
    title: ui.index.seoTitle,
    description: ui.index.description,
    path: SITE.path,
    breadcrumbs: [
      { name: ui.ui.home, path: to('/') },
      { name: ui.section, path: to(SITE.path) },
    ],
    jsonLd: [{
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: ui.index.h1,
      description: ui.index.description,
      url: `${SITE.origin}${to(SITE.path)}/`.replace(/\/+$/, '/'),
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: ARTICLES.map((a, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: `${SITE.origin}${to(`${SITE.path}/${a.slug}`)}/`,
          name: texts[a.slug]?.title,
        })),
      },
    }],
  });

  return (
    <NewsChrome current={SITE.path}>
      {head}
      {/* 23.12.2026: sama pohja kuin jutuissa (NewsArticle, sääntö 106). Tummennettu yläkuva pois: juttujen kuvat ovat
          heti ensimmäisessä ruudussa. Murupolku, otsikko ja johdanto alkavat samasta reunasta kuin kortit. */}
      <div className="nwa nwl">
        <div className="nwa-sailio">
          <header className="nwa-alku">
            <nav className="nwa-aihe" aria-label="Breadcrumb">
              <Link to={to('/')}>{ui.ui.home}</Link> <span className="nwl-erotin" aria-hidden="true">›</span> <span aria-current="page">{ui.section}</span>
            </nav>
            <h1 className="nwa-otsikko">{sido(ui.index.h1)}</h1>
            <p className="nwa-johdanto">{sido(ui.index.lead)}</p>
          </header>

          <section aria-label={ui.section}>
            {featured && first && (
              <NewsCard meta={first} text={texts[first.slug]} ui={ui} surface="index" wide eka />
            )}
            {listed.length > 0 && (
              <div className={`nw-grid nw-grid-${cols}`}>
                {listed.map((a, i) => (
                  <NewsCard key={a.slug} meta={a} text={texts[a.slug]} ui={ui} surface="index" eka={!featured && i < 2} />
                ))}
              </div>
            )}
          </section>

          {/* Lisensoitujen kuvien tekijät yhdessä paikassa, ei kuvien päällä. Täydet tiedot ovat jutun kuvatekstissä. */}
          <details className="nwl-tekijat">
            <summary>{KUVIEN_TEKIJAT[lang] ?? KUVIEN_TEKIJAT.en}</summary>
            <ul>
              {ARTICLES.map(({ slug, hero: { credit: c } }) => (
                <li key={slug}>
                  <a href={c.sourceUrl.startsWith(SITE.origin) ? `${to(c.sourceUrl.slice(SITE.origin.length))}/` : c.sourceUrl} target="_blank" rel="noopener">{c.author === c.sourceName ? c.author : `${c.author}, ${c.sourceName}`}</a>{c.license.replace(/^©\s*/, '') !== c.author && <>, <a href={c.licenseUrl} target="_blank" rel="license noopener">{c.license}</a></>}{c.cropped && `, ${ui.ui.cropped}`}
                </li>
              ))}
            </ul>
          </details>

          <section className="nwl-tapa">
            <h2>{ui.index.aboutTitle}</h2>
            <p>{sido(ui.index.aboutText)}</p>
            <p><Link to={to(SITE.allRoutesPath)} className="nw-inlink">{ui.index.allRoutes} →</Link></p>
          </section>
        </div>
      </div>
    </NewsChrome>
  );
}
