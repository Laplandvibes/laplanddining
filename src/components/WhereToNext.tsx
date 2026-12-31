import { useTranslation } from 'react-i18next';
import { useLocale } from '../i18n/useLocale';
import { sisterHref } from '../lib/sisterHref';
import { Nuoli, OsionOtsikko, taustat, type Vari } from './evOsat';

/** Linkit verkoston aiheeseen sopiville sivuille lukijan kielellä (baarit, yöelämä, majoitus). Osoitteet SITE-MAP.md:n mukaan. */
export default function WhereToNext({ yla = 'lumi', ala = 'jaa' }: { yla?: Vari; ala?: Vari }) {
  const { t } = useTranslation('pages');
  const { locale } = useLocale();
  // Linkkien nimet ovat käännetyssä lauseessa tagien sisällä: <bars>Lapin baarit</bars>.
  const lause = t('relatedLinks.lead') as string;
  const nimi = (tagi: string) => {
    const x = lause.match(new RegExp(`<${tagi}>(.+?)</${tagi}>`))?.[1] ?? '';
    return x.charAt(0).toLocaleUpperCase(locale) + x.slice(1);
  };
  const LINKIT = [['bars', 'https://laplandbars.com/bars/'], ['nightlife', 'https://laplandnightlife.com/nightclubs/'], ['stays', 'https://laplandstays.com/property-types/']] as const;
  return (
    <section className="ev-osio" style={taustat(yla, ala)}>
      <div className="ev-sisus">
        <OsionOtsikko otsikko={t('relatedLinks.headline')} />
        <div className="ld-linkkirivit ld-linkkirivit--kolme">
          {LINKIT.map(([tagi, osoite]) => (
            <a key={tagi} href={sisterHref(osoite, locale)} target="_blank" rel="noopener"><span><b>{nimi(tagi)}</b></span><Nuoli suunta="ulos" /></a>
          ))}
        </div>
      </div>
    </section>
  );
}
