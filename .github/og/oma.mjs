// Oman sivuston korttitekstit piirto-ohjelman kopioon (vain tässä ajossa)
import fs from 'node:fs'; const p = process.argv[2] + '/scripts/', o = JSON.parse(fs.readFileSync(new URL('./oma.json', import.meta.url), 'utf8')), D = 'laplanddining-new';
const r = JSON.parse(fs.readFileSync(p + 'sivustot.json', 'utf8')); Object.assign(r.find((x) => x.dir === D), o.sivusto); fs.writeFileSync(p + 'sivustot.json', JSON.stringify(r, null, 1));
const e = JSON.parse(fs.readFileSync(p + 'og/tekstit/etusivut.json', 'utf8')); e[D] = o.etusivut; fs.writeFileSync(p + 'og/tekstit/etusivut.json', JSON.stringify(e, null, 1)); console.log('omat tekstit');
