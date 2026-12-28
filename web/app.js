/* IndovinaTu - logica di gioco. Sintassi prudente: deve girare anche sui browser delle smart TV. */
{
'use strict';
const SECONDI = 30, SPICCHI = 24, LETTERE = ['A', 'B', 'C', 'D'];
const TEMI = [['Geografia', '#2b8a4b'], ['Storia', '#a8482f'], ['Scienze', '#1f6fc4'], ['Sport', '#c85a00'], ['Attualità', '#c22a68'], ['Musica', '#6b46b5']];
const COLORI = ['#d3263a', '#1f6fc4', '#2b8a4b', '#8a3fa8'];
const EMOJI = ['🦊', '🐼', '🦁', '🐸', '🐙', '🦄', '🐝', '🐢', '🦉', '🐬', '🐧', '🐯', '🚀', '⚡', '🔥', '🌈', '🍕', '🍦', '⚽', '🎸', '👑', '💎', '🤖', '👻'];
const NOMI = ['Volpi', 'Panda', 'Leoni', 'Rane', 'Polpi', 'Unicorni', 'Api', 'Tartarughe', 'Gufi', 'Delfini', 'Pinguini', 'Tigri', 'Razzi', 'Fulmini', 'Fiamme', 'Arcobaleni', 'Pizze', 'Gelati', 'Palloni', 'Chitarre', 'Corone', 'Diamanti', 'Robot', 'Fantasmi']; // stesso ordine di EMOJI
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const rnd = n => Math.floor(Math.random() * n);
const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const TV = window.IndovinaTV || null; // presente solo nell'app per Google TV
const calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
const mem = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem('indovinatu-' + k)); return v === null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('indovinatu-' + k, JSON.stringify(v)); } catch (e) { /* memoria non disponibile */ } }
};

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
  tic(n) { tono(n % 2 ? 880 : 740, 0, 0.06, 'square', 0.05); },
  tema() { tono(659, 0, 0.14, 'triangle', 0.25); tono(988, 0.12, 0.4, 'triangle', 0.25); },
  vittoria() {
    [[523, 0], [523, .15], [523, .3], [698, .45], [880, .8], [784, 1.05], [880, 1.2], [1047, 1.35]].forEach((n, i) => { const d = i === 7 ? 1.3 : 0.28; tono(n[0], n[1], d, 'square', 0.07); tono(n[0] / 2, n[1], d, 'triangle', 0.2); tono(n[0] * 0.75, n[1], d, 'triangle', 0.1); });
  }
};

/* ---------- Stato ---------- */
let S = null;            // partita in corso
let B = { conta: 2, meta: 30, nomi: NOMI.slice(0, 4), emoji: ['🦊', '🐼', '🦁', '🐸'], apri: -1 };
const vecchia = mem.get('squadre', null);
if (vecchia && vecchia.nomi && vecchia.nomi.length === 4) { B = vecchia; B.apri = -1; }
// Il nome segue il simbolo, ma un nome scritto dai giocatori resta com'è
function accordaNome(i) { const n = B.nomi[i].trim(); if (!n || NOMI.indexOf(n) >= 0) B.nomi[i] = NOMI[EMOJI.indexOf(B.emoji[i])] || n; }
[0, 1, 2, 3].forEach(accordaNome);
let visto = mem.get('viste', {}); // id domanda -> ordine di uscita, per non ripetersi tra una partita e l'altra
let inGioco = false;     // blocca i doppi tocchi durante le animazioni

const BANCA = {};
TEMI.forEach(t => { BANCA[t[0]] = window.DOMANDE[t[0]].map((liv, l) => liv.trim().split('\n').map(r => { const p = r.split('|'); return { id: t[0][0] + t[0][1] + (l + 1) + p[0], q: p[0], r: p.slice(1, 5), nota: p[5] || '' }; })); });

