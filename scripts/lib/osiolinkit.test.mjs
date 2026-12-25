// Linkki vie aina perille (SAANNOT 140): jokainen koodiin kirjoitettu osiolinkki osoittaa kohtaan, joka on olemassa.
//
// Aja: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const lue = (kansio) => readdirSync(kansio, { withFileTypes: true }).flatMap((d) => {
  if (d.isDirectory()) return d.name === 'shared' ? [] : lue(join(kansio, d.name));
  return d.name.endsWith('.tsx') ? [join(kansio, d.name)] : [];
});
const slugit = (x) => (Array.isArray(x) ? x.flatMap(slugit) : x && typeof x === 'object' ? [x.slug, ...Object.values(x).flatMap(slugit)].filter((s) => typeof s === 'string') : []);
const ravintolat = new Set(slugit(JSON.parse(readFileSync(resolve(ROOT, 'src/data/generated/restaurants-from-maps.json'), 'utf8'))));

test('osiolinkkien kohteet ovat olemassa', () => {
  const viat = []; let loytyi = 0;
  for (const tiedosto of lue(resolve(ROOT, 'src'))) {
    const koodi = readFileSync(tiedosto, 'utf8');
    for (const [, polku, kohta] of koodi.matchAll(/['"`]((?:\/[a-z0-9-]+)*\/?)#([a-z][a-z0-9-]*)['"`]/g)) {
      loytyi += 1;
      const ok = polku === '' ? koodi.includes(`id="${kohta}"`) : polku.startsWith('/city/') ? ravintolat.has(kohta) : false;
      if (!ok) viat.push(`${tiedosto}: ${polku}#${kohta}`);
    }
  }
  assert.ok(loytyi >= 2, 'haku ei löydä enää yhtään osiolinkkiä, joten testi ei tarkista mitään');
  assert.deepEqual(viat, []);
});
