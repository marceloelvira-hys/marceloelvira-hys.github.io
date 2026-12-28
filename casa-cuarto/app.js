import * as T from 'three';
import {OrbitControls} from './lib/OrbitControls.js';
import {PD,W,L,H,DX0,DX1,WZ0,WZ1,SILL,DEF,OPT,estado,caja,pisa,medir} from './cuarto.js';
import {MK,mat,cuarto} from './muebles.js';
const $=i=>document.getElementById(i),cv=$('c'),KEY='cuarto-v1-';
const R=new T.WebGLRenderer({canvas:cv,antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
const S=new T.Scene();S.background=new T.Color('#dbe7e4');const cam=new T.PerspectiveCamera(40,1,.05,60),ct=new OrbitControls(cam,cv);ct.enableDamping=true;ct.dampingFactor=.1;ct.maxPolarAngle=1.55;
S.add(new T.HemisphereLight('#fffaf2','#a08d7c',2.1));const sun=new T.DirectionalLight('#fff0d8',2.6);sun.position.set(W+3.4,4.6,1.2);sun.target.position.set(W/2,0,L/2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-4.5,right:4.5,top:4.5,bottom:-4.5,near:.5,far:16});sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;S.add(sun,sun.target);
const pl=new T.PointLight('#ffe9cf',9,9,1.6);pl.position.set(PD+1.72,2.45,L/2);S.add(pl);
const root=new T.Group(),furn=new T.Group();S.add(root,furn);const{G,cort}=cuarto(root);
let op='A',st=estado('A'),mesh={},ed=false,sel=null,hist=[],vista='m';
// ---------- armado ----------
function hacer(id){if(mesh[id])furn.remove(mesh[id]);const d=DEF[id],s=st[id],g=new T.Group();MK[d.mk](g,mat(s.c,.65),s.w,d.d,d.h);g.userData.id=id;g.name='M_'+id;furn.add(g);mesh[id]=g;poner(id)}
function limitar(id){const d=DEF[id],s=st[id],v=s.r%2,hx=(v?d.d:s.w)/2,hz=(v?s.w:d.d)/2;if(d.wall){s.y=Math.min(Math.max(s.y,.4),2.3);if(s.r===0)s.z=hz;if(s.r===2)s.z=L-hz;if(s.r===3)s.x=W-hx;if(s.r===1)s.r=0}
 s.x=Math.min(Math.max(s.x,PD+hx),W-hx);s.z=Math.min(Math.max(s.z,hz),L-hz)}
function poner(id){limitar(id);const s=st[id],g=mesh[id];g.position.set(s.x,DEF[id].wall?s.y:0,s.z);g.rotation.y=s.r*Math.PI/2;g.visible=s.on}
const capas=()=>{const f=(k,v)=>G[k].visible=v,p=cam.position;f('x0',p.x>PD-.05);f('xW',p.x<W+.02);f('z0',p.z>-.02);f('zL',p.z<L+.02);f('ceil',p.y<H)};
function refrescar(){const m=medir(st),cj=Object.keys(DEF).filter(i=>st[i].on&&!DEF[i].chica).map(i=>caja(i,st[i])).filter(b=>b.x1>W-.155);
 cort.forEach(c=>{const t=cj.filter(b=>Math.min(b.z1,c.z1)-Math.max(b.z0,c.z0)>.02),alto=t.some(b=>b.y1>SILL+.02&&b.y0<1.2);c.larga.visible=!t.length;c.corta.visible=t.length>0&&!alto});
 $('dat').innerHTML=`<b>${ed?'Moviendo muebles':(op==='H'?'':op+' · ')+OPT[op].n}</b>${cambiado()&&!ed?'<em>Con cambios tuyos · </em>':''}${m.piso.toFixed(1).replace('.',',')} m² de piso libre`;
 if(ed){$('av').innerHTML=m.av.length?m.av.map(a=>`<li${/pisan|puerta/.test(a[0])?'':' class="av"'}>${a[0]}</li>`).join(''):'<li class="ok">Nada se pisa y la puerta abre bien</li>';lista();panel()}marcas(m);return m}
const cambiado=()=>{const b=estado(op);return Object.keys(DEF).some(i=>['x','z','r','y','on','c'].some(k=>typeof b[i][k]==='number'?Math.abs(b[i][k]-st[i][k])>.004:b[i][k]!==st[i][k]))};
// ---------- guardar y compartir ----------
const chico=()=>{const b=estado(op),o={};for(const i in DEF){const a=st[i],q=b[i];if(['x','z','r','y'].some(k=>Math.abs(a[k]-q[k])>.004)||a.on!==q.on||a.c!==q.c)o[i]=[Math.round(a.x*1000),Math.round(a.z*1000),a.r,Math.round(a.y*1000),a.on?1:0,a.c]}return o};
function aplicar(o){for(const i in o||{}){const a=o[i];if(!DEF[i]||!Array.isArray(a)||![0,1,2,3].every(k=>Number.isFinite(a[k])))continue;Object.assign(st[i],{x:a[0]/1000,z:a[1]/1000,r:((a[2]|0)%4+4)%4,y:a[3]/1000,on:!!a[4]});if(/^#[0-9a-f]{6}$/i.test(a[5]))st[i].c=a[5]}}
const guardar=()=>{try{localStorage.setItem(KEY+op,JSON.stringify(chico()))}catch(e){}};
function cargar(k,ex){op=k;st=estado(k);if(ex)aplicar(ex);else{try{aplicar(JSON.parse(localStorage.getItem(KEY+k)||'{}'))}catch(e){}}sel=null;hist=[];Object.keys(DEF).forEach(hacer);document.querySelectorAll('#ops button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));refrescar();$('vol').hidden=!cambiado()}
const enlace=()=>location.origin+location.pathname+'#'+op+'.'+btoa(JSON.stringify(chico())).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
function deEnlace(){const m=/^#([ABCDEH])\.([\w-]+)$/.exec(location.hash);if(!m)return false;try{cargar(m[1],JSON.parse(atob(m[2].replace(/-/g,'+').replace(/_/g,'/'))));guardar();aviso('Este es el armado que te compartieron');return true}catch(e){return false}}
let tA;function aviso(t){$('avi').textContent=t;$('avi').hidden=false;clearTimeout(tA);tA=setTimeout(()=>$('avi').hidden=true,4200)}
$('sha').onclick=async()=>{const u=enlace();if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title:'El cuarto de las chicas',url:u});return}catch(e){if(e.name==='AbortError')return}}
 try{await navigator.clipboard.writeText(u);aviso('Link copiado: pegalo en WhatsApp')}catch(e){$('lnk').hidden=false;$('lnk').value=u;$('lnk').select();aviso('Copiá el link de abajo')}};
// ---------- vistas ----------
let anim=null;
function camara(k){const ds={A:'z0',B:'z0',C:'xW',D:'xW',E:'zL',H:'xW'}[op],a=cam.aspect,z=a<1?1.28:a<1.5?1.1:1;
 return{m:{p:[W/2-5.6*z,6*z,op==='E'?L/2-1.5:L/2+.6],t:[W/2+.35,.75,L/2+.05],f:38},p:{p:[W/2+.02,30,L/2-.03],t:[W/2+.02,0,L/2],f:a<1?8.7/a:9.3},d:{p:[DX0+.42,1.55,.1],t:[W-.9,.9,L-.7],f:a<1?82:66},
 e:{z0:{p:[PD+.75,1.6,L-1.15],t:[W-.85,.95,.1],f:a<1?84:64},xW:{p:[PD+.12,1.6,1.35],t:[W,.85,1.75],f:a<1?84:66},zL:{p:[PD+.95,1.6,.75],t:[W-1.25,.9,L],f:a<1?84:64}}[ds]}[k]}
function ver(k,ya){vista=k;document.querySelectorAll('#cam button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));const v=camara(k),a=cam.position.clone(),b=ct.target.clone(),fa=cam.fov,p=new T.Vector3(...v.p),t=new T.Vector3(...v.t),t0=performance.now(),du=ya||matchMedia('(prefers-reduced-motion:reduce)').matches?0:700;
 anim=n=>{const q=du?Math.min(1,(n-t0)/du):1,e=q<.5?2*q*q:1-(2-2*q)**2/2;cam.position.lerpVectors(a,p,e);ct.target.lerpVectors(b,t,e);cam.fov=fa+(v.f-fa)*e;cam.updateProjectionMatrix();if(q>=1)anim=null};if(!du)anim(t0)}
[['m','Maqueta'],['p','De arriba'],['d','Desde la puerta'],['e','Hacia el escritorio']].forEach(([k,t])=>{const b=document.createElement('button');b.textContent=t;b.dataset.k=k;b.onclick=()=>ver(k);$('cam').append(b)});
Object.keys(OPT).forEach(k=>{const b=document.createElement('button');b.dataset.k=k;b.innerHTML=`<i style="background:${OPT[k].col}"></i>${k==='H'?'':k+' · '}${OPT[k].n}`;b.onclick=()=>{cargar(k);if(vista==='e')ver('e');b.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})};$('ops').append(b)});
// ---------- modo edición ----------
const caja3=new T.Box3Helper(new T.Box3(),'#d9482f');caja3.material.depthTest=false;caja3.renderOrder=9;caja3.visible=false;S.add(caja3);
const rojo=new T.Group();S.add(rojo);const mR=new T.MeshBasicMaterial({color:'#e2332a',transparent:true,opacity:.45,depthWrite:false});
const cot=new T.Group();S.add(cot);const mL=new T.LineBasicMaterial({color:'#d9482f',depthTest:false});const eti=[0,1,2,3].map(()=>{const e=document.createElement('span');e.className='cota';e.hidden=true;$('v').append(e);return{e,p:new T.Vector3()}});
function marcas(m){rojo.clear();cot.clear();eti.forEach(e=>e.on=false);caja3.visible=!!(ed&&sel);if(!ed)return;
 const mal=new Set();m.av.forEach(a=>{if(/pisan|puerta/.test(a[0]))a.slice(1).forEach(i=>mal.add(i))});mal.forEach(i=>{const b=caja(i,st[i]),o=new T.Mesh(new T.BoxGeometry(b.x1-b.x0+.01,b.y1-b.y0+.02,b.z1-b.z0+.01),mR);o.position.set((b.x0+b.x1)/2,(b.y0+b.y1)/2,(b.z0+b.z1)/2);rojo.add(o)});
 if(!sel)return;const b=caja(sel,st[sel]);caja3.box.set(new T.Vector3(b.x0,b.y0,b.z0),new T.Vector3(b.x1,b.y1,b.z1));
 // distancia libre a cada lado, hasta la pared o el mueble más cercano
 const o=Object.keys(DEF).filter(i=>i!==sel&&st[i].on).map(i=>caja(i,st[i])).filter(q=>Math.min(q.y1,b.y1)-Math.max(q.y0,b.y0)>.02),cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2,ez=o.filter(q=>q.z0<b.z1-.01&&q.z1>b.z0+.01),ex=o.filter(q=>q.x0<b.x1-.01&&q.x1>b.x0+.01),y=Math.min(b.y1+.03,2.4);
 const li=[[[b.x0,cz],[Math.max(PD,...ez.filter(q=>q.x1<=b.x0+.012).map(q=>q.x1)),cz]],[[b.x1,cz],[Math.min(W,...ez.filter(q=>q.x0>=b.x1-.012).map(q=>q.x0)),cz]],[[cx,b.z0],[cx,Math.max(0,...ex.filter(q=>q.z1<=b.z0+.012).map(q=>q.z1))]],[[cx,b.z1],[cx,Math.min(L,...ex.filter(q=>q.z0>=b.z1-.012).map(q=>q.z0))]]];
 li.forEach(([p,q],i)=>{const d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<.015)return;const l=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(p[0],y,p[1]),new T.Vector3(q[0],y,q[1])]),mL);l.renderOrder=9;cot.add(l);eti[i].p.set((p[0]+q[0])/2,y,(p[1]+q[1])/2);eti[i].e.textContent=Math.round(d*100)+' cm';eti[i].on=true})}
