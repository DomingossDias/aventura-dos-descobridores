import { chromium } from '@playwright/test';
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => localStorage.setItem('aventura-descobridores:save', JSON.stringify({
  v: 1, profile: { name: 'Sol', age: 'A', avatar: { skin: 3, hairStyle: 3, hairColor: 0, outfit: 1, accessory: 1 } },
  missions: { 'numeros-ponte': { done: true, stars: 3, attempts: 1 }, 'numeros-tambores': { done: true, stars: 2, attempts: 1 }, 'palavras-silabas': { done: true, stars: 1, attempts: 1 } },
  inventory: ['martelo', 'livro'], medals: [], skills: {}, stats: { 'palavras.silabas': { correct: 1, wrong: 3 } }, visited: ['intro', 'numeros', 'aviso-palavras'],
  settings: { music: false, sfx: false, narration: false, bigText: false, pin: '1234' } })));
const p = await ctx.newPage();
await p.goto(process.argv[2] ?? 'http://localhost:4173/');
await p.locator('.title-screen .btn').first().click(); await p.waitForSelector('.hud-top');
await p.getByRole('button', { name: 'Área dos pais' }).click(); await p.locator('.pin-input').fill('1234'); await p.getByRole('button', { name: 'Entrar' }).click();
await p.waitForSelector('.ptable');
console.log((await p.locator('.parents').innerText()).split('\n').slice(0, 30).join(' | '));
await p.getByRole('button', { name: 'Fechar' }).first().click().catch(() => {});
await p.keyboard.press('Escape');
await p.getByRole('button', { name: 'Saco de objetos' }).click(); await p.waitForTimeout(500);
await p.screenshot({ path: 'test-results/shots/inv-2regioes.png' });
await b.close();
