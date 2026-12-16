import { chromium } from '@playwright/test';
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => localStorage.setItem('aventura-descobridores:save', JSON.stringify({
  v: 1, profile: { name: 'Sol', age: 'A', avatar: { skin: 3, hairStyle: 3, hairColor: 0, outfit: 1, accessory: 1 } },
  missions: {}, inventory: [], medals: [], skills: {}, stats: {}, visited: ['intro', 'numeros'], settings: { music: false, sfx: false, narration: false, bigText: false, pin: null } })));
const p = await ctx.newPage();
const st = async () => JSON.stringify({ dlg: await p.locator('.dlg-card').count(), mission: await p.locator('.mission-screen').count(), hud: await p.evaluate(() => document.querySelector('.hud-title')?.textContent ?? '-'), plank: await p.evaluate(() => document.querySelector('.plank-count')?.textContent ?? '-') });
await p.goto('http://localhost:4173/'); await p.locator('.title-screen .btn').first().click(); await p.waitForSelector('.hud-top'); await p.waitForTimeout(1200);
await p.getByRole('button', { name: 'Ir para um local' }).click(); await p.getByRole('button', { name: /Reino dos Números/ }).click();
await p.waitForSelector('.hud-title:has-text("Reino dos Números")'); await p.waitForTimeout(1500);
await p.getByRole('button', { name: 'Ir para um local' }).click(); await p.getByRole('button', { name: /A Ponte/ }).click();
await p.waitForSelector('.dlg-card'); await p.waitForTimeout(500);
// avança o diálogo SÓ com o teclado, como um adulto faria
for (let i = 0; i < 10 && (await p.locator('.dlg-card').count()); i++) { await p.keyboard.press('Enter'); await p.waitForTimeout(500); }
await p.waitForSelector('.mission-screen'); console.log('na missão          ', await st());
for (const k of ['Control+c', 'Space', 'Enter', 'Control+c', 'KeyW', 'ArrowUp']) { await p.keyboard.press(k); await p.waitForTimeout(500); console.log('depois de', k.padEnd(10), await st()); }
await b.close();
