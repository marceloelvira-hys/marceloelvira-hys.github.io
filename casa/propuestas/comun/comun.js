// Núcleo compartido de las 4 propuestas: navegación, guardado, dibujo del mueble, 3D a pedido.
(()=>{
const B=document.currentScript.src.replace(/comun\.js.*/,'');window.BASE=B;
window.$=(q,e)=>(e||document).querySelector(q);window.$$=(q,e)=>[...(e||document).querySelectorAll(q)];
window.esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
window.ic=(n,c)=>`<svg class="ic ${c||''}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${(window.IC||{})[n]||''}</svg>`;
window.foto=(n,alt,o)=>{o=o||{};const m=!/^sum-(hoy|final|e)/.test(n);return `<img src="${B}img/${n}.webp" ${m?`srcset="${B}img/${n}-m.webp 760w, ${B}img/${n}.webp 1376w" sizes="${o.s||'100vw'}"`:''} alt="${esc(alt||'')}" ${o.e?'fetchpriority="high"':'loading="lazy"'} decoding="async">`};
window.tex=id=>`background-image:url(${B}tex/${id}.webp)`;
const ls={g(k){try{return localStorage.getItem(k)}catch(e){return null}},s(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}},j(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}};window.LS=ls;

// ---- Guardado: el mismo Apps Script de /casa-muebles/ y /casa-escritorio/. Nada se borra; sin conexión queda en cola.
const API='https://script.google.com/macros/s/AKfycbwE6yL9wnKGoS0Tu_UjpjQ_0TnuQl1TwKkkAcKOxgU-iFw_Tot7kg3N8J-rt4CBcYrxPw/exec';
const G=window.GUARDADO={obs:ls.j('cp_copia',[]),oye:[],get yo(){return ls.g('cm_yo')||''},setYo(q){ls.s('cm_yo',q);G.avisa()},
 cola:()=>ls.j('cp_cola',[]),avisa(){G.oye.forEach(f=>f())},
 de(s){const c=G.cola().filter(o=>o.s===s).map(o=>({q:o.q,s:o.s,t:o.t,f:'sin enviar todavía',pend:1}));return G.obs.filter(o=>o.s===s).concat(c)},
 async post(o){const r=await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(o)});const j=await r.json();if(j.obs)G.pone(j.obs);return j},
 pone(L){G.obs=L;ls.s('cp_copia',JSON.stringify(L))},
 async cargar(){try{const j=await(await fetch(API)).json();if(j.obs)G.pone(j.obs)}catch(e){}G.avisa()},
 agrega(s,t){const c=G.cola();const o={k:Date.now()+'-'+Math.random().toString(36).slice(2,6),accion:'nueva',q:G.yo,s,t,ya:G.obs.filter(x=>x.q===G.yo&&x.s===s&&x.t===t).length};c.push(o);const ok=ls.s('cp_cola',JSON.stringify(c));const h=ls.j('cp_hist',[]);h.push({...o,d:new Date().toISOString()});ls.s('cp_hist',JSON.stringify(h));if(!ok)return G.post(o).then(j=>{G.avisa();return j.ok?0:1}).catch(()=>1);G.avisa();return G.manda()},
 _m:null,manda(){return G._m||(G._m=G._manda().finally(()=>G._m=null))},
 async _manda(){let c;while((c=G.cola()).length){const o=c[0];try{
   if(o.int){const j=await(await fetch(API)).json();if(j.obs)G.pone(j.obs);} // reintento: ver antes si ya había llegado
   const llego=o.int&&G.obs.filter(x=>x.q===o.q&&x.s===o.s&&x.t===o.t).length>o.ya;
   if(!llego){c[0].int=1;ls.s('cp_cola',JSON.stringify(c));const j=await G.post({accion:'nueva',q:o.q,s:o.s,t:o.t});if(!j.ok&&j.error!=='vacía')break;}
   ls.s('cp_cola',JSON.stringify(G.cola().filter(x=>x.k!==o.k)));G.avisa();
  }catch(e){break}}return G.cola().length}};
