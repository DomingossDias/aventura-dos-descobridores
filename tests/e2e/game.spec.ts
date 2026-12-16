import { expect, Page, test } from '@playwright/test';

const SHOTS = 'test-results/shots';

async function newPlayer(page: Page, age: 'A' | 'B' = 'A') {
  await page.goto('/');
  await page.getByRole('button', { name: /Jogar/ }).click();
  await page.getByLabel('Nome do descobridor').fill('Sol');
  await page.getByRole('radio', { name: /9 a 12|6 a 8/ }).nth(age === 'A' ? 0 : 1).click();
  await page.getByRole('button', { name: /Começar a aventura/ }).click();
}

async function skipDialogue(page: Page) {
  for (let i = 0; i < 12; i++) {
    const btn = page.locator('.dlg-card .btn');
    if (!(await btn.count())) return;
    await btn.click({ timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(200);
  }
}

test.describe.configure({ mode: 'serial' });
// As animações em ciclo (pulso) impedem o Playwright de considerar o botão "estável".
test.use({ contextOptions: { reducedMotion: 'reduce' } });

test('ecrã inicial, avatar, mapa e região (capturas)', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  await page.waitForSelector('.title-screen');
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${SHOTS}/01-titulo.png` });
  await page.getByRole('button', { name: /Jogar/ }).click();
  await page.waitForSelector('.creator');
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${SHOTS}/02-avatar.png` });
  await page.getByLabel('Nome do descobridor').fill('Sol');
  await page.getByRole('button', { name: /Começar a aventura/ }).click();
  await page.waitForSelector('.dlg-card', { timeout: 30000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${SHOTS}/03-mapa-dialogo.png` });
  await skipDialogue(page);
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${SHOTS}/04-mapa.png` });
  await page.getByRole('button', { name: 'Ir para um local' }).click();
  await page.locator('.travel-btn', { hasText: /Reino dos Números/ }).click();
  await page.waitForSelector('.hud-title:has-text("Reino dos Números")', { timeout: 20000 });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${SHOTS}/05-regiao.png` });
  expect(errors).toEqual([]);
});

async function openMissionViaList(page: Page, name: RegExp) {
  await page.getByRole('button', { name: 'Ir para um local' }).click();
  await page.locator('.travel-btn', { hasText: name }).click();
  await page.waitForSelector('.dlg-card', { timeout: 20000 });
  await skipDialogue(page);
  await page.waitForSelector('.mission-screen');
}

async function toRegion(page: Page, age: 'A' | 'B' = 'A') {
  await newPlayer(page, age);
  await page.waitForSelector('.dlg-card', { timeout: 30000 });
  await skipDialogue(page);
  await page.getByRole('button', { name: 'Ir para um local' }).click();
  await page.locator('.travel-btn', { hasText: /Reino dos Números/ }).click();
  await page.waitForSelector('.hud-title:has-text("Reino dos Números")', { timeout: 20000 });
}

test('missão A Ponte completa (perfil B) com respostas calculadas', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await toRegion(page, 'B');
  await openMissionViaList(page, /A Ponte/);
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${SHOTS}/06-ponte-inicio.png` });
  let first = true;
  for (let guard = 0; guard < 40; guard++) {
    if ((await page.locator('.result-card').count()) || (await page.locator('.dlg-card').count())) break;
    const prompt = (await page.locator('.prompt').count()) ? await page.locator('.prompt').first().innerText() : '';
    let m = prompt.match(/tem (\d+) metros.*cobre (\d+)/);
    let target = 0;
    let unit = '';
    if (m) { target = +m[1] / +m[2]; unit = 'pranchas'; }
    m = prompt.match(/leva (\d+) pregos.*as (\d+) pranchas/);
    if (m) { target = +m[1] * +m[2]; unit = 'pregos'; }
    if (!target) {
      const next = page.getByRole('button', { name: 'Seguinte' });
      if (await next.count()) await next.click();
      await page.waitForTimeout(300);
      continue;
    }
    if (first) {
      // erro propositado: uma prancha a menos, para ver o feedback
      first = false;
      for (let i = 0; i < target - 1; i++) await page.getByRole('button', { name: 'Mais um' }).click();
      await page.getByRole('button', { name: /Construir|Confirmar/ }).click();
      await page.waitForTimeout(1400);
      await page.screenshot({ path: `${SHOTS}/07-ponte-erro.png` });
      await page.waitForTimeout(1200);
      await page.getByRole('button', { name: 'Mais um' }).click();
    } else {
      const big = page.getByRole('button', { name: 'Mais cinco' });
      let left = target;
      while (left >= 5 && (await big.count())) { await big.click(); left -= 5; }
      for (let i = 0; i < left; i++) await page.getByRole('button', { name: 'Mais um' }).click();
    }
    await page.getByRole('button', { name: /Construir|Confirmar/ }).click();
    await page.waitForTimeout(unit === 'pranchas' ? 600 + target * 300 : 1200);
    if (unit === 'pranchas' && guard === 0) await page.screenshot({ path: `${SHOTS}/08-ponte-certa.png` });
    await page.waitForTimeout(1200);
  }
  await page.waitForSelector('.dlg-card', { timeout: 10000 });
  await skipDialogue(page);
  await page.waitForSelector('.result-card');
  await page.waitForTimeout(2200);
  await page.screenshot({ path: `${SHOTS}/09-resultado.png` });
  await page.getByRole('button', { name: /Continuar a aventura/ }).click();
  await page.waitForSelector('.hud-title:has-text("Reino dos Números")');
  await page.waitForTimeout(2200);
  await page.screenshot({ path: `${SHOTS}/10-regiao-ponte-feita.png` });
  const save = await page.evaluate(() => JSON.parse(localStorage.getItem('aventura-descobridores:save')!));
  expect(save.missions['numeros-ponte'].done).toBe(true);
  expect(save.inventory).toContain('martelo');
});

