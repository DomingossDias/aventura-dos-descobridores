// Capturas de cada local das regiões Ciência e Decisões (com tudo concluído). Precisa de `npm run preview`.
import { chromium } from '@playwright/test';
const ALL = ['numeros-ponte', 'numeros-tambores', 'numeros-mercado', 'palavras-silabas', 'palavras-historia', 'palavras-erros'];
const only = process.argv[2] ?? 'ciencia';
const extra = process.argv[3] === 'done'
  ? only === 'ciencia' ? ['ciencia-plantas', 'ciencia-animais', 'ciencia-ciclos'] : ['ciencia-plantas', 'ciencia-animais', 'ciencia-ciclos', 'decisoes-orcamento', 'decisoes-necessidades', 'decisoes-conflitos']
  : [];
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
const missions = Object.fromEntries([...ALL, ...extra].map((m) => [m, { done: true, stars: 3, attempts: 1 }]));
await ctx.addInitScript((m) => localStorage.setItem('aventura-descobridores:save', JSON.stringify({
  v: 1, profile: { name: 'Sol', age: 'A', avatar: { skin: 3, hairStyle: 3, hairColor: 0, outfit: 1, accessory: 1 } },
  missions: m, inventory: [], medals: [], skills: {}, stats: {}, visited: ['intro', 'numeros', 'aviso-palavras', 'aviso-ciencia', 'aviso-decisoes'], settings: { music: false, sfx: false, narration: false, bigText: false, pin: null } })), missions);
const p = await ctx.newPage();
p.on('pageerror', (e) => console.log('ERR', e.message));
await p.goto('http://localhost:4173/?debug3d'); await p.locator('.title-screen .btn').first().click(); await p.waitForSelector('.hud-top');
await p.waitForSelector('#game[data-scene]', { timeout: 30000 }); await p.waitForTimeout(2500);
await p.screenshot({ path: `test-results/shots/r-mapa.png` });
await p.getByRole('button', { name: 'Ir para um local' }).click();
await p.locator('.travel-btn', { hasText: only === 'ciencia' ? /Vale da Ciência/ : /Cidade das Decisões/ }).click();
await p.waitForSelector(`#game[data-scene="${only === 'ciencia' ? 'Ciencia' : 'Decisoes'}"]`, { timeout: 60000 }); await p.waitForTimeout(3000);
await p.screenshot({ path: `test-results/shots/r-${only}-0.png` });
await p.mouse.move(640, 360);
await p.evaluate(() => { const w = window.__w3d; w.zoom = 2.6; w.pitch = 1.2; });
await p.waitForTimeout(1200);
await p.screenshot({ path: `test-results/shots/r-${only}-wide.png` });
const n = await (async () => { await p.getByRole('button', { name: 'Ir para um local' }).click(); const c = await p.locator('.travel-btn').count(); await p.keyboard.press('Escape'); return c; })();
for (let i = 0; i < n; i++) {
  if (!(await p.locator('.travel-btn').count())) await p.getByRole('button', { name: 'Ir para um local' }).click();
  await p.locator('.travel-btn').nth(i).click();
  await p.waitForSelector('.dlg-card', { timeout: 30000 }); await p.waitForTimeout(600);
  await p.screenshot({ path: `test-results/shots/r-${only}-${i + 1}.png` });
  for (let k = 0; k < 8 && (await p.locator('.dlg-card .btn').count()); k++) { await p.locator('.dlg-card .btn').click().catch(() => {}); await p.waitForTimeout(250); }
  await p.waitForSelector('.mission-screen'); await p.getByRole('button', { name: 'Sair da missão' }).click(); await p.waitForTimeout(1500);
}
await b.close();
