# Vad kommer sen? – mönster med Kotten

Mönster med Kotten: vad kommer sen på pärlbandet, tåget och staketet? Hitta det som fattas, lyssna på ljudmönster och gör ett eget mönster.

![Vad kommer sen? – mönster med Kotten](https://www.skolappar.org/images/462c40d7b017a84e925ef0d81f870c0b.png)

**Spela:** https://monsterkotten.skolappar.org · **På Skolappar:** [skolappar.org/app/monsterkotten](https://www.skolappar.org/app/monsterkotten) · öppen källkod (MIT)

## Om appen

Barnet tittar på en rad – ett pärlband, ett tåg, ett staket, spår i sanden eller saker på en hylla – och trycker eller drar det som kommer sen. Mönstren växer försiktigt, från AB (röd, blå, röd, blå) via AAB och ABB till ABC och AABB, med färg, form, storlek och bilder. I ljudmönstret hörs trumma, handklapp och bjällra medan bilderna lyser upp, och i Eget mönster lägger barnet egna pärlor som Kotten fortsätter. Allt läses upp och inget kräver läsning; fel ger en vänlig ledtråd, och efter två försök visar Kotten svaret. Gratis, ingen reklam och inga köp.

## Läroplanen

Vad kommer sen? är gjord för förskolan och utgår från förskolans läroplan, Lpfö 18.

- Förskolan ska ge varje barn förutsättningar att utveckla sin förmåga att urskilja, uttrycka,
  undersöka och använda matematiska begrepp och sambanden mellan begreppen – här mönster, form,
  färg och storlek.
- … förmåga att föra och följa resonemang (vad kommer igen och igen, och varför?).
- Rytm och ljud (ljudmönster) knyter an till att skapa och uttrycka sig med musik.

## Om Skolappar

Vad kommer sen? är en av apparna på [Skolappar](https://www.skolappar.org) – enkla pedagogiska appar som föräldrar bygger för att göra lärande tillgängligt för alla barn. Apparna följer svensk läroplan (Lpfö 18 för förskolan, Lgr22 för grundskolan), är gratis att använda och är öppen källkod. Vad kommer sen? körs på [Shipholm](https://shipholm.com), som driftar appar på servrar i EU.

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

## Bygg en egen app

Koppla din AI-agent (Claude, ChatGPT, Cursor med flera) till `https://www.skolappar.org/mcp`. Agenten får byggguiden, färdiga startmallar, maskoten Kotten och kontrollerna, och den skickar in den färdiga appen för granskning.

Appen kan publiceras var som helst med en publik https-adress. [Shipholm](https://shipholm.com) är gjort för det: agenten publicerar i ett steg, varje push till `main` blir en ny version och appen körs i Europa.

## Licens

Koden är öppen källkod under MIT-licensen – se [LICENSE](LICENSE).
