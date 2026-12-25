import { otsikko } from './otsikko';
import { sidoTeksti } from './sido';
import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { useLang, useLocalePath } from '../i18n/useLang';
import type { NewsBlock, NewsMeta } from './types';
import { renderEmbed } from './site';

/**
 * Jutun runko lohkoista. Ei HTML:ää eikä markdownia tekstin sisällä: teksti renderöidään
 * sellaisenaan, joten kielitiedosto ei voi rikkoa sivua eikä tuoda skriptiä.
 * Koot ja välit: mitat.css.
 */
export default function Prose({ blocks, meta }: { blocks: NewsBlock[]; meta: NewsMeta }) {
  const lang = useLang();
  const to = useLocalePath();
  return (
    <div className="nw-prose">
      {blocks.map((b, i) => {
        switch (b.t) {
          case 'p':
            return <p key={i}>{sidoTeksti(b.text)}</p>;
          case 'h2':
            return <h2 key={i} className="serif">{otsikko(b.text, lang)}</h2>;
          case 'ul':
            return <ul key={i}>{b.items.map((it, j) => <li key={j}>{sidoTeksti(it)}</li>)}</ul>;
          case 'note':
            return <p key={i} className="nw-note">{sidoTeksti(b.text)}</p>;
          case 'link': {
            // Linkki ensin, lause sen alle (Kielilokalisoija 24.12.2026): lukija näkee heti, mistä keskuksesta on kyse.
            // Peräkkäiset linkit, joilla on sama lause, ovat yksi laatikko, ja sama lause näkyy jutussa vain kerran.
            const sama = (x?: NewsBlock) => x?.t === 'link' && x.text === b.text;
            if (sama(blocks[i - 1])) return null;
            const ryhma = [b];
            for (let j = i + 1; j < blocks.length; j++) {
              const x = blocks[j];
              if (x.t !== 'link' || x.text !== b.text) break;
              ryhma.push(x);
            }
            return (
              <p key={i} className="nw-linkp">
                <span className="nw-linkit">
                  {ryhma.map((l) => <Link key={l.href} to={to(l.href)} className="nw-inlink">{l.label} →</Link>)}
                </span>
                {!blocks.slice(0, i).some(sama) && <span className="nw-linkteksti">{sidoTeksti(b.text)}</span>}
              </p>
            );
          }
          case 'embed':
            return <Fragment key={i}>{renderEmbed(b, meta)}</Fragment>;
          default:
            return null;
        }
      })}
    </div>
  );
}
