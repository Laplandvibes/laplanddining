import { useTranslation } from 'react-i18next';
import Hreflang from '../i18n/Hreflang';
import { useLocale } from '../i18n/useLocale';
import CookieContent from '../shared/Legal/CookieContent';

/** Verkoston yhteinen teksti valkoisessa paneelissa (dining.css .ld-lait). */
export default function CookiePolicy() {
  const { t } = useTranslation('pages');
  const { locale } = useLocale();
  return (
    <>
      <title>{t('cookie.title')}</title>
      <meta name="description" content={t('cookie.description')} />
      <Hreflang path="/cookie-policy" />
      <div className="ld-lait"><CookieContent siteId="laplanddining" siteName="LaplandDining" lang={locale} /></div>
    </>
  );
}
