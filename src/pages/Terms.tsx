import { useTranslation } from 'react-i18next';
import Hreflang from '../i18n/Hreflang';
import { useLocale } from '../i18n/useLocale';
import TermsContent from '../shared/Legal/TermsContent';

/** Verkoston yhteinen teksti valkoisessa paneelissa (dining.css .ld-lait). */
export default function Terms() {
  const { t } = useTranslation('pages');
  const { locale } = useLocale();
  return (
    <>
      <title>{t('terms.title')}</title>
      <meta name="description" content={t('terms.description')} />
      <Hreflang path="/terms" />
      <div className="ld-lait"><TermsContent siteName="LaplandDining" siteUrl="laplanddining.com" lang={locale} /></div>
    </>
  );
}
