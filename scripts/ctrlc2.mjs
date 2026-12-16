import { chromium } from '@playwright/test';
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
const p = await ctx.newPage();
const snap = async () => JSON.stringify({ title: await p.locator('.title-screen').count(), creator: await p.locator('.creator').count(), hud: await p.evaluate(() => document.querySelector('.hud-title')?.textContent ?? '-'), modal: await p.locator('.modal, [role=dialog]').count(), mission: await p.locator('.mission-screen').count(), result: await p.locator('.result-card').count(), url: p.url(), hist: await p.evaluate(() => history.length) });
const press = async (l) => { const before = await snap(); for (const k of ['Control+c', 'Control+a', 'Control+v', 'Control+x']) { await p.keyboard.press(k); await p.waitForTimeout(250); } const after = await snap(); console.log(l, before === after ? 'IGUAL' : 'MUDOU\n  antes ' + before + '\n  depois ' + after); };
await p.goto('http://localhost:4173/'); await p.waitForSelector('.title-screen'); await press('início');
await p.locator('.title-screen .btn').first().click(); await p.waitForSelector('.creator'); await press('criador de avatar');
await p.getByLabel('Nome do descobridor').fill('Sol'); await p.keyboard.press('Control+a'); await p.keyboard.press('Control+c'); await press('criador com texto');
await p.getByRole('button', { name: /Começar a aventura/ }).click(); await p.waitForSelector('.dlg-card', { timeout: 30000 }); await press('diálogo da Tuka');
for (let i = 0; i < 8; i++) { const c = p.locator('.dlg-card .btn'); if (!(await c.count())) break; await c.click().catch(() => {}); await p.waitForTimeout(200); }
await p.getByRole('button', { name: 'Saco de objetos' }).click(); await p.waitForTimeout(400); await press('saco de objetos'); await p.keyboard.press('Escape');
await p.getByRole('button', { name: 'Área dos pais' }).click(); await p.waitForTimeout(400); await press('área dos pais (PIN)');
await b.close();
