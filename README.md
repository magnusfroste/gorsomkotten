# Gör som Kotten – rörelselek

Rörelselek för förskolan: Kotten visar och säger en rörelse – hoppa, stå på ett ben, smyg som en mus – barnet gör den, och ni räknar tillsammans.

![Gör som Kotten – rörelselek](https://www.skolappar.org/images/c258ec9d47c0b98d8071d09fe04eb83b.png)

**Spela:** https://gorsomkotten.skolappar.org · **På Skolappar:** [skolappar.org/app/gorsomkotten](https://www.skolappar.org/app/gorsomkotten) · öppen källkod (MIT)

## Om appen

Kotten visar en rörelse med en bild och säger den högt – hoppa tre gånger, stå på ett ben, sträck upp armarna, kryp som en katt, stampa som en elefant. Barnet gör rörelsen i rummet, och barnet eller en vuxen trycker på Klar; där det passar räknar Kotten högt med barnet. Fem rörelser blir en runda som slutar lugnt med tre djupa andetag. I leken Kotten säger gör barnet bara rörelsen när Kotten säger ”Kotten säger …”. Inget behöver läsas, och appen använder varken kamera eller mikrofon.

## Läroplanen

Gör som Kotten är gjord för förskolan och utgår från förskolans läroplan, Lpfö 18.

- *Motorik, koordinationsförmåga och kroppsuppfattning* – the movements themselves, balance (one leg),
  big and small movements (elephant and mouse).
- *Förståelse för vikten av att värna om sin hälsa och sitt välbefinnande* – the calm finish with deep breaths.
- *Grundläggande egenskaper hos mängder, antal, ordning och talbegrepp* – counting hops, stomps and
  claps together with Kotten (1–5).
- *Lek* and *att lyssna och följa en instruktion* – "Kotten säger".

## Om Skolappar

Gör som Kotten är en av apparna på [Skolappar](https://www.skolappar.org) – enkla pedagogiska appar som föräldrar bygger för att göra lärande tillgängligt för alla barn. Apparna följer svensk läroplan (Lpfö 18 för förskolan, Lgr22 för grundskolan), är gratis att använda och är öppen källkod. Gör som Kotten körs på [Shipholm](https://shipholm.com), som driftar appar på servrar i EU.

## Kör lokalt

Vanlig HTML, CSS och JavaScript utan byggsteg. Servera mappen med valfri webbserver:

```bash
python3 -m http.server 8080
```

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

## Bygg en egen app

Koppla din AI-agent (Claude, ChatGPT, Cursor med flera) till `https://www.skolappar.org/mcp`. Agenten får byggguiden, färdiga startmallar, maskoten Kotten och kontrollerna, och den skickar in den färdiga appen för granskning.

Appen kan publiceras var som helst med en publik https-adress. [Shipholm](https://shipholm.com) är gjort för det: agenten publicerar i ett steg, varje push till `main` blir en ny version och appen körs i Europa.

## Licens

Koden är öppen källkod under MIT-licensen – se [LICENSE](LICENSE).
