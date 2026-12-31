/* IndovinaTu - logica di gioco. Sintassi prudente: deve girare anche sui browser delle smart TV. */
{
'use strict';
const SECONDI = 30, SPICCHI = 24, LETTERE = ['A', 'B', 'C', 'D'];
const TEMI = [['Geografia', '#2b8a4b'], ['Storia', '#a8482f'], ['Scienze', '#1f6fc4'], ['Sport', '#c85a00'], ['Attualità', '#c22a68'], ['Musica', '#6b46b5']];
const COLORI = ['#d3263a', '#1f6fc4', '#2b8a4b', '#8a3fa8'];
const EMOJI = ['🦊', '🐼', '🦁', '🐸', '🐙', '🦄', '🐝', '🐢', '🦉', '🐬', '🐧', '🐯', '🚀', '⚡', '🔥', '🌈', '🍕', '🍦', '⚽', '🎸', '👑', '💎', '🤖', '👻'];
const NOMI = ['Volpi', 'Panda', 'Leoni', 'Rane', 'Polpi', 'Unicorni', 'Api', 'Tartarughe', 'Gufi', 'Delfini', 'Pinguini', 'Tigri', 'Razzi', 'Fulmini', 'Fiamme', 'Arcobaleni', 'Pizze', 'Gelati', 'Palloni', 'Chitarre', 'Corone', 'Diamanti', 'Robot', 'Fantasmi']; // stesso ordine di EMOJI
const NOMI_EN = ['Foxes', 'Pandas', 'Lions', 'Frogs', 'Octopuses', 'Unicorns', 'Bees', 'Turtles', 'Owls', 'Dolphins', 'Penguins', 'Tigers', 'Rockets', 'Lightning', 'Flames', 'Rainbows', 'Pizzas', 'Ice creams', 'Footballs', 'Guitars', 'Crowns', 'Diamonds', 'Robots', 'Ghosts'];
const TEMI_EN = { 'Geografia': 'Geography', 'Storia': 'History', 'Scienze': 'Science', 'Sport': 'Sport', 'Attualità': 'Current affairs', 'Musica': 'Music' };
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const rnd = n => Math.floor(Math.random() * n);
const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
const wait = ms => new Promise(r => setTimeout(r, ms));
/* ---------- Lingua: ogni voce è [italiano, inglese] ---------- */
let L = 'it';
const TESTI = {
  via: ['VIA', 'START'], gioca: ['Gioca', 'Play'], carico: ['Preparo il tabellone…', 'Setting up the board…'],
  quante: ['Quante squadre giocano?', 'How many teams are playing?'], nome: ['Nome e simbolo', 'Name and symbol'], traguardo: ['Traguardo', 'Finish'],
  casella: ['Casella', 'Square'], caselle: ['caselle', 'squares'], completa: ['completa', 'full'], media: ['media', 'medium'], veloce: ['veloce', 'quick'],
  inizia: ['Inizia la partita', 'Start the game'], riprendi: ['Riprendi la partita salvata', 'Resume the saved game'], installa: ["Installa l'app", 'Install the app'],
  squadra: ['Squadra', 'Team'], cambiaS: ['Cambia simbolo della squadra', 'Change the symbol of team'], nomeS: ['Nome della squadra', 'Name of team'], simbolo: ['Simbolo', 'Symbol'],
  spareggio: ['Spareggio', 'Tie-break'], turno: ['Turno', 'Round'], diff: ['difficoltà', 'level'], su5: ['su 5', 'of 5'], tocca: ['Tocca a', 'Your turn,'],
  gira: ['Gira la ruota', 'Spin the wheel'], giraN: ['La ruota gira…', 'The wheel is spinning…'], avrete: ['Avrete ' + SECONDI + ' secondi per rispondere.', 'You will have ' + SECONDI + ' seconds to answer.'], pronti: ['Siamo pronti!', "We're ready!"],
  giustoT: ['Giusto! Restate in gara.', 'Correct! You stay in.'], giusto: ['Giusto! Avanti di una casella.', 'Correct! Move one square forward.'],
  tempo: ['Tempo scaduto!', "Time's up!"], sbagliato: ['Sbagliato!', 'Wrong!'], elim: ['Squadra eliminata.', 'Team eliminated.'], fermi: ['Restate dove siete.', 'Stay where you are.'],
  era: ['La risposta giusta era:', 'The correct answer was:'], sapevate: ['Lo sapevate?', 'Did you know?'], avanti: ['Avanti', 'Next'],
  avanza: ['avanza!', 'move on!'], alla: ['alla casella', 'on square'], vince: ['vince!', 'win!'],
  tbT: ['Spareggio!', 'Tie-break!'], tb1: ['hanno raggiunto il traguardo nello stesso turno. Una domanda a testa, in ordine: la prima squadra che sbaglia è eliminata, finché ne resta una sola.', 'reached the finish in the same round. One question each, in order: the first team to get one wrong is out, until only one is left.'], tbB: ['Si comincia', "Let's go"],
  rivincita: ['Rivincita', 'Rematch'], cambia: ['Cambia squadre', 'Change teams'],
  come: ['Come si gioca', 'How to play'], torna: ['Torna al gioco', 'Back to the game'], esci: ['Abbandona e prepara una nuova partita', 'Quit and set up a new game'],
  regole: [['A turno ogni squadra gira la ruota: esce uno dei sei temi.', 'Quando siete pronti parte la domanda: quattro risposte, ' + SECONDI + ' secondi. Negli ultimi 10 si sente il tic tic.', 'Risposta giusta: avanti di una casella. Sbagliata o fuori tempo: si resta fermi. In ogni caso si legge una curiosità.', 'Le domande diventano più difficili con il passare dei turni.', 'Vince chi arriva al traguardo. Se più squadre ci arrivano nello stesso turno, spareggio a eliminazione.', 'Da TV e tastiera: frecce e OK per scegliere, tasti 1-4 per rispondere.'],
    ['Teams take turns to spin the wheel, which picks one of six topics.', "When you're ready the question starts: four answers, " + SECONDI + ' seconds. In the last 10 you will hear it ticking.', 'Correct answer: move one square forward. Wrong or out of time: stay put. Either way you get a fun fact.', 'Questions get harder as the rounds go by.', 'The first to the finish wins. If several teams get there in the same round, there is a knockout tie-break.', 'On TV and keyboard: arrows and OK to choose, keys 1-4 to answer.']],
  audioOn: ['Attiva audio', 'Turn sound on'], audioOff: ['Disattiva audio', 'Turn sound off'], pieno: ['Schermo intero', 'Full screen'], menuL: ['Menu e regole', 'Menu and rules'], altra: ['Read this in English', "Leggi in italiano"], tabL: ['Tabellone di gioco', 'Game board'], ruotaL: ['Ruota dei temi', 'Topic wheel']
};
const tx = k => TESTI[k][L === 'en' ? 1 : 0];
const nomeTema = t => L === 'en' ? TEMI_EN[t] : t;
const TV = window.IndovinaTV || null; // presente solo nell'app per Google TV
const calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
const mem = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem('indovinatu-' + k)); return v === null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('indovinatu-' + k, JSON.stringify(v)); } catch (e) { /* memoria non disponibile */ } }
};

L = mem.get('lingua', 'it');

