// The engine: the movement game, "Kotten säger", the calm finish, sound, recorded speech and progress
// kept on the device. The movements and what Kotten says are in tasks.js.
import { APP, MOVES, PRAISE, moveRound, simonRound } from './tasks.js';

const $ = (id) => document.getElementById(id);
const screens = ['start', 'move', 'simon', 'rest', 'done'];
const show = (name) => {
  screens.forEach((s) => { $(s).hidden = s !== name; });
  $('home').hidden = name === 'start';
  $('steps').hidden = name === 'start';
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ---- progress, on this device only (no account, nothing leaves the device) ----
const store = {
  read() {
    try { return JSON.parse(localStorage.getItem(APP.storageKey)) || {}; } catch { return {}; }
  },
  write(patch) {
    try { localStorage.setItem(APP.storageKey, JSON.stringify({ ...this.read(), ...patch })); } catch { /* private mode: play without saving */ }
  },
};

// ---- what the maker learns: anonymous counts through skolappar's snippet (kotten.js), if it is loaded ----
const report = (name, value) => window.skolappar?.event(name, value);

// ---- the revision, shown on the start screen ----
(() => {
  const meta = (name) => document.querySelector(`meta[name="skolappar:${name}"]`)?.content?.trim();
  const at = $('version');
  if (at && meta('version')) at.textContent = `Version ${meta('version')}${meta('updated') ? ` · uppdaterad ${meta('updated')}` : ''}`;
})();

// ---- sound: tones made in the browser ----
let soundOn = store.read().sound !== false;
let audioCtx;
function tone(notes) {
  if (!soundOn) return;
  try {
    audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
    let at = audioCtx.currentTime;
    for (const [hz, seconds] of notes) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(0.12, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + seconds);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(at);
      osc.stop(at + seconds);
      at += seconds * 0.8;
    }
  } catch { /* no sound on this device: the app works without it */ }
}
const sounds = {
  right: () => tone([[660, 0.12], [880, 0.2]]),
  wrong: () => tone([[300, 0.2]]),
  done: () => tone([[523, 0.12], [659, 0.12], [784, 0.12], [1047, 0.3]]),
  count: () => tone([[740, 0.08]]),
};
function paintSound() {
  $('sound').textContent = soundOn ? '🔊' : '🔇';
  $('sound').setAttribute('aria-pressed', String(soundOn));
  $('sound').setAttribute('aria-label', soundOn ? 'Ljud på' : 'Ljud av');
  document.body.classList.toggle('quiet', !soundOn);
}

// ---- recorded speech (ljud/<id>.mp3). say() resolves when the line has finished – or at once when
// the sound is off or the file does not play, so the play goes on without sound. No browser speech. ----
let playing = null;
function hush() {
  if (playing) { playing.pause(); playing = null; }
}
function say(id) {
  hush();
  if (!soundOn || !id) return Promise.resolve();
  return new Promise((resolve) => {
    const audio = new Audio(`ljud/${id}.mp3`);
    playing = audio;
    const end = () => { if (playing === audio) playing = null; resolve(); };
    audio.addEventListener('ended', end);
    audio.addEventListener('error', end);
    audio.addEventListener('pause', end);
    audio.play().catch(end);
  });
}

// Every sequence (instruction, counting, breathing) belongs to one "turn"; a new turn stops the old one.
let turn = 0;
const alive = (t) => t === turn;

// ---- the progress steps at the top: one circle per movement or turn ----
function paintSteps(done, total) {
  const el = $('steps');
  el.replaceChildren();
  for (let i = 0; i < total; i++) {
    const s = document.createElement('span');
    s.className = i < done ? 'step full' : 'step';
    el.append(s);
  }
  el.setAttribute('aria-valuemax', String(total));
  el.setAttribute('aria-valuenow', String(done));
}

const img = (id) => `bilder/${id}.svg`;
const pick = (list) => list[Math.floor(Math.random() * list.length)];
let firstRound = true;

// =============== the movement game ===============
let game; // { kind, moves|turns, i, firstTry, done: [] }

function startMoves() {
  turn += 1;
  game = { kind: 'move', moves: moveRound(), i: 0, done: [] };
  show('move');
  report('round_start');
  report('level', 1);
  const t = turn;
  showMove(false);
  (async () => {
    if (firstRound) {
      firstRound = false;
      await say('intro-rorelse');
      if (!alive(t)) return;
      await say('plats');
      if (!alive(t)) return;
    }
    playMove(t);
  })();
}

