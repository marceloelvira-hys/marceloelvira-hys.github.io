import * as THREE from 'three';
import * as Au from './audio.js';

const $ = id => document.getElementById(id);
const VERSION = 'v9.1';
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} };
const leer = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch(e){ return d; } };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

// si hay una versión más nueva publicada, recarga una sola vez
fetch('version.txt?' + Date.now(), {cache:'no-store'}).then(r => r.ok ? r.text() : VERSION).then(v => {
  v = v.trim(); let ya = null; try { ya = sessionStorage.getItem('infierno_rec'); } catch(e){}
  if (v && v !== VERSION && ya !== v){ try { sessionStorage.setItem('infierno_rec', v); } catch(e){} location.reload(); }
}).catch(() => {});

// ================= ajustes =================
let aj = Object.assign({mus:60, sfx:90, zurdo:false}, leer('infierno_ajustes', {}));
function aplicarAjustes(){
  Au.volumen(aj.mus / 100, aj.sfx / 100);
  document.body.classList.toggle('zurdo', aj.zurdo);
  $('aMus').value = aj.mus; $('aSfx').value = aj.sfx; $('aZurdo').classList.toggle('on', aj.zurdo);
  guardar('infierno_ajustes', aj); medirCajas();
}

// ================= escena =================
const renderer = new THREE.WebGLRenderer({canvas:$('gl'), alpha:true, antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(63, 1, 0.1, 100);
const ov = $('ov'), g = ov.getContext('2d');
let W = 1, H = 1, DPR = 1, radarRect = {x:10, y:10, r:48};
function medir(){
  W = innerWidth; H = innerHeight; DPR = Math.min(devicePixelRatio || 1, 2);
  renderer.setSize(W, H, false);
  camera.aspect = W / H; camera.fov = W < H ? 63 : 40; camera.updateProjectionMatrix();
  ov.width = Math.round(W * DPR); ov.height = Math.round(H * DPR);
  medirCajas();
}
function medirCajas(){
  const b = $('radarBox'), oculto = b.hidden; b.hidden = false;
  const r = b.getBoundingClientRect(); b.hidden = oculto;
  radarRect = {x:r.left + r.width / 2, y:r.top + r.height / 2, r:r.width / 2};
}
addEventListener('resize', medir);

// Arte: cada clave puede tener un PNG en arte/ (lista en arte/arte.json); si no, va el emoji provisorio.
let ARTE = {};
fetch('arte/arte.json', {cache:'no-store'}).then(r => r.ok ? r.json() : {}).then(j => {
  ARTE = j || {}; for (const k in texCache) delete texCache[k];
  for (const k in ARTE) if (/\.(webp|png)$/.test(ARTE[k]) && !k.startsWith('arma_') && k !== 'portada') tex(k);   // precarga
  if (ARTE.portada) for (const id of ['menu', 'fin', 'desafios', 'instalar']) $(id).style.backgroundImage = 'linear-gradient(180deg,rgba(18,6,13,.3),rgba(18,6,13,.66) 55%,rgba(18,6,13,.93)),url(arte/' + ARTE.portada + ')';
  pintarArmaVista();
  for (const [id, k] of [['bCamp', 'ico_campana'], ['bSuperv', 'ico_superv'], ['bDes', 'ico_desafios']]) if (ARTE[k]){ const i = $(id).querySelector('.ico'); i.innerHTML = '<img src="arte/' + ARTE[k] + '" alt="">'; i.classList.add('conArte'); }
}).catch(() => {});
let ESC_META = {};
fetch('arte/escenas.json', {cache:'no-store'}).then(r => r.ok ? r.json() : {}).then(j => { ESC_META = j || {}; if (escenaAct) ponerEscena(escenaIdx, true); }).catch(() => {});
const icoHTML = (k, emoji) => ARTE[k] ? '<img src="arte/' + ARTE[k] + '" alt="">' : emoji;
const texCache = {}, cargaTex = new THREE.TextureLoader();
function tex(clave, emoji){
  if (texCache[clave]) return texCache[clave];
  let t;
  if (ARTE[clave]) t = cargaTex.load('arte/' + ARTE[clave]);
  else {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    x.font = '200px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",serif';
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(emoji, 128, 140);
    t = new THREE.CanvasTexture(c);
  }
  t.colorSpace = THREE.SRGBColorSpace; return texCache[clave] = t;
}
function texPortal(){
  if (texCache._portal) return texCache._portal;
  if (ARTE.portal) return tex('portal');
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const cols = ['#ff3d5a', '#ff9a3d', '#b06cff', '#7bea5a'];
  for (let i = 0; i < 4; i++){ x.strokeStyle = cols[i]; x.lineWidth = 16 - i * 2; x.lineCap = 'round'; x.beginPath(); x.arc(128, 128, 108 - i * 24, i * 1.3, i * 1.3 + 4.6); x.stroke(); }
  const r = x.createRadialGradient(128, 128, 0, 128, 128, 60); r.addColorStop(0, 'rgba(18,6,13,.95)'); r.addColorStop(1, 'rgba(18,6,13,0)');
  x.fillStyle = r; x.beginPath(); x.arc(128, 128, 60, 0, 7); x.fill();
  return texCache._portal = new THREE.CanvasTexture(c);
}
function sprite(mapa, tam){
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map:mapa, transparent:true, depthWrite:false}));
  s.scale.set(tam, tam, 1); return s;
}

// ================= datos =================
const TIPOS = {
  diablillo:{e:'👿', tam:1.0, vida:1, vel:2.5, dano:10, pts:10, col:['#b06cff','#ff3d5a']},
  arania:   {e:'🕷️', tam:0.8, vida:1, vel:3.2, dano:8,  pts:15, bajo:1, salta:1, col:['#555','#ff3d5a']},
  serpiente:{e:'🐍', tam:1.0, vida:2, vel:2.6, dano:12, pts:22, bajo:1, zig:1, col:['#7bea5a','#35c9a0']},
  fantasma: {e:'👻', tam:1.2, vida:2, vel:1.7, dano:12, pts:25, zig:1, fantasma:1, col:['#fff','#b06cff']},
  murcielago:{e:'🦇', tam:0.8, vida:1, vel:3.0, dano:7, pts:12, zig:1, vuela:1, col:['#6b4a8a','#b06cff']},
  zombie:   {e:'🧟', tam:1.5, vida:4, vel:0.9, dano:18, pts:30, zombie:1, col:['#7bea5a','#5a7a3a']},
  calavera: {e:'💀', tam:1.2, vida:2, vel:1.6, dano:12, pts:35, tira:3.2, frena:7, col:['#fff','#ff9a3d']},
  payaso:   {e:'🤡', tam:1.5, vida:3, vel:1.5, dano:15, pts:35, parte:1, col:['#ff3d5a','#fff','#35c9a0']},
  payasito: {e:'🤡', tam:0.8, vida:1, vel:2.9, dano:8,  pts:15, col:['#ff3d5a','#fff']},
  kamikaze: {e:'👺', tam:1.1, vida:2, vel:3.0, dano:30, pts:30, kamikaze:1, col:['#ff3d5a','#ff9a3d']},
  ovni:     {e:'🛸', tam:1.3, vida:2, vel:1.8, dano:12, pts:40, alto:1, esquiva:1, tira:4.2, frena:6, col:['#35c9a0','#b06cff']},
  ogro:     {e:'👹', tam:2.0, vida:7, vel:1.0, dano:28, pts:60, carga:1, col:['#ff3d5a','#8a1338']},
  ojo:      {e:'👁️', tam:1.3, vida:3, vel:1.6, dano:16, pts:55, frena:10.5, rayo:3.2, col:['#fff','#35c9a0']},
  brujo:    {e:'🧙', tam:1.4, vida:4, vel:1.4, dano:12, pts:70, frena:9, invoca:4.5, col:['#b06cff','#7bea5a']},
  jefe:     {e:'😈', tam:4.2, vida:30, vel:0.7, dano:50, pts:500, frena:8.5, jefe:1, col:['#b06cff','#ff3d5a','#ff9a3d']},
  fuego:    {e:'🔥', tam:0.7, vida:1, vel:4.4, dano:10, pts:5, bala:1, col:['#ff9a3d','#ffd27a']},
  corazon:  {e:'❤️', tam:0.8, vida:1, vel:0, dano:0, pts:0, cura:25, col:['#7bea5a']},
  caja:     {e:'📦', tam:0.8, vida:1, vel:0, dano:0, pts:0, caja:1, col:['#ff9a3d']}
};
const ICO = {
  pistola:'<svg viewBox="0 0 24 24"><path d="M2 7h18v2h2v3h-8l-1 2h-2.500l-.500 1H7l-1.500 6H2l2-8H2z"/></svg>',
  escopeta:'<svg viewBox="0 0 24 24"><path d="M1 9h22v2.500H13l-1 2H9.500L8 19H4l2-6.500H1z"/><path d="M13 12.500h6v1.500h-6z"/></svg>',
  ametralladora:'<svg viewBox="0 0 24 24"><path d="M1 8h13V6h3v2h6v2.500h-6V12h-4l-1 6H9.500l1-6H7.500L6 16H3l1.500-4H1z"/></svg>',
  cohetes:'<svg viewBox="0 0 24 24"><path d="M1 8h17l5 3.500-5 3.500H1z"/><path d="M6 15h3.500v4H6z"/></svg>',
  granada:'<svg viewBox="0 0 24 24"><path d="M9 2h6v3h-1.500v1.600a7 7 0 1 1-3 0V5H9z"/><path d="M15 3h3l1 3h-1.500l-.500-1.500H15z"/></svg>'
};
const ARMAS = {
  pistola:      {n:'Pistola',  dano:1, cd:.2,   mag:12, rec:1.0, col:'#ff9a3d', kick:10, disp:8},
  escopeta:     {n:'Escopeta', dano:3, cd:.75,  mag:6,  rec:1.5, cono:.13, res:18, caja:12, col:'#ff3d5a', kick:26, disp:26},
  ametralladora:{n:'Metra',    dano:1, cd:.085, mag:40, rec:1.8, auto:1, res:120, caja:80, col:'#7bea5a', kick:6, disp:5},
  cohetes:      {n:'Cohetes',  dano:6, cd:.9,   mag:1,  rec:1.3, cohete:1, res:5, caja:3, col:'#b06cff', kick:30, disp:16}
};
const ORDEN_ARMAS = ['pistola', 'escopeta', 'ametralladora', 'cohetes'];
const RAREZA = {comun:['COMÚN', '#35c9a0'], rara:['RARA', '#ff9a3d'], epica:['ÉPICA', '#b06cff']};
const MEJORAS = [
  {id:'dano',    e:'💥', n:'Balas pesadas',  d:'+25% de daño con todas las armas', r:'rara'},
  {id:'cargador',e:'🧰', n:'Cargador largo', d:'+50% de balas por cargador', r:'comun'},
  {id:'vida',    e:'❤️', n:'Aguante',        d:'+25 de vida máxima y te curás entero', r:'comun'},
  {id:'escudo',  e:'🛡️', n:'Escudo',         d:'Frena un golpe; se recarga en 12 segundos', r:'epica', unica:1},
  {id:'recarga', e:'⚡', n:'Manos rápidas',  d:'Recargás 35% más rápido', r:'comun'},
  {id:'granadas',e:'💣', n:'Bolsillo lleno', d:'+2 granadas ahora y +1 en cada etapa', r:'rara'},
  {id:'vampiro', e:'🧛', n:'Sed',            d:'Cada 6 bajas recuperás 6 de vida', r:'rara', unica:1},
  {id:'cabeza',  e:'🎯', n:'Ojo clínico',    d:'El tiro a la cabeza pega triple', r:'epica', unica:1},
  {id:'iman',    e:'🧲', n:'Imán',           d:'Corazones y cajas de balas se juntan solos', r:'comun', unica:1}
];
const NIVELES = [
  {nom:'El pasillo',       tipo:'limpiar',  cant:10, pool:['diablillo','diablillo','arania'], ritmo:1.6},
  {nom:'Visitas',          tipo:'limpiar',  cant:14, pool:['diablillo','arania','serpiente','zombie','fantasma'], ritmo:1.4, arma:'escopeta'},
  {nom:'El Portero',       tipo:'jefe',     jefe:{vida:30, nom:'EL PORTERO'}, pool:['diablillo','arania']},
  {nom:'Lluvia de fuego',  tipo:'aguantar', seg:60, pool:['calavera','ovni','murcielago','diablillo','fantasma'], ritmo:1.5, arma:'ametralladora'},
  {nom:'Los que explotan', tipo:'limpiar',  cant:18, pool:['kamikaze','kamikaze','payaso','diablillo','ogro','zombie'], ritmo:1.3},
  {nom:'La Bruja',         tipo:'jefe',     jefe:{vida:42, nom:'LA BRUJA', e:'🧛', invoca:5}, pool:['fantasma','kamikaze']},
  {nom:'Invocadores',      tipo:'limpiar',  cant:20, pool:['brujo','ojo','calavera','ogro','serpiente','kamikaze'], ritmo:1.25, arma:'cohetes'},
  {nom:'Sin respiro',      tipo:'aguantar', seg:90, pool:['diablillo','serpiente','murcielago','fantasma','zombie','calavera','payaso','ovni','kamikaze','ogro','ojo','brujo'], ritmo:1.0},
  {nom:'La guardia negra', tipo:'limpiar',  cant:24, pool:['ogro','brujo','ojo','calavera','payaso','kamikaze','fantasma'], ritmo:1.0},
  {nom:'El Rey del Infierno', tipo:'jefe',  jefe:{vida:64, nom:'EL REY DEL INFIERNO', e:'👿', tam:5, invoca:6}, pool:['kamikaze','calavera','ogro']}
];
// escenarios 360°: uno por nivel (la imagen y sus colores salen de arte/escenas.json)
const ESCENAS = [
  {id:'castillo',   n:'El castillo',            amb:'polvo'},
  {id:'cementerio', n:'El cementerio',          amb:'niebla'},
  {id:'mazmorras',  n:'Las mazmorras',          amb:'polvo'},
  {id:'entrada',    n:'La entrada al infierno', amb:'brasas'},
  {id:'puente',     n:'El puente de lava',      amb:'brasas'},
  {id:'ciudad',     n:'La ciudad en llamas',    amb:'brasas'},
  {id:'hielo',      n:'El lago congelado',      amb:'nieve'},
  {id:'pantano',    n:'El pantano de azufre',   amb:'niebla'},
  {id:'catedral',   n:'La catedral profana',    amb:'polvo'},
  {id:'trono',      n:'La sala del trono',      amb:'brasas'}
];
const POOL_SUP = ['diablillo','arania','serpiente','fantasma','murcielago','zombie','calavera','payaso','kamikaze','ovni','ogro','ojo','brujo'];
const DESAFIOS = [
  {id:'cabezas', e:'🎯', ico:'ico_cabeza', n:'Sólo cabezas',     d:'Únicamente los tiros a la cabeza hacen daño', mut:{soloCabeza:1}, c:'#ff9a3d'},
  {id:'untoque', e:'💔', ico:'ico_untoque', n:'Un golpe',         d:'Te tocan una vez y se terminó', mut:{unToque:1}, c:'#ff3d5a'},
  {id:'reloj',   e:'⏱️', ico:'ico_reloj', n:'Contrarreloj',     d:'90 segundos con todas las armas: el mayor puntaje', mut:{reloj:90, arsenal:1}, c:'#7bea5a'},
  {id:'jefes',   e:'😈', ico:'jefe', n:'Desfile de jefes', d:'Un jefe atrás de otro, cada vez más duro', mut:{jefes:1, arsenal:1}, c:'#b06cff'},
  {id:'oscuro',  e:'🌑', ico:'ico_oscuro', n:'A oscuras',        d:'Casi no se ve: guiate por el radar y el oído', mut:{oscuro:1}, c:'#35c9a0'}
];

