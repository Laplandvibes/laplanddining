import { chromium } from 'playwright'
import { readFileSync, mkdirSync, writeFileSync, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { join, extname } from 'node:path'
import { spawn } from 'node:child_process'
// node kuvat.mjs <dist> <tuloskansio>: sivut tarjoillaan juuri rakennetusta dist-kansiosta, joten kuva on aina tästä muutoksesta.
const [DIST, ULOS] = process.argv.slice(2), T = JSON.parse(readFileSync(new URL('./tehtava.json', import.meta.url), 'utf8')); mkdirSync(ULOS, { recursive: true })
const TYYPIT = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', avif: 'image/avif', jpg: 'image/jpeg', png: 'image/png', ico: 'image/x-icon', woff2: 'font/woff2', woff: 'font/woff', mp4: 'video/mp4', xml: 'application/xml', txt: 'text/plain; charset=utf-8', webmanifest: 'application/manifest+json' }
const palvelin = createServer((q, r) => {
  const polku = decodeURIComponent(new URL(q.url, 'http://x').pathname), t = join(DIST, polku.replace(/\.\./g, ''))
  let f = [t, join(t, 'index.html'), t.replace(/\/$/, '') + '.html'].find((x) => existsSync(x) && statSync(x).isFile()), tila = 200
  if (!f) { tila = 404; f = join(DIST, '404.html'); if (!existsSync(f)) { r.writeHead(404); return r.end() } }
  r.writeHead(tila, { 'content-type': TYYPIT[extname(f).slice(1)] || 'application/octet-stream' }); r.end(readFileSync(f))
})
await new Promise((ok) => palvelin.listen(4173, '127.0.0.1', ok))
const korkeus = (w) => (w < 768 ? 1100 : w < 1900 ? 800 : 1270)
const ESTO = /umami|clarity\.ms|googletagmanager|google-analytics|cloudflareinsights|connect\.facebook|go\.laplandvibes\.com\/_ev/
const PIILO = '[role=dialog],.lvk,.lvap-nudge,.lvn:not(.lvn-kiintea),.lt-alapalkki{display:none!important}html{scroll-behavior:auto!important}'
const osoiteksi = (o) => (/^https?:/.test(o) ? o : 'http://127.0.0.1:4173/' + o.replace(/^\//, ''))
const J = T.flatMap((k) => (k.vainMittari ? [{ ...k, w: k.leveydet[0] }] : k.leveydet.map((w) => ({ ...k, w })))), M = []
const b = await chromium.launch()   // vierityspalkki on piilossa, joten sisällön leveys on täsmälleen pyydetty

const alustus = () => {
  const g = Storage.prototype.getItem
  Storage.prototype.getItem = function (k) {
    if (/cookie_consent/.test(k)) return 'declined'
    if (/newsletter_popup/.test(k)) return JSON.stringify({ dismissed: Date.now() })
    if (/newsletter_shown|lv_app_promo_seen|lv_eco_hint_seen|^lv_qa$/.test(k)) return '1'
    return g.call(this, k)
  }
  navigator.sendBeacon = () => true
}
const kuvatValmiit = (s, vainNakyvat) => s.waitForFunction((v) => [...document.images].every((i) => {
  const r = i.getBoundingClientRect(); if (!r.width || !r.height || (v && (r.bottom < 0 || r.top > innerHeight))) return true
  return i.complete
}), vainNakyvat, { timeout: 12000 }).catch(() => {})

const etsi = (s, k) => s.evaluate(({ kohde, css }) => {
  let e = css ? document.querySelector(css) : null
  const on = (x) => x.textContent.replace(/[\u00a0\u202f]/g, ' ').replace(/\u2060/g, '').includes(kohde)   // sitovat välit eivät estä löytymistä
  if (!e && kohde) e = [...document.querySelectorAll('h1,h2,h3,h4,p,span,li,a,button,dt,dd,summary,div')].filter((x) => on(x) && ![...x.children].some(on)).find((x) => x.getBoundingClientRect().height > 0)
  return e ? e.getBoundingClientRect().top + scrollY : null
}, { kohde: k.kohde || '', css: k.css || '' })

const mittaa = () => {
  const W = document.documentElement.clientWidth, sw = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth)
  const nimi = (e) => { const c = typeof e.className === 'string' ? e.className.trim().split(/\s+/).slice(0, 2).join('.') : ''; return e.tagName.toLowerCase() + (c ? '.' + c : '') }
  const syylliset = sw > W ? [...document.body.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > W + 1 }).slice(-5).map((e) => nimi(e) + ' oikea reuna ' + Math.round(e.getBoundingClientRect().right)) : []
  const rivit = (e) => {
    if (!e) return null
    const R = [], w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), r = document.createRange(); let n
    while ((n = w.nextNode())) for (let i = 0; i < n.length; i++) {
      r.setStart(n, i); r.setEnd(n, i + 1); const q = r.getBoundingClientRect(), v = R[R.length - 1]
      if (!q.width || !q.height) { if (v && /\s/.test(n.data[i])) v.t += ' '; continue }
      if (!v || q.top - v.y > q.height * 0.5) R.push({ y: q.top, t: n.data[i] }); else v.t += n.data[i]
    }
    const t = R.map((x) => x.t.replace(/[\u2060]/g, '').trim()), l = t[t.length - 1] || ''
    const kiina = /[\u3040-\u30ff\u4e00-\u9fff]/.test(l)
    return { rivit: t, px: parseFloat(getComputedStyle(e).fontSize), vasen: Math.round(e.getBoundingClientRect().left), yksin: t.length > 1 && (kiina ? l.replace(/[\u3002\u3001\uff0c]/g, '').length < 4 : !/\s/.test(l)) }
  }
  const P = {}, w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n
  while ((n = w.nextNode())) {
    const t = n.data.trim(), e = n.parentElement; if (!t || !e || e.closest('svg,script,style,noscript,template')) continue
    const px = parseFloat(getComputedStyle(e).fontSize); if (!(px < 14)) continue
    const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue
    const alue = e.closest('footer') ? 'alaosa' : e.closest('main') ? 'sisältö' : e.closest('header,nav') ? 'yläosa' : 'muu', a = `${alue} ${Math.round(px * 10) / 10} px ${nimi(e)}`
    P[a] ??= { alue, px: Math.round(px * 10) / 10, valitsin: nimi(e), esimerkki: t.slice(0, 60), kpl: 0 }; P[a].kpl++
  }
  const h = [...document.querySelectorAll('h1')].find((x) => x.getBoundingClientRect().height > 2), jp = h?.nextElementSibling
  return {
    leveysOikeasti: W, sivuttaisvieritys: sw > W, scrollWidth: sw, syylliset, korkeus: document.documentElement.scrollHeight, kieli: document.documentElement.lang,
    otsikko: rivit(h), johdanto: jp?.tagName === 'P' ? rivit(jp) : null, pienet: Object.values(P),
    rikki: [...document.images].filter((i) => i.complete && !i.naturalWidth && i.getBoundingClientRect().width > 1).map((i) => i.currentSrc || i.src).slice(0, 10),
  }
}

