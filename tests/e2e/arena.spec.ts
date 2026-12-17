import { expect, Page, test } from '@playwright/test';

test.describe.configure({ mode: 'serial' });
test.use({ contextOptions: { reducedMotion: 'reduce' }, viewport: { width: 900, height: 480 } });

const AVATAR = { skin: 3, hairStyle: 3, hairColor: 0, outfit: 1, accessory: 1 };
type St = { mode: string; progress: number; goal: number; lives: number; over: boolean; hero: { cx: number; cy: number }; boss: null | { hp: number; options: { cx: number; cy: number; correct: boolean }[] }; ents: { cx: number; cy: number; good: boolean; hazard: boolean }[] };
const state = (page: Page) => page.evaluate(() => (window as unknown as { __arena: { state(): unknown } }).__arena.state()) as Promise<St>;

async function openArena(page: Page, mode: string, age: 'A' | 'B' | 'C' | 'D' = 'B', best = 0, level = 1) {
  await page.addInitScript(([a, m, best]) => localStorage.setItem('aventura-descobridores:save', JSON.stringify({
    v: 2, profile: { name: 'Sol', age: a, avatar: { skin: 3, hairStyle: 3, hairColor: 0, outfit: 1, accessory: 1 } }, missions: {}, inventory: [], medals: [], skills: {}, stats: {}, arcade: best ? { [m]: { best, stars: {} } } : {},
    visited: ['aviso-arena', 'intro', 'numeros', 'jardim', 'aviso-jardim'], settings: { music: false, sfx: false, narration: false, bigText: false, pin: null } })), [age, mode, best] as const);
  await page.goto('/?debug3d');
  await page.locator('.title-screen .btn').first().click();
  await page.waitForSelector('.hud-top', { timeout: 40000 });
  await page.getByRole('button', { name: 'Arena dos Desafios' }).click();
  await page.locator(`.arena-tab[data-mode="${mode}"]`).click();
  if (!best) await expect(page.locator('.arena-lv[data-level="2"]')).toBeDisabled(); // só o nível 1 está aberto
  await page.locator(`.arena-lv[data-level="${level}"]`).click();
  await page.locator('.start-level').click();
  await page.waitForFunction(() => !!(window as unknown as { __arena?: unknown }).__arena);
}

async function playUntilWin(page: Page, play: (s: St) => Promise<void>) {
  const t0 = Date.now();
  while (Date.now() - t0 < 100_000) {
    if (await page.locator('.arena-card .next-level').count()) return;
    const s = await state(page);
    if (!s.over) await play(s);
    await page.waitForTimeout(90);
  }
  throw new Error('o nível não foi vencido a tempo');
}

test('Zumbis de Números: tocar nos zumbis certos vence o nível, desbloqueia o seguinte e guarda estrelas', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openArena(page, 'zumbis');
  await page.screenshot({ path: 'test-results/shots/arena-zumbis.png' });
  await playUntilWin(page, async (s) => {
    const z = s.ents.find((e) => e.good);
    if (z) await page.mouse.click(z.cx, z.cy);
  });
  await page.screenshot({ path: 'test-results/shots/arena-zumbis-win.png' });
  const save = await page.evaluate(() => JSON.parse(localStorage.getItem('aventura-descobridores:save')!));
  expect(save.arcade.zumbis.best).toBe(1);
  expect(save.arcade.zumbis.stars[1]).toBeGreaterThanOrEqual(1);
  await page.getByRole('button', { name: 'Escolher nível' }).click();
  await expect(page.locator('.arena-lv[data-level="2"]')).toBeEnabled();
  expect(errors).toEqual([]);
});

test('Corrida dos Números: desviar-se dos números pedidos vence o nível', async ({ page }) => {
  await openArena(page, 'corrida');
  await page.screenshot({ path: 'test-results/shots/arena-corrida.png' });
  await playUntilWin(page, async (s) => {
    const ahead = s.ents.filter((e) => e.cx > s.hero.cx - 30);
    if (!ahead.length) return;
    const minX = Math.min(...ahead.map((e) => e.cx));
    const col = ahead.filter((e) => e.cx < minX + 30);
    const safe = col.find((e) => !e.hazard) ?? col[0];
    await page.mouse.click(safe.cx, safe.cy);
  });
});

test('Safari: descobrir os alvos vence; tocar em objetos errados tira vidas até «Quase!»', async ({ page }) => {
  await openArena(page, 'cacador');
  await page.screenshot({ path: 'test-results/shots/arena-safari.png' });
  await playUntilWin(page, async (s) => {
    const g = s.ents.find((e) => e.good);
    if (g) await page.mouse.click(g.cx, g.cy);
  });
  await page.getByRole('button', { name: 'Escolher nível' }).click();
  await page.locator('.arena-lv[data-level="2"]').click();
  await page.locator('.start-level').click();
  await page.waitForFunction(() => !!(window as unknown as { __arena?: { state(): { over: boolean } } }).__arena);
  for (let i = 0; i < 30 && !(await page.locator('.arena-card .retry').count()); i++) {
    const s = await state(page);
    const bad = s.ents.find((e) => !e.good);
    if (bad && !s.over) await page.mouse.click(bad.cx, bad.cy);
    await page.waitForTimeout(1500);
  }
  await expect(page.locator('.arena-card .retry')).toBeVisible();
  await page.screenshot({ path: 'test-results/shots/arena-quase.png' });
  void AVATAR;
});

test('perfil A (4–5 anos): a Arena também abre e o pedido tem imagem grande (sem ler)', async ({ page }) => {
  await openArena(page, 'cacador', 'A');
  await expect(page.locator('.arena-badge').first()).toBeVisible();
  await page.screenshot({ path: 'test-results/shots/arena-A.png' });
});

test('Caça aos Bichos: dispara nos bichos certos, ganha experiência e evolui', async ({ page }) => {
  await openArena(page, 'bichos', 'D');
  await page.screenshot({ path: 'test-results/shots/arena-bichos.png' });
  await playUntilWin(page, async (s) => {
    const z = s.ents.find((e) => e.good);
    if (z) await page.mouse.click(z.cx, z.cy);
  });
  await expect(page.locator('.arena-xp')).toContainText('experiência');
  const save = await page.evaluate(() => JSON.parse(localStorage.getItem('aventura-descobridores:save')!));
  expect(save.heroXp).toBeGreaterThan(0);
  expect(save.arcade.bichos.best).toBe(1);
});

test('Caça aos Bichos nível 5 (perfil D): bichos e depois o Rei dos Bichos com perguntas', async ({ page }) => {
  test.setTimeout(240_000);
  await openArena(page, 'bichos', 'D', 4, 5);
  let sawBoss = false;
  await playUntilWin(page, async (s) => {
    if (s.boss) {
      if (!sawBoss) await page.screenshot({ path: 'test-results/shots/arena-chefe.png' });
      sawBoss = true;
      const o = s.boss.options.find((x) => x.correct)!;
      await page.mouse.click(o.cx, o.cy);
      return;
    }
    const z = s.ents.find((e) => e.good);
    if (z) await page.mouse.click(z.cx, z.cy);
  });
  expect(sawBoss).toBe(true);
});
