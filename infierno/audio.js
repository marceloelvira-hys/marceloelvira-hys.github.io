// Sonido y música de Infierno en casa: todo sintetizado con Web Audio, sin archivos.
let ac = null, master, gSfx, gMus, rev, ruido, vol = {mus:0.6, sfx:0.9};
let paso16 = 0, tSig = 0, reloj = null, intensidad = 0, jefe = false, sonando = false;

export function iniciar(){
  if (ac){ if (ac.state !== 'running') ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ac = new AC();
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.attack.value = 0.003; comp.release.value = 0.2;
  master = ac.createGain(); master.gain.value = 0.9; master.connect(comp).connect(ac.destination);
  gSfx = ac.createGain(); gMus = ac.createGain(); gSfx.connect(master); gMus.connect(master);
  // reverberación corta generada (da "ambiente" a explosiones y jefes)
  const n = Math.floor(ac.sampleRate * 1.3), ir = ac.createBuffer(2, n, ac.sampleRate);
  for (let c = 0; c < 2; c++){ const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6); }
  rev = ac.createConvolver(); rev.buffer = ir; const gr = ac.createGain(); gr.gain.value = 0.5; rev.connect(gr).connect(gSfx);
  ruido = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  volumen(vol.mus, vol.sfx);
  reloj = setInterval(planificar, 40);
}
export function volumen(mus, sfx){
  vol = {mus, sfx};
  if (!ac) return;
  gMus.gain.setTargetAtTime(mus * 0.5, ac.currentTime, 0.05); gSfx.gain.setTargetAtTime(sfx, ac.currentTime, 0.05);
}
const lista = () => ac && ac.state === 'running';

function salida(pan, eco){
  let nodo = gSfx;
  if (pan && ac.createStereoPanner){ const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); p.connect(gSfx); if (eco) p.connect(rev); return p; }
  if (eco){ const g = ac.createGain(); g.connect(gSfx); g.connect(rev); return g; }
  return nodo;
}
function tono(dest, tipo, f0, f1, dur, v, cuando = 0){
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + cuando;
  o.type = tipo; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  o.connect(g).connect(dest); o.start(t); o.stop(t + dur + 0.02);
}
function soplo(dest, filtro, f0, f1, dur, v, cuando = 0, q = 1){
  const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(), t = ac.currentTime + cuando;
  s.buffer = ruido; s.loop = true; f.type = filtro; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  s.connect(f).connect(g).connect(dest); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}

const R = {
  pistola: d => { soplo(d, 'bandpass', 2200, 500, 0.1, 0.7, 0, 0.8); tono(d, 'square', 340, 70, 0.09, 0.28); tono(d, 'sine', 1900, 900, 0.02, 0.2); },
  escopeta: d => { soplo(d, 'lowpass', 4500, 250, 0.3, 1.0); tono(d, 'sine', 120, 34, 0.28, 0.6); soplo(d, 'highpass', 2500, 2500, 0.03, 0.25, 0.36); soplo(d, 'highpass', 3000, 3000, 0.03, 0.25, 0.48); },
  ametralladora: d => { soplo(d, 'bandpass', 2600, 900, 0.055, 0.6, 0, 0.9); tono(d, 'square', 250, 90, 0.045, 0.22); },
  cohete: d => { soplo(d, 'bandpass', 350, 2600, 0.5, 0.5, 0, 1.2); tono(d, 'sawtooth', 90, 320, 0.4, 0.2); },
  granada: d => { tono(d, 'sine', 520, 240, 0.16, 0.3); soplo(d, 'highpass', 1500, 4000, 0.12, 0.15); },
  explo: d => { soplo(d, 'lowpass', 1400, 55, 0.75, 1.0); tono(d, 'sine', 85, 24, 0.65, 0.8); soplo(d, 'bandpass', 3000, 600, 0.15, 0.4, 0.02); },
  golpe: d => { tono(d, 'triangle', 950, 320, 0.05, 0.3); soplo(d, 'highpass', 3000, 3000, 0.02, 0.15); },
  cabeza: d => { tono(d, 'sine', 1500, 2300, 0.08, 0.32); tono(d, 'sine', 2350, 2350, 0.14, 0.22, 0.05); },
  muerte: d => { soplo(d, 'lowpass', 2600, 180, 0.22, 0.45); tono(d, 'sawtooth', 320, 48, 0.26, 0.22); },
  dano: d => { tono(d, 'sawtooth', 170, 44, 0.36, 0.55); soplo(d, 'lowpass', 700, 200, 0.2, 0.5); },
  escudo: d => { tono(d, 'sine', 1250, 600, 0.26, 0.3); tono(d, 'sine', 1870, 900, 0.26, 0.18); },
  recarga: d => { soplo(d, 'highpass', 3200, 3200, 0.03, 0.3); soplo(d, 'highpass', 2600, 2600, 0.03, 0.3, 0.22); },
  cargada: d => { tono(d, 'square', 620, 930, 0.07, 0.14); soplo(d, 'highpass', 3500, 3500, 0.03, 0.3, 0.05); },
  sinbalas: d => { tono(d, 'square', 160, 150, 0.05, 0.2); },
  arma: d => { soplo(d, 'highpass', 2800, 2800, 0.04, 0.25); tono(d, 'sine', 720, 720, 0.04, 0.12, 0.03); },
  oleada: d => { [220, 277, 330, 440].forEach((f, i) => tono(d, 'triangle', f, f, 0.16, 0.3, i * 0.09)); },
  superada: d => { [330, 415, 494, 659].forEach((f, i) => tono(d, 'triangle', f, f, 0.22, 0.3, i * 0.1)); tono(d, 'sine', 659, 659, 0.6, 0.2, 0.4); },
  gameover: d => { [220, 196, 165, 110].forEach((f, i) => tono(d, 'sawtooth', f, f * 0.97, 0.3, 0.3, i * 0.24)); },
  victoria: d => { [262, 330, 392, 523, 659, 784].forEach((f, i) => tono(d, 'triangle', f, f, 0.25, 0.3, i * 0.11)); },
  cura: d => { tono(d, 'sine', 523, 1046, 0.25, 0.3); tono(d, 'sine', 784, 784, 0.2, 0.2, 0.12); },
  caja: d => { tono(d, 'square', 660, 660, 0.06, 0.16); tono(d, 'square', 880, 880, 0.1, 0.16, 0.07); },
  fuego: d => { tono(d, 'sawtooth', 820, 240, 0.28, 0.2); soplo(d, 'bandpass', 900, 300, 0.25, 0.3); },
  aparece: d => { soplo(d, 'bandpass', 260, 1600, 0.3, 0.28, 0, 2); },
  rayo: d => { tono(d, 'sawtooth', 1600, 180, 0.16, 0.3); soplo(d, 'highpass', 2000, 6000, 0.14, 0.3); },
  esquive: d => { soplo(d, 'bandpass', 1800, 6000, 0.16, 0.4, 0, 1.5); },
  jefe: d => { tono(d, 'sawtooth', 58, 46, 1.3, 0.5); soplo(d, 'lowpass', 500, 90, 1.2, 0.6); },
  ui: d => { tono(d, 'sine', 880, 880, 0.035, 0.18); },
  uiOk: d => { tono(d, 'sine', 660, 990, 0.09, 0.22); },
  mejora: d => { [392, 494, 587, 784].forEach((f, i) => tono(d, 'sine', f, f, 0.18, 0.24, i * 0.06)); },
  latido: d => { tono(d, 'sine', 62, 40, 0.12, 0.7); tono(d, 'sine', 58, 38, 0.12, 0.5, 0.22); },
  racha: d => { [523, 659, 784].forEach((f, i) => tono(d, 'square', f, f, 0.09, 0.14, i * 0.05)); }
};
const CON_ECO = {explo:1, jefe:1, escopeta:1, cohete:1, gameover:1, victoria:1};

