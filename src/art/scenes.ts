import { makeRng } from '../core/rng';

const W = 1280;
const H = 720;
const svg = (body: string, w = W, h = H) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;

/** Contorno ondulado como path fechado até ao fundo. */
function ridge(baseY: number, amp: number, freq: number, phase: number, fill: string, bottom = H, extra = ''): string {
  let d = `M0 ${bottom} L0 ${baseY + Math.sin(phase) * amp}`;
  for (let x = 0; x <= W + 20; x += 20) {
    const y = baseY + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 2.3 + phase * 1.7) * amp * 0.35;
    d += ` L${x} ${y.toFixed(1)}`;
  }
  d += ` L${W} ${bottom}Z`;
  return `<path d="${d}" fill="${fill}" ${extra}/>`;
}

function cloud(x: number, y: number, s = 1, o = 0.95): string {
  return `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><ellipse cx="0" cy="12" rx="70" ry="22" fill="#fff"/><circle cx="-26" cy="-2" r="26" fill="#fff"/><circle cx="12" cy="-12" r="34" fill="#fff"/><circle cx="44" cy="2" r="22" fill="#fff"/><ellipse cx="0" cy="22" rx="66" ry="10" fill="#dff1ff" opacity=".7"/></g>`;
}

function baobab(x: number, y: number, s = 1, leaf = '#3f9b4a', leaf2 = '#58b85d'): string {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="2" rx="110" ry="16" fill="#1b2a41" opacity=".18"/>
    <path d="M-52 0 Q-34 -60 -30 -150 Q-28 -190 -46 -212 L-18 -200 L-6 -226 L12 -202 L40 -214 Q28 -186 30 -150 Q36 -60 54 0Q0 14 -52 0Z" fill="#9a6a3d"/>
    <path d="M-52 0 Q-34 -60 -30 -150 Q-28 -190 -46 -212 L-34 -208 Q-40 -170 -38 -140 Q-40 -60 -62 -2Z" fill="#7d5230"/>
    <path d="M10 -20 Q22 -90 18 -160" stroke="#b78552" stroke-width="7" fill="none" stroke-linecap="round" opacity=".6"/>
    <path d="M-46 -212 Q-80 -236 -96 -270M12 -202 Q10 -250 -4 -280M40 -214 Q82 -236 100 -272M-18 -200 Q-52 -250 -44 -284" stroke="#7d5230" stroke-width="10" fill="none" stroke-linecap="round"/>
    <g fill="${leaf}"><circle cx="-100" cy="-282" r="38"/><circle cx="-56" cy="-296" r="42"/><circle cx="-2" cy="-300" r="46"/><circle cx="52" cy="-290" r="40"/><circle cx="102" cy="-282" r="36"/></g>
    <g fill="${leaf2}"><circle cx="-96" cy="-296" r="24"/><circle cx="-50" cy="-312" r="26"/><circle cx="4" cy="-318" r="28"/><circle cx="54" cy="-306" r="24"/><circle cx="98" cy="-296" r="20"/></g>
  </g>`;
}

function acacia(x: number, y: number, s = 1): string {
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="2" rx="40" ry="7" fill="#1b2a41" opacity=".15"/>
    <path d="M-4 0 Q-6 -50 -22 -86 M4 0 Q6 -40 4 -76 M0 -50 Q20 -70 34 -92" stroke="#6b4a2a" stroke-width="7" fill="none" stroke-linecap="round"/>
    <ellipse cx="0" cy="-100" rx="68" ry="20" fill="#4aa655"/><ellipse cx="-6" cy="-106" rx="52" ry="14" fill="#63bf6a"/></g>`;
}

function hut(x: number, y: number, s = 1, wall = '#e2a46a', roof = '#b9833f'): string {
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="2" rx="62" ry="9" fill="#1b2a41" opacity=".18"/>
    <path d="M-48 0 V-46 Q0 -34 48 -46 V0Q0 10 -48 0Z" fill="${wall}"/><path d="M-48 -46 Q0 -34 48 -46 V-38 Q0 -26 -48 -38Z" fill="#00000012"/>
    <path d="M-62 -42 L0 -104 L62 -42 Q0 -30 -62 -42Z" fill="${roof}"/>
    <path d="M-40 -48 L-4 -92M-18 -44 L10 -96M6 -42 L20 -88M30 -44 L34 -78" stroke="#00000030" stroke-width="3" fill="none"/>
    <path d="M-12 0 V-26 Q0 -38 12 -26 V0Q0 4 -12 0Z" fill="#5a3a1f"/></g>`;
}

function grass(rng: () => number, n: number, y0: number, y1: number, c1: string, c2: string, x0 = 0, x1 = W): string {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + rng() * (x1 - x0);
    const y = y0 + rng() * (y1 - y0);
    const k = 0.7 + ((y - y0) / (y1 - y0 + 1)) * 0.9;
    s += `<path d="M${x} ${y} q-3 -${12 * k} -7 -${16 * k} M${x} ${y} q1 -${14 * k} 0 -${20 * k} M${x} ${y} q4 -${10 * k} 8 -${15 * k}" stroke="${i % 2 ? c1 : c2}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  }
  return s;
}

