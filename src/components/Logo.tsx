import type { CSSProperties } from 'react';

// Uusi logo (Vesa 20.12.2026): kuva public/brand, virallinen kopio kansiosta Shared/brandi. Leveys / korkeus; koko ja keskilinja: index.css LV-LOGO.
const WM_STYLE = { '--lv-wm-s': 9.013 } as CSSProperties;

/**
 * LaplandDining logo — LV canonical hashtag pattern with the site's warm
 * amber identity preserved on the brand word. Per CLAUDE.md hard rule:
 *   <span text-vibe-pink>#</span><span text-snow>LAPLAND</span><span amber>DINING</span>
 */
export default function Logo({
  className = '',
  nav = false,
}: {
  className?: string;
  /** Navin sanamerkki: koko puhelin- ja tablettinavissa vapaan tilan mukaan (index.css LV-NAV-SANAMERKKI). */
  nav?: boolean;
}) {
  return (
    <span
      className={`font-heading tracking-wide select-none inline-flex items-center${nav ? ' lv-wm' : ''} ${className}`}
      data-lv-sanamerkki={nav ? '' : undefined}
      style={nav ? WM_STYLE : undefined}
    >
      <span className="notranslate" translate="no">
        {/* Virallinen logo kuvana, aina yhdellä rivillä (Vesa 20.12.2026). Teksti ruudunlukijalle ja hakukoneelle. */}
        <img src="/brand/laplanddining-tummalle.svg" alt="" width={1286} height={143} className="lv-merkki" draggable={false} />
        <span className="sr-only">#LAPLANDDINING</span>
      </span>
    </span>
  );
}
