// The engine: rounds, feedback, rising difficulty, sound, recorded speech, Kotten's moods, reward and
// progress kept on the device. Built on Skolappar's "grund" starter, extended with three kinds of play
// (a row with a gap, a sound pattern, make your own) and drag-or-tap. The content is in tasks.js,
// the pieces are drawn in art.js.
import { APP, SAY, ACTIVITIES, makeRowTask, makeSoundTask, makeOwnTask, PALETTE, keyOf } from './tasks.js';
import { piece, engine, gap, ring } from './art.js';

const $ = (id) => document.getElementById(id);
const el = (tag, className, html) => { const e = document.createElement(tag); if (className) e.className = className; if (html != null) e.innerHTML = html; return e; };
// `alive` changes when a round starts or the child goes home: whatever was still waiting from before
// (a praise, the next task, Kotten's turn) simply never goes on
let alive = 0;
const gate = (promise) => { const me = alive; return promise.then((v) => (me === alive ? v : new Promise(() => {}))); };
const wait = (ms) => gate(new Promise((r) => setTimeout(r, ms)));
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const screens = ['start', 'task', 'done'];
let screen = 'start';
const show = (name) => {
  screen = name;
  screens.forEach((s) => { $(s).hidden = s !== name; });
  $('home').hidden = name === 'start';
  $('progress').hidden = name !== 'task';
};

// ---- progress, on this device only (no account, nothing leaves the device) ----
const store = {
  read() {
    try { return JSON.parse(localStorage.getItem(APP.storageKey)) || {}; } catch { return {}; }
  },
  write(patch) {
    try { localStorage.setItem(APP.storageKey, JSON.stringify({ ...this.read(), ...patch })); } catch { /* private mode: play without saving */ }
  },
};
const todayKey = () => new Date().toISOString().slice(0, 10);
function today() {
  const t = store.read().today;
  return t && t.date === todayKey() ? t : { date: todayKey(), rounds: {}, patterns: 0 };
}

// ---- what the maker learns: anonymous counts through skolappar's snippet (kotten.js), if it is loaded ----
const report = (name, value) => window.skolappar?.event(name, value);

// ---- the revision: from skolappar:version and skolappar:updated in <head>, shown on the start screen ----
(() => {
  const meta = (name) => document.querySelector(`meta[name="skolappar:${name}"]`)?.content?.trim();
  const at = $('version');
  if (at && meta('version')) at.textContent = `Version ${meta('version')}${meta('updated') ? ` · uppdaterad ${meta('updated')}` : ''}`;
})();

