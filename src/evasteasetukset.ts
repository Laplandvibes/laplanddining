import type { Evasteasetukset } from './shared/evasteet/asetukset';

/** Sivuston laplanddining.com evästeasetukset. Kaikki muu evästelipusta on verkoston yhteistä (src/shared/evasteet). */
export const EVASTEET: Evasteasetukset = {
  avain: 'laplanddining_cookie_consent',
  ryhmat: [{ tunnus: 'analytics' }, { tunnus: 'marketing' }],
  kaytanto: '/cookie-policy',
  domain: 'laplanddining.com',
  palvelut: {
    googleAnalytics: 'G-YBTJJJDJTV',
    getYourGuide: 'VRMKD7N',
  },
};
