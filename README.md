# Vad kommer sen? – mönster med Kotten

A Skolappar app for förskolan (3–5 years): patterns with Kotten. Plain HTML, CSS and JavaScript,
no build step, no packages, no server. Built on Skolappar's "grund" starter (`app.js` is its engine,
extended with three kinds of play and drag-or-tap; the content is `tasks.js`, the pieces are drawn
in `art.js`).

## What the child does
Four pictures on the start screen. Each is a round (5 tasks, 4 in "Eget mönster"), then Kotten
cheers, the beads won fly onto Kottens pärlband (a collection on the start screen that grows) and
the child can play "en gång till".

1. **Vad kommer sen?** – a row (a pearl necklace, a train, a fence, footprints in the sand, things on
   a shelf) shows a pattern by colour, shape, size or picture; the child taps or drags what comes
   next (2–3 choices). When it is right the whole row hops, each piece with a note for its place in
   the pattern, and the train drives off.
2. **Vad fattas?** – the same rows with a gap in the middle: which one fell off?
3. **Ljudmönster** – drum, clap and bell, heard one after the other while each picture lights up
   (made with Web Audio, no files); the child chooses what comes next. 🗣️ plays it again.
4. **Eget mönster** – the child puts two or three beads in the rings, Kotten repeats the pattern,
   and the child continues it. No wrong answers while making; in the child's turn the beads must
   follow the child's own pattern.

Levels 1–3 for activities 1–3: AB with two choices → AAB/ABB and quieter differences (shape, size,
cargo), three choices → ABC and AABB. Up after three right on the first try in a row, down when
Kotten had to show the answer. A wrong try: a soft sound, the choice wiggles, a spoken hint; after
two tries Kotten shows the answer. No timer, no points to lose. Right is shown with ✓ and a sound,
never colour alone; red and green never meet in one pattern, and the colours differ in lightness.

## Lpfö 18 (förskolan's curriculum – no centralt innehåll, so `curriculum.json` is `[]`)
- Förskolan ska ge varje barn förutsättningar att utveckla sin förmåga att urskilja, uttrycka,
  undersöka och använda matematiska begrepp och sambanden mellan begreppen – här mönster, form,
  färg och storlek.
- … förmåga att föra och följa resonemang (vad kommer igen och igen, och varför?).
- Rytm och ljud (ljudmönster) knyter an till att skapa och uttrycka sig med musik.

## Files
- `tasks.js` – the patterns, levels and `SAY` (the text of each line) · `app.js` – the engine ·
  `art.js` – beads, wagons, engine, fence boards, footprints and the bell, drawn as SVG · `style.css`
- `ljud/` – 31 recorded lines (Shipholm `speak`, voice `omni`), texts in `ljud/lines.json`
- `bilder/` – drum, apple, banana, sun, cat, mouse, car (from Rimma med Kotten), pine cone and stone
  (Kotten städar), tulip (Årstiderna), ball (Trafikkotten): all Shipholm `draw` pictures copied from
  the other Skolappar förskola apps; `klapp.svg` (clapping hands) drawn by hand from the hand in
  Sinnena. No new `draw` pictures are used (two attempts: one did not read well, one failed).
- `kotten/` – Skolappar's official Kotten pictures (skolappar.org/kotten/<mood>.svg)

## Play data
Through Skolappar's snippet (`window.skolappar?.event`): `round_start`, `round_done` (percent right on
the first try), `level` (fortsätt 1–3, fattas 4–6, ljud 7–9, eget 10), `hint`, `sound_off`.
Progress (levels, beads, today's rounds for the adult's "I dag") is kept in `localStorage` only.

## Voice
Röst: OmniVoice (k2-fsa, CC BY-NC) – full attribution in the "För vuxna" box.
