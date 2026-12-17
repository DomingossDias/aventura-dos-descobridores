import { expect, Page, test } from '@playwright/test';
import { CICLOS, CIENCIA_CHOICES, SORT_TOPICS } from '../../src/missions/content/ciencia-data';
import { BUDGET_SCENARIOS, CONFLITOS_CHOICES, DECISOES_TOPICS } from '../../src/missions/content/decisoes-data';

const SHOTS = 'test-results/shots';
test.describe.configure({ mode: 'serial' });
test.use({ contextOptions: { reducedMotion: 'reduce' } });

const done = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, { done: true, stars: 3, attempts: 1 }]));
function seed(ids: string[], visited: string[]) {
  return {
    v: 1,
    profile: { name: 'Sol', age: 'A', avatar: { skin: 3, hairStyle: 3, hairColor: 0, outfit: 1, accessory: 1 } },
    missions: done(ids), inventory: [], medals: [], skills: {}, stats: {}, visited: ['aviso-arena', 'intro', 'numeros', 'palavras', ...visited],
    settings: { music: false, sfx: false, narration: false, bigText: false, pin: null },
  };
}
async function start(page: Page, ids: string[], visited: string[] = ['aviso-palavras']) {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.addInitScript((s) => { if (!localStorage.getItem('aventura-descobridores:save')) localStorage.setItem('aventura-descobridores:save', JSON.stringify(s)); }, seed(ids, visited));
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
async function nextOrEnd(page: Page, round: number, rounds: number) {
  await page.waitForSelector('.next-btn, .dlg-card', { timeout: 20000 });
  if (round < rounds - 1) await page.locator('.next-btn').click();
}
async function finishMission(page: Page) {
  await skipDialogue(page);
  await page.waitForSelector('.result-card', { timeout: 15000 });
  await page.waitForTimeout(1800);
}
async function back(page: Page, title: string) {
  await page.getByRole('button', { name: /Continuar a aventura/ }).click();
  await page.waitForSelector(`.hud-title:has-text("${title}")`);
  await page.waitForTimeout(1500);
}
const q = (s: string) => s.replace(/"/g, '\\"');

async function playChoice(page: Page, bank: { prompt: string; right: string; wrong: string[] }[], rounds: number, shot?: string) {
  for (let round = 0; round < rounds; round++) {
    await page.waitForSelector('.choice');
    const prompt = (await page.locator('.big-prompt').innerText()).trim();
    const opts = await page.locator('.choice').evaluateAll((els) => els.map((e) => e.getAttribute('data-opt')!));
    const item = bank.find((c) => c.prompt === prompt && opts.includes(c.right) && c.wrong.every((w) => opts.includes(w)))!;
    expect(item, `pergunta desconhecida: ${prompt}`).toBeTruthy();
    if (round === 0 && shot) {
      await page.screenshot({ path: `${SHOTS}/${shot}.png` });
      await page.locator(`.choice[data-opt="${q(item.wrong[0])}"]`).click();
      await page.waitForTimeout(300);
    }
    await page.locator(`.choice[data-opt="${q(item.right)}"]`).click();
    await nextOrEnd(page, round, rounds);
  }
}
async function playClassify(page: Page, topics: typeof SORT_TOPICS, rounds: number, shot: string) {
  for (let round = 0; round < rounds; round++) {
    await page.waitForSelector('.sort-card');
    const title = ((await page.locator('.prompt small').textContent()) ?? '').trim();
    const topic = topics.find((t) => t.title === title)!;
    expect(topic, `tema desconhecido: ${title}`).toBeTruthy();
    for (let i = 0; i < 5; i++) {
      const text = (await page.locator('.sort-card').innerText()).trim();
      const g = topic.a.includes(text) ? 0 : 1;
      expect(topic.a.includes(text) || topic.b.includes(text), `cartão desconhecido: ${text}`).toBe(true);
      if (round === 0 && i === 0) {
        await page.screenshot({ path: `${SHOTS}/${shot}.png` });
        await page.locator(`.sort-bin-${1 - g}`).click(); // erro propositado
        await page.waitForTimeout(250);
      }
      await page.locator(`.sort-bin-${g}`).click();
      await page.waitForTimeout(i < 4 ? 800 : 200);
    }
    await nextOrEnd(page, round, rounds);
  }
}

test('Vale da Ciência: abre com 2 missões das Palavras, 3 missões e medalha', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, ['numeros-ponte', 'numeros-tambores', 'palavras-silabas', 'palavras-historia']);
  await page.waitForSelector('.dlg-card', { timeout: 20000 }); // aviso da Tuka
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${SHOTS}/c-01-mapa.png` });
  await skipDialogue(page);
  await openFromList(page, /Vale da Ciência/);
  await page.waitForSelector('.hud-title:has-text("Vale da Ciência")', { timeout: 20000 });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${SHOTS}/c-02-vale.png` });

  await openMission(page, /Laboratório Verde/);
  await playChoice(page, CIENCIA_CHOICES, 4, 'c-03-laboratorio');
  await finishMission(page);
  await back(page, 'Vale da Ciência');

  await openMission(page, /Animais do Vale/);
  await playClassify(page, SORT_TOPICS, 3, 'c-04-animais');
  await finishMission(page);
  await back(page, 'Vale da Ciência');

  await openMission(page, /Ciclos da Natureza/);
  for (let round = 0; round < 4; round++) {
    await page.waitForSelector('.story-pool .story-card');
    const lines = await page.locator('.story-pool .story-card').evaluateAll((els) => els.map((e) => e.getAttribute('data-line')!));
    const story = CICLOS.find((s) => s.lines.length === lines.length && s.lines.every((l) => lines.includes(l)))!;
    expect(story, `ciclo desconhecido: ${lines[0]}`).toBeTruthy();
    if (round === 0) await page.screenshot({ path: `${SHOTS}/c-05-ciclos.png` });
    for (const l of story.lines) await page.locator(`.story-pool .story-card[data-line="${q(l)}"]:not(:disabled)`).click();
    await page.getByRole('button', { name: 'Está pronta!' }).click();
    await nextOrEnd(page, round, 4);
  }
  await finishMission(page);
  await page.screenshot({ path: `${SHOTS}/c-06-medalha.png` });
  await back(page, 'Vale da Ciência');
  await page.screenshot({ path: `${SHOTS}/c-07-vale-completo.png` });

  const save = await page.evaluate(() => JSON.parse(localStorage.getItem('aventura-descobridores:save')!));
  expect(save.inventory).toEqual(expect.arrayContaining(['broto', 'binoculos', 'frasco']));
  expect(save.medals).toContain('medalha-ciencia');
  expect(Object.keys(save.skills)).toEqual(expect.arrayContaining(['ciencia.natureza', 'ciencia.animais', 'ciencia.ciclos']));
  expect(errors).toEqual([]);
});