const COL=['#f6f3ee','#d6ad72','#c9a173','#8a6243','#9a9a96','#f0a9bb','#9fd1c7','#a9c6d8','#5a3b69','#6e1e2e'];
COL.forEach(c=>{const b=document.createElement('button');b.style.background=c;b.setAttribute('aria-label','Color '+c);b.onclick=()=>{foto();st[sel].c=c;hacer(sel);fin()};$('cols').append(b)});
function panel(){$('pan').hidden=!sel;$('tip').hidden=!!sel;if(!sel)return;const d=DEF[sel],s=st[sel],cm=v=>Math.round(v*100);$('pn').textContent=d.n;$('pm').textContent=`${cm(s.w)} × ${cm(d.d)} cm${d.wall?` · a ${cm(s.y)} cm del piso`:` · alto ${cm(d.h)} cm`}${d.est?' (medida estimada)':''}`;$('gir').hidden=!!d.wall;$('sub').hidden=$('baj').hidden=!d.wall}
function lista(){$('lis').innerHTML='';Object.keys(DEF).forEach(i=>{const b=document.createElement('button');b.textContent=(st[i].on?'':'+ ')+DEF[i].n;b.setAttribute('aria-pressed',st[i].on);b.className=sel===i?'s':'';b.onclick=()=>{if(!st[i].on){foto();st[i].on=true;poner(i);sel=i;fin()}else{sel=i;refrescar()}};$('lis').append(b)})}
const foto=()=>{hist.push(JSON.stringify(st));if(hist.length>60)hist.shift()};
function fin(){guardar();$('des').disabled=!hist.length;$('vol').hidden=!cambiado();refrescar()}
function editar(v){ed=v;sel=null;document.body.classList.toggle('ed',v);$('edi').hidden=!v;$('no').hidden=v;$('mov').textContent=v?'Listo':'Mover muebles';$('mov').setAttribute('aria-pressed',v);ct.enableRotate=!v||vista!=='p';if(v)ver('p');else ver('m');$('des').disabled=!hist.length;refrescar();$('v').scrollIntoView({block:'start',behavior:'smooth'})}
$('mov').onclick=()=>editar(!ed);
$('des').onclick=()=>{if(!hist.length)return;st=JSON.parse(hist.pop());if(sel&&!st[sel].on)sel=null;Object.keys(DEF).forEach(hacer);fin()};
$('gir').onclick=()=>{foto();st[sel].r=(st[sel].r+1)%4;poner(sel);fin()};$('sac').onclick=()=>{foto();st[sel].on=false;poner(sel);sel=null;fin()};
$('vol').onclick=()=>{const v=JSON.stringify(st);st=estado(op);hist.push(v);sel=null;Object.keys(DEF).forEach(hacer);fin();aviso('Volvió al armado original')};
const paso=(dx,dz,dy)=>{if(!sel)return;foto();const s=st[sel];s.x+=dx;s.z+=dz;s.y+=dy||0;poner(sel);fin()};
$('sub').onclick=()=>paso(0,0,.05);$('baj').onclick=()=>paso(0,0,-.05);
// flechas según cómo se ve en pantalla
const dir=(sx,sy)=>{const f=new T.Vector3().subVectors(ct.target,cam.position);if(Math.hypot(f.x,f.z)<.3)f.set(0,0,-1).applyQuaternion(cam.quaternion).set(new T.Vector3(0,1,0).applyQuaternion(cam.quaternion).x,0,new T.Vector3(0,1,0).applyQuaternion(cam.quaternion).z);const u=Math.abs(f.x)>Math.abs(f.z)?[Math.sign(f.x),0]:[0,Math.sign(f.z)],r=[-u[1],u[0]];paso((u[0]*sy+r[0]*sx)*.05,(u[1]*sy+r[1]*sx)*.05)};
[['izq',-1,0],['der',1,0],['arr',0,1],['aba',0,-1]].forEach(([i,x,y])=>$(i).onclick=()=>dir(x,y));
addEventListener('keydown',e=>{if(!ed||/INPUT|TEXTAREA/.test(e.target.tagName))return;const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(k&&sel){e.preventDefault();dir(...k)}else if(e.key.toLowerCase()==='r'&&sel&&!DEF[sel].wall)$('gir').click();else if(e.key==='Escape'){sel=null;refrescar()}else if((e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();$('des').click()}});
// arrastre
const ray=new T.Raycaster(),nd=new T.Vector2();let dr=null;const apunta=e=>{const r=cv.getBoundingClientRect();nd.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(nd,cam)};
const plano=y=>{const p=new T.Vector3();return ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-y),p)?p:null};
const pared=id=>{const b=caja(id,st[id]);return[[b.x0-PD,1],[W-b.x1,3],[b.z0,0],[L-b.z1,2]].sort((a,b)=>a[0]-b[0])[0]};
$('v').addEventListener('pointerdown',e=>{if(!ed||e.target!==cv||dr)return;apunta(e);const h=ray.intersectObjects(Object.keys(DEF).filter(i=>st[i].on).map(i=>mesh[i]),true)[0];if(!h){if(sel){sel=null;refrescar()}return}
 let o=h.object;while(o.userData.id===undefined)o=o.parent;const id=o.userData.id;sel=id;const y=h.point.y,p=plano(y);if(!p)return;e.stopPropagation();dr={id,y,dx:st[id].x-p.x,dz:st[id].z-p.z,pid:e.pointerId,ini:JSON.stringify(st),mv:false,w:pared(id)[1]};ct.enabled=false;cv.setPointerCapture(e.pointerId);refrescar()},true);
