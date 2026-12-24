// Saves the still picture shown before (or instead of) each live 3D stage: node scene/posters.mjs [out dir] [tidy]
// Needs Playwright and the site served on http://localhost:8123. Saves PNG; convert to WebP (full and half size) in assets/stage/.
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2] || '../assets/stage', tidy = process.argv[3] === 'tidy';
const only = process.argv[4]?.split(',');
const SIZE = { pile: [1400, 1080], match: [1400, 1160], level: [1400, 1160], claims: [1400, 1160], ridge: [2800, 560], books: [1400, 1160], mail: [1200, 1000], file: [1400, 1160] };
mkdirSync(out, { recursive: true });
const b = await chromium.launch(), p = await b.newPage();
p.on('console', (m) => m.type() === 'error' && console.log(m.text())); p.on('pageerror', (e) => console.log(e.message));
await p.goto('http://localhost:8123/privacy/'); await p.addScriptTag({ url: '/assets/scene.js' });
for (const [k, [w, h]] of Object.entries(SIZE)) { if (only && !only.includes(k)) continue; writeFileSync(`${out}/${k}.png`, Buffer.from((await p.evaluate((a) => ARStage.still(...a), [k, w, h, tidy])).split(',')[1], 'base64')); }
await b.close();
