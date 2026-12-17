import { AvatarConfig } from '../core/save';
import { avatarSVG } from './avatar';

/** Personagens que dão as missões (aparecem nos diálogos e no mundo 3D). */
export const GIVERS: Record<string, AvatarConfig> = {
  'Mãe Luzia': { skin: 4, hairStyle: 3, hairColor: 0, outfit: 4, accessory: 3 },
  'Mestre Bongo': { skin: 5, hairStyle: 2, hairColor: 0, outfit: 2, accessory: 0 },
  'Tio Kito': { skin: 3, hairStyle: 0, hairColor: 1, outfit: 0, accessory: 1 },
  'Avó Nzinga': { skin: 5, hairStyle: 3, hairColor: 0, outfit: 4, accessory: 1 },
  Kiala: { skin: 4, hairStyle: 1, hairColor: 0, outfit: 3, accessory: 3 },
  'Tio Lemba': { skin: 2, hairStyle: 0, hairColor: 1, outfit: 5, accessory: 2 },
  'Dra. Teca': { skin: 4, hairStyle: 2, hairColor: 0, outfit: 1, accessory: 2 },
  'Guarda Bento': { skin: 5, hairStyle: 0, hairColor: 0, outfit: 3, accessory: 1 },
  'Prof. Zito': { skin: 3, hairStyle: 1, hairColor: 1, outfit: 4, accessory: 2 },
  'Chefe Mateus': { skin: 4, hairStyle: 0, hairColor: 1, outfit: 2, accessory: 1 },
  'Dona Esperança': { skin: 5, hairStyle: 3, hairColor: 0, outfit: 5, accessory: 3 },
  Sam: { skin: 1, hairStyle: 4, hairColor: 1, outfit: 1, accessory: 2 },
  'Juíza Amélia': { skin: 3, hairStyle: 2, hairColor: 0, outfit: 0, accessory: 2 },
};

const critterSVG = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240" role="img">${body}</svg>`;
const RABBIT = critterSVG(`<ellipse cx="100" cy="226" rx="62" ry="10" fill="#1b2a41" opacity=".2"/>
  <ellipse cx="62" cy="62" rx="20" ry="58" fill="#f2ece4"/><ellipse cx="62" cy="64" rx="10" ry="44" fill="#f5a3b5"/>
  <ellipse cx="138" cy="62" rx="20" ry="58" fill="#f2ece4" transform="rotate(10 138 62)"/><ellipse cx="138" cy="64" rx="10" ry="44" fill="#f5a3b5" transform="rotate(10 138 62)"/>
  <ellipse cx="100" cy="190" rx="58" ry="40" fill="#f2ece4"/><ellipse cx="100" cy="140" rx="64" ry="56" fill="#fbf7f1"/>
  <ellipse cx="78" cy="132" rx="9" ry="12" fill="#1b2a41"/><ellipse cx="122" cy="132" rx="9" ry="12" fill="#1b2a41"/>
  <circle cx="81" cy="127" r="3.5" fill="#fff"/><circle cx="125" cy="127" r="3.5" fill="#fff"/>
  <ellipse cx="100" cy="152" rx="9" ry="7" fill="#f5a3b5"/><path d="M82 164 Q100 180 118 164" stroke="#8a2f2f" stroke-width="5" fill="none" stroke-linecap="round"/>
  <rect x="94" y="166" width="12" height="14" rx="3" fill="#fff"/><ellipse cx="62" cy="156" rx="11" ry="7" fill="#f29a9a" opacity=".7"/><ellipse cx="138" cy="156" rx="11" ry="7" fill="#f29a9a" opacity=".7"/>`);
const BEE = critterSVG(`<ellipse cx="100" cy="226" rx="52" ry="9" fill="#1b2a41" opacity=".2"/>
  <ellipse cx="52" cy="92" rx="36" ry="22" fill="#cdeeff" opacity=".85" transform="rotate(-25 52 92)"/><ellipse cx="148" cy="92" rx="36" ry="22" fill="#cdeeff" opacity=".85" transform="rotate(25 148 92)"/>
  <ellipse cx="100" cy="150" rx="66" ry="60" fill="#ffd23f"/><path d="M52 172 Q100 196 148 172 L152 190 Q100 220 48 190Z" fill="#2b2b2b"/><path d="M40 138 Q100 160 160 138 L162 152 Q100 176 38 152Z" fill="#2b2b2b" opacity=".9"/>
  <ellipse cx="78" cy="122" rx="12" ry="15" fill="#fff"/><ellipse cx="122" cy="122" rx="12" ry="15" fill="#fff"/><ellipse cx="80" cy="124" rx="6" ry="9" fill="#1b2a41"/><ellipse cx="124" cy="124" rx="6" ry="9" fill="#1b2a41"/>
  <path d="M82 150 Q100 166 118 150" stroke="#8a2f2f" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="62" cy="146" rx="10" ry="6" fill="#f29a9a" opacity=".8"/><ellipse cx="138" cy="146" rx="10" ry="6" fill="#f29a9a" opacity=".8"/>
  <path d="M84 96 Q76 70 62 62M116 96 Q124 70 138 62" stroke="#2b2b2b" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="62" cy="62" r="6" fill="#2b2b2b"/><circle cx="138" cy="62" r="6" fill="#2b2b2b"/>`);
const CRITTERS: Record<string, string> = { Tito: RABBIT, Zumbi: BEE };

/** Retrato (SVG) de quem dá a missão: animais têm o seu desenho, as pessoas o avatar. */
export const portraitOf = (name: string, cfg?: AvatarConfig) => CRITTERS[name] ?? avatarSVG(cfg ?? GIVERS[name] ?? GIVERS['Tio Kito']);