const livello = () => S.tb ? 5 : Math.min(5, 1 + Math.floor((S.round - 1) / (S.meta / 5)));
function pesca(tema) {
  const L = livello(), usate = S.usate;
  const ordine = [1, 2, 3, 4, 5].sort((a, b) => Math.abs(a - L) - Math.abs(b - L) || b - a);
  let q = null;
  for (let i = 0; i < 5 && !q; i++) {
    const c = mix(BANCA[tema][ordine[i] - 1].filter(x => usate.indexOf(x.id) < 0)).sort((a, b) => (visto[a.id] || 0) - (visto[b.id] || 0));
    q = c[0] || null;
  }
  if (!q) q = BANCA[tema][L - 1][rnd(10)];
  S.usate.push(q.id);
  visto[q.id] = 1 + Object.keys(visto).reduce((m, k) => Math.max(m, visto[k]), 0);
  mem.set('viste', visto);
  return q;
}
const chi = () => S.tb ? S.tb.vivi[S.tb.k] : S.i;
const salva = () => mem.set('partita', S && !S.fine ? S : null);

/* ---------- Tabellone ---------- */
let P = [], R = 30, W = 1000, H = 700, oca = '';
const OCA = '<g><path d="M20 74q-14-22 6-30 26-6 44 2 16-2 26-12-2 34-30 42-28 8-46-2Z" fill="#fff"/><path d="M36 54q18-8 32 2-8 16-26 12-10-4-6-14Z" fill="#dceaf2"/><path d="M22 50Q12 30 18 16q4-10 14-8 10 4 6 16-4 12 4 24Z" fill="#fff"/><path d="M20 14 2 20q8 6 18 4Z" fill="#f08a1d"/><circle cx="25" cy="15" r="2.6" fill="#17304f"/><path d="M42 76v14h-10M58 74v16H48" fill="none" stroke="#f08a1d" stroke-width="4" stroke-linecap="round"/><path d="M17 34q10 5 20-1l2 8q-10 6-20 2Z" fill="#d3263a"/></g>';
function percorso(meta) {
  const n = meta + 1; let best = 1, bs = 0;
  for (let c = 4; c < 12; c++) { const r = Math.ceil(n / c), s = Math.min((W - 60) / c, (H * 0.9) / r); if (s > bs) { bs = s; best = c; } }
  const righe = Math.ceil(n / best), dx = (W - 60) / best, top = H * 0.1, dy = (H - top) / righe;
  R = Math.min(dx, dy) * 0.31; P = [];
  for (let k = 0; k < n; k++) {
    const r = Math.floor(k / best), c = k % best, col = r % 2 ? best - 1 - c : c;
    P.push([30 + dx * (col + 0.5), H - dy * (r + 0.42) + Math.sin(col * 1.25 + r) * dy * 0.09]);
  }
}
function curva(p) {
  let d = 'M' + p[0];
  for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c; d += 'C' + [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(v => v.toFixed(1)).join(' '); }
  return d;
}
function colle(y, a, f, c) { let d = 'M0 ' + H + 'V' + (y + a * Math.sin(f)); for (let x = 0; x < W; x += W / 4) d += 'q' + W / 8 + ' ' + (-a * 1.4 * Math.cos(f + x)) + ' ' + W / 4 + ' ' + (a * (Math.sin(f + x + W / 4) - Math.sin(f + x))); return '<path fill="' + c + '" d="' + d + 'V' + H + 'Z"/>'; }
function tabellone() {
  const el = $('board'), w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
  W = 1000; H = Math.round(1000 * h / w); const meta = S ? S.meta : B.meta; percorso(meta);
  const nub = (x, y, s) => '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" fill="#fff"><circle cx="0" cy="0" r="26"/><circle cx="32" cy="-12" r="34"/><circle cx="68" cy="0" r="24"/><rect x="-10" y="0" width="86" height="25" rx="12"/></g>';
  const alb = (x, y, s) => '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><ellipse cx="10" cy="2" rx="30" ry="6" fill="#2f7d46" opacity=".45"/><rect x="-4" y="-22" width="8" height="24" fill="#8a5a36"/><circle cy="-42" r="25" fill="#2f8f4e"/><path d="M0-67a25 25 0 0 1 0 50 34 34 0 0 0 0-50Z" fill="#23743f"/></g>';
  const d = curva(P); let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="cielo" x2="0" y2="1"><stop stop-color="#6fc6ee"/><stop offset="1" stop-color="#d3f0f7"/></linearGradient></defs><rect width="' + W + '" height="' + H + '" fill="url(#cielo)"/>';
  s += '<circle cx="' + W * 0.86 + '" cy="' + H * 0.09 + '" r="46" fill="#ffd23f"/>' + nub(120, H * 0.08, 0.9) + nub(560, H * 0.05, 0.7);
  s += colle(H * 0.2, 30, 1, '#b5dd8b') + colle(H * 0.38, 34, 2.4, '#93cd72') + colle(H * 0.62, 30, 4, '#74bb5c') + colle(H * 0.86, 20, 0.4, '#5caa50');
  for (let i = 0; i < P.length - 1; i += 3) { const p = P[i], q = P[i + 1]; if (Math.abs(p[1] - q[1]) < R * 1.4) s += alb((p[0] + q[0]) / 2, Math.min(p[1], q[1]) - R * 1.12, R / 44); }
  s += '<path d="' + d + '" transform="translate(0 7)" fill="none" stroke="#3d8143" stroke-opacity=".5" stroke-width="' + R * 1.5 + '" stroke-linecap="round" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="#f3dca6" stroke-width="' + R * 1.35 + '" stroke-linecap="round" stroke-linejoin="round"/>';
  P.forEach((p, k) => {
    const fin = k === meta, r = fin ? R * 1.25 : R, c = k === 0 ? '#17304f' : fin ? '#ffd23f' : TEMI[(k - 1) % 6][1], cc = fin ? '#17304f' : '#fff', t = k === 0 ? 'VIA' : k;
    s += '<circle cx="' + p[0] + '" cy="' + (p[1] + R * 0.14) + '" r="' + r + '" fill="#17304f" opacity=".35"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + r + '" fill="#fff"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + r * 0.84 + '" fill="' + c + '"/><text x="' + p[0] + '" y="' + (p[1] + R * 0.3) + '" text-anchor="middle" font-family="Lilita One,Arial Black,sans-serif" font-size="' + R * (k === 0 ? 0.68 : 0.85) + '" fill="' + cc + '">' + t + '</text>';
  });
  const f = P[meta], g = R / 34;
  const vs = f[0] > W * 0.75 ? -1 : 1; s += '<g transform="translate(' + (f[0] + vs * R * 1.05) + ' ' + (f[1] + R * 0.3) + ') scale(' + vs * g + ' ' + g + ')"><rect x="-2.5" y="-92" width="5" height="94" rx="2" fill="#17304f"/><path d="M2-90q22-10 40 0t36-2v34q-18 10-38 2t-38 0Z" fill="#d3263a"/><path d="m40-86 4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1Z" fill="#fff"/></g>';
  const o = P[0]; s += '<g transform="translate(' + (o[0] - R * 1.2) + ' ' + (o[1] - R * 2.5) + ') scale(' + R / 56 + ')">' + OCA + '</g>';
  s += '<g id="ped"></g></svg>'; el.innerHTML = s; pedine();
}
function posto(i) { // più pedine sulla stessa casella si affiancano
  const t = S.teams[i], qui = S.teams.map((x, j) => j).filter(j => S.teams[j].pos === t.pos), k = qui.indexOf(i), p = P[t.pos];
  if (qui.length < 3) return [p[0] + (k - (qui.length - 1) / 2) * R * 1.3, p[1] - R * 0.25];
  return [p[0] + (k % 2 ? 1 : -1) * R * 0.75, p[1] + (k < 2 ? -R * 0.75 : R * 0.7)];
}
function pedine() {
  const g = $('ped'); if (!g) return; if (!S) { g.innerHTML = ''; return; }
  const ord = S.teams.map((t, i) => i).sort((a, b) => posto(a)[1] - posto(b)[1]);
  g.innerHTML = ord.map(i => { const t = S.teams[i], r = R * 0.78, p = posto(i); return '<g id="p' + i + '" transform="translate(' + p + ')"' + (S.tb && S.tb.vivi.indexOf(i) < 0 ? ' opacity=".4"' : '') + '><ellipse rx="' + r * 0.5 + '" ry="' + r * 0.17 + '" fill="#17304f" opacity=".4"/><path d="M0 0C' + [-r * 0.3, -r * 0.7, -r, -r * 0.9, -r, -r * 1.55] + 'A' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + -r * 1.55 + 'C' + [r, -r * 0.9, r * 0.3, -r * 0.7, 0, 0] + 'Z" fill="' + t.colore + '" stroke="#fff" stroke-width="' + R * 0.09 + '"/><circle cy="' + -r * 1.55 + '" r="' + r * 0.76 + '" fill="#fff"/><text y="' + -r * 1.2 + '" text-anchor="middle" font-size="' + r * 0.98 + '">' + t.emoji + '</text></g>'; }).join('');
}
function avanza(i) {
  const da = posto(i); S.teams[i].pos++; const a = posto(i), g = $('p' + i); suoni.passo();
  if (!g || calm) { pedine(); return wait(300); }
  return new Promise(ok => { const t0 = performance.now(), D = 800; (function f(t) { const u = Math.max(0, Math.min(1, (t - t0) / D)), e = u * u * (3 - 2 * u); g.setAttribute('transform', 'translate(' + (da[0] + (a[0] - da[0]) * e) + ' ' + (da[1] + (a[1] - da[1]) * e - Math.sin(u * Math.PI) * R * 2) + ')'); if (u < 1) requestAnimationFrame(f); else { pedine(); ok(); } })(t0); });
}