// pan: de -1 (izquierda) a 1 (derecha), según de qué lado esté lo que suena
export function sfx(nombre, pan = 0){
  if (!lista() || !R[nombre]) return;
  try { R[nombre](salida(pan, CON_ECO[nombre])); } catch(e){}
}
export function nota(semitono){ if (lista()) try { tono(gSfx, 'sine', 660 * Math.pow(2, semitono / 12), 660 * Math.pow(2, semitono / 12), 0.09, 0.18); } catch(e){} }

// ---------- música adaptativa ----------
const ACORDES = [[55, 220, 261.6, 329.6], [55, 220, 261.6, 329.6], [43.65, 174.6, 220, 261.6], [49, 196, 246.9, 293.7]];
export function musica(nivel, esJefe){ intensidad = nivel; jefe = !!esJefe; sonando = nivel >= 0; }
function planificar(){
  if (!lista() || !sonando || document.hidden){ tSig = 0; return; }
  const dur = 60 / (jefe ? 132 : 112) / 4;
  if (!tSig || tSig < ac.currentTime) tSig = ac.currentTime + 0.05;
  while (tSig < ac.currentTime + 0.14){
    const cuando = tSig - ac.currentTime, p = paso16 % 16, ac4 = ACORDES[Math.floor(paso16 / 16) % 4], I = intensidad;
    const bajo = I >= 1 ? [0, 3, 6, 8, 11, 14] : [0, 8];
    if (bajo.includes(p)){ const f = ac4[0] * (p === 6 || p === 14 ? 1.5 : 1); tono(gMus, 'sawtooth', f, f, dur * 1.8, 0.34, cuando); tono(gMus, 'sine', f, f, dur * 2, 0.4, cuando); }
    if (I >= 1 && p % 4 === 0) tono(gMus, 'sine', 130, 42, 0.16, 0.9, cuando);
    if (I >= 2 && (p === 4 || p === 12)) soplo(gMus, 'bandpass', 1800, 1200, 0.12, 0.5, cuando, 0.8);
    if (I >= 2 && p % 2 === 1) soplo(gMus, 'highpass', 7000, 7000, 0.03, 0.16, cuando);
    if (I >= 3 || jefe){ const f = ac4[1 + (p % 3)] * (p % 8 >= 4 ? 2 : 1); tono(gMus, 'square', f, f, dur * 0.9, 0.07, cuando); }
    if (I === 0 && p === 0) tono(gMus, 'sine', ac4[2], ac4[2], dur * 14, 0.1, cuando);
    paso16++; tSig += dur;
  }
}
