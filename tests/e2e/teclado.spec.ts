import { expect, test } from '@playwright/test';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

// Bug: Enter/Espaço para avançar diálogos ou carregar em botões também «entravam» no local do mundo
// onde o avatar estava parado e reabriam a missão (com os textos de introdução outra vez).
test('o teclado não reabre a missão por baixo (Enter, Espaço, Ctrl+C, setas)', async ({ page }) => {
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
  await page.waitForTimeout(1500);
  await page.getByRole('button', { name: 'Ir para um local' }).click();
  await page.locator('.travel-btn', { hasText: /A Ponte/ }).click();
  await page.waitForSelector('.dlg-card', { timeout: 25000 });
  // avança o diálogo só com o teclado
  for (let i = 0; i < 10 && (await page.locator('.dlg-card').count()); i++) { await page.keyboard.press('Enter'); await page.waitForTimeout(450); }
  await page.waitForSelector('.mission-screen');
  expect(await page.locator('.dlg-card').count()).toBe(0);
  for (const k of ['Control+c', 'Space', 'Enter', 'Control+c', 'KeyW', 'ArrowUp']) {
    await page.keyboard.press(k);
    await page.waitForTimeout(350);
    expect(await page.locator('.dlg-card').count(), `diálogo reaberto após ${k}`).toBe(0);
    expect(await page.locator('.mission-screen').count()).toBe(1);
  }
  // o botão da missão continua a funcionar com o teclado (Enter/Espaço não estão presos pelo jogo)
  await page.getByRole('button', { name: 'Pôr uma prancha' }).focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Space');
  await expect(page.locator('.plank-count')).toHaveText('2');
});