// ---- sound effects and instruments: made in the browser, so there are no files to load or license ----
let soundOn = store.read().sound !== false;
let audio;
function ac() {
  audio ||= new (window.AudioContext || window.webkitAudioContext)();
  if (audio.state === 'suspended') audio.resume();
  return audio;
}
function tone(notes, volume = 0.12, type = 'sine') {
  if (!soundOn) return;
  try {
    const a = ac();
    let at = a.currentTime;
    for (const [hz, seconds] of notes) {
      const osc = a.createOscillator();
      const gain = a.createGain();
      osc.type = type;
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(volume, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + seconds);
      osc.connect(gain).connect(a.destination);
      osc.start(at);
      osc.stop(at + seconds);
      at += seconds * 0.8;
    }
  } catch { /* no sound on this device: the app works without it */ }
}
let noise;
function noiseBuffer(a) {
  if (noise) return noise;
  noise = a.createBuffer(1, a.sampleRate * 0.4, a.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noise;
}
const instruments = {
  trumma() {
    const a = ac(); const t = a.currentTime;
    const o = a.createOscillator(); const g = a.createGain();
    o.frequency.setValueAtTime(160, t);
    o.frequency.exponentialRampToValueAtTime(48, t + 0.32);
    g.gain.setValueAtTime(0.7, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.46);
  },
  klapp() {
    const a = ac(); const t = a.currentTime;
    [0, 0.011, 0.024].forEach((k, i, all) => {
      const src = a.createBufferSource(); src.buffer = noiseBuffer(a);
      const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = 0.9;
      const g = a.createGain();
      g.gain.setValueAtTime(0.9, t + k);
      g.gain.exponentialRampToValueAtTime(0.001, t + k + (i === all.length - 1 ? 0.2 : 0.012));
      src.connect(f).connect(g).connect(a.destination); src.start(t + k); src.stop(t + k + 0.22);
    });
  },
  bjallra() {
    const a = ac(); const t = a.currentTime;
    [[1320, 0.22], [3560, 0.07], [2640, 0.05]].forEach(([hz, v]) => {
      const o = a.createOscillator(); const g = a.createGain();
      o.frequency.value = hz;
      g.gain.setValueAtTime(v, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.1);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + 1.12);
    });
  },
};
function play(sound) { if (soundOn) try { instruments[sound](); } catch { /* no sound */ } }
const NOTES = [523, 659, 784, 988];
const sounds = {
  pop: () => tone([[620, 0.07], [930, 0.1]]),
  note: (i) => tone([[NOTES[i % NOTES.length], 0.22]], 0.1, 'triangle'),
  right: () => tone([[660, 0.12], [880, 0.2]]),
  wrong: () => tone([[260, 0.18]]),
  done: () => tone([[523, 0.12], [659, 0.12], [784, 0.12], [1047, 0.3]]),
};
function paintSound() {
  $('sound').textContent = soundOn ? '🔊' : '🔇';
  $('sound').setAttribute('aria-pressed', String(soundOn));
  $('sound').setAttribute('aria-label', soundOn ? 'Ljud på' : 'Ljud av');
}

// ---- speech: recorded lines (ljud/<id>.mp3), the same voice on every device and offline too. No browser
// speech, not even as a fallback: without the file the line is simply not heard – Kotten's bubble shows it. ----
let playing = null;
let stopPlaying = null;
let current = 'hej';
function speak(id) {
  if (stopPlaying) stopPlaying();
  return new Promise((resolve) => {
    if (!soundOn || !id) { resolve(); return; }
    const line = new Audio(`ljud/${id}.mp3`);
    playing = line;
    const end = () => {
      if (playing === line) { playing = null; stopPlaying = null; }
      resolve();
    };
    stopPlaying = () => { line.pause(); end(); };
    line.addEventListener('ended', end);
    line.addEventListener('error', end);
    line.play().catch(end);
  });
}
// Kotten says a line: the bubble shows it (for the adult), the recording plays (for the child)
function say(id, mood) {
  current = id;
  const bubble = screen === 'start' ? $('hello-text') : $('prompt');
  bubble.textContent = SAY[id] || '';
  if (mood) setMood(mood);
  return speak(id);
}
// wait for a line, but never longer than `ms` (a line that cannot play must not stop the game)
const sayAndWait = (id, mood, ms = 6500) => gate(Promise.race([say(id, mood), wait(ms)]));
function setMood(mood) {
  const img = $('kotten');
  if (!img.src.endsWith(`kotten/${mood}.svg`)) img.src = `kotten/${mood}.svg`;
}
function bounce(node) {
  if (!node) return;
  node.classList.remove('bounce');
  void node.offsetWidth; // restart the animation
  node.classList.add('bounce');
}

// ---- levels, one per activity ----
const levels = { ...(store.read().levels || {}) };
const levelOf = (activity) => Math.min(levels[activity] || 1, APP.maxLevel);
// for the snippet: one number per activity and level (fortsätt 1–3, fattas 4–6, ljud 7–9, eget 10)
const levelCode = (activity) => ACTIVITIES.findIndex((a) => a.id === activity) * APP.maxLevel + levelOf(activity);

// ---- a round ----
let round; // { activity, length, index, firstTry, streak, levelUp }
let task; // the task on the screen; task.tries counts wrong tries, task.shown when Kotten showed the answer
let busy = false;
let seq = 0; // a running sound pattern stops when this changes