cv.addEventListener('pointermove',e=>{if(!dr){if(ed&&e.pointerType==='mouse'){apunta(e);cv.style.cursor=ray.intersectObjects(furn.children.filter(g=>g.visible),true).length?'grab':''}return}if(e.pointerId!==dr.pid)return;apunta(e);const p=plano(dr.y);if(!p)return;const id=dr.id,d=DEF[id],s=st[id];s.x=p.x+dr.dx;s.z=p.z+dr.dz;dr.mv=true;
 if(d.wall){const q=[[s.z,0],[L-s.z,2],[W-s.x,3]].sort((a,b)=>a[0]-b[0])[0];if(q[1]!==s.r)s.r=q[1]}
 else{limitar(id);const q=pared(id);if(q[0]<.2&&q[1]!==dr.w&&!d.chica){s.r=q[1];dr.w=q[1]}
  // imán suave a paredes y muebles
  const b=caja(id,s),o=Object.keys(DEF).filter(i=>i!==id&&st[i].on&&!DEF[i].wall).map(i=>caja(i,st[i])),X=[PD-b.x0,W-b.x1],Z=[-b.z0,L-b.z1];o.forEach(c=>{if(c.z0<b.z1&&c.z1>b.z0)X.push(c.x1-b.x0,c.x0-b.x1);if(c.x0<b.x1&&c.x1>b.x0)Z.push(c.z1-b.z0,c.z0-b.z1)});if(!d.chica){const mn=a=>a.sort((u,v)=>Math.abs(u)-Math.abs(v))[0];if(Math.abs(mn(X))<.06)s.x+=X[0];if(Math.abs(mn(Z))<.06)s.z+=Z[0]}}
 poner(id);refrescar()});
