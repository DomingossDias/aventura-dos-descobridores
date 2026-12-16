import { AvatarConfig } from '../core/save';

export const SKINS = ['#f6d2b0', '#e8b48a', '#c98b5e', '#a86a3f', '#7d4a2a', '#5a3420'];
export const HAIR_COLORS = ['#2b1b14', '#5a3420', '#c96a2a', '#e8c35a', '#7b5cff'];
export const OUTFITS = ['#ff7a45', '#2ec4b6', '#ffbf1f', '#7b5cff', '#ef476f', '#3a86ff'];
export const HAIR_STYLES = ['Curto', 'Birrinhas', 'Afro', 'Tranças', 'Espigado'];
export const ACCESSORIES = ['Nenhum', 'Óculos', 'Chapéu de explorador', 'Fita', 'Pena'];

export const DEFAULT_AVATAR: AvatarConfig = { skin: 3, hairStyle: 2, hairColor: 0, outfit: 1, accessory: 2 };

function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c + amt * (amt < 0 ? c : 255 - c))));
  const r = f((n >> 16) & 255);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

function hairBack(style: number, c: string): string {
  const d = shade(c, -0.25);
  switch (style) {
    case 1:
      return `<circle cx="52" cy="46" r="24" fill="${c}"/><circle cx="148" cy="46" r="24" fill="${c}"/><circle cx="52" cy="46" r="11" fill="${d}" opacity=".35"/><circle cx="148" cy="46" r="11" fill="${d}" opacity=".35"/>`;
    case 2:
      return `<circle cx="100" cy="64" r="64" fill="${c}"/><circle cx="100" cy="64" r="64" fill="url(#hairShine)"/>`;
    case 3:
      return `<path d="M50 70 Q36 120 52 168 Q64 172 66 160 Q58 120 66 84Z" fill="${c}"/><path d="M150 70 Q164 120 148 168 Q136 172 134 160 Q142 120 134 84Z" fill="${c}"/>
        <circle cx="55" cy="166" r="9" fill="#ffbf1f"/><circle cx="145" cy="166" r="9" fill="#ef476f"/>`;
    default:
      return '';
  }
}

function hairFront(style: number, c: string): string {
  const d = shade(c, -0.25);
  switch (style) {
    case 0:
      return `<path d="M50 74 Q46 28 100 26 Q154 28 150 74 Q132 46 100 48 Q68 46 50 74Z" fill="${c}"/>`;
    case 1:
      return `<path d="M52 78 Q50 30 100 28 Q150 30 148 78 Q128 50 100 52 Q72 50 52 78Z" fill="${c}"/>`;
    case 2:
      return `<path d="M54 78 Q56 40 100 38 Q144 40 146 78 Q124 56 100 58 Q76 56 54 78Z" fill="${c}"/><path d="M60 52 Q80 40 100 42" stroke="${shade(c, 0.35)}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".5"/>`;
    case 3:
      return `<path d="M50 78 Q46 26 100 24 Q154 26 150 78 Q126 44 100 46 Q74 44 50 78Z" fill="${c}"/><path d="M100 24 L100 46" stroke="${d}" stroke-width="3" opacity=".4"/>`;
    default:
      return `<path d="M52 78 Q54 40 76 34 L78 14 L92 32 L104 6 L114 32 L130 16 L132 36 Q150 46 148 78 Q126 50 100 52 Q74 50 52 78Z" fill="${c}"/>`;
  }
}

function accessory(a: number, outfit: string): string {
  switch (a) {
    case 1:
      return `<g fill="none" stroke="#3b2a20" stroke-width="4"><circle cx="78" cy="88" r="15" fill="#ffffff" fill-opacity=".25"/><circle cx="122" cy="88" r="15" fill="#ffffff" fill-opacity=".25"/><path d="M93 88 H107"/><path d="M63 86 L54 82M137 86 L146 82" stroke-linecap="round"/></g>`;
    case 2:
      return `<g><ellipse cx="100" cy="50" rx="74" ry="13" fill="#b9803f"/><ellipse cx="100" cy="48" rx="74" ry="10" fill="#d49a52"/>
        <path d="M58 48 Q60 8 100 8 Q140 8 142 48Z" fill="#c98b45"/><path d="M58 44 H142 V36 H58Z" fill="${outfit}"/><circle cx="100" cy="40" r="5" fill="#ffe9a8"/></g>`;
    case 3:
      return `<path d="M50 62 Q100 40 150 62 L150 74 Q100 52 50 74Z" fill="${outfit}"/><path d="M50 66 Q100 44 150 66" stroke="#fff" stroke-width="2.5" stroke-dasharray="6 6" fill="none" opacity=".7"/>`;
    case 4:
      return `<path d="M50 62 Q100 40 150 62 L150 74 Q100 52 50 74Z" fill="#8a5a2b"/><g transform="translate(138 52) rotate(24)"><path d="M0 0 Q-14 -34 8 -58 Q22 -30 0 0Z" fill="#ef476f"/><path d="M0 0 Q4 -28 8 -58" stroke="#a82a49" stroke-width="2" fill="none"/></g>`;
    default:
      return '';
  }
}