// ================= estado =================
let estado = 'menu';   // menu | calibra | juego | mejora | pausa | fin
let modo = 'campana', nivel = 0, oleada = 0, dif = 1;
let E = [], FX = [], R = [], portales = [];
let plan = null, vida = 100, puntos = 0, puntosVis = 0, bajas = 0, tiros = 0, aciertos = 0, combo = 0, tCombo = 0;
let arma = 'pistola', armasOn = ['pistola'], mag = {}, res = {}, recargando = 0, recTotal = 1, tDisparo = 0, disparando = false;
let granadas = 2, mejoras = [], J = {}, tCorazon = 12, tEsquive = -9, bajasVamp = 0, nHost = 0, lento = 0, tLatido = 0, tMusica = 0;
let st = {cabezas:0, comboMax:0, t0:0};
let mut = {}, desafio = null, tReloj = 0;
let camp = leer('infierno_camp', {nivel:0, mejoras:[]});
let vistas = leer('infierno_pistas', {});
// capa 2D
let NUM = [], PART = [], TRAZ = [], ARCOS = [], hitT = 9, hitTipo = '', disp = 0, kickY = 0, kickA = 0, barrido = 0;

function aplicarMejoras(){
  J = {dano:1, magMul:1, vidaMax:100, escudo:false, escudoListo:false, tEscudo:0, recMul:1, granPorEtapa:0, vampiro:false, cabezaMul:2, iman:false};
  for (const id of mejoras){
    if (id === 'dano') J.dano *= 1.25;
    else if (id === 'cargador') J.magMul *= 1.5;
    else if (id === 'vida') J.vidaMax += 25;
    else if (id === 'escudo'){ J.escudo = true; J.escudoListo = true; }
    else if (id === 'recarga') J.recMul *= 0.65;
    else if (id === 'granadas') J.granPorEtapa++;
    else if (id === 'vampiro') J.vampiro = true;
    else if (id === 'cabeza') J.cabezaMul = 3;
    else if (id === 'iman') J.iman = true;
  }
  if (mut.unToque) J.vidaMax = 1;
}
const magMax = a => Math.round(ARMAS[a].mag * (ARMAS[a].mag > 1 ? J.magMul : 1));
function darArma(a, avisar){
  if (armasOn.includes(a)) return;
  armasOn.push(a); mag[a] = magMax(a); res[a] = ARMAS[a].res;
  if (avisar){ cartel('ARMA NUEVA', ARMAS[a].n.toUpperCase(), 'Tocá su botón para cambiar'); arma = a; Au.sfx('mejora'); }
  pintarArmas();
}