/* ---------- Suoni, tutti sintetizzati: nessun file da scaricare ---------- */
let ac = null, mute = mem.get('mute', false);
function audio() {
  if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (C) ac = new C(); }
  if (ac && ac.state === 'suspended') ac.resume();
  return ac;
}
function tono(f, t, d, tipo, vol, a) {
  if (mute || !audio()) return;
  const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t;
  o.type = tipo || 'triangle'; o.frequency.setValueAtTime(f, s);
  if (a) o.frequency.linearRampToValueAtTime(a, s + d);
  g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(vol || 0.2, s + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, s + d);
  o.connect(g); g.connect(ac.destination); o.start(s); o.stop(s + d + 0.03);
}
let rumore = null;
function schiocco(vol) { // la linguetta di plastica che batte sui pioli
  if (mute || !audio()) return;
  if (!rumore) { rumore = ac.createBuffer(1, ac.sampleRate * 0.04, ac.sampleRate); const d = rumore.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 6); }
  const b = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  b.buffer = rumore; f.type = 'bandpass'; f.frequency.value = 1900 + rnd(500); f.Q.value = 1.6; g.gain.value = vol;
  b.connect(f); f.connect(g); g.connect(ac.destination); b.start();
}
const suoni = {
  giusto() {
    const m = [[523, 659, 784, 1047, 784, 1047], [392, 523, 659, 784, 659, 1047], [587, 740, 880, 1175, 988, 1175]][rnd(3)];
    m.forEach((f, i) => { const t = i * 0.11 + (i === 5 ? 0.06 : 0), d = i === 5 ? 0.55 : 0.16; tono(f, t, d, 'square', 0.07); tono(f / 2, t, d, 'triangle', 0.2); });
    [1568, 2093, 2637].forEach((f, i) => tono(f, 0.72 + i * 0.06, 0.25, 'sine', 0.08));
  },
  sbagliato() { [[311, 294], [294, 277], [277, 262]].forEach((p, i) => { tono(p[0], i * 0.3, 0.28, 'sawtooth', 0.09, p[1]); }); tono(247, 0.92, 0.95, 'sawtooth', 0.11, 165); tono(123, 0.92, 0.95, 'triangle', 0.2, 82); },
  passo() { tono(420, 0, 0.18, 'sine', 0.25, 840); },
  molla() { // "boing": nota che sale e vibra sempre meno, come una molla vera
    if (mute || !audio()) return;
    const N = 140, D = 0.85, c1 = new Float32Array(N), c2 = new Float32Array(N), v = new Float32Array(N);
    for (let i = 0; i < N; i++) { const t = i / (N - 1) * D, f = (150 + 210 * t) * (1 + 0.42 * Math.exp(-3.2 * t) * Math.sin(2 * Math.PI * 15 * t)); c1[i] = f; c2[i] = f * 2.76; v[i] = Math.min(1, t / 0.008) * Math.exp(-4.2 * t) * (i === N - 1 ? 0 : 1); }
    [[c1, 'triangle', 0.55], [c2, 'sine', 0.16]].forEach(p => { const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + 0.01; o.type = p[1]; o.frequency.setValueCurveAtTime(p[0], s, D); g.gain.setValueAtTime(0, ac.currentTime); g.gain.setValueCurveAtTime(v.map(x => x * p[2]), s, D); o.connect(g); g.connect(ac.destination); o.start(s); o.stop(s + D); });
  },
  tic(n) { // due colpetti al secondo, quattro negli ultimi tre
    (n <= 3 ? [0, 0.25, 0.5, 0.75] : [0, 0.5]).forEach((t, i) => { tono(i % 2 ? 1500 : 2050, t, 0.05, 'square', 0.13); tono(i % 2 ? 750 : 1025, t, 0.07, 'triangle', 0.3); });
  },
  avvio() { // sale a spirale con la mappa e chiude in festa
    const sc = [262, 294, 330, 392, 440]; for (let i = 0; i < 20; i++) { const f = sc[i % 5] * Math.pow(2, Math.floor(i / 5) * 0.5 >= 1 ? 1 : 0) * (i >= 15 ? 2 : 1), t = 0.1 + i * 0.135; tono(f, t, 0.2, 'triangle', 0.2); if (i % 2 === 0) tono(f / 2, t, 0.25, 'sine', 0.18); }
    [[523, 2.85], [659, 2.99], [784, 3.13], [1047, 3.3]].forEach((n, i) => { const d = i === 3 ? 1.5 : 0.2; tono(n[0], n[1], d, 'square', 0.07); tono(n[0] / 2, n[1], d, 'triangle', 0.22); });
    [[784, 3.3], [659, 3.3], [262, 3.3]].forEach(n => tono(n[0], n[1], 1.5, 'triangle', 0.14)); [2093, 2637, 3136, 4186].forEach((f, i) => tono(f, 3.4 + i * 0.08, 0.5, 'sine', 0.07));
  },
  tema() { tono(659, 0, 0.14, 'triangle', 0.25); tono(988, 0.12, 0.4, 'triangle', 0.25); },
  vittoria() {
    [[523, 0], [523, .15], [523, .3], [698, .45], [880, .8], [784, 1.05], [880, 1.2], [1047, 1.35]].forEach((n, i) => { const d = i === 7 ? 1.3 : 0.28; tono(n[0], n[1], d, 'square', 0.07); tono(n[0] / 2, n[1], d, 'triangle', 0.2); tono(n[0] * 0.75, n[1], d, 'triangle', 0.1); });
  }
};

/* ---------- Stato ---------- */
let S = null;            // partita in corso
let B = { conta: 2, meta: 30, nomi: (L === 'en' ? NOMI_EN : NOMI).slice(0, 4), emoji: ['🦊', '🐼', '🦁', '🐸'], apri: -1 };
const vecchia = mem.get('squadre', null);
if (vecchia && vecchia.nomi && vecchia.nomi.length === 4) { B = vecchia; B.apri = -1; }
// Il nome segue il simbolo, ma un nome scritto dai giocatori resta com'è
function accordaNome(i) { const n = B.nomi[i].trim(); if (!n || NOMI.indexOf(n) >= 0 || NOMI_EN.indexOf(n) >= 0) B.nomi[i] = (L === 'en' ? NOMI_EN : NOMI)[EMOJI.indexOf(B.emoji[i])] || n; }
[0, 1, 2, 3].forEach(accordaNome);
let visto = mem.get('viste', {}); // id domanda -> ordine di uscita, per non ripetersi tra una partita e l'altra
let inGioco = false;     // blocca i doppi tocchi durante le animazioni

const BANCA = {};
TEMI.forEach(t => { BANCA[t[0]] = window.DOMANDE[t[0]].map((liv, l) => {
  const en = window.QUESTIONS ? window.QUESTIONS[t[0]][l].trim().split('\n') : [];
  return liv.trim().split('\n').map((r, i) => { const p = r.split('|'), e = (en[i] || r).split('|'), v = x => ({ q: x[0], r: x.slice(1, 5), nota: x[5] || '' }); return { id: t[0][0] + t[0][1] + (l + 1) + p[0], it: v(p), en: v(e) }; });
}); });

const livello = () => S.tb ? 5 : Math.min(5, 1 + Math.floor((S.round - 1) / (S.meta / 5)));
function pesca(tema) {
  // Prima le domande mai uscite in nessuna partita, al livello giusto o entro due livelli;
  // finite quelle, le più vecchie. Mai due volte la stessa nella stessa partita, finché ce ne sono.
  const L = livello(); let tutte = []; BANCA[tema].forEach((v, l) => v.forEach(x => tutte.push({ x, d: Math.abs(l + 1 - L), su: l + 1 > L ? 0.5 : 0, v: visto[x.id] || 0, c: Math.random() })));
  const libere = tutte.filter(o => S.usate.indexOf(o.x.id) < 0); if (libere.length) tutte = libere;
  const nuove = tutte.filter(o => !o.v && o.d <= 2), vicine = tutte.filter(o => o.d <= 1);
  const q = (nuove.length ? nuove.sort((a, b) => a.d + a.su - b.d - b.su || a.c - b.c) : (vicine.length ? vicine : tutte).sort((a, b) => a.v - b.v))[0].x;
  S.usate.push(q.id);
  visto[q.id] = 1 + Object.keys(visto).reduce((m, k) => Math.max(m, visto[k]), 0);
  mem.set('viste', visto);
  return q;
}
const chi = () => S.tb ? S.tb.vivi[S.tb.k] : S.i;
const salva = () => mem.set('partita', S && !S.fine ? S : null);