function paintProgress() {
  const bar = $('progress');
  bar.replaceChildren();
  for (let i = 0; i < round.length; i++) {
    const pip = el('span', i < round.index ? 'pip done' : i === round.index ? 'pip now' : 'pip', i < round.index ? piece(PALETTE[i % PALETTE.length]) : '');
    bar.append(pip);
  }
  bar.setAttribute('aria-valuenow', String(round.index));
  bar.setAttribute('aria-valuemax', String(round.length));
}

function start(activity) {
  alive += 1;
  if (stopPlaying) stopPlaying();
  round = { activity, length: activity === 'eget' ? APP.ownLength : APP.roundLength, index: 0, firstTry: 0, streak: 0, levelUp: false };
  show('task');
  report('round_start');
  report('level', levelCode(activity));
  nextTask();
}

function makeTask() {
  const { activity } = round;
  if (activity === 'fortsatt') return makeRowTask('next', levelOf(activity));
  if (activity === 'fattas') return makeRowTask('gap', levelOf(activity));
  if (activity === 'ljud') return makeSoundTask(levelOf(activity));
  return makeOwnTask(round.index);
}

async function nextTask() {
  busy = false;
  seq += 1;
  task = makeTask();
  task.tries = 0;
  paintProgress();
  const stage = $('stage');
  stage.replaceChildren();
  stage.className = `stage t-${task.type}`;
  ({ row: renderRow, sound: renderSound, own: renderOwn })[task.type](stage);
  // for automatic play tests only: which piece is right (nothing on the screen shows it)
  stage.dataset.answer = task.answer ? keyOf(task.answer) : '';
  stage.dataset.n = String((+stage.dataset.n || 0) + 1);
  setMood('vantar');
  if (round.levelUp) {
    round.levelUp = false;
    await sayAndWait('niva', 'gillar', 4500);
  }
  if (task.type === 'sound') {
    const mine = seq;
    await sayAndWait(task.say, 'vantar', 5000);
    if (mine === seq) playSequence();
  } else say(task.say, 'vantar');
}

// ---- drag or tap: a choice can be dragged to its place or simply tapped ----
function draggable(node, { onPick, targets }) {
  node.addEventListener('click', (e) => { if (e.detail === 0) onPick(); }); // the keyboard
  node.addEventListener('pointerdown', (e) => {
    if (busy || node.disabled || e.button > 0) return;
    e.preventDefault();
    const box = node.getBoundingClientRect();
    const from = { x: e.clientX, y: e.clientY };
    let ghost = null;
    let over = null;
    try { node.setPointerCapture(e.pointerId); } catch { /* fine */ }
    const hit = (x, y) => targets().find((t) => {
      const r = t.getBoundingClientRect();
      const pad = Math.max(24, r.width * 0.4);
      return x > r.left - pad && x < r.right + pad && y > r.top - pad && y < r.bottom + pad;
    });
    const move = (ev) => {
      if (!ghost && Math.hypot(ev.clientX - from.x, ev.clientY - from.y) > 10) {
        ghost = node.cloneNode(true);
        ghost.classList.add('ghost');
        ghost.removeAttribute('id');
        ghost.style.width = `${box.width}px`;
        ghost.style.height = `${box.height}px`;
        document.body.append(ghost);
        node.classList.add('lifted');
      }
      if (!ghost) return;
      ghost.style.left = `${ev.clientX - box.width / 2}px`;
      ghost.style.top = `${ev.clientY - box.height / 2}px`;
      const now = hit(ev.clientX, ev.clientY);
      if (now !== over) { over?.classList.remove('over'); now?.classList.add('over'); over = now; }
    };
    const end = (ev, cancelled) => {
      node.removeEventListener('pointermove', move);
      node.removeEventListener('pointerup', up);
      node.removeEventListener('pointercancel', cancel);
      over?.classList.remove('over');
      node.classList.remove('lifted');
      if (ghost) {
        ghost.remove();
        if (!cancelled && hit(ev.clientX, ev.clientY)) onPick();
      } else if (!cancelled) onPick();
    };
    const up = (ev) => end(ev, false);
    const cancel = (ev) => end(ev, true);
    node.addEventListener('pointermove', move);
    node.addEventListener('pointerup', up);
    node.addEventListener('pointercancel', cancel);
  });
}