// ================= proyección y capa 2D =================
const vc = new THREE.Vector3(), vp = new THREE.Vector3(), adelante = new THREE.Vector3(), ejeY = new THREE.Vector3(0, 1, 0);
const pp = {x:0, y:0, on:false};
function aPantalla(pos){
  vp.copy(pos).applyMatrix4(camera.matrixWorldInverse);
  if (vp.z >= -0.05){ pp.on = false; return null; }
  vp.applyMatrix4(camera.projectionMatrix);
  pp.x = (vp.x * 0.5 + 0.5) * W; pp.y = (-vp.y * 0.5 + 0.5) * H; pp.on = Math.abs(vp.x) < 1 && Math.abs(vp.y) < 1;
  return pp;
}
const panDe = pos => { vc.copy(pos).applyMatrix4(camera.matrixWorldInverse); const l = Math.hypot(vc.x, vc.z) || 1; return clamp(vc.x / l, -1, 1); };
function numero(pos, txt, col, tam){
  const p = aPantalla(pos); let x = W / 2, y = H / 2 - 40;
  if (p && p.on){ x = p.x; y = p.y; }
  NUM.push({x:x + (Math.random() - .5) * 26, y, t:0, txt, col, tam:tam || 18});
}
function estallido(pos, cols, n, fuerza){
  const p = aPantalla(pos); if (!p || !p.on) return;
  const x = p.x, y = p.y;
  for (let i = 0; i < n; i++){
    const a = Math.random() * 6.283, v = (0.4 + Math.random()) * fuerza;
    PART.push({x, y, vx:Math.cos(a) * v, vy:Math.sin(a) * v - fuerza * 0.4, t:0, dur:0.45 + Math.random() * 0.35, col:cols[i % cols.length], r:2.5 + Math.random() * 4});
  }
  if (PART.length > 260) PART.splice(0, PART.length - 260);
}
function dibujarCapa(dt){
  g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, W, H);
  if (estado !== 'juego' && estado !== 'calibra' && estado !== 'pausa' && estado !== 'mejora') return;
  const cx = W / 2, cy = H / 2;
  if (estado === 'juego' || estado === 'pausa' || estado === 'mejora'){
    dibujarAmbiente(dt);
    // barras de vida y avisos fuera de pantalla
    for (const o of E){
      const T = o.T, pos = o.s.position, d = pos.length();
      const p = aPantalla(pos);
      if (p && p.on){
        if (hostil(o) && o.vida < o.vmax && o.vida > 0){
          const alto = T.tam / d / (2 * Math.tan(camera.fov * Math.PI / 360)) * H, w = clamp(alto * 0.7, 26, 120), y = p.y - alto * 0.58;
          g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(p.x - w / 2 - 1, y - 1, w + 2, 6);
          g.fillStyle = T.jefe ? '#b06cff' : T.elite ? '#ffd27a' : '#ff3d5a'; g.fillRect(p.x - w / 2, y, w * clamp(o.vida / o.vmax, 0, 1), 4);
        }
      } else if ((hostil(o) && d < 11) || T.bala){
        vc.copy(pos).applyMatrix4(camera.matrixWorldInverse);
        let dx = vc.x, dy = vc.y; if (vc.z > 0 && Math.abs(dx) < 0.01) dx = 1;
        const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
        const m = 30, k = Math.min((cx - m) / Math.max(1e-3, Math.abs(dx)), (cy - m) / Math.max(1e-3, Math.abs(dy)));
        const x = cx + dx * k, y = cy - dy * k, ang = Math.atan2(-dy, dx), cerca = clamp(1 - d / 11, 0.25, 1);
        g.save(); g.translate(x, y); g.rotate(ang); g.globalAlpha = 0.45 + cerca * 0.55;
        g.fillStyle = T.bala ? '#ff9a3d' : T.jefe ? '#b06cff' : '#ff3d5a'; const s = 9 + cerca * 9;
        g.beginPath(); g.moveTo(s, 0); g.lineTo(-s * 0.7, -s * 0.75); g.lineTo(-s * 0.3, 0); g.lineTo(-s * 0.7, s * 0.75); g.closePath(); g.fill();
        g.restore();
      }
    }
    // partículas
    for (let i = PART.length - 1; i >= 0; i--){
      const q = PART[i]; q.t += dt; if (q.t > q.dur){ PART.splice(i, 1); continue; }
      q.vy += 900 * dt; q.x += q.vx * dt; q.y += q.vy * dt;
      g.globalAlpha = 1 - q.t / q.dur; g.fillStyle = q.col; g.beginPath(); g.arc(q.x, q.y, q.r * (1 - q.t / q.dur * 0.5), 0, 7); g.fill();
    }
    g.globalAlpha = 1;
    // trazadoras
    for (let i = TRAZ.length - 1; i >= 0; i--){
      const q = TRAZ[i]; q.t += dt; if (q.t > 0.09){ TRAZ.splice(i, 1); continue; }
      g.globalAlpha = 1 - q.t / 0.09; g.strokeStyle = q.col; g.lineWidth = 3; g.lineCap = 'round';
      g.beginPath(); g.moveTo(q.bx, q.by); g.lineTo(cx + q.dx, cy + q.dy); g.stroke();
      g.strokeStyle = '#fff'; g.lineWidth = 1; g.stroke();
    }
    g.globalAlpha = 1;
    // de dónde vino el golpe
    for (let i = ARCOS.length - 1; i >= 0; i--){
      const q = ARCOS[i]; q.t += dt; if (q.t > 0.8){ ARCOS.splice(i, 1); continue; }
      g.globalAlpha = 1 - q.t / 0.8; g.strokeStyle = '#ff3d5a'; g.lineWidth = 9; g.lineCap = 'round';
      g.beginPath(); g.arc(cx, cy, Math.min(cx, cy) * 0.62, q.ang - 0.38, q.ang + 0.38); g.stroke();
    }
    g.globalAlpha = 1;
    // números
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    for (let i = NUM.length - 1; i >= 0; i--){
      const q = NUM[i]; q.t += dt; if (q.t > 0.85){ NUM.splice(i, 1); continue; }
      const k = q.t < 0.1 ? 0.6 + q.t * 6 : 1.2 - Math.min(0.2, (q.t - 0.1) * 2);
      g.globalAlpha = q.t > 0.55 ? 1 - (q.t - 0.55) / 0.3 : 1;
      g.font = '900 ' + Math.round(q.tam * k) + 'px Rubik,system-ui,sans-serif';
      g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.75)'; g.strokeText(q.txt, q.x, q.y - q.t * 60);
      g.fillStyle = q.col; g.fillText(q.txt, q.x, q.y - q.t * 60);
    }
    g.globalAlpha = 1;
    dibujarRadar(dt);
  }
  // mira
  const A = ARMAS[arma], a = estado === 'juego' ? apuntado() : null, col = a ? (a.m.cabeza ? '#ff9a3d' : '#7bea5a') : '#fff';
  disp = Math.max(0, disp - dt * 90); hitT += dt;
  const sep = 9 + disp + (A.cono ? 9 : 0), largo = A.auto ? 7 : 11;
  g.lineCap = 'round';
  for (const pasada of [0, 1]){
    g.strokeStyle = pasada ? col : 'rgba(0,0,0,.7)'; g.lineWidth = pasada ? 2.2 : 4.5;
    g.beginPath();
    if (A.cohete){ g.rect(cx - sep - 6, cy - sep - 6, (sep + 6) * 2, (sep + 6) * 2); }
    else if (A.cono){ g.arc(cx, cy, sep + 8, 0, 6.283); }
    g.moveTo(cx - sep - largo, cy); g.lineTo(cx - sep, cy); g.moveTo(cx + sep, cy); g.lineTo(cx + sep + largo, cy);
    g.moveTo(cx, cy - sep - largo); g.lineTo(cx, cy - sep); g.moveTo(cx, cy + sep); g.lineTo(cx, cy + sep + largo);
    g.stroke();
  }
  g.fillStyle = a ? col : '#ff3d5a'; g.beginPath(); g.arc(cx, cy, a && a.m.cabeza ? 4 : 2.6, 0, 7); g.fill();
  if (hitT < 0.22){
    const k = 1 - hitT / 0.22, s = 10 + (1 - k) * 8 + (hitTipo === 'k' ? 5 : 0);
    g.globalAlpha = k; g.strokeStyle = hitTipo === 'k' ? '#ff3d5a' : hitTipo === 'c' ? '#ff9a3d' : '#fff'; g.lineWidth = hitTipo === 'k' ? 4 : 3;
    g.beginPath(); for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]){ g.moveTo(cx + sx * s * 0.55, cy + sy * s * 0.55); g.lineTo(cx + sx * s * 1.25, cy + sy * s * 1.25); } g.stroke();
    g.globalAlpha = 1;
  }
}
function dibujarRadar(dt){
  const {x:C, y:D, r:RR} = radarRect, r = RR - 2;
  camera.getWorldDirection(adelante);
  const yaw = Math.atan2(adelante.x, -adelante.z);
  barrido = (barrido + dt * 2.2) % 6.283;
  g.fillStyle = 'rgba(18,6,13,.62)'; g.beginPath(); g.arc(C, D, r, 0, 7); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 1.5; g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 1; g.beginPath(); g.arc(C, D, r * 0.5, 0, 7); g.stroke();
  g.fillStyle = 'rgba(176,108,255,.26)'; g.beginPath(); g.moveTo(C, D); g.arc(C, D, r, -Math.PI / 2 - 0.45, -Math.PI / 2 + 0.45); g.fill();
  const gr = g.createLinearGradient(C, D, C + Math.cos(barrido) * r, D + Math.sin(barrido) * r);
  gr.addColorStop(0, 'rgba(123,234,90,0)'); gr.addColorStop(1, 'rgba(123,234,90,.55)');
  g.strokeStyle = gr; g.lineWidth = 2; g.beginPath(); g.moveTo(C, D); g.lineTo(C + Math.cos(barrido) * r, D + Math.sin(barrido) * r); g.stroke();
  const punto = (az, d, col, tam) => {
    let rel = az - yaw; rel = Math.atan2(Math.sin(rel), Math.cos(rel));
    const rr = Math.min(r - 4, d / 15 * (r - 4));
    g.fillStyle = col; g.beginPath(); g.arc(C + Math.sin(rel) * rr, D - Math.cos(rel) * rr, tam, 0, 7); g.fill();
  };
  g.globalAlpha = 0.75; for (const P of portales) punto(P.az, 15, '#ff9a3d', 5); g.globalAlpha = 1;
  for (const o of E){
    const p = o.s.position;
    punto(Math.atan2(p.x, -p.z), Math.hypot(p.x, p.z), o.T.cura ? '#7bea5a' : o.T.caja ? '#fff' : o.T.jefe ? '#b06cff' : o.T.bala ? '#ff9a3d' : o.T.elite ? '#ffd27a' : '#ff3d5a', o.T.jefe ? 6 : o.T.bala ? 2 : 3.4);
  }
  g.fillStyle = '#fff'; g.beginPath(); g.arc(C, D, 3, 0, 7); g.fill();
}

