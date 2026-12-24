(() => {
  // Mikä väri on kortin yläpuolella? Sama mittaus kuin yhteiset-osat-20261223/mittaa-ylavari.js, tausta kuvasta ja kortin oma yläväri.
  const c = document.querySelector('.lvuk'); if (!c) return { kortti: 'ei korttia' };
  document.documentElement.style.scrollBehavior = 'auto';
  const s = document.createElement('style'); s.textContent = '*{pointer-events:auto!important} header,nav{visibility:hidden}'; document.head.append(s);
  scrollTo(0, c.getBoundingClientRect().top + scrollY - 300);
  const mt = parseFloat(getComputedStyle(c).marginTop) || 0, y = c.getBoundingClientRect().top - mt, o = new Set();
  for (const p of [.04, .5, .96]) for (const e of document.elementsFromPoint(innerWidth * p, y - 2)) {
    if (e === c) continue; const g = getComputedStyle(e); if (g.position === 'fixed') continue;
    if (/gradient|url/.test(g.backgroundImage)) o.add('taustakuva ' + e.tagName);
    const m = (g.backgroundColor.match(/[\d.]+/g) || []).map(Number); if (m.length > 3 && m[3] < 1) continue;
    const valo = (m[0] * .299 + m[1] * .587 + m[2] * .114) / 255; o.add((valo < .4 ? 'tumma ' : 'vaalea ') + '#' + m.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase()); break;
  }
  let n = c.nextElementSibling, j = c; while (!n && j.parentElement && j.parentElement !== document.body) { j = j.parentElement; n = j.nextElementSibling; }
  s.remove(); scrollTo(0, 0);
  return { yla: [...o].join(' | '), kortissa: c.classList.contains('lvuk-ylavari') ? getComputedStyle(c).backgroundImage.slice(0, 60) : 'vaalea', seuraava: n ? n.tagName + '.' + String(n.className).slice(0, 30) : null };
})()
