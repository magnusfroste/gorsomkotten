// THE CONTENT OF THE APP: the movements, what Kotten says and how many times we count.
// app.js is the engine (rounds, sound, speech, the calm finish, progress on the device).
//
// A movement:
//   id      the picture (bilder/<id>.svg) and the recorded lines (ljud/gor-<id>.mp3, and for
//           "Kotten säger" ljud/ks-<id>.mp3 and ljud/bara-<id>.mp3)
//   name    shown under the picture – for the adult; the child hears it
//   alt     what the picture shows
//   count   optional: Kotten counts aloud with the child (ljud/tal-1.mp3 … tal-5.mp3)
//   motion  optional: a gentle animation of the picture (style.css, .m-<motion>)
//   say     the short command in "Kotten säger" (as ljud/ks-<id>.mp3 says it)
//   simon   true when the movement is used in "Kotten säger" too

export const APP = {
  title: 'Gör som Kotten – rörelselek',
  storageKey: 'gorsomkotten',
  moveRound: 5,     // movements in a round of the movement game, then a calm finish
  simonRound: 6,    // turns in a round of "Kotten säger"
  breaths: 3,       // breaths in the calm finish
};

export const MOVES = [
  { id: 'hoppa', say: 'hoppa', name: 'Hoppa tre gånger', alt: 'Ett barn hoppar jämfota', count: 3, motion: 'hop', simon: true },
  { id: 'ettben', say: 'stå på ett ben', name: 'Stå på ett ben', alt: 'Ett barn står på ett ben', count: 3, motion: 'sway', simon: true },
  { id: 'armar', say: 'sträck upp armarna', name: 'Sträck upp armarna', alt: 'Ett barn sträcker armarna upp mot taket', motion: 'reach', simon: true },
  { id: 'snurra', say: 'snurra runt', name: 'Snurra runt', alt: 'Ett barn snurrar runt', motion: 'spin', simon: true },
  { id: 'katt', name: 'Kryp som en katt', alt: 'Ett barn kryper på golvet som en katt', motion: 'creep' },
  { id: 'mus', name: 'Smyg som en mus', alt: 'Ett barn smyger på tå', motion: 'creep' },
  { id: 'elefant', say: 'stampa som en elefant', name: 'Stampa som en elefant, fyra gånger', alt: 'Ett barn stampar som en elefant', count: 4, motion: 'stomp', simon: true },
  { id: 'klappa', say: 'klappa händerna', name: 'Klappa händerna fem gånger', alt: 'Ett barn klappar händerna', count: 5, motion: 'hop', simon: true },
  { id: 'tarna', say: 'rör vid tårna', name: 'Rör vid tårna', alt: 'Ett barn böjer sig ner och rör vid tårna', motion: 'sway', simon: true },
];

const shuffle = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);

// A round of the movement game: different movements each time, at least two where we count together.
export function moveRound() {
  for (;;) {
    const pick = shuffle(MOVES).slice(0, APP.moveRound);
    if (pick.filter((m) => m.count).length >= 2) return pick;
  }
}

// A round of "Kotten säger": most turns start with "Kotten säger …", some are tricks where the child
// stands still. Level 1 has two tricks, level 2 three. The first turn is never a trick.
export function simonRound(level) {
  const tricks = level >= 2 ? 3 : 2;
  const moves = shuffle(MOVES.filter((m) => m.simon));
  const says = [true, ...shuffle([...Array(APP.simonRound - 1 - tricks).fill(true), ...Array(tricks).fill(false)])];
  return says.map((say, i) => ({ move: moves[i % moves.length], says: say }));
}

export const PRAISE = ['bra-1', 'bra-2', 'bra-3'];