// ================= escenarios =================
let fondo = null, escenaAct = null, escenaIdx = -1, AMB = [];
function ponerEscena(i, forzar){
  i = ((i % ESCENAS.length) + ESCENAS.length) % ESCENAS.length;
  if (i === escenaIdx && !forzar) return;
  escenaIdx = i; escenaAct = ESCENAS[i];
  if (fondo){ scene.remove(fondo); fondo.traverse(o => { if (o.material){ if (o.material.map) o.material.map.dispose(); o.material.dispose(); } if (o.geometry) o.geometry.dispose(); }); }
  fondo = new THREE.Group(); fondo.renderOrder = -10;
  const M = ESC_META[escenaAct.id] || {}, top = M.top || '#140810', bot = M.bot || '#0a0406', R = 40;
  // relleno de arriba y abajo
  const c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.5, top); gr.addColorStop(0.5, bot); gr.addColorStop(1, bot);
  x.fillStyle = gr; x.fillRect(0, 0, 4, 256);
  const tc = new THREE.CanvasTexture(c); tc.colorSpace = THREE.SRGBColorSpace;
  const esf = new THREE.Mesh(new THREE.SphereGeometry(70, 24, 16), new THREE.MeshBasicMaterial({map:tc, side:THREE.BackSide, depthWrite:false}));
  esf.renderOrder = -10; fondo.add(esf);
  if (M.img){
    const t = cargaTex.load('arte/' + M.img); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.repeat.x = 2; t.anisotropy = 4;
    const alto = Math.PI * R / (M.asp || 1.6);
    const cil = new THREE.Mesh(new THREE.CylinderGeometry(R, R, alto, 96, 1, true), new THREE.MeshBasicMaterial({map:t, side:THREE.BackSide, depthWrite:false}));
    cil.renderOrder = -9; cil.position.y = (M.dy || 0) * alto; fondo.add(cil);
  }
  if (mut.oscuro) fondo.traverse(o => { if (o.material) o.material.color.setScalar(0.22); });
  scene.add(fondo);
  // partículas de ambiente
  AMB = [];
  for (let k = 0; k < 70; k++) AMB.push({az:Math.random() * 6.283, d:7 + Math.random() * 16, y:(Math.random() - .5) * 10, v:0.3 + Math.random() * 0.7, f:Math.random() * 6.283});
}
const COL_AMB = {brasas:['#ff9a3d', '#ffd27a', '#ff3d5a'], nieve:['#ffffff', '#d8ecff'], niebla:['rgba(210,220,230,.05)'], polvo:['#d9c8a8', '#ffffff']};
const vAmb = new THREE.Vector3();
function dibujarAmbiente(dt){
  if (!escenaAct) return;
  const tipo = escenaAct.amb, cols = COL_AMB[tipo];
  for (const q of AMB){
    q.f += dt;
    if (tipo === 'brasas'){ q.y += q.v * 1.6 * dt; q.az += Math.sin(q.f) * 0.004; if (q.y > 6) q.y = -4; }
    else if (tipo === 'nieve'){ q.y -= q.v * 1.1 * dt; q.az += Math.sin(q.f * 0.8) * 0.003; if (q.y < -4) q.y = 6; }
    else if (tipo === 'niebla'){ q.az += q.v * 0.02 * dt; q.y = -2.2 + Math.sin(q.f * 0.3) * 0.4; }
    else { q.y += Math.sin(q.f * 0.7) * 0.05 * dt; q.az += q.v * 0.01 * dt; }
    vAmb.set(Math.sin(q.az) * q.d, q.y, -Math.cos(q.az) * q.d);
    const p = aPantalla(vAmb); if (!p || !p.on) continue;
    const esc = 10 / q.d;
    if (tipo === 'niebla'){ const r = 90 * esc + 40; const gg = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); gg.addColorStop(0, 'rgba(200,215,225,.16)'); gg.addColorStop(1, 'rgba(200,215,225,0)'); g.fillStyle = gg; g.fillRect(p.x - r, p.y - r, r * 2, r * 2); continue; }
    g.globalAlpha = tipo === 'polvo' ? 0.35 : 0.85; g.fillStyle = cols[(q.az * 10 | 0) % cols.length];
    g.beginPath(); g.arc(p.x, p.y, (tipo === 'brasas' ? 2.4 : tipo === 'nieve' ? 2.8 : 1.6) * esc, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
}
function portalesFijos(){
  for (const P of portales) scene.remove(P.s); portales = [];
  const base = Math.random() * 6.283, n = 3;
  for (let k = 0; k < n; k++){
    const az = base + k * 6.283 / n + (Math.random() - .5) * 0.5, elev = 0.02 + Math.random() * 0.1;
    const s = sprite(texPortal(), 3); s.position.set(Math.sin(az) * 14 * Math.cos(elev), Math.sin(elev) * 14, -Math.cos(az) * 14 * Math.cos(elev)); scene.add(s);
    portales.push({az, elev, s, pulso:1});
  }
}

// ================= enemigos =================
function nuevo(tipo, az, elev, dist, extra){
  const T = Object.assign({}, TIPOS[tipo], extra || {});
  if (T.jefe) T.vida = Math.round(T.vida * 1.3);   // jefes 30% más duros (v8)
  const s = sprite(tex(extra && extra.e ? tipo + extra.e : tipo, T.e), T.tam);
  s.position.set(Math.sin(az) * dist * Math.cos(elev), Math.sin(elev) * dist, -Math.cos(az) * dist * Math.cos(elev));
  scene.add(s);
  const o = {s, T, tipo, vida:T.vida, vmax:T.vida, t:Math.random() * 6, tTiro:1.5 + Math.random() * 2, tInv:3, golpe:0, fase:0, tEsq:0, tMira:0, tRayo:0, nace:0.35, base:T.elite ? [1, .8, .35] : [1, 1, 1]};
  E.push(o); return o;
}
function aparecer(tipo, cerca, extra){
  const T = TIPOS[tipo];
  let az, elev;
  if (cerca){ const p = cerca.s.position; az = Math.atan2(p.x, -p.z) + (Math.random() - .5) * .7; elev = 0.05; }
  else if (portales.length){ const P = portales[Math.floor(Math.random() * portales.length)]; az = P.az + (Math.random() - .5) * .22; elev = P.elev + (Math.random() - .5) * .12; P.pulso = 1; }
  else { az = Math.random() * 6.283; elev = (Math.random() * 28 - 6) * Math.PI / 180; }
  if (T.bajo) elev = -0.22; if (T.alto) elev = 0.42; if (T.jefe) elev = 0.1;
  if (!extra && !cerca && !T.jefe && dif > 1.1 && Math.random() < Math.min(0.25, (dif - 1) * 0.35)) extra = {tam:T.tam * 1.35, vida:T.vida * 2, pts:T.pts * 2, elite:1};
  const o = nuevo(tipo, az, elev, T.jefe ? 15 : 12 + Math.random() * 2, extra);
  if (!cerca){ Au.sfx(T.jefe ? 'jefe' : 'aparece', panDe(o.s.position)); efecto('fx_onda', '✨', o.s.position, o.T.tam * 1.7); }
  return o;
}
const hostil = o => !o.T.cura && !o.T.caja && !o.T.bala;

function danar(o, n, cabeza){
  if (!E.includes(o)) return;
  if (o.T.cura || o.T.caja){ recoger(o); return; }
  if (o.escudo){ numero(o.s.position, 'ESCUDO', '#b06cff', 15); Au.sfx('escudo', panDe(o.s.position)); return; }
  if (o.T.fantasma && o.fade) return;
  if (mut.soloCabeza && !cabeza && !o.T.bala) return;
  let d = n * J.dano;
  if (cabeza){ d *= J.cabezaMul; if (o.T.zombie) d = 99; st.cabezas++; }
  o.vida -= d; o.golpe = 0.1;
  hitT = 0; hitTipo = cabeza ? 'c' : 'n';
  if (!o.T.bala) numero(o.s.position, cabeza ? '¡CABEZA!' : String(Math.round(d * 10)), cabeza ? '#ff9a3d' : '#fff', cabeza ? 20 : 16);
  estallido(o.s.position, o.T.col, 4, 180);
  if (o.vida <= 0) matar(o, true, cabeza); else Au.sfx(cabeza ? 'cabeza' : 'golpe', panDe(o.s.position));
}
function matar(o, porJugador, cabeza){
  const i = E.indexOf(o); if (i < 0) return;
  E.splice(i, 1);
  const pos = o.s.position.clone(), pan = panDe(pos);
  if (porJugador){
    hitT = 0; hitTipo = 'k';
    estallido(pos, o.T.col, o.T.jefe ? 60 : 16 + Math.round(o.T.tam * 6), o.T.jefe ? 620 : 380);
    if (!o.T.bala){
      bajas++; combo++; tCombo = 2.6; if (combo > st.comboMax) st.comboMax = combo;
      if (combo % 4 === 0 && combo <= 16) Au.nota(combo / 2);
      if (combo === 8) racha('¡RACHA!'); else if (combo === 15) racha('¡MASACRE!'); else if (combo === 25) racha('¡IMPARABLE!');
      if (J.vampiro && ++bajasVamp >= 6){ bajasVamp = 0; vida = Math.min(J.vidaMax, vida + 6); numero(pos, '+6', '#7bea5a', 16); }
      if (o.T.elite) soltar(armasOn.length > 1 ? 'caja' : 'corazon', pos);
      else if (Math.random() < 0.14 && armasOn.length > 1 && !o.T.jefe) soltar('caja', pos);
      else if (Math.random() < 0.05 && vida < J.vidaMax) soltar('corazon', pos);
      pista('cabeza', 'Apuntá a la parte de arriba del bicho: la mira se pone naranja y el tiro pega doble.');
    }
    const mult = Math.min(5, 1 + Math.floor(combo / 4)), gana = Math.round(o.T.pts * mult * (cabeza ? 1.5 : 1));
    puntos += gana; if (!o.T.bala) numero(pos, '+' + gana, '#ffd27a', 15);
    Au.sfx(cabeza ? 'cabeza' : 'muerte', pan); if (cabeza) Au.sfx('muerte', pan);
    if (o.T.kamikaze) explotar(pos, 3.2, 3);
    if (o.T.parte) for (const lado of [-1, 1]){ const n = nuevo('payasito', 0, 0, 1); n.s.position.copy(pos).applyAxisAngle(ejeY, lado * 0.14); }
    if (o.T.jefe){ puntos += 300; temblar(1.6); lento = 1.1; destello(0.8); Au.sfx('explo', pan); Au.sfx('victoria'); }
  }
  scene.remove(o.s); o.s.material.dispose();
}
function racha(t){ cartel('', t); Au.sfx('racha'); }
function soltar(tipo, pos){
  const o = nuevo(tipo, 0, 0, 1); o.s.position.copy(pos); if (pos.length() > 8) o.s.position.multiplyScalar(8 / pos.length()); o.dura = 10; o.nace = 0;
}
function recoger(o){
  const i = E.indexOf(o); if (i < 0) return; E.splice(i, 1);
  if (o.T.cura){ vida = Math.min(J.vidaMax, vida + o.T.cura); numero(o.s.position, '+' + o.T.cura + ' VIDA', '#7bea5a', 18); Au.sfx('cura'); efecto('fx_cura', '💚', o.s.position, 1.8); }
  else { for (const a of armasOn) if (ARMAS[a].caja) res[a] += ARMAS[a].caja; granadas++; numero(o.s.position, '+ BALAS', '#ff9a3d', 18); Au.sfx('caja'); pintarArmas(); pintarBalas(); }
  estallido(o.s.position, o.T.col, 12, 300);
  scene.remove(o.s); o.s.material.dispose();
}
function efecto(clave, emoji, pos, tam){
  const s = sprite(tex(clave, emoji), tam); s.position.copy(pos); scene.add(s); FX.push({s, t:0, tam});
}
function explotar(pos, radio, dano){
  efecto('fx_explo', '💥', pos, radio * 1.6); estallido(pos, ['#ffd27a', '#ff9a3d', '#ff3d5a'], 26, 520);
  temblar(1); Au.sfx('explo', panDe(pos));
  for (const o of [...E]) if (hostil(o) || o.T.bala) if (o.s.position.distanceTo(pos) < radio + o.T.tam * .3) danar(o, dano, false);
}
function herir(n, esBala, pos){
  if (esBala && performance.now() - tEsquive < 520){ NUM.push({x:W / 2, y:H * 0.42, t:0, txt:'¡ESQUIVADO!', col:'#7bea5a', tam:22}); puntos += 5; Au.sfx('esquive'); return; }
  if (J.escudo && J.escudoListo){ J.escudoListo = false; J.tEscudo = 12; NUM.push({x:W / 2, y:H * 0.42, t:0, txt:'ESCUDO ROTO', col:'#b06cff', tam:20}); Au.sfx('escudo'); return; }
  vida -= n; combo = 0; Au.sfx('dano'); temblar(1.2);
  if (pos){ vc.copy(pos).applyMatrix4(camera.matrixWorldInverse); ARCOS.push({ang:Math.atan2(-vc.y, vc.x), t:0}); }
  const d = $('vineta'); d.style.transition = 'none'; d.style.opacity = 1;
  requestAnimationFrame(() => { d.style.transition = 'opacity .5s'; d.style.opacity = ''; });
  if (vida <= 0) terminar(false);
}

// ================= armas =================
function mira(o){
  vc.copy(o.s.position).applyMatrix4(camera.matrixWorldInverse);
  if (vc.z >= 0) return null;
  const d = vc.length(), ax = Math.atan2(vc.x, -vc.z), ay = Math.atan2(vc.y, -vc.z);
  const r = Math.atan(o.T.tam * 0.42 / d) * 1.15 + 0.022, off = Math.hypot(ax, ay), dentro = off < r;
  return {off, r, d, dentro, cabeza:dentro && hostil(o) && ay < -r * (o.T.jefe ? 0.45 : 0.25)};
}
function apuntado(){
  let mejor = null, m0 = null;
  for (const o of E){ const m = mira(o); if (m && m.dentro && (!m0 || m.d < m0.d)){ mejor = o; m0 = m; } }
  return mejor ? {o:mejor, m:m0} : null;
}
function gatillo(){
  if (estado !== 'juego') return;
  const A = ARMAS[arma], ahora = performance.now();
  if (recargando > 0 || ahora - tDisparo < A.cd * 1000) return;
  if (mag[arma] <= 0){ Au.sfx('sinbalas'); recargar(); return; }
  tDisparo = ahora; mag[arma]--; tiros++;
  retroceso(A); Au.sfx(A.cohete ? 'cohete' : arma);
  let pego = false;
  if (A.cohete) lanzar(18, 3.2, A.dano, 'fx_cohete', '🚀');
  else if (A.cono){
    { const bc = boca(); for (let k = 0; k < 5; k++) TRAZ.push({t:0, bx:bc.x + (k - 2) * 4, by:bc.y, dx:(Math.random() - .5) * 90, dy:(Math.random() - .5) * 90, col:A.col}); }
    for (const o of [...E]){ const m = mira(o); if (m && m.off < m.r + A.cono){ pego = true; danar(o, m.d < 6 ? A.dano : m.d < 10 ? 2 : 1, m.cabeza && m.d < 8); } }
  } else {
    { const bc = boca(); TRAZ.push({t:0, bx:bc.x, by:bc.y, dx:(Math.random() - .5) * 6, dy:(Math.random() - .5) * 6, col:A.col}); }
    const a = apuntado(); if (a){ pego = true; danar(a.o, A.dano, a.m.cabeza); }
  }
  if (pego) aciertos++;
  if (mag[arma] <= 0) recargar();
  pintarBalas();
  pista('recarga', 'El botón redondo muestra las balas. Tocalo para recargar antes de quedarte seco.');
}
function recargar(){
  if (recargando > 0 || estado !== 'juego' || mag[arma] >= magMax(arma)) return;
  if (ARMAS[arma].res !== undefined && res[arma] <= 0){
    if (mag[arma] <= 0){ NUM.push({x:W / 2, y:H * 0.4, t:0, txt:'SIN BALAS', col:'#ff9a3d', tam:18}); elegirArma('pistola'); }
    return;
  }
  recTotal = recargando = ARMAS[arma].rec * J.recMul; Au.sfx('recarga'); pintarBalas();
}
function finRecarga(){
  const max = magMax(arma);
  if (ARMAS[arma].res === undefined) mag[arma] = max;
  else { const n = Math.min(max - mag[arma], res[arma]); mag[arma] += n; res[arma] -= n; }
  Au.sfx('cargada'); pintarBalas();
}
function elegirArma(a){
  if (!armasOn.includes(a) || a === arma) return;
  arma = a; recargando = 0; Au.sfx('arma'); pintarArmas(); pintarBalas(); pintarArmaVista(); kickY = 40;
  if (mag[a] <= 0) recargar();
}
function lanzar(vel, radio, dano, clave, emoji){
  camera.getWorldDirection(adelante);
  const s = sprite(tex(clave, emoji), clave === 'fx_cohete' ? 0.9 : 0.6); s.position.copy(adelante).multiplyScalar(0.8); scene.add(s);
  R.push({s, dir:adelante.clone(), vel, radio, dano, t:0});
}
function granada(){
  if (estado !== 'juego' || granadas <= 0) return;
  granadas--; lanzar(11, 4.6, 5, 'fx_granada', '💣'); Au.sfx('granada'); pintarArmas(); kickY = 18;
}
function boca(){ const a = $('arma'); if (!a.classList.contains('conArte')) return {x:W / 2, y:H - 70}; const r = a.getBoundingClientRect(), z = document.body.classList.contains('zurdo'); return {x:z ? r.right - r.width * 0.14 : r.left + r.width * 0.14, y:r.top + r.height * 0.06}; }
function retroceso(A){
  const f = $('fogon'); if (f){ f.style.transition = 'none'; f.style.opacity = 1; f.style.transform = 'rotate(' + Math.round(Math.random() * 360) + 'deg) scale(' + (A.cono || A.cohete ? 1.5 : 1) + ')'; requestAnimationFrame(() => requestAnimationFrame(() => { f.style.transition = 'opacity .09s'; f.style.opacity = 0; })); }
  kickY = A.kick; kickA = (Math.random() - .5) * A.kick * 0.25; disp = A.disp; destello(A.cono || A.cohete ? 0.22 : 0.08); if (A.kick > 20) temblar(0.5); }
function destello(v){ const d = $('destello'); d.style.transition = 'none'; d.style.opacity = v; requestAnimationFrame(() => { d.style.transition = 'opacity .18s'; d.style.opacity = 0; }); }
let tiembla = 0;
function temblar(f){ tiembla = Math.max(tiembla, f); }

// ================= etapas =================
function limpiar(){ for (const o of E) scene.remove(o.s); E = []; for (const r of R) scene.remove(r.s); R = []; for (const f of FX) scene.remove(f.s); FX = []; NUM = []; PART = []; TRAZ = []; ARCOS = []; }
function prepararEtapa(){
  for (const o of E) scene.remove(o.s); E = []; for (const r of R) scene.remove(r.s); R = [];
  recargando = 0; granadas += J.granPorEtapa; tCorazon = 12;
  if (J.escudo) J.escudoListo = true;
}
function iniciarNivel(n){
  nivel = n; const N = NIVELES[n]; dif = 1 + n * 0.12;
  const antes = armasOn.length;
  for (let i = 0; i <= n; i++) if (NIVELES[i].arma) darArma(NIVELES[i].arma, false);
  prepararEtapa(); ponerEscena(n); portalesFijos();
  plan = {tipo:N.tipo, pool:N.pool, ritmo:N.ritmo || 2.2, total:N.cant || 0, porSalir:N.cant || 0, tiempo:N.seg || 0, tTotal:N.seg || 0, tSpawn:2.6, hecho:false};
  if (N.tipo === 'jefe'){ plan.jefe = aparecer('jefe', null, {vida:N.jefe.vida, e:N.jefe.e || TIPOS.jefe.e, tam:N.jefe.tam || 4.2, invoca:N.jefe.invoca, nom:N.jefe.nom}); plan.tSpawn = 6; }
  const obj = N.tipo === 'limpiar' ? 'Eliminá ' + N.cant + ' bichos' : N.tipo === 'aguantar' ? 'Aguantá ' + N.seg + ' segundos' : 'Bajá a ' + N.jefe.nom;
  cartel('NIVEL ' + (n + 1) + ' · ' + N.nom.toUpperCase(), ESCENAS[n % ESCENAS.length].n.toUpperCase(), obj + (armasOn.length > antes && N.arma ? ' · arma nueva: ' + ARMAS[N.arma].n : ''));
  if (N.arma && armasOn.length > antes){ arma = N.arma; }
  Au.sfx('oleada'); estado = 'juego'; pintarTodo();
}
function iniciarOleada(){
  oleada++; dif = 1 + oleada * 0.07;
  const antes = armasOn.length;
  if (oleada === 2) darArma('escopeta', false); if (oleada === 4) darArma('ametralladora', false); if (oleada === 6) darArma('cohetes', false);
  const nueva = armasOn.length > antes ? armasOn[armasOn.length - 1] : null; if (nueva) arma = nueva;
  prepararEtapa(); ponerEscena(oleada - 1); portalesFijos();
  const pool = POOL_SUP.slice(0, Math.min(POOL_SUP.length, 2 + Math.floor(oleada * 0.8)));
  const jefe = !!mut.jefes || oleada % 5 === 0, cant = jefe ? 0 : 5 + oleada * 2;
  plan = {tipo:jefe ? 'jefe' : 'limpiar', pool, ritmo:Math.max(0.6, 1.7 - oleada * 0.08), total:cant, porSalir:cant, tiempo:0, tTotal:0, tSpawn:2.6, hecho:false};
  if (jefe){ plan.jefe = aparecer('jefe', null, {vida:mut.jefes ? 16 + oleada * 8 : 24 + oleada * 3, invoca:6, nom:mut.jefes ? 'JEFE ' + oleada : 'JEFE', e:['😈','🧛','👿','🤡','👹'][(oleada - 1) % 5]}); plan.tSpawn = 6; }
  cartel((desafio ? desafio.n.toUpperCase() : 'SUPERVIVENCIA') + ' · ' + ESCENAS[escenaIdx].n.toUpperCase(), jefe ? '¡JEFE!' : 'OLEADA ' + oleada, nueva ? 'Arma nueva: ' + ARMAS[nueva].n : jefe ? '' : cant + ' bichos en camino');
  Au.sfx('oleada'); estado = 'juego'; pintarTodo();
}
function etapaSuperada(){
  if (plan.hecho) return; plan.hecho = true;
  for (const o of [...E]) if (hostil(o) || o.T.bala){ estallido(o.s.position, o.T.col, 10, 300); matar(o, false); }
  puntos += modo === 'campana' ? 100 * (nivel + 1) : 50;
  Au.sfx('superada');
  if (modo === 'campana' && nivel === NIVELES.length - 1){ camp = {nivel:0, mejoras:[], ganada:true}; guardar('infierno_camp', camp); return terminar(true); }
  if (mut.reloj) return iniciarOleada();
  estado = 'mejora'; Au.musica(0);
  setTimeout(() => ofrecerMejora(modo === 'campana' ? '¡Nivel superado!' : '¡Oleada ' + oleada + ' superada!', () => {
    if (modo === 'campana'){ camp = {nivel:nivel + 1, mejoras:[...mejoras]}; guardar('infierno_camp', camp); iniciarNivel(nivel + 1); }
    else iniciarOleada();
  }), 1100);
}
function ofrecerMejora(titulo, seguir){
  if (estado !== 'mejora') return;
  const disp2 = MEJORAS.filter(m => !(m.unica && mejoras.includes(m.id)));
  const tres = disp2.sort(() => Math.random() - .5).slice(0, 3);
  $('mejTit').textContent = titulo; const c = $('cartas'); c.innerHTML = '';
  for (const m of tres){
    const b = document.createElement('button'); b.className = 'carta'; b.style.setProperty('--c', RAREZA[m.r][1]);
    b.innerHTML = '<span class="em">' + icoHTML('ico_' + m.id, m.e) + '</span><span><em>' + RAREZA[m.r][0] + '</em><b>' + m.n + '</b><small>' + m.d + '</small></span>';
    b.onclick = () => {
      mejoras.push(m.id); aplicarMejoras();
      if (m.id === 'vida') vida = J.vidaMax; else vida = Math.min(J.vidaMax, vida + 20);
      if (m.id === 'granadas') granadas += 2;
      if (m.id === 'cargador') for (const a of armasOn) mag[a] = magMax(a);
      $('mejora').hidden = true; Au.iniciar(); Au.sfx('mejora'); seguir();
    };
    c.appendChild(b);
  }
  $('mejora').hidden = false;
}
const HUD_IDS = ['hud', 'radarBox', 'armas', 'der', 'arma'];
function empezar(m, des){
  modo = m; desafio = des || null; mut = desafio ? desafio.mut : {}; tReloj = mut.reloj || 0;
  document.body.classList.toggle('oscuro', !!mut.oscuro); escenaIdx = -1;
  puntos = 0; puntosVis = 0; bajas = 0; tiros = 0; aciertos = 0; combo = 0; oleada = 0; granadas = 2; lento = 0;
  st = {cabezas:0, comboMax:0, t0:performance.now()};
  armasOn = ['pistola']; arma = 'pistola'; limpiar();
  mejoras = modo === 'campana' ? [...(camp.mejoras || [])] : [];
  aplicarMejoras(); vida = J.vidaMax; mag = {pistola:magMax('pistola')}; res = {};
  for (const id of ['menu', 'fin', 'mejora', 'pausa', 'desafios']) $(id).hidden = true;
  for (const id of HUD_IDS) $(id).hidden = false;
  medirCajas(); pedirDespierto();
  if (modo === 'campana') iniciarNivel(Math.min(camp.nivel || 0, NIVELES.length - 1));
  else { if (mut.arsenal) for (const a of ORDEN_ARMAS) darArma(a, false); iniciarOleada(); }
  pista('apuntar', hayGiro ? 'Girá el celular para apuntar. También podés arrastrar el dedo para girar sin moverte. Tocá para disparar.' : 'Arrastrá el dedo para mirar y tocá para disparar.');
}
function ocultarJuego(){
  for (const id of HUD_IDS) $(id).hidden = true;
  $('jefe').hidden = true; $('movete').classList.remove('on'); $('vineta').classList.remove('baja'); $('pista').classList.remove('on');
}
function terminar(gano){
  estado = 'fin'; disparando = false; ocultarJuego(); limpiar(); Au.musica(0);
  Au.sfx(gano ? 'victoria' : 'gameover');
  const punt = tiros ? Math.round(100 * aciertos / tiros) : 0, seg = Math.round((performance.now() - st.t0) / 1000);
  let det, rec = '';
  if (modo === 'supervivencia'){
    const clave = desafio ? 'infierno_des_' + desafio.id : 'infierno_mejor', mejor = leer(clave, 0);
    if (puntos > mejor) guardar(clave, puntos);
    det = (desafio ? desafio.n + ' · ' : 'Supervivencia · ') + 'oleada ' + oleada;
    rec = puntos > mejor ? '¡RÉCORD NUEVO!' : 'Tu récord: ' + mejor;
  } else det = gano ? 'Campaña terminada: los ' + NIVELES.length + ' niveles' : 'Nivel ' + (nivel + 1) + ' · ' + NIVELES[nivel].nom;
  $('finTit').textContent = gano ? (mut.reloj ? '¡TIEMPO!' : (modo === 'campana' ? '¡CAYÓ EL REY!' : '¡SOBREVIVISTE!')) : 'TE AGARRARON';
  $('finDet').textContent = det; $('record').textContent = rec;
  $('stats').innerHTML = [[bajas, 'BAJAS'], [punt + '%', 'PUNTERÍA'], [st.cabezas, 'CABEZAS'], ['×' + st.comboMax, 'MEJOR RACHA']].map(x => '<div><b>' + x[0] + '</b><small>' + x[1] + '</small></div>').join('');
  $('bOtra').textContent = gano ? 'JUGAR DE NUEVO' : modo === 'campana' ? 'REINTENTAR' : 'OTRA VEZ';
  $('fin').hidden = false;
  const t0 = performance.now(), fin = puntos;
  (function cuenta(){ const k = Math.min(1, (performance.now() - t0) / 900); $('finPuntos').textContent = Math.round(fin * (1 - Math.pow(1 - k, 3))); if (k < 1 && estado === 'fin') requestAnimationFrame(cuenta); })();
}
function alMenu(){
  estado = 'menu'; ocultarJuego(); limpiar(); Au.musica(0);
  for (const id of ['fin', 'pausa', 'mejora', 'desafios', 'instalar']) $(id).hidden = true;
  document.body.classList.remove('oscuro');
  camp = leer('infierno_camp', {nivel:0, mejoras:[]});
  $('campInfo').textContent = camp.nivel > 0 ? 'Seguir en el nivel ' + (camp.nivel + 1) + ' de ' + NIVELES.length : NIVELES.length + ' escenarios, 3 jefes';
  $('supInfo').textContent = 'Oleadas sin fin · récord ' + leer('infierno_mejor', 0);
  $('bReset').hidden = !(camp.nivel > 0); $('bPortales').hidden = true;
  $('menu').hidden = false;
}

// ================= bucle =================
function paso(dt){
  if (recargando > 0){ recargando -= dt; $('recargar').style.setProperty('--p', clamp(1 - recargando / recTotal, 0, 1)); if (recargando <= 0) finRecarga(); }
  if (disparando && ARMAS[arma].auto) gatillo();
  if (tCombo > 0){ tCombo -= dt; if (tCombo <= 0) combo = 0; }
  if (J.escudo && !J.escudoListo){ J.tEscudo -= dt; if (J.tEscudo <= 0){ J.escudoListo = true; Au.sfx('escudo'); } }
  if (mut.reloj){ tReloj -= dt; if (tReloj <= 0) return terminar(true); }

  nHost = 0; for (const o of E) if (hostil(o)) nHost++;
  const tope = 4 + Math.floor(dif * 2);
  plan.tSpawn -= dt;
  if (plan.tipo === 'aguantar'){ plan.tiempo -= dt; if (plan.tiempo <= 0) return etapaSuperada(); }
  const quiere = plan.tipo === 'limpiar' ? plan.porSalir > 0 : plan.tipo === 'aguantar' ? true : (plan.jefe && E.includes(plan.jefe) && nHost < 3);
  if (quiere && plan.tSpawn <= 0 && nHost < tope){
    const tp = plan.pool[Math.floor(Math.random() * plan.pool.length)], pri = aparecer(tp);
    if (tp === 'murcielago'){ aparecer(tp, pri); aparecer(tp, pri); }
    if (plan.tipo === 'limpiar') plan.porSalir--;
    plan.tSpawn = (plan.tipo === 'jefe' ? 3.2 : plan.ritmo) * (0.7 + Math.random() * 0.6);
  }
  if (plan.tipo === 'limpiar' && plan.porSalir <= 0 && nHost === 0) return etapaSuperada();
  if (plan.tipo === 'jefe' && !E.includes(plan.jefe)) return etapaSuperada();

  tCorazon -= dt;
  if (tCorazon <= 0){ tCorazon = 16 + Math.random() * 8; if (vida < J.vidaMax * .7){ const c = nuevo('corazon', Math.random() * 6.28, 0.25, 5); c.dura = 9; c.nace = 0; } }

  let peligro = false;
  for (const o of [...E]){
    if (!E.includes(o)) continue;
    const p = o.s.position, T = o.T, d = p.length(); o.t += dt;
    if (T.cura || T.caja){
      p.y += Math.sin(o.t * 3) * dt * 0.4; o.dura -= dt;
      if (J.iman && o.dura < 8.5) recoger(o); else if (o.dura <= 0) matar(o, false);
      continue;
    }
    if (o.nace > 0) o.nace -= dt;
    let vel = T.vel * (0.9 + dif * 0.1);
    if (T.carga && d < 6.5) vel *= 2.6;
    const frena = T.frena && d < T.frena;
    if (!frena) p.multiplyScalar(Math.max(0.01, (d - vel * dt) / d)); else p.applyAxisAngle(ejeY, (T.jefe ? 0.12 : 0.28) * dt);
    if (T.zig) p.applyAxisAngle(ejeY, Math.sin(o.t * 2.2) * 0.55 * dt);
    if (T.vuela) p.y += Math.sin(o.t * 5) * 1.3 * dt;
    if (T.salta) p.y = -0.22 * d + Math.abs(Math.sin(o.t * 4)) * 0.9;
    let op = 1;
    if (T.fantasma){ o.fade = (o.t % 3.4) > 2.4; if (o.fade) op = 0.22; }
    if (mut.oscuro && !T.bala) op = Math.min(op, Math.max(0.04, (9.5 - d) / 3));
    o.s.material.opacity = op;
    if (T.rayo && frena){
      o.tRayo += dt; if (o.tRayo > T.rayo - 0.8) peligro = true;
      if (o.tRayo >= T.rayo){ o.tRayo = 0; Au.sfx('rayo', panDe(p)); destello(0.3); herir(T.dano, true, p); if (estado !== 'juego') return; }
    }
    if (T.esquiva){
      const m = mira(o); o.tEsq -= dt;
      if (m && m.dentro) o.tMira += dt; else o.tMira = 0;
      if (o.tMira > 0.22 && o.tEsq <= 0){ o.tEsq = 1.6; o.tMira = 0; o.salto = 0.25; o.dirS = Math.random() < .5 ? -1 : 1; }
      if (o.salto > 0){ o.salto -= dt; p.applyAxisAngle(ejeY, o.dirS * 1.9 * dt); }
    }
    if (T.tira || T.jefe){
      o.tTiro -= dt;
      if (o.tTiro <= 0 && d > 3){
        const n = T.jefe ? 1 + o.fase : 1; o.tTiro = T.jefe ? 2.7 : T.tira;
        for (let k = 0; k < n; k++){ const f = nuevo('fuego', 0, 0, 1); f.nace = 0; f.s.position.copy(p).multiplyScalar(0.9).applyAxisAngle(ejeY, (k - (n - 1) / 2) * 0.16); }
        Au.sfx('fuego', panDe(p));
        pista('esquivar', hayGiro ? 'Cuando aparece ¡MOVETE!, dá un paso al costado o agachate: un movimiento brusco esquiva la bola de fuego.' : 'A las bolas de fuego se las puede bajar a tiros.');
      }
    }
    if (T.invoca){
      o.tInv -= dt;
      if (o.tInv <= 0 && nHost < tope + 2){ o.tInv = T.invoca; aparecer('diablillo', o).esbirro = T.jefe ? o : null; aparecer('arania', o).esbirro = T.jefe ? o : null; estallido(p, ['#b06cff', '#7bea5a'], 14, 320); Au.sfx('aparece', panDe(p)); }
    }
    if (T.jefe){
      const cortes = [0.66, 0.33];
      if (o.fase < 2 && o.vida / o.vmax < cortes[o.fase]){
        o.fase++; o.escudo = true; efecto('fx_onda', '✨', p, T.tam * 1.5); cartel('FASE ' + (o.fase + 1), 'ESCUDO ARRIBA', 'Matá a los esbirros para romperlo'); Au.sfx('jefe');
        for (let k = 0; k < 3 + o.fase; k++) aparecer(k % 2 ? 'kamikaze' : 'diablillo', o).esbirro = o;
      }
      if (o.escudo && !E.some(x => x.esbirro === o)){ o.escudo = false; numero(p, '¡SIN ESCUDO!', '#7bea5a', 22); Au.sfx('escudo'); }
    }
    if (o.golpe > 0){ o.golpe -= dt; o.s.material.color.setRGB(3, 3, 3); }
    else if (o.escudo) o.s.material.color.setRGB(0.75, 0.45, 1);
    else o.s.material.color.setRGB(o.base[0], o.base[1], o.base[2]);
    const k = T.tam * (1 + Math.sin(o.t * 6) * 0.04) * (T.rayo ? 1 + o.tRayo / T.rayo * 0.6 : 1) * (o.nace > 0 ? 1 - o.nace / 0.35 * 0.75 : 1) * (o.golpe > 0 ? 0.92 : 1);
    o.s.scale.set(k, k, 1);
    if (T.bala && d < 4.2) peligro = true;
    if (p.length() < 1.1){
      const dn = T.dano, esBala = !!T.bala, pos = p.clone();
      matar(o, false);
      if (T.kamikaze){ efecto('fx_explo', '💥', pos.clone().multiplyScalar(2), 3); Au.sfx('explo'); }
      herir(dn, esBala, pos); if (estado !== 'juego') return;
    }
  }
  $('movete').classList.toggle('on', peligro && hayGiro);

  for (const r of [...R]){
    r.t += dt; r.s.position.addScaledVector(r.dir, r.vel * dt);
    if (Math.random() < 0.6){ const q = aPantalla(r.s.position); if (q && q.on) PART.push({x:q.x, y:q.y, vx:(Math.random() - .5) * 40, vy:-30, t:0, dur:0.4, col:'rgba(255,220,180,.7)', r:4}); }
    const lejos = r.s.position.length() > 14 || r.t > 2;
    let toca = false; for (const o of E) if ((hostil(o) || o.T.bala) && o.s.position.distanceTo(r.s.position) < o.T.tam * 0.5 + 0.5){ toca = true; break; }
    if (lejos || toca){ const pos = r.s.position.clone(); scene.remove(r.s); R.splice(R.indexOf(r), 1); explotar(pos, r.radio, r.dano); }
  }
  for (const f of [...FX]){
    f.t += dt; const k = f.tam * (1 + f.t * 3);
    f.s.scale.set(k, k, 1); f.s.material.opacity = 1 - f.t / 0.35;
    if (f.t > 0.35){ scene.remove(f.s); f.s.material.dispose(); FX.splice(FX.indexOf(f), 1); }
  }
  // vida baja, latido y música según el peligro
  const baja = vida < J.vidaMax * 0.3 && !mut.unToque;
  $('vineta').classList.toggle('baja', baja);
  if (baja){ tLatido -= dt; if (tLatido <= 0){ tLatido = 0.9; Au.sfx('latido'); } }
  tMusica -= dt;
  if (tMusica <= 0){ tMusica = 0.5; const hayJefe = plan.jefe && E.includes(plan.jefe); Au.musica(hayJefe ? 3 : baja ? Math.max(2, Math.min(3, nHost)) : nHost === 0 ? 0 : nHost <= 2 ? 1 : nHost <= 5 ? 2 : 3, hayJefe); }
  pintarHud(dt);
}

// ================= HUD =================
let tCartel;
function cartel(kicker, titulo, sub){
  const c = $('cartel');
  c.innerHTML = (kicker ? '<small>' + kicker + '</small>' : '') + '<b>' + titulo + '</b>' + (sub ? '<span>' + sub + '</span>' : '');
  c.classList.remove('on'); void c.offsetWidth; c.classList.add('on');
}
let tPista = null, colaPista = [];
function pista(id, txt){
  if (vistas[id] || estado !== 'juego') return;
  vistas[id] = 1; guardar('infierno_pistas', vistas); colaPista.push(txt);
  if (!tPista) sigPista();
}
function sigPista(){
  const p = $('pista'), txt = colaPista.shift();
  if (!txt){ p.classList.remove('on'); tPista = null; return; }
  p.textContent = txt; p.classList.add('on'); tPista = setTimeout(() => { p.classList.remove('on'); tPista = setTimeout(sigPista, 400); }, 5200);
}
const hud = {};
function poner(id, clave, valor, fn){ if (hud[clave] === valor) return; hud[clave] = valor; fn($(id), valor); }
function pintarHud(dt){
  // puntaje que "cuenta"
  if (puntosVis !== puntos){ puntosVis += Math.ceil((puntos - puntosVis) * Math.min(1, dt * 10)) || (puntos - puntosVis); if (Math.abs(puntos - puntosVis) < 2) puntosVis = puntos; }
  poner('puntos', 'pts', puntosVis, (e, v) => e.textContent = v);
  const pv = Math.max(0, Math.round(100 * vida / J.vidaMax));
  poner('vidaFill', 'vida', pv, (e, v) => { e.style.width = v + '%'; $('vidaGhost').style.width = v + '%'; });
  poner('vidaNum', 'vidaN', Math.max(0, Math.ceil(vida)), (e, v) => e.textContent = v);
  poner('escudoIco', 'esc', J.escudo ? (J.escudoListo ? 'ESCUDO ✓' : 'ESCUDO ' + Math.ceil(J.tEscudo)) : '', (e, v) => e.textContent = v);
  const mult = Math.min(5, 1 + Math.floor(combo / 4));
  poner('combo', 'combo', combo > 1 ? '×' + mult + ' · ' + combo : '', (e, v) => e.textContent = v);
  $('comboFill').style.width = (tCombo > 0 ? tCombo / 2.6 * 100 : 0) + '%';
  let obj = '', prog = 0;
  if (plan.tipo === 'limpiar'){ const quedan = plan.porSalir + nHost; obj = 'Quedan ' + quedan; prog = plan.total ? 1 - quedan / plan.total : 0; }
  else if (plan.tipo === 'aguantar'){ const s = Math.max(0, Math.ceil(plan.tiempo)); obj = 'Aguantá ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); prog = 1 - plan.tiempo / plan.tTotal; }
  else { obj = 'Bajá al jefe'; prog = plan.jefe && E.includes(plan.jefe) ? 1 - plan.jefe.vida / plan.jefe.vmax : 1; }
  if (mut.reloj){ const s = Math.max(0, Math.ceil(tReloj)); obj = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + ' · ' + obj; }
  poner('objetivo', 'obj', obj, (e, v) => e.textContent = v);
  poner('objFill', 'prog', Math.round(clamp(prog, 0, 1) * 100), (e, v) => e.style.width = v + '%');
  poner('etapaTit', 'etapa', modo === 'campana' ? 'NIVEL ' + (nivel + 1) : 'OLEADA ' + oleada, (e, v) => e.textContent = v);
  const j = plan.jefe && E.includes(plan.jefe) ? plan.jefe : null;
  poner('jefe', 'jefeOn', !!j, (e, v) => e.hidden = !v);
  if (j){ poner('jefeNom', 'jefeNom', (j.T.nom || 'JEFE') + (j.escudo ? ' · ESCUDO' : ''), (e, v) => e.textContent = v); poner('jefeFill', 'jefeV', Math.max(0, Math.round(100 * j.vida / j.vmax)), (e, v) => e.style.width = v + '%'); }
}
function pintarBalas(){
  const A = ARMAS[arma], b = $('recargar');
  $('nBalas').textContent = recargando > 0 ? '···' : mag[arma];
  $('nRes').textContent = A.res === undefined ? '∞' : '+ ' + res[arma];
  $('recTxt').textContent = recargando > 0 ? 'CARGANDO' : 'RECARGAR';
  b.style.setProperty('--c', A.col);
  if (recargando <= 0) b.style.setProperty('--p', mag[arma] / magMax(arma));
  b.classList.toggle('poca', recargando <= 0 && mag[arma] <= Math.max(1, magMax(arma) * 0.25) && mag[arma] < magMax(arma));
}
function pintarArmas(){
  const c = $('armas'); c.innerHTML = '';
  for (const a of ORDEN_ARMAS){
    if (!armasOn.includes(a)) continue;
    const b = document.createElement('button'); b.className = 'bArma' + (a === arma ? ' sel' : '') + (ARMAS[a].res !== undefined && res[a] + mag[a] <= 0 ? ' vacia' : '');
    b.style.setProperty('--c', ARMAS[a].col); b.innerHTML = ICO[a]; b.setAttribute('aria-label', ARMAS[a].n);
    b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); elegirArma(a); });
    c.appendChild(b);
  }
  const gbtn = $('bGranada'); gbtn.innerHTML = ICO.granada + '<u>' + granadas + '</u>'; gbtn.classList.toggle('vacia', granadas <= 0);
}
function pintarArmaVista(){
  const c = ARMAS[arma].col;
  const metal = '<defs><linearGradient id="mt" x1="0" x2="1"><stop offset="0" stop-color="#2a2430"/><stop offset=".45" stop-color="#8e839a"/><stop offset="1" stop-color="#231d28"/></linearGradient><linearGradient id="ac" x1="0" x2="1"><stop offset="0" stop-color="' + c + '"/><stop offset="1" stop-color="#12060d"/></linearGradient></defs>';
  const F = {
    pistola:'<path d="M78 40h44l7 120H71z" fill="url(#mt)" stroke="#12060d" stroke-width="4"/><rect x="92" y="28" width="16" height="16" rx="3" fill="#12060d"/><path d="M84 60h32l3 60H81z" fill="url(#ac)" opacity=".9"/><path d="M62 156h76l12 90H50z" fill="#1c1420" stroke="#12060d" stroke-width="4"/><circle cx="100" cy="52" r="6" fill="#12060d"/>',
    escopeta:'<rect x="66" y="6" width="30" height="170" rx="12" fill="url(#mt)" stroke="#12060d" stroke-width="4"/><rect x="104" y="6" width="30" height="170" rx="12" fill="url(#mt)" stroke="#12060d" stroke-width="4"/><circle cx="81" cy="18" r="8" fill="#12060d"/><circle cx="119" cy="18" r="8" fill="#12060d"/><rect x="56" y="118" width="88" height="46" rx="10" fill="url(#ac)" stroke="#12060d" stroke-width="4"/><path d="M52 172h96l14 74H38z" fill="#1c1420" stroke="#12060d" stroke-width="4"/>',
    ametralladora:'<rect x="88" y="0" width="24" height="120" rx="8" fill="url(#mt)" stroke="#12060d" stroke-width="4"/><circle cx="100" cy="10" r="6" fill="#12060d"/><g fill="#12060d"><rect x="94" y="34" width="12" height="6" rx="3"/><rect x="94" y="50" width="12" height="6" rx="3"/><rect x="94" y="66" width="12" height="6" rx="3"/><rect x="94" y="82" width="12" height="6" rx="3"/></g><rect x="60" y="108" width="80" height="70" rx="10" fill="url(#ac)" stroke="#12060d" stroke-width="4"/><rect x="140" y="124" width="34" height="46" rx="6" fill="url(#mt)" stroke="#12060d" stroke-width="4"/><path d="M54 174h92l14 72H40z" fill="#1c1420" stroke="#12060d" stroke-width="4"/>',
    cohetes:'<rect x="52" y="0" width="96" height="200" rx="26" fill="url(#mt)" stroke="#12060d" stroke-width="4"/><ellipse cx="100" cy="24" rx="34" ry="18" fill="#12060d"/><rect x="52" y="96" width="96" height="26" fill="url(#ac)" stroke="#12060d" stroke-width="4"/><rect x="150" y="60" width="16" height="40" rx="4" fill="#1c1420" stroke="#12060d" stroke-width="4"/><path d="M60 196h80l12 50H48z" fill="#1c1420" stroke="#12060d" stroke-width="4"/>'
  };
  $('arma').classList.toggle('conArte', !!ARTE['arma_' + arma]);
  $('arma').innerHTML = ARTE['arma_' + arma] ? '<img src="arte/' + ARTE['arma_' + arma] + '" style="width:100%;display:block" alt="">' + (ARTE.fx_fogon ? '<img id="fogon" src="arte/' + ARTE.fx_fogon + '" alt="">' : '') : '<svg viewBox="0 0 200 240" style="width:100%">' + metal + F[arma] + '</svg>';
}
function pintarTodo(){ for (const k in hud) delete hud[k]; pintarArmas(); pintarBalas(); pintarArmaVista(); nHost = 0; pintarHud(0.016); }

