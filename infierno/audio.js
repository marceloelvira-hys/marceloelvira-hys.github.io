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

// ---------- música: heavy metal clásico original, adaptativa ----------
// Guitarras con distorsión (power chords y galope en Mi menor), bajo, batería y, con los jefes,
// dos guitarras líderes armonizadas. Intensidad 0 = calma, 1-2 = acción, 3 / jefe = a fondo.
let gtr = null, lead = null, bajoIn = null;
function curva(k){ const n = 2048, c = new Float32Array(n); for (let i = 0; i < n; i++){ const x = i * 2 / n - 1; c[i] = (1 + k) * x / (1 + k * Math.abs(x)); } return c; }
function cadena(pre, k, lp, vol){
  const ent = ac.createGain(), hp = ac.createBiquadFilter(), g1 = ac.createGain(), sh = ac.createWaveShaper(), f = ac.createBiquadFilter(), pk = ac.createBiquadFilter(), sal = ac.createGain();
  hp.type = 'highpass'; hp.frequency.value = 95; g1.gain.value = pre; sh.curve = curva(k); sh.oversample = '2x';
  f.type = 'lowpass'; f.frequency.value = lp; f.Q.value = 0.8; pk.type = 'peaking'; pk.frequency.value = 2200; pk.gain.value = -5; pk.Q.value = 1.2; sal.gain.value = vol;
  ent.connect(hp).connect(g1).connect(sh).connect(f).connect(pk).connect(sal).connect(gMus);
  return {ent, sal};
}
function armar(){
  if (gtr) return;
  gtr = cadena(9, 60, 4600, 0.2);
  lead = cadena(5, 30, 5200, 0.11);
  const d = ac.createDelay(1), fb = ac.createGain(), mz = ac.createGain(); d.delayTime.value = 0.3; fb.gain.value = 0.3; mz.gain.value = 0.3;
  lead.sal.connect(d); d.connect(fb).connect(d); d.connect(mz).connect(gMus);
  bajoIn = ac.createGain(); const bl = ac.createBiquadFilter(); bl.type = 'lowpass'; bl.frequency.value = 650; bajoIn.gain.value = 0.32; bajoIn.connect(bl).connect(gMus);
}
const E2 = 82.41, hz = n => E2 * Math.pow(2, n / 12);
function guitarra(dest, n, cuando, dur, muteado, vol, quinta = true){
  const t = ac.currentTime + cuando, f = ac.createBiquadFilter(), g = ac.createGain();
  f.type = 'lowpass'; f.frequency.value = muteado ? 750 : 3400; f.connect(g).connect(dest);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.004);
  g.gain.setValueAtTime(vol, t + dur * 0.75); g.gain.exponentialRampToValueAtTime(0.0008, t + dur + (muteado ? 0.02 : 0.12));
  const voces = quinta ? [1, 1.4983, 2] : [1];
  for (const k of voces) for (const det of [-6, 6]){ const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(n) * k; o.detune.value = det; o.connect(f); o.start(t); o.stop(t + dur + 0.2); }
}
function bajo(n, cuando, dur){ const t = ac.currentTime + cuando, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = hz(n) / 2;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.9, t + 0.005); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g).connect(bajoIn); o.start(t); o.stop(t + dur + 0.02); }
function bombo(c, v = 1){ tono(gMus, 'sine', 160, 42, 0.17, 1.1 * v, c); soplo(gMus, 'lowpass', 3000, 800, 0.015, 0.35 * v, c); }
function caja(c, v = 1){ soplo(gMus, 'bandpass', 2400, 1400, 0.16, 0.85 * v, c, 0.7); tono(gMus, 'triangle', 210, 150, 0.08, 0.45 * v, c); }
function hihat(c, v = 1){ soplo(gMus, 'highpass', 8000, 8000, 0.035, 0.22 * v, c); }
function platillo(c){ soplo(gMus, 'highpass', 5200, 4000, 1.3, 0.38, c); }
function ride(c){ soplo(gMus, 'bandpass', 6500, 6000, 0.3, 0.12, c, 3); tono(gMus, 'sine', 2200, 2200, 0.25, 0.04, c); }
// progresión por compás (semitonos sobre Mi2): Mi, Mi, Do, Re
const PROG = [0, 0, 8, 10];
// riff a fondo: [paso, semitono, largo, muteado]
const RIFF = [
  [[0,0,2,1],[2,0,1,1],[3,0,1,1],[4,0,2,1],[6,0,1,1],[7,1,1,0],[8,0,2,1],[10,0,1,1],[11,0,1,1],[12,0,2,1],[14,0,1,1],[15,1,1,0]],
  [[0,0,2,1],[2,0,1,1],[3,0,1,1],[4,0,2,1],[6,0,1,1],[7,0,1,1],[8,0,2,1],[10,0,1,1],[11,0,1,1],[12,3,4,0]],
  [[0,0,2,1],[2,0,1,1],[3,0,1,1],[4,0,2,1],[6,0,1,1],[7,0,1,1],[8,5,4,0],[12,6,4,0]],
  [[0,0,2,1],[2,0,1,1],[3,0,1,1],[4,0,2,1],[6,0,1,1],[7,0,1,1],[8,0,2,1],[10,0,1,1],[11,0,1,1],[12,7,4,0]]
];
// melodía de las guitarras líderes (grados de Mi menor, una por corchea)
const ESC = [0, 2, 3, 5, 7, 8, 10];
const MEL = [4,3,2,1, 2,3,4,6, 7,6,4,3, 2,1,0,1, 4,3,2,1, 2,4,5,6, 7,8,7,6, 4,5,4,4];
const grado = g => 12 * Math.floor(g / 7) + ESC[((g % 7) + 7) % 7];
export function musica(nivel, esJefe){ intensidad = nivel; jefe = !!esJefe; sonando = nivel >= 0; }
function planificar(){
  if (!lista() || !sonando || document.hidden){ tSig = 0; return; }
  armar();
  const I = jefe ? 3 : intensidad, dur = 60 / (jefe ? 176 : I >= 3 ? 164 : 150) / 4;
  if (!tSig || tSig < ac.currentTime) tSig = ac.currentTime + 0.05;
  while (tSig < ac.currentTime + 0.16){
    const c = tSig - ac.currentTime, p = paso16 % 16, comp = Math.floor(paso16 / 16) % 4, raiz = PROG[comp];
    if (I === 0){
      if (p === 0 && comp % 2 === 0){ guitarra(gtr.ent, raiz, c, dur * 30, false, 0.16); bajo(raiz, c, dur * 30); platillo(c); }
      if (p % 4 === 0) ride(c);
      if (p === 0 || p === 10) bombo(c, 0.6);
    } else if (I <= 2){
      if (p % 4 === 0) guitarra(gtr.ent, raiz, c, dur * 1.8, true, 0.3);
      if (p % 4 >= 2) guitarra(gtr.ent, raiz, c, dur * 0.9, true, 0.28);
      if (p % 4 !== 1) bajo(raiz, c, dur * (p % 4 === 0 ? 1.8 : 0.9));
      if (p === 0 && comp === 0) platillo(c);
      if (I === 1){ if (p === 0 || p === 8) bombo(c); if (p % 2 === 0) hihat(c, 0.8); }
      else { if (p % 4 !== 1) bombo(c); hihat(c, p % 2 ? 0.5 : 1); }
      if (p === 4 || p === 12) caja(c);
    } else {
      const r = RIFF[comp].find(x => x[0] === p);
      if (r){ guitarra(gtr.ent, r[1], c, dur * r[2] * 0.95, !!r[3], r[3] ? 0.3 : 0.24); bajo(r[1], c, dur * r[2] * 0.95); }
      bombo(c, p % 2 ? 0.75 : 1);
      if (p === 4 || p === 12) caja(c);
      if (p === 0) platillo(c); else if (p % 2 === 0) hihat(c, 0.7);
      if (p % 2 === 0 && (jefe || comp >= 2)){
        const g = MEL[(paso16 / 2) % 32 | 0], b = 24;   // Mi4
        guitarra(lead.ent, b + grado(g), c, dur * 2, false, 0.2, false);
        guitarra(lead.ent, b + grado(g - 2), c, dur * 2, false, 0.15, false);
      }
    }
    paso16++; tSig += dur;
  }
}

// para grabar muestras de la música en las pruebas
export function grabar(){ iniciar(); const d = ac.createMediaStreamDestination(); master.connect(d); return d.stream; }
