import { useEffect, useRef, useState } from 'react';
import { CATEGORY_LINKS, gygCategoryHref } from '../shared/gyg/picks';
import { useLocale } from '../i18n/useLocale';
import { Nuoli, OsionOtsikko, taustat, type Vari } from './evOsat';

/**
 * Varattavat ruokaretket. GetYourGuiden oma laatikko (FOOD_TOUR_IDS) näkyy, kun kävijä on antanut evästeluvan. Ilman lupaa, tai jos laatikko
 * ei vastaa, tilalla ovat heti kaksi kategorialinkkiä. Otsikko nimeää hyödyn, ei kumppania (Vesa 8.9.2026).
 *
 * 🔴 1.12.2026: this file is no longer what scripts/gyg-rollout.mjs writes. A regeneration would bring back the button-only section
 * the sales-surface gate fails, so keep the widget part.
 */

const COPY = {
  "ctaCategory": {
    "en": "Browse all",
    "fi": "Selaa kaikki",
    "de": "Alle ansehen",
    "ja": "すべて見る",
    "es": "Ver todo",
    "pt-BR": "Ver tudo",
    "zh-CN": "查看全部",
    "ko": "전체 보기",
    "fr": "Voir tout",
    "it": "Vedi tutto",
    "nl": "Bekijk alles",
    "sv": "Se alla"
  },
  "via": {
    "en": "via GetYourGuide",
    "fi": "GetYourGuiden kautta",
    "de": "über GetYourGuide",
    "ja": "GetYourGuide 経由",
    "es": "con GetYourGuide",
    "pt-BR": "via GetYourGuide",
    "zh-CN": "通过 GetYourGuide",
    "ko": "GetYourGuide 제공",
    "fr": "via GetYourGuide",
    "it": "tramite GetYourGuide",
    "nl": "via GetYourGuide",
    "sv": "via GetYourGuide"
  },
  /**
   * 🔴 Otsikko nimeää HYÖDYN, ei alustaa. Vesa 2026-09-08: *"miksi
   * mainostetaan getyourguidea? aina mainostetaan jotain arvoa mitä turisti
   * saa, ei jotain platformia."* Otsikko oli "Browse and book on
   * GetYourGuide" — se myy kumppanin nimeä lukijalle joka ei tiedä siitä
   * mitään eikä välitä. Sama sääntö kirjattiin laplandvisitissä 7.9. Sembon
   * ja GYG:n mainoksista: *"mainoksen otsikko nimeää hyödyn, ei kumppania."*
   * Kumppani näkyy yhä siellä minne se kuuluu: korttien "via GetYourGuide"
   * -rivillä ja ledessä, ei otsikossa.
   */
  "headingCategory": {
    "en": "Food experiences you can book online",
    "fi": "Ruokaelämyksiä, jotka voi varata verkossa",
    "sv": "Matupplevelser du kan boka online",
    "de": "Kulinarische Erlebnisse, online buchbar",
    "es": "Experiencias gastronómicas que puede reservar online",
    "fr": "Des expériences culinaires réservables en ligne",
    "it": "Esperienze gastronomiche prenotabili online",
    "nl": "Culinaire ervaringen die u online kunt boeken",
    "pt-BR": "Experiências gastronômicas para reservar online",
    "ja": "オンラインで予約できる食の体験",
    "ko": "온라인으로 예약할 수 있는 미식 체험",
    "zh-CN": "可在线预订的美食体验"
  },
  "ledeCategory": {
    "en": "Our partner keeps this list up to date. We do not single out one trip here.",
    "fi": "Kumppanimme pitää listan ajan tasalla. Emme nosta siitä yhtä retkeä.",
    "sv": "Vår partner håller listan uppdaterad. Vi lyfter inte fram någon enskild tur.",
    "de": "Unser Partner hält die Liste aktuell. Wir heben keinen einzelnen Ausflug hervor.",
    "es": "Nuestro socio mantiene la lista al día. No destacamos ninguna excursión en particular.",
    "fr": "Notre partenaire tient cette liste à jour. Nous n’y mettons aucune excursion en avant.",
    "it": "Il nostro partner tiene aggiornato questo elenco. Non mettiamo in evidenza nessuna escursione in particolare.",
    "nl": "Onze partner houdt deze lijst actueel. We lichten er geen enkele tour uit.",
    "pt-BR": "Nosso parceiro mantém a lista em dia. Não destacamos nenhum passeio em particular.",
    "ja": "このリストは、パートナーが最新の状態に保っています。ここでは、特定のツアーを取り上げていません。",
    "ko": "이 목록은 저희 파트너가 최신 상태로 관리합니다. 저희가 그중 투어 하나를 따로 추천하지는 않습니다.",
    "zh-CN": "这份清单由我们的合作伙伴保持更新。我们不会单独推荐其中某一个行程。"
  },
  /**
   * Lede over the product widget (1.12.2026). Names the four products in
   * FOOD_TOUR_IDS below, so it changes with them: 823102 fireside tasting in
   * a lavvu, 1205230 Kuusamo three-course wild food dinner, 675809 private
   * sauna, ice bath and dinner, 439669 Arctic fishing and open-fire cooking.
   * Shown only while the widget is on screen; the fallback cards keep
   * ledeCategory, which promises a list, not these four.
   */
  "ledeWidget": {
    "en": "Four trips with food. A tasting by the fire in a kota (a cone-shaped tent), a wild food dinner in Kuusamo, a sauna and dinner in nature, and a fishing trip with food cooked on the fire. You see the price and free dates on GetYourGuide.",
    "fi": "Neljä retkeä, joilla syödään. Maistelu tulen äärellä kodassa, villiruokaillallinen Kuusamossa, sauna ja illallinen luonnossa sekä kalaretki, jolla ruoka tehdään nuotiolla. Hinnan ja vapaat päivät näet GetYourGuidesta.",
    "sv": "Fyra turer med mat. Provsmakning vid elden i en kåta, middag med vilda råvaror i Kuusamo, bastu och middag i naturen samt en fisketur där maten lagas över öppen eld. Pris och lediga dagar ser du på GetYourGuide.",
    "de": "Vier Ausflüge mit Essen. Eine Verkostung am Feuer in der Kota, ein Abendessen mit wilden Zutaten in Kuusamo, Sauna und Abendessen in der Natur sowie ein Angelausflug, bei dem am Lagerfeuer gekocht wird. Preis und freie Termine sehen Sie bei GetYourGuide.",
    "es": "Cuatro excursiones con comida. Una degustación junto al fuego en una kota (tienda tradicional sami), una cena con ingredientes silvestres en Kuusamo, sauna y cena en la naturaleza, y una salida de pesca en la que se cocina en la hoguera. En GetYourGuide puede ver el precio y las fechas disponibles.",
    "fr": "Quatre excursions où l’on mange. Une dégustation au coin du feu dans une kota (tente traditionnelle sâme), un dîner de produits sauvages à Kuusamo, un sauna avec dîner dans la nature et une sortie de pêche où le repas se prépare sur le feu de camp. Vous voyez le prix et les dates libres sur GetYourGuide.",
    "it": "Quattro escursioni in cui si mangia. Una degustazione accanto al fuoco in una kota (tenda tradizionale sami), una cena di prodotti selvatici a Kuusamo, una sauna con cena nella natura e un’uscita di pesca in cui il pasto si prepara sul falò. Il prezzo e le date libere si vedono su GetYourGuide.",
    "nl": "Vier tours met eten. Proeven bij het vuur in een kota, een diner met wilde ingrediënten in Kuusamo, sauna en diner in de natuur, en een vistocht waarbij het eten op het kampvuur wordt klaargemaakt. De prijs en de vrije dagen ziet u op GetYourGuide.",
    "pt-BR": "Quatro passeios com comida. Uma degustação ao lado do fogo em uma kota (tenda tradicional sámi), um jantar com ingredientes silvestres em Kuusamo, sauna e jantar na natureza, e uma pescaria em que a comida é feita na fogueira. No GetYourGuide você vê o preço e as datas disponíveis.",
    "ja": "食事を楽しめるツアーが4つあります。コタで火を囲む試食、クーサモでの野生の食材のディナー、自然の中でのサウナと夕食、焚き火で料理を作る釣りツアーです。料金と空いている日は、GetYourGuideでご確認ください。",
    "ko": "식사가 있는 투어 네 가지입니다. 코타 안 불가에서 즐기는 시식, 쿠사모의 야생 식재료 저녁 식사, 자연 속에서 즐기는 사우나와 저녁 식사, 그리고 모닥불로 요리하는 낚시 투어입니다. 가격과 예약 가능한 날짜는 GetYourGuide에서 확인하세요.",
    "zh-CN": "四个含餐食的行程。有科塔帐篷（Kota）里的火边品尝、库萨莫的野生食材晚餐、大自然中的桑拿和晚餐，以及在篝火上做饭的钓鱼行程。价格和可订日期请在GetYourGuide上查看。"
  }
};

