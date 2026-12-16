import { chromium } from '@playwright/test';
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await b.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' })).newPage();
p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('http://localhost:4173/'); await p.waitForSelector('.title-screen');
for (const k of (process.argv[2] ?? 'Control+c').split(',')) { await p.keyboard.press(k); await p.waitForTimeout(300); console.log('após', k, 'focus:', await p.evaluate(() => document.activeElement?.className || document.activeElement?.tagName), 'btns:', await p.locator('.title-screen .btn').count()); }
await p.locator('.title-screen .btn').first().click({ timeout: 5000 }).then(() => console.log('click ok')).catch(e => console.log('click falhou:', e.message.split('\n')[0]));
await p.waitForTimeout(1500);
console.log('creator:', await p.locator('.creator').count(), 'title:', await p.locator('.title-screen').count());
await b.close();