function flowers(rng: () => number, n: number, y0: number, y1: number, x0 = 0, x1 = W): string {
  const cols = ['#ff7a8a', '#ffd166', '#ffffff', '#c3a6ff'];
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + rng() * (x1 - x0);
    const y = y0 + rng() * (y1 - y0);
    const c = cols[i % cols.length];
    s += `<g transform="translate(${x} ${y})"><path d="M0 0 V10" stroke="#3a8a46" stroke-width="2"/><circle cx="-3" cy="-1" r="3" fill="${c}"/><circle cx="3" cy="-1" r="3" fill="${c}"/><circle cx="0" cy="-4" r="3" fill="${c}"/><circle cx="0" cy="1" r="3" fill="${c}"/><circle cx="0" cy="-1" r="2" fill="#ffb703"/></g>`;
  }
  return s;
}

function sun(x: number, y: number, r: number): string {
  let rays = '';
  for (let i = 0; i < 14; i++) {
    rays += `<path d="M${x} ${y - r - 22} l10 -34 l10 34z" fill="#fff3b0" opacity=".55" transform="rotate(${(i * 360) / 14} ${x} ${y})" />`;
  }
  return `<circle cx="${x}" cy="${y}" r="${r * 3}" fill="url(#sunGlow)"/>${rays}<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd23f"/><circle cx="${x}" cy="${y}" r="${r * 0.82}" fill="#ffe27a"/>`;
}

const SUN_DEF = `<radialGradient id="sunGlow"><stop offset="0" stop-color="#fff3b0" stop-opacity=".85"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></radialGradient>`;

/* ------------------------- ECRÃ INICIAL ------------------------- */
export function titleSceneSVG(): string {
  const r = makeRng(11);
  return svg(`
  <defs>${SUN_DEF}
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4cc9f0"/><stop offset=".55" stop-color="#9be7ff"/><stop offset="1" stop-color="#ffe9b0"/></linearGradient>
    <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ed26b"/><stop offset="1" stop-color="#3f9d4f"/></linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  ${sun(300, 190, 62)}
  ${cloud(160, 110, 1.1)}${cloud(620, 70, 0.9, 0.9)}${cloud(980, 150, 1.25)}${cloud(1180, 60, 0.7, 0.85)}
  ${ridge(430, 26, 0.006, 0.6, '#b4e5c0')}
  ${ridge(470, 22, 0.008, 2.1, '#8dd6a1')}
  ${acacia(540, 470, 0.7)}${acacia(740, 478, 0.55)}
  ${ridge(520, 20, 0.007, 4, '#65bd6f')}
  ${hut(210, 540, 0.9)}${hut(330, 556, 0.7, '#e8b27c', '#a9743a')}
  ${baobab(1010, 590, 1.35)}
  ${ridge(600, 16, 0.009, 1.2, 'url(#g1)')}
  ${grass(r, 90, 590, 710, '#2f8a43', '#53b25a')}
  ${flowers(r, 26, 610, 705)}
  `);
}

/* ------------------------- MAPA-MUNDO ------------------------- */
export const WORLD_SPOTS = {
  centro: { x: 640, y: 380 },
  numeros: { x: 340, y: 520 },
  palavras: { x: 330, y: 240 },
  ciencia: { x: 940, y: 235 },
  decisoes: { x: 950, y: 520 },
} as const;

