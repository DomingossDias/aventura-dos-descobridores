/** Tuka, a coruja exploradora que guia a criança. */
export function tukaSVG(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 210" width="200" height="210">
  <defs>
    <linearGradient id="tb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9833f"/><stop offset="1" stop-color="#9b5a26"/></linearGradient>
    <linearGradient id="tw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a4f21"/><stop offset="1" stop-color="#6b3a17"/></linearGradient>
  </defs>
  <ellipse cx="100" cy="198" rx="52" ry="8" fill="#1b2a41" opacity=".2"/>
  <path d="M52 44 L60 14 L82 36Z" fill="#9b5a26"/><path d="M148 44 L140 14 L118 36Z" fill="#9b5a26"/>
  <ellipse cx="100" cy="118" rx="64" ry="76" fill="url(#tb)"/>
  <ellipse cx="100" cy="140" rx="40" ry="52" fill="#f7e2b8"/>
  <g fill="#e9c98f" opacity=".9"><path d="M78 118 q6 8 12 0 q6 8 12 0 q6 8 12 0" stroke="#d6aa63" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M74 138 q6 8 12 0 q6 8 12 0 q6 8 12 0 q6 8 12 0" stroke="#d6aa63" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M80 158 q6 8 12 0 q6 8 12 0 q6 8 12 0" stroke="#d6aa63" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>
  <path d="M42 110 Q22 140 40 176 Q58 160 60 118Z" fill="url(#tw)"/>
  <path d="M158 110 Q178 140 160 176 Q142 160 140 118Z" fill="url(#tw)"/>
  <circle cx="72" cy="82" r="28" fill="#fff4d6"/><circle cx="128" cy="82" r="28" fill="#fff4d6"/>
  <circle cx="72" cy="82" r="28" fill="none" stroke="#d6aa63" stroke-width="4"/><circle cx="128" cy="82" r="28" fill="none" stroke="#d6aa63" stroke-width="4"/>
  <circle cx="74" cy="84" r="15" fill="#2b1b14"/><circle cx="126" cy="84" r="15" fill="#2b1b14"/>
  <circle cx="79" cy="78" r="5.5" fill="#fff"/><circle cx="131" cy="78" r="5.5" fill="#fff"/>
  <circle cx="70" cy="90" r="2.6" fill="#fff" opacity=".8"/><circle cx="122" cy="90" r="2.6" fill="#fff" opacity=".8"/>
  <path d="M90 100 L100 120 L110 100 Q100 94 90 100Z" fill="#ffa63d"/><path d="M92 102 Q100 98 108 102" stroke="#e27c14" stroke-width="2" fill="none"/>
  <!-- cachecol -->
  <path d="M62 150 Q100 172 138 150 L140 166 Q100 190 60 166Z" fill="#ef476f"/>
  <path d="M120 164 L132 196 L146 190 L138 160Z" fill="#d93a5e"/>
  <path d="M70 160 Q100 176 130 160" stroke="#ffd1dc" stroke-width="3" stroke-dasharray="5 6" fill="none" opacity=".8"/>
  <path d="M78 190 L72 202 M92 192 L90 204 M108 192 L110 204 M122 190 L128 202" stroke="#ffa63d" stroke-width="5" stroke-linecap="round"/>
</svg>`;
}