/* ---------- Tabellone ---------- */
let P = [], R = 30, W = 1000, H = 700, quadro = null, immagini = null, componendo = false;
function percorso(meta) {
  const n = meta + 1; let best = 1, bs = 0;
  for (let c = 4; c < 12; c++) { const r = Math.ceil(n / c), s = Math.min((W - 60) / c, (H * 0.9) / r); if (s > bs) { bs = s; best = c; } }
  const righe = Math.ceil(n / best), dx = (W - 60) / best, top = H * 0.09, dy = (H - top) / righe;
  R = Math.min(dx, dy) * 0.31; P = [];
  for (let k = 0; k < n; k++) {
    const r = Math.floor(k / best), c = k % best, col = r % 2 ? best - 1 - c : c;
    P.push([30 + dx * (col + 0.5), H - dy * (r + 0.42) + Math.sin(col * 1.25 + r) * dy * 0.09]);
  }
}
/* Il tabellone è un quadro composto da texture realistiche: erba, ghiaia, pietre smaltate, piante, bandiera.
   Coordinate nell'atlante img/atlante.webp: x, y, larghezza, altezza */
const ATL = { stella: [0, 256, 512, 512], bandiera: [520, 262, 450, 500], s0: [1024, 256, 256, 256], s1: [1280, 256, 256, 256], s2: [1536, 256, 256, 256], b0: [1792, 256, 256, 256], b1: [1024, 512, 256, 256], b2: [1280, 512, 256, 256], m0: [1536, 512, 256, 256], m1: [1792, 512, 256, 256], m2: [0, 768, 256, 256] };
function carica() {
  const una = n => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = 'img/' + n + '.webp'; });
  return Promise.all(['erba', 'ghiaia', 'atlante'].map(una)).then(v => { immagini = v[0] && v[1] && v[2] ? { erba: v[0], ghiaia: v[1], atl: v[2] } : null; });
}
function punti(p, passo) { // la curva del percorso, campionata a distanza costante
  const o = []; let resto = 0, u = p[0];
  for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c; for (let k = 0; k < 40; k++) { const t = k / 40, f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t * t * t), q = [f(0), f(1)]; resto += Math.hypot(q[0] - u[0], q[1] - u[1]); u = q; if (resto >= passo || !o.length) { resto = 0; o.push(q); } } }
  o.push(p[p.length - 1]); return o;
}
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function dipingi(cw, ch, meta) {
  const k = cw / 1000, c = tela(cw, ch), g = c.getContext('2d'); let sm = 7; const cas = () => { sm = (sm * 16807) % 2147483647; return sm / 2147483647; };
  const scr = Math.max(0.55, Math.min(1.1, cw / 1500));
  const stendi = (x, img, w, h, s) => { for (let a = 0; a < w; a += img.width * s) for (let b = 0; b < h; b += img.height * s) x.drawImage(img, a, b, img.width * s + 1, img.height * s + 1); };
  if (immagini) stendi(g, immagini.erba, cw, ch, scr); else { g.fillStyle = '#5f8a3a'; g.fillRect(0, 0, cw, ch); }
  const spr = (n, x, y, w, a) => { if (!immagini) return; const s = Array.isArray(n) ? n : ATL[n], h = w * s[3] / s[2]; g.save(); g.translate(x, y); if (a) g.rotate(a); g.drawImage(immagini.atl, s[0], s[1], s[2], s[3], -w / 2, -h / 2, w, h); g.restore(); };
  // sentiero: ghiaia ritagliata lungo la curva, con bordo irregolare
  const linea = punti(P, R * 0.13).map(p => [p[0] * k, p[1] * k]), r = R * k, m = tela(cw, ch), x = m.getContext('2d');
  linea.forEach(p => { x.beginPath(); x.arc(p[0] + (cas() - 0.5) * r * 0.12, p[1] + (cas() - 0.5) * r * 0.12, r * (0.93 + cas() * 0.13), 0, 7); x.fill(); });
  g.save(); g.globalAlpha = 0.5; g.shadowColor = '#2a1c0c'; g.shadowBlur = r * 0.3; g.drawImage(m, 0, 0); g.restore();
  x.globalCompositeOperation = 'source-in';
  if (immagini) { const gh = tela(cw, ch); stendi(gh.getContext('2d'), immagini.ghiaia, cw, ch, scr * 0.8); x.drawImage(gh, 0, 0); } else { x.fillStyle = '#c9b68f'; x.fillRect(0, 0, cw, ch); }
  g.drawImage(m, 0, 0);
  // ombra dell'erba sul lato in luce e ciuffi che invadono il bordo
  for (let i = 1; i < linea.length - 1; i++) { const a = linea[i - 1], b = linea[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
    [-1, 1].forEach(z => { if (cas() < 0.12) return; const q = r * (1.0 + cas() * 0.16) * z, n = Math.floor(cas() * 6); spr([256 + n * 130, 768, 128, 128], linea[i][0] + nx * q, linea[i][1] + ny * q, r * (0.62 + cas() * 0.4), 0); }); }
  // piante e sassi dove c'è posto
  const messi = [], chiavi = ['b1', 'm0', 's0', 'b0', 'm1', 's2', 'm2', 'b2', 's1', 'm0']; let j = 0;
  for (let t = 0; t < 900 && messi.length < 26; t++) { const n = chiavi[j % 10], d = n[0] === 'b' ? r * 1.75 : n[0] === 's' ? r * 1.15 : r * 1.35, X = cas() * cw, Y = cas() * ch, l = r * 1.02 + d * 0.30;
    if (linea.some(p => Math.hypot(p[0] - X, p[1] - Y) < l) || messi.some(p => Math.hypot(p[0] - X, p[1] - Y) < (p[2] + d) * 0.6) || Math.hypot(P[meta][0] * k + r * 2.3 - X, P[meta][1] * k - r * 1.8 - Y) < r * 2.2) { if (t % 9 === 8) j++; continue; }
    messi.push([X, Y, d, n, (cas() - 0.5) * 0.7]); j++; }
  messi.sort((a, b) => a[1] - b[1]).forEach(p => spr(p[3], p[0], p[1], p[2], p[4]));
  const F = P[meta], fw = r * 3.3, sp = F[0] > 720 ? -1 : 1, fh = fw * 500 / 450, bx = F[0] * k + sp * r * 1.12, by = F[1] * k + r * 0.45;
  g.save(); g.translate(bx, by); g.transform(1, 0, 0.75, 0.42, 0, 0); g.shadowColor = 'rgba(12,20,4,.55)'; g.shadowBlur = r * 0.14; g.fillStyle = 'rgba(12,20,4,.3)'; g.fillRect(-r * 0.04, 0, r * 0.08, fh * 0.5); g.fillRect(sp > 0 ? 0 : -fw * 0.7, fh * 0.44, fw * 0.7, fh * 0.44); g.restore();
  // caselle: pietre con smalto colorato e numero inciso
  P.forEach((p, i) => { const X = p[0] * k, Y = p[1] * k, fin = i === meta, z = fin ? 1.2 : 1; if (i === 0) spr('stella', X, Y - r * 0.1, r * 4.1, 0); else if (immagini) spr([(fin ? 7 : (i - 1) % 6) * 256, 0, 256, 256], X, Y, r * z / 0.40, 0); else { g.fillStyle = TEMI[(i - 1) % 6][1]; g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill(); }
    const t = i === 0 ? tx('via') : String(i), f = r * (i === 0 ? (t.length > 3 ? 0.58 : 0.74) : 0.82 * z), sc = i === 0 || fin; g.font = '400 ' + f + 'px "Lilita One","Arial Black",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const by = Y + f * 0.36;
    g.fillStyle = sc ? 'rgba(255,248,210,.75)' : 'rgba(0,0,0,.45)'; g.fillText(t, X + f * 0.035, by + f * 0.05); g.fillStyle = sc ? '#241500' : '#fff'; g.fillText(t, X, by); });
  // bandiera a scacchi al traguardo
  g.save(); g.translate(bx, by);
  g.scale(sp, 1); if (immagini) { const s = ATL.bandiera; g.drawImage(immagini.atl, s[0], s[1], s[2], s[3], -fw * 0.131, -fh * 0.955, fw, fh); } g.restore();
  // luce radente del pomeriggio
  const lu = g.createRadialGradient(cw * 0.18, ch * 0.08, 0, cw * 0.4, ch * 0.4, Math.hypot(cw, ch) * 0.75); lu.addColorStop(0, 'rgba(255,238,190,.20)'); lu.addColorStop(0.45, 'rgba(255,238,190,0)'); lu.addColorStop(1, 'rgba(10,20,5,.42)'); g.fillStyle = lu; g.fillRect(0, 0, cw, ch);
  return c;
}
function tabellone() {
  const el = $('board'), w = el.clientWidth, h = el.clientHeight; if (!w || !h || componendo) return;
  W = 1000; H = Math.round(1000 * h / w); const meta = S ? S.meta : B.meta, d = Math.min(window.devicePixelRatio || 1, 2), cw = Math.round(Math.min(w * d, 1700)), ch = Math.round(cw * h / w), firma = [cw, ch, meta, L, !!immagini, carattere].join();
  if (!quadro || quadro.firma !== firma) { percorso(meta); quadro = dipingi(cw, ch, meta); quadro.firma = firma; el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none"><defs><radialGradient id="lucido" cx=".35" cy=".28" r=".8"><stop stop-color="#fff" stop-opacity=".75"/><stop offset=".35" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-opacity=".38"/></radialGradient></defs><g id="ped"></g></svg>'; el.insertBefore(quadro, el.firstChild); }
  pedine();
}
let carattere = 0;
/* Apertura: la mappa si compone a tasselli, dal centro verso l'esterno, a spirale */
function componi() {
  const el = $('board'); tabellone(); if (calm || !quadro) return Promise.resolve();
  const cw = quadro.width, ch = quadro.height, q = Math.ceil(Math.sqrt(cw * ch / 150)), nx = Math.ceil(cw / q), ny = Math.ceil(ch / q), ox = (cw - nx * q) / 2, oy = (ch - ny * q) / 2, ord = [], tot = nx * ny;
  let x = Math.floor((nx - 1) / 2), y = Math.floor((ny - 1) / 2), dx = 1, dy = 0, lato = 1, fatti = 0, volte = 0;
  while (ord.length < tot) { if (x >= 0 && y >= 0 && x < nx && y < ny) ord.push([x, y]); x += dx; y += dy; if (++fatti === lato) { fatti = 0; const t = dx; dx = -dy; dy = t; if (++volte % 2 === 0) lato++; } }
  const sotto = tela(cw, ch), v = tela(cw, ch), a = sotto.getContext('2d'), b = v.getContext('2d'), D = 620, T = 2900; a.fillStyle = '#2c2417'; a.fillRect(0, 0, cw, ch); v.className = 'sopra';
  const svg = el.querySelector('svg'); svg.style.visibility = 'hidden'; el.appendChild(v); componendo = true; let posati = 0;
  return new Promise(ok => { const t0 = performance.now(); (function f(now) {
    const t = Math.max(0, now - t0); while (posati < tot && t > posati / tot * T + D) { const o = ord[posati++], X = ox + o[0] * q, Y = oy + o[1] * q; a.drawImage(quadro, Math.max(0, X), Math.max(0, Y), Math.min(q + 1, cw - Math.max(0, X)), Math.min(q + 1, ch - Math.max(0, Y)), Math.max(0, X), Math.max(0, Y), Math.min(q + 1, cw - Math.max(0, X)), Math.min(q + 1, ch - Math.max(0, Y))); }
    b.drawImage(sotto, 0, 0);
    for (let i = posati; i < tot; i++) { const u = (t - i / tot * T) / D; if (u <= 0) break; const e = 1 - Math.pow(1 - Math.min(1, u), 3), o = ord[i], X = ox + o[0] * q, Y = oy + o[1] * q, rx = X + q / 2 - cw / 2, ry = Y + q / 2 - ch / 2, g = -(1 - e) * 2.3, m = 0.25 + 0.75 * e, px = cw / 2 + (rx * Math.cos(g) - ry * Math.sin(g)) * m, py = ch / 2 + (rx * Math.sin(g) + ry * Math.cos(g)) * m;
      const sx = Math.max(0, X), sy = Math.max(0, Y), sw = Math.min(q, cw - sx), sh = Math.min(q, ch - sy); if (sw <= 0 || sh <= 0) continue; b.save(); b.globalAlpha = Math.min(1, u * 3); b.translate(px, py); b.rotate(g * 1.4); b.scale(0.3 + 0.7 * e, 0.3 + 0.7 * e); b.drawImage(quadro, sx, sy, sw, sh, sx - X - q / 2, sy - Y - q / 2, sw, sh); b.restore(); }
    const k = Math.max(0, 1 - t / (T * 0.8)); if (k > 0 && immagini) { const s = ATL.stella, z = Math.min(cw, ch) * 0.42 * (0.4 + 0.6 * k); b.save(); b.globalAlpha = Math.min(1, k * 3); b.translate(cw / 2, ch / 2); b.rotate(t / 420); b.drawImage(immagini.atl, s[0], s[1], s[2], s[3], -z / 2, -z / 2, z, z); b.restore(); }
    if (posati < tot) requestAnimationFrame(f); else { componendo = false; el.removeChild(v); svg.style.visibility = ''; tabellone(); ok(); } })(t0); });
}
function posto(i) { // più pedine sulla stessa casella si affiancano
  const t = S.teams[i], qui = S.teams.map((x, j) => j).filter(j => S.teams[j].pos === t.pos), k = qui.indexOf(i), p = P[t.pos];
  if (qui.length < 3) return [p[0] + (k - (qui.length - 1) / 2) * R * 1.3, p[1] - R * 0.25];
  return [p[0] + (k % 2 ? 1 : -1) * R * 0.75, p[1] + (k < 2 ? -R * 0.75 : R * 0.7)];
}
function pedine() {
  const g = $('ped'); if (!g) return; if (!S) { g.innerHTML = ''; return; }
  const ord = S.teams.map((t, i) => i).sort((a, b) => posto(a)[1] - posto(b)[1]);
  g.innerHTML = ord.map(i => { const t = S.teams[i], r = R * 0.78, p = posto(i), goccia = 'M0 0C' + [-r * 0.3, -r * 0.7, -r, -r * 0.9, -r, -r * 1.55] + 'A' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + -r * 1.55 + 'C' + [r, -r * 0.9, r * 0.3, -r * 0.7, 0, 0] + 'Z'; return '<g id="p' + i + '" transform="translate(' + p + ')"' + (S.tb && S.tb.vivi.indexOf(i) < 0 ? ' opacity=".4"' : '') + '><path d="' + goccia + '" transform="matrix(1 0 -.75 -.42 0 0)" fill="#0c1404" opacity=".36"/><path d="' + goccia + '" fill="' + t.colore + '"/><path d="' + goccia + '" fill="url(#lucido)"/><circle cy="' + -r * 1.55 + '" r="' + r * 0.74 + '" fill="#fff"/><circle cy="' + -r * 1.55 + '" r="' + r * 0.74 + '" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="' + r * 0.06 + '"/><text y="' + -r * 1.2 + '" text-anchor="middle" font-size="' + r * 0.96 + '">' + t.emoji + '</text></g>'; }).join('');
}
function avanza(i) { // salto a molla: si allunga in volo, si schiaccia all'arrivo e oscilla
  const da = posto(i); S.teams[i].pos++; const a = posto(i), g = $('p' + i); suoni.molla();
  if (!g || calm) { pedine(); return wait(500); }
  g.parentNode.appendChild(g);
  return new Promise(ok => { const t0 = performance.now(), V = 620, M = 520; (function f(t) { const e = Math.max(0, t - t0); let x = a[0], y = a[1], s;
    if (e < V) { const u = e / V, k = u * u * (3 - 2 * u); x = da[0] + (a[0] - da[0]) * k; y = da[1] + (a[1] - da[1]) * k - Math.sin(u * Math.PI) * R * 2.3; s = 1 + 0.28 * Math.sin(u * Math.PI); } else { const u = (e - V) / 1000; s = 1 - 0.42 * Math.exp(-7 * u) * Math.cos(34 * u); }
    g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + (1 / Math.sqrt(s)).toFixed(3) + ' ' + s.toFixed(3) + ')'); if (e < V + M) requestAnimationFrame(f); else { pedine(); ok(); } })(t0); });
}

/* ---------- Pannello ---------- */
const fuoco = sel => { const e = document.querySelector(sel); if (e) try { e.focus({ preventScroll: true }); } catch (x) { e.focus(); } };
function preparazione() {
  $('app').className = 'setup'; S = null; const n = B.conta, salvata = mem.get('partita', null);
  $('body').innerHTML = (salvata ? '<div class="go" style="margin:0 0 1rem"><button class="btn alt" id="b-riprendi">' + tx('riprendi') + '</button></div>' : '') +
    '<p class="lab">' + tx('quante') + '</p><div class="seg">' + [2, 3, 4].map(k => '<button data-n="' + k + '" aria-pressed="' + (k === n) + '">' + k + '</button>').join('') + '</div>' +
    '<p class="lab">' + tx('nome') + '</p>' + [0, 1, 2, 3].slice(0, n).map(i => '<div class="row"><button class="emo" id="emo' + i + '" data-e="' + i + '" style="border-color:' + COLORI[i] + '" aria-label="' + tx('cambiaS') + ' ' + (i + 1) + '" aria-expanded="' + (B.apri === i) + '">' + B.emoji[i] + '</button><input id="nome' + i + '" maxlength="16" autocomplete="off" aria-label="' + tx('nomeS') + ' ' + (i + 1) + '" placeholder="' + tx('squadra') + ' ' + (i + 1) + '" value="' + esc(B.nomi[i]) + '"' + (TV && TV.isTv() ? ' readonly' : '') + '>' +
      (B.apri === i ? '<div class="pick">' + EMOJI.map(e => '<button data-s="' + e + '" aria-label="' + tx('simbolo') + ' ' + e + '"' + (B.emoji.slice(0, n).some((x, j) => x === e && j !== i) ? ' disabled' : '') + '>' + e + '</button>').join('') + '</div>' : '') + '</div>').join('') +
    '<p class="lab" style="margin-top:1rem">' + tx('traguardo') + '</p><div class="seg">' + [[30, tx('completa')], [20, tx('media')], [10, tx('veloce')]].map(m => '<button data-m="' + m[0] + '" aria-pressed="' + (m[0] === B.meta) + '">' + m[0] + ' ' + tx('caselle') + '<small>' + m[1] + '</small></button>').join('') + '</div>' +
    '<div class="go"><button class="btn" id="b-via">' + tx('inizia') + '</button><button class="btn alt" id="b-installa"' + (installa ? '' : ' hidden') + '>' + tx('installa') + '</button></div>';
}
function pannello(testo, bottone) {
  $('app').className = ''; const c = chi(), t = S.teams[c];
  $('body').innerHTML = '<div class="turn" style="background:' + t.colore + '" aria-live="polite"><p>' + (S.tb ? tx('spareggio') : tx('turno') + ' ' + S.round + ', ' + tx('diff') + ' ' + livello() + ' ' + tx('su5')) + '</p><p class="big">' + (testo || tx('tocca') + ' ' + t.emoji + ' ' + esc(t.nome)) + '</p></div><div class="teams">' +
    S.teams.map((x, i) => '<div class="team' + (i === c ? ' on' : '') + (S.tb && S.tb.vivi.indexOf(i) < 0 ? ' out' : '') + '"><i>' + x.emoji + '</i><div><b>' + esc(x.nome) + '</b><u><s style="width:' + 100 * x.pos / S.meta + '%;background:' + x.colore + '"></s></u></div><em>' + x.pos + '</em></div>').join('') +
    '</div>' + (bottone ? '<div class="go"><button class="btn" id="b-gira">' + tx('gira') + '</button></div>' : '');
  if (bottone) fuoco('#b-gira');
}
function inizia() {
  if (!B.nomi.length) return; mem.set('squadre', B);
  const r = []; while (r.length < SPICCHI) { const m = mix([0, 1, 2, 3, 4, 5]); if (r.length && m[0] === r[r.length - 1]) continue; m.forEach(x => r.push(x)); if (r.length === SPICCHI && r[0] === r[SPICCHI - 1]) r.length = 0; }
  S = { meta: B.meta, round: 1, i: 0, tb: null, usate: [], ruota: r, teams: [0, 1, 2, 3].slice(0, B.conta).map(i => ({ nome: B.nomi[i].trim() || tx('squadra') + ' ' + (i + 1), emoji: B.emoji[i], colore: COLORI[i], pos: 0, ok: 0, tot: 0 })) };
  salva(); mostra();
}
function mostra() { palco(''); tabellone(); pannello('', true); veglia(); }

/* ---------- Palco: ruota, domanda, vittoria ---------- */
function palco(html, sfondo) { const s = $('stage'); s.hidden = !html; s.innerHTML = html; s.style.background = sfondo || ''; s.scrollTop = 0; }
const pol = (r, a) => [(r * Math.sin(a)).toFixed(1), (-r * Math.cos(a)).toFixed(1)];
function ruota() {
  const st = 2 * Math.PI / SPICCHI; let g = '<circle r="318" fill="#17304f"/><circle r="306" fill="#fff"/>';
  S.ruota.forEach((t, i) => { const a = (i - 0.5) * st, b = (i + 0.5) * st; g += '<path d="M0 0L' + pol(298, a) + 'A298 298 0 0 1 ' + pol(298, b) + 'Z" fill="' + TEMI[t][1] + '" stroke="#fff" stroke-width="3"/><text transform="rotate(' + (i * 15 - 90) + ')" x="284" y="9" text-anchor="end" font-family="Nunito,Trebuchet MS,sans-serif" font-weight="900" font-size="' + (nomeTema(TEMI[t][0]).length > 10 ? 23 : 27) + '" fill="#fff">' + nomeTema(TEMI[t][0]) + '</text>'; });
  for (let i = 0; i < SPICCHI; i++) { const p = pol(308, (i + 0.5) * st); g += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6.5" fill="#ffd23f"/>'; }
  return '<svg viewBox="-330 -352 660 684" role="img" aria-label="' + tx('ruotaL') + '"><g id="giro">' + g + '</g><circle r="74" fill="#17304f"/><circle r="66" fill="#8ed4f2"/><image href="img/stella.webp" x="-62" y="-62" width="124" height="124"/><g id="ling"><path d="M-22-348h44L0-288Z" fill="#d3263a" stroke="#fff" stroke-width="5" stroke-linejoin="round"/></g></svg>';
}
/* Le faccine delle squadre rimbalzano intorno alla ruota (pavimento, pareti, ruota e tra loro) finché non esce il tema */
function faccine() {
  const st = $('stage'), svg = st.querySelector('.wh svg'), box = document.createElement('div'); box.className = 'faccine'; box.setAttribute('aria-hidden', 'true'); st.insertBefore(box, st.firstChild);
  const vive = (S.tb ? S.tb.vivi : S.teams.map((t, i) => i)).map(i => S.teams[i]), w = st.clientWidth, h = st.clientHeight, b = svg.getBoundingClientRect(), k = Math.min(b.width / 660, b.height / 684);
  const cx = b.left + b.width / 2, cy = b.top + b.height / 2 + 10 * k, cr = 320 * k, r = Math.max(24, Math.min(58, Math.min(w, h) * 0.062)), G = h * 2.1, palle = [];
  const n = vive.length < 4 ? vive.length * 2 : 4;
  for (let i = 0; i < n; i++) {
    const t = vive[i % vive.length], e = document.createElement('i'); e.textContent = t.emoji; e.style.cssText = 'width:' + 2 * r + 'px;height:' + 2 * r + 'px;font-size:' + r * 1.25 + 'px;line-height:' + (2 * r - 6) + 'px;border-color:' + t.colore; box.appendChild(e);
    let x, y, g = 0; do { x = r + Math.random() * (w - 2 * r); y = r + Math.random() * (h * 0.8 - r); } while (++g < 200 && (Math.hypot(x - cx, y - cy) < cr + r || palle.some(p => Math.hypot(p.x - x, p.y - y) < 2 * r)));
    palle.push({ e, x, y, vx: (Math.random() < 0.5 ? -1 : 1) * w * (0.12 + Math.random() * 0.16), vy: -h * Math.random() * 0.5, a: 0, s: 0 });
  }
  let ferme = false, prima = performance.now(), fine = 0;
  const posa = p => { const q = 1 - 0.32 * p.s; p.e.style.transform = 'translate3d(' + (p.x - r).toFixed(1) + 'px,' + (p.y - r + r * 0.32 * p.s).toFixed(1) + 'px,0) rotate(' + p.a.toFixed(1) + 'deg) scale(' + (2 - q).toFixed(3) + ',' + q.toFixed(3) + ')'; };
  if (calm) { palle.forEach((p, i) => { p.x = w * (i + 0.5) / n; p.y = h - r - 6; posa(p); }); return () => {}; }
  (function f(ora) {
    if (!box.parentNode) return; const dt = Math.min(0.032, Math.max(0, (ora - prima) / 1000)) / 2; prima = ora;
    for (let z = 0; z < 2; z++) {
      palle.forEach(p => {
        p.vy += G * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.s = Math.max(0, p.s - dt * 6);
        if (p.x < r) { p.x = r; p.vx = Math.abs(p.vx); } if (p.x > w - r) { p.x = w - r; p.vx = -Math.abs(p.vx); } if (p.y < r) { p.y = r; p.vy = Math.abs(p.vy) * 0.5; }
        const dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy) || 1; // urto con la ruota, che trascina un po'
        if (d < cr + r) { const nx = dx / d, ny = dy / d, v = p.vx * nx + p.vy * ny; p.x = cx + nx * (cr + r); p.y = cy + ny * (cr + r); if (v < 0) { p.vx -= (ferme ? 1.3 : 1.85) * v * nx; p.vy -= (ferme ? 1.3 : 1.85) * v * ny; if (!ferme) { const m = h * 0.55, u = p.vx * nx + p.vy * ny; if (u < m) { p.vx += (m - u) * nx; p.vy += (m - u) * ny; } p.vx -= ny * w * 0.08; p.vy += nx * w * 0.08; } p.s = Math.min(1, -v / h); } }
        if (p.y > h - r) { p.y = h - r; p.s = Math.min(1, Math.abs(p.vy) / (h * 1.3)); if (ferme) { p.vy = Math.abs(p.vy) < h * 0.12 ? 0 : -p.vy * 0.5; p.vx *= 0.7; } else { p.vy = -Math.sqrt(2 * G * h * (0.3 + Math.random() * 0.45)); if (Math.abs(p.vx) < w * 0.1) p.vx = (Math.random() < 0.5 ? -1 : 1) * w * (0.12 + Math.random() * 0.16); } }
        p.vx = Math.max(-w * 0.6, Math.min(w * 0.6, p.vx)); p.a += p.vx * dt / r * 57;
      });
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = palle[i], c = palle[j], dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || 1; if (d < 2 * r) { const nx = dx / d, ny = dy / d, o = (2 * r - d) / 2, v = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny; a.x -= nx * o; a.y -= ny * o; c.x += nx * o; c.y += ny * o; if (v < 0) { a.vx += v * nx; a.vy += v * ny; c.vx -= v * nx; c.vy -= v * ny; } } }
    }
    palle.forEach(posa); if (!ferme || ora < fine) requestAnimationFrame(f);
  })(prima);
  return () => { ferme = true; fine = performance.now() + 4000; };
}
async function giraRuota() {
  if (inGioco) return; inGioco = true; const t = S.teams[chi()], passo = 360 / SPICCHI;
  palco('<div class="wh">' + ruota() + '<div class="say" id="say" aria-live="polite"><span class="chip" style="background:' + t.colore + '">' + t.emoji + ' ' + esc(t.nome) + '</span><h2 style="background:#fff;border-radius:1rem;padding:.6rem 1.2rem">' + tx('giraN') + '</h2></div></div>');
  const calma = faccine();
  const k = rnd(SPICCHI), fine = 360 * (calm ? 2 : 6) - k * passo + (Math.random() - 0.5) * passo * 0.72, D = calm ? 2200 : 5600, g = $('giro'), l = $('ling');
  let ult = 0, colpo = 0;
  await wait(250);
  await new Promise(ok => { const t0 = performance.now(); (function f(now) {
    const u = Math.max(0, Math.min(1, (now - t0) / D)), a = fine * (1 - Math.pow(1 - u, 3.2)); g.setAttribute('transform', 'rotate(' + a.toFixed(2) + ')');
    const n = Math.floor(a / passo + 0.5); if (n !== ult) { ult = n; colpo = now; schiocco(0.9); }
    l.setAttribute('transform', 'rotate(' + (-Math.max(0, 1 - (now - colpo) / 130) * 4).toFixed(2) + ')');
    if (u < 1) requestAnimationFrame(f); else { l.setAttribute('transform', ''); ok(); } })(t0); });
  const T = TEMI[S.ruota[k]]; suoni.tema(); calma();
  $('say').innerHTML = '<span class="chip" style="background:' + t.colore + '">' + t.emoji + ' ' + esc(t.nome) + '</span><h2 style="color:' + T[1] + ';background:#fff;border-radius:1rem;padding:.6rem 1.2rem">' + nomeTema(T[0]) + '</h2><p>' + tx('avrete') + '</p><button class="btn" id="b-pronti" data-t="' + T[0] + '">' + tx('pronti') + '</button>';
  inGioco = false; fuoco('#b-pronti');
}
const CLESS = '<svg viewBox="0 0 100 132" aria-hidden="true"><defs><clipPath id="vetro"><path d="M17 12H83Q85 48 53 66 85 84 83 120H17Q15 84 47 66 15 48 17 12Z"/></clipPath></defs><path d="M17 12H83Q85 48 53 66 85 84 83 120H17Q15 84 47 66 15 48 17 12Z" fill="#fff" fill-opacity=".3" stroke="#fff" stroke-width="4"/><g clip-path="url(#vetro)" fill="#ffd23f"><rect id="su" x="10" width="80" height="60"/><rect id="giu" x="10" width="80" height="60"/><rect id="filo" x="48.7" y="60" width="2.6" height="62"/></g><rect x="8" y="3" width="84" height="10" rx="5" fill="#17304f"/><rect x="8" y="119" width="84" height="10" rx="5" fill="#17304f"/></svg>';
let D = null; // domanda aperta
function domanda(tema) {
  const T = TEMI.filter(x => x[0] === tema)[0], t = S.teams[chi()], q = pesca(tema), op = mix([0, 1, 2, 3]); salva();
  palco('<div class="qu"><header><p><span class="chip" style="background:var(--ink)">' + t.emoji + ' ' + esc(t.nome) + '</span> <span id="tema"></span> <button class="lingua" id="b-lq"></button></p><h2 id="q"></h2></header><div class="time">' + CLESS + '<div class="big" id="sec" role="timer">' + SECONDI + '</div></div><div class="ans">' + op.map((o, i) => '<button data-r="' + i + '"><i>' + LETTERE[i] + '</i><span></span></button>').join('') + '</div><div class="res" id="res" aria-live="assertive"></div></div>', T[1]);
  D = { op, q, tema, i: -2, fine: performance.now() + SECONDI * 1000, da: performance.now(), chiusa: false }; const io = D; let ult = SECONDI;
  testiDomanda(); fuoco('.ans button');
  (function f() {
    if (io.chiusa || D !== io) return; const r = Math.max(0, io.fine - performance.now()), u = r / (SECONDI * 1000), s = Math.ceil(r / 1000);
    $('su').setAttribute('y', 66 - 48 * u); $('su').setAttribute('height', 48 * u); $('giu').setAttribute('y', 120 - 44 * (1 - u)); $('filo').setAttribute('opacity', r ? 1 : 0);
    if (s !== ult) { ult = s; $('sec').textContent = s; if (s <= 10 && s > 0) { suoni.tic(s); $('sec').className = 'big fretta'; } }
    if (!r) risposta(-1); else requestAnimationFrame(f);
  })();
}
function testiDomanda() { // riscrive domanda, risposte e commento nella lingua scelta, senza toccare il tempo
  const t = D.q[L]; $('q').textContent = t.q; $('tema').textContent = nomeTema(D.tema); $('b-lq').textContent = L === 'en' ? 'Italiano' : 'English'; $('b-lq').setAttribute('aria-label', tx('altra'));
  document.querySelectorAll('.ans button').forEach((b, j) => { b.lastChild.textContent = t.r[D.op[j]]; });
  if (D.i === -2) return; const ok = D.esito;
  const m = ok ? tx(D.tb ? 'giustoT' : 'giusto') : tx(D.i < 0 ? 'tempo' : 'sbagliato') + ' ' + tx(D.tb ? 'elim' : 'fermi');
  $('res').innerHTML = '<div><p class="big">' + m + '</p><p class="nota"><b>' + (ok ? tx('sapevate') : tx('era') + ' ' + esc(t.r[0]) + '.') + '</b> ' + esc(t.nota) + '</p></div><button class="btn alt" id="b-avanti" data-ok="' + (ok ? 1 : '') + '">' + tx('avanti') + '</button>';
}
function risposta(i) {
  if (!D || D.chiusa || (i >= 0 && performance.now() - D.da < 500)) return; D.chiusa = true;
  const ok = i >= 0 && D.op[i] === 0, t = S.teams[chi()]; D.i = i; D.esito = ok; D.tb = !!S.tb; t.tot++; $('sec').className = 'big'; if (ok) t.ok++;
  document.querySelectorAll('.ans button').forEach((b, j) => { b.disabled = true; const g = D.op[j] === 0; b.className = g ? 'ok' : j === i ? 'no' : 'off'; if (g) b.firstChild.textContent = '✓'; else if (j === i) b.firstChild.textContent = '✗'; });
  if (ok) suoni.giusto(); else suoni.sbagliato();
  $('filo').setAttribute('opacity', 0);
  testiDomanda();
  setTimeout(() => fuoco('#b-avanti'), 350);
  const e = $('res'); if (e.scrollIntoView) e.scrollIntoView({ block: 'nearest' });
}
async function dopo(ok) {
  if (inGioco) return; inGioco = true; D = null; const c = chi(), t = S.teams[c]; palco('');
  if (S.tb) {
    if (ok) S.tb.k = (S.tb.k + 1) % S.tb.vivi.length;
    else { S.tb.vivi.splice(S.tb.k, 1); S.tb.k = S.tb.k % S.tb.vivi.length; if (S.tb.vivi.length === 1) { inGioco = false; return vince(S.tb.vivi[0]); } }
    salva(); inGioco = false; return mostra();
  }
  if (ok) { pannello(t.emoji + ' ' + esc(t.nome) + ' ' + tx('avanza'), false); tabellone(); await wait(350); await avanza(c); pannello(t.emoji + ' ' + esc(t.nome) + ' ' + tx('alla') + ' ' + t.pos, false); await wait(700); }
  inGioco = false;
  const n = S.teams.length, arrivati = S.teams.map((x, i) => i).filter(i => S.teams[i].pos >= S.meta), ultima = S.i === n - 1;
  const inCorsa = S.teams.some((x, i) => i > S.i && x.pos + 1 >= S.meta); // chi può ancora arrivare in questo turno
  if (arrivati.length && (ultima || !inCorsa)) {
    if (arrivati.length === 1) return vince(arrivati[0]);
    S.tb = { vivi: arrivati, k: 0 }; salva(); mostra();
    return finestra('<h2>' + tx('tbT') + '</h2><p style="margin-bottom:1rem">' + arrivati.map(i => S.teams[i].emoji + ' ' + esc(S.teams[i].nome)).join(', ') + ' ' + tx('tb1') + '</p><button class="btn" data-chiudi>' + tx('tbB') + '</button>');
  }
  if (ultima) { S.i = 0; S.round++; } else S.i++;
  salva(); mostra();
}
const conto = t => { const e = t.tot - t.ok; if (L === 'en') return t.ok + ' correct and ' + (e === 0 ? 'no mistakes' : e + ' wrong'); return t.ok + (t.ok === 1 ? ' risposta giusta e ' : ' risposte giuste e ') + (e === 0 ? 'nessun errore' : e === 1 ? '1 sbagliata' : e + ' sbagliate'); };
function vince(i) {
  S.fine = true; salva(); suoni.vittoria(); const t = S.teams[i]; tabellone(); pannello(t.emoji + ' ' + esc(t.nome) + ' ' + tx('vince'), false);
  const cl = S.teams.map((x, j) => j).sort((a, b) => (b === i) - (a === i) || S.teams[b].pos - S.teams[a].pos);
  let c = ''; if (!calm) for (let k = 0; k < 36; k++) c += '<i class="conf" style="left:' + rnd(100) + '%;background:' + ['#d3263a', '#1f6fc4', '#2b8a4b', '#fff', '#8a3fa8'][k % 5] + ';animation-duration:' + (3 + Math.random() * 3) + 's;animation-delay:-' + Math.random() * 6 + 's"></i>';
  palco('<div class="win">' + c + '<div class="cup">' + t.emoji + '</div><h2>' + esc(t.nome) + ' ' + tx('vince') + '</h2><ol>' + cl.map(j => '<li>' + S.teams[j].emoji + ' ' + esc(S.teams[j].nome) + ': ' + tx('casella').toLowerCase() + ' ' + S.teams[j].pos + ', ' + conto(S.teams[j]) + '</li>').join('') + '</ol><div class="go"><button class="btn" id="b-riv">' + tx('rivincita') + '</button><button class="btn alt" id="b-nuova">' + tx('cambia') + '</button></div></div>');
  fuoco('#b-riv');
}

