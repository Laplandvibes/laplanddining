// Omien kuvien tekijärivi sivun lopussa lukijan kielellä (src/data/photoCredit.ts).
//
// Rivi piirtyy vasta selaimessa, joten kielipuhtausportti (esirenderöity HTML) ei näe
// sitä. Tämä testi on se paikka, jossa jokaisen kielen tulos luetaan.
//
// Aja: npm test (Node 22.6+ lukee TypeScriptin suoraan; vanhempi Node ohittaa testin).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

// Aikavyöhyke, jossa naiivi new Date('2026-07') näyttäisi kesäkuun. Asetetaan ennen
// ensimmäistäkään päivämäärää.
process.env.TZ = 'Pacific/Honolulu';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const LOCALES = ['en', 'fi', 'de', 'ja', 'es', 'pt-BR', 'zh-CN', 'ko', 'fr', 'it', 'nl', 'sv'];
const pages = Object.fromEntries(LOCALES.map((l) => [
  l, JSON.parse(readFileSync(resolve(ROOT, `src/locales/${l}/pages.json`), 'utf8')),
]));

const canStrip = Boolean(process.features?.typescript);
const mod = canStrip ? await import('../../src/data/photoCredit.ts') : null;
const opts = canStrip ? {} : { skip: 'Node ilman TypeScript-tukea (process.features.typescript)' };

test('Levin kuvan rivi kaikilla 12 kielellä, sivuston omalla paikannimellä', opts, () => {
  const expected = {
    en: 'Levi, LaplandVibes, July 2026',
    fi: 'Levi, LaplandVibes, heinäkuu 2026',
    de: 'Levi, LaplandVibes, Juli 2026',
    ja: 'レヴィ、LaplandVibes、2026年7月',
    es: 'Levi, LaplandVibes, julio de 2026',
    'pt-BR': 'Levi, LaplandVibes, julho de 2026',
    'zh-CN': '莱维、LaplandVibes、2026年7月',
    ko: '레비, LaplandVibes, 2026년 7월',
    fr: 'Levi, LaplandVibes, juillet 2026',
    it: 'Levi, LaplandVibes, luglio 2026',
    nl: 'Levi, LaplandVibes, juli 2026',
    sv: 'Levi, LaplandVibes, juli 2026',
  };
  for (const l of LOCALES) assert.equal(mod.omaKuvaTeksti(pages[l].cities.levi.name, '2026-07', l), expected[l], l);
});

test('ei suomea muilla kielillä, ja kuukausi on UTC:ssä (ei kesäkuuta Havaijilla)', opts, () => {
  for (const l of LOCALES.filter((x) => x !== 'fi')) assert.doesNotMatch(mod.omaKuvaTeksti('X', '2026-07', l), /heinäkuu|kesäkuu/, l);
  assert.equal(mod.monthYear('2026-07', 'en'), 'July 2026');
  assert.equal(mod.monthYear('2026-01', 'en'), 'January 2026');
  assert.equal(mod.monthYear('2026-12', 'fi'), 'joulukuu 2026');
});

test('jokaisella omalla kuvalla on kelvollinen kuukausi ja paikka, joka löytyy 12 kielellä', opts, () => {
  const rivit = Object.entries(mod.OMAT_KUVAT);
  assert.ok(rivit.length >= 10, `omia kuvia vain ${rivit.length}`);
  for (const [nimi, { place, month }] of rivit) {
    assert.match(month, /^\d{4}-(0[1-9]|1[0-2])$/, nimi);
    if (place) for (const l of LOCALES) assert.ok(mod.OTHER_PHOTO_PLACES[place]?.[l] ?? pages[l].cities?.[place]?.name, `${nimi}: ei paikkaa kielellä ${l}`);
  }
});

test('virheellinen kuukausi ei kaada sivua: merkintä jää ilman kuukautta', opts, () => {
  assert.equal(mod.monthYear('heinäkuu 2026', 'en'), '');
  assert.equal(mod.monthYear('2026-13', 'en'), '');
  assert.equal(mod.omaKuvaTeksti('Levi', '2026-7', 'en'), 'Levi, LaplandVibes');
});

test('jokaisen kaupunkisivun kuvan paikka löytyy kaikilla 12 kielellä', opts, () => {
  const src = readFileSync(resolve(ROOT, 'src/data/diningCities.ts'), 'utf8');
  const rows = [...src.matchAll(/photoCredit:\s*\{\s*place:\s*'([a-z]+)',\s*month:\s*'([^']+)'\s*\}/g)];
  // Tyhjä lista olisi valheellisen vihreä (rakenne muuttui, lauseke ei osu).
  assert.ok(rows.length >= 6, `diningCities.ts:stä löytyi vain ${rows.length} kuvatekstiä`);
  for (const [, place, month] of rows) {
    assert.match(month, /^\d{4}-(0[1-9]|1[0-2])$/, `${place}: kuukausi ${month}`);
    for (const l of LOCALES) {
      const name = mod.OTHER_PHOTO_PLACES[place]?.[l] ?? pages[l].cities?.[place]?.name;
      assert.ok(name, `${place}: ei nimeä kielellä ${l}`);
    }
  }
});
