import { expect, Page, test } from '@playwright/test';
import { CHOICES, STORIES, WORDS } from '../../src/missions/content/palavras-data';

const SHOTS = 'test-results/shots';
test.describe.configure({ mode: 'serial' });
test.use({ contextOptions: { reducedMotion: 'reduce' } });

function seed(doneNumeros: string[]) {
  return {
    v: 1,
    profile: { name: 'Sol', age: 'A', avatar: { skin: 3, hairStyle: 3, hairColor: 0, outfit: 1, accessory: 1 } },
    missions: Object.fromEntries(doneNumeros.map((id) => [id, { done: true, stars: 3, attempts: 1 }])),
    inventory: [], medals: [], skills: {}, stats: {}, visited: ['aviso-arena', 'intro', 'numeros'],
    settings: { music: false, sfx: false, narration: false, bigText: false, pin: null },
  };
}
async function start(page: Page, done: string[]) {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.addInitScript((s) => { if (!localStorage.getItem('aventura-descobridores:save')) localStorage.setItem('aventura-descobridores:save', JSON.stringify(s)); }, seed(done));
  await page.goto('/');
  await page.locator('.title-screen .btn').first().click();
  await page.waitForSelector('.hud-title', { timeout: 30000 });
}
async function skipDialogue(page: Page) {
  for (let i = 0; i < 12; i++) {
    const btn = page.locator('.dlg-card .btn');
    if (!(await btn.count())) return;
    await btn.click({ timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(200);
  }
}
async function openFromList(page: Page, name: RegExp) {
  await page.getByRole('button', { name: 'Ir para um local' }).click();
  await page.locator('.travel-btn', { hasText: name }).click();
}
async function openMission(page: Page, name: RegExp) {
  await openFromList(page, name);
  await page.waitForSelector('.dlg-card', { timeout: 25000 });
  await skipDialogue(page);
  await page.waitForSelector('.mission-screen');
}
async function nextOrEnd(page: Page, round: number) {
  await page.waitForSelector('.next-btn, .dlg-card', { timeout: 20000 });
  if (round < 3) await page.locator('.next-btn').click();
}
async function finishMission(page: Page) {
  await skipDialogue(page);
  await page.waitForSelector('.result-card', { timeout: 15000 });
  await page.waitForTimeout(1800);
}
async function backToRegion(page: Page) {
  await page.getByRole('button', { name: /Continuar a aventura/ }).click();
  await page.waitForSelector('.hud-title:has-text("Floresta das Palavras")');
  await page.waitForTimeout(1800);
}

test('a Floresta das Palavras só abre depois de 2 missões dos Números', async ({ page }) => {
  await start(page, ['numeros-ponte']);
  await page.waitForTimeout(1500);
  await openFromList(page, /Floresta das Palavras \(no nevoeiro\)/);
  await page.waitForSelector('.dlg-card', { timeout: 20000 });
  let txt = '';
  for (let i = 0; i < 8 && !/Já fizeste 1/.test(txt); i++) {
    await page.waitForTimeout(700);
    txt = await page.locator('.dlg-card').innerText();
    if (!/Já fizeste 1/.test(txt)) await page.locator('.dlg-card .btn').click({ timeout: 3000 }).catch(() => {});
  }
  expect(txt).toMatch(/2 missões do Reino dos Números. Já fizeste 1/);
  await page.screenshot({ path: `${SHOTS}/p-00-bloqueada.png` });
});

test('Floresta das Palavras: abre, 3 missões jogáveis e medalha', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, ['numeros-ponte', 'numeros-tambores']);
  await page.waitForSelector('.dlg-card', { timeout: 20000 }); // aviso da Tuka: a floresta abriu
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${SHOTS}/p-01-mapa-aberto.png` });
  await skipDialogue(page);
  await openFromList(page, /Floresta das Palavras/);
  await page.waitForSelector('.hud-title:has-text("Floresta das Palavras")', { timeout: 20000 });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${SHOTS}/p-02-floresta.png` });

  // ---- As Letras Fugitivas ----
  await openMission(page, /Letras Fugitivas/);
  for (let round = 0; round < 4; round++) {
    await page.waitForSelector('.word-clue');
    const raw = (await page.locator('.word-clue').innerText()).split('\n').slice(1).join(' ').trim();
    const item = WORDS.find((w) => w.clue === raw)!;
    expect(item, `pista desconhecida: ${raw}`).toBeTruthy();
    const slots = page.locator('.syl-slot');
    const clickChip = async (syl: string) => page.locator(`.syl-chip[data-syl="${syl}"]:not(:disabled)`).first().click();
    if (round === 0) {
      await page.screenshot({ path: `${SHOTS}/p-03-silabas.png` });
      // erro propositado: troca as duas primeiras sílabas (se forem diferentes)
      if (item.syllables[0] !== item.syllables[1]) {
        const wrong = [item.syllables[1], item.syllables[0], ...item.syllables.slice(2)];
        for (const s of wrong) await clickChip(s);
        await page.waitForTimeout(250);
        await page.screenshot({ path: `${SHOTS}/p-04-silabas-erro.png` });
        await page.waitForTimeout(900);
      }
    }
    for (let i = 0; i < item.syllables.length; i++) {
      if (await slots.nth(i).evaluate((el) => el.classList.contains('locked') || el.classList.contains('right'))) continue;
      if ((await slots.nth(i).innerText()).trim() === item.syllables[i]) continue;
      await clickChip(item.syllables[i]);
    }
    await nextOrEnd(page, round);
  }
  await finishMission(page);
  await page.screenshot({ path: `${SHOTS}/p-05-resultado.png` });
  await backToRegion(page);

  // ---- A História Desarrumada ----
  await openMission(page, /História Desarrumada/);
  for (let round = 0; round < 4; round++) {
    await page.waitForSelector('.story-pool .story-card');
    const lines = await page.locator('.story-pool .story-card').evaluateAll((els) => els.map((e) => e.getAttribute('data-line')!));
    const story = STORIES.find((s) => s.lines.length === lines.length && s.lines.every((l) => lines.includes(l)))!;
    expect(story, `história desconhecida: ${lines[0]}`).toBeTruthy();
    if (round === 0) {
      await page.screenshot({ path: `${SHOTS}/p-06-historia.png` });
      for (const l of [...story.lines].reverse()) await page.locator(`.story-pool .story-card[data-line="${l.replace(/"/g, '\\"')}"]:not(:disabled)`).click();
      await page.getByRole('button', { name: 'Está pronta!' }).click();
      await page.waitForTimeout(350);
      await page.screenshot({ path: `${SHOTS}/p-07-historia-erro.png` });
      while (await page.locator('.story-card.in').count()) await page.locator('.story-card.in').first().click();
    }
    for (const l of story.lines) await page.locator(`.story-pool .story-card[data-line="${l.replace(/"/g, '\\"')}"]:not(:disabled)`).click();
    await page.getByRole('button', { name: 'Está pronta!' }).click();
    await nextOrEnd(page, round);
  }
  await finishMission(page);
  await backToRegion(page);

  // ---- A Lupa dos Erros ----
  await openMission(page, /Lupa dos Erros/);
  for (let round = 0; round < 4; round++) {
    await page.waitForSelector('.choice');
    const prompt = (await page.locator('.big-prompt').innerText()).trim();
    const opts = await page.locator('.choice').evaluateAll((els) => els.map((e) => e.getAttribute('data-opt')!));
    const item = CHOICES.find((c) => c.prompt === prompt && opts.includes(c.right) && opts.length === 1 + c.wrong.length && c.wrong.every((w) => opts.includes(w)))!;
    expect(item, `pergunta desconhecida: ${prompt}`).toBeTruthy();
    if (round === 0) {
      await page.screenshot({ path: `${SHOTS}/p-08-lupa.png` });
      await page.locator(`.choice[data-opt="${item.wrong[0].replace(/"/g, '\\"')}"]`).click();
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${SHOTS}/p-09-lupa-erro.png` });
    }
    await page.locator(`.choice[data-opt="${item.right.replace(/"/g, '\\"')}"]`).click();
    await nextOrEnd(page, round);
  }
  await skipDialogue(page);
  await page.waitForSelector('.result-card');
  await page.waitForTimeout(2200);
  await page.screenshot({ path: `${SHOTS}/p-10-medalha.png` });
  await backToRegion(page);
  await page.screenshot({ path: `${SHOTS}/p-11-floresta-completa.png` });

  const save = await page.evaluate(() => JSON.parse(localStorage.getItem('aventura-descobridores:save')!));
  for (const id of ['palavras-silabas', 'palavras-historia', 'palavras-erros']) expect(save.missions[id].done).toBe(true);
  expect(save.inventory).toEqual(expect.arrayContaining(['livro', 'pena', 'lupa']));
  expect(save.medals).toContain('medalha-palavras');
  expect(Object.keys(save.skills)).toEqual(expect.arrayContaining(['palavras.silabas', 'palavras.historia', 'palavras.ortografia']));
  expect(errors).toEqual([]);
});
