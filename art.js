// The pieces a pattern is made of, drawn as SVG in code: beads, wagons, fence boards, footprints,
// things on a shelf and instruments. One style: soft flat colours and a thick dark outline, like the
// pictures in bilder/. Every piece is a square (viewBox 0 0 100 100) so a row lines up on any screen.

export const INK = '#2b2a33';

// Colours with clearly different lightness, so a colour pattern can also be seen without colour vision
// (red and green never meet in the same pattern – see tasks.js).
export const COLORS = {
  red: '#e0483e',
  yellow: '#f7cc2c',
  blue: '#2f5fc0',
  green: '#47a752',
  purple: '#8d5ad0',
  orange: '#f08a24',
  pink: '#f39bc0',
};

const svg = (body, label) => `<svg viewBox="0 0 100 100" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const star = (cx, cy, r) => {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.48 : r;
    pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`);
  }
  return pts.join(' ');
};
const shine = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="0.55"/>`;

// ---- beads on a string ----
function bead({ color = 'red', shape = 'round', size = 'mid' }) {
  const fill = COLORS[color];
  const r = size === 'big' ? 40 : size === 'small' ? 21 : 31;
  const s = `fill="${fill}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"`;
  let body;
  if (shape === 'square') body = `<rect x="${50 - r * 0.9}" y="${50 - r * 0.9}" width="${r * 1.8}" height="${r * 1.8}" rx="${r * 0.3}" ${s}/>${shine(50 - r * 0.45, 50 - r * 0.45, r * 0.16)}`;
  else if (shape === 'star') body = `<polygon points="${star(50, 53, r * 1.18)}" ${s}/>${shine(46, 44, r * 0.13)}`;
  else if (shape === 'triangle') body = `<polygon points="50,${50 - r * 1.05} ${50 + r * 1.1},${50 + r * 0.85} ${50 - r * 1.1},${50 + r * 0.85}" ${s}/>${shine(46, 50 - r * 0.2, r * 0.14)}`;
  else body = `<circle cx="50" cy="50" r="${r}" ${s}/>${shine(50 - r * 0.38, 50 - r * 0.38, r * 0.2)}`;
  const names = { round: 'rund', square: 'fyrkantig', star: 'stjärna', triangle: 'trekantig' };
  const sizes = { big: 'stor ', small: 'liten ', mid: '' };
  return svg(body, `${sizes[size]}${COLOR_NAMES[color]} ${names[shape]} pärla`);
}

export const COLOR_NAMES = { red: 'röd', yellow: 'gul', blue: 'blå', green: 'grön', purple: 'lila', orange: 'orange', pink: 'rosa' };

// ---- a train wagon: a coloured box car, or an open wagon carrying a picture ----
function wagon({ color = 'red', cargo }) {
  const wheels = `<circle cx="28" cy="84" r="10" fill="#4a4a55" stroke="${INK}" stroke-width="4"/><circle cx="72" cy="84" r="10" fill="#4a4a55" stroke="${INK}" stroke-width="4"/>`;
  const hook = `<rect x="0" y="66" width="8" height="6" fill="${INK}"/>`;
  if (cargo) {
    const body = `<rect x="7" y="56" width="86" height="24" rx="5" fill="${COLORS[color]}" stroke="${INK}" stroke-width="5"/>`;
    return svg(`${hook}<image href="bilder/${cargo}.svg" x="16" y="6" width="68" height="56" preserveAspectRatio="xMidYMax meet"/>${body}${wheels}`, `vagn med ${CARGO_NAMES[cargo] || cargo}`);
  }
  const body = `<rect x="7" y="26" width="86" height="54" rx="6" fill="${COLORS[color]}" stroke="${INK}" stroke-width="5"/><rect x="20" y="36" width="24" height="18" rx="3" fill="#fff" opacity="0.6" stroke="${INK}" stroke-width="3"/><rect x="56" y="36" width="24" height="18" rx="3" fill="#fff" opacity="0.6" stroke="${INK}" stroke-width="3"/>`;
  return svg(`${hook}${body}${wheels}`, `${COLOR_NAMES[color]} vagn`);
}
export const CARGO_NAMES = { apple: 'äpple', banan: 'banan', sol: 'sol', kotte: 'kotte', sten: 'sten', blomma: 'blomma', katt: 'katt', mus: 'mus', bil: 'bil', boll: 'boll' };

// the engine at the front, facing left (the train drives off to the left when the pattern is whole)
export function engine() {
  return `<svg viewBox="0 0 110 100" role="img" aria-label="lok" xmlns="http://www.w3.org/2000/svg">
    <rect x="62" y="14" width="40" height="66" rx="5" fill="#3f8f8a" stroke="${INK}" stroke-width="5"/>
    <rect x="70" y="24" width="24" height="20" rx="3" fill="#cfeaf2" stroke="${INK}" stroke-width="4"/>
    <rect x="14" y="40" width="54" height="40" rx="8" fill="#3f8f8a" stroke="${INK}" stroke-width="5"/>
    <rect x="22" y="18" width="14" height="24" rx="3" fill="#4a4a55" stroke="${INK}" stroke-width="4"/>
    <polygon points="14,70 2,86 18,86" fill="#e0483e" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="10" cy="56" r="5" fill="#f7cc2c" stroke="${INK}" stroke-width="3"/>
    <circle cx="36" cy="84" r="11" fill="#4a4a55" stroke="${INK}" stroke-width="4"/>
    <circle cx="82" cy="84" r="11" fill="#4a4a55" stroke="${INK}" stroke-width="4"/>
    <circle class="puff" cx="29" cy="8" r="7" fill="#fff" stroke="#9aa" stroke-width="2"/>
  </svg>`;
}

// ---- a fence board: tall or short, painted ----
function board({ color = 'wood', tall = true }) {
  const fill = color === 'wood' ? '#d39a5c' : COLORS[color];
  const top = tall ? 6 : 46;
  const body = `<polygon points="31,${top + 14} 50,${top} 69,${top + 14} 69,96 31,96" fill="${fill}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="${top + 26}" r="3" fill="${INK}"/>`;
  return svg(body, `${tall ? 'hög' : 'låg'} ${color === 'wood' ? '' : COLOR_NAMES[color] + ' '}bräda`);
}

