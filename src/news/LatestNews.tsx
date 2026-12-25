import { use } from 'react';
import { Link } from 'react-router-dom';
import { useLang, useLocalePath } from '../i18n/useLang';
import { Nuoli, OsionOtsikko, taustat } from '../components/evOsat';
import { ARTICLES, loadAllTexts, loadUi } from './registry';
import NewsCard from './NewsCard';
import { SITE } from './site';

/**
 * Etusivun nosto: kaksi uusinta juttua ja linkki uutisiin. Ladataan laiskasti (Home.tsx: lazy ja Suspense varatulla korkeudella), joten
 * etusivun nippu ei kanna uutisosion koodia eikä tekstejä. Kortti on sama kuin uutisluettelossa (NewsCard, tyylit .nw).
 */
export default function LatestNews() {
  const lang = useLang();
  const to = useLocalePath();
  const ui = use(loadUi(lang));
  const texts = use(loadAllTexts(lang));
  const items = ARTICLES.slice(0, 2);
  if (!items.length) return null;
  return (
    <section className="ev-osio" id="news" style={taustat('jaa', 'lumi')}>
      <div className="ev-sisus">
        <OsionOtsikko otsikko={ui.ui.latest}>
          <Link to={to(SITE.path)} className="ev-nappi ev-nappi--toinen" data-umami-event="news_open" data-umami-event-surface="home_all">{ui.ui.allNews}<Nuoli /></Link>
        </OsionOtsikko>
        <div className="nw ld-uutiset">
          <div className={`nw-grid${items.length > 1 ? ' nw-grid-2' : ''}`}>
            {items.map((a) => <NewsCard key={a.slug} meta={a} text={texts[a.slug]} ui={ui} surface="home" wide={items.length === 1} level={3} />)}
          </div>
        </div>
      </div>
    </section>
  );
}
