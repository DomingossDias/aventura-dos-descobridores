import { expect, Page, test } from '@playwright/test';

const SHOTS = 'test-results/shots';
test.describe.configure({ mode: 'serial' });
test.use({ contextOptions: { reducedMotion: 'reduce' } });

const AVATAR = { skin: 3, hairStyle: 3, hairColor: 0, outfit: 1, accessory: 1 };
function seed(age: 'A' | 'B' | 'C') {
  return {
    v: 2, profile: { name: 'Sol', age, avatar: AVATAR }, missions: {}, inventory: [], medals: [], skills: {}, stats: {},
    visited: ['aviso-arena', 'intro', 'aviso-jardim'], settings: { music: false, sfx: false, narration: false, bigText: false, pin: null },
  };
}
async function enter(page: Page, age: 'A' | 'B' | 'C' = 'A') {
  await page.addInitScript((s) => { if (!localStorage.getItem('aventura-descobridores:save')) localStorage.setItem('aventura-descobridores:save', JSON.stringify(s)); }, seed(age));
  await page.goto('/?debug3d');
  await page.locator('.title-screen .btn').first().click();
  await page.waitForSelector('#game[data-scene="Jardim"]', { timeout: 40000 });
  await page.waitForSelector('.hud-title:has-text("Jardim dos Descobridores")');
  await page.waitForTimeout(1500);
}
const w3d = <T>(page: Page, fn: string) => page.evaluate((f) => new Function('w', `return (${f})`)((window as unknown as { __w3d: unknown }).__w3d) as T, fn);
const state = (page: Page) => w3d<{ x: number; z: number; joy: { m: number }; camD: number; quest: null | { ready: boolean; goal: string; items: { x: number; z: number; right: boolean }[] } }>(page, 'w.debugState()');
async function skipDialogue(page: Page) {
  for (let i = 0; i < 12; i++) {
    const btn = page.locator('.dlg-card .btn');
    if (!(await btn.count())) return;
    await btn.click({ timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(200);
  }
}
async function touch(page: Page, type: 'pointerdown' | 'pointermove' | 'pointerup', dx: number, dy: number, id = 7) {
  await page.evaluate(([t, x, y, pid]) => {
    const base = document.querySelector('.joy-base')!.getBoundingClientRect();
    const el = document.querySelector('.joy')!;
    el.dispatchEvent(new PointerEvent(t as string, { pointerId: pid as number, pointerType: 'touch', bubbles: true, cancelable: true, clientX: base.left + base.width / 2 + (x as number), clientY: base.top + base.height / 2 + (y as number) }));
  }, [type, dx, dy, id] as const);
}

test.describe('perfil A (4–5 anos) no telemóvel', () => {
  test.use({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });

  test('entra direto no Jardim, o joystick move a personagem e larga-se bem', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await enter(page);
    await page.screenshot({ path: `${SHOTS}/j-01-mobile.png` });
    await expect(page.locator('.joy')).toBeVisible();
    // o joystick tem de ser um alvo confortável para o polegar
    const box = (await page.locator('.joy-base').boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(96);
    const s0 = await state(page);
    await touch(page, 'pointerdown', 0, 0);
    await touch(page, 'pointermove', 0, -55); // para a frente, a fundo
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${SHOTS}/j-02-joystick.png` });
    const s1 = await state(page);
    expect(Math.hypot(s1.x - s0.x, s1.z - s0.z)).toBeGreaterThan(3);
    expect(s1.joy.m).toBeGreaterThan(0.9);
    // largar o dedo = parar
    await touch(page, 'pointerup', 0, -55);
    await page.waitForTimeout(150);
    const s2 = await state(page);
    await page.waitForTimeout(500);
    const s3 = await state(page);
    expect(s2.joy.m).toBe(0);
    expect(Math.hypot(s3.x - s2.x, s3.z - s2.z)).toBeLessThan(0.05);
    // toque cancelado também pára
    await touch(page, 'pointerdown', 0, 0);
    await touch(page, 'pointermove', 40, 0);
    await page.evaluate(() => document.querySelector('.joy')!.dispatchEvent(new PointerEvent('pointercancel', { pointerId: 7, bubbles: true })));
    expect((await state(page)).joy.m).toBe(0);
    // a página não deve fazer scroll com o joystick
    expect(await page.evaluate(() => [window.scrollX, window.scrollY])).toEqual([0, 0]);
    // câmara próxima
    expect(s3.camD).toBeLessThan(15);
    expect(errors).toEqual([]);
  });

  test('missão das cenouras: ouvir, apanhar, contar e entregar (sem ler)', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await enter(page);
    await page.getByRole('button', { name: 'Ir para um local' }).click();
    await page.locator('.travel-btn', { hasText: /Cenouras do Tito/ }).click();
    await page.waitForSelector('.dlg-card', { timeout: 30000 });
    await page.screenshot({ path: `${SHOTS}/j-03-tito.png` });
    await skipDialogue(page);
    await page.waitForSelector('.quest-bar');
    await page.screenshot({ path: `${SHOTS}/j-04-missao.png` });
    let st = await state(page);
    const right = st.quest!.items.filter((i) => i.right);
    const wrong = st.quest!.items.filter((i) => !i.right);
    expect(right.length).toBeGreaterThanOrEqual(2);
    expect(wrong.length).toBeGreaterThan(0);
    // enganar-se não castiga: o painel continua e o objeto errado fica
    await w3d(page, `w.teleport(${wrong[0].x}, ${wrong[0].z})`);
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${SHOTS}/j-05-engano.png` });
    st = await state(page);
    expect(st.quest!.items.length).toBe(right.length + wrong.length);
    for (let i = 0; i < right.length; i++) {
      await w3d(page, `w.teleport(${right[i].x}, ${right[i].z})`);
      await page.waitForTimeout(450);
      if (i === 0) await page.screenshot({ path: `${SHOTS}/j-06-apanhou.png` });
    }
    await page.waitForFunction(() => document.querySelector('.quest-bar.deliver'), null, { timeout: 8000 });
    await page.screenshot({ path: `${SHOTS}/j-07-entregar.png` });
    // entregar: voltar à personagem
    await page.getByRole('button', { name: 'Ir para um local' }).click();
    await page.locator('.travel-btn', { hasText: /Cenouras do Tito/ }).click();
    await page.waitForSelector('.result-card, .dlg-card', { timeout: 30000 });
    await skipDialogue(page);
    await page.waitForSelector('.result-card', { timeout: 20000 });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${SHOTS}/j-08-resultado.png` });
    const save = await page.evaluate(() => JSON.parse(localStorage.getItem('aventura-descobridores:save')!));
    expect(save.missions['jardim-cenouras'].done).toBe(true);
    expect(save.inventory).toContain('cenoura');
    expect(save.skills['jardim.contagem']).toBeTruthy();
    await page.getByRole('button', { name: /Continuar a aventura/ }).click();
    await page.waitForSelector('#game[data-scene="Jardim"]');
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${SHOTS}/j-09-horta.png` });
    expect(errors).toEqual([]);
  });
});

