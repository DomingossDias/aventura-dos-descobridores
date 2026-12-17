// Capturas da Arena em telemóvel (844x390) e computador. Uso: node scripts/shot-arena.mjs  (precisa de `npm run preview` em 4173)
import { chromium } from '@playwright/test';
const base = process.env.BASE_URL ?? 'http://localhost:4173/';
const b = await chromium.launch();
for (const [name, vp, mobile] of [['mobile', { width: 844, height: 390 }, true], ['desktop', { width: 1280, height: 720 }, false]]) {
  const ctx = await b.newContext({ viewport: vp, hasTouch: mobile, isMobile: mobile, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => localStorage.setItem('aventura-descobridores:save', JSON.stringify({ v: 2, profile: { name: 'Sol', age: 'B', avatar: { skin: 3, hairStyle: 3, hairColor: 0, outfit: 1, accessory: 1 } }, missions: {}, inventory: [], medals: [], skills: {}, stats: {}, arcade: { zumbis: { best: 7, stars: { 1: 3, 2: 2, 3: 3, 4: 1, 5: 3, 6: 2, 7: 3 } } }, visited: ['intro', 'numeros'], settings: { music: false, sfx: false, narration: false, bigText: false, pin: null } })));
  const page = await ctx.newPage();
  await page.goto(base + '?debug3d');
  await page.locator('.title-screen .btn').first().click();
  await page.waitForSelector('.hud-top', { timeout: 40000 });
  await page.getByRole('button', { name: 'Arena dos Desafios' }).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `test-results/shots/arena-menu-${name}.png` });
  for (const [mode, lv] of [['zumbis', 7], ['corrida', 1], ['cacador', 1]]) {
    await page.locator(`.arena-tab[data-mode="${mode}"]`).click();
    await page.locator(`.arena-lv[data-level="${lv}"]`).click();
    await page.locator('.start-level').click();
    await page.waitForTimeout(mode === 'zumbis' ? 7000 : 3500);
    await page.screenshot({ path: `test-results/shots/arena-${mode}-${name}.png` });
    await page.getByRole('button', { name: 'Sair do desafio' }).click();
  }
  await ctx.close();
}
await b.close();