async function kuvaa(j) {
  const puh = j.w < 768, skaala = puh ? 2 : 1
  const c = await b.newContext({ viewport: { width: j.w, height: korkeus(j.w) }, reducedMotion: 'reduce', deviceScaleFactor: skaala, isMobile: puh && !j.vainMittari, hasTouch: puh, serviceWorkers: 'block' })
  try {
    await c.route('**/*', (r) => (ESTO.test(r.request().url()) || !['GET', 'HEAD', 'OPTIONS'].includes(r.request().method()) ? r.abort() : r.continue()))
    await c.addInitScript(alustus)
    const s = await c.newPage(), v = await s.goto(osoiteksi(j.osoite), { waitUntil: 'load', timeout: 45000 }), tila = v?.status() ?? 0
    if (tila >= 400 && !j.saaOlla404) throw new Error('sivu vastasi ' + tila)
    await s.addStyleTag({ content: PIILO })
    await s.evaluate(() => document.fonts.ready.then(() => 1)); await s.waitForTimeout(1500)
    if (/just a moment|attention required/i.test(await s.title())) throw new Error('palvelin näytti robottitarkistuksen, ei sivua')
    const oma = j.oma ? readFileSync(new URL('./oma.js', import.meta.url), 'utf8') : null
    if (j.vainMittari) for (const w of j.leveydet) {
      // Sama sivu monella leveydellä yhdellä latauksella, ilman kuvia.
      await s.setViewportSize({ width: w, height: korkeus(w) }); await s.waitForTimeout(250)
      M.push({ nimi: j.nimi, osoite: j.osoite, tila, leveys: w, kuvat: [], ...await s.evaluate(mittaa), ...(oma ? { oma: await s.evaluate(oma) } : {}) })
    }
    if (j.vainMittari) return null
    const pohja = `${ULOS}/${j.nimi}-${j.w}`, kuvat = []
    if (j.loppu) {
      // Sivun loppu: alaosan yläreuna ruudun keskelle.
      for (let i = 0; i < 3; i++) { await s.evaluate((h) => scrollTo(0, [...document.querySelectorAll('footer')].pop().getBoundingClientRect().top + scrollY - h / 2), korkeus(j.w)); await s.waitForTimeout(500) }
    } else if (j.kohde || j.css) {
      let y = null
      for (let i = 0; i < 3; i++) { y = await etsi(s, j); if (y === null) throw new Error('kohdetta ei löydy: ' + (j.css || j.kohde)); await s.evaluate((v) => scrollTo(0, v), Math.max(0, y - (puh ? 110 : 120))); await s.waitForTimeout(700) }
    }
    await kuvatValmiit(s, true); await s.screenshot({ path: `${pohja}.png` }); kuvat.push(`${j.nimi}-${j.w}.png`)
    // Koko sivu läpi ennen mittausta: laiskat kuvat latautuvat ja vierityksellä ilmestyvät osat tulevat näkyviin.
    const askel = korkeus(j.w) * 0.8
    if (!j.loppu || j.taysi) for (let y = 0; y < await s.evaluate(() => document.documentElement.scrollHeight) && y < 60000; y += askel) { await s.evaluate((v) => scrollTo(0, v), y); await s.waitForTimeout(110) }
    await s.evaluate(() => scrollTo(0, 0)); await s.waitForTimeout(400)
    const m = await s.evaluate(mittaa), omat = oma ? { oma: await s.evaluate(oma) } : {}
    if (j.taysi) {
      await kuvatValmiit(s, false)
      const H = m.korkeus, pala = puh ? 1700 : j.w < 1900 ? 1600 : 1900
      if (H * skaala <= 16000) { await s.screenshot({ path: `${pohja}-koko.png`, fullPage: true }); kuvat.push(`${j.nimi}-${j.w}-koko.png`) }
      if (H > pala * 1.15) for (let y = 0, i = 1; y < H; y += pala, i++) { await s.screenshot({ path: `${pohja}-koko-${i}.png`, fullPage: true, clip: { x: 0, y, width: j.w, height: Math.min(pala, H - y) } }); kuvat.push(`${j.nimi}-${j.w}-koko-${i}.png`) }
    }
    return { nimi: j.nimi, osoite: j.osoite, lopullinen: s.url(), tila, leveys: j.w, kuvat, ...m, ...omat }
  } finally { await c.close() }
}

