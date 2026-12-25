import { useTranslation } from 'react-i18next';
import Breadcrumbs from '../shared/Breadcrumbs';
import { useLocale } from '../i18n/useLocale';

/** Murupolku alasivun yläosassa otsikon yläpuolella. Paikkakuntasivu antaa oman nimensä, muut sivut tulevat valikon nimistä. */
export default function PageBreadcrumb({ nimi }: { nimi?: string }) {
  const { locale, to } = useLocale();
  const { t } = useTranslation('nav');
  const labelMap: Record<string, string> = {
    '/restaurants': t('links.restaurants'),
    '/cities': t('links.cities'),
    '/fine-dining': t('links.fineDining'),
    '/midnight-sun-dining': t('links.midnightSun'),
    '/food-history': t('links.foodHistory'),
    '/local-food': t('links.localFood'),
    '/about': t('links.about'),
  };
  return (
    <Breadcrumbs lang={locale} to={to} labelMap={labelMap} currentLabel={nimi} className="text-[#334155]" accentClassName="hover:text-[#002F6C]" containerClassName="p-0" />
  );
}
