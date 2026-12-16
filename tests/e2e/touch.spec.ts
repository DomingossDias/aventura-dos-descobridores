import { expect, test } from '@playwright/test';

// Telemóvel: ecrã de toque, sem teclado. Não pode haver nada que exija a tecla Enter.
test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 }, contextOptions: { reducedMotion: 'reduce' } });

test('no telemóvel entra-se numa missão tocando na dica (sem Enter)', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('aventura-descobridores:save', JSON.stringify({
    v: 1, profile: { name: 'Sol', age: 'A', avatar: { skin: 3, hairStyle: 3, hairColor: 0, outfit: 1, accessory: 1 } },
    missions: { 'numeros-ponte': { done: true, stars: 3, attempts: 1 }, 'numeros-tambores': { done: true, stars: 3, attempts: 1 } },
    inventory: [], medals: [], skills: {}, stats: {}, visited: ['intro', 'numeros', 'aviso-palavras'],
    settings: { music: false, sfx: false, narration: false, bigText: false, pin: null } })));
  await page.goto('./');
  await page.locator('.title-screen .btn').first().click();
  await page.waitForSelector('.hud-top');
  await page.getByRole('button', { name: 'Ir para um local' }).click();
  await page.getByRole('button', { name: /Floresta das Palavras/ }).tap();
  await page.waitForSelector('.hud-title:has-text("Floresta das Palavras")', { timeout: 25000 });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: 'test-results/shots/touch-hint.png' });
  // o avatar começa a (640, 660) junto à fogueira: a dica fica por cima dele
  const box = (await page.locator('#game canvas').boundingBox())!;
  const gx = 640, gy = 660 - 150 - 14 - 20;
  await page.touchscreen.tap(box.x + (gx / 1280) * box.width, box.y + (gy / 720) * box.height);
  await page.waitForSelector('.dlg-card', { timeout: 15000 });
  expect(await page.locator('.dlg-card').innerText()).toMatch(/Kiala|Avó|Tio/);
});
