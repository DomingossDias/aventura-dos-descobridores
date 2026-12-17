const wrap = (body: string, vb = '0 0 64 64') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" aria-hidden="true" focusable="false">${body}</svg>`;

/** Objetos coleccionáveis / recompensas (a cores). */
export const ITEM_ICONS: Record<string, string> = {
  martelo: wrap(`<rect x="29" y="22" width="8" height="34" rx="4" fill="#b9803f"/><rect x="29" y="22" width="3" height="34" rx="1.5" fill="#d49a52"/>
    <rect x="10" y="8" width="38" height="18" rx="5" fill="#8d99ae"/><rect x="10" y="8" width="38" height="7" rx="3.5" fill="#c1c9d6"/><rect x="42" y="8" width="10" height="18" rx="4" fill="#6c7a93"/>`),
  tambor: wrap(`<ellipse cx="32" cy="18" rx="22" ry="8" fill="#ffd166"/><path d="M10 18 V44 Q10 54 32 54 Q54 54 54 44 V18 Q54 26 32 26 Q10 26 10 18Z" fill="#ef8a2b"/>
    <path d="M14 26 L24 52M26 28 L32 54M38 28 L32 54M50 26 L40 52" stroke="#ffd166" stroke-width="2.5" fill="none" opacity=".85"/>
    <ellipse cx="32" cy="18" rx="22" ry="8" fill="none" stroke="#c96a12" stroke-width="3"/>
    <g stroke="#8a5a2b" stroke-width="4" stroke-linecap="round"><path d="M42 4 L26 18"/><path d="M52 8 L38 20"/></g><circle cx="42" cy="4" r="3.5" fill="#ef476f"/><circle cx="52" cy="8" r="3.5" fill="#ef476f"/>`),
  cesto: wrap(`<path d="M8 28 H56 L50 56 Q32 60 14 56Z" fill="#c98b45"/><path d="M8 28 H56 L55 34 H9Z" fill="#a8702f"/>
    <path d="M14 38 H52M15 46 H50" stroke="#e5b36d" stroke-width="2.5"/><path d="M22 28 V56M32 28 V58M42 28 V56" stroke="#a8702f" stroke-width="2" opacity=".6"/>
    <circle cx="20" cy="22" r="10" fill="#ffa63d"/><circle cx="35" cy="18" r="11" fill="#ff8f1f"/><circle cx="46" cy="24" r="9" fill="#ffbf1f"/>
    <circle cx="17" cy="19" r="3" fill="#fff" opacity=".35"/><circle cx="32" cy="14" r="3" fill="#fff" opacity=".35"/>`),
  medalha: wrap(`<path d="M20 4 L32 26 L44 4Z" fill="#3a86ff"/><path d="M26 4 L32 16 L38 4Z" fill="#7aa9ff"/>
    <circle cx="32" cy="40" r="19" fill="#ffbf1f"/><circle cx="32" cy="40" r="14" fill="#ffd966" stroke="#e29a0a" stroke-width="2"/>
    <path d="M32 29 L35.5 36.5 L43.5 37.5 L37.6 43 L39.3 51 L32 47 L24.7 51 L26.4 43 L20.5 37.5 L28.5 36.5Z" fill="#fff4c7" stroke="#e29a0a" stroke-width="1.5" stroke-linejoin="round"/>`),
  estrela: wrap(`<path d="M32 4 L40.5 22.5 L60 25 L45.5 38.5 L49.5 58 L32 48 L14.5 58 L18.5 38.5 L4 25 L23.5 22.5Z" fill="#ffc933" stroke="#e29a0a" stroke-width="3" stroke-linejoin="round"/><path d="M32 12 L37 24" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>`),
  estrelaVazia: wrap(`<path d="M32 4 L40.5 22.5 L60 25 L45.5 38.5 L49.5 58 L32 48 L14.5 58 L18.5 38.5 L4 25 L23.5 22.5Z" fill="#cfd8e3" stroke="#aab6c6" stroke-width="3" stroke-linejoin="round"/>`),
  manga: wrap(`<path d="M32 10 Q10 10 10 36 Q10 58 32 58 Q54 58 54 36 Q54 10 32 10Z" fill="#ff9f1c"/><path d="M32 10 Q54 10 54 36 Q54 58 32 58 Q44 46 44 32 Q44 18 32 10Z" fill="#f77f00" opacity=".6"/>
    <path d="M32 10 Q30 3 38 2" stroke="#6a994e" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M36 8 Q48 0 54 8 Q44 14 36 8Z" fill="#6a994e"/><ellipse cx="22" cy="26" rx="5" ry="8" fill="#fff" opacity=".35" transform="rotate(20 22 26)"/>`),
  prancha: wrap(`<rect x="4" y="18" width="56" height="28" rx="4" fill="#c98b45"/><rect x="4" y="18" width="56" height="9" rx="4" fill="#dca55f"/>
    <path d="M10 34 Q22 30 34 35 T56 33" stroke="#a8702f" stroke-width="2" fill="none"/><circle cx="12" cy="32" r="2.4" fill="#6b4a22"/><circle cx="52" cy="32" r="2.4" fill="#6b4a22"/>`),
  prego: wrap(`<rect x="26" y="6" width="12" height="7" rx="3" fill="#8d99ae"/><rect x="29.5" y="12" width="5" height="44" fill="#adb5c4"/><path d="M29.5 56 L34.5 56 L32 62Z" fill="#8d99ae"/><rect x="29.5" y="12" width="2" height="44" fill="#e0e5ee"/>`),
  livro: wrap(`<path d="M6 14 Q20 8 32 16 Q44 8 58 14 V50 Q44 44 32 52 Q20 44 6 50Z" fill="#7b5cff"/><path d="M11 18 Q21 14 32 20 Q43 14 53 18 V46 Q43 42 32 48 Q21 42 11 46Z" fill="#fff9e8"/><path d="M32 20 V48" stroke="#c9bfa8" stroke-width="2"/><path d="M16 26 H27M16 32 H27M16 38 H25M37 26 H48M37 32 H48M37 38 H45" stroke="#b8aa86" stroke-width="2.4" stroke-linecap="round"/><path d="M45 4 L48 10 L54 11 L49.5 15 L51 21 L45 18 L39 21 L40.5 15 L36 11 L42 10Z" fill="#ffd23f"/>`),
  pena: wrap(`<path d="M52 6 Q20 10 12 40 L8 58 L24 52 Q54 44 52 6Z" fill="#2ec4b6"/><path d="M52 6 Q34 24 14 54" stroke="#177a70" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M40 16 L30 18M36 24 L24 28M30 32 L20 38" stroke="#7fe3d6" stroke-width="2" stroke-linecap="round"/><path d="M8 58 L14 52" stroke="#3a2410" stroke-width="4" stroke-linecap="round"/>`),
  lupa: wrap(`<rect x="38" y="38" width="12" height="24" rx="6" fill="#8a5a2b" transform="rotate(-42 44 50)"/><circle cx="26" cy="26" r="19" fill="#d8f4ff" stroke="#ffbf1f" stroke-width="7"/><path d="M16 22 Q19 14 28 12" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  cadeado: wrap(`<path d="M20 28 V20 Q20 8 32 8 Q44 8 44 20 V28" stroke="#8d99ae" stroke-width="6" fill="none"/><rect x="12" y="26" width="40" height="30" rx="8" fill="#ffbf1f"/><circle cx="32" cy="38" r="5" fill="#8a5a2b"/><rect x="30" y="40" width="4" height="9" rx="2" fill="#8a5a2b"/>`),
  broto: wrap(`<path d="M10 54 H54 L50 40 H14Z" fill="#c9783a"/><rect x="10" y="38" width="44" height="8" rx="3" fill="#e08f4d"/><path d="M32 38 V18" stroke="#4fa056" stroke-width="5" stroke-linecap="round"/><path d="M32 24 Q14 24 12 8 Q30 8 32 24Z" fill="#6fcf6b"/><path d="M32 20 Q50 20 52 4 Q34 4 32 20Z" fill="#4fb56a"/>`),
  binoculos: wrap(`<rect x="8" y="24" width="20" height="30" rx="8" fill="#3a4a63"/><rect x="36" y="24" width="20" height="30" rx="8" fill="#3a4a63"/><rect x="24" y="30" width="16" height="10" rx="3" fill="#6c7a93"/><rect x="10" y="12" width="16" height="16" rx="4" fill="#7b5cff"/><rect x="38" y="12" width="16" height="16" rx="4" fill="#7b5cff"/><circle cx="18" cy="46" r="5" fill="#bfe9ff"/><circle cx="46" cy="46" r="5" fill="#bfe9ff"/>`),
  frasco: wrap(`<path d="M24 6 H40 V10 H37 V26 L52 52 Q55 58 48 58 H16 Q9 58 12 52 L27 26 V10 H24Z" fill="#d8f4ff" stroke="#7b9bb8" stroke-width="3" stroke-linejoin="round"/><path d="M19 44 H45 L51 54 Q52 56 49 56 H15 Q12 56 13 54Z" fill="#7b5cff" opacity=".85"/><circle cx="30" cy="38" r="2.6" fill="#fff"/><circle cx="36" cy="32" r="2" fill="#fff"/>`),
  moeda: wrap(`<circle cx="32" cy="32" r="26" fill="#ffbf1f" stroke="#e29a0a" stroke-width="4"/><circle cx="32" cy="32" r="18" fill="#ffd966" stroke="#e29a0a" stroke-width="2.5"/><path d="M32 18 V46M38 24 Q38 20 32 20 Q26 20 26 25 Q26 30 32 32 Q38 34 38 39 Q38 44 32 44 Q26 44 26 40" stroke="#b9770a" stroke-width="3.5" fill="none" stroke-linecap="round"/>`),
  mealheiro: wrap(`<ellipse cx="30" cy="36" rx="22" ry="17" fill="#ff8fab"/><circle cx="50" cy="32" r="8" fill="#ff8fab"/><ellipse cx="55" cy="34" rx="4" ry="3.2" fill="#ff5c85"/><circle cx="50" cy="28" r="1.8" fill="#1b2a41"/><path d="M42 20 L44 12 L50 18Z" fill="#ff5c85"/><rect x="14" y="48" width="7" height="10" rx="3" fill="#ff5c85"/><rect x="34" y="48" width="7" height="10" rx="3" fill="#ff5c85"/><rect x="22" y="22" width="14" height="4" rx="2" fill="#a8284f"/><circle cx="28" cy="10" r="7" fill="#ffd966" stroke="#e29a0a" stroke-width="2"/>`),
  coracao: wrap(`<path d="M32 56 C8 40 4 26 4 20 C4 11 11 6 18 6 C25 6 30 10 32 15 C34 10 39 6 46 6 C53 6 60 11 60 20 C60 26 56 40 32 56Z" fill="#ef476f"/><path d="M14 18 Q16 12 22 12" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".6"/>`),
  cenoura: wrap(`<path d="M32 60 Q18 38 22 24 Q32 18 42 24 Q46 38 32 60Z" fill="#ff8a1f"/><path d="M26 34 H34M28 44 H36" stroke="#e06a00" stroke-width="2.5" stroke-linecap="round"/><path d="M32 22 Q26 8 20 6 M32 22 Q32 6 32 2 M32 22 Q38 8 46 8" stroke="#4fb56a" stroke-width="4.5" fill="none" stroke-linecap="round"/>`),
  letra: wrap(`<rect x="8" y="8" width="48" height="48" rx="12" fill="#7b5cff"/><path d="M20 46 L32 16 L44 46M25 36 H39" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 6 L52 11 L57 12 L53 15 L54 20 L50 17 L46 20 L47 15 L43 12 L48 11Z" fill="#ffd23f"/>`),
  mel: wrap(`<path d="M16 24 H48 Q54 30 52 48 Q50 58 32 58 Q14 58 12 48 Q10 30 16 24Z" fill="#ffbf1f"/><rect x="14" y="14" width="36" height="12" rx="5" fill="#a8702f"/><path d="M22 34 H42M20 42 H44" stroke="#e29a0a" stroke-width="3.5" stroke-linecap="round"/><path d="M32 6 Q40 2 44 8" stroke="#ffbf1f" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  bandeira: wrap(`<rect x="12" y="6" width="5" height="54" rx="2.5" fill="#8a5a2b"/><path d="M17 8 H52 L44 20 L52 32 H17Z" fill="#ef476f"/><circle cx="30" cy="20" r="6" fill="#ffd23f"/>`),
  cestoVazio: wrap(`<path d="M6 22 H58 L52 56 Q32 62 12 56Z" fill="#c98b45"/><path d="M6 22 H58 L57 30 H7Z" fill="#a8702f"/><path d="M13 38 H51M14 47 H50" stroke="#e5b36d" stroke-width="2.5"/><path d="M22 22 V57M32 22 V59M42 22 V57" stroke="#a8702f" stroke-width="2" opacity=".5"/>`),
};

/** Ícones de interface (contorno, herdam currentColor). */
const ui = (body: string) =>
  wrap(`<g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${body}</g>`);
export const UI_ICONS = {
  back: ui('<path d="M40 10 L18 32 L40 54"/>'),
  home: ui('<path d="M8 30 L32 8 L56 30"/><path d="M14 26 V54 H50 V26"/><path d="M27 54 V38 H37 V54"/>'),
  soundOn: ui('<path d="M8 24 H18 L32 12 V52 L18 40 H8Z" fill="currentColor"/><path d="M42 22 Q50 32 42 42"/><path d="M48 14 Q62 32 48 50"/>'),
  soundOff: ui('<path d="M8 24 H18 L32 12 V52 L18 40 H8Z" fill="currentColor"/><path d="M44 24 L60 40M60 24 L44 40"/>'),
  music: ui('<path d="M24 46 V12 L52 6 V40"/><circle cx="18" cy="48" r="8" fill="currentColor"/><circle cx="46" cy="42" r="8" fill="currentColor"/>'),
  bag: ui('<path d="M14 24 Q14 8 32 8 Q50 8 50 24"/><rect x="10" y="22" width="44" height="34" rx="9"/><path d="M22 40 H42"/>'),
  parents: ui('<path d="M32 6 L54 14 V32 Q54 50 32 58 Q10 50 10 32 V14Z"/><path d="M24 32 L30 38 L42 24"/>'),
  hint: ui('<path d="M22 44 Q10 36 12 24 Q14 8 32 8 Q50 8 52 24 Q54 36 42 44 V50 H22Z"/><path d="M26 58 H38"/>'),
  check: ui('<path d="M12 34 L26 48 L52 16"/>'),
  plus: ui('<path d="M32 12 V52M12 32 H52"/>'),
  minus: ui('<path d="M12 32 H52"/>'),
  map: ui('<path d="M6 14 L22 8 L42 16 L58 10 V50 L42 56 L22 48 L6 54Z"/><path d="M22 8 V48M42 16 V56"/>'),
  speak: ui('<path d="M6 24 H16 L30 12 V52 L16 40 H6Z" fill="currentColor"/><path d="M42 24 Q48 32 42 40"/>'),
  list: ui('<path d="M20 16 H56M20 32 H56M20 48 H56"/><circle cx="8" cy="16" r="2" fill="currentColor"/><circle cx="8" cy="32" r="2" fill="currentColor"/><circle cx="8" cy="48" r="2" fill="currentColor"/>'),
  swap: ui('<path d="M10 22 H50 L42 12M54 42 H14 L22 52"/>'),
  arena: ui('<rect x="6" y="20" width="52" height="30" rx="14"/><path d="M20 28 V42M13 35 H27"/><circle cx="43" cy="31" r="3" fill="currentColor"/><circle cx="50" cy="39" r="3" fill="currentColor"/>'),
  close: ui('<path d="M14 14 L50 50M50 14 L14 50"/>'),
};

export type ItemId = keyof typeof ITEM_ICONS;