// ---- the row: a pearl necklace, a train, a fence, footprints or a shelf, with one gap ----
function buildRow(items, gapIndex, theme) {
  const wrap = el('div', `row-wrap theme-${theme}`);
  const row = el('div', 'row');
  row.style.setProperty('--count', String(items.length + (theme === 'tag' ? 1.1 : 0)));
  if (theme === 'tag') row.append(el('div', 'engine', engine()));
  items.forEach((p, i) => {
    const slot = el('div', `slot${i === gapIndex ? ' gap' : ''}${i % 2 ? ' odd' : ''}`, i === gapIndex ? gap() : piece(p));
    slot.dataset.i = String(i);
    row.append(slot);
  });
  wrap.append(row);
  return wrap;
}
const gapSlot = () => $('stage').querySelector('.slot.gap');

function renderChoices(stage, onPick) {
  const choices = el('div', `choices n${task.choices.length}`);
  task.choices.forEach((c) => {
    const button = el('button', 'choice', piece(c));
    button.type = 'button';
    button.setAttribute('aria-label', button.querySelector('svg')?.getAttribute('aria-label') || 'svar');
    button.dataset.key = keyOf(c);
    draggable(button, { onPick: () => onPick(button, c), targets: () => [gapSlot()].filter(Boolean) });
    choices.append(button);
  });
  stage.append(choices);
}

function renderRow(stage) {
  stage.append(buildRow(task.row, task.gapIndex, task.theme));
  renderChoices(stage, choose);
}

function renderSound(stage) {
  stage.append(buildRow(task.row, task.gapIndex, 'ljud'));
  renderChoices(stage, (button, c) => { play(c.sound); choose(button, c); });
}

// a sound pattern: each picture lights up while its sound plays, then the gap asks "what comes next?"
async function playSequence(withAnswer = false) {
  const mine = ++seq;
  const slots = [...$('stage').querySelectorAll('.slot')];
  for (const [i, slot] of slots.entries()) {
    if (mine !== seq) return;
    if (slot.classList.contains('gap')) break;
    slot.classList.add('beat');
    play(task.row[i].sound);
    await wait(task.row[i].sound === 'bjallra' ? 760 : 620);
    slot.classList.remove('beat');
  }
  if (mine === seq && !withAnswer) bounce(gapSlot());
}

function placeInGap(p) {
  const slot = gapSlot();
  if (!slot) return;
  slot.classList.remove('gap');
  slot.classList.add('placed');
  slot.innerHTML = piece(p);
  bounce(slot);
}

// the whole row "sings": each piece hops with a note for its place in the pattern (A, B, C …)
async function celebrateRow() {
  const slots = [...$('stage').querySelectorAll('.slot')];
  const unit = task.unit || '';
  for (const [i, slot] of slots.entries()) {
    if (task.type === 'sound') play(task.row[i].sound);
    else sounds.note(unit ? unit.charCodeAt(i % unit.length) - 65 : i);
    if (!calm()) bounce(slot);
    await wait(task.type === 'sound' ? 430 : 150);
  }
  if (task.theme === 'tag' && !calm()) {
    $('stage').querySelector('.row').classList.add('drive');
    await wait(1100);
  }
}

function choose(button, c) {
  if (busy || button.disabled) return;
  if (keyOf(c) === keyOf(task.answer)) {
    busy = true;
    seq += 1;
    button.classList.add('right');
    button.disabled = true;
    placeInGap(c);
    (async () => { await celebrateRow(); solved(); })();
    return;
  }
  wrong(button);
  if (task.tries >= 2) { showAnswer(); return; }
  const hint = task.hints[(task.tries - 1) % task.hints.length];
  (async () => {
    await sayAndWait(hint, 'forsok', 5500);
    if (task.type === 'sound' && !busy) playSequence();
  })();
}

// a wrong try: a gentle sound, the thing wiggles, Kotten looks encouraging. Nothing is lost.
function wrong(node) {
  task.tries += 1;
  report('hint');
  sounds.wrong();
  setMood('forsok');
  if (node) {
    node.classList.remove('wiggle');
    void node.offsetWidth;
    node.classList.add('wiggle');
  }
}