function showMove() {
  const m = game.moves[game.i];
  $('move-pic').src = img(m.id);
  $('move-pic').alt = m.alt;
  $('move-pic').className = `move-pic m-${m.motion || 'none'}`;
  $('move-name').textContent = m.name;
  $('move-kotten').src = img('kotten-hej');
  $('move-kotten').alt = 'Kotten visar';
  $('klar').disabled = false;
  const count = $('count');
  count.replaceChildren();
  count.hidden = !m.count;
  for (let n = 1; n <= (m.count || 0); n++) {
    const c = document.createElement('span');
    c.className = 'num';
    c.textContent = String(n);
    count.append(c);
  }
  paintSteps(game.i, game.moves.length);
}

// Say the movement, then count with the child where it fits (hopp 1, 2, 3)
async function playMove(t) {
  const m = game.moves[game.i];
  for (const c of $('count').children) c.classList.remove('lit');
  await say(`gor-${m.id}`);
  if (!alive(t) || !m.count) return;
  await wait(soundOn ? 300 : 900);
  for (let n = 1; n <= m.count; n++) {
    if (!alive(t)) return;
    const c = $('count').children[n - 1];
    c?.classList.add('lit');
    if (!soundOn) sounds.count();
    const spoken = say(`tal-${n}`);
    await Promise.all([spoken, wait(1000)]);
  }
}

async function klar() {
  if ($('klar').disabled) return;
  $('klar').disabled = true;
  turn += 1;
  const t = turn;
  const m = game.moves[game.i];
  game.done.push(m);
  for (const c of $('count').children) c.classList.add('lit');
  $('move-kotten').src = img(game.i % 2 ? 'kotten-gillar' : 'kotten-godkand');
  $('move-kotten').alt = 'Kotten är glad';
  paintSteps(game.i + 1, game.moves.length);
  sounds.right();
  await Promise.all([say(pick(PRAISE)), wait(1100)]);
  if (!alive(t)) return;
  game.i += 1;
  if (game.i >= game.moves.length) { rest(); return; }
  showMove();
  playMove(t);
}

// The calm finish: breathe in and out with a circle, then Kotten cheers
async function rest() {
  turn += 1;
  const t = turn;
  show('rest');
  const circle = $('breathe');
  circle.className = 'breathe';
  $('breath-text').textContent = 'Nu vilar vi';
  await Promise.all([say('vila'), wait(1500)]);
  for (let b = 0; b < APP.breaths; b++) {
    if (!alive(t)) return;
    circle.className = 'breathe in';
    $('breath-text').textContent = 'Andas in …';
    await Promise.all([say('andas-in'), wait(3500)]);
    if (!alive(t)) return;
    circle.className = 'breathe out';
    $('breath-text').textContent = '… och andas ut';
    await Promise.all([say('andas-ut'), wait(3500)]);
  }
  if (alive(t)) finish();
}

// =============== Kotten säger ===============
let simonLevel = Math.min(store.read().simonLevel || 1, 2);

function startSimon() {
  turn += 1;
  game = { kind: 'simon', turns: simonRound(simonLevel), i: 0, firstTry: 0, done: [] };
  show('simon');
  report('round_start');
  report('level', 1 + simonLevel);
  const t = turn;
  showSimon();
  (async () => {
    await say('intro-kotten-sager');
    if (alive(t)) sayCommand(t);
  })();
}

function showSimon() {
  const { move, says } = game.turns[game.i];
  game.missed = false;
  $('simon-kotten').src = img('kotten-hej');
  $('simon-kotten').alt = 'Kotten säger något';
  $('simon-pic').src = img(move.id);
  $('simon-pic').alt = move.alt;
  $('did-pic').src = img(move.id);
  // the cue is shown in writing only when the sound is off: with sound the game is to listen
  $('cue').textContent = says ? 'Kotten säger:' : 'Bara:';
  $('cue').hidden = soundOn;
  const cmd = move.say[0].toUpperCase() + move.say.slice(1);
  // the caption is for the adult and gives nothing away: listening is the game
  $('simon-name').textContent = `${cmd}!`;
  $('feedback').textContent = '';
  for (const b of [$('did'), $('still')]) {
    b.disabled = false;
    b.classList.remove('right', 'wrong', 'reveal');
  }
  $('did').querySelector('span').textContent = 'Jag gjorde det';
  $('still').querySelector('span').textContent = 'Jag stod still';
  paintSteps(game.i, game.turns.length);
}

function sayCommand(t) {
  const { move, says } = game.turns[game.i];
  $('simon-kotten').classList.remove('talk');
  void $('simon-kotten').offsetWidth;
  $('simon-kotten').classList.add('talk');
  return say(`${says ? 'ks' : 'bara'}-${move.id}`).then(() => alive(t));
}

