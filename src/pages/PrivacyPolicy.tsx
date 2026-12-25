import { useTranslation } from 'react-i18next';
import Hreflang from '../i18n/Hreflang';
import { useLocale } from '../i18n/useLocale';
import PrivacyContent from '../shared/Legal/PrivacyContent';

/** Verkoston yhteinen teksti valkoisessa paneelissa (dining.css .ld-lait). */
export default function PrivacyPolicy() {
  const { t } = useTranslation('pages');
  const { locale } = useLocale();
  return (
    <>
      <title>{t('privacy.title')}</title>
      <meta name="description" content={t('privacy.description')} />
      <Hreflang path="/privacy" />
      <div className="ld-lait"><PrivacyContent siteName="LaplandDining" lang={locale} /></div>
    </>
  );
}