const CAT_LABEL: Record<string, Record<string, string>> = {
  'ski-snowboard-tc146':      { en: 'Ski & snowboard', fi: 'Hiihto ja lumilautailu' },
  'snow-winter-sports-tc113': { en: 'Snow & winter sports', fi: 'Talviurheilu' },
  'food-drinks-tc103': {
    en: 'Food & drinks', fi: 'Ruoka ja juoma', sv: 'Mat och dryck',
    de: 'Essen & Trinken', fr: 'Gastronomie et boissons', es: 'Comida y bebida',
    it: 'Cibo e bevande', nl: 'Eten en drinken', 'pt-BR': 'Comida e bebida',
    ja: '食べ物と飲み物', ko: '음식과 음료', 'zh-CN': '美食与饮品',
  },
  'dinner-packages-tc100': {
    en: 'Dinner packages', fi: 'Illalliskokonaisuudet', sv: 'Middagspaket',
    de: 'Dinner-Pakete', fr: 'Formules dîner', es: 'Paquetes de cena',
    it: 'Pacchetti cena', nl: 'Dinerarrangementen', 'pt-BR': 'Pacotes de jantar',
    ja: 'ディナーパッケージ', ko: '디너 패키지', 'zh-CN': '晚餐套餐',
  },
  'airport-transfers-tc153':  { en: 'Airport transfers', fi: 'Lentokenttäkuljetukset' },
  'transfers-tc152':          { en: 'Transfers', fi: 'Kuljetukset' },
};
const catName = (path: string, lang: string): string => {
  const key = path.split('/').pop() ?? '';
  const m = CAT_LABEL[key];
  return m ? (m[lang] ?? m.en) : key.replace(/-tc\d+$/, '').replace(/-/g, ' ');
};