const suelta=e=>{if(!dr||e.pointerId!==dr.pid)return;if(dr.mv)hist.push(dr.ini);dr=null;ct.enabled=true;fin()};cv.addEventListener('pointerup',suelta);cv.addEventListener('pointercancel',suelta);
// ---------- informe ----------
const F=k=>medir(estado(k)),c1=v=>v.toFixed(1).replace('.',',');
const TX={
 A:{d:'El escritorio va en la pared de la puerta y las dos torres ocupan el hueco que dejan la cocinita y la heladerita.',a:'Tenés las dos torres y ninguna tapa la ventana',e:'Las torres no quedan pegadas al escritorio: están en la pared de enfrente',c:'Escritorio y 2 torres'},
 B:{d:'El mismo escritorio en la pared de la puerta, con dos estantes largos arriba en lugar de las torres.',a:'Es la más liviana: más piso libre, todo a mano y la ventana sin nada adelante',e:'Sin los 8 cajones de las torres, hay que agujerear la pared y los estantes tapan parte de los vinilos',c:'Escritorio y 2 estantes (la más económica)'},
 C:{d:'El mueble tal como lo venden, con una torre de cada lado, en la pared de la ventana y contra la cucheta.',a:'Queda como en la foto que te gustó, con luz natural de frente',e:'Una torre tapa 15 cm de ventana: esa hoja no abre del todo y esa cortina no baja',c:'Escritorio y 2 torres'},
 D:{d:'El escritorio bajo la ventana con una torre del lado de la puerta. Los estantes van en la pared de la puerta.',a:'No tapa la ventana y combina torre y estantes',e:'Hay que agujerear y las cortinas quedan cortas sobre el escritorio',c:'Escritorio, 1 torre y 2 estantes'},
 E:{d:'El mueble completo en la pared verde. Para eso, la cucheta pasa a la pared de la ventana.',a:'El escritorio completo, sin cortes, y lejos de la ventana',e:'La cucheta tapa casi media ventana y la cama de arriba queda pegada al vidrio: no iría sin reja o red',c:'Escritorio, 2 torres y mover la cucheta'}};