let tAnt = 0;
function cuadro(t){
  requestAnimationFrame(cuadro);
  let dt = Math.min(0.05, (t - tAnt) / 1000 || 0); tAnt = t;
  const real = dt;
  if (lento > 0){ lento -= real; dt *= 0.3; }
  orientar(); camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
  for (const P of portales){ P.s.material.rotation += real * 1.5; if (P.pulso > 0) P.pulso -= real * 2.5; const k = 3 * (1 + Math.max(0, P.pulso || 0) * 0.45); P.s.scale.set(k, k, 1); }
  if (estado === 'juego' && !document.hidden) paso(dt);
  // retroceso del arma y temblor
  kickY *= Math.pow(0.0006, real); kickA *= Math.pow(0.0006, real);
  const rec = recargando > 0 ? Math.sin(clamp(1 - recargando / recTotal, 0, 1) * Math.PI) * 70 : 0;
  $('arma').style.transform = 'translateY(' + (kickY + rec).toFixed(1) + 'px) rotate(' + (kickA + rec * 0.12).toFixed(2) + 'deg)';
  if (tiembla > 0.02){ tiembla *= Math.pow(0.002, real); const a = tiembla * 9; $('mundo').style.transform = 'translate(' + ((Math.random() - .5) * a).toFixed(1) + 'px,' + ((Math.random() - .5) * a).toFixed(1) + 'px)'; }
  else if (tiembla){ tiembla = 0; $('mundo').style.transform = ''; }
  renderer.render(scene, camera);
  dibujarCapa(real);
}