/* ---------- Finestre, audio, schermo ---------- */
let prima = null;
function finestra(h) { prima = document.activeElement; $('dlg').innerHTML = '<div>' + h + '</div>'; $('dlg').hidden = false; fuoco('#dlg .btn'); }
function chiudi() { $('dlg').hidden = true; $('dlg').innerHTML = ''; if (prima && document.contains(prima)) prima.focus(); else fuoco('#b-gira'); }
function menu() {
  if ((D && !D.chiusa) || inGioco) return;
  finestra('<h2>' + tx('come') + '</h2><ul>' + tx('regole').map(x => '<li>' + x + '</li>').join('') + '</ul><div class="go"><button class="btn" data-chiudi>' + tx('torna') + '</button>' + (S ? '<button class="btn alt" id="b-esci">' + tx('esci') + '</button>' : '') + '</div>');
}
function icona() { $('b-audio').innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9Z"/>' + (mute ? '<path d="m17 9 5 6M22 9l-5 6"/>' : '<path d="M17 9q2.500 3 0 6M20 6.500q4 5.500 0 11"/>') + '</svg>'; $('b-audio').setAttribute('aria-label', tx(mute ? 'audioOn' : 'audioOff')); }
function lingua(v) { // cambia tutta l'interfaccia, anche a metà domanda
  L = v; mem.set('lingua', L); document.documentElement.lang = L; [0, 1, 2, 3].forEach(accordaNome); mem.set('squadre', B);
  if (S) S.teams.forEach(t => { const k = Math.max(NOMI.indexOf(t.nome), NOMI_EN.indexOf(t.nome)); if (k >= 0) t.nome = (L === 'en' ? NOMI_EN : NOMI)[k]; });
  $('b-lingua').textContent = L === 'en' ? 'IT' : 'EN'; $('b-lingua').setAttribute('aria-label', tx('altra')); $('b-full').setAttribute('aria-label', tx('pieno')); $('b-menu').setAttribute('aria-label', tx('menuL')); $('board').setAttribute('aria-label', tx('tabL')); icona();
  if (!$('intro').hidden) { $('b-gioca').textContent = tx('gioca'); document.querySelectorAll('[data-l]').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === L)); }
  if (D) { testiDomanda(); const c = document.querySelector('.qu .chip'), t = S.teams[chi()]; c.textContent = t.emoji + ' ' + t.nome; } else if (S && !S.fine) { if (!inGioco) { pannello('', true); salva(); } } else if (!S) preparazione();
  if (aperto) tabellone();
}
let luce = null, aperto = false; function veglia() { if (navigator.wakeLock && !luce) navigator.wakeLock.request('screen').then(l => { luce = l; l.addEventListener('release', () => { luce = null; }); }).catch(() => {}); }
const rootEl = document.documentElement;
if (!(rootEl.requestFullscreen || rootEl.webkitRequestFullscreen)) $('b-full').hidden = true;
let installa = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installa = e; const b = $('b-installa'); if (b) b.hidden = false; });