const px=v=>(v*100).toFixed(1);
function planta(k){const s=estado(k),o=Object.keys(DEF).filter(i=>s[i].on).sort((a,b)=>(DEF[a].wall||0)-(DEF[b].wall||0)),X=v=>px(W-v),Z=v=>px(L-v);
 let tx='',h=`<svg viewBox="-14 -14 ${(W*100+28).toFixed(0)} ${(L*100+28).toFixed(0)}" role="img" aria-label="Planta de la opción ${k}: ${OPT[k].n}"><rect width="${px(W)}" height="${px(L)}" class="pi"/><rect x="${X(PD)}" width="${px(PD)}" height="${px(L)}" class="pc"/><text x="${X(PD/2)}" y="${Z(L/2)}" transform="rotate(-90 ${X(PD/2)} ${Z(L/2)})">Placard</text>
 <path class="pa" d="M${X(DX0)} ${Z(-.06)}H${X(-.07)}V${Z(L+.07)}H${X(W+.07)}V${Z(-.06)}H${X(DX1)}"/><path class="ve" d="M${X(W+.07)} ${Z(WZ0)}V${Z(WZ1)}"/><path class="pu" d="M${X(DX0)} ${Z(0)}V${Z(.72)}A72 72 0 0 0 ${X(DX1)} ${Z(0)}"/>`;
 o.forEach(i=>{if(i==='perchero')return;const b=caja(i,s[i]),t=/torre|escritorio|estante/.test(i),w=(b.x1-b.x0)*100,a=(b.z1-b.z0)*100;h+=`<rect x="${X(b.x1)}" y="${Z(b.z1)}" width="${w.toFixed(1)}" height="${a.toFixed(1)}" rx="4" class="${DEF[i].wall?'es':t?'nu':'mu'}"/>`;const n={cucheta:'Cucheta',escritorio:'Escritorio',torre1:'Torre',torre2:'Torre',munecas:'Muñecas',sillon:'Sillón'}[i];
  if(n){const g=a>w*1.15,x=X((b.x0+b.x1)/2),y=Z((b.z0+b.z1)/2+(i==='escritorio'&&s.estante1.on&&s.estante1.x-.2>b.x0&&b.z0<.1?.09:0));tx+=`<text x="${x}" y="${y}" class="${t?'tn':''} ${Math.max(w,a)<70?'ch':''}" ${g?`transform="rotate(-90 ${x} ${y})"`:''}>${n}</text>`}});return h+tx+'</svg>'}
