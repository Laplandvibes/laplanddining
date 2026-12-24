import UutiskirjeKortti from '../shared/uutiskirje/UutiskirjeKortti';
import { useLocale } from '../i18n/useLocale';
import { trackNewsletterSignup } from '../lib/analytics';

/**
 * Verkoston yhteinen uutiskirjekortti (Vesa 23.12.2026: sama kaikilla sivustoilla, sääntö 118). Sivusto valitsee vain johdannon aiheen ja yläreunan värin, joka on sama kuin yllä olevassa tummassa osiossa.
 * Otsikko, nappi, kuva, suostumus ja mitat tulevat yhteisestä osasta (lv-ops shared/uutiskirje), eikä niitä muuteta täällä.
 * Lähdetunnus `laplanddining-inline` pysyy samana, jotta tilausluvut jatkuvat. Kortti on sivun viimeinen osio. Ei lupauksia hälytyksistä.
 */
const JOHDANTO = {
  en: 'Fell restaurants, small village cafés, and Arctic char and reindeer on the plate. I tell you where to eat, which tables to book early and which places genuinely surprise you.',
  fi: 'Tunturiravintolat, kylien pienet kahvilat ja lautasella nieriää ja poroa. Kerron, missä kannattaa syödä, mihin pöytä pitää varata ajoissa ja mitkä paikat oikeasti yllättävät.',
  de: 'Fjällrestaurants, kleine Dorfcafés, dazu Saibling und Rentier auf dem Teller. Ich zeige Ihnen, wo Sie essen sollten, wo Sie rechtzeitig einen Tisch reservieren müssen und welche Lokale wirklich überraschen.',
  ja: 'フェルのレストランに村の小さなカフェ、お皿には北極イワナとトナカイ。どこで食べるとよいか、早めに席を予約しておきたい店、本当に驚かされる場所をご紹介します。',
  es: 'Restaurantes en el fjäll, pequeñas cafeterías de pueblo y, en el plato, salvelino ártico y reno. Le cuento dónde vale la pena comer, dónde hay que reservar mesa con anticipación y qué lugares de verdad sorprenden.',
  'pt-BR': 'Restaurantes nos montes, pequenos cafés de vilarejo e, no prato, salvelino-ártico e rena. Conto onde vale a pena comer, em quais lugares é preciso reservar mesa com antecedência e quais realmente surpreendem.',
  'zh-CN': '山地餐厅、村里的小咖啡馆，盘中有北极红点鲑和驯鹿肉。我告诉你去哪里吃、哪家要提前订位，以及哪些地方真正令人惊喜。',
  ko: '펠 레스토랑, 마을의 작은 카페, 접시 위의 북극 곤들매기와 순록. 어디서 먹으면 좋은지, 어느 식당은 미리 예약해야 하는지, 어떤 곳이 정말 기대 이상인지 알려드립니다.',
  fr: 'Restaurants sur les fjälls, petits cafés de village et, dans l\'assiette, omble arctique et renne. Je vous indique où bien manger, quelles tables réserver à l\'avance et quelles adresses surprennent vraiment.',
  it: 'Ristoranti sui fjäll, piccoli caffè di paese e, nel piatto, salmerino artico e renna. Le segnalo dove vale la pena mangiare, in quali locali il tavolo va prenotato per tempo e quali posti sorprendono davvero.',
  nl: 'Fjällrestaurants en kleine dorpscafés, met beekridder en rendier op het bord. Ik vertel u waar u goed eet, waar u op tijd een tafel moet reserveren en welke plekken echt verrassen.',
  sv: 'Fjällrestauranger och små kaféer i byarna, med röding och ren på tallriken. Jag berättar var du ska äta, var du behöver boka bord i god tid och vilka ställen som verkligen överraskar.',
};

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

export default function Newsletter() {
  const { locale: lang } = useLocale();
  return (
    <UutiskirjeKortti
      siteId="laplanddining"
      source="laplanddining-inline"
      lang={lang}
      intro={JOHDANTO}
      topColor="var(--color-night)"
      supabaseUrl={SUPABASE_URL}
      supabaseAnonKey={SUPABASE_ANON_KEY}
      onSubscribed={trackNewsletterSignup}
    />
  );
}
