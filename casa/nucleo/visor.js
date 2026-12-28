// Visor 3D. Se carga recién cuando se toca «Abrir en 3D».
import * as T from 'three';
import {OrbitControls} from '/casa-cuarto/lib/OrbitControls.js';
import {MUEBLES} from './muebles.js';
const TEX=new URL('tex/',import.meta.url).href;
export function visor(el,o){const mu=MUEBLES[o.mueble],A=o.ambientes;let amb=A.find(a=>a.id===mu.propio);
 el.innerHTML='<canvas></canvas><div class="v3pie"><label>Probarlo en <select></select></label><p></p></div>';const cv=el.querySelector('canvas'),se=el.querySelector('select'),tx=el.querySelector('p');
 se.innerHTML=A.filter(a=>a.l&&(a.id===mu.propio||a.id!=='nicho')&&a.id!=='terraza').map(a=>`<option value="${a.id}" ${a.id===amb.id?'selected':''}>${a.n}${a.id===mu.propio?' (su lugar)':''}</option>`).join('');
 const R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.02;
 const S=new T.Scene();S.background=new T.Color('#cfe8de');const cam=new T.PerspectiveCamera(38,1,.1,60),C=new OrbitControls(cam,cv);C.enablePan=false;C.minPolarAngle=.6;C.maxPolarAngle=1.56;C.addEventListener('change',dib);
 S.add(new T.HemisphereLight('#fffaf2','#b9ada0',1.9));const sol=new T.DirectionalLight('#ffe6c8',2.1);sol.castShadow=true;sol.shadow.mapSize.set(1024,1024);Object.assign(sol.shadow.camera,{left:-4.5,right:4.5,top:4.5,bottom:-4.5});sol.shadow.radius=5;sol.shadow.bias=-.0008;S.add(sol,sol.target);
 const L=new T.TextureLoader(),K={};const mat=(id,rx=1,ry=1)=>{const k=id+rx+'|'+ry;if(K[k])return K[k];if(id[0]==='#')return K[k]=new T.MeshStandardMaterial({color:id,roughness:.85});const t=L.load(TEX+id+'.webp',dib);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return K[k]=new T.MeshStandardMaterial({map:t,roughness:.62})};
 let grupo,p=0,vivo=1;function dib(){if(p||!vivo)return;p=requestAnimationFrame(()=>{p=0;R.render(S,cam)})}
 const caja=(g,w,h,d,x,y,z,m)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x+w/2,y+h/2,z+d/2);b.castShadow=b.receiveShadow=true;g.add(b)};
 function arma(){if(grupo){S.remove(grupo);grupo.traverse(x=>x.geometry&&x.geometry.dispose())}grupo=new T.Group();const casa=amb.id===mu.propio,l=casa?Math.max(amb.l,mu.a):amb.l,a=casa&&amb.a<1?1.6:amb.a,h=amb.h||2.6,x0=casa&&mu.propio==='sum'?-1.0:(l-mu.a)/2*-1,pa=mat('#eee9dd');
  const L0=casa&&mu.propio==='nicho'?-1.0:x0,LL=casa&&mu.propio==='nicho'?2.96:l;caja(grupo,LL,.02,a,L0,-.02,0,mat(amb.piso3d||'roble',LL/1.5,a/1.5));
  if(casa&&mu.propio==='nicho'){caja(grupo,1,h+.3,.1,-1,0,.15,pa);caja(grupo,1,h+.3,.1,.96,0,.15,pa);caja(grupo,.96,.3,.1,0,h,.15,pa);caja(grupo,.96,h,.02,0,0,-.03,pa)}
  else{caja(grupo,l,h,.1,L0,0,-.1,pa);if(!(casa&&mu.propio==='sum'))caja(grupo,.1,h,a,L0-.1,0,0,mat('#e3ded1'));if(casa&&mu.pared)mu.pared(T,(w,d,x)=>d>.01&&caja(grupo,w,h,d,x,0,0,pa))}
  grupo.add(mu.arma(T,mat,o.sel(),casa));S.add(grupo);
  const falta=mu.a-Math.max(amb.l,amb.a),alto=amb.h&&mu.h>amb.h;tx.textContent=casa?'Medidas del plano'+(mu.nota?', '+mu.nota:''):falta>0?`No entra: le faltan ${falta.toFixed(2).replace('.',',')} m de pared`:alto?'No entra de alto':`Entra: sobran ${(Math.max(amb.l,amb.a)-mu.a).toFixed(2).replace('.',',')} m de pared`+(amb.h?'':' (altura sin medir)');tx.className=!casa&&(falta>0||alto)?'no':'';dib()}
 function camara(){const w=el.clientWidth;if(!w)return;const hh=Math.round(Math.max(300,Math.min(w*.72,600)));R.setSize(w,hh,false);cv.style.height=hh+'px';cam.aspect=w/hh;const cx=mu.a/2,r=Math.max(mu.a*1.15,mu.h*1.25,2.4),d=(cam.aspect<1.3?1.95:1.6)*r;C.target.set(cx,Math.min(1.05,mu.h*.55+.35),.3);cam.position.set(cx+d*.42,1.75,d*.95+.3);C.minDistance=r*.8;C.maxDistance=r*3.2;sol.position.set(cx-2.6,3.8,4.2);sol.target.position.set(cx,.6,0);cam.updateProjectionMatrix();C.update();dib()}
 let an=0;const ro=new ResizeObserver(()=>{if(!el.isConnected)return fin();if(el.clientWidth!==an){an=el.clientWidth;camara()}});ro.observe(el);
 se.onchange=()=>{amb=A.find(a=>a.id===se.value);arma();camara()};addEventListener('sel',arma);arma();camara();
 function fin(){if(!vivo)return;vivo=0;ro.disconnect();removeEventListener('sel',arma);removeEventListener('hashchange',fin);R.dispose();R.forceContextLoss()}addEventListener('hashchange',fin)}