/* ---------- Comandi ---------- */
document.addEventListener('input', e => { const m = /^nome(\d)$/.exec(e.target.id); if (m) { B.nomi[+m[1]] = e.target.value; mem.set('squadre', B); } });
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; audio(); const d = b.dataset, id = b.id;
  if (d.chiudi !== undefined) return chiudi();
  if (d.n) { B.conta = +d.n; B.apri = -1; for (let i = 0; i < B.conta; i++) if (B.emoji.indexOf(B.emoji[i]) < i) { B.emoji[i] = EMOJI.filter(x => B.emoji.indexOf(x) < 0)[0]; accordaNome(i); } preparazione(); return fuoco('[data-n="' + d.n + '"]'); }
  if (d.m) { B.meta = +d.m; preparazione(); tabellone(); return fuoco('[data-m="' + d.m + '"]'); }
  if (d.e) { B.apri = B.apri === +d.e ? -1 : +d.e; const k = d.e; preparazione(); return fuoco(B.apri < 0 ? '#emo' + k : '.pick button:not(:disabled)'); }
  if (d.s) { const k = B.apri; B.emoji[k] = d.s; accordaNome(k); B.apri = -1; mem.set('squadre', B); preparazione(); return fuoco('#emo' + k); }
  if (d.r) return risposta(+d.r);
  if (d.l) { lingua(d.l); return fuoco('#b-gioca'); }
  const f = {
    'b-via': inizia, 'b-gira': giraRuota, 'b-pronti': () => domanda(d.t), 'b-avanti': () => dopo(!!d.ok), 'b-menu': menu,
    'b-riprendi': () => { S = mem.get('partita', null); if (S) mostra(); else preparazione(); },
    'b-esci': () => { mem.set('partita', null); $('dlg').hidden = true; palco(''); preparazione(); tabellone(); fuoco('#b-via'); },
    'b-riv': inizia, 'b-nuova': () => { palco(''); preparazione(); tabellone(); fuoco('#b-via'); },
    'b-lingua': () => { lingua(L === 'en' ? 'it' : 'en'); fuoco('#b-lingua'); }, 'b-lq': () => { lingua(L === 'en' ? 'it' : 'en'); if (D && D.chiusa) fuoco('#b-avanti'); else fuoco('#b-lq'); }, 'b-gioca': apri,
    'b-audio': () => { mute = !mute; mem.set('mute', mute); icona(); if (!mute) suoni.passo(); },
    'b-full': () => { const x = document.fullscreenElement || document.webkitFullscreenElement, p = x ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : (rootEl.requestFullscreen || rootEl.webkitRequestFullscreen).call(rootEl); if (p && p.catch) p.catch(() => {}); },
    'b-installa': () => { if (installa) { installa.prompt(); installa = null; b.hidden = true; } }
  }[id]; if (f) f();
});
/* Collegamento con l'app per Google TV: tastiera di sistema per i nomi e tasto Indietro */
window.nomeDaTv = (i, v) => { B.nomi[i] = String(v).slice(0, 16); mem.set('squadre', B); const e = $('nome' + i); if (e) e.value = B.nomi[i]; fuoco(i + 1 < B.conta ? '#emo' + (i + 1) : '#b-via'); };
window.tastoIndietro = () => { // false: l'app si può chiudere
  if (!$('intro').hidden) return false;
  if (!$('dlg').hidden) { chiudi(); return true; }
  if (!$('stage').hidden || inGioco) return true;
  if (S) { menu(); return true; }
  if (B.apri >= 0) { const k = B.apri; B.apri = -1; preparazione(); fuoco('#emo' + k); return true; }
  return false;
};
document.addEventListener('click', e => { if (TV && e.target.readOnly) TV.chiediNome(+e.target.id.slice(4), e.target.value); });
/* Telecomando e tastiera: le frecce spostano la selezione verso il pulsante più vicino */
function sposta(k) {
  const z = !$('intro').hidden ? $('intro') : !$('dlg').hidden ? $('dlg') : !$('stage').hidden ? $('stage') : $('panel');
  const v = [].slice.call(z.querySelectorAll('button,input')).filter(e => !e.disabled && e.offsetParent !== null), a = document.activeElement;
  if (v.indexOf(a) < 0) { if (v[0]) v[0].focus(); return; }
  const r = a.getBoundingClientRect(), ax = r.left + r.width / 2, ay = r.top + r.height / 2; let m = null, best = 1e9;
  v.forEach(e => { if (e === a) return; const q = e.getBoundingClientRect(), oriz = k === 'ArrowLeft' || k === 'ArrowRight', seg = k === 'ArrowRight' || k === 'ArrowDown' ? 1 : -1;
    const av = oriz ? seg * (q.left + q.width / 2 - ax) : seg * (q.top + q.height / 2 - ay); if (av < 6) return;
    const lato = oriz ? Math.max(0, q.top - r.bottom, r.top - q.bottom) : Math.max(0, q.left - r.right, r.left - q.right), cen = oriz ? Math.abs(q.top + q.height / 2 - ay) : Math.abs(q.left + q.width / 2 - ax);
    if (oriz && lato > 0) return; const p = av + lato * 3 + cen * 0.2; if (p < best) { best = p; m = e; } });
  if (m) { m.focus(); if (m.scrollIntoView) m.scrollIntoView({ block: 'nearest' }); }
}
const CODICI = { 37: 'ArrowLeft', 38: 'ArrowUp', 39: 'ArrowRight', 40: 'ArrowDown' };
document.addEventListener('keydown', e => {
  const k = CODICI[e.keyCode] || e.key, testo = e.target.tagName === 'INPUT';
  if (/^Arrow/.test(k)) { rootEl.classList.add('tv'); if (testo && (k === 'ArrowLeft' || k === 'ArrowRight') && e.target.value) { const p = e.target.selectionStart; if (k === 'ArrowLeft' ? p > 0 : p < e.target.value.length) return; } e.preventDefault(); return sposta(k); }
  if (e.keyCode === 461 || e.keyCode === 10009 || k === 'Escape') { e.preventDefault(); if (!$('dlg').hidden) chiudi(); else if ($('stage').hidden) menu(); return; }
  if (testo) { if (k === 'Enter' && e.target.readOnly) { e.preventDefault(); TV.chiediNome(+e.target.id.slice(4), e.target.value); return; } if (k === 'Enter') { e.preventDefault(); e.target.blur(); sposta('ArrowDown'); const i = +e.target.id.slice(4) + 1; fuoco(i < B.conta ? '#nome' + i : '#b-via'); } return; }
  if (D && !D.chiusa && $('dlg').hidden && !e.repeat) { const i = '1234'.indexOf(k) >= 0 ? +k - 1 : 'abcd'.indexOf(String(k).toLowerCase()); if (k.length === 1 && i >= 0) risposta(i); }
});
document.addEventListener('pointerdown', () => rootEl.classList.remove('tv'));
document.addEventListener('visibilitychange', () => { if (!document.hidden && S) veglia(); });

