// Gera icon-192.png e icon-512.png a partir de public/icons/icon.svg (usa o Chromium do Playwright).
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
const svg = readFileSync('public/icons/icon.svg', 'utf8');
const b = await chromium.launch();
for (const s of [192, 512]) {
  const p = await b.newPage({ viewport: { width: s, height: s } });
  await p.setContent(`<body style="margin:0">${svg.replace('<svg', `<svg width="${s}" height="${s}"`)}</body>`);
  writeFileSync(`public/icons/icon-${s}.png`, await p.screenshot({ omitBackground: true }));
}
await b.close();
