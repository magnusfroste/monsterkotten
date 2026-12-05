// THE CONTENT OF THE APP: which patterns the child meets, at which level, and what Kotten says.
// The engine (app.js) knows nothing about patterns; art.js draws the pieces.
//
// A pattern is a unit that comes again and again: AB (röd blå röd blå …), AAB, ABB, ABC, AABB.
// Levels 1–3 per activity: 1 = AB with two clear choices; 2 = AAB/ABB and quieter differences
// (shape, size, what a wagon carries), three choices; 3 = ABC and AABB, three choices.

export const APP = {
  title: 'Vad kommer sen?',
  storageKey: 'monsterkotten', // progress is kept on this device under this name, nothing else
  roundLength: 5, // tasks per round in the three "find it" activities
  ownLength: 4, // patterns per round in "make your own"
  maxLevel: 3,
};

// What Kotten says: the same text as ljud/lines.json (each line is a recorded file ljud/<id>.mp3).
// The bubble shows it for the adult; the child hears it.
export const SAY = {
  hej: 'Hej! Jag är Kotten. Jag älskar mönster. Tryck på en bild, så börjar vi!',
  'f-parlor': 'Titta på pärlbandet. Vilken pärla kommer sen? Tryck på den.',
  'f-tag': 'Titta på tåget. Vilken vagn kommer sen? Tryck på den.',
  'f-staket': 'Titta på staketet. Vilken bräda kommer sen? Tryck på den.',
  'f-spar': 'Titta på spåren i sanden. Vilket spår kommer sen? Tryck på det.',
  'f-bilder': 'Titta på hyllan. Vilken sak kommer sen? Tryck på den.',
  'm-parlor': 'Oj! En pärla har ramlat bort. Vilken pärla ska sitta i hålet?',
  'm-tag': 'Oj! En vagn har rullat iväg. Vilken vagn ska vara i hålet?',
  'm-staket': 'Oj! En bräda har trillat bort. Vilken bräda ska vara i hålet?',
  'm-spar': 'Oj! Ett spår har blåst bort. Vilket spår ska vara i hålet?',
  'm-bilder': 'Oj! En sak har försvunnit från hyllan. Vilken sak ska vara i hålet?',
  'l-lyssna': 'Lyssna och titta! Vad kommer sen? Tryck på den.',
  'h-lyssna': 'Nästan! Vi lyssnar en gång till. Vad kommer sen?',
  'h-fortsatt': 'Nästan! Titta från början. Vad kommer igen och igen?',
  'h-peka': 'Nästan! Peka på varje sak från början. Vad kommer efter den sista?',
  'h-fattas': 'Nästan! Titta på dem som är bredvid hålet.',
  'h-eget': 'Nästan! Titta på ditt mönster från början. Vad kommer sen?',
  visa: 'Titta, den här ska vara där. Nu är mönstret helt!',
  'ratt-1': 'Ja! Det stämmer.',
  'ratt-2': 'Precis! Mönstret fortsätter.',
  'ratt-3': 'Snyggt! Du hittade mönstret.',
  'ratt-4': 'Ja! Igen och igen, precis så.',
  'ratt-5': 'Bra lyssnat!',
  'e-start2': 'Nu gör du ett eget mönster! Lägg två pärlor i ringarna.',
  'e-start3': 'Nu gör du ett eget mönster! Lägg tre pärlor i ringarna.',
  'e-kotten': 'Vad fint! Nu fortsätter jag ditt mönster. Titta!',
  'e-dintur': 'Nu är det din tur. Fortsätt mönstret!',
  'e-klart': 'Wow! Ditt mönster kommer igen och igen.',
  niva: 'Oj, nu blir det lite klurigare. Det klarar du!',
  klar: 'Hurra! Du klarade alla mönster. Vill du spela en gång till?',
  kittlas: 'Hihi! Det kittlas!',
};

