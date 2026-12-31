import type { Restaurant } from './restaurants';

/**
 * Editorial overrides keyed by Google Place ID. Each override is optional and
 * merged on top of the Maps-sourced data in `generated/restaurants-from-maps.json`.
 *
 * Use this file to:
 *   - Upgrade a restaurant's partnership tier (B2B billing flow)
 *   - Move a topPick to a different restaurant in the same city (editorial choice)
 *   - Add a curated `curatedDescription` written in our voice (vs Google's).
 *     Every one of the 12 site languages is required (`LocalizedStr`).
 *   - Surface hand-picked `menuHighlights` (dish + price)
 *   - Tag dietary options + reservation policy
 *
 * The Maps sync NEVER touches this file. Re-running the sync only updates
 * generated/restaurants-from-maps.json.
 *
 * Why the FI/DE `curatedDescription` entries exist for the city top picks:
 * Google's `reviewQuote` field is English-only. Without an editorial override
 * the FI/DE cards fall back to a synthesised "4.6 tähden arvio • 627 arvostelua"
 * factual line, which is correct but flat. Translating the genuine review into
 * FI/DE (keeping it as a quote in spirit) keeps the warmth without leaking
 * English onto the localised page.
 */

type Override = Partial<Pick<Restaurant,
  | 'topPick'
  | 'partnership'
  | 'curatedDescription'
  | 'highlights'
  | 'cuisine'
  | 'type'
  | 'menuHighlights'
  | 'dietary'
  | 'reservationPolicy'
  | 'website'
  | 'city'
  | 'shortAddress'
>> & {
  /**
   * Ravintola on lopettanut tai ilmoittaa olevansa suljettu toistaiseksi.
   * Listaus piilotetaan kokonaan: kortti, skeema ja kaupungin laskuri.
   *
   * Maps voi näyttää lopettaneen ravintolan yhä avoimena kuukausia, joten
   * tämä on toimituksellinen päätös eikä synkasta tuleva tieto. Peruste
   * kirjataan aina kommenttiin.
   */
  permanentlyClosed?: boolean;
};