/* ---------- Avvio ---------- */
function apri() { // jingle e mappa che si compone
  if (aperto || !pronto) return; aperto = true; audio(); $('intro').className = 'via'; setTimeout(() => { $('intro').hidden = true; fuoco(TV && TV.isTv() ? '[data-n="' + B.conta + '"]' : '#b-via'); }, 450);
  suoni.avvio(); componi().then(() => { if (S) tabellone(); });
}
let pronto = false;
lingua(L); preparazione();
if (TV && TV.isTv()) { rootEl.classList.add('tv'); $('b-full').hidden = true; }
const car = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('40px "Lilita One"').catch(() => {}), wait(2500)]) : Promise.resolve();
Promise.all([carica(), car]).then(() => {
  pronto = true; carattere = 1; $('b-gioca').disabled = false; $('b-gioca').textContent = tx('gioca'); fuoco('#b-gioca');
  try { const c = audio(); setTimeout(() => { if (TV || (c && c.state === 'running')) apri(); }, 350); } catch (e) { /* si parte col tocco */ }
});
let ridis = 0; const rifai = () => { clearTimeout(ridis); ridis = setTimeout(() => { if (!inGioco && aperto) tabellone(); }, 80); };
if (window.ResizeObserver) { const ro = new ResizeObserver(rifai); ro.observe($('board')); } else window.addEventListener('resize', rifai);
}
