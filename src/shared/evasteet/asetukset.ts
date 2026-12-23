/**
 * Evästelippu, verkoston yhteinen osa (Vesa 23.12.2026: "tämä sama pitäisi olla siis jokaisella verkkosivulla identtisenä,
 * toki evästeasetukset tai tekstit muuttuu sivuston mukaan").
 *
 * Kansio src/shared/evasteet on sama joka sivustolla. Sivustokohtaista on vain src/evasteasetukset.ts, joka täyttää tämän muodon.
 *   asetukset.ts          muoto ja selaimen window.lvLupa
 *   lupa.ts               evästelupa ja mittausten lataajat, liitetään index.html:ään merkin <!-- LV-EVASTEET --> kohdalle
 *   evasteetPlugin.ts     tekee liitoksen rakennusvaiheessa (vite.config.ts)
 *   Evastelippu.tsx       kysyy luvan ja avaa asetukset (App.tsx)
 *   lippu.ts, kangas.ts   kyltti, salko ja lippu, haetaan vasta kun niitä tarvitaan
 *   tekstit.ts            tekstit 12 kielellä
 */
export type Kieli = 'en' | 'fi' | 'de' | 'ja' | 'es' | 'pt-BR' | 'zh-CN' | 'ko' | 'fr' | 'it' | 'nl' | 'sv';

/** Mihin ryhmiin kävijä on antanut luvan, esim. { analytics: true, marketing: false }. */
export type Valinta = Record<string, boolean>;

export interface Evasteryhma {
  /** 'analytics' = Kävijämittaus, 'marketing' = Markkinointi. Muu ryhmä tarvitsee oman nimen ja selityksen. */
  tunnus: string;
  /** Vain jos yhteinen teksti (tekstit.ts) ei sovi sivustolle. Kaikki 12 kieltä, selitys enintään noin 35 merkkiä. */
  nimi?: Record<Kieli, string>;
  selitys?: Record<Kieli, string>;
}

export interface Evasteasetukset {
  /** localStorage-avain. Älä vaihda: silloin jo vastanneilta kysyttäisiin uudelleen. */
  avain: string;
  /** Sivuston kytkimet järjestyksessä. Ryhmää, joka puuttuu tästä, ei näytetä eikä se voi saada lupaa. */
  ryhmat: Evasteryhma[];
  /** Evästekäytännön polku ilman kielietuliitettä. */
  kaytanto: string;
  /** Sivuston oma osoite ilman www:tä. Meta-pikseli latautuu vain siellä. */
  domain: string;
  /** Mittaukset, jotka ladataan vasta luvalla: googleAnalytics ja clarity = analytics, metaPikseli ja getYourGuide = marketing. */
  palvelut: { googleAnalytics?: string; clarity?: string; metaPikseli?: string; getYourGuide?: string };
  /** true = sivuston oma koodi lähettää jokaisen sivunäytön Google Analyticsiin, myös ensimmäisen (laplandchristmas.com). */
  omatSivunaytot?: boolean;
  /** Nosta yhdellä, kun sivustolle tulee uusi ryhmä. Aiemmin vastanneilta kysytään silloin kerran uudelleen. */
  kysymys?: number;
}

/** Selaimen puolen lupa. lupa.ts luo tämän sivun alussa ennen muita skriptejä. */
export interface Lupa {
  /** Kävijän valinta, tai null jos hän ei ole vastannut. */
  tila(): Valinta | null;
  salli(ryhma: string): boolean;
  /** Ajaa funktion kerran: heti, jos ryhmällä on lupa, muuten sitten kun lupa annetaan. */
  kun(ryhma: string, aja: () => void): void;
  /** Tallentaa valinnan. Palauttaa true, jos jokin ryhmä suljettiin: silloin sen evästeet poistetaan ja sivu ladataan uudelleen. */
  tallenna(valinta: Valinta): boolean;
}

declare global {
  interface Window {
    lvLupa?: Lupa;
  }
}