export const restaurantOverrides: Record<string, Override> = {
  // ── Rikkinäiset verkkosivulinkit, tarkistettu 2026-08-10 ────────────────
  // Maps-datan `website` osoitti neljällä ravintolalla sivulle joka ei vastaa.
  // Nämä olivat livenä `Nettisivut →` -linkkeinä ja veivät 404-sivulle.
  // Korjaus kuuluu tänne eikä generoituun tiedostoon, koska seuraava
  // sync-restaurants.mjs pyyhkisi sen.

  // Tori-Kioski Mikkola — Sodankylä. Maps-osoite /hinnasto/eng oli 404;
  // domainin juuri vastaa ja on oikean ravintolan sivu.
  'ChIJ4bE7F8Ir00URltDAnU0CI5Q': { website: 'https://torikioski.fi/' },

  // CAMP Kitchen & Bar — Pyhätunturi. campkitchen.fi/pyha/ on 404 ja campkitchen.fi on
  // nykyään CAMP Ruka (Rukan sivulla 20.10.2026 alkaen). Pyhän oma sivusto camppyha.fi
  // (Kultakeronkatu 21, Pyhätunturi), tarkistettu 20.10.2026.
  // Mapsin osoitteessa on ylimääräinen sana "Hotelli".
  'ChIJudCrtkbrLEQRQCnerLesTPM': { website: 'https://www.camppyha.fi/en', shortAddress: 'Kultakeronkatu 21, Pyhätunturi' },

  // Luoston Hovi — Luosto. Koko luosto.fi ei vastaa nimipalvelussa,
  // eikä luostonhovi.fi tai ravintolaluostonhovi.fi ole olemassa.
  'ChIJlwbjdmHPLEQRqKhaPx0gHV0': { website: undefined },

  // Niestapaikka — Hetta. niestapaikka.onverkossa.fi ei vastaa,
  // eikä niestapaikka.fi ole olemassa.
  'ChIJBfuXzkyN0UURA2S2OkxMsVA': { website: undefined },

  // ── Piilotetut listaukset ───────────────────────────────────────────────
  // Ravintola Tunturikettu — Muonio. Sivuston etusivun pääotsikko on
  // "Suljettu toistaiseksi!" (myös englanniksi "closed until further notice"),
  // eikä avaamisajankohtaa mainita. Maps näyttää sen yhä avoimena, mutta
  // ruokaopas ei voi lähettää ihmistä suljettuun ravintolaan. Tarkistettu
  // 2026-08-10. Jos ravintola avaa uudelleen, poista tämä rivi.
  // 2026-10-20: tunturikettu.fi vastaa HTTP 410 Gone, eli sivusto on poistettu.
  'ChIJST3thVW900URZ7CT6hKOiqY': { permanentlyClosed: true },

  // Riihi Restaurant (Levi) on piilotettu alempana Kittilä → Levi -lohkossa,
  // koska sillä oli jo merkintä siellä.

  // Sataman Krouwi ja Perämeren Jähti — Kemi. Sivuston JUURI on 404 (sekä
  // www että apex), mutta /lounaslista/ vastaa ja on oikean ravintolan sivu.
  // Verkkosivulinkki pois; ruokalistalinkki jää, jottei kaksi nappia veisi
  // samaan osoitteeseen.
  'ChIJ8QV9vzJL1UUR09TOcEEMzhg': {
    curatedDescription: {
      en: 'A restaurant at Kemi harbour. The menu has fish and meat.',
      fi: 'Ravintola Kemin satamassa. Listalla on kalaa ja lihaa.',
      sv: 'En restaurang i hamnen i Kemi. På menyn finns fisk och kött.',
      de: 'Ein Restaurant im Hafen von Kemi. Auf der Karte stehen Fisch und Fleisch.',
      es: 'Un restaurante en el puerto de Kemi. En la carta hay pescado y carne.',
      fr: 'Un restaurant sur le port de Kemi. À la carte, du poisson et de la viande.',
      it: 'Un ristorante nel porto di Kemi. Nel menù ci sono pesce e carne.',
      nl: 'Een restaurant in de haven van Kemi. Op de kaart staan vis en vlees.',
      'pt-BR': 'Um restaurante no porto de Kemi. No cardápio há peixe e carne.',
      ja: 'ケミの港にあるレストランです。メニューには魚料理と肉料理があります。',
      ko: '케미 항구에 있는 식당입니다. 메뉴에는 생선과 고기 요리가 있습니다.',
      'zh-CN': '凯米港口的餐厅。菜单上有鱼和肉。',
    }, website: undefined },

  // Skiknööli — Luosto. Sama kuollut luosto.fi kuin Luoston Hovilla.
  'ChIJcTDrKGfPLEQRi7X4v_876hc': { website: undefined },

  // Nili — Rovaniemi
  'ChIJvySHpvNLK0QRY-dnGYTVum4': {
    cuisine: {
      en: 'Food from Lapland',
      fi: 'Lappilaista ruokaa',
      sv: 'Lappländsk mat',
      de: 'Küche aus Lappland',
      es: 'Cocina de Laponia',
      fr: 'Cuisine de Laponie',
      it: 'Cucina della Lapponia',
      nl: 'Gerechten uit Lapland',
      'pt-BR': 'Culinária da Lapônia',
      ja: 'ラップランド料理',
      ko: '라플란드 음식',
      'zh-CN': '拉普兰菜',
    },
    type: {
      en: 'Restaurant with food from Lapland',
      fi: 'Lappilainen ravintola',
      sv: 'Lappländsk restaurang',
      de: 'Lappländisches Restaurant',
      es: 'Restaurante de Laponia',
      fr: 'Cuisine de Laponie',
      it: 'Cucina della Lapponia',
      nl: 'Laplands restaurant',
      'pt-BR': 'Restaurante da Lapônia',
      ja: 'ラップランド料理店',
      ko: '라플란드 요리 레스토랑',
      'zh-CN': '拉普兰菜餐厅',
    },
    curatedDescription: {
      en: 'Nili is in the centre of Rovaniemi. The interior has old pine, antlers and reindeer hide. The menu has sautéed reindeer, fish and berries. Book in advance.',
      fi: 'Nili on Rovaniemen keskustassa. Sisustuksessa on keloa, poronsarvia ja poronnahkaa. Listalla on poronkäristystä, kalaa ja marjoja. Varaa pöytä etukäteen.',
      sv: 'Nili ligger i centrala Rovaniemi. Inredningen har torrfura, renhorn och renskinn. På menyn finns renskav, fisk och bär. Boka bord i förväg.',
      de: 'Nili liegt im Zentrum von Rovaniemi. Zur Einrichtung gehören Kelo-Holz, Rentiergeweihe und Rentierfelle. Auf der Karte stehen Rentiergeschnetzeltes, Fisch und Beeren. Reservieren Sie im Voraus einen Tisch.',
      es: 'Nili está en el centro de Rovaniemi. La decoración tiene madera de pino seco, astas y pieles de reno. En la carta hay reno salteado (poronkäristys), pescado y bayas. Reserve mesa con antelación.',
      fr: 'Nili est dans le centre de Rovaniemi. Le décor associe du vieux pin sec (kelo), des bois de renne et des peaux de renne. À la carte, du sauté de renne (poronkäristys), du poisson et des baies. Réservez une table à l’avance.',
      it: 'Nili è nel centro di Rovaniemi. Nell’arredo ci sono legno di vecchio pino secco (kelo), palchi e pelli di renna. Nel menù ci sono renna saltata (poronkäristys), pesce e bacche. Prenoti un tavolo in anticipo.',
      nl: 'Nili ligt in het centrum van Rovaniemi. In het interieur ziet u oud dennenhout, geweien en rendierhuiden. Op de kaart staan gebakken rendiervlees, vis en bessen. Reserveer vooraf een tafel.',
      'pt-BR': 'O Nili fica no centro de Rovaniemi. A decoração tem madeira de pinheiro seco, galhadas e peles de rena. No cardápio há rena refogada (poronkäristys), peixe e frutas silvestres. Reserve mesa com antecedência.',
      ja: 'Niliはロヴァニエミの中心部にあります。内装には、立ち枯れの松、トナカイの角と毛皮が使われています。メニューにはトナカイの炒め煮、魚、ベリーがあります。事前に席をご予約ください。',
      ko: 'Nili는 로바니에미 중심가에 있습니다. 실내는 선 채로 마른 소나무(kelo), 순록 뿔, 순록 가죽으로 꾸몄습니다. 메뉴에는 순록 볶음, 생선, 베리가 있습니다. 미리 예약하세요.',
      'zh-CN': 'Nili位于罗瓦涅米市中心。室内用枯立松木（kelo）、驯鹿角和驯鹿皮装饰。菜单上有炒驯鹿肉、鱼和浆果。请提前订座。',
    },
    highlights: [
      {
        en: 'Sautéed reindeer',
        fi: 'Poronkäristys',
        de: 'Geschnetzeltes Rentier',
        ja: 'トナカイのソテー',
        es: 'Reno salteado',
        'pt-BR': 'Rena salteada',
        'zh-CN': '香煎驯鹿肉',
        ko: '순록 볶음',
        fr: 'Renne sauté',
        it: 'Renna saltata',
        nl: 'Gebakken rendier',
        sv: 'Renskav',
      },
      {
        en: 'Surprise menu',
        fi: 'Yllätysmenu',
        de: 'Überraschungsmenü',
        ja: 'おまかせコース',
        es: 'Menú sorpresa',
        'pt-BR': 'Menu surpresa',
        'zh-CN': '惊喜套餐',
        ko: '셰프 추천 코스',
        fr: 'Menu surprise',
        it: 'Menù a sorpresa',
        nl: 'Verrassingsmenu',
        sv: 'Överraskningsmeny',
      },
      {
        en: 'Wilderness cabin interior',
        fi: 'Erämaakämpän tunnelma',
        de: 'Wildnishütten-Ambiente',
        ja: '山小屋風の店内',
        es: 'Interior de cabaña salvaje',
        'pt-BR': 'Interior de cabana selvagem',
        'zh-CN': '荒野木屋风格内饰',
        ko: '오두막 분위기의 실내',
        fr: 'Décor de cabane sauvage',
        it: 'Interni da baita nella natura',
        nl: 'Interieur van een wildernishut',
        sv: 'Vildmarksstugans stämning',
      },
    ],
  },

  // Panoramic Restaurant TUIKKU — Levi (top pick)
  'ChIJ7zWSIUxN0kUREMxPrEL0c40': {
    // Mapsissa "Tuikuntie 11/ Tunturitie 421 Levi" (Hero 25.12.2026: osoite siistiksi).
    shortAddress: 'Tunturitie 421, Levi',
    curatedDescription: {
      en: 'A restaurant up on Levi fell. Book a table and plan how you get down in the evening.',
      fi: 'Ravintola ylhäällä Levitunturilla. Varaa pöytä ja mieti, miten pääset illalla alas.',
      sv: 'En restaurang uppe på Levifjället. Boka bord och fundera på hur du tar dig ner på kvällen.',
      de: 'Ein Restaurant oben auf dem Levi-Fjäll. Reservieren Sie einen Tisch und überlegen Sie, wie Sie abends hinunterkommen.',
      es: 'Un restaurante en lo alto del fell de Levi. Reserve mesa y piense cómo va a bajar por la noche.',
      fr: 'Un restaurant en haut du fjäll de Levi. Réservez une table et prévoyez comment redescendre le soir.',
      it: 'Un ristorante in cima al fjäll di Levi. Prenoti un tavolo e pensi a come scendere la sera.',
      nl: 'Een restaurant boven op de fjäll van Levi. Reserveer een tafel en bedenk hoe u ’s avonds weer beneden komt.',
      'pt-BR': 'Um restaurante no alto do fell de Levi. Reserve mesa e pense em como vai descer à noite.',
      ja: 'レヴィのフェルの上にあるレストランです。席を予約し、夜にどうやって下りるかも考えておいてください。',
      ko: '레비 펠 위쪽에 있는 식당입니다. 자리를 예약하고, 저녁에 어떻게 내려올지 생각해 두세요.',
      'zh-CN': '莱维山丘高处的餐厅。请先订座，并想好晚上怎么下山。',
    },
  },

  // Saamen Kammi — Levi (top pick).
  // Maps merkitsi Kittilään; Kätkänrannantie 2 on 0,3 km Levin keskustasta ja
  // 17,4 km Kittilän kirkonkylästä (mitattu 7.9.2026).
  'ChIJd2up905N0kURTWJBTBizK7A': {
    city: 'Levi',
    curatedDescription: {
      en: 'Salmon by the fire at Kätkä, near Levi.',
      fi: 'Lohta tulen ääressä Kätkän rannassa Levin lähellä.',
      sv: 'Lax vid elden på stranden i Kätkä, nära Levi.',
      de: 'Lachs am Feuer, am Ufer in Kätkä in der Nähe von Levi.',
      es: 'Salmón junto al fuego en la orilla de Kätkä, cerca de Levi.',
      fr: 'Du saumon au coin du feu, au bord de l’eau à Kätkä, près de Levi.',
      it: 'Salmone accanto al fuoco, in riva all’acqua a Kätkä, vicino a Levi.',
      nl: 'Zalm bij het vuur aan de oever in Kätkä, vlak bij Levi.',
      'pt-BR': 'Salmão ao lado do fogo na margem de Kätkä, perto de Levi.',
      ja: 'レヴィに近いKätkäの岸辺にあります。火のそばでサーモンを味わえます。',
      ko: '레비 근처 캐트캐(Kätkä) 물가, 불 옆에서 연어를 먹는 곳입니다.',
      'zh-CN': '在莱维附近的Kätkä水边，在火边吃三文鱼。',
    },
  },

  // Muotkan Ruoktu Tunturikylä — Inari (top pick)
  'ChIJTV_WZOkVzUURy3OSF3ioobg': {
    // Maps-osoite http://www.muotkanruoktu.fi/ ohjautuu tänne. Kone saa
    // Cloudflaren 520, selain sivun (tarkistettu 2026-10-20).
    website: 'https://muotkanruoktu.fi/',
    curatedDescription: {
      en: 'Accommodation and a restaurant on the Karigasniemi road. There is salmon by the fire, and you can start a hike from the yard.',
      fi: 'Majoitus ja ravintola Karigasniemen tien varrella. Tarjolla on lohta tulen ääressä, ja pihasta pääsee retkelle.',
      sv: 'Boende och restaurang vid vägen mot Karigasniemi. Här serveras lax vid elden, och från gården kan du ge dig ut på tur.',
      de: 'Unterkunft und Restaurant an der Straße nach Karigasniemi. Es gibt Lachs am Feuer, und vom Hof aus können Sie zu Touren aufbrechen.',
      es: 'Alojamiento y restaurante en la carretera de Karigasniemi. Hay salmón junto al fuego, y desde el patio se puede salir de excursión.',
      fr: 'Un hébergement et un restaurant sur la route de Karigasniemi. On y sert du saumon au coin du feu, et vous pouvez partir en randonnée depuis la cour.',
      it: 'Alloggio e ristorante sulla strada di Karigasniemi. Si serve salmone accanto al fuoco, e dal cortile può partire per un’escursione.',
      nl: 'Accommodatie en restaurant aan de weg naar Karigasniemi. Er is zalm bij het vuur, en vanaf het erf kunt u op tocht gaan.',
      'pt-BR': 'Hospedagem e restaurante na estrada de Karigasniemi. Há salmão ao lado do fogo, e do quintal dá para sair para uma caminhada.',
      ja: 'カリガスニエミへ向かう道沿いの、宿とレストランです。火のそばで味わうサーモンがあり、庭からそのままハイキングに出られます。',
      ko: '카리가스니에미(Karigasniemi) 방면 도로변에 있는 숙소 겸 식당입니다. 불 옆에서 연어를 먹을 수 있고, 마당에서 바로 하이킹을 나설 수 있습니다.',
      'zh-CN': '通往Karigasniemi的公路旁，可以住宿，也有餐厅。您可以在火边吃三文鱼，从院子里就能出发去徒步。',
    },
  },

  // Fieno — Saariselkä (top pick)
  'ChIJf1rbx69DzUURsAGH-M64lM8': {
    curatedDescription: {
      en: 'A restaurant in Saariselkä village. You can walk there.',
      fi: 'Ravintola Saariselän kylässä. Pääset sinne kävellen.',
      sv: 'En restaurang i Saariselkä by. Du når den till fots.',
      de: 'Ein Restaurant im Dorf Saariselkä. Sie kommen zu Fuß hin.',
      es: 'Un restaurante en el pueblo de Saariselkä. Se puede ir a pie.',
      fr: 'Un restaurant dans le village de Saariselkä. Vous pouvez y aller à pied.',
      it: 'Un ristorante nel villaggio di Saariselkä. Ci si arriva a piedi.',
      nl: 'Een restaurant in het dorp Saariselkä. U kunt er lopend naartoe.',
      'pt-BR': 'Um restaurante no vilarejo de Saariselkä. Dá para ir a pé.',
      ja: 'サーリセルカ村のレストランです。歩いて行けます。',
      ko: '사리셀카 마을에 있는 식당입니다. 걸어서 갈 수 있습니다.',
      'zh-CN': '萨利色尔卡村里的餐厅。步行就能到。',
    },
  },

  // Kemin Puistopaviljonki — Kemi (top pick)
  'ChIJfwLqSC5L1UURbXQMTAr-hNc': {
    curatedDescription: {
      en: 'A restaurant by the sea in Kemi. The menu has salmon soup and sautéed reindeer.',
      fi: 'Ravintola meren rannalla Kemissä. Listalla on lohikeittoa ja poronkäristystä.',
      sv: 'En restaurang vid havet i Kemi. På menyn finns laxsoppa och renskav.',
      de: 'Ein Restaurant am Meer in Kemi. Auf der Karte stehen Lachssuppe und Rentiergeschnetzeltes.',
      es: 'Un restaurante a orillas del mar en Kemi. En la carta hay sopa de salmón y reno salteado (poronkäristys).',
      fr: 'Un restaurant au bord de la mer à Kemi. À la carte, de la soupe de saumon et du sauté de renne (poronkäristys).',
      it: 'Un ristorante in riva al mare a Kemi. Nel menù ci sono zuppa di salmone e renna saltata (poronkäristys).',
      nl: 'Een restaurant aan zee in Kemi. Op de kaart staan zalmsoep en gebakken rendiervlees.',
      'pt-BR': 'Um restaurante à beira-mar em Kemi. No cardápio há sopa de salmão e rena refogada (poronkäristys).',
      ja: 'ケミの海辺にあるレストランです。メニューにはサーモンスープとトナカイの炒め煮があります。',
      ko: '케미 바닷가에 있는 식당입니다. 메뉴에는 연어 수프와 순록 볶음이 있습니다.',
      'zh-CN': '凯米海边的餐厅。菜单上有三文鱼汤和炒驯鹿肉。',
    },
  },

  // Ravintola Rouhe — Ylläs (top pick)
  'ChIJi-G83CoShEQRRUEm0zRaos0': {
    curatedDescription: {
      en: 'Fish and reindeer in Äkäslompolo village.',
      fi: 'Kalaa ja poroa Äkäslompolon kylässä.',
      sv: 'Fisk och ren i byn Äkäslompolo.',
      de: 'Fisch und Rentier im Dorf Äkäslompolo.',
      es: 'Pescado y reno en el pueblo de Äkäslompolo.',
      fr: 'Poisson et renne dans le village d’Äkäslompolo.',
      it: 'Pesce e renna nel villaggio di Äkäslompolo.',
      nl: 'Vis en rendier in het dorp Äkäslompolo.',
      'pt-BR': 'Peixe e rena no vilarejo de Äkäslompolo.',
      ja: 'アカスロンポロ村で、魚とトナカイを味わえます。',
      ko: '애캐슬롬폴로 마을에서 생선과 순록 요리를 냅니다.',
      'zh-CN': '在阿卡斯隆波洛村吃鱼和驯鹿肉。',
    },
  },

  // Kukkolaforsen Turist & Konferens — Haparanda (top pick)
  'ChIJia3ekmY-1UURpiwLrRRqEa4': {
    curatedDescription: {
      en: 'A restaurant by the Tornio river on the Swedish side. You can buy smoked fish when you leave.',
      fi: 'Ravintola Tornionjoen rannalla, Ruotsin puolella. Lähtiessä voit ostaa savustettua kalaa.',
      sv: 'En restaurang vid Torne älv, på den svenska sidan. När du går kan du köpa med dig rökt fisk.',
      de: 'Ein Restaurant am Fluss Tornionjoki, auf der schwedischen Seite. Beim Gehen können Sie geräucherten Fisch kaufen.',
      es: 'Un restaurante a orillas del río Tornio, en el lado sueco. Al salir puede comprar pescado ahumado.',
      fr: 'Un restaurant au bord du fleuve Torne, côté suédois. En partant, vous pouvez acheter du poisson fumé.',
      it: 'Un ristorante in riva al fiume Torne, sul lato svedese. Prima di ripartire può acquistare pesce affumicato.',
      nl: 'Een restaurant aan de oever van de rivier de Tornio, aan de Zweedse kant. Bij vertrek kunt u gerookte vis kopen.',
      'pt-BR': 'Um restaurante à beira do rio Tornio, no lado sueco. Na saída, você pode comprar peixe defumado.',
      ja: 'トルニオ川の岸辺、スウェーデン側にあるレストランです。帰りに燻製の魚を買えます。',
      ko: '토르니오강의 스웨덴 쪽 강가에 있는 식당입니다. 나갈 때 훈제 생선을 살 수 있습니다.',
      'zh-CN': '托尔尼奥河边的餐厅，在瑞典一侧。离开时可以买些熏鱼。',
    },
  },

  // Café Loimu — Pyhätunturi. EI enää top pick (kahvila → tilalle Bistro
  // Vanha Pappila, Vesa 3.8.2026) — kortti säilyy katalogissa.
  'ChIJdUzUC3vqLEQRdUuWbK803p0': {
    topPick: false,
    curatedDescription: {
      en: 'A café at the foot of the fell, near the national park gate.',
      fi: 'Kahvila tunturin juurella, lähellä kansallispuiston porttia.',
      sv: 'Ett kafé vid fjällets fot, nära nationalparkens entré.',
      de: 'Ein Café am Fuß des Fjälls, nahe am Tor zum Nationalpark.',
      es: 'Un café al pie del fell, cerca de la entrada del parque nacional.',
      fr: 'Un café au pied du fjäll, près de l’entrée du parc national.',
      it: 'Un caffè ai piedi del fjäll, vicino all’ingresso del parco nazionale.',
      nl: 'Een café aan de voet van de fjäll, vlak bij de poort van het nationale park.',
      'pt-BR': 'Um café ao pé do fell, perto da entrada do parque nacional.',
      ja: 'フェルのふもと、国立公園の入口に近いカフェです。',
      ko: '펠 기슭, 국립공원 입구 근처에 있는 카페입니다.',
      'zh-CN': '山丘脚下的咖啡馆，靠近国家公园入口。',
    },
  },

  // Hotelli Hetan Majatalo — Hetta (top pick)
  'ChIJxRQqF7Py0UURjHyXilIvSUs': {
    curatedDescription: {
      en: 'A guesthouse in Hetta with a dining room, a bar and a sauna.',
      fi: 'Majatalo Hetassa. Siellä on ruokasali, baari ja sauna.',
      sv: 'Ett gästhus i Hetta. Där finns matsal, bar och bastu.',
      de: 'Ein Gasthaus in Hetta. Es hat einen Speisesaal, eine Bar und eine Sauna.',
      es: 'Una casa de huéspedes en Hetta. Tiene comedor, bar y sauna.',
      fr: 'Une auberge à Hetta, avec une salle à manger, un bar et un sauna.',
      it: 'Una locanda a Hetta, con sala da pranzo, bar e sauna.',
      nl: 'Een pension in Hetta met een eetzaal, een bar en een sauna.',
      'pt-BR': 'Uma pousada em Hetta. Tem sala de refeições, bar e sauna.',
      ja: 'ヘッタのゲストハウスです。食堂、バー、サウナがあります。',
      ko: '헤타에 있는 게스트하우스입니다. 식당, 바, 사우나가 있습니다.',
      'zh-CN': '赫塔的一家客栈。里面有餐厅、酒吧和桑拿房。',
    },
  },

  // Pizzeria Ruka — Kuusamo. EI enää top pick (Vesa 3.8.2026: pizzeria ei voi
  // olla "Kuusamon paras pöytä" ruokasivustolla) — kortti säilyy katalogissa.
  'ChIJP39o0c5UKUQR-WqaWDdvYM0': {
    // 20.10.2026 Rukan omalle sivulle (Rukatunturintie 4: Rukan kylään 0,9 km, Kuusamon keskustaan 22 km).
    city: 'Ruka',
    topPick: false,
    curatedDescription: {
      en: 'A pizzeria in Ruka village, near the slopes.',
      fi: 'Pizzeria Rukan kylässä, rinteiden lähellä.',
      sv: 'En pizzeria i Ruka by, nära backarna.',
      de: 'Eine Pizzeria im Dorf Ruka, nahe an den Pisten.',
      es: 'Una pizzería en el pueblo de Ruka, cerca de las pistas.',
      fr: 'Une pizzeria dans le village de Ruka, près des pistes.',
      it: 'Una pizzeria nel villaggio di Ruka, vicino alle piste.',
      nl: 'Een pizzeria in het dorp Ruka, vlak bij de pistes.',
      'pt-BR': 'Uma pizzaria no vilarejo de Ruka, perto das pistas.',
      ja: 'ルカ村の、ゲレンデに近いピッツェリアです。',
      ko: '루카 마을, 슬로프 근처에 있는 피자 가게입니다.',
      'zh-CN': '鲁卡村的披萨店，靠近雪道。',
    },
  },

  // Sallatunturin Tuvat — Salla (top pick)
  'ChIJ-Yu9cMZALEQRT0F0KQ9GMJU': {
    curatedDescription: {
      en: 'A cabin village in Salla with a restaurant and a pub.',
      fi: 'Mökkikylä Sallassa. Siellä on ravintola ja pubi.',
      sv: 'En stugby i Salla. Där finns restaurang och pub.',
      de: 'Ein Hüttendorf in Salla. Dort gibt es ein Restaurant und einen Pub.',
      es: 'Un complejo de cabañas en Salla. Tiene restaurante y pub.',
      fr: 'Un village de chalets à Salla, avec un restaurant et un pub.',
      it: 'Un villaggio di casette a Salla, con un ristorante e un pub.',
      nl: 'Een huisjespark in Salla met een restaurant en een pub.',
      'pt-BR': 'Uma vila de cabanas em Salla. Tem restaurante e pub.',
      ja: 'サッラのコテージ村です。レストランとパブがあります。',
      ko: '살라에 있는 코티지 마을입니다. 식당과 펍이 있습니다.',
      'zh-CN': '萨拉的度假木屋村。里面有餐厅和酒馆。',
    },
  },

  // Lapland Restaurant Kotahovi — Rovaniemi (top pick).
  // Maps merkitsi tämän Posiolle; osoite Joulumaantie 13 ja koordinaatti ovat
  // Rovaniemellä, 114 km Posiolta ja 7 km keskustasta (mitattu 7.9.2026).
  'ChIJe-d8LX5OK0QR5GbJ1coh5xE': {
    city: 'Rovaniemi',
    curatedDescription: {
      en: 'A restaurant on Joulumaantie, towards Santa Claus Village. You cannot book a table, guests are seated in the order they arrive.',
      fi: 'Ravintola Joulumaantiellä Pajakylän suunnassa. Pöytää ei voi varata, vaan asiakkaat palvellaan saapumisjärjestyksessä.',
      sv: 'En restaurang på Joulumaantie, på väg mot Jultomtens verkstadsby. Det går inte att boka bord, gästerna får plats i den ordning de kommer.',
      de: 'Ein Restaurant an der Straße Joulumaantie, Richtung Weihnachtsmanndorf. Tische kann man nicht reservieren, die Gäste werden in der Reihenfolge ihrer Ankunft bedient.',
      es: 'Un restaurante en Joulumaantie, en dirección a la Aldea de Papá Noel. No se puede reservar mesa, se atiende por orden de llegada.',
      fr: 'Un restaurant sur Joulumaantie, en direction du village du Père Noël. On ne peut pas réserver, les clients sont servis dans l’ordre d’arrivée.',
      it: 'Un ristorante su Joulumaantie, verso il Villaggio di Babbo Natale. Non si può prenotare, i clienti sono serviti in ordine di arrivo.',
      nl: 'Een restaurant aan de Joulumaantie, richting het dorp van de Kerstman. Reserveren kan niet, gasten worden geholpen op volgorde van aankomst.',
      'pt-BR': 'Um restaurante na Joulumaantie, na direção da Vila do Papai Noel. Não é possível reservar mesa, o atendimento é por ordem de chegada.',
      ja: 'サンタクロース村の方面、Joulumaantie沿いのレストランです。予約はできず、到着した順に案内されます。',
      ko: '산타클로스 마을 방향 Joulumaantie 길에 있는 식당입니다. 예약은 받지 않으며 도착한 순서대로 안내합니다.',
      'zh-CN': 'Joulumaantie路上的餐厅，在去圣诞老人村的方向。不接受预订，按到店顺序就座。',
    },
  },

  // ── Top-pick-swapit 3.8.2026 (Vesa hyväksyi: "Lapin paras pöytä" ei voi
  // olla pizzeria, kahvila tai kiinalainen take away) ─────────────────────

  // Ravintola Golden Flower — Tornio. EI enää top pick — tilalle Mustaparran
  // Päämaja; kortti säilyy katalogissa.
  'ChIJNazYkp1H1UURmqQ-worb6y8': {
    topPick: false,
  },

  // Ruka Trek | Gasthaus & Hard Trek Café — Kuusamo (top pick 3.8.2026 alkaen).
  // Gasthaus-malli (keittiö + vierashuoneet) istuu sivuston "yövy siellä missä
  // syöt" -teemaan. 18.10.2026: Google-arvio pois kuvauksesta (Vesa: "arvio
  // muuttuu, miksi se on tekstissä?"). Kuvaus omista faktoista, ei keksittyjä ruokalajeja.
  'ChIJi34WdzpVKUQRcWqhDjVPY4E': {
    // 20.10.2026 Rukan omalle sivulle (Vuosselintie 8: Rukan kylään 2,6 km, Kuusamon keskustaan 21 km).
    city: 'Ruka',
    topPick: true,
    curatedDescription: {
      en: 'A restaurant and guest rooms in the same house at Ruka. If you stay there, you do not have to drive after dinner.',
      fi: 'Ravintola ja vierashuoneita samassa talossa Rukalla. Jos yövyt siellä, illallisen jälkeen ei tarvitse ajaa.',
      sv: 'Restaurang och gästrum i samma hus i Ruka. Om du bor där slipper du köra bil efter middagen.',
      de: 'Restaurant und Gästezimmer im selben Haus in Ruka. Wenn Sie dort übernachten, müssen Sie nach dem Abendessen nicht fahren.',
      es: 'Un restaurante y habitaciones en la misma casa, en Ruka. Si se aloja allí, no tendrá que conducir después de cenar.',
      fr: 'Un restaurant et des chambres d’hôtes dans la même maison à Ruka. Si vous y dormez, vous n’avez pas à conduire après le dîner.',
      it: 'Un ristorante e camere per gli ospiti nella stessa casa a Ruka. Se dorme lì, dopo cena non deve guidare.',
      nl: 'Een restaurant en gastenkamers in hetzelfde huis in Ruka. Als u er overnacht, hoeft u na het diner niet te rijden.',
      'pt-BR': 'Restaurante e quartos na mesma casa, em Ruka. Se você se hospedar lá, não vai precisar dirigir depois do jantar.',
      ja: 'ルカにあるレストランで、同じ建物に客室もあります。ここに泊まれば、夕食の後に運転する必要がありません。',
      ko: '루카의 한 건물에 식당과 객실이 함께 있습니다. 이곳에 묵으면 저녁 식사 후 운전할 필요가 없습니다.',
      'zh-CN': '在鲁卡，餐厅和客房在同一座房子里。如果您住在这里，晚餐后就不用开车。',
    },
  },

  // Bistro Vanha Pappila — Pyhätunturi (top pick 3.8.2026 alkaen).
  // Kuvaus pohjaa aitoon arvioon (reviewQuote) käännettynä, kuten muutkin.
  'ChIJwRKrKrPpLEQR_BDo-K25Y30': {
    topPick: true,
    curatedDescription: {
      en: 'A bistro in an old parsonage in Pelkosenniemi, near Pyhä.',
      fi: 'Bistro vanhassa pappilassa Pelkosenniemellä, Pyhän lähellä.',
      sv: 'En bistro i en gammal prästgård i Pelkosenniemi, nära Pyhä.',
      de: 'Ein Bistro in einem alten Pfarrhaus in Pelkosenniemi, in der Nähe von Pyhä.',
      es: 'Un bistró en una antigua casa parroquial de Pelkosenniemi, cerca de Pyhä.',
      fr: 'Un bistrot dans un ancien presbytère à Pelkosenniemi, près de Pyhä.',
      it: 'Un bistrot in una vecchia canonica a Pelkosenniemi, vicino a Pyhä.',
      nl: 'Een bistro in een oude pastorie in Pelkosenniemi, vlak bij Pyhä.',
      'pt-BR': 'Um bistrô em uma antiga casa paroquial em Pelkosenniemi, perto de Pyhä.',
      ja: 'ピュハに近いペルコセンニエミの、古い牧師館にあるビストロです。',
      ko: '퓌해 근처 펠코센니에미(Pelkosenniemi)의 옛 목사관에 있는 비스트로입니다.',
      'zh-CN': '开在旧牧师宅邸里的小餐馆，位于Pelkosenniemi，靠近皮哈。',
    },
  },

  // Mustaparran Päämaja — Tornio (top pick 3.8.2026 alkaen).
  // Kuvaus pohjaa aitoon arvioon (lista + oluet), ei keksittyjä väitteitä.
  'ChIJaxo1dZ5H1UUR3eIxu_vnRbY': {
    topPick: true,
    curatedDescription: {
      en: 'A restaurant with a good choice of beer on Hallituskatu in Tornio.',
      fi: 'Ravintola ja olutpaikka Tornion Hallituskadulla.',
      sv: 'En restaurang och ölservering på Hallituskatu i Torneå.',
      de: 'Restaurant und Bierlokal in der Hallituskatu in Tornio.',
      es: 'Restaurante y cervecería en Hallituskatu, en Tornio.',
      fr: 'Un restaurant et bar à bières sur Hallituskatu, à Tornio.',
      it: 'Un ristorante e birreria su Hallituskatu, a Tornio.',
      nl: 'Een restaurant en bierlokaal aan de Hallituskatu in Tornio.',
      'pt-BR': 'Restaurante e cervejaria na Hallituskatu, em Tornio.',
      ja: 'トルニオのHallituskatu沿いにある、レストラン兼ビアバーです。',
      ko: '토르니오 Hallituskatu 거리에 있는 식당 겸 맥줏집입니다.',
      'zh-CN': '托尔尼奥Hallituskatu街上的餐厅兼啤酒馆。',
    },
  },
  // ── Kaupunkikorjaukset, mitattu koordinaateista 2026-09-07 ─────────────
  // Maps-datan `city` oli kuudella ravintolalla eri kuin niiden todellinen
  // sijainti. Kahdella tapauksista syy on ymmärrettävä (Maps merkitsee KUNNAN:
  // Saariselkä kuuluu Inariin, Luosto Sodankylään), neljässä arvo on suoraan
  // väärin — Kotahovi ja Sky Kitchen ovat Rovaniemellä, 114 km Posiolta.
  //
  // Tämä ei ollut kosmeettinen vika: kaupunkisivu väittää otsikossaan
  // "ravintolat kaupungissa X" 12 kielellä, joten väärä rivi olisi julkaissut
  // katteettoman väitteen. Etäisyys on mitattu rivin omasta `location`-kentästä
  // kunkin taajaman keskipisteeseen; portti `scripts/check-city-tags.mjs` vahtii
  // ettei uusi sync tuo virhettä takaisin.

  // Gastropub Giitu — Revontulentie 1, Saariselkä. Inariin 56 km, Saariselkään 0 km.
  'ChIJ28sX2mBDzUUR-RdjF-N22Do': { city: 'Saariselkä' },

  // Restaurant Punakettu — Luostontie 4, Luosto. Sodankylään 32 km, Luostolle 2 km.
  // Luoston toimituksen valinta 2026-10-20 alkaen (oli Keloravintola, joka on
  // tilausravintola). Kuvaus ravintolan omalta sivulta punakettu.fi 20.10.2026:
  // à la carte ympäri vuoden, lähialueen poroa, Kemijärven vesien villikalaa,
  // pizzapohjat Kemijärven leipomosta, briossisämpylät rovaniemeläiseltä
  // Choco Deliltä.
  'ChIJma4ZRPLFLEQRydyDo4y0Rm8': {
    city: 'Luosto',
    topPick: true,
    curatedDescription: {
      en: 'A restaurant in Luosto, open all year. The menu has reindeer, fish, pizza and burgers.',
      fi: 'Ravintola Luostolla, auki ympäri vuoden. Listalla on poroa, kalaa, pizzaa ja hampurilaisia.',
      sv: 'En restaurang i Luosto, öppen året runt. På menyn finns ren, fisk, pizza och hamburgare.',
      de: 'Ein Restaurant in Luosto, das ganze Jahr geöffnet. Auf der Karte stehen Rentier, Fisch, Pizza und Hamburger.',
      es: 'Un restaurante en Luosto, abierto todo el año. En la carta hay reno, pescado, pizza y hamburguesas.',
      fr: 'Un restaurant à Luosto, ouvert toute l’année. À la carte, du renne, du poisson, des pizzas et des hamburgers.',
      it: 'Un ristorante a Luosto, aperto tutto l’anno. Nel menù ci sono renna, pesce, pizza e hamburger.',
      nl: 'Een restaurant in Luosto, het hele jaar open. Op de kaart staan rendier, vis, pizza en hamburgers.',
      'pt-BR': 'Um restaurante em Luosto, aberto o ano todo. No cardápio há rena, peixe, pizza e hambúrgueres.',
      ja: 'ルオストのレストランです。一年中営業しています。メニューにはトナカイ、魚、ピザ、ハンバーガーがあります。',
      ko: '루오스토에 있는 식당으로, 일 년 내내 문을 엽니다. 메뉴에는 순록, 생선, 피자, 햄버거가 있습니다.',
      'zh-CN': '卢奥斯托的餐厅，全年营业。菜单上有驯鹿肉、鱼、披萨和汉堡。',
    },
  },

  // Los Lompolo's — Sivulantie 5 E, Äkäslompolo. Muonioon 44 km, Ylläkselle 1 km.
  // Äkäslompolo = Ylläs koko verkostossa (CLAUDE.md).
  'ChIJpandWPy500URV2CX__a5qLk': { city: 'Ylläs' },

  // Ravintola Tunturikettu on merkitty yllä `permanentlyClosed`, joten se ei
  // renderoidy eikä tarvitse kaupunkikorjausta — vaikka Maps-data väittää sen
  // olevan Muoniossa ja koordinaatti sanoo Ylläs.

  // Restaurant Sky Kitchen & View — Juhannuskalliontie, Rovaniemi. Posiolle 115 km,
  // Rovaniemelle 3 km.
  // Sky Kitchen & View. Lähde kitchensky.fi, luettu 25.12.2026: Lapland Hotels Sky Ounasvaara -hotellin yhteydessä, maisemaikkunat Ounasvaaran luontoon, Sallan tunturien poro ja kuha.
  'ChIJ1dMGxKlOK0QRxJemz9QdbA0': {
    city: 'Rovaniemi',
    curatedDescription: {
      en: 'The restaurant of Lapland Hotels Sky Ounasvaara. Large windows look out over Ounasvaara. The menu has reindeer and pike-perch.',
      fi: 'Lapland Hotels Sky Ounasvaaran ravintola. Isoista ikkunoista näkee Ounasvaaran luontoa. Listalla on poroa ja kuhaa.',
      sv: 'Restaurangen på Lapland Hotels Sky Ounasvaara. Från de stora fönstren ser du ut över Ounasvaara. På menyn finns ren och gös.',
      de: 'Das Restaurant des Lapland Hotels Sky Ounasvaara. Durch die großen Fenster blickt man auf den Ounasvaara. Auf der Karte stehen Rentier und Zander.',
      es: 'El restaurante del Lapland Hotels Sky Ounasvaara. Los ventanales dan al monte Ounasvaara. En la carta hay reno y lucioperca.',
      fr: 'Le restaurant du Lapland Hotels Sky Ounasvaara. Ses grandes fenêtres donnent sur Ounasvaara. La carte propose du renne et du sandre.',
      it: 'Il ristorante del Lapland Hotels Sky Ounasvaara. Dalle grandi finestre si vede il monte Ounasvaara. Sul menu ci sono renna e lucioperca.',
      nl: 'Het restaurant van Lapland Hotels Sky Ounasvaara. Door de grote ramen kijkt u uit over Ounasvaara. Op de kaart staan rendier en snoekbaars.',
      'pt-BR': 'O restaurante do Lapland Hotels Sky Ounasvaara. As janelas grandes dão para o monte Ounasvaara. No cardápio há rena e lúcio-perca.',
      ja: 'Lapland Hotels Sky Ounasvaaraのレストランです。大きな窓からオウナスヴァーラの自然が見えます。メニューにはトナカイと川魚があります。',
      ko: 'Lapland Hotels Sky Ounasvaara의 레스토랑입니다. 큰 창으로 오우나스바라의 자연이 보입니다. 메뉴에는 순록과 민물고기가 있습니다.',
      'zh-CN': 'Lapland Hotels Sky Ounasvaara的餐厅。从大窗户可以看到Ounasvaara的自然风光。菜单上有驯鹿肉和梭鲈。',
    },
  },

  // ── Kittilä → Levi, mitattu 7.9.2026 ─────────────────────────────
  // Kaikki neljä "Kittilään" merkittyä ravintolaa ovat Levillä: 0,0–1,7 km
  // Levin keskustasta ja 16–17 km Kittilän kirkonkylästä. Levi ON Kittilän
  // kunnassa, joten Maps ei ole väärässä — mutta kaupunkisivu ei ole kunta.
  // "Ravintolat Kittilässä" olisi ollut neljän Levin ravintolan lista väärän
  // otsikon alla, ja se olisi kilpaillut Levin oman sivun kanssa samoista
  // kohteista. Kittilällä ei ole omaa kaupunkisivua; nämä kuuluvat Leville.

  // Riihi Restaurant — Tuomikuruntie 136. Leville 1,7 km, Kittilään 16,0 km.
  // Lopettanut. Immelkartanon oma sivu (immelkartano.fi, tarkistettu 2026-10-20):
  // "Saunojen, Ravintola Riihen, Riihen kokoustilojen ja Kartanon majoituksen
  // toiminnot ovat siirtyneet uudelle omistajalle. Ymmärtääksemme uudet omistajat
  // eivät jatka nykyisen kaltaista matkailutoimintaa." Ravintolasivu on 404.
  // Jos uusi omistaja avaa ravintolan, poista permanentlyClosed.
  'ChIJqRNr4LGy00URZOb6pM88YDo': { permanentlyClosed: true, city: 'Levi' },

  // Restaurant Burger Cafe & Bar Ruka — Rukatunturintie 1. Rukan kylään 0,7 km, Kuusamon
  // keskustaan 22 km. Toiminnassa 20.10.2026 (rukaburger.fi, ma–su 11–21); eri paikka kuin RUOK Burger.
  'ChIJ-XlpPqhVKUQR4sL2P0mP3W0': { city: 'Ruka' },

  // Boneless Levi Center — Hissitie 3. Leville 0,1 km, Kittilään 17,2 km.
  'ChIJI6moDwBN0kURREHahNWYqmg': { city: 'Levi' },

  // Kekäle — Levin keskusta. Leville 0,0 km, Kittilään 17,2 km.
  'ChIJ15wJlt1N0kUR0NXQXtWz7qE': {
    // Mapsissa vain "99130 Kittilä". Katuosoite ravintolan omalta sivulta kekale.levihotelspa.fi, luettu 25.12.2026.
    shortAddress: 'Levintie 1590, Levi',
    curatedDescription: {
      en: 'A small kitchen in the centre of Levi that keeps the menu short.',
      fi: 'Pieni keittiö Levin keskustassa. Ruokalista on pidetty lyhyenä.',
      de: 'Eine kleine Küche im Zentrum von Levi, die die Karte kurz hält.',
      ja: 'レヴィ中心部にある、メニューを絞った小さな厨房。',
      es: 'Una cocina pequeña en el centro de Levi que mantiene la carta corta.',
      'pt-BR': 'Uma cozinha pequena no centro de Levi que mantém o cardápio curto.',
      'zh-CN': '莱维中心区的一家小厨房，菜单刻意做得简短。',
      ko: '메뉴를 짧게 유지하는 레비 중심가의 작은 주방.',
      fr: 'Une petite cuisine au centre de Levi qui garde une carte courte.',
      it: 'Una piccola cucina nel centro di Levi che tiene il menù corto.',
      nl: 'Een kleine keuken in het centrum van Levi die de kaart kort houdt.',
      sv: 'Ett litet kök i Levis centrum som håller menyn kort.',
    }, city: 'Levi' },

  // Ravintola RuusuSuola — Jäämerentie 28, Sodankylä. Luostolle 35 km,
  // Sodankylään 0 km. Tämä jäi osoitevertailulta huomaamatta (Luoston rivien
  // postiosoite ON Sodankylä), ja vain koordinaatti paljasti sen.
  'ChIJyXxrB9wr00URG1jR2vpkkl0': { city: 'Sodankylä' },

  // Ristorante Renna — Levi
  // Korvaa Google-sitaatin, joka oli kielteinen: sitaatti: 'We ordered spaghetti carbonara (our mistake, perhaps)'
  'ChIJ26X0QFBN0kURov4U2qLMjbo': {
    curatedDescription: {
      en: 'An Italian restaurant in Levi. You can have pasta with reindeer too.',
      fi: 'Italialainen ravintola Levillä. Pastaa saa myös poron kanssa.',
      sv: 'En italiensk restaurang i Levi. Pasta finns även med ren.',
      de: 'Ein italienisches Restaurant in Levi. Pasta gibt es auch mit Rentier.',
      es: 'Un restaurante italiano en Levi. También hay pasta con reno.',
      fr: 'Un restaurant italien à Levi. Vous pouvez aussi prendre des pâtes au renne.',
      it: 'Un ristorante italiano a Levi. C’è anche la pasta con la renna.',
      nl: 'Een Italiaans restaurant in Levi. Er is ook pasta met rendier.',
      'pt-BR': 'Um restaurante italiano em Levi. Também há massa com rena.',
      ja: 'レヴィのイタリア料理店です。トナカイのパスタもあります。',
      ko: '레비에 있는 이탈리아 식당입니다. 순록을 곁들인 파스타도 있습니다.',
      'zh-CN': '莱维的意大利餐厅。也有配驯鹿肉的意面。',
    },
  },

  // Bistro & Cafe Kuukkeli — Saariselkä
  // Korvaa Google-sitaatin, joka oli kielteinen: sitaatti: 'very cozy with a fake fireplace'
  'ChIJvziMW5JDzUURl3j85YeWwDU': {
    curatedDescription: {
      en: 'A bistro and café in Saariselkä. Stop for coffee, soup or a meal.',
      fi: 'Bistro ja kahvila Saariselällä. Käy kahvilla, keitolla tai aterialla.',
      sv: 'Bistro och kafé i Saariselkä. Kom förbi för kaffe, soppa eller en måltid.',
      de: 'Bistro und Café in Saariselkä. Kommen Sie auf einen Kaffee, eine Suppe oder eine Mahlzeit vorbei.',
      es: 'Un bistró y café en Saariselkä. Pase a tomar un café, una sopa o una comida.',
      fr: 'Un bistrot et café à Saariselkä. Passez pour un café, une soupe ou un repas.',
      it: 'Un bistrot e caffè a Saariselkä. Si fermi per un caffè, una zuppa o un pasto.',
      nl: 'Een bistro en café in Saariselkä. Kom langs voor koffie, soep of een maaltijd.',
      'pt-BR': 'Um bistrô e café em Saariselkä. Passe para um café, uma sopa ou uma refeição.',
      ja: 'サーリセルカのビストロ兼カフェです。コーヒー、スープ、食事にお立ち寄りください。',
      ko: '사리셀카에 있는 비스트로 겸 카페입니다. 커피나 수프, 식사를 하러 들르세요.',
      'zh-CN': '萨利色尔卡的小餐馆兼咖啡馆。可以来喝咖啡、喝汤或吃顿饭。',
    },
  },

  // Ravintola Popolo — Pyhätunturi
  // Korvaa Google-sitaatin, joka oli kielteinen: sitaatti: 'the quality of pizza does not equal the price' (Vesan huomaama)
  'ChIJCYByGKbrLEQRkdgTIiYbECI': {
    curatedDescription: {
      en: 'Pizza and pasta in the hotel at Pyhä, a walk from the national park.',
      fi: 'Pizzaa ja pastaa Pyhän hotellissa, kävelymatkan päässä kansallispuistosta.',
      sv: 'Pizza och pasta på hotellet i Pyhä, på gångavstånd från nationalparken.',
      de: 'Pizza und Pasta im Hotel in Pyhä, zu Fuß vom Nationalpark erreichbar.',
      es: 'Pizza y pasta en el hotel de Pyhä, a un paseo del parque nacional.',
      fr: 'Des pizzas et des pâtes dans l’hôtel de Pyhä, d’où l’on rejoint le parc national à pied.',
      it: 'Pizza e pasta nell’hotel di Pyhä, da cui si raggiunge a piedi il parco nazionale.',
      nl: 'Pizza en pasta in het hotel van Pyhä, op loopafstand van het nationale park.',
      'pt-BR': 'Pizza e massa no hotel de Pyhä, a uma caminhada do parque nacional.',
      ja: 'ピュハのホテルにあるピザとパスタの店です。国立公園まで歩いて行けます。',
      ko: '퓌해의 호텔에서 피자와 파스타를 냅니다. 국립공원까지 걸어갈 수 있습니다.',
      'zh-CN': '在皮哈的酒店里吃披萨和意面，步行可到国家公园。',
    },
  },

  // Keloravintola Lapland Hotels Luostotunturi — Luosto
  // Korvaa Google-sitaatin, joka oli kielteinen: sitaatti: 'The dissatisfaction comes from the staff, they were super slow... didn't care'
  // Tilausravintola. Hotellin oma ravintolasivu (tarkistettu 2026-10-20) listaa
  // "Keloravintola (tilauksesta)" ja kertoo että siellä "järjestetään teemailtoja
  // ja tansseja"; hotellin à la carte on Bistro vastaanoton vieressä. Aiempi
  // kuvaus lupasi lappilaisia annoksia kuin à la carte -ravintolassa. Korttia ei
  // piiloteta: Luostolla on neljä paikkaa, ja kolmen paikan kaupunki putoaa
  // kaupunkisivun alarajan alle (diningCities.ts). Vanha laplandhotels.com/FI/
  // -osoite ohjautuu uuteen, joten linkki osoittaa suoraan uuteen.
  // Ei Luoston toimituksen valinta: tilausravintola ei ole paikka, jonne
  // lukija voi mennä syömään. Valinta on Restaurant Punakettulla.
  'ChIJPx28EWHPLEQRiwFudZhTkdw': {
    topPick: false,
    website: 'https://www.laplandhotels.com/fi/hotellit-ja-kohteet/luosto/lapland-hotels-luostotunturi/ravintolat',
    curatedDescription: {
      en: 'A kelo-log restaurant about 300 metres from the hotel. It opens by booking. At other times you can eat in the hotel\'s Bistro.',
      fi: 'Keloravintola noin 300 metrin päässä hotellista. Se avataan tilauksesta. Muulloin voit syödä hotellin Bistrossa.',
      sv: 'En restaurang i torrfura cirka 300 meter från hotellet. Den öppnar på beställning. Annars kan du äta i hotellets Bistro.',
      de: 'Ein Restaurant aus Kelo-Holz, etwa 300 Meter vom Hotel entfernt. Es öffnet auf Bestellung. Sonst können Sie im Bistro des Hotels essen.',
      es: 'Un restaurante de troncos de pino seco, a unos 300 metros del hotel. Abre con reserva previa. En otros momentos puede comer en el Bistro del hotel.',
      fr: 'Un restaurant en rondins de vieux pin sec (kelo), à environ 300 mètres de l’hôtel. Il ouvre sur réservation. Le reste du temps, vous pouvez manger au Bistro de l’hôtel.',
      it: 'Un ristorante di tronchi di vecchio pino secco (kelo), a circa 300 metri dall’hotel. Apre su prenotazione. Negli altri momenti può mangiare al Bistro dell’hotel.',
      nl: 'Een restaurant van oud dennenhout (kelo), ongeveer 300 meter van het hotel. Het gaat open op reservering. Op andere momenten kunt u in de Bistro van het hotel eten.',
      'pt-BR': 'Um restaurante de toras de pinheiro seco, a cerca de 300 metros do hotel. Abre sob reserva. Nos outros horários, você pode comer no Bistro do hotel.',
      ja: 'ホテルから約300メートルのところにある、ケロ材（立ち枯れの松）で建てたレストランです。予約があるときに開きます。それ以外のときは、ホテルのBistroで食事ができます。',
      ko: '마른 소나무 통나무(kelo)로 지은 식당으로, 호텔에서 약 300미터 떨어져 있습니다. 예약이 있을 때만 엽니다. 다른 때에는 호텔의 Bistro에서 식사할 수 있습니다.',
      'zh-CN': '用枯立松木（kelo）建成的餐厅，距酒店约300米。需要预订才开放。其他时间可以在酒店的Bistro用餐。',
    },
  },

  // Mirvan lounas ja kahvila — Muonio
  // Korvaa Google-sitaatin, joka oli kielteinen: sitaatti: 'the ambiente looks like from the 80s but it's cozy'
  'ChIJk3HLJwDV00URhnCeC0qKpDk': {
    curatedDescription: {
      en: 'A lunch café on the main road in Muonio. A good stop on the way north.',
      fi: 'Lounaskahvila Muonion tien varrella. Hyvä pysähdys matkalla pohjoiseen.',
      sv: 'Ett lunchkafé vid vägen i Muonio. Ett bra stopp på vägen norrut.',
      de: 'Ein Mittagscafé an der Straße in Muonio. Ein guter Halt auf dem Weg nach Norden.',
      es: 'Un café con almuerzos junto a la carretera, en Muonio. Una buena parada de camino al norte.',
      fr: 'Un café qui sert le déjeuner, au bord de la route à Muonio. Une bonne étape sur la route du nord.',
      it: 'Un caffè che serve il pranzo, lungo la strada a Muonio. Una buona sosta andando verso nord.',
      nl: 'Een lunchcafé langs de weg in Muonio. Een goede stop op weg naar het noorden.',
      'pt-BR': 'Um café que serve almoço à beira da estrada, em Muonio. Uma boa parada a caminho do norte.',
      ja: 'ムオニオの街道沿いにあるランチカフェです。北へ向かう途中の休憩にちょうどよい場所です。',
      ko: '무오니오 도로변에 있는 점심 카페입니다. 북쪽으로 가는 길에 쉬어 가기 좋습니다.',
      'zh-CN': '穆奥尼奥公路旁的午餐咖啡馆。北上途中的好歇脚点。',
    },
  },

  // Ravintola Talonpöytä Kuusamo
  // Korvaa Google-sitaatin, joka oli kielteinen: sitaatti: 'the fish... wasn't quite what I had expected'
  'ChIJqRi5sfpPKUQRrStja_VqJPE': {
    curatedDescription: {
      en: 'A restaurant in Kuusamo town, about 22 km from Ruka. It serves reindeer and fish.',
      fi: 'Ravintola Kuusamon keskustassa, noin 22 km Rukalta. Tarjolla on poroa ja kalaa.',
      sv: 'En restaurang i centrala Kuusamo, cirka 22 km från Ruka. Här serveras ren och fisk.',
      de: 'Ein Restaurant im Zentrum von Kuusamo, rund 22 km von Ruka. Es gibt Rentier und Fisch.',
      es: 'Un restaurante en el centro de Kuusamo, a unos 22 km de Ruka. Sirve reno y pescado.',
      fr: 'Un restaurant dans le centre de Kuusamo, à environ 22 km de Ruka. On y sert du renne et du poisson.',
      it: 'Un ristorante nel centro di Kuusamo, a circa 22 km da Ruka. Si servono renna e pesce.',
      nl: 'Een restaurant in het centrum van Kuusamo, ongeveer 22 km van Ruka. Er worden rendier en vis geserveerd.',
      'pt-BR': 'Um restaurante no centro de Kuusamo, a cerca de 22 km de Ruka. Serve rena e peixe.',
      ja: 'クーサモ中心部のレストランで、ルカから約22kmです。トナカイと魚の料理があります。',
      ko: '쿠사모 중심가에 있는 식당으로, 루카에서 약 22km 떨어져 있습니다. 순록과 생선 요리를 냅니다.',
      'zh-CN': '库萨莫市中心的餐厅，距鲁卡约22公里。供应驯鹿肉和鱼。',
    },
  },

  // Rosa Pizza Kebab — Kemijärvi
  // Korvaa Google-sitaatin, joka oli kielteinen: sitaatti: 'they didn't really put that much reindeer meat on my pizza'
  'ChIJpxh72T6FLEQRLYeMHroKQAs': {
    curatedDescription: {
      en: 'Pizza and kebab in the centre of Kemijärvi.',
      fi: 'Pizzaa ja kebabia Kemijärven keskustassa.',
      sv: 'Pizza och kebab i centrala Kemijärvi.',
      de: 'Pizza und Kebab im Zentrum von Kemijärvi.',
      es: 'Pizza y kebab en el centro de Kemijärvi.',
      fr: 'Des pizzas et des kebabs dans le centre de Kemijärvi.',
      it: 'Pizza e kebab nel centro di Kemijärvi.',
      nl: 'Pizza en kebab in het centrum van Kemijärvi.',
      'pt-BR': 'Pizza e kebab no centro de Kemijärvi.',
      ja: 'ケミヤルヴィ中心部のピザとケバブの店です。',
      ko: '케미야르비 중심가에서 피자와 케밥을 냅니다.',
      'zh-CN': '凯米耶尔维市中心的披萨和土耳其烤肉。',
    },
  },

  // Leilani Restaurant — Haparanda
  // Korvaa Google-sitaatin, joka oli kielteinen: sitaatti oli rikkinäinen katkelma: 'The review had talked about their pizza.'
  'ChIJ-x6DqKBH1UURUnpP9mAQEhs': {
    curatedDescription: {
      en: 'A restaurant in Haparanda, a few streets from the square.',
      fi: 'Ravintola Haaparannalla, muutaman kadun päässä torilta.',
      sv: 'En restaurang i Haparanda, några gator från torget.',
      de: 'Ein Restaurant in Haparanda, ein paar Straßen vom Marktplatz.',
      es: 'Un restaurante en Haparanda, a pocas calles de la plaza.',
      fr: 'Un restaurant à Haparanda, à quelques rues de la place du marché.',
      it: 'Un ristorante a Haparanda, a poche strade dalla piazza del mercato.',
      nl: 'Een restaurant in Haparanda, een paar straten van het plein.',
      'pt-BR': 'Um restaurante em Haparanda, a poucas ruas da praça.',
      ja: 'ハパランダのレストランです。広場から通りを数本進んだところにあります。',
      ko: '하파란다에 있는 식당으로, 광장에서 몇 블록 떨어져 있습니다.',
      'zh-CN': '哈帕兰达的餐厅，离广场几条街。',
    },
  },

  // Restaurant Aanaar. Lähde restaurantaanaar.fi, luettu 25.12.2026: Wilderness Hotel Juutua, Juutuanjoki, viiden ruokalajin maistelumenu, poro ja Inarijärven kala, villiyrtit.
  'ChIJIVtH72oHzUURUXGuH32HCUc': {
    curatedDescription: {
      en: 'The restaurant of Wilderness Hotel Juutua, by the Juutua river in Inari. There is a five-course tasting menu. The food uses reindeer, fish from Lake Inari and wild herbs.',
      fi: 'Wilderness Hotel Juutuan ravintola Juutuanjoen rannalla Inarissa. Tarjolla on viiden ruokalajin maistelumenu. Ruoassa on poroa, Inarijärven kalaa ja villiyrttejä.',
      sv: 'Restaurangen på Wilderness Hotel Juutua vid älven Juutuanjoki i Enare. Här finns en avsmakningsmeny med fem rätter. Maten lagas av ren, fisk från Enare träsk och vilda örter.',
      de: 'Das Restaurant des Wilderness Hotel Juutua am Fluss Juutuanjoki in Inari. Es gibt ein Degustationsmenü mit fünf Gängen. Auf den Teller kommen Rentier, Fisch aus dem Inarisee und Wildkräuter.',
      es: 'El restaurante del Wilderness Hotel Juutua, a orillas del río Juutuanjoki, en Inari. Hay un menú degustación de cinco platos. Se cocina con reno, pescado del lago Inari y hierbas silvestres.',
      fr: 'Le restaurant du Wilderness Hotel Juutua, au bord de la rivière Juutuanjoki, à Inari. Il propose un menu dégustation en cinq plats. La cuisine utilise du renne, du poisson du lac Inari et des herbes sauvages.',
      it: 'Il ristorante del Wilderness Hotel Juutua, sulla riva del fiume Juutuanjoki, a Inari. C’è un menu degustazione di cinque portate. In cucina si usano renna, pesce del lago Inari ed erbe selvatiche.',
      nl: 'Het restaurant van Wilderness Hotel Juutua, aan de rivier Juutuanjoki in Inari. Er is een proefmenu van vijf gangen. Op het bord komen rendier, vis uit het Inarimeer en wilde kruiden.',
      'pt-BR': 'O restaurante do Wilderness Hotel Juutua, às margens do rio Juutuanjoki, em Inari. Há um menu degustação de cinco pratos. A cozinha usa rena, peixe do lago Inari e ervas silvestres.',
      ja: 'イナリのユートゥア川沿いにある、Wilderness Hotel Juutuaのレストランです。5品のテイスティングメニューがあります。トナカイ、イナリ湖の魚、野草を使います。',
      ko: '이나리의 유투아강 가에 있는 Wilderness Hotel Juutua의 레스토랑입니다. 다섯 코스의 테이스팅 메뉴가 있습니다. 순록, 이나리 호수의 생선, 야생 허브를 씁니다.',
      'zh-CN': '位于伊纳里的尤图阿河畔，是Wilderness Hotel Juutua的餐厅。提供五道菜的品鉴菜单。菜品用到驯鹿肉、伊纳里湖的鱼和野生香草。',
    },
  },

  // Grill it! Levi. Lähde raflaamo.fi, luettu 25.12.2026: Break Sokos Hotel Levi, "Avotulella syntyvät herkulliset annokset lihasta, kalasta ja kasviksista".
  'ChIJgUFPYgJN0kUR0mTNCZ6CYSE': {
    curatedDescription: {
      en: 'The restaurant of Break Sokos Hotel Levi. Meat, fish and vegetables are cooked over an open fire.',
      fi: 'Break Sokos Hotel Levin ravintola. Liha, kala ja kasvikset kypsyvät avotulella.',
      sv: 'Restaurangen på Break Sokos Hotel Levi. Kött, fisk och grönsaker lagas över öppen eld.',
      de: 'Das Restaurant des Break Sokos Hotel Levi. Fleisch, Fisch und Gemüse werden über offenem Feuer gegart.',
      es: 'El restaurante del Break Sokos Hotel Levi. La carne, el pescado y las verduras se cocinan a fuego abierto.',
      fr: 'Le restaurant du Break Sokos Hotel Levi. Les viandes, les poissons et les légumes sont cuits sur un feu ouvert.',
      it: 'Il ristorante del Break Sokos Hotel Levi. Carne, pesce e verdure si cuociono sul fuoco vivo.',
      nl: 'Het restaurant van Break Sokos Hotel Levi. Vlees, vis en groenten worden boven open vuur bereid.',
      'pt-BR': 'O restaurante do Break Sokos Hotel Levi. Carnes, peixes e legumes são preparados em fogo aberto.',
      ja: 'Break Sokos Hotel Leviのレストランです。肉、魚、野菜を直火で焼きます。',
      ko: 'Break Sokos Hotel Levi의 레스토랑입니다. 고기, 생선, 채소를 직화로 굽습니다.',
      'zh-CN': 'Break Sokos Hotel Levi的餐厅。肉、鱼和蔬菜都用明火烤制。',
    },
  },

  // Arctic Restaurant. Lähde arcticrestaurant.fi, luettu 25.12.2026: "in the heart of Rovaniemi", listalla nieriää, poroa ja lappilaista nautaa.
  'ChIJGSeUpvNLK0QRIaqm3eEgIkI': {
    curatedDescription: {
      en: 'A restaurant in the centre of Rovaniemi. The menu has Arctic char, reindeer and beef from Lapland.',
      fi: 'Ravintola Rovaniemen keskustassa. Listalla on nieriää, poroa ja lappilaista nautaa.',
      sv: 'En restaurang i centrala Rovaniemi. På menyn finns röding, ren och nötkött från Lappland.',
      de: 'Ein Restaurant im Zentrum von Rovaniemi. Auf der Karte stehen Saibling, Rentier und Rindfleisch aus Lappland.',
      es: 'Un restaurante en el centro de Rovaniemi. En la carta hay salvelino ártico, reno y carne de vacuno de Laponia.',
      fr: 'Un restaurant au centre de Rovaniemi. La carte propose de l’omble, du renne et du bœuf de Laponie.',
      it: 'Un ristorante nel centro di Rovaniemi. Sul menu ci sono salmerino artico, renna e manzo della Lapponia.',
      nl: 'Een restaurant in het centrum van Rovaniemi. Op de kaart staan beekridder, rendier en rundvlees uit Lapland.',
      'pt-BR': 'Um restaurante no centro de Rovaniemi. No cardápio há salvelino-ártico, rena e carne bovina da Lapônia.',
      ja: 'ロヴァニエミの中心部にあるレストランです。メニューには北極イワナ、トナカイ、ラップランド産の牛肉があります。',
      ko: '로바니에미 중심가에 있는 레스토랑입니다. 메뉴에는 북극 곤들매기, 순록, 라플란드산 소고기가 있습니다.',
      'zh-CN': '位于罗瓦涅米市中心的餐厅。菜单上有北极红点鲑、驯鹿肉和拉普兰牛肉。',
    },
  },

  // Pieni Lohikäärme, Kemi. Googlen linkki vei yksityishenkilön Facebook-profiiliin, joten kortissa on karttalinkki (25.12.2026).
  'ChIJDSPgailL1UURde3duiZnew4': { website: '' },
};
