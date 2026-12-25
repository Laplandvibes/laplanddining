import { Trans, useTranslation } from 'react-i18next';
import Hreflang from '../i18n/Hreflang';
import { useLocale } from '../i18n/useLocale';
import { sisterHref } from '../lib/sisterHref';
import KuvienTekijat from '../components/KuvienTekijat';
import Newsletter from '../components/Newsletter';
import PageHero from '../components/PageHero';
import { Nuoli, OsionOtsikko, taustat } from '../components/evOsat';

/** Oma kuva: Vesa Hotelli Ravintola Kultahipun edessä Ivalossa 12.10.2026 (Vesa 18.10.2026: "missä olen ravintolan edessä kuva"). */
const HERO = 'own/vesa-kultahippu-ivalo';

const VERKOSTO = [
  ['LaplandVibes', 'https://laplandvibes.com'], ['LaplandStays', 'https://laplandstays.com'], ['StayInLapland', 'https://stayinlapland.com'],
  ['LaplandActivities', 'https://laplandactivities.fi'], ['LaplandHuskySafaris', 'https://laplandhuskysafaris.com'], ['LaplandSkiResorts', 'https://laplandskiresorts.com'],
  ['LaplandFood', 'https://laplandfood.com'], ['LaplandBars', 'https://laplandbars.com'], ['LaplandNightlife', 'https://laplandnightlife.com'],
  ['LaplandWellness', 'https://laplandwellness.com'], ['LaplandNature', 'https://laplandnature.com'], ['LaplandVisit', 'https://laplandvisit.com'],
  ['LaplandTransport', 'https://laplandtransport.com'], ['LaplandCarRental', 'https://laplandcarrental.com'], ['LaplandChristmas', 'https://laplandchristmas.com'],
  ['LaplandGifts', 'https://laplandgifts.com'],
] as const;

export default function About() {
  const { t } = useTranslation('pages');
  const { locale } = useLocale();
  const vahva = { strong: <strong /> };
  return (
    <>
      <title>{t('about.title')}</title>
      <meta name="description" content={t('about.description')} />
      <Hreflang path="/about" />

      <PageHero nimi={HERO} kohta="32% 60%" otsikko={t('about.heroH1')} johdanto={t('about.heroLead')} />

      <section className="ev-osio" style={taustat('jaa', 'lumi')}>
        <div className="ev-sisus ld-kaksi ld-tietoa">
          <div className="ld-paneeli">
            <h2>{t('about.networkTitle')}</h2>
            <p><Trans i18nKey="about.networkBodyA" ns="pages" components={vahva} /></p>
            <p>{t('about.networkBodyB')}</p>
          </div>
          <div className="ld-paneeli">
            <h2>{t('about.affiliateTitle')}</h2>
            <p>{t('about.affiliateBodyA')}</p>
            <p>{t('about.affiliateBodyB')}</p>
          </div>
          <div className="ld-paneeli ld-tietoa-leve">
            <h2>{t('about.operatorTitle')}</h2>
            <p><Trans i18nKey="about.operatorBodyA" ns="pages" components={vahva} /></p>
            <p>{t('about.operatorBodyB')} <a href="mailto:info@laplandvibes.com" className="ld-linkki">info@laplandvibes.com</a></p>
          </div>
        </div>
      </section>

      <section className="ev-osio" style={taustat('lumi', 'jaa')}>
        <div className="ev-sisus">
          <OsionOtsikko otsikko={t('about.exploreTitle')} />
          <nav className="ld-valinnat ld-valinnat--paikat ld-valinnat--verkosto" aria-label={t('about.exploreTitle')}>
            {VERKOSTO.map(([nimi, osoite]) => (
              <a key={nimi} href={sisterHref(osoite, locale)} target="_blank" rel="noopener" translate="no">{nimi}<Nuoli suunta="ulos" /></a>
            ))}
          </nav>
        </div>
      </section>

      <KuvienTekijat kuvat={[HERO]} />
      <Newsletter />
    </>
  );
}