/**
 * GetYourGuide's own "activities" widget with four hand-picked food products
 * (1.12.2026, Vesa: "Toteuta kaikki"). Before, this section was two category
 * cards with a "Browse all" button each: no product, picture or price, and the
 * nightly sales-surface gate (scripts/audit_myyntipinnat.mjs) failed it every
 * night from 11.11.2026. The widget shows GetYourGuide's own product photos,
 * live prices and availability. Picked from GYG's food & drink category in
 * Lapland and Kuusamo on 30.11.2026; 1418294 was dropped then because the
 * widget silently filled its slot with an unrelated husky tour (a dead or
 * paused product id is not an error, it is a substitute). Before changing an
 * id, open its Worker link with &qa=1 and check the product title.
 *
 * The widget loads only after cookie consent (index.html lvLoadGyg). If no
 * iframe has mounted after a few seconds the box collapses and the category
 * cards below take its place, routed through the Worker. Same mechanism as
 * laplandnature's GygPicks and laplandhoteldeals' ActivitiesCrossSell.
 */
const FOOD_TOUR_IDS = '823102,1205230,675809,439669';
const GYG_PARTNER_ID = 'VRMKD7N';
const GYG_LOCALE: Record<string, string> = {
  en: 'en-US', fi: 'fi-FI', de: 'de-DE', ja: 'ja-JP', es: 'es-ES',
  'pt-BR': 'pt-BR', 'zh-CN': 'zh-CN', ko: 'ko-KR', fr: 'fr-FR', it: 'it-IT', nl: 'nl-NL', sv: 'sv-SE',
};

