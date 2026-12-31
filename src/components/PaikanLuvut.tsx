import { useTranslation } from 'react-i18next';
import { useLocale } from '../i18n/useLocale';

const EROTIN: Record<string, string> = { ja: '、', 'zh-CN': '，' };

/**
 * Paikkakuntakortin rivi "8 ravintolaa, 5 auki" (Vesa 31.12.2026: erillinen vihreä laatikko näytti puhelimella epäsiistiltä).
 * Kun mikään ei ole auki tai aukioloja ei tiedetä, rivillä on pelkkä määrä, joten kortit ovat aina samankorkuisia. Rivi ei katkea:
 * pitkissä kielissä `cardCount` käyttää lyhyttä sanaa (Lokale, krogar, restos), ei pienempää tekstiä.
 */
export default function PaikanLuvut({ maara, auki }: { maara: number; auki: number }) {
  const { t } = useTranslation('pages');
  const { locale } = useLocale();
  return (
    <p className="ld-paikkarivi">
      {t('cities.shared.cardCount', { count: maara })}
      {auki > 0 && <>{EROTIN[locale] ?? ', '}<strong>{t('home.heroCities.openCount', { count: auki })}</strong></>}
    </p>
  );
}
