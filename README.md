# Gör som Kotten – rörelselek

A movement game for förskolan (children aged 3–5). Kotten shows and says a movement – jump three
times, stand on one leg, reach for the ceiling, spin around, crawl like a cat, sneak like a mouse,
stomp like an elephant, clap five times, touch your toes – and the child does it in the room. The
child (or the adult) taps **Klar!**. Where it fits Kotten counts aloud with the child (hopp 1, 2, 3).
A round is five movements and ends calmly: a circle grows and shrinks while Kotten says "andas in …
och andas ut" three times, then Kotten cheers and asks "en gång till?".

**Kotten säger** is a listening game: do the movement only when Kotten starts with "Kotten säger …",
otherwise stand still – then tap the picture of what you did ("Jag gjorde det" / "Jag stod still").
A wrong tap gives a gentle spoken hint, the button wiggles and the right one glows. Six turns a round;
two of them are tricks, three once a whole round went right at once.

Plain HTML, CSS and JavaScript, built on Skolappar's "grund" starter: `tasks.js` holds the movements
and rounds, `app.js` the engine. No build step, no packages, no server, no camera, no microphone.

## Lpfö 18 (no curriculum ids for förskolan; `curriculum.json` is empty)

- *Motorik, koordinationsförmåga och kroppsuppfattning* – the movements themselves, balance (one leg),
  big and small movements (elephant and mouse).
- *Förståelse för vikten av att värna om sin hälsa och sitt välbefinnande* – the calm finish with deep breaths.
- *Grundläggande egenskaper hos mängder, antal, ordning och talbegrepp* – counting hops, stomps and
  claps together with Kotten (1–5).
- *Lek* and *att lyssna och följa en instruktion* – "Kotten säger".

## Content

- `ljud/` – 43 recorded lines (Shipholm `speak`, voice `omni`), listed in `ljud/lines.json`.
  The attribution is shown in the "För dig som är vuxen" box.
- `bilder/` – the official Kotten pictures from skolappar.org (`kotten-<mood>.svg`) and the movement
  pictures drawn with Shipholm `draw` (picture-book style).
- Play data through `window.skolappar?.event(...)`: `round_start`, `level` (1 = movement game,
  2–3 = Kotten säger with two or three tricks), `hint`, `round_done` (movement game 100, Kotten
  säger the share right at once), `sound_off`.
- Saved on the device only (`localStorage`, key `gorsomkotten`): sound on/off, the Kotten säger level
  and the number of rounds played.