async function answer(didIt) {
  const button = didIt ? $('did') : $('still');
  if (button.disabled) return;
  turn += 1;
  const t = turn;
  const { says } = game.turns[game.i];
  const right = didIt === says;
  if (!right) {
    // a gentle hint, the button wiggles, the right one glows – nothing is lost
    game.missed = true;
    button.disabled = true;
    button.classList.add('wrong');
    button.querySelector('span').textContent += ' ✗';
    const other = didIt ? $('still') : $('did');
    other.classList.add('reveal');
    $('simon-kotten').src = img('kotten-forsok');
    $('feedback').textContent = says ? 'Kotten sa ”Kotten säger” – då gör vi det!' : 'Kotten sa inte ”Kotten säger” – då står vi still.';
    sounds.wrong();
    report('hint');
    await say(says ? 'ks-tips-gor' : 'ks-tips-still');
    return;
  }
  for (const b of [$('did'), $('still')]) b.disabled = true;
  button.classList.remove('reveal');
  button.classList.add('right');
  button.querySelector('span').textContent += ' ✓';
  $('simon-kotten').src = img(says ? 'kotten-godkand' : 'kotten-gillar');
  $('feedback').textContent = says ? 'Rätt! Du gjorde det.' : 'Rätt! Du stod still.';
  sounds.right();
  if (!game.missed) game.firstTry += 1;
  game.done.push(game.turns[game.i].move);
  paintSteps(game.i + 1, game.turns.length);
  await Promise.all([say(says ? 'ks-ratt-gjorde' : 'ks-ratt-still'), wait(1200)]);
  if (!alive(t)) return;
  game.i += 1;
  if (game.i >= game.turns.length) { finish(); return; }
  showSimon();
  await wait(400);
  if (alive(t)) sayCommand(t);
}

// =============== the end of a round ===============
function finish() {
  turn += 1;
  const t = turn;
  const simon = game.kind === 'simon';
  const total = simon ? game.turns.length : game.moves.length;
  const percent = simon ? Math.round((game.firstTry / total) * 100) : 100;
  report('round_done', percent);
  if (simon) {
    // more tricks next time when every turn was right at once, fewer when it was hard
    if (game.firstTry === total) simonLevel = 2;
    else if (game.firstTry < total - 2) simonLevel = 1;
    store.write({ simonLevel });
  }
  const s = store.read();
  store.write({ rounds: (s.rounds || 0) + 1 });
  const box = $('collection');
  box.replaceChildren();
  game.done.forEach((m, i) => {
    const item = document.createElement('span');
    item.className = 'got';
    item.style.animationDelay = `${i * 0.15}s`;
    const pic = document.createElement('img');
    pic.src = img(m.id);
    pic.alt = m.alt;
    const tick = document.createElement('b');
    tick.textContent = '✓';
    item.append(pic, tick);
    box.append(item);
  });
  paintSteps(total, total);
  show('done');
  sounds.done();
  wait(500).then(() => { if (alive(t)) say(simon ? 'slut-kotten-sager' : 'slut-rorelse'); });
}

function goHome() {
  turn += 1;
  hush();
  show('start');
}

// ---- wiring ----
paintSound();
show('start');
$('play-move').addEventListener('click', startMoves);
$('play-simon').addEventListener('click', startSimon);
$('klar').addEventListener('click', klar);
$('move-say').addEventListener('click', () => { turn += 1; playMove(turn); });
$('simon-say').addEventListener('click', () => { turn += 1; sayCommand(turn); });
$('did').addEventListener('click', () => answer(true));
$('still').addEventListener('click', () => answer(false));
$('rest-skip').addEventListener('click', () => { if (game) finish(); });
$('again').addEventListener('click', () => (game?.kind === 'simon' ? startSimon() : startMoves()));
$('back').addEventListener('click', goHome);
$('home').addEventListener('click', goHome);
$('sound').addEventListener('click', () => {
  soundOn = !soundOn;
  store.write({ sound: soundOn });
  if (!soundOn) { hush(); report('sound_off'); }
  if (!$('simon').hidden) $('cue').hidden = soundOn;
  paintSound();
});
// the game's own images are already in the page's cache before they are needed
for (const m of MOVES) { const i = new Image(); i.src = img(m.id); }
['kotten-godkand', 'kotten-gillar', 'kotten-forsok', 'kotten-jublar', 'kotten-sover-utan', 'still'].forEach((id) => { const i = new Image(); i.src = img(id); });
