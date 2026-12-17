import { expect, test } from '@playwright/test';

// Telemóvel: ecrã de toque, sem teclado. Não pode haver nada que exija a tecla Enter.
test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 }, contextOptions: { reducedMotion: 'reduce' } });

test('no telemóvel entra-se numa missão tocando na dica (sem Enter)', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('aventura-descobridores:save', JSON.stringify({
    v: 1, profile: { name: 'Sol', age: 'B', avatar: { skin: 3, hairStyle: 3, hairColor: 0, outfit: 1, accessory: 1 } },
    missions: { 'numeros-ponte': { done: true, stars: 3, attempts: 1 }, 'numeros-tambores': { done: true, stars: 3, attempts: 1 } },
    inventory: [], medals: [], skills: {}, stats: {}, visited: ['aviso-arena', 'intro', 'numeros', 'aviso-palavras'],
    settings: { music: false, sfx: false, narration: false, bigText: false, pin: null } })));
  await page.goto('./');
  await page.locator('.title-screen .btn').first().click();
  await page.waitForSelector('.hud-top');
  await page.getByRole('button', { name: 'Ir para um local' }).click();
  await page.getByRole('button', { name: /Floresta das Palavras/ }).tap();
  await page.waitForSelector('.hud-title:has-text("Floresta das Palavras")', { timeout: 25000 });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: 'test-results/shots/touch-hint.png' });
  // o avatar começa junto à fogueira: aparece o botão de mão (✋), que se TOCA (não há Enter)
  const act = page.getByRole('button', { name: 'Interagir' });
  await expect(act).toBeVisible();
  await expect(page.locator('.world-hint')).toBeHidden();
  await act.tap();
  await page.waitForSelector('.dlg-card', { timeout: 15000 });
  expect(await page.locator('.dlg-card').innerText()).toMatch(/Kiala|Avó|Tio/);
});
