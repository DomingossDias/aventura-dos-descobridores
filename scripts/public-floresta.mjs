import { chromium } from '@playwright/test';
const U = process.argv[2];
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => localStorage.setItem('aventura-descobridores:save', JSON.stringify({
  v: 1, profile: { name: 'Teste', age: 'A', avatar: { skin: 3, hairStyle: 3, hairColor: 0, outfit: 1, accessory: 1 } },
  missions: { 'numeros-ponte': { done: true, stars: 3, attempts: 1 }, 'numeros-tambores': { done: true, stars: 3, attempts: 1 } },
  inventory: [], medals: [], skills: {}, stats: {}, visited: ['intro', 'numeros', 'aviso-palavras'], settings: { music: false, sfx: false, narration: false, bigText: false, pin: null } })));
const p = await ctx.newPage(); const bad = [];
p.on('response', r => r.status() >= 400 && bad.push(r.status() + ' ' + r.url())); p.on('pageerror', e => bad.push('ERR ' + e.message));
await p.goto(U); await p.locator('.title-screen .btn').first().click(); await p.waitForSelector('.hud-top');
await p.getByRole('button', { name: 'Ir para um local' }).click(); await p.getByRole('button', { name: /Floresta das Palavras/ }).click();
await p.waitForSelector('.hud-title:has-text("Floresta das Palavras")', { timeout: 25000 }); await p.waitForTimeout(2000);
await p.getByRole('button', { name: 'Ir para um local' }).click(); await p.getByRole('button', { name: /Letras Fugitivas/ }).click();
await p.waitForSelector('.dlg-card', { timeout: 25000 });
for (let i = 0; i < 6; i++) { const c = p.locator('.dlg-card .btn'); if (!(await c.count())) break; await c.click().catch(() => {}); await p.waitForTimeout(200); }
await p.waitForSelector('.syl-chip');
console.log('Floresta e missão abrem no site público; chips:', await p.locator('.syl-chip').count(), '; problemas:', bad);
await b.close();