test('missões Tambores e Colheita completas (perfil A)', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await toRegion(page, 'A');

  // ---- Tambores ----
  await openMissionViaList(page, /Ritmo dos Tambores/);
  for (let round = 0; round < 4; round++) {
    await page.waitForSelector('.drum-row');
    const n = await page.locator('.drum').count();
    if (round === 0) await page.screenshot({ path: `${SHOTS}/11-tambores.png` });
    for (let i = 0; i < n; i++) {
      if (!(await page.locator('.tile.slot').count())) break;
      await page.locator('.drum').nth(i).click({ timeout: 3000 }).catch(() => {});
      await page.waitForTimeout(250);
      if (i === 0 && round === 1) await page.screenshot({ path: `${SHOTS}/12-tambores-dica.png` });
    }
    await page.waitForSelector('.next-btn, .dlg-card', { timeout: 15000 });
    if (round < 3) await page.locator('.next-btn').click();
  }
  await skipDialogue(page);
  await page.waitForSelector('.dlg-card', { timeout: 10000 }).catch(() => {});
  await skipDialogue(page);
  await page.waitForSelector('.result-card');
  await page.getByRole('button', { name: /Continuar a aventura/ }).click();
  await page.waitForSelector('.hud-title:has-text("Reino dos Números")');
  await page.waitForTimeout(1500);

  // ---- Colheita ----
  await openMissionViaList(page, /A Colheita/);
  for (let round = 0; round < 4; round++) {
    await page.waitForSelector('.baskets');
    const prompt = await page.locator('.prompt').innerText();
    const m = prompt.match(/as (\d+) mangas pelos (\d+) cestos/)!;
    const items = +m[1];
    const k = +m[2];
    const each = Math.floor(items / k);
    if (round === 0) {
      // erro propositado: dar tudo a um cesto
      await page.locator('.basket-add').first().click();
      await page.getByRole('button', { name: 'Está justo!' }).click();
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${SHOTS}/13-colheita-erro.png` });
    }
    const have = (await page.locator('.basket-count').allInnerTexts()).map(Number);
    for (let b = 0; b < k; b++) {
      for (let i = have[b]; i < each; i++) await page.locator('.basket-add').nth(b).click();
    }
    if (round === 0) await page.screenshot({ path: `${SHOTS}/14-colheita-cestos.png` });
    await page.getByRole('button', { name: 'Está justo!' }).click();
    await page.waitForSelector('.next-btn, .dlg-card', { timeout: 15000 });
    if (round < 3) await page.locator('.next-btn').click();
  }
  await skipDialogue(page);
  await page.waitForSelector('.result-card');
  await page.waitForTimeout(2200);
  await page.screenshot({ path: `${SHOTS}/15-resultado-medalha.png` });
  await page.getByRole('button', { name: /Continuar a aventura/ }).click();
  await page.waitForSelector('.hud-title:has-text("Reino dos Números")');
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${SHOTS}/16-regiao-completa.png` });

  const save = await page.evaluate(() => JSON.parse(localStorage.getItem('aventura-descobridores:save')!));
  expect(save.missions['numeros-tambores'].done).toBe(true);
  expect(save.missions['numeros-mercado'].done).toBe(true);
  expect(save.inventory).toEqual(expect.arrayContaining(['tambor', 'cesto']));
  expect(errors).toEqual([]);
});