let ht='';for(const k of 'ABCDE'){const m=F(k),t=TX[k];ht+=`<article class="op" id="op${k}"><div class="w"><figure tabindex="0" aria-label="Fotos y planta de la opción ${k}"><img loading="lazy" src="img/a${k}.webp" alt="${OPT[k].n}, vista desde arriba"><img loading="lazy" src="img/p${k}.webp" alt="${OPT[k].n}, el escritorio visto desde adentro">${k==='A'?`<img loading="lazy" src="img/qA.webp" alt="${OPT[k].n}, las torres vistas desde la puerta">`:''}<div class="pl">${planta(k)}</div></figure><div><h3><i style="background:${OPT[k].col}">${k}</i>${OPT[k].n}</h3><p>${t.d}</p><div class="nu3"><span><b>${m.cajones}</b>cajones</span><span><b>${c1(m.estantes)} m</b>de estante</span><span><b>${c1(m.piso)} m²</b>de piso libre</span></div><dl><dt>A favor</dt><dd>${t.a}</dd><dt>En contra</dt><dd>${t.e}</dd><dt>Comprar</dt><dd>${t.c}</dd></dl><button class="go" data-go="${k}">Ver la ${k} en 3D</button></div></div></article>`}$('lista').insertAdjacentHTML('beforeend',ht);
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{if(ed)editar(false);cargar(b.dataset.go);ver('m');$('v').scrollIntoView({behavior:'smooth',block:'start'})});
$('abr').oninput=e=>$('ab').style.setProperty('--x',e.target.value+'%');
const mA=F('A');$('n1').textContent=mA.cajones;$('n2').textContent=c1(mA.estantes)+' m';$('n3').textContent=c1(mA.piso)+' m²';
// puntaje: guardado, a mano, ventana, piso, precio, pocos cambios (0 a 10, estimado)
const CR=[['Lugar para guardar','#1f6fb5'],['Todo a mano','#3f9d96'],['Ventana libre','#e0a326'],['Piso libre','#7a4a9c'],['Precio','#5b9b3c'],['Pocos cambios','#8d6a4f']],
 PT={A:[9,5,9,7,4,9],B:[5,8,10,9,8,6],C:[9,10,5,7,4,8],D:[7,9,8,7,5,6],E:[9,10,3,7,4,4]},
 PF=[['Equilibrado',[3,2,3,2,1,2]],['Que esté todo junto',[2,7,2,1,1,1]],['Guardar mucho',[7,2,2,1,1,1]],['Lugar para jugar',[1,1,2,7,1,1]],['Gastar poco',[1,1,2,1,7,1]]];