// ================= sensores y toques =================
let ori = null, hayGiro = false, yawM = 0, pitchM = 0, yawOff = 0;
const qOff = new THREE.Quaternion(), ejeYc = new THREE.Vector3(0, 1, 0);
const zee = new THREE.Vector3(0, 0, 1), eu = new THREE.Euler(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5));
function onOri(e){ if (e.alpha === null && e.beta === null) return; ori = e; hayGiro = true; }
function onMov(e){ const a = e.acceleration; if (!a || a.x === null) return; if (Math.hypot(a.x, a.y, a.z) > 4.5) tEsquive = performance.now(); }
function orientar(){
  if (hayGiro && ori){
    const K = Math.PI / 180, ang = (screen.orientation ? screen.orientation.angle : (window.orientation || 0)) * K;
    eu.set((ori.beta || 0) * K, (ori.alpha || 0) * K, -(ori.gamma || 0) * K, 'YXZ');
    camera.quaternion.setFromEuler(eu).multiply(q1).multiply(q0.setFromAxisAngle(zee, -ang));
    camera.quaternion.premultiply(qOff.setFromAxisAngle(ejeYc, yawOff));
  } else { eu.set(pitchM, yawM, 0, 'YXZ'); camera.quaternion.setFromEuler(eu); }
}
let px = 0, py = 0, movido = 0, abajo = false;
const tap = $('tap');
tap.addEventListener('pointerdown', e => { e.preventDefault(); abajo = true; px = e.clientX; py = e.clientY; movido = 0; if (hayGiro){ disparando = true; gatillo(); } });
tap.addEventListener('pointermove', e => {
  if (!abajo) return;
  const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY; movido += Math.abs(dx) + Math.abs(dy);
  if (hayGiro){ yawOff += dx * 0.006; return; }
  yawM += dx * 0.005; pitchM = clamp(pitchM + dy * 0.005, -1.3, 1.3);
});
tap.addEventListener('pointerup', () => { if (abajo && !hayGiro && movido < 10) gatillo(); abajo = false; disparando = false; });
tap.addEventListener('pointercancel', () => { abajo = false; disparando = false; });
document.addEventListener('touchmove', e => { if (estado === 'juego' || estado === 'calibra') e.preventDefault(); }, {passive:false});
document.addEventListener('gesturestart', e => e.preventDefault());
$('recargar').addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); recargar(); });
$('bGranada').addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); granada(); });
let despierto = null;
function pedirDespierto(){ try { if (navigator.wakeLock && !despierto) navigator.wakeLock.request('screen').then(w => { despierto = w; w.addEventListener('release', () => despierto = null); }).catch(() => {}); } catch(e){} }
document.addEventListener('visibilitychange', () => { if (!document.hidden && estado === 'juego') pedirDespierto(); if (document.hidden && estado === 'juego') pausar(); });