// Kotten shows the answer (after two tries), then the next task
async function showAnswer() {
  busy = true;
  seq += 1;
  task.shown = true;
  const right = [...$('stage').querySelectorAll('.choice')].find((b) => b.dataset.key === keyOf(task.answer));
  right?.classList.add('glow');
  setMood('granskar');
  await wait(700);
  placeInGap(task.answer);
  right?.classList.add('right');
  await sayAndWait('visa', 'granskar', 5000);
  await celebrateRow();
  await wait(soundOn ? 300 : 1500);
  solved();
}

// ---- make your own pattern: the child fills the rings, Kotten goes on, the child goes on ----
function renderOwn(stage) {
  task.made = [];
  task.phase = 'make';
  const items = Array.from({ length: task.total }, () => null);
  const wrap = el('div', 'row-wrap theme-parlor own');
  const row = el('div', 'row');
  row.style.setProperty('--count', String(task.total));
  items.forEach((_, i) => {
    const slot = el('div', `slot ring${i < task.unitLength ? ' mine' : ''}`, ring(i < task.unitLength));
    slot.dataset.i = String(i);
    slot.addEventListener('click', () => {
      // while making: tap a bead in a ring to take it away again
      if (task.phase !== 'make' || busy || !task.made[i]) return;
      task.made[i] = null;
      slot.innerHTML = ring(true);
      slot.classList.remove('filled');
      sounds.wrong();
    });
    row.append(slot);
  });
  wrap.append(row);
  stage.append(wrap);
  const palette = el('div', 'choices palette n4');
  PALETTE.forEach((p) => {
    const button = el('button', 'choice', piece(p));
    button.type = 'button';
    button.setAttribute('aria-label', button.querySelector('svg')?.getAttribute('aria-label') || 'pärla');
    button.dataset.key = keyOf(p);
    draggable(button, { onPick: () => ownPick(button, p), targets: () => [...$('stage').querySelectorAll('.slot.next')] });
    palette.append(button);
  });
  stage.append(palette);
  markNext();
}

const ownSlots = () => [...$('stage').querySelectorAll('.slot')];
function nextEmpty() {
  const from = task.phase === 'make' ? 0 : task.unitLength * 2;
  const to = task.phase === 'make' ? task.unitLength : task.total;
  for (let i = from; i < to; i++) if (!task.made[i]) return i;
  return -1;
}
function markNext() {
  const at = nextEmpty();
  ownSlots().forEach((s, i) => s.classList.toggle('next', i === at && task.phase !== 'kotten'));
  $('stage').dataset.answer = task.phase === 'child' && at >= 0 ? keyOf(task.made[at % task.unitLength]) : '';
  $('stage').dataset.phase = task.phase;
}
function fillOwn(i, p) {
  task.made[i] = p;
  const slot = ownSlots()[i];
  slot.innerHTML = piece(p);
  slot.classList.add('filled');
  bounce(slot);
}

function ownPick(button, p) {
  if (busy) return;
  const i = nextEmpty();
  if (i < 0) return;
  if (task.phase === 'make') {
    fillOwn(i, p);
    sounds.pop();
    if (nextEmpty() < 0) kottenGoesOn(); else markNext();
    return;
  }
  // the child's turn: the bead must be the one that comes next in the child's own pattern
  const expected = task.made[i % task.unitLength];
  if (keyOf(p) === keyOf(expected)) {
    fillOwn(i, p);
    sounds.note(i % task.unitLength);
    task.slotTries = 0;
    if (nextEmpty() < 0) ownDone(); else markNext();
    return;
  }
  task.slotTries = (task.slotTries || 0) + 1;
  wrong(button);
  if (task.slotTries >= 2) {
    // Kotten shows which one: it glows and goes in
    busy = true;
    task.shown = true;
    const right = [...$('stage').querySelectorAll('.choice')].find((b) => b.dataset.key === keyOf(expected));
    right?.classList.add('glow');
    setMood('granskar');
    const me = alive;
    setTimeout(() => {
      if (me !== alive) return;
      right?.classList.remove('glow');
      fillOwn(i, expected);
      task.slotTries = 0;
      busy = false;
      if (nextEmpty() < 0) ownDone(); else { markNext(); setMood('vantar'); }
    }, 1200);
    return;
  }
  sayAndWait(task.hints[0], 'forsok', 5000);
}