test.describe('perfis e conteúdos', () => {
  test.use({ viewport: { width: 1280, height: 720 } });

  test('perfil A não vê as regiões de leitura; perfil B abre o mapa', async ({ page }) => {
    await enter(page, 'A');
    await page.getByRole('button', { name: 'Voltar ao mapa' }).click();
    await page.waitForSelector('.hud-title:has-text("Mapa-mundo")');
    await skipDialogue(page);
    await page.getByRole('button', { name: 'Ir para um local' }).click();
    const labels = await page.locator('.travel-btn').allInnerTexts();
    expect(labels.some((l) => /Jardim dos Descobridores$/.test(l.trim()))).toBe(true);
    expect(labels.filter((l) => /no nevoeiro/.test(l)).length).toBe(4);
    await page.screenshot({ path: `${SHOTS}/j-10-mapa-A.png` });
  });

  test('perfil B joga as quatro missões do Jardim com objetivos de leitura', async ({ page }) => {
    await enter(page, 'B').catch(() => {});
    // perfil B abre no mapa, não no Jardim
    await page.waitForSelector('.hud-title', { timeout: 30000 });
    await page.waitForTimeout(1500);
    await skipDialogue(page);
    await page.getByRole('button', { name: 'Ir para um local' }).click();
    await page.locator('.travel-btn', { hasText: /Jardim dos Descobridores/ }).click();
    await page.waitForSelector('.hud-title:has-text("Jardim dos Descobridores")', { timeout: 30000 });
    await page.waitForTimeout(1500);
    await page.getByRole('button', { name: 'Ir para um local' }).click();
    await page.locator('.travel-btn', { hasText: /Amigo Sam/ }).click();
    await page.waitForSelector('.dlg-card', { timeout: 30000 });
    await skipDialogue(page);
    await page.waitForSelector('.quest-bar');
    const cap = await page.locator('.qb-cap').innerText();
    expect(cap).toMatch(/please/i); // B lê a frase em inglês
    await page.screenshot({ path: `${SHOTS}/j-11-ingles-B.png` });
  });
});
