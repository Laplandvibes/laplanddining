// Kanoninen: laplandvibes/scripts/og/og-jako.mjs. scripts/og/install.mjs kopioi tämän sivuston
// scripts/og-jako.mjs:ksi ja lisää sen buildin loppuun. Älä muokkaa sivuston kopiota.
//
// Ajetaan buildin jälkeen: vaihtaa valmiiden dist-sivujen jakokuvan oikeaan korttiin.
//   1. Jokainen kielisivu (<html lang>) saa oman kielensä kortin /og/<slug>-<kieli>.jpg, kun se on distissä: -fi, -sv, -pt-br …
//      Sivustokortin (/og.jpg) kielipari on /og/etusivu-<kieli>.jpg. Ilman kielikorttia sivu pitää englanninkielisen kortin.
//      Kortti, jolla on sama kuva kesällä ja talvella, voi olla vain toisena tiedostona: kausifunktio hakee toisen kauden, kun oma puuttuu.
//   2. scripts/og-cards.json (sivustot, joiden prerenderöijä ei lue routes.jsonin ogImagea): reitin kortti
//      kaikille kielille.
// Osoitteeseen tulee kortin sisällön tiiviste (?v=), jotta somepalvelut hakevat vaihtuneen kuvan.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const CWD = process.cwd();
const DIST = path.join(CWD, 'dist');
const KIELIKANSIOT = new Set(['fi', 'de', 'ja', 'es', 'br', 'cn', 'kr', 'fr', 'it', 'nl', 'sv', 'ko', 'zh', 'pt']);
const SIVUSTOKORTTI = 'etusivu';
const KIELIPAATE = /-(fi|sv|de|fr|it|nl|es|pt-br|ja|ko|zh-cn)$/;
/** <html lang> → tiedoston kielipääte. en ja tuntematon → null (englanninkielinen kortti). */
const kielipaate = (lang) => { const k = lang.startsWith('pt') ? 'pt-br' : lang.startsWith('zh') ? 'zh-cn' : lang.split('-')[0]; return KIELIPAATE.test(`-${k}`) ? k : null; };

if (!fs.existsSync(path.join(DIST, 'index.html'))) { console.error('[og-jako] dist/index.html puuttuu: aja ensin build'); process.exit(1); }

const kortitPolku = path.join(CWD, 'scripts', 'og-cards.json');
const reitit = new Map();
if (fs.existsSync(kortitPolku)) {
  for (const r of JSON.parse(fs.readFileSync(kortitPolku, 'utf8'))) {
    reitit.set(r.path === '/' ? '/' : r.path.replace(/\/+$/, ''), path.posix.basename(new URL(r.ogImage, 'https://x.invalid').pathname, '.jpg'));
  }
}

const versiot = new Map();
function versio(slug) {
  if (!versiot.has(slug)) {
    const pari = ['summer', 'winter'].map((k) => path.join(DIST, 'og', `${slug}-${k}.jpg`)).filter((f) => fs.existsSync(f));
    const vajaaSallittu = KIELIPAATE.test(slug);
    versiot.set(slug, pari.length === 2 || (pari.length === 1 && vajaaSallittu) ? pari.reduce((h, f) => h.update(fs.readFileSync(f)), createHash('sha256')).digest('hex').slice(0, 8) : null);
  }
  return versiot.get(slug);
}

const tagiRe = (attr, key) => new RegExp(`<meta\\b[^>]*\\b${attr}=["']${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'][^>]*>`, 'gi');
const arvo = (html, attr, key) => {
  const t = html.replace(/<!--[\s\S]*?-->/g, '').match(tagiRe(attr, key));
  return t ? (t[0].match(/\bcontent=(["'])(.*?)\1/i)?.[2] ?? null) : null;
};
const aseta = (html, attr, key, sisalto) => html.replace(tagiRe(attr, key), (t) => t.replace(/\bcontent=(["'])(.*?)\1/i, () => `content="${sisalto}"`));
const poista = (html, attr, key) => html.replace(tagiRe(attr, key), '');

const sivut = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? sivut(path.join(d, e.name)) : e.name.endsWith('.html') && e.name !== '404.html' ? [path.join(d, e.name)] : []));

let vaihdettu = 0; const kielittain = {};
const loydetyt = new Set();
for (const tiedosto of sivut(DIST)) {
  let html = fs.readFileSync(tiedosto, 'utf8');
  const nyt = arvo(html, 'property', 'og:image');
  if (!nyt || !/^https?:\/\//.test(nyt)) continue;
  const lang = (html.match(/<html[^>]*\blang="([^"]+)"/i)?.[1] || '').toLowerCase();
  const rel = path.relative(DIST, tiedosto).split(path.sep).join('/');
  const osat = rel.replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '').split('/').filter(Boolean);
  if (KIELIKANSIOT.has(osat[0])) osat.shift();
  const reitti = `/${osat.join('/')}`;
  const u = new URL(nyt);

  const kartasta = reitit.get(reitti);
  if (kartasta) loydetyt.add(reitti);
  let slug = kartasta || u.pathname.match(/^\/og\/([a-z0-9-]+)\.jpg$/i)?.[1] || (u.pathname === '/og.jpg' ? SIVUSTOKORTTI : null);
  if (!slug) continue;
  const k = KIELIPAATE.test(slug) ? null : kielipaate(lang);
  const oma = !!k && !!versio(`${slug}-${k}`);
  if (oma) slug = `${slug}-${k}`;
  if (slug === SIVUSTOKORTTI || u.pathname === `/og/${slug}.jpg`) continue;
  const v = versio(slug);
  if (!v) { console.warn(`[og-jako] WARN ${rel}: dist/og/${slug}-summer.jpg / -winter.jpg puuttuu, sivu pitää vanhan kuvan`); continue; }
  const uusi = `${u.origin}/og/${slug}.jpg?v=${v}`;
  for (const [attr, key] of [['property', 'og:image'], ['name', 'twitter:image']]) html = aseta(html, attr, key, uusi);
  if (arvo(html, 'property', 'og:image:secure_url') !== null) html = aseta(html, 'property', 'og:image:secure_url', uusi);
  else html = html.replace(tagiRe('property', 'og:image'), (t) => `${t}\n    <meta property="og:image:secure_url" content="${uusi}" />`);
  for (const [key, sisalto] of [['og:image:width', '1200'], ['og:image:height', '630'], ['og:image:type', 'image/jpeg']]) html = aseta(html, 'property', key, sisalto);
  // Sivuston alt kuvaa sivustokortin valokuvaa. Toisen kuvan kortilla se olisi väärä kuvaus.
  if (kartasta) { html = poista(html, 'property', 'og:image:alt'); html = poista(html, 'name', 'twitter:image:alt'); }
  fs.writeFileSync(tiedosto, html);
  vaihdettu++; if (oma) kielittain[k] = (kielittain[k] || 0) + 1;
}
const puuttuvat = [...reitit.keys()].filter((r) => !loydetyt.has(r));
if (puuttuvat.length) { console.error(`[og-jako] og-cards.json: näitä reittejä ei ole distissä: ${puuttuvat.join(', ')}`); process.exit(1); }
console.log(`[og-jako] ${vaihdettu} sivun jakokuva vaihdettu, omalla kielellä ${Object.entries(kielittain).map(([k, n]) => `${k} ${n}`).join(', ') || '0'}`);
