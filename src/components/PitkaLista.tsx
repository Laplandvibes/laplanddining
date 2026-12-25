import { Children, useState, type ElementType, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Pitkä korttilista: puhelimella näkyy ensin osa ja nappi avaa loput (SAANNOT 53). Kortit pysyvät HTML:ssä.
 * Avattu lista muistetaan istunnon ajan, joten kortin sivulta palaava kävijä löytää saman kohdan (SAANNOT 135).
 */
export default function PitkaLista({ avain, className, nayta = 4, as: Tag = 'div', children }: {
  avain: string;
  className: string;
  /** Näin monta näkyy puhelimella ennen nappia: 4 tai 8. */
  nayta?: 4 | 8;
  as?: ElementType;
  children: ReactNode;
}) {
  const { t } = useTranslation('pages');
  const muisti = `lv-lista-${avain}`;
  const [auki, setAuki] = useState(() => {
    try { return sessionStorage.getItem(muisti) === '1'; } catch { return false; }
  });
  const maara = Children.toArray(children).length;
  const avaa = () => {
    setAuki(true);
    try { sessionStorage.setItem(muisti, '1'); } catch { /* yksityinen ikkuna */ }
  };
  return (
    <>
      <Tag className={auki ? className : `${className} ld-lyhyt${nayta === 8 ? ' ld-lyhyt--8' : ''}`}>{children}</Tag>
      {!auki && maara > nayta && (
        <button type="button" onClick={avaa} className="ev-nappi ev-nappi--toinen ld-naytakaikki">{t('valitsin.naytaKaikki')}</button>
      )}
    </>
  );
}