addEventListener('online',()=>G.manda());

window.quien=()=>`<div class="quienes" role="group" aria-label="Quién escribe">${['Marce','Euge'].map(q=>`<button type="button" data-yo="${q}" aria-pressed="${G.yo===q}">${q}</button>`).join('')}</div>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-yo]');if(b)G.setYo(b.dataset.yo)});
// Comentarios: <div data-com="Sección" data-ph="…">
window.comentarios=(el)=>{const s=el.dataset.com,K='cp_borr_'+s;
 el.innerHTML=`<div class="com-lista" aria-live="polite"></div><form class="com-form"><div class="com-quien"></div><label class="com-l">${esc(el.dataset.lb||'Tu comentario')}<textarea rows="3" placeholder="${esc(el.dataset.ph||'')}"></textarea></label><div class="com-pie"><button class="com-env">${ic('paper-plane-tilt')}<span>Enviar comentario</span></button><span class="com-est" role="status"></span></div></form>`;
 const ta=$('textarea',el),es=$('.com-est',el);ta.value=ls.g(K)||'';ta.oninput=()=>{es.textContent=ls.s(K,ta.value)?'Borrador guardado en este equipo':''};
 const pinta=()=>{$('.com-quien',el).innerHTML=quien();const L=G.de(s).filter(o=>!/^VOTO /.test(o.t)).reverse();$('.com-lista',el).innerHTML=L.length?L.map(o=>`<article class="com"><b>${esc(o.q)}</b> <time>${esc(o.f)}</time><p>${esc(o.t)}</p></article>`).join(''):`<p class="com-0">${esc(el.dataset.v||'Todavía no hay comentarios. El primero puede ser tuyo.')}</p>`};
 $('form',el).onsubmit=async e=>{e.preventDefault();const t=ta.value.trim();if(!G.yo){es.textContent='Elegí primero quién escribe: Marce o Euge';return}if(!t){es.textContent='Escribí algo antes de enviar';ta.focus();return}
  es.textContent='Enviando…';const p=G.agrega(s,t);ta.value='';ls.s(K,'');const f=await p;es.textContent=f?'Sin conexión. Quedó guardado acá y se envía solo cuando vuelva.':'Comentario enviado'};
 G.oye.push(pinta);pinta()};

// ---- Dibujo del mueble del SUM, en metros (medidas del plano)
const MOD=[['caj',.81],['pu',.54],['pu',.54],['pu',.54],['caj',.39]],ESC=2.88/2.82;
window.muebleSVG=(o)=>{o=Object.assign({top:'roble',fr:'melamina',cotas:1,linea:'#23262b',fondo:'none',txt:'inherit',pared:1,id:'m'},o);const u='sv'+Math.random().toString(36).slice(2,7),k=n=>(n*100).toFixed(1);let x=0,s='';
 const pat=(id,t,w)=>`<pattern id="${u}${id}" patternUnits="userSpaceOnUse" width="${w}" height="${w}"><image href="${B}tex/${t}.webp" width="${w}" height="${w}"/></pattern>`;
 const f=t=>o.boceto?'#fff':`url(#${u}${t})`,Y=230; // piso en y=230 cm
 if(o.pared)s+=`<path d="M0 ${Y-10}V20L100 2V${Y-10}Z" fill="${o.boceto?'none':`url(#${u}v)`}" stroke="${o.linea}" stroke-width=".7"/>${o.boceto?Array.from({length:16},(_,i)=>`<path d="M${6+i*6} ${Y-82}V${20-(6+i*6)*.18}" stroke="${o.linea}" stroke-width=".45"/>`).join(''):''}`;
 s+=`<rect x="4" y="${Y-10}" width="280" height="10" fill="${o.boceto?'#fff':'#d9dad8'}" stroke="${o.linea}" stroke-width=".7"/>`;
 MOD.forEach(([t,w],i)=>{const W=w*ESC*100;if(t==='caj')for(let j=0;j<3;j++)s+=`<rect data-parte="${i?2:0}" x="${x.toFixed(1)}" y="${(Y-76+j*22).toFixed(1)}" width="${W.toFixed(1)}" height="22" fill="${f('f')}" stroke="${o.linea}" stroke-width=".7"/>`;else s+=`<rect data-parte="1" x="${x.toFixed(1)}" y="${Y-76}" width="${W.toFixed(1)}" height="66" fill="${f('f')}" stroke="${o.linea}" stroke-width=".7"/>`;x+=W});
 s+=`<rect data-parte="3" x="-1" y="${Y-80}" width="290" height="4" fill="${f('t')}" stroke="${o.linea}" stroke-width=".7"/>`;
 if(o.pared)s+=`<rect x="71.5" y="${Y-176}" width="145" height="83" rx="1" fill="${o.boceto?'#fff':'#17191c'}" stroke="${o.linea}" stroke-width=".7"/><rect x="104" y="${Y-196}" width="130" height="4" fill="${f('t')}" stroke="${o.linea}" stroke-width=".7"/>`;
 const c=(x0,x1,y,t)=>`<path d="M${x0} ${y}H${x1}M${x0-2} ${y+2}l4-4M${x1-2} ${y+2}l4-4" stroke="${o.linea}" stroke-width=".6" fill="none"/><text x="${(x0+x1)/2}" y="${y-2.5}" text-anchor="middle">${t}</text>`;
 if(o.cotas){let q=0;s+=`<g class="cota" font-size="8.5" fill="${o.linea}">`;[['0,81',.81],['0,54',.54],['0,54',.54],['0,54',.54],['0,39',.39]].forEach(([t,w])=>{const W=w*ESC*100;s+=c(+q.toFixed(1),+(q+W).toFixed(1),Y+15,t);q+=W});s+=c(0,288,Y+30,'2,88 m')+(o.pared?c(104,234,Y-202,'1,30'):'')+`<path d="M297 ${Y}V${Y-80}M295 ${Y+2}l4-4M295 ${Y-78}l4-4" stroke="${o.linea}" stroke-width=".6"/><text x="301" y="${Y-37}">0,80</text></g>`}
 const y0=o.pared?-6:Y-92;return `<svg class="dib" viewBox="-6 ${y0} ${o.cotas?330:302} ${(o.cotas?Y+36:Y+6)-y0}" role="img" aria-label="Mueble de TV del SUM: 2,88 m de largo por 0,80 m de alto"><defs>${pat('t',o.top,90)}${pat('f',o.fr,90)}${pat('v','varillado',56)}</defs>${o.fondo!=='none'?`<rect x="-6" y="${y0}" width="400" height="300" fill="${o.fondo}"/>`:''}${s}</svg>`};
window.SEL=ls.j('cp_sel',{top:'roble',fr:'melamina'});
window.elige=(k,v)=>{SEL[k]=v;ls.s('cp_sel',JSON.stringify(SEL));dispatchEvent(new Event('sel'))};
window.muestras=(k,ids)=>`<div class="muestras" data-m="${k}" role="group" aria-label="${k==='top'?'Tapa':'Frentes'}">${ids.map(i=>`<button type="button" data-el="${k}|${i}" aria-pressed="${SEL[k]===i}"><i style="${tex(i)}"></i><span>${M(i).n}</span></button>`).join('')}</div>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-el]');if(!b)return;const[k,v]=b.dataset.el.split('|');elige(k,v)});
addEventListener('sel',()=>$$('[data-el]').forEach(b=>{const[k,v]=b.dataset.el.split('|');b.setAttribute('aria-pressed',SEL[k]===v)}));
// 3D recién al tocarlo: <div data-3d>
window.pon3d=(el,o)=>{o=o||{};el.innerHTML=`<button type="button" class="abre3d">${ic('cube')}<span>Abrir en 3D</span></button>`;$('button',el).onclick=async()=>{el.classList.add('cargando');$('button span',el).textContent='Cargando el 3D…';try{const m=await import(B+'mueble3d.js');el.innerHTML='';el.classList.remove('cargando');el.classList.add('vivo');m.arma(el,o)}catch(err){el.classList.remove('cargando');$('button span',el).textContent='No se pudo abrir. Tocá para reintentar'}}};
// Antes y después
window.antes=(a,b)=>`<div class="ad"><img src="${B}img/${b}.webp" alt="Cómo tiene que quedar" loading="lazy"><img class="ad-a" src="${B}img/${a}.webp" alt="Cómo está hoy" loading="lazy"><span class="ad-l">Hoy</span><span class="ad-r">Cómo queda</span><i class="ad-b">${ic('arrows-horizontal')}</i><input type="range" min="0" max="100" value="50" aria-label="Comparar cómo está hoy y cómo queda"></div>`;
document.addEventListener('input',e=>{if(e.target.matches('.ad input'))e.target.parentNode.style.setProperty('--x',e.target.value+'%')});

// ---- Pantallas: #portada · #proyecto · #pronto[/id] · #materiales
window.ir=h=>{location.hash=h};
const avis=document.createElement('dialog');avis.className='px-aviso';
window.abre=id=>{const p=P(id);if(p.est==='pronto')return ir('pronto/'+id);if(id==='sum')return ir('proyecto');
 avis.innerHTML=`<h2>${esc(p.n)}</h2><p>En esta etapa la página de proyecto está armada con el mueble del SUM, para comparar las cuatro propuestas. ${esc(p.nota||'')}</p><div>${p.link?`<a href="${p.link}">Abrir la página actual</a>`:''}<button type="button" data-ej>Ver la página de ejemplo</button><button type="button" data-ce>Cerrar</button></div>`;
 $('[data-ce]',avis).onclick=()=>avis.close();$('[data-ej]',avis).onclick=()=>{avis.close();ir('proyecto')};avis.showModal()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-abre]');if(b){e.preventDefault();abre(b.dataset.abre)}});
window.arranca=(v,R)=>{ // R: {portada,proyecto,pronto(p),materiales} devuelven html; R.listo(pantalla,main)
 const m=document.createElement('nav');m.className='px-barra';m.setAttribute('aria-label','Propuestas');
 m.innerHTML=`<a class="px-v" href="../" aria-label="Volver a las cuatro propuestas">${ic('arrow-left')}</a><div class="px-abcd">${Object.keys(VARS).map(k=>`<a data-v="${k}" href="../${k}/" ${k===v?'aria-current="page"':''} title="${VARS[k].n}">${k.toUpperCase()}</a>`).join('')}</div><select aria-label="Pantalla">${Object.keys(PANT).map(k=>`<option value="${k}">${PANT[k]}</option>`).join('')}</select><a class="px-votar" href="../#votar">Votar</a>`;
 document.body.prepend(m);document.body.append(avis);const main=$('#app'),se=$('select',m);se.onchange=()=>ir(se.value);
 const pinta=()=>{const[h,id]=location.hash.slice(1).split('/'),p=PANT[h]?h:'portada';G.oye.length=0;se.value=p;$$('.px-abcd a').forEach(a=>a.href='../'+a.dataset.v+'/#'+p+(id?'/'+id:''));
  main.innerHTML=p==='pronto'?R.pronto(P(id)&&P(id).est==='pronto'?P(id):P('comedor')):R[p]();document.body.dataset.p=p;document.title=PANT[p]+' · '+VARS[v].n;
  $$('[data-com]',main).forEach(comentarios);$$('[data-3d]',main).forEach(e=>pon3d(e,R.o3d));if(R.listo)R.listo(p,main);scrollTo(0,0)};
 addEventListener('hashchange',pinta);pinta();G.cargar().then(()=>G.manda());};
window.sigue=(id,d)=>{const i=PROYECTOS.findIndex(p=>p.id===id);return PROYECTOS[(i+d+PROYECTOS.length)%PROYECTOS.length]};
})();
