// Juhlapyhien laskenta (src/shared/openNow/juhlapyhat.ts). Aja: npm test (Node 22.6+ lukee TypeScriptin suoraan).
import { test } from 'node:test';
import assert from 'node:assert/strict';

const osaa = Boolean(process.features?.typescript);
const mod = osaa ? await import('../../src/shared/openNow/juhlapyhat.ts') : null;
const opts = osaa ? {} : { skip: 'Node ilman TypeScript-tukea' };
const pvm = (d) => d.toISOString().slice(0, 10);

test('pääsiäinen ja juhannus lasketaan oikein vuosille 2025–2030', opts, () => {
  assert.deepEqual([2025, 2026, 2027, 2028, 2029, 2030].map((v) => pvm(mod.paasiainen(v))), ['2025-04-20', '2026-04-05', '2027-03-28', '2028-04-16', '2029-04-01', '2030-04-21']);
  assert.deepEqual([2025, 2026, 2027, 2028, 2029, 2030].map((v) => pvm(mod.juhannus(v))), ['2025-06-21', '2026-06-20', '2027-06-26', '2028-06-24', '2029-06-23', '2030-06-22']);
});

test('kaikki juhlapyhät vuonna 2027, ja niiden viereiset päivät eivät ole juhlapyhiä', opts, () => {
  const pyhat = ['2027-01-01', '2027-01-06', '2027-03-26', '2027-03-28', '2027-03-29', '2027-04-30', '2027-05-01', '2027-06-25', '2027-06-26', '2027-12-06', '2027-12-24', '2027-12-25', '2027-12-26', '2027-12-31'];
  const loydetyt = [];
  for (let d = Date.UTC(2027, 0, 1); d <= Date.UTC(2027, 11, 31); d += 86_400_000) if (mod.juhlapyha(new Date(d).toISOString().slice(0, 10))) loydetyt.push(new Date(d).toISOString().slice(0, 10));
  assert.deepEqual(loydetyt, pyhat);
});

test('hetki luetaan Suomen päivästä, ei UTC:stä', opts, () => {
  assert.equal(mod.juhlapyhaNyt(new Date('2026-12-23T22:30:00Z')), true); // Suomessa 24.12. klo 0.30
  assert.equal(mod.juhlapyhaNyt(new Date('2026-12-26T22:30:00Z')), false); // Suomessa 27.12. klo 0.30
});

test('teksti on jokaisella 12 kielellä', opts, () => {
  assert.equal(Object.keys(mod.JUHLAPYHA_TEKSTI).length, 12);
  assert.equal(new Set(Object.values(mod.JUHLAPYHA_TEKSTI)).size, 12);
});
