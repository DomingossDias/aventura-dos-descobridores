import { chromium } from '@playwright/test';
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => localStorage.setItem('aventura-descobridores:save', JSON.stringify({
  v: 1, profile: { name: 'Sol', age: 'A', avatar: { skin: 3, hairStyle: 3, hairColor: 0, outfit: 1, accessory: 1 } },
  missions: {}, inventory: [], medals: [], skills: {}, stats: {}, visited: ['intro'], settings: { music: false, sfx: false, narration: false, bigText: false, pin: null } })));
const p = await ctx.newPage();
const state = async () => ({ hud: await p.locator('.hud-title').innerText().catch(() => '-'), mission: await p.locator('.mission-screen').count(), dlg: await p.locator('.dlg-card').count(), title: await p.locator('.title-screen').count(), url: p.url() });
const press = async (label) => { for (const k of ['Control+c', 'Control+C', 'Meta+c']) { await p.keyboard.press(k); await p.waitForTimeout(400); } console.log(label, JSON.stringify(await state())); };
await p.goto('http://localhost:4173/'); await p.locator('.title-screen .btn').first().click(); await p.waitForSelector('.hud-top'); await p.waitForTimeout(1500);
await press('mapa');
await p.getByRole('button', { name: 'Ir para um local' }).click(); await p.getByRole('button', { name: /Reino dos Números/ }).click();
await p.waitForSelector('.hud-title:has-text("Reino dos Números")'); await p.waitForTimeout(1500);
await press('região');
await p.getByRole('button', { name: 'Ir para um local' }).click(); await p.getByRole('button', { name: /A Ponte/ }).click();
await p.waitForSelector('.dlg-card'); await press('diálogo');
for (let i = 0; i < 8; i++) { const c = p.locator('.dlg-card .btn'); if (!(await c.count())) break; await c.click().catch(() => {}); await p.waitForTimeout(200); }
await p.waitForSelector('.mission-screen'); await press('missão');
await b.close();
