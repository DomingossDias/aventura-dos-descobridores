import { chromium } from '@playwright/test';
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
await ctx.addInitScript(() => localStorage.setItem('aventura-descobridores:save', JSON.stringify({
  v: 1, profile: { name: 'Sol', age: 'B', avatar: { skin: 3, hairStyle: 3, hairColor: 0, outfit: 1, accessory: 1 } },
  missions: { 'numeros-ponte': { done: true, stars: 3, attempts: 1 }, 'numeros-tambores': { done: true, stars: 3, attempts: 1 } },
  inventory: [], medals: [], skills: {}, stats: {}, visited: ['intro', 'numeros', 'aviso-palavras'], settings: { music: false, sfx: false, narration: false, bigText: false, pin: null } })));
const p = await ctx.newPage();
const skip = async () => { for (let i = 0; i < 8; i++) { const c = p.locator('.dlg-card .btn'); if (!(await c.count())) return; await c.click().catch(() => {}); await p.waitForTimeout(200); } };
await p.goto(process.argv[2] ?? 'http://localhost:4173/');
await p.locator('.title-screen .btn').first().click();
await p.waitForSelector('.hud-top'); await p.waitForTimeout(1500);
for (const [name, file] of [['Letras Fugitivas', 'm1'], ['História Desarrumada', 'm2'], ['Lupa dos Erros', 'm3']]) {
  await p.getByRole('button', { name: 'Ir para um local' }).click();
  if (file === 'm1') await p.getByRole('button', { name: /Floresta das Palavras/ }).click();
  else await p.getByRole('button', { name: new RegExp(name) }).click();
  if (file === 'm1') { await p.waitForSelector('.hud-top'); await p.waitForTimeout(2500); await p.screenshot({ path: 'test-results/shots/mob-floresta.png' }); await p.getByRole('button', { name: 'Ir para um local' }).click(); await p.getByRole('button', { name: new RegExp(name) }).click(); }
  await p.waitForSelector('.dlg-card', { timeout: 25000 }); await skip(); await p.waitForSelector('.mission-screen'); await p.waitForTimeout(500);
  await p.screenshot({ path: `test-results/shots/mob-${file}.png` });
  await p.getByRole('button', { name: 'Sair da missão' }).click(); await p.waitForSelector('.hud-top'); await p.waitForTimeout(1500);
}
await b.close();
