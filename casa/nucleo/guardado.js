// Guardado común de toda la casa: comentarios, versiones, estados, pedidos y presupuestos.
// Nada se pisa: cada guardado es una fila nueva en la planilla. Sin conexión queda en cola y se manda solo.
const API='https://script.google.com/macros/s/AKfycbwE6yL9wnKGoS0Tu_UjpjQ_0TnuQl1TwKkkAcKOxgU-iFw_Tot7kg3N8J-rt4CBcYrxPw/exec';
export const ls={g(k){try{return localStorage.getItem(k)}catch(e){return null}},s(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}},j(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}};
const COLA='casa_cola',COPIA='casa_copia';let mem=null; // si el navegador no deja guardar, la cola vive en memoria
const cola=()=>mem||ls.j(COLA,[]),ponCola=c=>{if(!ls.s(COLA,JSON.stringify(c)))mem=c};
const oye=new Set();export const alCambiar=f=>(oye.add(f),()=>oye.delete(f));const avisa=()=>oye.forEach(f=>f());
let R=ls.j(COPIA,{obs:[],reg:[]});export const G={
 get yo(){return ls.g('cm_yo')||''},set yo(q){ls.s('cm_yo',q);avisa()},
 get pendientes(){return cola().length},error:'',
 reg(p,tipo){const q=cola(),fuera=new Set(q.filter(o=>o.accion==='nborrar').map(o=>o.id));return R.reg.filter(o=>(!p||o.p===p)&&o.tipo===tipo&&!fuera.has(o.id)).concat(q.filter(o=>o.accion==='n'&&(!p||o.p===p)&&o.tipo===tipo).map(o=>({...o,id:'k'+o.k,f:'sin enviar todavía',pend:1})))},
 obs(s){return R.obs.filter(o=>o.s===s)},
 estado(p,n){const c=cola().filter(o=>o.tipo==='estado'&&o.p===p&&o.n===n).pop();const o=c||R.reg.find(o=>o.tipo==='estado'&&o.p===p&&o.n===n);if(!o)return null;try{return JSON.parse(o.d)}catch(e){return null}},
 pon({p,tipo,n,d}){const c=cola(),dd=typeof d==='string'?d:JSON.stringify(d);
  if(tipo==='estado'){const i=c.findIndex(o=>o.tipo==='estado'&&o.p===p&&o.n===n&&!o.va);if(i>=0)c.splice(i,1)}
  c.push({accion:'n',k:Date.now().toString(36)+Math.random().toString(36).slice(2,8),q:G.yo,p,tipo,n:n||'',d:dd});ponCola(c);avisa();return G.manda()},
 borra(id){const c=cola();if(id[0]==='k'){const i=c.findIndex(o=>'k'+o.k===id&&!o.va);if(i>=0){c.splice(i,1);ponCola(c);avisa();return Promise.resolve(0)}}c.push({accion:'nborrar',id,q:G.yo,k:'b'+id});ponCola(c);avisa();return G.manda()},
 _m:null,manda(){return G._m||(G._m=manda().finally(()=>{G._m=null}))},
 async cargar(){try{const j=await(await fetch(API+'?n=1')).json();if(j.reg){R={obs:j.obs||[],reg:j.reg};ls.s(COPIA,JSON.stringify(R));G.error=''}}catch(e){G.error='sin conexión'}avisa()}};
async function manda(){let hubo=0;while(cola().length){let c=cola();const o=c[0];o.va=1;ponCola(c);let j;
 try{j=await(await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(o)})).json()}catch(e){G.error='sin conexión';break}
 if(!j.ok&&j.error!=='no está'&&j.error!=='es de otra persona'){G.error=j.error||'no se pudo guardar';break}
 // el servidor reconoce la clave k: reintentar no duplica
 if(o.accion==='n'&&!R.reg.some(x=>x.id===j.id)){if(o.tipo==='estado')R.reg=R.reg.filter(x=>!(x.tipo==='estado'&&x.p===o.p&&x.n===o.n));R.reg.push({id:j.id,f:'recién',q:o.q,p:o.p,tipo:o.tipo,n:o.n,d:o.d})}
 if(o.accion==='nborrar'&&j.ok)R.reg=R.reg.filter(x=>x.id!==o.id);ls.s(COPIA,JSON.stringify(R));
 ponCola(cola().filter(x=>x.k!==o.k));G.error='';hubo=1;avisa()}if(hubo)G.cargar();else avisa();return cola().length}
addEventListener('online',()=>G.manda());G.cargar().then(()=>G.manda());setInterval(()=>{if(!document.hidden)(cola().length?G.manda():G.cargar())},60000);