// ---- footprints in the sand: a child's foot, a cat's paw, a bird's foot ----
function print({ foot: kind = 'fot' }) {
  const c = '#7a4f33';
  let body;
  if (kind === 'fot') {
    body = `<path d="M38 40 C30 58 32 86 48 92 C62 96 68 82 64 66 C62 56 66 46 62 38 C56 28 42 30 38 40 Z" fill="${c}"/>`
      + [[36, 26, 7], [47, 19, 5.5], [57, 19, 5], [65, 24, 4.5], [70, 31, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
  } else if (kind === 'tass') {
    body = `<path d="M50 52 C34 52 24 66 28 78 C32 90 44 86 50 86 C56 86 68 90 72 78 C76 66 66 52 50 52 Z" fill="${c}"/>`
      + [[26, 44, 8, 10], [42, 30, 8, 11], [58, 30, 8, 11], [74, 44, 8, 10]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`).join('');
  } else {
    body = `<g stroke="${c}" stroke-width="8" stroke-linecap="round" fill="none"><path d="M50 62 L50 92"/><path d="M50 62 L28 22"/><path d="M50 62 L50 14"/><path d="M50 62 L72 22"/></g>`;
  }
  const names = { fot: 'fotspår', tass: 'tassavtryck', fagel: 'fågelspår' };
  return svg(body, names[kind]);
}

// ---- a thing on a shelf: a picture from bilder/ ----
function thing({ pic }) {
  return svg(`<image href="bilder/${pic}.svg" x="4" y="4" width="92" height="92" preserveAspectRatio="xMidYMax meet"/>`, CARGO_NAMES[pic] || pic);
}

// ---- instruments for the sound patterns ----
export const INSTRUMENT_NAMES = { trumma: 'trumma', klapp: 'handklapp', bjallra: 'bjällra' };
function instrument({ sound }) {
  if (sound === 'bjallra') {
    const body = `<rect x="44" y="6" width="12" height="26" rx="4" fill="#a8703f" stroke="${INK}" stroke-width="5"/>
      <path d="M50 28 C30 28 26 48 24 66 L18 76 L82 76 L76 66 C74 48 70 28 50 28 Z" fill="#f2bf2a" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="50" cy="84" r="8" fill="#c98f14" stroke="${INK}" stroke-width="4"/>
      <path d="M36 44 C34 52 33 58 32 64" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.6" fill="none"/>`;
    return svg(body, 'bjällra');
  }
  const src = sound === 'klapp' ? 'klapp' : 'trumma';
  return svg(`<image href="bilder/${src}.svg" x="2" y="2" width="96" height="96"/>`, INSTRUMENT_NAMES[sound]);
}

export function piece(p) {
  switch (p.kind) {
    case 'bead': return bead(p);
    case 'wagon': return wagon(p);
    case 'board': return board(p);
    case 'print': return print(p);
    case 'thing': return thing(p);
    case 'sound': return instrument(p);
    default: return svg('', '');
  }
}

// the empty place where the next piece goes
export function gap() {
  return `<svg viewBox="0 0 100 100" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="50" r="38" fill="#fff" fill-opacity="0.85" stroke="${INK}" stroke-width="4" stroke-dasharray="10 8"/><text x="50" y="66" text-anchor="middle" font-size="46" font-weight="800" font-family="system-ui, sans-serif" fill="${INK}">?</text></svg>`;
}

// an empty ring in "make your own pattern"
export function ring(mark) {
  return `<svg viewBox="0 0 100 100" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="50" r="36" fill="#fff" fill-opacity="${mark ? 0.95 : 0.5}" stroke="${mark ? '#e07a1f' : '#9a9384'}" stroke-width="${mark ? 6 : 4}" stroke-dasharray="${mark ? '' : '8 8'}"/></svg>`;
}