test('a Cidade das Decisões só abre depois de 2 missões da Ciência', async ({ page }) => {
  await start(page, ['numeros-ponte', 'palavras-silabas', 'palavras-historia', 'ciencia-plantas'], ['aviso-palavras', 'aviso-ciencia']);
  await page.waitForTimeout(1500);
  await openFromList(page, /Cidade das Decisões \(no nevoeiro\)/);
  await page.waitForSelector('.dlg-card', { timeout: 20000 });
  let txt = '';
  for (let i = 0; i < 8 && !/Já fizeste 1/.test(txt); i++) {
    await page.waitForTimeout(700);
    txt = await page.locator('.dlg-card').innerText();
    if (!/Já fizeste 1/.test(txt)) await page.locator('.dlg-card .btn').click({ timeout: 3000 }).catch(() => {});
  }
  expect(txt).toMatch(/2 missões do Vale da Ciência. Já fizeste 1/);
});

test('Cidade das Decisões: abre, 3 missões jogáveis e medalha', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, ['numeros-ponte', 'palavras-silabas', 'palavras-historia', 'ciencia-plantas', 'ciencia-animais'], ['aviso-palavras', 'aviso-ciencia']);
  await page.waitForSelector('.dlg-card', { timeout: 20000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${SHOTS}/d-01-mapa.png` });
  await skipDialogue(page);
  await openFromList(page, /Cidade das Decisões/);
  await page.waitForSelector('.hud-title:has-text("Cidade das Decisões")', { timeout: 20000 });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${SHOTS}/d-02-cidade.png` });

  // ---- O Orçamento da Aldeia ----
  await openMission(page, /Orçamento da Aldeia/);
  for (let round = 0; round < 3; round++) {
    await page.waitForSelector('.shop-item');
    const title = ((await page.locator('.prompt small').textContent()) ?? '').trim();
    const sc = BUDGET_SCENARIOS.find((s) => s.title === title)!;
    expect(sc, `cenário desconhecido: ${title}`).toBeTruthy();
    const names = await page.locator('.shop-item').evaluateAll((els) => els.map((e) => e.getAttribute('data-item')!));
    const wantName = names.find((n) => sc.wants.some((w) => w.name === n))!;
    if (round === 0) {
      await page.screenshot({ path: `${SHOTS}/d-03-orcamento.png` });
      // erro propositado: comprar só um extra e fechar
      await page.locator(`.shop-item[data-item="${q(wantName)}"]`).click();
      await page.getByRole('button', { name: 'Fechar a compra' }).click();
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${SHOTS}/d-04-orcamento-erro.png` });
      await page.locator(`.shop-item[data-item="${q(wantName)}"]`).click();
    }
    for (const n of sc.needs) await page.locator(`.shop-item[data-item="${q(n.name)}"]`).click();
    await page.getByRole('button', { name: 'Fechar a compra' }).click();
    await nextOrEnd(page, round, 3);
  }
  await finishMission(page);
  await back(page, 'Cidade das Decisões');

  // ---- Preciso ou Quero? ----
  await openMission(page, /Preciso ou Quero/);
  await playClassify(page, DECISOES_TOPICS, 3, 'd-05-classificar');
  await finishMission(page);
  await back(page, 'Cidade das Decisões');

  // ---- O Tribunal dos Amigos ----
  await openMission(page, /Tribunal dos Amigos/);
  await playChoice(page, CONFLITOS_CHOICES, 4, 'd-06-tribunal');
  await finishMission(page);
  await page.screenshot({ path: `${SHOTS}/d-07-medalha.png` });
  await back(page, 'Cidade das Decisões');
  await page.screenshot({ path: `${SHOTS}/d-08-cidade-completa.png` });

  const save = await page.evaluate(() => JSON.parse(localStorage.getItem('aventura-descobridores:save')!));
  expect(save.inventory).toEqual(expect.arrayContaining(['moeda', 'mealheiro', 'coracao']));
  expect(save.medals).toContain('medalha-decisoes');
  expect(Object.keys(save.skills)).toEqual(expect.arrayContaining(['decisoes.orcamento', 'decisoes.necessidades', 'decisoes.conviver']));
  expect(errors).toEqual([]);
});
