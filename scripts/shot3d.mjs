import { chromium } from '@playwright/test';
const [, , scene = 'World', out = 'w', vw = '1280', vh = '720'] = process.argv;
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: +vw, height: +vh }, reducedMotion: 'reduce' });
const done = (process.argv[6] ?? '').split(',').filter(Boolean);
const missions = Object.fromEntries(done.map((m) => [m, { done: true, stars: 3, attempts: 1 }]));
await ctx.addInitScript((m) => localStorage.setItem('aventura-descobridores:save', JSON.stringify({
  v: 1, profile: { name: 'Sol', age: 'A', avatar: { skin: 3, hairStyle: 3, hairColor: 0, outfit: 1, accessory: 1 } },
  missions: m, inventory: [], medals: [], skills: {}, stats: {}, visited: ['intro', 'numeros', 'aviso-palavras'], settings: { music: false, sfx: false, narration: false, bigText: false, pin: null } })), missions);
const p = await ctx.newPage();
p.on('pageerror', (e) => console.log('ERR', e.message));
p.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
await p.goto('http://localhost:4173/'); await p.locator('.title-screen .btn').first().click(); await p.waitForSelector('.hud-top');
await p.waitForSelector('#game[data-scene]', { timeout: 30000 }); await p.waitForTimeout(2500);
if (scene !== 'World') {
  await p.getByRole('button', { name: 'Ir para um local' }).click();
  await p.getByRole('button', { name: scene === 'Numeros' ? /Reino dos Números/ : /Floresta das Palavras/ }).click();
  await p.waitForSelector(`#game[data-scene="${scene}"]`, { timeout: 60000 }); await p.waitForTimeout(3000);
}
await p.screenshot({ path: `test-results/shots/3d-${out}.png` });
await b.close();
