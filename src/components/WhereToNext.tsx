import { Trans, useTranslation } from 'react-i18next';
import { useLocale } from '../i18n/useLocale';
import { sisterHref } from '../lib/sisterHref';
import { OsionOtsikko, taustat, type Vari } from './evOsat';

/** Linkit verkoston aiheeseen sopiville sivuille lukijan kielellä (baarit, yöelämä, majoitus). Osoitteet SITE-MAP.md:n mukaan. */
export default function WhereToNext({ yla = 'lumi', ala = 'jaa' }: { yla?: Vari; ala?: Vari }) {
  const { t } = useTranslation('pages');
  const { locale } = useLocale();
  const linkki = (osoite: string) => <a href={sisterHref(osoite, locale)} target="_blank" rel="noopener" className="ld-linkki" />;
  return (
    <section className="ev-osio" style={taustat(yla, ala)}>
      <div className="ev-sisus">
        <OsionOtsikko otsikko={t('relatedLinks.headline')} />
        <div className="ld-paneeli">
          <p className="ld-iso">
            <Trans
              ns="pages"
              i18nKey="relatedLinks.lead"
              components={{
                bars: linkki('https://laplandbars.com/bars/'),
                nightlife: linkki('https://laplandnightlife.com/nightclubs/'),
                stays: linkki('https://laplandstays.com/property-types/'),
              }}
            />
          </p>
        </div>
      </div>
    </section>
  );
}
