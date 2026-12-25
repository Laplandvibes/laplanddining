/**
 * Osion tasaus (sääntö 94, Vesa 20.12.2026): otsikko ja sen alla oleva johdanto ovat samassa tasauksessa.
 * Puhelimella keskitetyn otsikon alla johdanto on keskellä ja enintään kolme riviä. Pidempi johdanto ja sen otsikko menevät vasemmalle.
 *
 * Päätös tehdään tekstin pituudesta, joten se on sama palvelimen esirenderöinnissä ja selaimessa (ei hyppyä latauksen jälkeen).
 * Raja on mitattu: 360 px:n puhelimella 16,5 px:n teksti mahtuu kolmelle riville noin 100 merkkiä (kiinalainen, japanilainen
 * ja korealainen merkki vie noin puolitoista kertaa latinalaisen). Tarkistus mittarilla `TASAUS-MITTAUS-20261220.md`, fi ja de ensin.
 */
const RAJA = 96;
const KIINA_JAPANI_KOREA = /[\u3000-\u9fff\uac00-\ud7af\uff00-\uffef]/;

/** Tosi, kun johdanto on liian pitkä keskitettäväksi: otsikko ja teksti tasataan vasemmalle. */
export function johdantoPitka(teksti: string | undefined | null): boolean {
  if (!teksti) return false;
  let leveys = 0;
  for (const merkki of teksti.trim()) leveys += KIINA_JAPANI_KOREA.test(merkki) ? 1.5 : 1;
  return leveys > RAJA;
}