/* ---------- Pannello ---------- */
const fuoco = sel => { const e = document.querySelector(sel); if (e) try { e.focus({ preventScroll: true }); } catch (x) { e.focus(); } };
function preparazione() {
  $('app').className = 'setup'; S = null; const n = B.conta, salvata = mem.get('partita', null);
  $('body').innerHTML = (salvata ? '<div class="go" style="margin:0 0 1rem"><button class="btn alt" id="b-riprendi">Riprendi la partita salvata</button></div>' : '') +
    '<p class="lab">Quante squadre giocano?</p><div class="seg">' + [2, 3, 4].map(k => '<button data-n="' + k + '" aria-pressed="' + (k === n) + '">' + k + '</button>').join('') + '</div>' +
    '<p class="lab">Nome e simbolo</p>' + [0, 1, 2, 3].slice(0, n).map(i => '<div class="row"><button class="emo" id="emo' + i + '" data-e="' + i + '" style="border-color:' + COLORI[i] + '" aria-label="Cambia simbolo della squadra ' + (i + 1) + '" aria-expanded="' + (B.apri === i) + '">' + B.emoji[i] + '</button><input id="nome' + i + '" maxlength="16" autocomplete="off" aria-label="Nome della squadra ' + (i + 1) + '" placeholder="Squadra ' + (i + 1) + '" value="' + esc(B.nomi[i]) + '"' + (TV && TV.isTv() ? ' readonly' : '') + '>' +
      (B.apri === i ? '<div class="pick">' + EMOJI.map(e => '<button data-s="' + e + '" aria-label="Simbolo ' + e + '"' + (B.emoji.slice(0, n).some((x, j) => x === e && j !== i) ? ' disabled' : '') + '>' + e + '</button>').join('') + '</div>' : '') + '</div>').join('') +
    '<p class="lab" style="margin-top:1rem">Traguardo</p><div class="seg">' + [[30, 'completa'], [20, 'media'], [10, 'veloce']].map(m => '<button data-m="' + m[0] + '" aria-pressed="' + (m[0] === B.meta) + '">Casella ' + m[0] + '<small>' + m[1] + '</small></button>').join('') + '</div>' +
    '<div class="go"><button class="btn" id="b-via">Inizia la partita</button><button class="btn alt" id="b-installa"' + (installa ? '' : ' hidden') + '>Installa l\'app</button></div>';
}
function pannello(testo, bottone) {
  $('app').className = ''; const c = chi(), t = S.teams[c];
  $('body').innerHTML = '<div class="turn" style="background:' + t.colore + '" aria-live="polite"><p>' + (S.tb ? 'Spareggio' : 'Turno ' + S.round + ', difficoltà ' + livello() + ' su 5') + '</p><p class="big">' + (testo || 'Tocca a ' + t.emoji + ' ' + esc(t.nome)) + '</p></div><div class="teams">' +
    S.teams.map((x, i) => '<div class="team' + (i === c ? ' on' : '') + (S.tb && S.tb.vivi.indexOf(i) < 0 ? ' out' : '') + '"><i>' + x.emoji + '</i><div><b>' + esc(x.nome) + '</b><u><s style="width:' + 100 * x.pos / S.meta + '%;background:' + x.colore + '"></s></u></div><em>' + x.pos + '</em></div>').join('') +
    '</div>' + (bottone ? '<div class="go"><button class="btn" id="b-gira">Gira la ruota</button></div>' : '');
  if (bottone) fuoco('#b-gira');
}
function inizia() {
  if (!B.nomi.length) return; mem.set('squadre', B);
  const r = []; while (r.length < SPICCHI) { const m = mix([0, 1, 2, 3, 4, 5]); if (r.length && m[0] === r[r.length - 1]) continue; m.forEach(x => r.push(x)); if (r.length === SPICCHI && r[0] === r[SPICCHI - 1]) r.length = 0; }
  S = { meta: B.meta, round: 1, i: 0, tb: null, usate: [], ruota: r, teams: [0, 1, 2, 3].slice(0, B.conta).map(i => ({ nome: B.nomi[i].trim() || 'Squadra ' + (i + 1), emoji: B.emoji[i], colore: COLORI[i], pos: 0, ok: 0, tot: 0 })) };
  salva(); mostra();
}
function mostra() { palco(''); tabellone(); pannello('', true); veglia(); }

