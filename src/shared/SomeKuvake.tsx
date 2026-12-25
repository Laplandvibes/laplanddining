import type { CSSProperties, ReactNode } from 'react';

/**
 * Somen kuvakkeet palvelujen omissa väreissä, yksi osa kaikkialle (sääntö 69, Vesa 19.12.2026: "aina heidän väreillään, niin ne on
 * tuttuja ja herättää mielenkiintoa klikata"). Pyöreä laatta, palvelun väri pohjana ja merkki siinä. Valkoinen reuna erottaa mustan
 * laatan tummasta taustasta ja häviää valkoiselle. Ei yksivärisiä versioita, ei omia kopioita muissa tiedostoissa.
 *
 * Tyylit ovat suorina arvoina, joten osa toimii samanlaisena jokaisella sivustolla ilman Tailwindia. Kuvake on koriste: nimi on aina
 * linkin tekstissä tai aria-labelissa.
 */
export type SomePalvelu = 'youtube' | 'facebook' | 'instagram' | 'tiktok' | 'pinterest' | 'x' | 'whatsapp' | 'linkedin';

export const SOME_VARIT: Record<SomePalvelu, string> = {
  youtube: '#FF0000',
  facebook: '#0866FF',
  instagram: 'radial-gradient(circle at 30% 107%, #FDF497 0%, #FDF497 5%, #FD5949 45%, #D6249F 60%, #285AEB 90%)',
  tiktok: '#000000',
  pinterest: '#BD081C',
  x: '#000000',
  whatsapp: '#25D366',
  linkedin: '#0A66C2',
};

const TIKTOK = 'M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.19 8.19 0 0 0 4.84 1.56V6.79a4.85 4.85 0 0 1-1.07-.1z';

const WHATSAPP = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z';

/** Merkki laatan sisällä. `osuus` = merkin leveys laatan leveydestä. */
const MERKKI: Record<SomePalvelu, { osuus: number; kuva: ReactNode }> = {
  youtube: {
    osuus: 0.62,
    kuva: (
      <>
        <path fill="#fff" d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" />
        <path fill="#FF0000" d="M9.75 15.02 15.5 12 9.75 8.98z" />
      </>
    ),
  },
  // Facebookin f ulottuu laatan alareunaan asti, kuten heidän omassa merkissään.
  facebook: { osuus: 1, kuva: <path fill="#fff" d="M16.67 15.47 17.2 12h-3.32V9.75c0-.95.46-1.87 1.95-1.87h1.51V4.93s-1.37-.24-2.68-.24c-2.74 0-4.53 1.66-4.53 4.67V12H7.08v3.47h3.05V24a12.1 12.1 0 0 0 3.75 0v-8.53z" /> },
  instagram: {
    osuus: 0.56,
    kuva: (
      <g fill="none" stroke="#fff" strokeWidth="2.1">
        <rect x="2" y="2" width="20" height="20" rx="5.6" />
        <circle cx="12" cy="12" r="4.4" />
        <circle cx="17.6" cy="6.4" r="1.35" fill="#fff" stroke="none" />
      </g>
    ),
  },
  tiktok: {
    osuus: 0.56,
    kuva: (
      <>
        <path fill="#25F4EE" d={TIKTOK} transform="translate(-1.1 -.9)" />
        <path fill="#FE2C55" d={TIKTOK} transform="translate(1.1 .9)" />
        <path fill="#fff" d={TIKTOK} />
      </>
    ),
  },
  pinterest: { osuus: 1, kuva: <path fill="#fff" d="M9.9 19.9c-.07-.66-.14-1.67.03-2.4l.98-4.15s-.25-.5-.25-1.24c0-1.16.67-2.03 1.51-2.03.71 0 1.06.54 1.06 1.18 0 .72-.46 1.79-.69 2.78-.2.83.41 1.51 1.23 1.51 1.48 0 2.62-1.56 2.62-3.82 0-2-1.43-3.39-3.48-3.39-2.37 0-3.77 1.78-3.77 3.62 0 .72.28 1.49.62 1.9.07.09.08.16.06.25l-.23.94c-.04.16-.12.19-.28.11-1.04-.49-1.69-2-1.69-3.23 0-2.63 1.91-5.04 5.51-5.04 2.89 0 5.14 2.06 5.14 4.81 0 2.87-1.81 5.19-4.32 5.19-.85 0-1.64-.44-1.91-.96l-.52 1.98c-.19.72-.7 1.63-1.04 2.18z" /> },
  x: { osuus: 0.52, kuva: <path fill="#fff" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.26 5.632zm-1.161 17.52h1.833L7.084 4.126H5.117z" /> },
  whatsapp: { osuus: 0.66, kuva: <path fill="#fff" d={WHATSAPP} /> },
  linkedin: { osuus: 0.56, kuva: <path fill="#fff" d="M22 22h-4.2v-6.6c0-1.57-.03-3.6-2.18-3.6-2.2 0-2.53 1.72-2.53 3.49V22H8.9V8.5h4.02v1.84h.06c.56-1.06 1.93-2.18 3.97-2.18 4.25 0 5.04 2.8 5.04 6.43zM4.2 6.65a2.44 2.44 0 1 1 0-4.88 2.44 2.44 0 0 1 0 4.88M6.3 22H2.1V8.5h4.2z" /> },
};

/** `koko` = laatan leveys, esimerkiksi 24 tai '100%'. */
export function SomeKuvake({ palvelu, koko = 44, tyyli }: { palvelu: SomePalvelu; koko?: number | string; tyyli?: CSSProperties }) {
  const { osuus, kuva } = MERKKI[palvelu];
  return (
    <span
      aria-hidden="true"
      data-some={palvelu}
      style={{
        display: 'inline-grid', placeItems: 'center', flex: 'none', width: koko, aspectRatio: '1', overflow: 'hidden', borderRadius: '50%',
        background: SOME_VARIT[palvelu], boxShadow: '0 0 0 1.5px #fff', ...tyyli,
      }}
    >
      <svg viewBox="0 0 24 24" focusable="false" style={{ display: 'block', width: `${osuus * 100}%`, height: 'auto' }}>{kuva}</svg>
    </span>
  );
}

/**
 * Palvelun virallinen merkki sellaisenaan omassa värissään, ilman laattaa (Vesa 22.12.2026 jakoriveistä: "onko nuo tekoälyn tekemiä
 * vai aidot logot"). Muodot ovat palvelujen omista merkeistä (Simple Icons 13, haettu 22.12.2026): Facebookin sininen ympyrä, LinkedInin
 * [in]-neliö, X:n ja WhatsAppin merkki. LinkedInin merkki on neliö eikä kuulu ympyrän sisään.
 */
const VIRALLINEN: Record<'facebook' | 'linkedin' | 'x' | 'whatsapp', { vari: string; d: string }> = {
  facebook: { vari: '#0866FF', d: 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z' },
  linkedin: { vari: '#0A66C2', d: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z' },
  x: { vari: '#000000', d: 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z' },
  whatsapp: { vari: '#25D366', d: WHATSAPP },
};

export function SomeMerkki({ palvelu, koko = 28 }: { palvelu: keyof typeof VIRALLINEN; koko?: number }) {
  const m = VIRALLINEN[palvelu];
  return <svg viewBox="0 0 24 24" width={koko} height={koko} fill={m.vari} aria-hidden="true" focusable="false" data-some={palvelu}><path d={m.d} /></svg>;
}