async function kottenGoesOn() {
  busy = true;
  task.phase = 'kotten';
  markNext();
  await sayAndWait('e-kotten', 'gillar', 5000);
  for (let i = task.unitLength; i < task.unitLength * 2; i++) {
    await wait(480);
    fillOwn(i, task.made[i - task.unitLength]);
    sounds.note(i - task.unitLength);
  }
  await wait(400);
  task.phase = 'child';
  markNext();
  busy = false;
  say('e-dintur', 'vantar');
}

async function ownDone() {
  busy = true;
  task.unit = 'ABCD'.slice(0, task.unitLength);
  ownSlots().forEach((s) => s.classList.remove('next'));
  await celebrateRow();
  sounds.right();
  await sayAndWait('e-klart', 'jublar', 4000);
  task.praised = true;
  solved();
}

// ---- one task solved ----
let praise = 0;
async function solved() {
  busy = true;
  const firstTry = task.tries === 0 && !task.shown;
  if (firstTry) { round.firstTry += 1; round.streak += 1; } else round.streak = 0;
  const { activity } = round;
  // difficulty: up after three right on the first try in a row, down when Kotten had to show the answer
  if (activity !== 'eget') {
    if (round.streak >= 3 && levelOf(activity) < APP.maxLevel) {
      levels[activity] = levelOf(activity) + 1;
      round.streak = 0;
      round.levelUp = true;
      report('level', levelCode(activity));
    } else if (task.shown && levelOf(activity) > 1) levels[activity] = levelOf(activity) - 1;
  }
  const t = today();
  t.patterns += 1;
  store.write({ levels, today: t, beads: (store.read().beads || 0) + 1 });
  round.index += 1;
  paintProgress();
  if (!task.shown && !task.praised) {
    sounds.right();
    praise = (praise % 4) + 1;
    const line = task.type === 'sound' && praise % 2 ? 'ratt-5' : `ratt-${praise}`;
    await Promise.all([sayAndWait(line, praise % 2 ? 'godkand' : 'gillar', 3500), wait(1000)]);
  }
  await wait(300);
  if (round.index >= round.length) finish(); else nextTask();
}

// ---- the end of a round: Kotten cheers, the beads won fly to Kotten's necklace ----
function finish() {
  const t = today();
  t.rounds[round.activity] = (t.rounds[round.activity] || 0) + 1;
  store.write({ today: t, levels });
  report('round_done', Math.round((round.firstTry / round.length) * 100));
  const won = $('won');
  won.replaceChildren();
  for (let i = 0; i < round.length; i++) {
    const b = el('span', 'won-bead', piece(PALETTE[i % PALETTE.length]));
    b.style.animationDelay = `${0.4 + i * 0.18}s`;
    won.append(b);
  }
  won.setAttribute('aria-label', `${round.length} nya pärlor till Kottens pärlband`);
  const reward = $('reward');
  reward.replaceChildren();
  for (let i = 0; i < 10; i++) {
    const span = el('span', '', piece(PALETTE[i % PALETTE.length]));
    const angle = (i / 10) * Math.PI * 2;
    span.style.setProperty('--dx', `${Math.cos(angle) * 9}em`);
    span.style.setProperty('--dy', `${Math.sin(angle) * 7}em`);
    reward.append(span);
  }
  show('done');
  sounds.done();
  setTimeout(() => { if (screen === 'done') say('klar'); }, 700);
}