// ================= permisos, portales y menú =================
let listo = false, despues = null;
let permPend = null, sensorNo = false;
// Hay que pedir el permiso de movimiento PRIMERO y sin nada antes en el toque: si no, iPhone no muestra el cartel
function pedirSensor(){
  try {
    if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission){
      const p = DeviceOrientationEvent.requestPermission().catch(() => 'denied');
      if (typeof DeviceMotionEvent !== 'undefined' && DeviceMotionEvent.requestPermission) DeviceMotionEvent.requestPermission().catch(() => {});
      return p;
    }
  } catch(e){ return Promise.resolve('denied'); }
  return Promise.resolve('granted');
}
function escucharSensor(){ removeEventListener('deviceorientation', onOri); removeEventListener('devicemotion', onMov); addEventListener('deviceorientation', onOri); addEventListener('devicemotion', onMov); }
function vigilarSensor(){
  setTimeout(() => {
    if (hayGiro || sensorNo || estado !== 'juego') return;
    if (!('ontouchstart' in window)) return;           // compu: se juega con el dedo/mouse
    estado === 'juego' && pausaSensor();
  }, 1800);
}
function pausaSensor(){ estado = 'pausa'; disparando = false; Au.musica(0); $('sensorTxt').textContent = 'El juego no está recibiendo el movimiento del celular. Tocá el botón y elegí «Permitir».'; $('sensorBox').hidden = false; }
function cerrarSensor(){ $('sensorBox').hidden = true; if (estado === 'pausa'){ estado = 'juego'; Au.iniciar(); pedirDespierto(); } }
$('bSensor').addEventListener('click', () => {
  pedirSensor().then(r => {
    escucharSensor();
    if (r !== 'granted'){ $('sensorTxt').textContent = 'El iPhone tiene bloqueado el movimiento para este juego. Cerralo del todo (deslizalo hacia arriba en el selector de apps), abrilo de nuevo y, cuando pregunte, tocá «Permitir».'; return; }
    setTimeout(() => { if (hayGiro) cerrarSensor(); else $('sensorTxt').textContent = 'Todavía no llega el movimiento. Cerrá el juego del todo, abrilo de nuevo y tocá «Permitir».'; }, 700);
  });
});
$('bSensorNo').addEventListener('click', () => { sensorNo = true; cerrarSensor(); });
function calibrar(luego){
  despues = luego; estado = 'calibra';
  for (const P of portales) scene.remove(P.s); portales = [];
  for (const id of ['menu', 'desafios']) $(id).hidden = true; $('calibra').hidden = false; txtCal();
}
function txtCal(){
  $('calTxt').innerHTML = portales.length
    ? '<b>' + portales.length + ' de 4 portales.</b> Marcá otro o tocá LISTO.'
    : '<b>¿Por dónde entran?</b> Apuntá con la mira a una puerta, ventana o pasillo y tocá MARCAR (hasta 4). Si tocás LISTO sin marcar, salen por cualquier lado.';
  $('calMarcar').hidden = portales.length >= 4;
}
$('calMarcar').addEventListener('click', () => {
  camera.getWorldDirection(adelante);
  const az = Math.atan2(adelante.x, -adelante.z), elev = clamp(Math.asin(adelante.y), -0.25, 0.6);
  const s = sprite(texPortal(), 3); s.position.set(Math.sin(az) * 14 * Math.cos(elev), Math.sin(elev) * 14, -Math.cos(az) * 14 * Math.cos(elev)); scene.add(s);
  portales.push({az, elev, s, pulso:1}); Au.sfx('uiOk'); destello(0.15); txtCal();
});
$('calListo').addEventListener('click', () => { Au.sfx('ui'); $('calibra').hidden = true; estado = 'menu'; const f = despues; despues = null; f ? f() : alMenu(); });
function entrar(m, des){
  if (!listo){ listo = true; permPend = pedirSensor(); escucharSensor(); }   // primero, antes del sonido
  Au.iniciar(); Au.sfx('uiOk'); $('desafios').hidden = true;
  empezar(m, des); vigilarSensor();
}
function pausar(){ if (estado !== 'juego') return; estado = 'pausa'; disparando = false; Au.musica(0); $('pausa').hidden = false; $('bSeguir').hidden = false; $('bSalir').textContent = 'Salir al menú'; $('pausaTit').textContent = 'PAUSA'; }
$('bCamp').addEventListener('click', () => entrar('campana'));
$('bSuperv').addEventListener('click', () => entrar('supervivencia'));