function islandPath(): string {
  const pts: string[] = [];
  const n = 72;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const wob = 1 + 0.07 * Math.sin(a * 5 + 1) + 0.05 * Math.sin(a * 9 + 2) + 0.03 * Math.sin(a * 3);
    const x = 640 + Math.cos(a) * 560 * wob;
    const y = 395 + Math.sin(a) * 310 * wob;
    pts.push(`${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(' ') + 'Z';
}

function roundTree(x: number, y: number, s: number, c: string, c2: string): string {
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="3" cy="16" rx="18" ry="7" fill="#1b2a41" opacity=".2"/><rect x="-3" y="4" width="6" height="12" fill="#7a5230"/><circle cx="0" cy="-4" r="17" fill="${c}"/><circle cx="-5" cy="-9" r="9" fill="${c2}" opacity=".7"/></g>`;
}

export function worldMapSVG(): string {
  const r = makeRng(5);
  const isl = islandPath();
  let waves = '';
  for (let i = 0; i < 40; i++) {
    const x = r() * W;
    const y = r() * H;
    waves += `<path d="M${x} ${y} q10 -8 20 0 t20 0" stroke="#fff" stroke-width="3" fill="none" opacity=".35" stroke-linecap="round"/>`;
  }
  // florestas
  let forest = '';
  for (let i = 0; i < 34; i++) forest += roundTree(160 + r() * 360, 150 + r() * 200, 0.9 + r() * 0.6, '#2f8f4e', '#4fb56a');
  // casas da cidade
  let city = '';
  const cols = ['#ef8354', '#f4b860', '#e07a5f', '#f2cc8f'];
  for (let i = 0; i < 9; i++) {
    const x = 840 + (i % 3) * 70 + (r() - 0.5) * 12;
    const y = 450 + Math.floor(i / 3) * 56 + (r() - 0.5) * 8;
    const c = cols[i % 4];
    city += `<g transform="translate(${x} ${y})"><ellipse cx="2" cy="26" rx="26" ry="6" fill="#1b2a41" opacity=".2"/><rect x="-22" y="-8" width="44" height="34" fill="${c}"/><path d="M-27 -8 L0 -30 L27 -8Z" fill="#b5483a"/><rect x="-5" y="8" width="10" height="18" fill="#5a3a1f"/><rect x="-17" y="0" width="9" height="9" fill="#ffe9a8"/><rect x="8" y="0" width="9" height="9" fill="#ffe9a8"/></g>`;
  }
  // montanhas da ciência
  const mtn = `<path d="M860 300 L920 190 L960 250 L1010 170 L1080 300Z" fill="#8b9bb4"/><path d="M920 190 L897 228 L915 222 L930 240 L944 222 L960 250 L920 190Z" fill="#fff" opacity=".9"/><path d="M1010 170 L985 212 L1004 206 L1020 224 L1034 208 L1058 244Z" fill="#fff" opacity=".9"/>`;
  const lake = `<ellipse cx="1030" cy="330" rx="86" ry="42" fill="#4cc9f0"/><ellipse cx="1030" cy="326" rx="70" ry="30" fill="#7adcf7"/><path d="M1000 322 q10 -6 20 0 t20 0" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>`;
  // celeiros/baobás e aldeia dos números
  const nums = `${hut(220, 590, 0.55)}${hut(300, 620, 0.5, '#e8b27c', '#a9743a')}${baobab(150, 620, 0.5)}${acacia(440, 590, 0.55)}${acacia(520, 560, 0.45)}`;
  // trilhos
  const trail = (x2: number, y2: number) =>
    `<path d="M640 380 Q${(640 + x2) / 2 + 10} ${(380 + y2) / 2 - 30} ${x2} ${y2}" stroke="#f4e2b0" stroke-width="22" fill="none" stroke-linecap="round" opacity=".95"/><path d="M640 380 Q${(640 + x2) / 2 + 10} ${(380 + y2) / 2 - 30} ${x2} ${y2}" stroke="#d9bd7e" stroke-width="3" stroke-dasharray="3 14" fill="none" stroke-linecap="round"/>`;
  return svg(`
  <defs>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5dd2f5"/><stop offset="1" stop-color="#3a86ff"/></linearGradient>
    <radialGradient id="rN" cx="26%" cy="72%" r="30%"><stop offset="0" stop-color="#e8c64f"/><stop offset="1" stop-color="#e8c64f" stop-opacity="0"/></radialGradient>
    <radialGradient id="rP" cx="26%" cy="30%" r="30%"><stop offset="0" stop-color="#1f8a56"/><stop offset="1" stop-color="#1f8a56" stop-opacity="0"/></radialGradient>
    <radialGradient id="rC" cx="74%" cy="30%" r="30%"><stop offset="0" stop-color="#6ec7d9"/><stop offset="1" stop-color="#6ec7d9" stop-opacity="0"/></radialGradient>
    <radialGradient id="rD" cx="74%" cy="72%" r="30%"><stop offset="0" stop-color="#e6a07a"/><stop offset="1" stop-color="#e6a07a" stop-opacity="0"/></radialGradient>
    <clipPath id="isl"><path d="${isl}"/></clipPath>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#sea)"/>${waves}
  <path d="${isl}" fill="#f6e3a8" stroke="#f6e3a8" stroke-width="34" stroke-linejoin="round"/>
  <path d="${isl}" fill="#8fd17a"/>
  <g clip-path="url(#isl)">
    <rect width="${W}" height="${H}" fill="url(#rN)"/><rect width="${W}" height="${H}" fill="url(#rP)"/>
    <rect width="${W}" height="${H}" fill="url(#rC)"/><rect width="${W}" height="${H}" fill="url(#rD)"/>
    ${grass(r, 120, 120, 680, '#5fae52', '#7cc566', 120, 1160)}
  </g>
  <path d="${isl}" fill="none" stroke="#fff" stroke-width="5" opacity=".55" transform="translate(640 395) scale(1.045) translate(-640 -395)"/>
  ${trail(WORLD_SPOTS.numeros.x, WORLD_SPOTS.numeros.y)}${trail(WORLD_SPOTS.palavras.x, WORLD_SPOTS.palavras.y)}
  ${trail(WORLD_SPOTS.ciencia.x, WORLD_SPOTS.ciencia.y)}${trail(WORLD_SPOTS.decisoes.x, WORLD_SPOTS.decisoes.y)}
  ${forest}${mtn}${lake}${city}${nums}
  <g transform="translate(640 380)"><ellipse cx="0" cy="26" rx="70" ry="22" fill="#d9bd7e"/><ellipse cx="0" cy="20" rx="62" ry="18" fill="#f4e2b0"/>
    <path d="M-44 20 q44 -26 88 0" stroke="#d9bd7e" stroke-width="3" fill="none"/><path d="M0 18 V-20" stroke="#8a5a2b" stroke-width="5"/><path d="M0 -20 L26 -12 L0 -4Z" fill="#ef476f"/></g>
  ${flowers(r, 30, 120, 640, 150, 1130)}
  ${cloud(180, 90, 0.9, 0.8)}${cloud(1120, 640, 0.9, 0.75)}
  `);
}

/* ------------------------- REGIÃO: REINO DOS NÚMEROS ------------------------- */
export const NUMEROS_SPOTS = {
  start: { x: 430, y: 640 },
  ponte: { x: 690, y: 560 },
  tambores: { x: 520, y: 600 },
  mercado: { x: 300, y: 570 },
  bridgeSprite: { x: 836, y: 520 },
  drumSprite: { x: 560, y: 560 },
  basketSprite: { x: 205, y: 580 },
} as const;

export function numerosRegionSVG(): string {
  const r = makeRng(21);
  const leftBank = (y: number) => 800 - (y - 400) * 0.31;
  const rightBank = (y: number) => 880 + (y - 400) * 0.25;
  const river = `M843 390 C820 400 ${leftBank(430)} 415 ${leftBank(430)} 430 L${leftBank(H)} ${H} L${rightBank(H)} ${H} L${rightBank(430)} 430 C${rightBank(430)} 415 866 400 843 390Z`;
  let ripples = '';
  for (let i = 0; i < 16; i++) {
    const y = 420 + r() * 290;
    const x = leftBank(y) + 14 + r() * (rightBank(y) - leftBank(y) - 40);
    ripples += `<path d="M${x} ${y} q8 -6 16 0 t16 0" stroke="#fff" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"/>`;
  }
  const drum = (x: number, y: number, s: number, c: string) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="26" rx="30" ry="7" fill="#1b2a41" opacity=".2"/><path d="M-26 0 V22 Q-26 30 0 30 Q26 30 26 22 V0Z" fill="${c}"/><path d="M-20 4 L-12 28M-4 4 L-2 30M12 5 L8 29" stroke="#ffd9a0" stroke-width="2.5" fill="none" opacity=".8"/><ellipse cx="0" cy="0" rx="26" ry="9" fill="#f6d9a6"/><ellipse cx="0" cy="0" rx="26" ry="9" fill="none" stroke="#a9632a" stroke-width="3"/></g>`;
  return svg(`
  <defs>${SUN_DEF}
    <linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5bc8f5"/><stop offset=".6" stop-color="#b9ecff"/><stop offset="1" stop-color="#ffeebb"/></linearGradient>
    <linearGradient id="ng" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86d36b"/><stop offset="1" stop-color="#3f9a4d"/></linearGradient>
    <linearGradient id="nriver" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7adcf7"/><stop offset="1" stop-color="#2f9bd8"/></linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#nsky)"/>
  ${sun(1040, 130, 52)}
  ${cloud(240, 100, 1)}${cloud(700, 60, 0.8, 0.9)}${cloud(1120, 210, 0.9, 0.9)}
  ${ridge(330, 30, 0.005, 1, '#b4e5c0')}
  ${ridge(365, 24, 0.007, 3, '#8fd7a3')}
  ${baobab(620, 400, 0.35, '#3f9b4a', '#58b85d')}${acacia(470, 400, 0.4)}${acacia(1090, 410, 0.45)}
  ${hut(960, 400, 0.55)}${hut(1060, 394, 0.45, '#e8b27c', '#a9743a')}${hut(380, 402, 0.5)}
  ${ridge(395, 12, 0.01, 5, 'url(#ng)')}
  <path d="${river}" fill="url(#nriver)"/>
  <path d="${river}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="4"/>
  ${ripples}
  ${grass(r, 90, 400, 715, '#2f8a43', '#6fcf6b', 0, 720)}${grass(r, 45, 410, 715, '#2f8a43', '#6fcf6b', 930, W)}
  ${flowers(r, 22, 430, 710, 0, 700)}
  ${baobab(190, 600, 1.15)}
  <g>${drum(470, 600, 1, '#d9822b')}${drum(540, 620, 0.85, '#c26a1f')}${drum(600, 596, 0.75, '#e09a46')}</g>
  <path d="M250 640 Q300 650 340 640" stroke="#f4e2b0" stroke-width="2" opacity="0"/>
  `);
}

/** Ponte construída (sprite na região). */
export function bridgeSprite(): string {
  let planks = '';
  for (let i = 0; i < 9; i++) planks += `<rect x="${8 + i * 23}" y="12" width="20" height="44" rx="3" fill="${i % 2 ? '#c98b45' : '#d49a52'}"/><rect x="${8 + i * 23}" y="12" width="20" height="9" rx="3" fill="#e5b36d" opacity=".8"/>`;
  return svg(`<rect x="0" y="4" width="224" height="10" rx="5" fill="#8a5a2b"/><rect x="0" y="54" width="224" height="10" rx="5" fill="#8a5a2b"/>${planks}
    <rect x="4" y="0" width="8" height="30" fill="#8a5a2b"/><rect x="212" y="0" width="8" height="30" fill="#8a5a2b"/>
    <path d="M8 0 H216" stroke="#b9803f" stroke-width="5" stroke-linecap="round"/>`, 224, 72);
}

export function goldenDrumSprite(): string {
  return svg(`<ellipse cx="40" cy="70" rx="32" ry="7" fill="#1b2a41" opacity=".2"/><path d="M10 26 V56 Q10 68 40 68 Q70 68 70 56 V26Z" fill="#ffbf1f"/><path d="M16 32 L28 64M36 34 L40 68M54 34 L50 66M66 32 L54 64" stroke="#fff3b0" stroke-width="3" opacity=".8"/><ellipse cx="40" cy="26" rx="30" ry="11" fill="#ffe27a"/><ellipse cx="40" cy="26" rx="30" ry="11" fill="none" stroke="#e29a0a" stroke-width="4"/>
  <circle cx="64" cy="6" r="4" fill="#ffe27a"/><circle cx="14" cy="10" r="3" fill="#ffe27a"/>`, 80, 80);
}

export function mangoBasketSprite(): string {
  return svg(`<ellipse cx="45" cy="72" rx="36" ry="7" fill="#1b2a41" opacity=".2"/><path d="M8 40 H82 L74 72 Q45 78 16 72Z" fill="#c98b45"/><path d="M8 40 H82 L80 48 H10Z" fill="#a8702f"/><path d="M14 56 H76" stroke="#e5b36d" stroke-width="3"/>
  <circle cx="28" cy="32" r="14" fill="#ffa63d"/><circle cx="48" cy="26" r="16" fill="#ff8f1f"/><circle cx="64" cy="34" r="13" fill="#ffbf1f"/><circle cx="23" cy="27" r="4" fill="#fff" opacity=".4"/><circle cx="44" cy="20" r="4" fill="#fff" opacity=".4"/>`, 90, 84);
}

/** Marcador de missão flutuante. */
export function markerSVG(done: boolean): string {
  const c = done ? '#2ec4b6' : '#ffbf1f';
  const glyph = done
    ? '<path d="M24 42 L36 54 L58 28" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
    : '<rect x="35" y="20" width="10" height="26" rx="5" fill="#fff"/><circle cx="40" cy="58" r="6" fill="#fff"/>';
  return svg(`<ellipse cx="40" cy="86" rx="16" ry="5" fill="#1b2a41" opacity=".2"/><path d="M40 84 L28 64 Q6 56 6 36 A34 34 0 1 1 74 36 Q74 56 52 64Z" fill="${c}" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>${glyph}`, 80, 92);
}

export function lockedFogSVG(): string {
  return svg(`<g opacity=".95"><ellipse cx="150" cy="110" rx="140" ry="80" fill="#e9f2fb"/><circle cx="70" cy="90" r="62" fill="#fff"/><circle cx="150" cy="60" r="70" fill="#fff"/><circle cx="235" cy="96" r="60" fill="#fff"/><ellipse cx="150" cy="130" rx="120" ry="46" fill="#dbe9f6"/></g>
  <g transform="translate(120 70)"><path d="M10 26 V18 Q10 4 30 4 Q50 4 50 18 V26" stroke="#7a8aa6" stroke-width="7" fill="none"/><rect x="2" y="24" width="56" height="42" rx="10" fill="#ffbf1f" stroke="#fff" stroke-width="4"/><circle cx="30" cy="42" r="6" fill="#8a5a2b"/><rect x="27" y="44" width="6" height="12" rx="3" fill="#8a5a2b"/></g>`, 300, 220);
}

export function pinSVG(color: string): string {
  return svg(`<ellipse cx="32" cy="70" rx="12" ry="4" fill="#1b2a41" opacity=".2"/><path d="M32 68 L16 40 A22 22 0 1 1 48 40Z" fill="${color}" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><circle cx="32" cy="24" r="8" fill="#fff"/>`, 64, 76);
}

export function sparkleSVG(): string {
  return svg(`<path d="M16 0 L20 12 L32 16 L20 20 L16 32 L12 20 L0 16 L12 12Z" fill="#fff4b0"/>`, 32, 32);
}

export function noteSVG(): string {
  return svg(`<path d="M22 44 V10 L44 6 V38" stroke="#7b5cff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16" cy="44" r="8" fill="#7b5cff"/><circle cx="38" cy="38" r="8" fill="#7b5cff"/>`, 56, 56);
}

/* ------------- Fundos suaves das missões (por trás do painel) ------------- */
export type BackdropKind = 'river' | 'drums' | 'orchard' | 'forest' | 'glade' | 'grove' | 'vale' | 'cidade';

function leafyTree(x: number, y: number, s = 1, c = '#2f8f4e', c2 = '#4fb56a', trunk = '#7a5230'): string {
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="3" rx="70" ry="11" fill="#1b2a41" opacity=".18"/>
    <path d="M-16 0 Q-12 -90 -20 -170 L20 -170 Q12 -90 18 0Q0 8 -16 0Z" fill="${trunk}"/><path d="M6 -10 Q12 -90 8 -160" stroke="#a37444" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/>
    <g fill="${c}"><circle cx="-62" cy="-196" r="52"/><circle cx="0" cy="-232" r="66"/><circle cx="64" cy="-198" r="54"/><circle cx="0" cy="-170" r="58"/></g>
    <g fill="${c2}" opacity=".8"><circle cx="-56" cy="-212" r="26"/><circle cx="-6" cy="-250" r="30"/><circle cx="58" cy="-214" r="24"/></g></g>`;
}

function mushroom(x: number, y: number, s = 1): string {
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="2" rx="22" ry="5" fill="#1b2a41" opacity=".2"/><path d="M-6 0 Q-8 -18 -5 -26 H5 Q8 -18 6 0Z" fill="#fff3dc"/>
    <path d="M-30 -24 Q-28 -58 0 -60 Q28 -58 30 -24Q0 -14 -30 -24Z" fill="#ef476f"/><circle cx="-12" cy="-42" r="5" fill="#fff"/><circle cx="8" cy="-48" r="4" fill="#fff"/><circle cx="16" cy="-34" r="3.5" fill="#fff"/></g>`;
}

export function missionBackdrop(kind: BackdropKind): string {
  const r = makeRng(kind.length * 7 + kind.charCodeAt(0));
  const skies: Record<BackdropKind, [string, string]> = {
    river: ['#6fd0f7', '#d4f3ff'],
    drums: ['#ff9f68', '#ffe3b0'],
    orchard: ['#8be0c8', '#fff3c4'],
    forest: ['#8fe0c0', '#f1ffd6'],
    glade: ['#ffb27a', '#fff0bd'],
    grove: ['#9fd8ff', '#e6fbd9'],
    vale: ['#b9a8ff', '#e8f6ff'],
    cidade: ['#ffd27a', '#fff1d6'],
  };
  const [a, b] = skies[kind];
  const ground = kind === 'drums' ? ['#d9a45a', '#a8702f'] : kind === 'glade' ? ['#5fb36a', '#2f7a46'] : ['#7fcf6d', '#3f9a4d'];
  const ridges: Record<BackdropKind, [string, string]> = {
    river: ['#a8e0b4', '#7fcf8a'], drums: ['#f0b87a', '#e09a5a'], orchard: ['#a8e0b4', '#7fcf8a'],
    forest: ['#7cc58f', '#4fa56a'], glade: ['#7bbf7e', '#3f9a5a'], grove: ['#9ad8a6', '#6fc88a'],
    vale: ['#9fd8e6', '#6fb8d6'], cidade: ['#d8c8b0', '#b8a48c'],
  };
  const trees =
    kind === 'orchard' ? baobab(1090, 520, 1) + baobab(150, 540, 0.8)
    : kind === 'river' || kind === 'drums' ? acacia(1080, 520, 1) + acacia(180, 540, 0.9)
    : leafyTree(1110, 560, 1.0) + leafyTree(120, 570, 0.9, '#2a8049', '#47a863') + leafyTree(960, 520, 0.55) + leafyTree(300, 520, 0.5, '#3a9a58', '#5cc078');
  const extra = kind === 'glade' ? `<ellipse cx="640" cy="640" rx="360" ry="90" fill="#ffb347" opacity=".18"/>` : kind === 'forest' ? mushroom(1000, 690, 0.9) + mushroom(260, 700, 0.7) : '';
  return svg(`<defs>${SUN_DEF}<linearGradient id="bs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
  <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ground[0]}"/><stop offset="1" stop-color="${ground[1]}"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#bs)"/>${sun(1060, 150, 48)}${cloud(240, 120, 1)}${cloud(760, 80, 0.8, 0.9)}
  ${ridge(420, 28, 0.006, 2, ridges[kind][0])}${ridge(470, 20, 0.008, 5, ridges[kind][1])}
  ${trees}
  ${ridge(520, 12, 0.01, 1, 'url(#bg)')}${grass(r, 70, 530, 715, '#2f8a43', '#6fcf6b')}${flowers(r, 14, 560, 710)}${extra}`);
}

export function cloudSVG(): string {
  return svg(cloud(110, 60, 1), 240, 110);
}

/* ------------------------- REGIÃO: FLORESTA DAS PALAVRAS ------------------------- */
export const PALAVRAS_SPOTS = {
  start: { x: 640, y: 660 },
  silabas: { x: 330, y: 610 },
  historia: { x: 720, y: 640 },
  erros: { x: 1010, y: 590 },
  bookSprite: { x: 205, y: 470 },
  fireSprite: { x: 840, y: 618 },
  lupaSprite: { x: 1180, y: 625 },
} as const;

function plaque(x: number, y: number, rot: number, text: string, w = 76): string {
  return `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 -40 V0" stroke="#6b4a2a" stroke-width="3"/>
    <rect x="${-w / 2}" y="0" width="${w}" height="40" rx="8" fill="#d9a45a" stroke="#8a5a2b" stroke-width="4"/>
    <text x="0" y="29" text-anchor="middle" font-family="Verdana, Arial, sans-serif" font-weight="800" font-size="24" fill="#4a2f14">${text}</text></g>`;
}

export function palavrasRegionSVG(): string {
  const r = makeRng(33);
  const rays = [180, 420, 700, 980].map((x, i) => `<path d="M${x} 0 L${x + 120} 0 L${x + 260 - i * 20} 520 L${x + 60} 520Z" fill="#fffbd0" opacity=".13"/>`).join('');
  const back = [90, 230, 380, 520, 600, 840, 960, 1100, 1220].map((x, i) => leafyTree(x, 400 + (i % 3) * 10, 0.6 + (i % 3) * 0.08, '#2c8a4c', '#49ab66')).join('');
  const bunting = (x1: number, y1: number, x2: number, y2: number) => {
    let f = `<path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + 50} ${x2} ${y2}" stroke="#6b4a2a" stroke-width="3" fill="none"/>`;
    const cols = ['#ef476f', '#ffbf1f', '#2ec4b6', '#7b5cff'];
    for (let i = 1; i < 9; i++) {
      const t = i / 9;
      const x = x1 + (x2 - x1) * t;
      const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * 50;
      f += `<path d="M${x - 9} ${y} L${x + 9} ${y} L${x} ${y + 22}Z" fill="${cols[i % 4]}"/>`;
    }
    return f;
  };
  // árvore das sílabas (esquerda)
  const bigTree = `<g transform="translate(240 620)"><ellipse cx="0" cy="4" rx="170" ry="24" fill="#1b2a41" opacity=".2"/>
    <path d="M-60 0 Q-44 -90 -44 -200 Q-44 -300 -70 -360 L70 -360 Q44 -300 44 -200 Q44 -90 66 0Q0 16 -60 0Z" fill="#8a5a2b"/>
    <path d="M-60 0 Q-44 -90 -44 -200 Q-44 -300 -70 -360 L-52 -360 Q-30 -300 -30 -200 Q-30 -90 -46 0Z" fill="#6f4520"/>
    <path d="M18 -10 Q34 -110 26 -330" stroke="#b98350" stroke-width="9" fill="none" stroke-linecap="round" opacity=".55"/>
    <path d="M-18 -4 Q-30 -40 -4 -64 Q22 -40 12 -4Z" fill="#3a2410"/>
    <g fill="#2c8a4c"><circle cx="-130" cy="-380" r="84"/><circle cx="-30" cy="-440" r="100"/><circle cx="90" cy="-400" r="90"/><circle cx="170" cy="-340" r="62"/><circle cx="-190" cy="-320" r="60"/></g>
    <g fill="#49ab66" opacity=".85"><circle cx="-120" cy="-410" r="44"/><circle cx="-20" cy="-474" r="50"/><circle cx="96" cy="-430" r="44"/></g>
    ${plaque(-110, -330, -6, 'BA', 70)}${plaque(-10, -300, 4, 'NA', 70)}${plaque(98, -320, -5, 'NA', 70)}${plaque(160, -250, 7, 'LA', 64)}</g>`;
  // fogueira (centro-direita): troncos apagados
  const logs = `<g transform="translate(800 628)"><ellipse cx="0" cy="12" rx="120" ry="22" fill="#1b2a41" opacity=".18"/>
    <g fill="#9a9aa6"><ellipse cx="-46" cy="4" rx="14" ry="9"/><ellipse cx="-20" cy="14" rx="14" ry="9"/><ellipse cx="14" cy="14" rx="14" ry="9"/><ellipse cx="44" cy="4" rx="14" ry="9"/><ellipse cx="0" cy="-4" rx="14" ry="9"/></g>
    <rect x="-36" y="-10" width="72" height="12" rx="6" fill="#5a3a1f" transform="rotate(-18)"/><rect x="-36" y="-10" width="72" height="12" rx="6" fill="#6b4a2a" transform="rotate(16)"/>
    <g><rect x="-118" y="-6" width="58" height="22" rx="10" fill="#9a6a3d"/><ellipse cx="-118" cy="5" rx="6" ry="11" fill="#c89358"/>
       <rect x="62" y="-4" width="58" height="22" rx="10" fill="#9a6a3d"/><ellipse cx="120" cy="7" rx="6" ry="11" fill="#c89358"/></g></g>`;
  // placas com erros (direita)
  const signs = `<g transform="translate(1050 640)"><ellipse cx="0" cy="4" rx="110" ry="14" fill="#1b2a41" opacity=".18"/>
    ${plaque(-60, -120, -4, 'CHUBA', 106)}${plaque(46, -88, 5, 'JIRAFA', 106)}${plaque(-6, -40, -2, 'XEIRO', 100)}</g>`;
  const path = `<path d="M640 735 C640 690 560 670 520 650 C430 620 360 640 330 625" stroke="#f4e2b0" stroke-width="46" fill="none" stroke-linecap="round" opacity=".9"/>
    <path d="M640 735 C660 690 720 670 800 660 C900 650 980 640 1010 600" stroke="#f4e2b0" stroke-width="46" fill="none" stroke-linecap="round" opacity=".9"/>`;
  return svg(`
  <defs>${SUN_DEF}
    <linearGradient id="fsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fbf9f"/><stop offset=".55" stop-color="#b8ecc4"/><stop offset="1" stop-color="#f3ffd2"/></linearGradient>
    <linearGradient id="fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7acb62"/><stop offset="1" stop-color="#2f8a46"/></linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#fsky)"/>${rays}
  ${cloud(1020, 70, 0.8, 0.7)}
  ${ridge(340, 26, 0.006, 2, '#8dd3a0')}${ridge(380, 20, 0.008, 4, '#62b97d')}
  ${back}
  ${ridge(420, 10, 0.01, 6, 'url(#fg)')}
  ${path}
  ${grass(r, 110, 430, 715, '#2f8a43', '#6fcf6b')}
  ${bigTree}${logs}${signs}
  ${leafyTree(560, 470, 0.5)}${leafyTree(1190, 520, 0.7, '#2a8049', '#47a863')}${leafyTree(780, 470, 0.45, '#3a9a58', '#5cc078')}
  ${bunting(430, 60, 1000, 40)}
  ${mushroom(60, 690, 0.9)}${mushroom(470, 700, 0.6)}${mushroom(1230, 700, 0.8)}${mushroom(640, 700, 0.5)}
  ${flowers(r, 26, 600, 712)}
  `);
}

