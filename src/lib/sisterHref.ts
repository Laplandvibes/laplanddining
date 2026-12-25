// A link to another site of the network, on the reader's language page. Every site has the same 12 language paths.
// Addresses outside the network come back unchanged.
const PATH: Record<string, string> = {
  fi: '/fi', de: '/de', ja: '/ja', es: '/es', 'pt-BR': '/br', 'zh-CN': '/cn', ko: '/kr', fr: '/fr', it: '/it', nl: '/nl', sv: '/sv',
};
const SISTER = /^(https:\/\/(?:lapland[a-z]+\.(?:com|fi)|stayinlapland\.com|lapland\.blog))(\/[^?#]*)?$/;

export function sisterHref(href: string, locale: string): string {
  const m = SISTER.exec(href);
  return m ? `${m[1]}${PATH[locale] ?? ''}${(m[2] ?? '/').replace(/\/?$/, '/')}` : href;
}
