import type { CSSProperties, ReactNode } from 'react'
import { johdantoPitka } from '../shared/uusiIlme/johdanto'

export const VARIT = {
  lumi: 'var(--ev-lumi)',
  jaa: 'var(--ev-jaa)',
  sini: 'var(--ev-sini)',
  pinkki: 'var(--ev-pinkki)',
} as const
export type Vari = keyof typeof VARIT

export const taustat = (yla: Vari, ala: Vari, korostus: Vari = 'pinkki'): CSSProperties =>
  ({
    '--yla': VARIT[yla],
    '--ala': VARIT[ala],
    '--korostus': VARIT[korostus],
    ...(yla === ala ? { '--keski': VARIT[ala] } : {}),
  }) as CSSProperties

/** Otsikon teksti ilman käännöksessä olevaa loppunuolta: nuoli piirretään kuvakkeena. */
export const ilmanNuolta = (s: string): string => s.replace(/\s*[→➔➜]\s*$/, '').trim()

const NUOLI = {
  oikea: 'M5 12h14M13 6l6 6-6 6',
  ulos: 'M7 17 17 7M8 7h9v9',
  vasen: 'M19 12H5M11 6l-6 6 6 6',
} as const

export function Nuoli({ suunta = 'oikea' }: { suunta?: keyof typeof NUOLI }) {
  return (
    <svg
      className="ev-nuoli"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={NUOLI[suunta]} />
    </svg>
  )
}

/** Linkin teksti ja nuoli tekstin seassa: nuoli pysyy viimeisen sanan kanssa samalla rivillä. */
export function TekstiJaNuoli({ teksti, suunta }: { teksti: string; suunta?: keyof typeof NUOLI }) {
  const i = /[\u3040-\u30ff\u4e00-\u9fff]/.test(teksti) ? teksti.length : teksti.lastIndexOf(' ') + 1
  return (
    <>
      {teksti.slice(0, i)}
      <span className="whitespace-nowrap">{teksti.slice(i)}<Nuoli suunta={suunta} /></span>
    </>
  )
}

/** Kahdesta osasta koottu otsikko: japanissa ja kiinassa osien väliin ei tule välilyöntiä. */
const ilmanCjkValia = (o: ReactNode): ReactNode =>
  typeof o === 'string' ? o.replace(/([\u3040-\u30ff\u4e00-\u9fff、。？！]) (?=[\u3040-\u30ff\u4e00-\u9fff])/g, '$1') : o

export function OsionOtsikko({
  otsikko,
  johdanto,
  id,
  children,
}: {
  otsikko: ReactNode
  johdanto?: string
  id?: string
  children?: ReactNode
}) {
  return (
    <header className={johdantoPitka(johdanto) ? 'ev-ots ev-ots--vasen' : 'ev-ots'}>
      <div>
        <h2 id={id}>{ilmanCjkValia(otsikko)}</h2>
        {johdanto && <p className="ev-ots-johdanto">{johdanto}</p>}
      </div>
      {children && <div className="ev-ots-oikea">{children}</div>}
    </header>
  )
}

export function Kysymykset({ items }: { items: readonly { q: string; a: ReactNode }[] }) {
  const pariton = items.length % 2 === 1
  return (
    <div className="ld-ukk">
      {items.map((f, i) => (
        <details
          key={f.q}
          className={pariton && i === 0 ? 'ld-ukk-leve' : undefined}
          open={pariton && i === 0 ? true : undefined}
        >
          <summary>
            <span>{f.q}</span>
            <i aria-hidden="true" />
          </summary>
          <div>{typeof f.a === 'string' ? <p>{f.a}</p> : f.a}</div>
        </details>
      ))}
    </div>
  )
}
