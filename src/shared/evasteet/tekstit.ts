import type { Kieli } from './asetukset';

export interface Evasteteksti {
  otsikko: string;
  /** Täytetty nappi: kaikki ryhmät päälle. */
  hyvaksy: string;
  /** Nappi, joka avaa kytkimet. */
  asetukset: string;
  /** Alleviivattu nappi: ei yhtään ryhmää. */
  vainValttamattomat: string;
  asetustenOtsikko: string;
  /** Rivi ilman kytkintä, ja sen oikealla puolella ainaPaalla. */
  valttamattomat: string;
  ainaPaalla: string;
  /** Mitä on aina päällä: sivun toiminta ja Umami, joka ei käytä evästeitä. Kaksi riviä sallitaan. */
  valttamattomatLause: string;
  /** Ryhmä 'analytics': nimi ja selitys. */
  kavijamittaus: string;
  kavijamittausLause: string;
  /** Ryhmä 'marketing': nimi ja selitys. */
  markkinointi: string;
  markkinointiLause: string;
  tallenna: string;
  /** Linkki evästekäytäntöön. */
  evastekaytanto: string;
}

/**
 * Kyltin tekstit. Suomi on Vesan hyväksymä (23.12.2026), muut kielet on lukenut Kielilokalisoija samana päivänä. Tilaa on vähän: kytkimen
 * selitys on yhdellä rivillä, kun se on enintään 238 px, eli noin 35 merkkiä (japani, kiina ja korea noin 17). Ryhmien nimet ovat samat kuin
 * evästekäytännössä (Legal/CookieContent.tsx).
 */