const POR=['Es la que mejor reparte: torres, ventana libre y nada que agujerear.','La que tiene cajones, estantes y mesa en un solo lugar.','12 cajones, 3,4 m de estante y todo al lado de la mesa.','La que deja más piso para jugar.','La que resuelve el escritorio comprando menos.'];
$('lg').innerHTML=CR.map(c=>`<span style="--k:${c[1]}">${c[0]}</span>`).join('');
function perfil(n){document.querySelectorAll('#pf button').forEach((b,i)=>b.setAttribute('aria-pressed',i===n));const w=PF[n][1],t=w.reduce((a,b)=>a+b),o=Object.keys(PT).map(k=>({k,s:PT[k].reduce((a,v,i)=>a+v*w[i],0)*10/t})).sort((a,b)=>b.s-a.s);$('gan').textContent=`Gana la ${o[0].k}: ${OPT[o[0].k].n.toLowerCase()}`;$('ganp').textContent=`${POR[n]} ${o[0].s-o[1].s<3?'Muy cerca':'Segunda'}, la ${o[1].k}.`;
 $('pt').innerHTML=o.map(q=>`<button data-k="${q.k}"><b>${q.k} · ${OPT[q.k].n}</b><span>${Math.round(q.s)}</span><span class="b">${PT[q.k].map((v,i)=>`<i style="width:${v*w[i]*10/t}%;background:${CR[i][1]}"></i>`).join('')}</span></button>`).join('');$('pt').querySelectorAll('button').forEach(b=>b.onclick=()=>$('op'+b.dataset.k).scrollIntoView({behavior:'smooth'}))}
PF.forEach((p,i)=>{const b=document.createElement('button');b.textContent=p[0];b.onclick=()=>perfil(i);$('pf').append(b)});perfil(0);
// ---------- bucle ----------
function talla(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}new ResizeObserver(()=>{talla();if(!ed)ver(vista,true)}).observe(cv);
ct.addEventListener('start',()=>anim=null);const v3=new T.Vector3();
function cuadro(n){requestAnimationFrame(cuadro);if(anim)anim(n);ct.enableRotate=!(ed&&vista==='p');ct.touches.ONE=ed&&vista==='p'?T.TOUCH.PAN:T.TOUCH.ROTATE;ct.update();capas();R.render(S,cam);const w=cv.clientWidth,h=cv.clientHeight;eti.forEach(t=>{t.e.hidden=!t.on;if(t.on){v3.copy(t.p).project(cam);t.e.style.transform=`translate(-50%,-50%) translate(${(v3.x+1)/2*w}px,${(1-v3.y)/2*h}px)`}})}
talla();if(!deEnlace())cargar('A');ver('m',true);$('ld').remove();requestAnimationFrame(cuadro);addEventListener('hashchange',deEnlace);
if(/^localhost$/.test(location.hostname))window.__c={cargar,ver,editar,st:()=>st,root,furn,G,cort,medir,estado,OPT,T,enlace,refrescar,cam};
