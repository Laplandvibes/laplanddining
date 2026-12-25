// DiscoverCars car rental link (Vesa 29.11.2026: every car rental button on the
// sites goes to DiscoverCars; EconomyBookings /go/cars stays only on social posts).
//
// The redirect Worker sends the click through Travelpayouts' own DiscoverCars
// short link. It reads `pickup_location` (IATA, kept for the click log and as
// the fallback) and lets an explicit `dest` on discovercars.com win, so the
// airport page in the reader's language goes in `dest`. DiscoverCars takes no
// dates, return location or language parameter in the address: the reader
// picks the dates on its page, and no copy may promise pre-filled dates.
// Same table as laplandvibes-app-new/src/data/carRentalCompare.ts.

/** DiscoverCars city slug per pick-up airport the Worker serves. */
const DC_CITY: Record<string, string> = {
  RVN: 'rovaniemi', KTT: 'kittila', IVL: 'ivalo', KEM: 'kemi', KAO: 'kuusamo',
  HEL: 'helsinki', OUL: 'oulu', TMP: 'tampere', TKU: 'turku', KUO: 'kuopio',
  VAA: 'vaasa', KOK: 'kokkola', POR: 'pori',
}

/**
 * DiscoverCars' own language prefixes (measured 29.11.2026, HTTP 200 and the
 * right <html lang>): Swedish is /se/, Brazilian Portuguese /br/, Chinese /zh/.
 * English has no prefix, so an English reader gets no dest.
 */
const DC_LANG: Record<string, string> = {
  fi: 'fi', sv: 'se', de: 'de', fr: 'fr', es: 'es', it: 'it', nl: 'nl',
  ja: 'ja', ko: 'ko', kr: 'ko', zh: 'zh', cn: 'zh', pt: 'br', br: 'br',
}

export function discoverCarsUrl(iata: string, lang: string, sid: string): string {
  // Enontekiö has no DiscoverCars page; the Worker would send it to Kittilä.
  const code = iata.toUpperCase() === 'ENF' ? 'KTT' : iata.toUpperCase()
  const base = `https://go.laplandvibes.com/go/discovercars?sid=${encodeURIComponent(sid)}&pickup_location=${code}`
  const prefix = DC_LANG[(lang || 'en').toLowerCase().split(/[-_]/)[0]]
  const city = DC_CITY[code]
  if (!prefix || !city) return base
  const dest = `https://www.discovercars.com/${prefix}/finland/${city}/${code.toLowerCase()}`
  return `${base}&dest=${encodeURIComponent(dest)}`
}
