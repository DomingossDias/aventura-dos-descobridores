import { expect, test } from '@playwright/test';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

test('A Ponte para 6–8 anos: põe as pranchas uma a uma e conta (sem divisões abstratas)', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.addInitScript(() => localStorage.setItem('aventura-descobridores:save', JSON.stringify({
    v: 1, profile: { name: 'Sol', age: 'A', avatar: { skin: 3, hairStyle: 3, hairColor: 0, outfit: 1, accessory: 1 } },
    missions: {}, inventory: [], medals: [], skills: {}, stats: {}, visited: ['aviso-arena', 'intro', 'numeros'],
    settings: { music: false, sfx: false, narration: false, bigText: false, pin: null } })));
  await page.goto('./');
  await page.locator('.title-screen .btn').first().click();
  await page.waitForSelector('.hud-top');
  await page.getByRole('button', { name: 'Ir para um local' }).click();
  await page.locator('.travel-btn', { hasText: /Reino dos Números/ }).click();
  await page.waitForSelector('.hud-title:has-text("Reino dos Números")');
  await page.waitForTimeout(1200);
  await page.getByRole('button', { name: 'Ir para um local' }).click();
  await page.locator('.travel-btn', { hasText: /A Ponte/ }).click();
  await page.waitForSelector('.dlg-card', { timeout: 25000 });
  for (let i = 0; i < 8; i++) { const c = page.locator('.dlg-card .btn'); if (!(await c.count())) break; await c.click().catch(() => {}); await page.waitForTimeout(200); }
  await page.waitForSelector('.mission-screen');

  for (let round = 0; round < 4; round++) {
    await page.waitForSelector('.plank-count');
    const prompt = await page.locator('.prompt').first().innerText();
    // nada de números grandes nem de «Quantas pranchas são precisas?» para os mais pequenos
    expect(prompt).toMatch(/Cobre o rio com pranchas\. Cada prancha tapa (\d+) metros?\./);
    const plank = +prompt.match(/tapa (\d+)/)![1];
    const label = await page.locator('.bridge-svg').getAttribute('aria-label');
    const length = +label!.match(/(\d+) metros/)![1];
    const k = length / plank;
    expect(Number.isInteger(k)).toBe(true);
    expect(length).toBeLessThanOrEqual(24);
    if (round === 0) await page.screenshot({ path: 'test-results/shots/ponte-peq-1.png' });
    for (let i = 0; i < k; i++) await page.getByRole('button', { name: 'Pôr uma prancha' }).click();
    await page.waitForSelector('.choice');
    expect(await page.locator('.plank-badge').count()).toBe(k);
    if (round === 0) {
      await page.screenshot({ path: 'test-results/shots/ponte-peq-2.png' });
      const wrong = page.locator(`.choice:not([data-opt="${k}"])`).first();
      await wrong.click();
      await page.waitForTimeout(300);
      await page.screenshot({ path: 'test-results/shots/ponte-peq-3.png' });
    }
    await page.locator(`.choice[data-opt="${k}"]`).click();
    await page.waitForSelector('.next-btn, .dlg-card', { timeout: 15000 });
    if (round < 3) await page.locator('.next-btn').click();
  }
  for (let i = 0; i < 8; i++) { const c = page.locator('.dlg-card .btn'); if (!(await c.count())) break; await c.click().catch(() => {}); await page.waitForTimeout(200); }
  await page.waitForSelector('.result-card', { timeout: 15000 });
  const save = await page.evaluate(() => JSON.parse(localStorage.getItem('aventura-descobridores:save')!));
  expect(save.missions['numeros-ponte'].done).toBe(true);
});