// ---- the start screen: four pictures, Kotten's necklace, and the adult's summary ----
const MINI = {
  fortsatt: [{ kind: 'bead', color: 'red', shape: 'round' }, { kind: 'bead', color: 'yellow', shape: 'round' }, { kind: 'bead', color: 'red', shape: 'round' }, 'gap'],
  fattas: [{ kind: 'board', color: 'wood', tall: true }, { kind: 'board', color: 'wood', tall: false }, 'gap', { kind: 'board', color: 'wood', tall: false }],
  ljud: [{ kind: 'sound', sound: 'trumma' }, { kind: 'sound', sound: 'klapp' }, { kind: 'sound', sound: 'trumma' }, 'gap'],
  eget: [{ kind: 'bead', color: 'blue', shape: 'square' }, { kind: 'bead', color: 'yellow', shape: 'star' }, 'ring', 'ring'],
};
function paintMenu() {
  const menu = $('menu');
  menu.replaceChildren();
  for (const a of ACTIVITIES) {
    const button = el('button', `menu-item m-${a.id}`);
    button.type = 'button';
    button.setAttribute('aria-label', a.label);
    const mini = el('span', 'mini');
    for (const p of MINI[a.id]) mini.append(el('span', `mini-piece${p === 'gap' ? ' q' : ''}`, p === 'gap' ? gap() : p === 'ring' ? ring(true) : piece(p)));
    button.append(mini, el('span', 'menu-label', a.label));
    button.addEventListener('click', () => { sounds.pop(); start(a.id); });
    menu.append(button);
  }
}
function paintNecklace() {
  const beads = store.read().beads || 0;
  const box = $('necklace');
  box.replaceChildren();
  box.hidden = beads === 0;
  if (!beads) return;
  const string = el('div', 'string');
  for (let i = Math.max(0, beads - 24); i < beads; i++) string.append(el('span', 'n-bead', piece(PALETTE[i % PALETTE.length])));
  box.append(string, el('span', 'n-label', `Kottens pärlband: ${beads} ${beads === 1 ? 'pärla' : 'pärlor'}`));
  box.setAttribute('aria-label', `Kottens pärlband har ${beads} pärlor`);
}
function paintToday() {
  const t = today();
  const parts = ACTIVITIES.filter((a) => t.rounds[a.id]).map((a) => `${a.practises} (${t.rounds[a.id]})`);
  const rounds = Object.values(t.rounds).reduce((s, n) => s + n, 0);
  $('today').innerHTML = rounds || t.patterns
    ? `<b>I dag på den här enheten:</b> ${rounds} ${rounds === 1 ? 'omgång' : 'omgångar'} och ${t.patterns} klara mönster${parts.length ? ` – ${parts.join(', ')}` : ''}.`
    : '<b>I dag på den här enheten:</b> inga omgångar ännu.';
}
function home() {
  alive += 1;
  seq += 1;
  busy = false;
  if (stopPlaying) stopPlaying();
  show('start');
  paintNecklace();
  paintToday();
}

// ---- wiring ----
paintMenu();
paintNecklace();
paintToday();
paintSound();
$('hello').addEventListener('click', () => { bounce($('hello')); say('hej'); });
$('home').addEventListener('click', home);
$('back').addEventListener('click', home);
$('again').addEventListener('click', () => start(round.activity));
$('adult').addEventListener('toggle', paintToday);
$('kotten-btn').addEventListener('click', () => {
  bounce($('kotten-btn'));
  if (busy) return;
  const back = current;
  setMood('gillar');
  sayAndWait('kittlas', 'gillar', 2500).then(() => { if (screen === 'task' && !busy) { setMood('vantar'); $('prompt').textContent = SAY[back] || ''; current = back; } });
});
$('speak').addEventListener('click', async () => {
  if (screen === 'start') { say('hej'); return; }
  if (screen === 'done') { say('klar'); return; }
  if (!task) return;
  const id = task.type === 'own' ? (task.phase === 'make' ? task.say : 'e-dintur') : task.say;
  if (task.type === 'sound' && !busy) {
    const mine = ++seq;
    await sayAndWait(id, null, 5000);
    if (mine === seq) playSequence();
  } else say(id);
});
$('sound').addEventListener('click', () => {
  soundOn = !soundOn;
  store.write({ sound: soundOn });
  if (!soundOn && stopPlaying) stopPlaying();
  if (!soundOn) report('sound_off');
  paintSound();
});