/** Saako GetYourGuiden laatikon ladata: sama lupa, jota sen lataaja odottaa (shared/evasteet/lupa.ts). */
const saaLadata = (): boolean => {
  try { return Boolean((window as unknown as { lvLupa?: { salli: (r: string) => boolean } }).lvLupa?.salli('marketing')); } catch { return false; }
};

export default function GygPicks({ yla = 'lumi', ala = 'lumi' }: { yla?: Vari; ala?: Vari }) {
  const { locale: lang } = useLocale();
  const t = (m: Record<string, string>): string => m[lang] ?? m.en;
  const rows = CATEGORY_LINKS['laplanddining-new'] ?? [];

  const boxRef = useRef<HTMLDivElement>(null);
  const [blocked, setBlocked] = useState(() => !saaLadata());
  useEffect(() => {
    // The box needs marketing consent. Without it the category links are there at once; with it a late iframe still takes over.
    let cancelled = false;
    let waited = 0;
    const FIRST = 2500, STEP = 1000, MAX = 12000;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tick = (delay: number) => {
      timer = setTimeout(() => {
        if (cancelled) return;
        waited += delay;
        if (boxRef.current?.querySelector('iframe')) { setBlocked(false); return; }
        setBlocked(true);
        if (waited < MAX) tick(STEP);
      }, delay);
    };
    const consent = () => { if (saaLadata()) { waited = 0; clearTimeout(timer); setBlocked(false); tick(FIRST); } };
    if (saaLadata()) tick(FIRST);
    window.addEventListener('lv-consent-change', consent);
    return () => { cancelled = true; clearTimeout(timer); window.removeEventListener('lv-consent-change', consent); };
  }, [lang]);

  if (!rows.length) return null;
  return (
    <section className="ev-osio" style={taustat(yla, ala)}>
      <div className="ev-sisus">
        <OsionOtsikko otsikko={t(COPY.headingCategory)} johdanto={t(blocked ? COPY.ledeCategory : COPY.ledeWidget)} />
        {/* The widget picks its columns from its own width: four across from about 1 100 px. Below xl the row scrolls sideways with the
            next card peeking in and the right edge fading; from xl the column is wide enough. */}
        <div className={blocked ? '' : '-mx-4 px-4 sm:-mx-8 sm:px-8 overflow-x-auto overscroll-x-contain [mask-image:linear-gradient(to_right,#000_calc(100%_-_44px),transparent_100%)] xl:mx-0 xl:px-0 xl:overflow-visible xl:[mask-image:none]'}>
          <div
            ref={boxRef}
            key={`gyg-${lang}`}
            className={blocked ? 'h-0 overflow-hidden' : 'min-h-[160px] w-[1120px] xl:w-auto'}
            data-gyg-widget="activities"
            data-gyg-partner-id={GYG_PARTNER_ID}
            data-gyg-locale-code={GYG_LOCALE[lang] ?? 'en-US'}
            data-gyg-cmp="lv_laplanddining_home"
            data-gyg-tour-ids={FOOD_TOUR_IDS}
            data-gyg-number-of-items="4"
          />
        </div>
        {blocked && (
          <div className="ld-linkkirivit">
            {rows.map((c) => (
              <a key={c.path} href={gygCategoryHref(c, lang)} target="_blank" rel="sponsored nofollow noopener">
                <span><b>{catName(c.path, lang)}</b><small>{t(COPY.via)}</small></span>
                <span className="ev-nappi ld-vain-leveat">{t(COPY.ctaCategory)}<Nuoli suunta="ulos" /></span>
                <span className="ld-vain-kapea"><Nuoli suunta="ulos" /></span>
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
