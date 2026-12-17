import { chromium } from '@playwright/test';
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
for (const [n, vp, age] of [['A-tel', { width: 390, height: 844 }, 'A'], ['A-tel-h', { width: 844, height: 390 }, 'A'], ['B-tel', { width: 844, height: 390 }, 'B']]) {
  const ctx = await b.newContext({ viewport: vp, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await ctx.addInitScript((a) => localStorage.setItem('aventura-descobridores:save', JSON.stringify({ v: 2, profile: { name: 'Sol', age: a, avatar: { skin: 3, hairStyle: 3, hairColor: 0, outfit: 1, accessory: 1 } }, missions: {}, inventory: [], medals: [], skills: {}, stats: {}, arcade: {}, visited: ['intro', 'jardim', 'aviso-jardim', 'aviso-arena'], settings: { music: false, sfx: false, narration: false, bigText: false, pin: null } })), age);
  const p = await ctx.newPage();
  await p.goto(process.env.BASE_URL ?? 'https://domingossdias.github.io/aventura-dos-descobridores/');
  await p.waitForTimeout(800); console.log(n, 'título tem Jogos de ação:', await p.getByRole('button', { name: 'Jogos de ação' }).count());
  await p.locator('.title-screen .btn').first().click();
  await p.waitForSelector('.hud-top', { timeout: 40000 });
  await p.waitForTimeout(1500);
  const btn = p.getByRole('button', { name: 'Arena dos Desafios' });
  console.log(n, 'botão existe:', await btn.count(), 'visível:', await btn.isVisible().catch(() => false), JSON.stringify(await btn.boundingBox().catch(() => null)));
  await p.screenshot({ path: `test-results/shots/live-${n}.png` });
  await ctx.close();
}
await b.close();