$('bDes').addEventListener('click', () => {
  Au.iniciar(); Au.sfx('ui');
  const c = $('listaDes'); c.innerHTML = '';
  DESAFIOS.forEach(D => {
    const b = document.createElement('button'); b.className = 'carta'; b.style.setProperty('--c', D.c); b.style.flex = '1 1 240px'; b.style.maxWidth = '360px';
    b.innerHTML = '<span class="em">' + icoHTML(D.ico, D.e) + '</span><span><em>RÉCORD ' + leer('infierno_des_' + D.id, 0) + '</em><b>' + D.n + '</b><small>' + D.d + '</small></span>';
    b.onclick = () => entrar('supervivencia', D); c.appendChild(b);
  });
  $('menu').hidden = true; $('desafios').hidden = false;
});
$('bDesVolver').addEventListener('click', () => { Au.sfx('ui'); alMenu(); });
$('bReset').addEventListener('click', () => { Au.sfx('ui'); camp = {nivel:0, mejoras:[]}; guardar('infierno_camp', camp); alMenu(); });
$('bOtra').addEventListener('click', () => { Au.iniciar(); Au.sfx('uiOk'); camp = leer('infierno_camp', {nivel:0, mejoras:[]}); empezar(modo, desafio); });
$('bMenu').addEventListener('click', () => { Au.sfx('ui'); alMenu(); });
$('pausaBtn').addEventListener('pointerdown', e => { e.stopPropagation(); Au.sfx('ui'); pausar(); });
$('bSeguir').addEventListener('click', () => { $('pausa').hidden = true; if (estado === 'pausa'){ estado = 'juego'; Au.iniciar(); pedirDespierto(); } else alMenu(); });
$('bSalir').addEventListener('click', () => { Au.sfx('ui'); alMenu(); });
const enApp = (navigator.standalone === true) || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;
const esIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const esAndroid = /Android/.test(navigator.userAgent);
const enAppAjena = /FBAN|FBAV|Instagram|WhatsApp|Line\/|; wv\)|GSA\//.test(navigator.userAgent);
$('bInstalar').hidden = enApp;
let avisoInst = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); avisoInst = e; });
function pasosInstalar(){
  const ios = '<div class="paso"><b>1</b><span>Abrí este link en <b>Safari</b> (si estás en WhatsApp o Instagram, tocá los tres puntos o la brújula y elegí <i>Abrir en Safari</i>).</span></div><div class="paso"><b>2</b><span>Tocá <b>Compartir</b> (el cuadrado con la flecha para arriba).</span></div><div class="paso"><b>3</b><span>Bajá y tocá <b>Agregar a inicio</b>. Si no aparece, está al final en <i>Editar acciones</i>.</span></div><div class="paso"><b>4</b><span>Abrí el juego desde el ícono nuevo: va a pantalla completa.</span></div>';
  const and = '<div class="paso"><b>1</b><span>Abrí este link en <b>Chrome</b> (si estás en WhatsApp o Instagram, tocá los tres puntos y elegí <i>Abrir en Chrome</i>).</span></div><div class="paso"><b>2</b><span>Tocá el menú de los <b>tres puntos</b> arriba a la derecha.</span></div><div class="paso"><b>3</b><span>Tocá <b>Agregar a la pantalla principal</b> (o <i>Instalar app</i>) y confirmá.</span></div><div class="paso"><b>4</b><span>Abrí el juego desde el ícono nuevo: va a pantalla completa.</span></div>';
  $('instSO').innerHTML = (esAndroid ? '' : '<h3>iPhone</h3>' + ios) + (esIOS ? '' : '<h3>Android</h3>' + and);
  $('instAjena').hidden = !enAppAjena;
  $('bInstDirecto').hidden = !avisoInst;
}
$('bInstalar').addEventListener('click', () => { Au.sfx('ui'); pasosInstalar(); $('menu').hidden = true; $('instalar').hidden = false; });
$('bInstVolver').addEventListener('click', () => { Au.sfx('ui'); alMenu(); });
$('bInstDirecto').addEventListener('click', async () => { if (!avisoInst) return; avisoInst.prompt(); try { await avisoInst.userChoice; } catch(e){} avisoInst = null; alMenu(); });
$('bAjustes').addEventListener('click', () => { Au.iniciar(); Au.sfx('ui'); $('menu').hidden = true; $('pausa').hidden = false; $('bSeguir').hidden = true; $('bSalir').textContent = 'Volver'; $('pausaTit').textContent = 'AJUSTES'; });
$('aMus').addEventListener('input', e => { aj.mus = +e.target.value; aplicarAjustes(); });
$('aSfx').addEventListener('input', e => { aj.sfx = +e.target.value; aplicarAjustes(); });
$('aSfx').addEventListener('change', () => Au.sfx('pistola'));
$('aZurdo').addEventListener('click', () => { aj.zurdo = !aj.zurdo; aplicarAjustes(); Au.sfx('ui'); });
for (const id of ['brasas', 'brasas2']){
  const b = $(id); let h = '';
  for (let i = 0; i < 16; i++) h += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;--dx:' + ((Math.random() - .5) * 120).toFixed(0) + 'px;animation-duration:' + (5 + Math.random() * 7).toFixed(1) + 's;animation-delay:-' + (Math.random() * 10).toFixed(1) + 's;opacity:' + (0.4 + Math.random() * 0.6).toFixed(2) + '"></i>';
  b.innerHTML = h;
}

medir(); aplicarMejoras(); aplicarAjustes(); pintarArmaVista(); alMenu();
requestAnimationFrame(cuadro);

window.__juego = {get E(){ return E; }, get estado(){ return estado; }, get vida(){ return vida; }, set vida(v){ vida = v; }, get puntos(){ return puntos; }, get plan(){ return plan; },
  get nivel(){ return nivel; }, get oleada(){ return oleada; }, get armasOn(){ return armasOn; }, get mag(){ return mag; }, get mejoras(){ return mejoras; }, get R(){ return R; },
  gatillo, granada, elegirArma, danar, camera, VERSION, get J(){ return J; }, get mut(){ return mut; }, set tReloj(v){ tReloj = v; }};