export function bookSprite(): string {
  return svg(`<ellipse cx="45" cy="76" rx="30" ry="6" fill="#1b2a41" opacity=".2"/><circle cx="45" cy="40" r="38" fill="#fff3b0" opacity=".45"/>
    <path d="M6 22 Q26 14 45 24 Q64 14 84 22 V62 Q64 54 45 64 Q26 54 6 62Z" fill="#7b5cff"/><path d="M12 26 Q28 20 45 28 Q62 20 78 26 V58 Q62 52 45 60 Q28 52 12 58Z" fill="#fff9e8"/>
    <path d="M45 28 V60" stroke="#c9bfa8" stroke-width="2"/><path d="M18 34 H38M18 42 H38M18 50 H34M52 34 H72M52 42 H72M52 50 H68" stroke="#b8aa86" stroke-width="2.5" stroke-linecap="round"/>`, 90, 84);
}

export function campfireSprite(): string {
  return svg(`<ellipse cx="40" cy="92" rx="34" ry="7" fill="#1b2a41" opacity=".25"/>
    <path d="M40 4 Q62 30 58 54 Q54 78 40 84 Q26 78 22 54 Q18 34 32 22 Q34 36 40 40 Q46 28 40 4Z" fill="#ff8f1f"/>
    <path d="M40 30 Q54 48 50 64 Q46 78 40 80 Q32 76 30 62 Q30 50 40 30Z" fill="#ffd23f"/><path d="M40 52 Q46 62 44 72 Q40 78 36 72 Q34 62 40 52Z" fill="#fff6c4"/>
    <rect x="8" y="76" width="64" height="12" rx="6" fill="#6b4a2a" transform="rotate(-8 40 82)"/><rect x="8" y="76" width="64" height="12" rx="6" fill="#8a5a2b" transform="rotate(8 40 82)"/>`, 80, 100);
}

export function lupaSprite(): string {
  return svg(`<ellipse cx="42" cy="76" rx="26" ry="6" fill="#1b2a41" opacity=".2"/><circle cx="44" cy="30" r="40" fill="#fff3b0" opacity=".4"/>
    <rect x="46" y="44" width="12" height="34" rx="6" fill="#8a5a2b" transform="rotate(-38 52 60)"/><circle cx="36" cy="30" r="24" fill="#d8f4ff" stroke="#ffbf1f" stroke-width="8"/>
    <path d="M24 24 Q28 16 38 14" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/>`, 84, 84);
}