// The four pictures on the start screen. `label` is for the adult (and screen readers).
export const ACTIVITIES = [
  { id: 'fortsatt', label: 'Vad kommer sen?', practises: 'fortsätta ett mönster' },
  { id: 'fattas', label: 'Vad fattas?', practises: 'hitta det som fattas i ett mönster' },
  { id: 'ljud', label: 'Ljudmönster', practises: 'höra och fortsätta ett ljudmönster' },
  { id: 'eget', label: 'Eget mönster', practises: 'göra ett eget mönster' },
];

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const shuffle = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
const between = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

// ---- values a pattern can be made of ----
// Colours: red and green never in the same pattern (or among its choices), so a child who does not
// see red from green is never stuck – and the colours differ in lightness too.
const COLOR_POOL = ['red', 'yellow', 'blue', 'green', 'purple', 'orange'];
function colors(n) {
  const out = [];
  for (const c of shuffle(COLOR_POOL)) {
    if (out.length === n) break;
    if ((c === 'red' && out.includes('green')) || (c === 'green' && out.includes('red'))) continue;
    if ((c === 'orange' && (out.includes('red') || out.includes('yellow'))) || ((c === 'red' || c === 'yellow') && out.includes('orange'))) continue;
    out.push(c);
  }
  return out;
}
const CARGO = ['apple', 'banan', 'kotte', 'sten', 'boll', 'sol'];
const THINGS = ['apple', 'banan', 'kotte', 'sten', 'boll', 'blomma', 'katt', 'mus', 'bil', 'sol'];

// Each theme offers dimensions; a dimension gives `n` different pieces (or null when it has too few).
// `quiet` marks the subtler differences (level 2 and up).
const THEMES = {
  parlor: [
    { dim: 'colour', make: (n) => colors(n).map((color) => ({ kind: 'bead', color, shape: 'round' })) },
    { dim: 'shape', quiet: true, make: (n) => { const color = pick(['red', 'blue', 'purple', 'yellow']); return shuffle(['round', 'square', 'star', 'triangle']).slice(0, n).map((shape) => ({ kind: 'bead', color, shape })); } },
    { dim: 'size', quiet: true, max: 2, make: (n) => { const color = pick(['red', 'blue', 'purple', 'green']); return shuffle(['big', 'small']).slice(0, n).map((size) => ({ kind: 'bead', color, shape: 'round', size })); } },
  ],
  tag: [
    { dim: 'colour', make: (n) => colors(n).map((color) => ({ kind: 'wagon', color })) },
    { dim: 'cargo', quiet: true, make: (n) => { const color = pick(['blue', 'red', 'purple']); return shuffle(CARGO).slice(0, n).map((cargo) => ({ kind: 'wagon', color, cargo })); } },
  ],
  staket: [
    { dim: 'height', max: 2, make: (n) => shuffle([true, false]).slice(0, n).map((tall) => ({ kind: 'board', color: 'wood', tall })) },
    { dim: 'colour', quiet: true, make: (n) => colors(n).map((color) => ({ kind: 'board', color, tall: true })) },
  ],
  spar: [
    { dim: 'print', make: (n) => shuffle(['fot', 'tass', 'fagel']).slice(0, n).map((foot) => ({ kind: 'print', foot })) },
  ],
  bilder: [
    { dim: 'thing', make: (n) => shuffle(THINGS).slice(0, n).map((pic) => ({ kind: 'thing', pic })) },
  ],
};

export const keyOf = (p) => JSON.stringify([p.kind, p.color, p.shape, p.size, p.cargo, p.tall, p.foot, p.pic, p.sound]);

const UNITS = { 1: ['AB'], 2: ['AAB', 'ABB', 'AB'], 3: ['ABC', 'AABB', 'ABC', 'ABB'] };
const distinct = (unit) => new Set(unit).size;

// build the row: the unit repeated to `length`, as pieces
const repeat = (unit, values, length) => Array.from({ length }, (_, i) => values[unit.charCodeAt(i % unit.length) - 65]);

