/**
 * Kuva jutun tekstin sisällä (Hero 23.12.2026, yhdistetyn maailmancupin juttu).
 *
 * Kielitiedostossa: { "t": "embed", "id": "kuva-…", "title": "<kuvaus ruudunlukijalle>", "text": "<kuvateksti>" }
 * meta.jsonissa:    "embeds": { "kuva-…": { "type": "image", …samat kentät kuin pääkuvassa (hero) } }
 *
 * Kuva näkyy omassa 3:2-suhteessaan, eikä sen päällä ole tekstiä. Kuvateksti ja kuvaaja ovat kuvan alla kuten pääkuvassa
 * (Kuvateksti alla, sama rakenne kuin hubin src/blog/HeroCaption.tsx).
 */
import { use, type ReactNode } from 'react';
import { useLang, useLocalePath } from '../i18n/useLang';
import { loadUi } from './registry';
import { SITE } from './site';
import { sidoTeksti } from './sido';
import type { NewsBlock, NewsHero, NewsMeta, NewsUi, PhotoCredit } from './types';

const KOOT = '(min-width: 1400px) 780px, (min-width: 1024px) 60vw, calc(100vw - 32px)';

/** Kuvateksti kuvan alla: ensin tummempi kuvan aihe, sitten samalla rivillä kuvaaja ja lisenssi. Aiheen perään piste tulee tyyleistä
 *  (mitat.css), koska pelkän aiheen perässä sitä ei ole. */
export function Kuvateksti({ aihe, credit, ui }: { aihe?: string; credit: PhotoCredit; ui: NewsUi }) {
  return (
    <figcaption className="nwa-kuvateksti">
      {aihe && <><span className="nwa-kuva-aihe">{sidoTeksti(aihe.replace(/[.。]$/, ''))}</span>{' '}</>}
      <KuvanTekija credit={credit} ui={ui} />
    </figcaption>
  );
}

/** Kuvaajan nimi ja lisenssi. Omasta kuvasta vain nimi: "Kuva LaplandVibes", ei "LaplandVibes, © LaplandVibes". Sana "Kuva" ja
 *  kuvaaja eivät irtoa toisistaan rivin vaihtuessa. */
function KuvanTekija({ credit, ui }: { credit: PhotoCredit; ui: NewsUi }) {
  // `own` (laplandflights) = omalla kuvalla ei ole lähdesivua, joten nimi ilman linkkiä.
  const ilmanLinkkia = (credit as { own?: boolean }).own === true;
  const to = useLocalePath();
  const lahde = credit.sourceUrl.startsWith(SITE.origin) ? `${to(credit.sourceUrl.slice(SITE.origin.length))}/` : credit.sourceUrl; // oman kuvan sivu lukijan kielellä
  const oma = ilmanLinkkia || credit.license.replace(/^©\s*/, '') === credit.author;
  return (
    <span className="nwa-kuva-tekija">
      <span>{ui.ui.photo}</span>{'\u00a0'}
      {ilmanLinkkia ? <span translate="no">{credit.author}</span> : <a href={lahde} target="_blank" rel="noopener" title={credit.sourceName} translate="no">{credit.author}</a>}
      {!oma && <>, <a href={credit.licenseUrl} target="_blank" rel="license noopener" className="nwa-lisenssi">{credit.license}</a></>}
      {credit.cropped && <>, <span className="nwa-lisenssi">{ui.ui.cropped}</span></>}
    </span>
  );
}

function KuvaTekstissa({ kuva, alt, teksti }: { kuva: NewsHero; alt: string; teksti?: string }) {
  const ui = use(loadUi(useLang()));
  const isoin = kuva.srcLargeWidth ?? 2400;
  return (
    <figure className="nwa-kuva nwa-kuva--tekstissa">
      <picture>
        {kuva.avif && <source type="image/avif" sizes={KOOT} srcSet={`${kuva.avif.small} 800w, ${kuva.avif.src} 1600w, ${kuva.avif.large} ${isoin}w`} />}
        <source type="image/webp" sizes={KOOT} srcSet={`${kuva.srcSmall} 800w, ${kuva.src} 1600w${kuva.srcLarge ? `, ${kuva.srcLarge} ${isoin}w` : ''}`} />
        <img src={kuva.src} width={kuva.width} height={kuva.height} alt={alt} loading="lazy" decoding="async" style={kuva.position ? { objectPosition: kuva.position } : undefined} />
      </picture>
      <Kuvateksti aihe={teksti} credit={kuva.credit} ui={ui} />
    </figure>
  );
}

/** Palauttaa kuvan, kun upotuksen asetus on `type: 'image'`; muuten null (seuraava piirtäjä jatkaa). */
export function renderKuvaEmbed(block: Extract<NewsBlock, { t: 'embed' }>, meta: NewsMeta): ReactNode | null {
  const cfg = meta.embeds?.[block.id] as (NewsHero & { type?: string }) | undefined;
  if (!cfg || cfg.type !== 'image') return null;
  return <KuvaTekstissa kuva={cfg} alt={block.title ?? ''} teksti={block.text} />;
}
