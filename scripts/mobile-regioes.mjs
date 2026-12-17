// Ecrãs dos motores «classify» e «budget» em telemóvel. Precisa de `npm run preview`.
import { chromium, devices } from '@playwright/test';
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ ...devices['Pixel 7'], reducedMotion: 'reduce' });
const ids = ['numeros-ponte', 'numeros-tambores', 'palavras-silabas', 'palavras-historia', 'ciencia-plantas', 'ciencia-animais'];
await ctx.addInitScript((m) => localStorage.setItem('aventura-descobridores:save', JSON.stringify({
  v: 1, profile: { name: 'Sol', age: 'A', avatar: { skin: 3, hairStyle: 3, hairColor: 0, outfit: 1, accessory: 1 } },
  missions: Object.fromEntries(m.map((i) => [i, { done: true, stars: 3, attempts: 1 }])), inventory: [], medals: [], skills: {}, stats: {},
  visited: ['intro', 'numeros', 'aviso-palavras', 'aviso-ciencia', 'aviso-decisoes'], settings: { music: false, sfx: false, narration: false, bigText: false, pin: null } })), ids);
const p = await ctx.newPage();
p.on('pageerror', (e) => console.log('ERR', e.message));
await p.goto('http://localhost:4173/'); await p.locator('.title-screen .btn').first().click(); await p.waitForSelector('.hud-top');
await p.waitForSelector('#game[data-scene]', { timeout: 30000 }); await p.waitForTimeout(2000);
await p.getByRole('button', { name: 'Ir para um local' }).click();
await p.locator('.travel-btn', { hasText: /Cidade das Decisões/ }).click();
await p.waitForSelector('#game[data-scene="Decisoes"]', { timeout: 60000 }); await p.waitForTimeout(2500);
for (const [i, name] of [[0, 'orcamento'], [1, 'classificar']]) {
  await p.getByRole('button', { name: 'Ir para um local' }).click();
  await p.locator('.travel-btn').nth(i).click();
  await p.waitForSelector('.dlg-card', { timeout: 30000 });
  for (let k = 0; k < 8 && (await p.locator('.dlg-card .btn').count()); k++) { await p.locator('.dlg-card .btn').click().catch(() => {}); await p.waitForTimeout(250); }
  await p.waitForSelector('.mission-screen'); await p.waitForTimeout(600);
  if (name === 'orcamento') await p.locator('.shop-item').first().click();
  await p.screenshot({ path: `test-results/shots/m-${name}.png` });
  await p.getByRole('button', { name: 'Sair da missão' }).click(); await p.waitForTimeout(1500);
}
await b.close();
