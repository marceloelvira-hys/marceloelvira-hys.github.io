/* Pullmen · Inducción en seguridad · página (08/12/2026) */
(function () {
  'use strict';
  var CFG = window.PORTAL_CFG || {}, DEMO = !CFG.backend, $app = document.getElementById('app');
  var S = { tk: null, yo: null, prog: null, reglas: null, vista: 'login', admin: { tab: 'personas', q: '', f: '' } };
  /* ---------- almacenamiento local, siempre con resguardo en memoria ---------- */
  var MEM = {};
  function lsGet(k) { try { var v = localStorage.getItem(k); if (v != null) return v; } catch (e) { } return MEM[k] == null ? null : MEM[k]; }
  function lsSet(k, v) { MEM[k] = v; try { localStorage.setItem(k, v); } catch (e) { } }
  function lsDel(k) { delete MEM[k]; try { localStorage.removeItem(k); } catch (e) { } }
  /* ---------- servidor: real (Apps Script) o demostración (en este navegador) ---------- */
  var DKEY = 'pullmen-demo-v1', demoDB = null;
  function demoStore() {
    if (!demoDB) { try { demoDB = JSON.parse(lsGet(DKEY) || 'null'); } catch (e) { demoDB = null; } if (!demoDB) demoDB = sembrar(); }
    function g() { lsSet(DKEY, JSON.stringify(demoDB)); }
    return {
      leer: function (t) { return (demoDB[t] || []).map(function (r) { var o = {}; for (var k in r) o[k] = r[k]; return o; }); },
      agregar: function (t, o) { (demoDB[t] = demoDB[t] || []).push(o); g(); },
      actualizar: function (t, k, v, c) { (demoDB[t] || []).forEach(function (r) { if (String(r[k]) === String(v)) for (var x in c) r[x] = c[x]; }); g(); },
      borrar: function (t, k, v) { demoDB[t] = (demoDB[t] || []).filter(function (r) { return String(r[k]) !== String(v); }); g(); }
    };
  }
  var DEMOS = [['10000001', 'demo-admin', 'Administrador general', 'admin', 'Usuario', 'De prueba A', 'propio', []], ['10000002', 'demo-rrhh', 'RR. HH. de Pullmen', 'rrhh', 'Usuario', 'De prueba B', 'propio', []],
  ['10000003', 'demo-1234', 'Trabajador eventual', 'trabajador', 'Trabajador', 'De prueba C', 'eventual', ['m2', 'm3']], ['10000004', 'demo-1234', 'Trabajador propio', 'trabajador', 'Trabajador', 'De prueba D', 'propio', ['m1']]];
  function sembrar() {
    var db = { usuarios: [], sesiones: [], vistos: [], intentos: [], repasos: [] };
    DEMOS.forEach(function (d, i) { db.usuarios.push({ dni: d[0], nombre: d[4], apellido: d[5], rol: d[3], tipo: d[6], modulos: JSON.stringify(d[7]), destino: '', activo: 'SI', salt: 's' + i, clave_hash: PORTAL.sha256('s' + i + ':' + d[1]), debe_cambiar: 'NO', fallos: 0, bloqueado_hasta: '', alta_fecha: new Date().toISOString(), alta_por: 'demo', ultimo_ingreso: '' }); });
    return db;
  }
  function api(req) {
    if (S.tk) req.token = S.tk;
    espera(1);
    return api0(req).then(function (r) { espera(-1); return r; }, function (x) { espera(-1); throw x; });
  }
  var nEsp = 0; function espera(d) { nEsp = Math.max(0, nEsp + d); document.body.classList.toggle('esperando', nEsp > 0); }
  function api0(req) {
    if (DEMO) return new Promise(function (ok) { setTimeout(function () { ok(PORTAL.handle(demoStore(), req)); }, 120); });
    return fetch(CFG.backend, { method: 'POST', body: JSON.stringify(req), redirect: 'follow' }).then(function (r) { return r.json(); }).catch(function () { return { ok: false, error: 'red', mensaje: 'No se pudo conectar. Revise la conexión y vuelva a intentar.' }; });
  }
  /* ---------- utilidades ---------- */
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fecha(iso, hora) { if (!iso) return ''; var d = new Date(iso); if (isNaN(d)) return ''; function p(n) { return (n < 10 ? '0' : '') + n; } return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() + (hora ? ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) : ''); }
  function dni(s) { return String(s).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  var tT; function toast(m) { var t = document.querySelector('.toast'); if (t) t.remove(); t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.appendChild(t); clearTimeout(tT); tT = setTimeout(function () { t.remove(); }, 3600); }
  function copiar(txt, aviso) {
    function plan() { var ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (x) { } ta.remove(); toast(ok ? aviso : 'No se pudo copiar: seleccione el texto a mano.'); }
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { toast(aviso); }, plan); else plan(); } catch (x) { plan(); }
  }
  function top(claro) {
    return '<div class="top noprint"><img src="assets/logo.png" alt="Pullmen"><div class="sp"></div>' + (S.yo ? '<div class="who"><b>' + e(S.yo.nombre + ' ' + S.yo.apellido) + '</b>' + (S.yo.rol === 'admin' ? 'Administrador general' : S.yo.rol === 'rrhh' ? 'RR. HH.' : 'DNI ' + dni(S.yo.dni)) + '</div><button class="pill" data-a="salir">Salir</button>' : '') + '</div>';
  }
  function pinta(html, claro) { $app.className = claro ? 'light' : 'dark'; $app.innerHTML = html; window.scrollTo(0, 0); }
  function cargando() { pinta('<div class="wrap"><div class="load">Cargando…</div></div>'); }
  function falla(r) { if (r && (r.error === 'sesion')) { cerrar(); toast(r.mensaje); return true; } if (r && r.error === 'cambiar') { vCambiar(true); return true; } return false; }
  function cerrar() { S.tk = null; S.yo = null; S.prog = null; lsDel('pullmen-tk'); vLogin(); }
  /* ---------- ingreso ---------- */
  function vLogin(msg) {
    S.vista = 'login';
    pinta('<div class="wrap login"><img class="lg" src="assets/logo.png" alt="Pullmen"><div class="k" style="text-align:center">Seguridad e higiene</div><h1>Inducción en seguridad</h1><p class="sub">Ingrese con su número de DNI y su clave.</p>' +
      '<form class="card" data-f="login"><label for="d">Número de DNI</label><input id="d" type="tel" inputmode="numeric" autocomplete="username" placeholder="Sin puntos" required>' +
      '<label for="c">Clave</label><input id="c" type="password" autocomplete="current-password" required>' + (msg ? '<div class="err">' + e(msg) + '</div>' : '') +
      '<div style="margin-top:18px"><button class="btn">Ingresar</button></div><p class="mut" style="margin:14px 0 0;text-align:center;color:#5A6B7B">Si olvidó la clave, debe pedir una nueva a Recursos Humanos de Pullmen.</p></form>' +
      (DEMO ? '<div class="demo"><b>Versión de prueba.</b> Los datos quedan sólo en este navegador. Toque un usuario para completar el ingreso:<div class="ds">' + DEMOS.map(function (d) { return '<button type="button" data-a="demo" data-d="' + d[0] + '" data-c="' + d[1] + '">' + d[2] + '</button>'; }).join('') + '</div><div style="margin-top:10px"><button type="button" data-a="demo-reset">Borrar los datos de prueba</button></div></div>' : '') +
      '<p class="mut" style="text-align:center;margin-top:22px;font-size:12px">Pullmen Servicios Empresarios S.A. · Contenido: Lic. Marcelo Elvira · Lic. en Higiene y Seguridad</p></div>');
  }
  function entrar(d, c) {
    api({ accion: 'login', dni: d, clave: c }).then(function (r) {
      if (!r.ok) return vLogin(r.mensaje);
      S.tk = r.token; S.yo = r.usuario; lsSet('pullmen-tk', r.token);
      if (r.usuario.debe_cambiar) vCambiar(true); else inicio();
    });
  }
  function vCambiar(obl, msg) {
    S.vista = 'cambiar';
    pinta('<div class="wrap">' + top() + '<div class="card" style="margin-top:20px"><h2>' + (obl ? 'Elija su clave' : 'Cambiar la clave') + '</h2><p class="mut" style="color:#5A6B7B">' + (obl ? 'La clave que recibió es provisoria. Antes de continuar se debe elegir una clave propia.' : '') + ' Debe tener 6 caracteres o más.</p>' +
      '<form data-f="cambiar"><label for="n1">Clave nueva</label><input id="n1" type="password" autocomplete="new-password" minlength="6" required><label for="n2">Repetir la clave nueva</label><input id="n2" type="password" autocomplete="new-password" minlength="6" required>' +
      (msg ? '<div class="err">' + e(msg) + '</div>' : '') + '<div class="row" style="margin-top:18px">' + (obl ? '' : '<button type="button" class="btn sec" data-a="inicio" style="color:#0B2238;border-color:#D8E0E8">Volver</button>') + '<button class="btn">Guardar</button></div></form></div></div>');
  }
  function inicio() {
    cargando();
    api({ accion: 'yo' }).then(function (r) {
      if (falla(r)) return; if (!r.ok) return vLogin(r.mensaje);
      S.yo = r.usuario; S.prog = r.progreso; S.reglas = r.reglas;
      if (S.yo.rol === 'trabajador') vCamino(); else vAdmin();
    });
  }
  /* ---------- trabajador: portada con el camino ---------- */
  function pasos() {
    var p = S.prog, out = p.videos.map(function (v, i) { return { k: 'video', id: v.id, t: v.t, s: i === 0 ? 'Video 1 · para todos' : 'Video ' + (i + 1) + ' · ' + v.s, d: v.d + ' min', img: 'p/' + v.id + '.jpg', done: !!v.visto }; });
    out.push({ k: 'repaso', t: 'Repaso', s: 'Preguntas', d: S.reglas.por_intento + ' preguntas · se aprueba con ' + S.reglas.para_aprobar, img: 'assets/camino-3.webp', done: !!p.aprobado });
    out.push({ k: 'constancia', t: 'Constancia', s: 'Para firmar', d: 'Se imprime y se firma', img: 'assets/camino-4.webp', done: false, fin: true });
    var libre = true; out.forEach(function (s) { s.est = s.done ? 'done' : libre ? 'next' : 'lock'; if (!s.done) libre = false; });
    if (p.aprobado) out[out.length - 1].est = 'next';
    return out;
  }
  var COL = ['#7FD3DB', '#FFA98F', '#C3B1FF', '#FFB3D1', '#9FE6B0', '#FFC28A'];
  function vCamino() {
    S.vista = 'camino';
    var ps = pasos(), cuenta = ps.filter(function (s) { return !s.fin; }), hechos = cuenta.filter(function (s) { return s.done; }).length, pct = Math.round(hechos * 100 / cuenta.length), C = 2 * Math.PI * 44, sig = ps.filter(function (s) { return s.est === 'next'; })[0];
    var H = 132, alto = ps.length * H + 90;
    pinta('<div class="wrap">' + top() + '<div class="hero"><div class="ring"><svg width="104" height="104" viewBox="0 0 104 104"><circle cx="52" cy="52" r="44" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="10"/><circle cx="52" cy="52" r="44" fill="none" stroke="' + (pct === 100 ? '#9FE6B0' : '#7FD3DB') + '" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + (C * (1 - pct / 100)) + '"/></svg><b>' + pct + '%</b></div>' +
      '<div style="position:relative"><div class="k">Inducción en seguridad</div><h1>' + (pct === 100 ? 'Inducción completa' : 'Hola, ' + e(S.yo.nombre)) + '</h1><p>' + (pct === 100 ? 'Debe imprimir la constancia y firmarla.' : hechos + ' de ' + cuenta.length + ' pasos completos. ' + (sig ? 'Sigue: ' + e(sig.t) + '.' : '')) + '</p></div></div>' +
      '<div class="sech"><h2>Su camino</h2><span>' + (S.yo.tipo === 'propio' ? 'Personal propio' : 'Personal eventual') + '</span></div>' +
      '<div class="cam" id="cam" style="height:' + alto + 'px">' + ps.map(function (s, i) {
        return '<div class="st ' + s.est + (i % 2 ? ' r' : '') + '" style="top:' + (i * H) + 'px;--c:' + COL[i % COL.length] + '"><button class="nd" data-a="paso" data-i="' + i + '" aria-label="' + e(s.t) + '" style="background-image:url(' + s.img + ')"><span class="bdg">' + (s.est === 'done' ? '✓' : s.est === 'lock' ? '🔒' : (i + 1)) + '</span></button><div class="stx"><small>' + e(s.s) + '</small><b>' + e(s.t) + '</b><i>' + e(s.d) + '</i>' + (s.est === 'next' ? '<br><em>' + (s.k === 'video' ? 'Ver ahora' : s.k === 'repaso' ? 'Hacer el repaso' : 'Abrir') + '</em>' : '') + '</div></div>';
      }).join('') + '<div class="fin' + (S.prog.aprobado ? ' ok' : '') + '" style="top:' + (ps.length * H + 14) + 'px"><div>' + (S.prog.aprobado ? '✓ ' : '') + 'Listo para el primer día de trabajo</div></div></div>' +
      '<div style="margin-top:26px;text-align:center"><button class="pill" data-a="cambiar">Cambiar la clave</button></div></div>');
    S._pasos = ps; trazar(ps, H);
  }
  function trazar(ps, H) {
    var cam = document.getElementById('cam'); if (!cam) return; var old = cam.querySelector('svg'); if (old) old.remove();
    var W = cam.clientWidth, pts = ps.map(function (s, i) { return [i % 2 ? W - 46 : 46, i * H + 46]; }); pts.push([W / 2, ps.length * H + 14]);
    var svg = '<svg width="' + W + '" height="' + (ps.length * H + 90) + '">';
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], hecho = ps[i].done || (ps[i].fin && S.prog.aprobado && false), m = (b[1] - a[1]) * .55;
      svg += '<path d="M' + a[0] + ' ' + a[1] + ' C' + a[0] + ' ' + (a[1] + m) + ' ' + b[0] + ' ' + (b[1] - m) + ' ' + b[0] + ' ' + b[1] + '" fill="none" stroke="' + (hecho ? '#9FE6B0' : '#4A6580') + '" stroke-width="' + (hecho ? 6 : 5) + '" stroke-linecap="round"' + (hecho ? '' : ' stroke-dasharray="1 13"') + '/>';
    }
    cam.insertAdjacentHTML('afterbegin', svg + '</svg>');
  }
  window.addEventListener('resize', function () { if (S.vista === 'camino' && S._pasos) trazar(S._pasos, 132); });
  /* ---------- video ---------- */
  function vVideo(id) {
    S.vista = 'video'; var v = S.prog.videos.filter(function (x) { return x.id === id; })[0], k = 'pullmen-av-' + S.yo.dni + '-' + id, max = v.visto ? 1e9 : Number(lsGet(k) || 0);
    pinta('<div class="wrap"><button class="back noprint" data-a="inicio">‹ Volver al camino</button><div class="k">' + e(v.s) + '</div><h1>' + e(v.t) + '</h1>' +
      '<div class="vid"><video id="vd" src="v/' + id + '.mp4" poster="p/' + id + '.jpg" controls playsinline preload="metadata"></video></div>' +
      '<div class="seen' + (v.visto ? ' ok' : '') + '" id="seen">' + (v.visto ? '✓ Video visto el ' + fecha(v.visto) + '. Se puede volver a ver cuando haga falta.' : 'El video se debe ver completo para avanzar. No se puede adelantar.') + '</div>' +
      '<a class="lnk" href="c/' + id + '.pdf" target="_blank" rel="noopener"><div class="ico">PDF</div><span>Cartilla de este video<i>Resumen técnico de 2 páginas para leer o guardar</i></span>›</a>' +
      '<div style="margin-top:16px"><button class="btn" id="sig" data-a="inicio"' + (v.visto ? '' : ' disabled') + '>Continuar</button></div></div>');
    var vd = document.getElementById('vd'), marcado = !!v.visto, ult = 0;
    vd.addEventListener('loadedmetadata', function () { if (!marcado && max > 5 && max < vd.duration - 5) vd.currentTime = max; });
    vd.addEventListener('timeupdate', function () {
      var t = vd.currentTime; if (!vd.seeking && t > max && t - max < 2.5) { max = t; if (t - ult > 4) { ult = t; lsSet(k, String(Math.floor(t))); } }
      if (!marcado && vd.duration && max >= vd.duration * .9) { marcado = true; max = 1e9; api({ accion: 'visto', video: id }).then(function (r) { if (falla(r)) return; if (r.ok) { S.prog = r.progreso; lsDel(k); var s = document.getElementById('seen'); if (s) { s.className = 'seen ok'; s.textContent = '✓ Video visto. Ya se puede continuar.'; } var b = document.getElementById('sig'); if (b) b.disabled = false; } else marcado = false; }); }
    });
    vd.addEventListener('seeking', function () { if (vd.currentTime > max + 2) { vd.currentTime = max; toast('El video se debe ver completo: no se puede adelantar.'); } });
  }
  /* ---------- repaso ---------- */
  var R = null;
  function vRepasoIntro() {
    S.vista = 'repaso'; var p = S.prog, n = p.intentos.length;
    pinta('<div class="wrap"><button class="back" data-a="inicio">‹ Volver al camino</button><div class="k">Repaso</div><h1>' + (p.aprobado ? 'Repaso aprobado' : 'Preguntas de repaso') + '</h1>' +
      '<p class="mut" style="font-size:15px">' + (p.aprobado ? 'Aprobado el ' + fecha(p.aprobado.fecha) + ' con ' + p.aprobado.correctas + ' de ' + p.aprobado.total + ' respuestas correctas, en el intento ' + p.aprobado.n + '.' : 'Son ' + S.reglas.por_intento + ' preguntas sobre los videos vistos, con 3 opciones cada una. Para aprobar se deben responder bien ' + S.reglas.para_aprobar + ' o más. Si no se aprueba, se puede repetir: las preguntas cambian en cada intento.') + '</p>' +
      (n ? '<div class="det"><b>Intentos realizados: ' + n + '</b>' + p.intentos.map(function (i) { return '<div class="' + (i.aprobado ? 'g' : 'm') + '">Intento ' + i.n + ' · ' + fecha(i.fecha, 1) + ' · ' + i.correctas + ' de ' + i.total + (i.aprobado ? ' · aprobado' : ' · no aprobado') + '</div>'; }).join('') + '</div>' : '') +
      '<div style="margin-top:18px">' + (p.aprobado ? '<button class="btn" data-a="constancia">Ver la constancia</button>' : '<button class="btn" data-a="repaso-ir">' + (n ? 'Hacer otro intento' : 'Empezar el repaso') + '</button>') + '</div></div>');
  }
  function repasoIr() { cargando(); api({ accion: 'repaso_iniciar' }).then(function (r) { if (falla(r)) return; if (!r.ok) { toast(r.mensaje); return vCamino(); } R = { qs: r.preguntas, i: 0, resp: [] }; vPregunta(); }); }
  function vPregunta() {
    var q = R.qs[R.i], sel = R.resp[R.i];
    pinta('<div class="wrap"><div class="top"><img src="assets/logo.png" alt="Pullmen"><div class="sp"></div><div class="who"><b>Pregunta ' + (R.i + 1) + ' de ' + R.qs.length + '</b>Repaso</div></div><div class="dots">' + R.qs.map(function (_, j) { return '<i' + (j <= R.i ? ' class="on"' : '') + '></i>'; }).join('') + '</div>' +
      '<div class="q">' + e(q.p) + '</div>' + q.ops.map(function (o, j) { return '<button class="op' + (sel === j ? ' sel' : '') + '" data-a="op" data-j="' + j + '">' + e(o) + '</button>'; }).join('') +
      '<div class="row">' + (R.i ? '<button class="btn sec" data-a="q-ant">Anterior</button>' : '') + '<button class="btn" data-a="q-sig"' + (sel == null ? ' disabled' : '') + '>' + (R.i === R.qs.length - 1 ? 'Terminar' : 'Siguiente') + '</button></div></div>');
  }
  function repasoFin() {
    cargando(); api({ accion: 'repaso_responder', respuestas: R.resp }).then(function (r) {
      if (falla(r)) return; if (!r.ok) { toast(r.mensaje); return vCamino(); } S.prog = r.progreso; var tit = {}; S.prog.videos.forEach(function (v) { tit[v.id] = v.t; });
      pinta('<div class="wrap">' + top() + '<div class="res ' + (r.aprobado ? 'ok' : 'no') + '"><div class="k">Intento ' + r.n + '</div><div class="big">' + r.correctas + ' / ' + r.total + '</div><h1 style="margin-top:8px">' + (r.aprobado ? 'Repaso aprobado' : 'Repaso no aprobado') + '</h1><p class="mut" style="font-size:15px">' + (r.aprobado ? 'Ya se puede abrir la constancia.' : 'Para aprobar se deben responder bien ' + S.reglas.para_aprobar + ' o más. Se debe repasar lo marcado y volver a intentar.') + '</p></div>' +
        r.detalle.map(function (d, i) { return '<div class="det"><b>' + (i + 1) + '. ' + e(d.p) + '</b>' + (d.bien ? '<span class="g">✓ ' + e(d.correcta) + '</span>' : '<span class="m">✗ Respuesta elegida: ' + e(d.elegida) + '</span><br><span class="g">Respuesta correcta: ' + e(d.correcta) + '</span>' + (d.video && tit[d.video] ? '<br><span class="mut">Para repasar: video «' + e(tit[d.video]) + '»</span>' : '')) + '</div>'; }).join('') +
        '<div class="row" style="margin-top:18px"><button class="btn sec" data-a="inicio">Volver al camino</button>' + (r.aprobado ? '<button class="btn" data-a="constancia">Ver la constancia</button>' : '<button class="btn" data-a="repaso-ir">Otro intento</button>') + '</div></div>');
    });
  }
  /* ---------- constancia ---------- */
  function vConstancia(u, p, volver) {
    S.vista = 'constancia'; var a = p.aprobado;
    pinta('<div class="wrap" style="max-width:760px"><div class="noprint" style="display:flex;gap:10px;align-items:center;padding:14px 0"><button class="back" data-a="' + volver + '" style="flex:1;color:#fff">‹ Volver</button><button class="btn sm" data-a="imprimir">Imprimir</button></div>' +
      '<div class="doc"><div class="dh"><img src="assets/logo.png" alt="Pullmen"><div style="flex:1"></div><div style="text-align:right;font-size:12px;color:#5A6B7B">Pullmen Servicios Empresarios S.A.<br>Seguridad e higiene</div></div>' +
      '<h2>Constancia de inducción en seguridad e higiene</h2>' +
      '<table><tr><th style="width:32%">Apellido y nombre</th><td>' + e(u.apellido + ', ' + u.nombre) + '</td></tr><tr><th>DNI</th><td>' + dni(u.dni) + '</td></tr><tr><th>Condición</th><td>' + (u.tipo === 'propio' ? 'Personal propio' : 'Personal eventual') + '</td></tr></table>' +
      '<p><b>Contenidos vistos</b> (videos de capacitación, con su cartilla técnica):</p><table><tr><th>Video</th><th style="width:20%">Duración</th><th style="width:24%">Fecha en que se vio</th></tr>' + p.videos.map(function (v) { return '<tr><td>' + e(v.t) + ' · ' + e(v.s) + '</td><td>' + e(v.d) + ' min</td><td>' + (fecha(v.visto) || '—') + '</td></tr>'; }).join('') + '</table>' +
      '<p><b>Repaso:</b> ' + (a ? 'aprobado el ' + fecha(a.fecha) + ' con ' + a.correctas + ' respuestas correctas sobre ' + a.total + ' (intento N.º ' + a.n + ').' : 'todavía no aprobado.') + '</p>' +
      '<p>Dejo constancia de que vi completos los videos de inducción en seguridad e higiene detallados, que recibí las cartillas correspondientes y que respondí el repaso con el resultado indicado.</p>' +
      '<div class="fir"><div>Firma del trabajador</div><div>Aclaración</div><div>Fecha</div></div><div class="fir" style="margin-top:40px"><div>Por Pullmen Servicios Empresarios S.A. · firma y aclaración</div><div style="flex:.5">Fecha</div></div>' +
      '<div class="pie">Contenido de la inducción: Lic. Marcelo Elvira · Lic. en Higiene y Seguridad. Constancia emitida por el portal de inducción el ' + fecha(new Date().toISOString(), 1) + '.</div></div>' +
      (a ? '' : '<div class="err noprint">La constancia queda completa cuando se aprueba el repaso.</div>') + '</div>');
  }
  /* ---------- administración ---------- */
  var A = { personas: [], cat: {}, mods: [] };
  function vAdmin(keep) {
    S.vista = 'admin'; if (!keep) cargando();
    api({ accion: 'admin_lista' }).then(function (r) { if (falla(r)) return; if (!r.ok) return toast(r.mensaje); A.personas = r.personas; A.cat = r.catalogo; A.mods = r.modulos; pintaAdmin(); });
  }
  function estTag(p) { if (p.rol !== 'trabajador') return '<span class="tg r">' + (p.rol === 'admin' ? 'Administrador general' : 'RR. HH.') + '</span>'; return '<span class="tg ' + (p.estado === 'aprobado' ? 'a' : p.estado === 'en curso' ? 'c' : 's') + '">' + (p.estado === 'aprobado' ? 'Aprobado' : p.estado === 'en curso' ? 'En curso' : 'Sin empezar') + '</span>'; }
  function modTags(p) { return p.modulos.length ? p.modulos.map(function (m) { return '<span class="tg">' + e(A.cat[m] ? A.cat[m].t : m) + '</span>'; }).join('') : '<span class="tg">Sólo inducción base</span>'; }
  function pintaAdmin() {
    var a = S.admin, tr = A.personas.filter(function (p) { return p.rol === 'trabajador' && p.activo; }), n = function (x) { return tr.filter(function (p) { return p.estado === x; }).length; };
    var h = '<div class="wrap wide">' + top(1) + '<h1 style="color:#0B2238;margin-bottom:12px">Inducción en seguridad · administración</h1><div class="tabs">' + [['personas', 'Personas'], ['alta', 'Agregar una persona'], ['importar', 'Cargar varias desde Excel']].map(function (t) { return '<button data-a="tab" data-t="' + t[0] + '"' + (a.tab === t[0] ? ' class="on"' : '') + '>' + t[1] + '</button>'; }).join('') + '<button data-a="cambiar">Cambiar mi clave</button></div>';
    if (a.tab === 'personas') {
      var q = a.q.toLowerCase(), l = A.personas.filter(function (p) { return (!q || (p.apellido + ' ' + p.nombre + ' ' + p.dni + ' ' + p.destino).toLowerCase().indexOf(q) >= 0) && (!a.f || (a.f === 'baja' ? !p.activo : a.f === 'usuarios' ? p.rol !== 'trabajador' : p.activo && p.rol === 'trabajador' && p.estado === a.f)); }).sort(function (x, y) { return (x.apellido + x.nombre).localeCompare(y.apellido + y.nombre); });
      h += '<div class="kp"><div><b>' + tr.length + '</b><span>Trabajadores activos</span></div><div><b style="color:#1F6B41">' + n('aprobado') + '</b><span>Aprobados</span></div><div><b style="color:#8A5A00">' + n('en curso') + '</b><span>En curso</span></div><div><b>' + n('sin empezar') + '</b><span>Sin empezar</span></div></div>' +
        '<div class="flt"><input type="search" id="q" placeholder="Buscar por apellido, nombre o DNI" value="' + e(a.q) + '"><select id="f"><option value="">Todos</option>' + [['aprobado', 'Aprobados'], ['en curso', 'En curso'], ['sin empezar', 'Sin empezar'], ['baja', 'Dados de baja']].concat(S.yo.rol === 'admin' ? [['usuarios', 'Usuarios administradores']] : []).map(function (o) { return '<option value="' + o[0] + '"' + (a.f === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select><button class="btn sm sec" data-a="exportar">Copiar la lista para Excel</button></div>' +
        '<div class="pl" id="pl">' + (l.length ? l.map(function (p) { return '<button class="pr' + (p.activo ? '' : ' off') + '" data-a="persona" data-d="' + p.dni + '"><span><b>' + e(p.apellido + ', ' + p.nombre) + '</b><small>DNI ' + dni(p.dni) + (p.rol === 'trabajador' ? ' · ' + (p.tipo === 'propio' ? 'propio' : 'eventual') : '') + (p.activo ? '' : ' · dado de baja') + '</small></span><span class="h">' + (p.rol === 'trabajador' ? '<small>Videos ' + p.vistos + ' de ' + p.videos + '</small><small>Intentos de repaso: ' + p.intentos + '</small>' : '') + '</span><span class="h">' + (p.rol === 'trabajador' ? modTags(p) : '') + '</span><span>' + estTag(p) + '</span></button>'; }).join('') : '<div class="card">No hay personas que coincidan con la búsqueda.</div>') + '</div>';
    }
    if (a.tab === 'alta') h += '<div class="card" style="max-width:620px">' + formPersona(null) + '</div>';
    if (a.tab === 'importar') h += '<div class="card"><h2>Cargar varias personas desde Excel</h2><p class="mut">Se deben copiar las filas de Excel y pegarlas acá. Columnas, en este orden: <b>DNI · Apellido · Nombre · Condición</b> (eventual o propio) <b>· Módulos</b> (números separados por coma: 1, 2, 3, 4, 5, 6, 7 o 7C; vacío = sólo inducción base; el personal propio recibe siempre, además, el módulo del puesto administrativo) <b>· Referencia interna</b> (opcional).</p><textarea id="imp" rows="8" placeholder="30111222	Pérez	Ana	eventual	2, 3"></textarea><div id="impres"></div><div style="margin-top:14px"><button class="btn sm" data-a="importar">Revisar y cargar</button></div></div>';
    pinta(h + '</div>', 1);
  }
  function formPersona(p) {
    var ed = !!p, adm = S.yo.rol === 'admin'; p = p || { dni: '', nombre: '', apellido: '', tipo: 'eventual', modulos: [], destino: '', rol: 'trabajador' };
    return '<form data-f="persona" data-ed="' + (ed ? p.dni : '') + '"><h2>' + (ed ? 'Datos' : 'Agregar una persona') + '</h2>' + (ed ? '' : '<label>Número de DNI</label><input name="dni" type="tel" inputmode="numeric" placeholder="Sin puntos" required>') +
      '<div class="row" style="margin:0"><div><label>Apellido</label><input name="apellido" type="text" value="' + e(p.apellido) + '" required></div><div><label>Nombre</label><input name="nombre" type="text" value="' + e(p.nombre) + '" required></div></div>' +
      (adm ? '<label>Tipo de usuario</label><select name="rol"><option value="trabajador"' + (p.rol === 'trabajador' ? ' selected' : '') + '>Trabajador (hace la inducción)</option><option value="rrhh"' + (p.rol === 'rrhh' ? ' selected' : '') + '>RR. HH. de Pullmen (administra trabajadores)</option><option value="admin"' + (p.rol === 'admin' ? ' selected' : '') + '>Administrador general</option></select>' : '') +
      '<div data-solo-trab><label>Condición</label><select name="tipo"><option value="eventual"' + (p.tipo !== 'propio' ? ' selected' : '') + '>Personal eventual (trabaja en una empresa usuaria)</option><option value="propio"' + (p.tipo === 'propio' ? ' selected' : '') + '>Personal propio de Pullmen (administrativo: inducción base + módulo del puesto)</option></select>' +
      '<label>Módulos asignados, además de la inducción base (se pueden marcar varios o todos)</label><div class="chk">' + A.mods.map(function (m) { return '<label><input type="checkbox" name="mod" value="' + m + '"' + (p.modulos.indexOf(m) >= 0 ? ' checked' : '') + '>' + e(A.cat[m].s.replace(' · versión conductor', ' C') + ' · ' + A.cat[m].t) + '</label>'; }).join('') + '</div></div>' +
      '<label>Referencia interna (opcional)</label><input name="destino" type="text" value="' + e(p.destino) + '" maxlength="80"><div id="fmsg"></div><div style="margin-top:16px"><button class="btn">' + (ed ? 'Guardar los cambios' : 'Agregar y generar la clave') + '</button></div></form>';
  }
  function leerForm(f) { var o = {}; ['dni', 'apellido', 'nombre', 'rol', 'tipo', 'destino'].forEach(function (k) { if (f.elements[k]) o[k] = f.elements[k].value; }); o.modulos = [].slice.call(f.querySelectorAll('input[name=mod]:checked')).map(function (c) { return c.value; }); return o; }
  function modal(html) { cerrarModal(); var m = document.createElement('div'); m.className = 'mod'; m.innerHTML = '<div class="mb">' + html + '</div>'; m.addEventListener('click', function (ev) { if (ev.target === m) cerrarModal(); }); document.body.appendChild(m); }
  function cerrarModal() { var m = document.querySelector('.mod'); if (m) m.remove(); }
  function mClave(p, cl, nueva) {
    var txt = 'Inducción en seguridad de Pullmen\n' + (CFG.url ? 'Ingreso: ' + CFG.url + '\n' : '') + 'DNI: ' + p.dni + '\nClave provisoria: ' + cl + '\nAl ingresar por primera vez se debe elegir una clave propia.';
    modal('<h2>' + (nueva ? 'Persona agregada' : 'Clave nueva generada') + '</h2><p class="mut">' + e(p.apellido + ', ' + p.nombre) + ' · DNI ' + dni(p.dni) + '</p><div class="cl">' + e(cl) + '</div><p class="mut">Es una clave provisoria: al ingresar por primera vez el portal obliga a cambiarla. <b>Se muestra una sola vez</b>, se debe anotar o copiar ahora.</p><div class="row"><button class="btn sec" data-a="copiar" data-x="' + e(txt) + '">Copiar el mensaje para enviar</button><button class="btn" data-a="modal-x">Listo</button></div>');
  }
  function mPersona(d) {
    api({ accion: 'admin_detalle', dni: d }).then(function (r) {
      if (falla(r)) return; if (!r.ok) return toast(r.mensaje); var u = r.usuario, p = r.progreso; A.det = r; u.estado = '';
      modal('<div style="display:flex;align-items:center;gap:10px"><h2 style="flex:1">' + e(u.apellido + ', ' + u.nombre) + '</h2><button class="pill" data-a="modal-x" style="color:#0B2238;border-color:#D8E0E8">Cerrar</button></div><p class="mut" style="color:#5A6B7B">DNI ' + dni(u.dni) + (u.activo ? '' : ' · dado de baja') + '</p>' +
        (u.rol === 'trabajador' ? '<h3 style="margin-top:8px">Avance</h3><table class="tb"><tr><th>Video</th><th>Visto el</th></tr>' + p.videos.map(function (v) { return '<tr><td>' + e(v.t) + '<br><small style="color:#5A6B7B">' + e(v.s) + '</small></td><td>' + (fecha(v.visto, 1) || '<span class="tg s">Pendiente</span>') + '</td></tr>'; }).join('') + '</table>' +
          '<h3 style="margin-top:14px">Repaso</h3>' + (p.intentos.length ? '<table class="tb"><tr><th>Intento</th><th>Fecha</th><th>Correctas</th><th>Resultado</th></tr>' + p.intentos.map(function (i) { return '<tr><td>' + i.n + '</td><td>' + fecha(i.fecha, 1) + '</td><td>' + i.correctas + ' de ' + i.total + '</td><td><span class="tg ' + (i.aprobado ? 'a' : 'c') + '">' + (i.aprobado ? 'Aprobado' : 'No aprobado') + '</span></td></tr>'; }).join('') + '</table>' : '<p class="mut" style="color:#5A6B7B">Todavía no hizo ningún intento.</p>') : '') +
        '<div class="row" style="flex-wrap:wrap">' + (u.rol === 'trabajador' ? '<button class="btn sm sec" data-a="adm-const">Ver la constancia</button>' : '') + '<button class="btn sm sec" data-a="adm-clave" data-d="' + u.dni + '">Generar una clave nueva</button><button class="btn sm ' + (u.activo ? 'bd' : 'sec') + '" data-a="adm-activo" data-d="' + u.dni + '" data-v="' + (u.activo ? '0' : '1') + '">' + (u.activo ? 'Dar de baja' : 'Reactivar') + '</button></div>' +
        '<hr style="border:0;border-top:1px solid #D8E0E8;margin:18px 0">' + formPersona(u));
      ajustaRol();
    });
  }
  function ajustaRol() { [].forEach.call(document.querySelectorAll('form[data-f=persona]'), function (f) { var r = f.elements.rol, b = f.querySelector('[data-solo-trab]'); if (b) b.style.display = r && r.value !== 'trabajador' ? 'none' : ''; }); }
  function parseImp(txt) {
    return txt.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) { var c = l.split(/\t|;/).map(function (x) { return x.trim(); }); return { dni: (c[0] || '').replace(/\D/g, ''), apellido: c[1] || '', nombre: c[2] || '', tipo: /prop/i.test(c[3] || '') ? 'propio' : 'eventual', modulos: (c[4] || '').split(/[,\s/]+/).filter(Boolean).map(function (m) { return 'm' + m.toLowerCase().replace(/^m/, ''); }), destino: c[5] || '' }; }).filter(function (p) { return !/^dni$/i.test(p.apellido) && (p.dni || p.apellido); });
  }
  /* ---------- eventos ---------- */
  document.addEventListener('submit', function (ev) {
    var f = ev.target, k = f.getAttribute('data-f'); if (!k) return; ev.preventDefault();
    if (k === 'login') entrar(f.querySelector('#d').value, f.querySelector('#c').value);
    if (k === 'cambiar') { var a = f.querySelector('#n1').value, b = f.querySelector('#n2').value, obl = !!(S.yo && S.yo.debe_cambiar); if (a !== b) return vCambiar(obl, 'Las dos claves no coinciden.'); api({ accion: 'cambiar_clave', nueva: a }).then(function (r) { if (falla(r) && r.error === 'sesion') return; if (!r.ok) return vCambiar(obl, r.mensaje); S.yo.debe_cambiar = false; toast('Clave guardada.'); inicio(); }); }
    if (k === 'persona') {
      var ed = f.getAttribute('data-ed'), p = leerForm(f), msg = f.querySelector('#fmsg'); if (ed) p.dni = ed;
      api(ed ? { accion: 'admin_editar', dni: ed, persona: p } : { accion: 'admin_alta', persona: p }).then(function (r) {
        if (falla(r)) return; if (!r.ok) { msg.innerHTML = '<div class="err">' + e(r.mensaje) + '</div>'; return; }
        if (ed) { cerrarModal(); toast('Cambios guardados.'); vAdmin(1); } else { S.admin.tab = 'personas'; vAdmin(1); mClave({ dni: r.dni, apellido: p.apellido, nombre: p.nombre }, r.clave_temporal, 1); }
      });
    }
  });
  document.addEventListener('change', function (ev) { if (ev.target.name === 'rol') ajustaRol(); if (ev.target.id === 'f') { S.admin.f = ev.target.value; pintaAdmin(); } });
  document.addEventListener('input', function (ev) { if (ev.target.id === 'q') { S.admin.q = ev.target.value; var pos = ev.target.selectionStart; pintaAdmin(); var q = document.getElementById('q'); q.focus(); try { q.setSelectionRange(pos, pos); } catch (x) { } } });
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-a]'); if (!b) return; var a = b.getAttribute('data-a');
    if (a === 'salir') { api({ accion: 'salir' }); cerrar(); }
    else if (a === 'demo') { document.getElementById('d').value = b.getAttribute('data-d'); document.getElementById('c').value = b.getAttribute('data-c'); }
    else if (a === 'demo-reset') { demoDB = null; lsDel(DKEY); toast('Datos de prueba borrados.'); }
    else if (a === 'inicio') { if (S.yo.rol === 'trabajador') inicio(); else vAdmin(); }
    else if (a === 'cambiar') vCambiar(false);
    else if (a === 'paso') { var s = S._pasos[+b.getAttribute('data-i')]; if (s.est === 'lock') return toast(s.k === 'constancia' ? 'La constancia se abre al aprobar el repaso.' : s.k === 'repaso' ? 'Antes del repaso se deben ver todos los videos.' : 'Primero se debe completar el paso anterior.'); if (s.k === 'video') vVideo(s.id); else if (s.k === 'repaso') vRepasoIntro(); else vConstancia(S.yo, S.prog, 'inicio'); }
    else if (a === 'repaso-ir') repasoIr();
    else if (a === 'op') { R.resp[R.i] = +b.getAttribute('data-j'); vPregunta(); }
    else if (a === 'q-ant') { R.i--; vPregunta(); }
    else if (a === 'q-sig') { if (R.i < R.qs.length - 1) { R.i++; vPregunta(); } else repasoFin(); }
    else if (a === 'constancia') vConstancia(S.yo, S.prog, 'inicio');
    else if (a === 'imprimir') { if (CFG.sinImprimir) toast('En esta versión de prueba no se puede imprimir. En el portal publicado este botón abre la impresión.'); else try { window.print(); } catch (x) { toast('Use la opción Imprimir del navegador.'); } }
    else if (a === 'tab') { S.admin.tab = b.getAttribute('data-t'); pintaAdmin(); }
    else if (a === 'persona') mPersona(b.getAttribute('data-d'));
    else if (a === 'modal-x') cerrarModal();
    else if (a === 'copiar') copiar(b.getAttribute('data-x'), 'Copiado.');
    else if (a === 'adm-const') { cerrarModal(); vConstancia(A.det.usuario, A.det.progreso, 'inicio'); }
    else if (a === 'adm-clave') { var d = b.getAttribute('data-d'), u = A.det.usuario; api({ accion: 'admin_clave', dni: d }).then(function (r) { if (falla(r)) return; if (!r.ok) return toast(r.mensaje); mClave(u, r.clave_temporal, 0); }); }
    else if (a === 'adm-activo') { api({ accion: 'admin_activo', dni: b.getAttribute('data-d'), activo: b.getAttribute('data-v') === '1' }).then(function (r) { if (falla(r)) return; if (!r.ok) return toast(r.mensaje); cerrarModal(); toast('Listo.'); vAdmin(1); }); }
    else if (a === 'exportar') { var rows = [['DNI', 'Apellido', 'Nombre', 'Condición', 'Módulos', 'Estado', 'Videos vistos', 'Videos asignados', 'Intentos de repaso', 'Aprobado el', 'Correctas', 'Referencia interna', 'Activo']].concat(A.personas.filter(function (p) { return p.rol === 'trabajador'; }).map(function (p) { return [p.dni, p.apellido, p.nombre, p.tipo, p.modulos.map(function (m) { return m.replace('m', '').toUpperCase(); }).join(', '), p.estado, p.vistos, p.videos, p.intentos, p.aprobado ? fecha(p.aprobado.fecha) : '', p.aprobado ? p.aprobado.correctas + ' de ' + p.aprobado.total : '', p.destino, p.activo ? 'sí' : 'no']; })); copiar(rows.map(function (r) { return r.join('\t'); }).join('\n'), 'Lista copiada: se pega en Excel con Ctrl + V.'); }
    else if (a === 'importar') {
      var ps = parseImp(document.getElementById('imp').value), out = document.getElementById('impres'); if (!ps.length) { out.innerHTML = '<div class="err">No hay filas para cargar.</div>'; return; }
      b.disabled = true; api({ accion: 'admin_importar', personas: ps }).then(function (r) {
        b.disabled = false; if (falla(r)) return; if (!r.ok) { out.innerHTML = '<div class="err">' + e(r.mensaje) + '</div>'; return; }
        var ok = r.resultado.filter(function (x) { return x.ok; }); A.imp = ok.map(function (x) { return [x.dni, x.apellido, x.nombre, x.clave_temporal].join('\t'); }).join('\n');
        out.innerHTML = '<div class="okm">Se cargaron ' + ok.length + ' de ' + r.resultado.length + ' personas. Las claves provisorias se muestran una sola vez: se deben copiar ahora.</div><table class="tb"><tr><th>DNI</th><th>Apellido y nombre</th><th>Clave provisoria</th><th>Resultado</th></tr>' + r.resultado.map(function (x) { return '<tr><td>' + e(x.dni) + '</td><td>' + e(x.apellido + ', ' + x.nombre) + '</td><td><b>' + e(x.clave_temporal) + '</b></td><td>' + (x.ok ? '<span class="tg a">Cargada</span>' : '<span class="tg c">' + e(x.mensaje) + '</span>') + '</td></tr>'; }).join('') + '</table><div style="margin-top:12px"><button class="btn sm sec" data-a="copiar-imp">Copiar DNI y claves para Excel</button></div>';
        document.getElementById('imp').value = '';
      });
    }
    else if (a === 'copiar-imp') copiar('DNI\tApellido\tNombre\tClave provisoria\n' + A.imp, 'Copiado: se pega en Excel con Ctrl + V.');
  });
  /* ---------- arranque ---------- */
  var tk = lsGet('pullmen-tk'); if (tk) { S.tk = tk; inicio(); } else vLogin();
})();