let i = 0
await Promise.all([1, 2, 3].map(async () => { while (i < J.length) {
  const j = J[i++]
  for (let yritys = 1; ; yritys++) {
    try { const m = await kuvaa(j); if (m) M.push(m); console.log('kuvattu', j.nimi, j.w); break }
    catch (e) { const syy = String(e.message).split('\n')[0].slice(0, 200); if (yritys < 2) continue; M.push({ nimi: j.nimi, osoite: j.osoite, leveys: j.w, vika: syy }); console.log('VIKA', j.nimi, j.w, syy); break }
  }
} }))
await b.close()
// Korttiportti samaa tarjoiltua sivustoa vasten. Portti on oma ohjelmansa, joten palvelin pidetään auki sen ajan.
const PORTTI = new URL('./portti.json', import.meta.url)
if (existsSync(PORTTI)) {
  const { sivut, valinnat } = JSON.parse(readFileSync(PORTTI, 'utf8')), pala = []
  const koodi = await new Promise((ok) => { const l = spawn('node', ['korttiportti.mjs', ...sivut.map(osoiteksi), ...valinnat, '--ulos', join(ULOS, 'korttiportti')]); for (const v of [l.stdout, l.stderr]) v.on('data', (x) => { pala.push(x); process.stdout.write(x) }); l.on('close', ok) })
  writeFileSync(`${ULOS}/korttiportti.txt`, Buffer.concat(pala).toString('utf8').replaceAll('http://127.0.0.1:4173', '') + `\nKORTTIPORTTI paluukoodi ${koodi}\n`)
}
palvelin.close()
const jarj = T.map((k) => k.nimi); M.sort((a, z) => jarj.indexOf(a.nimi) - jarj.indexOf(z.nimi) || a.leveys - z.leveys)
writeFileSync(`${ULOS}/mittari.json`, JSON.stringify(M, null, 1))
console.log(`VALMIS ${M.filter((x) => !x.vika).length} / ${M.length}`)
