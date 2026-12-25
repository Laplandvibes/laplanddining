import { useEffect, useState } from 'react';
import type { Snapshot } from '../../shared/openNow/openNow';
import { juhlapyhaNyt } from '../../shared/openNow/juhlapyhat';

/**
 * Ravintoloiden aukiolot, Googlen arvosana ja arvostelujen määrä yhtenä hakuna koko sivustolle. Sama tilannekuva palvelee etusivun valitsinta,
 * paikkakuntasivua ja ravintolaluetteloa, joten sivua vaihtava kävijä ei hae sitä uudelleen. Auki ja kiinni muuttuvat minuuteittain,
 * tilannekuva kerran viikossa.
 */
export interface Aukiolot {
  kuva: Snapshot | null;
  /** Haku on vielä kesken. */
  haetaan: boolean;
  nyt: Date;
  /** Tänään on juhlapyhä: auki ja kiinni -merkkejä eikä tavallisia aikoja näytetä (shared/openNow/juhlapyhat.ts). */
  juhla: boolean;
}

let kuva: Snapshot | null = null;
let valmis = false;
let haku: Promise<void> | null = null;
const kuulijat = new Set<() => void>();

function hae(): void {
  haku ??= fetch('/api/ravintolat-nyt', { headers: { accept: 'application/json' } })
    .then((r) => (r.ok ? (r.json() as Promise<Snapshot>) : null))
    .catch(() => null)
    .then((d) => {
      if (d && d.places && typeof d.base === 'string') kuva = d;
      valmis = true;
      kuulijat.forEach((f) => f());
    });
}

export function useAukiolot(): Aukiolot {
  const [, paivita] = useState(0);
  const [nyt, setNyt] = useState(() => new Date());
  useEffect(() => {
    const kuuntele = () => paivita((n) => n + 1);
    kuulijat.add(kuuntele);
    hae();
    const kellotus = window.setInterval(() => setNyt(new Date()), 60_000);
    return () => { kuulijat.delete(kuuntele); window.clearInterval(kellotus); };
  }, []);
  return { kuva, haetaan: !valmis, nyt, juhla: juhlapyhaNyt(nyt) };
}