/* ---------- Palco: ruota, domanda, vittoria ---------- */
function palco(html, sfondo) { const s = $('stage'); s.hidden = !html; s.innerHTML = html; s.style.background = sfondo || ''; s.scrollTop = 0; }
const pol = (r, a) => [(r * Math.sin(a)).toFixed(1), (-r * Math.cos(a)).toFixed(1)];
function ruota() {
  const st = 2 * Math.PI / SPICCHI; let g = '<circle r="318" fill="#17304f"/><circle r="306" fill="#fff"/>';
  S.ruota.forEach((t, i) => { const a = (i - 0.5) * st, b = (i + 0.5) * st; g += '<path d="M0 0L' + pol(298, a) + 'A298 298 0 0 1 ' + pol(298, b) + 'Z" fill="' + TEMI[t][1] + '" stroke="#fff" stroke-width="3"/><text transform="rotate(' + (i * 15 - 90) + ')" x="284" y="9" text-anchor="end" font-family="Nunito,Trebuchet MS,sans-serif" font-weight="900" font-size="27" fill="#fff">' + TEMI[t][0] + '</text>'; });
  for (let i = 0; i < SPICCHI; i++) { const p = pol(308, (i + 0.5) * st); g += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6.5" fill="#ffd23f"/>'; }
  return '<svg viewBox="-330 -352 660 684" role="img" aria-label="Ruota dei temi"><g id="giro">' + g + '</g><circle r="74" fill="#17304f"/><circle r="66" fill="#8ed4f2"/><g transform="translate(-50 -50)">' + OCA + '</g><g id="ling"><path d="M-22-348h44L0-288Z" fill="#d3263a" stroke="#fff" stroke-width="5" stroke-linejoin="round"/></g></svg>';
}
async function giraRuota() {
  if (inGioco) return; inGioco = true; const t = S.teams[chi()], passo = 360 / SPICCHI;
  palco('<div class="wh">' + ruota() + '<div class="say" id="say" aria-live="polite"><span class="chip" style="background:' + t.colore + '">' + t.emoji + ' ' + esc(t.nome) + '</span><h2>La ruota gira…</h2></div></div>');
  const k = rnd(SPICCHI), fine = 360 * (calm ? 2 : 6) - k * passo + (Math.random() - 0.5) * passo * 0.72, D = calm ? 2200 : 5600, g = $('giro'), l = $('ling');
  let ult = 0, colpo = 0;
  await wait(250);
  await new Promise(ok => { const t0 = performance.now(); (function f(now) {
    const u = Math.max(0, Math.min(1, (now - t0) / D)), a = fine * (1 - Math.pow(1 - u, 3.2)); g.setAttribute('transform', 'rotate(' + a.toFixed(2) + ')');
    const n = Math.floor(a / passo + 0.5); if (n !== ult) { ult = n; colpo = now; schiocco(0.9); }
    l.setAttribute('transform', 'rotate(' + (-Math.max(0, 1 - (now - colpo) / 130) * 4).toFixed(2) + ')');
    if (u < 1) requestAnimationFrame(f); else { l.setAttribute('transform', ''); ok(); } })(t0); });
  const T = TEMI[S.ruota[k]]; suoni.tema();
  $('say').innerHTML = '<span class="chip" style="background:' + t.colore + '">' + t.emoji + ' ' + esc(t.nome) + '</span><h2 style="color:' + T[1] + ';background:#fff;border-radius:1rem;padding:.6rem 1.2rem">' + T[0] + '</h2><p>Avrete ' + SECONDI + ' secondi per rispondere.</p><button class="btn" id="b-pronti" data-t="' + T[0] + '">Siamo pronti!</button>';
  inGioco = false; fuoco('#b-pronti');
}
const CLESS = '<svg viewBox="0 0 100 132" aria-hidden="true"><defs><clipPath id="vetro"><path d="M17 12H83Q85 48 53 66 85 84 83 120H17Q15 84 47 66 15 48 17 12Z"/></clipPath></defs><path d="M17 12H83Q85 48 53 66 85 84 83 120H17Q15 84 47 66 15 48 17 12Z" fill="#fff" fill-opacity=".3" stroke="#fff" stroke-width="4"/><g clip-path="url(#vetro)" fill="#ffd23f"><rect id="su" x="10" width="80" height="60"/><rect id="giu" x="10" width="80" height="60"/><rect id="filo" x="48.7" y="60" width="2.6" height="62"/></g><rect x="8" y="3" width="84" height="10" rx="5" fill="#17304f"/><rect x="8" y="119" width="84" height="10" rx="5" fill="#17304f"/></svg>';
let D = null; // domanda aperta
function domanda(tema) {
  const T = TEMI.filter(x => x[0] === tema)[0], t = S.teams[chi()], q = pesca(tema), op = mix(q.r); salva();
  palco('<div class="qu"><header><p><span class="chip" style="background:var(--ink)">' + t.emoji + ' ' + esc(t.nome) + '</span> &nbsp;' + tema + '</p><h2 id="q">' + esc(q.q) + '</h2></header><div class="time">' + CLESS + '<div class="big" id="sec" role="timer">' + SECONDI + '</div></div><div class="ans">' + op.map((o, i) => '<button data-r="' + i + '"><i>' + LETTERE[i] + '</i><span>' + esc(o) + '</span></button>').join('') + '</div><div class="res" id="res" aria-live="assertive"></div></div>', T[1]);
  D = { op, giusta: q.r[0], nota: q.nota, fine: performance.now() + SECONDI * 1000, da: performance.now(), chiusa: false }; const io = D; let ult = SECONDI;
  fuoco('.ans button');
  (function f() {
    if (io.chiusa || D !== io) return; const r = Math.max(0, io.fine - performance.now()), u = r / (SECONDI * 1000), s = Math.ceil(r / 1000);
    $('su').setAttribute('y', 66 - 48 * u); $('su').setAttribute('height', 48 * u); $('giu').setAttribute('y', 120 - 44 * (1 - u)); $('filo').setAttribute('opacity', r ? 1 : 0);
    if (s !== ult) { ult = s; $('sec').textContent = s; if (s <= 10 && s > 0) suoni.tic(s); }
    if (!r) risposta(-1); else requestAnimationFrame(f);
  })();
}
function risposta(i) {
  if (!D || D.chiusa || (i >= 0 && performance.now() - D.da < 500)) return; D.chiusa = true;
  const ok = i >= 0 && D.op[i] === D.giusta, t = S.teams[chi()]; t.tot++; if (ok) t.ok++;
  document.querySelectorAll('.ans button').forEach((b, j) => { b.disabled = true; const g = D.op[j] === D.giusta; b.className = g ? 'ok' : j === i ? 'no' : 'off'; if (g) b.firstChild.textContent = '✓'; else if (j === i) b.firstChild.textContent = '✗'; });
  if (ok) suoni.giusto(); else suoni.sbagliato();
  $('filo').setAttribute('opacity', 0);
  const m = ok ? (S.tb ? 'Giusto! Restate in gara.' : 'Giusto! Avanti di una casella.') : (i < 0 ? 'Tempo scaduto!' : 'Sbagliato!') + (S.tb ? ' Squadra eliminata.' : ' Restate dove siete.');
  $('res').innerHTML = '<div><p class="big">' + m + '</p>' + (ok ? '' : '<p class="nota"><b>La risposta giusta era: ' + esc(D.giusta) + '.</b> ' + esc(D.nota) + '</p>') + '</div><button class="btn alt" id="b-avanti" data-ok="' + (ok ? 1 : '') + '">Avanti</button>';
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
  if (ok) { pannello(t.emoji + ' ' + esc(t.nome) + ' avanza!', false); tabellone(); await wait(350); await avanza(c); pannello(t.emoji + ' ' + esc(t.nome) + ' alla casella ' + t.pos, false); await wait(700); }
  inGioco = false;
  const n = S.teams.length, arrivati = S.teams.map((x, i) => i).filter(i => S.teams[i].pos >= S.meta), ultima = S.i === n - 1;
  const inCorsa = S.teams.some((x, i) => i > S.i && x.pos + 1 >= S.meta); // chi può ancora arrivare in questo turno
  if (arrivati.length && (ultima || !inCorsa)) {
    if (arrivati.length === 1) return vince(arrivati[0]);
    S.tb = { vivi: arrivati, k: 0 }; salva(); mostra();
    return finestra('<h2>Spareggio!</h2><p style="margin-bottom:1rem">' + arrivati.map(i => S.teams[i].emoji + ' ' + esc(S.teams[i].nome)).join(', ') + ' hanno raggiunto il traguardo nello stesso turno. Una domanda a testa, in ordine: la prima squadra che sbaglia è eliminata, finché ne resta una sola.</p><button class="btn" data-chiudi>Si comincia</button>');
  }
  if (ultima) { S.i = 0; S.round++; } else S.i++;
  salva(); mostra();
}
const conto = t => { const e = t.tot - t.ok; return t.ok + (t.ok === 1 ? ' risposta giusta e ' : ' risposte giuste e ') + (e === 0 ? 'nessun errore' : e === 1 ? '1 sbagliata' : e + ' sbagliate'); };
function vince(i) {
  S.fine = true; salva(); suoni.vittoria(); const t = S.teams[i]; tabellone(); pannello(t.emoji + ' ' + esc(t.nome) + ' vince!', false);
  const cl = S.teams.map((x, j) => j).sort((a, b) => (b === i) - (a === i) || S.teams[b].pos - S.teams[a].pos);
  let c = ''; if (!calm) for (let k = 0; k < 36; k++) c += '<i class="conf" style="left:' + rnd(100) + '%;background:' + ['#d3263a', '#1f6fc4', '#2b8a4b', '#fff', '#8a3fa8'][k % 5] + ';animation-duration:' + (3 + Math.random() * 3) + 's;animation-delay:-' + Math.random() * 6 + 's"></i>';
  palco('<div class="win">' + c + '<div class="cup">' + t.emoji + '</div><h2>' + esc(t.nome) + ' vince!</h2><ol>' + cl.map(j => '<li>' + S.teams[j].emoji + ' ' + esc(S.teams[j].nome) + ': casella ' + S.teams[j].pos + ', ' + conto(S.teams[j]) + '</li>').join('') + '</ol><div class="go"><button class="btn" id="b-riv">Rivincita</button><button class="btn alt" id="b-nuova">Cambia squadre</button></div></div>');
  fuoco('#b-riv');
}

/* ---------- Finestre, audio, schermo ---------- */
let prima = null;
function finestra(h) { prima = document.activeElement; $('dlg').innerHTML = '<div>' + h + '</div>'; $('dlg').hidden = false; fuoco('#dlg .btn'); }
function chiudi() { $('dlg').hidden = true; $('dlg').innerHTML = ''; if (prima && document.contains(prima)) prima.focus(); else fuoco('#b-gira'); }
function menu() {
  if ((D && !D.chiusa) || inGioco) return;
  finestra('<h2>Come si gioca</h2><ul><li>A turno ogni squadra gira la ruota: esce uno dei sei temi.</li><li>Quando siete pronti parte la domanda: quattro risposte, ' + SECONDI + ' secondi.</li><li>Risposta giusta: avanti di una casella. Sbagliata o fuori tempo: si resta fermi e si legge la soluzione con una curiosità.</li><li>Le domande diventano più difficili con il passare dei turni.</li><li>Vince chi arriva al traguardo. Se più squadre ci arrivano nello stesso turno, spareggio a eliminazione.</li><li>Da TV e tastiera: frecce e OK per scegliere, tasti 1-4 per rispondere.</li></ul><div class="go"><button class="btn" data-chiudi>Torna al gioco</button>' + (S ? '<button class="btn alt" id="b-esci">Abbandona e prepara una nuova partita</button>' : '') + '</div>');
}
function icona() { $('b-audio').innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9Z"/>' + (mute ? '<path d="m17 9 5 6M22 9l-5 6"/>' : '<path d="M17 9q2.500 3 0 6M20 6.500q4 5.500 0 11"/>') + '</svg>'; $('b-audio').setAttribute('aria-label', mute ? 'Attiva audio' : 'Disattiva audio'); }
let luce = null; function veglia() { if (navigator.wakeLock && !luce) navigator.wakeLock.request('screen').then(l => { luce = l; l.addEventListener('release', () => { luce = null; }); }).catch(() => {}); }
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
  const f = {
    'b-via': inizia, 'b-gira': giraRuota, 'b-pronti': () => domanda(d.t), 'b-avanti': () => dopo(!!d.ok), 'b-menu': menu,
    'b-riprendi': () => { S = mem.get('partita', null); if (S) mostra(); else preparazione(); },
    'b-esci': () => { mem.set('partita', null); $('dlg').hidden = true; palco(''); preparazione(); tabellone(); fuoco('#b-via'); },
    'b-riv': inizia, 'b-nuova': () => { palco(''); preparazione(); tabellone(); fuoco('#b-via'); },
    'b-audio': () => { mute = !mute; mem.set('mute', mute); icona(); if (!mute) suoni.passo(); },
    'b-full': () => { const x = document.fullscreenElement || document.webkitFullscreenElement, p = x ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : (rootEl.requestFullscreen || rootEl.webkitRequestFullscreen).call(rootEl); if (p && p.catch) p.catch(() => {}); },
    'b-installa': () => { if (installa) { installa.prompt(); installa = null; b.hidden = true; } }
  }[id]; if (f) f();
});
/* Collegamento con l'app per Google TV: tastiera di sistema per i nomi e tasto Indietro */
window.nomeDaTv = (i, v) => { B.nomi[i] = String(v).slice(0, 16); mem.set('squadre', B); const e = $('nome' + i); if (e) e.value = B.nomi[i]; fuoco(i + 1 < B.conta ? '#emo' + (i + 1) : '#b-via'); };
window.tastoIndietro = () => { // false: l'app si può chiudere
  if (!$('dlg').hidden) { chiudi(); return true; }
  if (!$('stage').hidden || inGioco) return true;
  if (S) { menu(); return true; }
  if (B.apri >= 0) { const k = B.apri; B.apri = -1; preparazione(); fuoco('#emo' + k); return true; }
  return false;
};
document.addEventListener('click', e => { if (TV && e.target.readOnly) TV.chiediNome(+e.target.id.slice(4), e.target.value); });
/* Telecomando e tastiera: le frecce spostano la selezione verso il pulsante più vicino */
function sposta(k) {
  const z = !$('dlg').hidden ? $('dlg') : !$('stage').hidden ? $('stage') : $('panel');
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

icona(); preparazione(); tabellone();
if (TV && TV.isTv()) { rootEl.classList.add('tv'); $('b-full').hidden = true; fuoco('[data-n="' + B.conta + '"]'); }
let ridis = 0; const rifai = () => { clearTimeout(ridis); ridis = setTimeout(() => { if (!inGioco) tabellone(); }, 80); };
if (window.ResizeObserver) { const ro = new ResizeObserver(rifai); ro.observe($('board')); } else window.addEventListener('resize', rifai);
}