let lastTheme = null;
// One "find it" task: mode 'next' (what comes next?) or 'gap' (what is missing?)
export function makeRowTask(mode, level) {
  const theme = pick(Object.keys(THEMES).filter((t) => t !== lastTheme));
  lastTheme = theme;
  let unit = pick(UNITS[level]);
  const choiceCount = level === 1 ? 2 : 3;
  // dimensions that suit: level 1 only the clear ones; enough values for the unit and the choices
  let dims = THEMES[theme].filter((d) => (level === 1 ? !d.quiet : true));
  dims = dims.filter((d) => (d.max || 9) >= distinct(unit));
  let dim = pick(dims);
  if (!dim) { dim = THEMES[theme][0]; unit = 'AB'; }
  // level 2's plain AB belongs to the quieter differences, so it is not easier than level 1
  if (level === 2 && unit === 'AB') { const quiet = THEMES[theme].filter((d) => d.quiet); if (quiet.length) dim = pick(quiet); }
  const n = Math.min(dim.max || 9, Math.max(distinct(unit), choiceCount));
  const values = dim.make(n);
  const used = values.slice(0, distinct(unit));

  const maxSlots = theme === 'tag' ? 7 : 8;
  let row; let gapIndex;
  if (mode === 'next') {
    const shown = unit.length === 2 ? between(4, 6) : between(6, Math.min(7, maxSlots - 1));
    row = repeat(unit, used, shown + 1);
    gapIndex = shown;
  } else {
    const total = Math.min(maxSlots, unit.length === 2 ? 7 : between(7, 8));
    row = repeat(unit, used, total);
    gapIndex = between(2, total - 2);
  }
  const answer = row[gapIndex];
  const choices = shuffle(values.slice(0, Math.max(2, Math.min(choiceCount, values.length))));
  if (!choices.some((c) => keyOf(c) === keyOf(answer))) choices[0] = answer;
  return {
    type: 'row', mode, theme, unit, dim: dim.dim, row, gapIndex, answer, choices: shuffle(choices),
    say: `${mode === 'next' ? 'f' : 'm'}-${theme}`,
    hints: mode === 'next' ? ['h-fortsatt', 'h-peka'] : ['h-fattas'],
  };
}

// One sound pattern: drum, clap and bell, heard one after the other and seen as pictures
export function makeSoundTask(level) {
  const unit = level === 1 ? 'AB' : level === 2 ? pick(['AAB', 'ABB']) : pick(['ABC', 'ABC', 'AABB']);
  const pool = level === 1 ? shuffle(['trumma', 'klapp']) : shuffle(['trumma', 'klapp', 'bjallra']);
  const values = pool.map((sound) => ({ kind: 'sound', sound }));
  const used = values.slice(0, distinct(unit));
  const shown = unit.length === 2 ? between(4, 5) : 6;
  const row = repeat(unit, used, shown + 1);
  const choiceCount = level === 3 ? 3 : 2;
  const choices = shuffle(values.slice(0, Math.max(distinct(unit), choiceCount)));
  return { type: 'sound', unit, row, gapIndex: shown, answer: row[shown], choices, say: 'l-lyssna', hints: ['h-lyssna'] };
}

// Make your own: the child fills `unit` rings, Kotten repeats it once, the child goes on
export const PALETTE = [
  { kind: 'bead', color: 'red', shape: 'round' },
  { kind: 'bead', color: 'yellow', shape: 'star' },
  { kind: 'bead', color: 'blue', shape: 'square' },
  { kind: 'bead', color: 'purple', shape: 'triangle' },
];
export function makeOwnTask(index) {
  const unit = index % 2 ? 3 : 2;
  return { type: 'own', unitLength: unit, total: unit === 2 ? 6 : 8, say: `e-start${unit}`, hints: ['h-eget'] };
}