export const TEKSTIT: Record<Kieli, Evasteteksti> = {
  en: {
    otsikko: 'We use cookies',
    hyvaksy: 'Accept',
    asetukset: 'Settings',
    vainValttamattomat: 'Necessary only',
    asetustenOtsikko: 'Cookie settings',
    valttamattomat: 'Necessary',
    ainaPaalla: 'Always on',
    valttamattomatLause: 'Basic functions and a cookie-free visit counter.',
    kavijamittaus: 'Analytics',
    kavijamittausLause: 'We see which pages people like.',
    markkinointi: 'Marketing',
    markkinointiLause: 'We see if our ads work.',
    tallenna: 'Save',
    evastekaytanto: 'Cookie Policy',
  },
  fi: {
    otsikko: 'Käytämme evästeitä',
    hyvaksy: 'Hyväksy',
    asetukset: 'Asetukset',
    vainValttamattomat: 'Vain välttämättömät',
    asetustenOtsikko: 'Evästeasetukset',
    valttamattomat: 'Välttämättömät',
    ainaPaalla: 'Aina päällä',
    valttamattomatLause: 'Sivun toiminta ja käyntilaskuri ilman evästeitä.',
    kavijamittaus: 'Kävijämittaus',
    kavijamittausLause: 'Näemme, mitkä sivut kiinnostavat.',
    markkinointi: 'Markkinointi',
    markkinointiLause: 'Näemme, toimivatko mainoksemme.',
    tallenna: 'Tallenna',
    evastekaytanto: 'Evästekäytäntö',
  },
  de: {
    otsikko: 'Wir verwenden Cookies',
    hyvaksy: 'Akzeptieren',
    asetukset: 'Einstellungen',
    vainValttamattomat: 'Nur notwendige',
    asetustenOtsikko: 'Cookie-Einstellungen',
    valttamattomat: 'Notwendig',
    ainaPaalla: 'Immer aktiv',
    valttamattomatLause: 'Grundfunktionen und ein Besucherzähler ohne Cookies.',
    kavijamittaus: 'Statistik',
    kavijamittausLause: 'Wir sehen, was gern gelesen wird.',
    markkinointi: 'Marketing',
    markkinointiLause: 'Wir sehen, ob Werbung wirkt.',
    tallenna: 'Speichern',
    evastekaytanto: 'Cookie-Richtlinie',
  },
  ja: {
    otsikko: 'クッキーを使用しています',
    hyvaksy: '同意する',
    asetukset: '設定',
    vainValttamattomat: '必須クッキーのみ',
    asetustenOtsikko: 'クッキーの設定',
    valttamattomat: '必須',
    ainaPaalla: '常にオン',
    valttamattomatLause: 'サイトの基本機能と、クッキーを使わない訪問数の集計。',
    kavijamittaus: 'アクセス解析',
    kavijamittausLause: 'どのページが人気かを把握します。',
    markkinointi: 'マーケティング',
    markkinointiLause: '広告の効果を測定します。',
    tallenna: '保存',
    evastekaytanto: 'クッキーポリシー',
  },
  es: {
    otsikko: 'Usamos cookies',
    hyvaksy: 'Aceptar',
    asetukset: 'Ajustes',
    vainValttamattomat: 'Solo las necesarias',
    asetustenOtsikko: 'Ajustes de cookies',
    valttamattomat: 'Necesarias',
    ainaPaalla: 'Siempre activas',
    valttamattomatLause: 'Funciones básicas y un contador de visitas sin cookies.',
    kavijamittaus: 'Estadísticas',
    kavijamittausLause: 'Vemos qué páginas gustan más.',
    markkinointi: 'Marketing',
    markkinointiLause: 'Vemos si los anuncios funcionan.',
    tallenna: 'Guardar',
    evastekaytanto: 'Política de cookies',
  },
  'pt-BR': {
    otsikko: 'Usamos cookies',
    hyvaksy: 'Aceitar',
    asetukset: 'Configurações',
    vainValttamattomat: 'Somente os necessários',
    asetustenOtsikko: 'Configurações de cookies',
    valttamattomat: 'Necessários',
    ainaPaalla: 'Sempre ativos',
    valttamattomatLause: 'Funções básicas e um contador de visitas sem cookies.',
    kavijamittaus: 'Estatísticas',
    kavijamittausLause: 'Vemos quais páginas agradam mais.',
    markkinointi: 'Marketing',
    markkinointiLause: 'Vemos se os anúncios funcionam.',
    tallenna: 'Salvar',
    evastekaytanto: 'Política de cookies',
  },
  'zh-CN': {
    otsikko: '我们使用 Cookie',
    hyvaksy: '接受',
    asetukset: '设置',
    vainValttamattomat: '仅限必要 Cookie',
    asetustenOtsikko: 'Cookie 设置',
    valttamattomat: '必要',
    ainaPaalla: '始终开启',
    valttamattomatLause: '网站基本功能，以及不使用 Cookie 的访问计数。',
    kavijamittaus: '访问统计',
    kavijamittausLause: '了解哪些页面受欢迎。',
    markkinointi: '营销',
    markkinointiLause: '了解我们的广告是否有效。',
    tallenna: '保存',
    evastekaytanto: 'Cookie 政策',
  },
  ko: {
    otsikko: '쿠키를 사용합니다',
    hyvaksy: '동의',
    asetukset: '설정',
    vainValttamattomat: '필수만 허용',
    asetustenOtsikko: '쿠키 설정',
    valttamattomat: '필수',
    ainaPaalla: '항상 켜짐',
    valttamattomatLause: '사이트 기본 기능과 쿠키를 쓰지 않는 방문 수 집계.',
    kavijamittaus: '방문자 분석',
    kavijamittausLause: '인기 있는 페이지를 파악합니다.',
    markkinointi: '마케팅',
    markkinointiLause: '광고 효과를 측정합니다.',
    tallenna: '저장',
    evastekaytanto: '쿠키 정책',
  },
  fr: {
    otsikko: 'Nous utilisons des cookies',
    hyvaksy: 'Accepter',
    asetukset: 'Paramètres',
    vainValttamattomat: 'Nécessaires uniquement',
    asetustenOtsikko: 'Paramètres des cookies',
    valttamattomat: 'Nécessaires',
    ainaPaalla: 'Toujours actifs',
    valttamattomatLause: 'Fonctions de base et compteur de visites sans cookies.',
    kavijamittaus: 'Statistiques',
    kavijamittausLause: 'Nous voyons les pages qui plaisent.',
    markkinointi: 'Marketing',
    markkinointiLause: 'Nous mesurons nos publicités.',
    tallenna: 'Valider',
    evastekaytanto: 'Politique de cookies',
  },
  it: {
    otsikko: 'Usiamo i cookie',
    hyvaksy: 'Accetta',
    asetukset: 'Impostazioni',
    vainValttamattomat: 'Solo i necessari',
    asetustenOtsikko: 'Impostazioni dei cookie',
    valttamattomat: 'Necessari',
    ainaPaalla: 'Sempre attivi',
    valttamattomatLause: 'Funzioni di base e un contatore di visite senza cookie.',
    kavijamittaus: 'Statistiche',
    kavijamittausLause: 'Vediamo quali pagine piacciono.',
    markkinointi: 'Marketing',
    markkinointiLause: 'Vediamo se gli annunci funzionano.',
    tallenna: 'Salva',
    evastekaytanto: 'Informativa sui cookie',
  },
  nl: {
    otsikko: 'We gebruiken cookies',
    hyvaksy: 'Accepteren',
    asetukset: 'Instellingen',
    vainValttamattomat: 'Alleen noodzakelijke',
    asetustenOtsikko: 'Cookie-instellingen',
    valttamattomat: 'Noodzakelijk',
    ainaPaalla: 'Altijd aan',
    valttamattomatLause: 'Basisfuncties en een bezoekersteller zonder cookies.',
    kavijamittaus: 'Statistieken',
    kavijamittausLause: 'We zien wat bezoekers lezen.',
    markkinointi: 'Marketing',
    markkinointiLause: 'We zien of onze reclame werkt.',
    tallenna: 'Opslaan',
    evastekaytanto: 'Cookiebeleid',
  },
  sv: {
    otsikko: 'Vi använder cookies',
    hyvaksy: 'Acceptera',
    asetukset: 'Inställningar',
    vainValttamattomat: 'Endast nödvändiga',
    asetustenOtsikko: 'Cookieinställningar',
    valttamattomat: 'Nödvändiga',
    ainaPaalla: 'Alltid på',
    valttamattomatLause: 'Grundfunktioner och en besöksräknare utan cookies.',
    kavijamittaus: 'Besöksstatistik',
    kavijamittausLause: 'Vi ser vilka sidor som är populära.',
    markkinointi: 'Marknadsföring',
    markkinointiLause: 'Vi ser om våra annonser fungerar.',
    tallenna: 'Spara',
    evastekaytanto: 'Cookiepolicy',
  },
};