/** Devolve o SVG (viewBox 0 0 200 250) do avatar. Sem texto, para ser escalável. */
export function avatarSVG(cfg: AvatarConfig): string {
  const skin = SKINS[cfg.skin] ?? SKINS[0];
  const skinD = shade(skin, -0.18);
  const hair = HAIR_COLORS[cfg.hairColor] ?? HAIR_COLORS[0];
  const out = OUTFITS[cfg.outfit] ?? OUTFITS[0];
  const outD = shade(out, -0.22);
  const outL = shade(out, 0.3);
  const hatOn = cfg.accessory === 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 250" width="200" height="250">
  <defs>
    <radialGradient id="hairShine" cx="35%" cy="25%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <radialGradient id="faceShine" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse cx="100" cy="238" rx="58" ry="9" fill="#1b2a41" opacity=".22"/>
  ${hatOn ? '' : hairBack(cfg.hairStyle, hair)}
  ${hatOn && cfg.hairStyle === 3 ? hairBack(3, hair) : ''}
  <!-- pernas e sapatos -->
  <rect x="72" y="184" width="22" height="42" rx="10" fill="${skinD}"/>
  <rect x="106" y="184" width="22" height="42" rx="10" fill="${skinD}"/>
  <path d="M64 226 Q64 214 82 214 Q98 214 98 226 Q98 236 64 236Z" fill="#4b3425"/>
  <path d="M102 226 Q102 214 118 214 Q136 214 136 226 Q136 236 102 236Z" fill="#4b3425"/>
  <!-- corpo -->
  <path d="M58 196 Q54 138 100 134 Q146 138 142 196 Q100 208 58 196Z" fill="${out}"/>
  <path d="M58 196 Q100 208 142 196 L141 186 Q100 198 59 186Z" fill="${outD}"/>
  <path d="M74 140 Q100 158 126 140" stroke="${outL}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>
  <!-- bolsa de explorador -->
  <path d="M70 140 L128 192" stroke="#8a5a2b" stroke-width="7" stroke-linecap="round"/>
  <rect x="112" y="170" width="28" height="24" rx="7" fill="#b9803f"/><rect x="112" y="170" width="28" height="9" rx="4" fill="#d49a52"/>
  <!-- braços -->
  <path d="M60 150 Q40 170 48 192" stroke="${out}" stroke-width="17" fill="none" stroke-linecap="round"/>
  <path d="M140 150 Q160 170 152 192" stroke="${out}" stroke-width="17" fill="none" stroke-linecap="round"/>
  <circle cx="48" cy="196" r="10" fill="${skin}"/><circle cx="152" cy="196" r="10" fill="${skin}"/>
  <!-- cabeça -->
  <circle cx="48" cy="92" r="11" fill="${skin}"/><circle cx="152" cy="92" r="11" fill="${skin}"/>
  <circle cx="48" cy="92" r="5" fill="${skinD}" opacity=".5"/><circle cx="152" cy="92" r="5" fill="${skinD}" opacity=".5"/>
  <circle cx="100" cy="88" r="54" fill="${skin}"/>
  <circle cx="100" cy="88" r="54" fill="url(#faceShine)"/>
  ${hairFront(cfg.hairStyle, hair)}
  <!-- olhos -->
  <ellipse cx="78" cy="94" rx="8" ry="10" fill="#2b1b14"/><ellipse cx="122" cy="94" rx="8" ry="10" fill="#2b1b14"/>
  <circle cx="81" cy="90" r="3.2" fill="#fff"/><circle cx="125" cy="90" r="3.2" fill="#fff"/>
  <circle cx="75.5" cy="98" r="1.6" fill="#fff" opacity=".8"/><circle cx="119.5" cy="98" r="1.6" fill="#fff" opacity=".8"/>
  <!-- bochechas e sorriso -->
  <ellipse cx="66" cy="112" rx="9" ry="6" fill="#ff6b81" opacity=".35"/><ellipse cx="134" cy="112" rx="9" ry="6" fill="#ff6b81" opacity=".35"/>
  <path d="M86 114 Q100 128 114 114" stroke="#5a2a1a" stroke-width="4.5" fill="none" stroke-linecap="round"/>
  ${accessory(cfg.accessory, out)}
</svg>`;
}
