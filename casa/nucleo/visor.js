// Visor 3D. Se carga recién cuando se toca «3D».
import * as T from 'three';
import {OrbitControls} from '/casa-cuarto/lib/OrbitControls.js';
import {MUEBLES} from './muebles.js?v=5';
import {luzFoto,rcaja,rincon,cosas,une} from './foto.js?v=5';
const TEX=new URL('tex/',import.meta.url).href,TX3=new URL('tex3d/',import.meta.url).href;
const MADERA={roble:'#dcbc8e','pinotea-miel':'#b9783f','pinotea-oscura':'#7c4a2b','gris-madera':'#a59b8f'},LISO={melamina:'#f8f6f1',aqua:'#bfe0d2'};
export function visor(el,o){const mu=MUEBLES[o.mueble],A=o.ambientes;let amb=A.find(a=>a.id===mu.propio);
 el.innerHTML='<canvas></canvas><div class="v3pie"><label>Probarlo en <select></select></label><p></p></div>';const cv=el.querySelector('canvas'),se=el.querySelector('select'),tx=el.querySelector('p');
 se.innerHTML=A.filter(a=>a.l&&(a.id===mu.propio||a.id!=='nicho')&&a.id!=='terraza').map(a=>`<option value="${a.id}" ${a.id===amb.id?'selected':''}>${a.n}${a.id===mu.propio?' (su lugar)':''}</option>`).join('');
 const R=new T.WebGLRenderer({canvas:cv,antialias:false}),dpr=Math.min(devicePixelRatio,2);
 const S=new T.Scene();S.background=new T.Color('#d3e8df');const cam=new T.PerspectiveCamera(36,1,.1,60),C=new OrbitControls(cam,cv);C.enablePan=false;C.minPolarAngle=.6;C.maxPolarAngle=1.55;
 const cx=mu.a/2,sol=new T.Vector3(-.62,.62,.78).normalize(),en=new T.Vector3(cx+.35,mu.h*.5+.75,0).addScaledVector(sol,1.7),hu=[];[-1,1].forEach(a=>[0,1,2].forEach(k=>hu.push([a>0?.03:-.62,-.95+k*.64,a>0?.62:-.03,-.36+k*.64])));
 const F=luzFoto(T,R,S,{centro:new T.Vector3(cx,1.05,1.2),medio:3.6,sol:sol.toArray(),ventana:[-1,.5,.62],reja:{en:en.toArray(),giro:0,huecos:hu},n:matchMedia('(pointer:coarse)').matches?72:110,luz:{sol:3.1,vent:1.7,cielo:1.75,resto:.16,exp:1.05}});
 const Lo=new T.TextureLoader(),K={},ima=(u,rx,ry,c)=>{const t=Lo.load(u,dib);if(c)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t},st=q=>new T.MeshStandardMaterial(q),cl=(c,k)=>new T.Color(c).multiplyScalar(k);
 const VE=ima(TX3+'veta.jpg',1/1.15,1/.58),TE=ima(TX3+'tela.jpg',14,14);
 const mat=id=>K[id]||(K[id]=MADERA[id]?st({map:VE,color:cl(MADERA[id],1.27),roughness:.46}):LISO[id]||id[0]==='#'?st({color:LISO[id]||id,roughness:.48}):st({map:ima(TEX+id+'.webp',1/1.5,1/1.5,1),roughness:.5}));
 const piso=id=>K['p'+id]||(K['p'+id]=/pinotea/.test(id)?st({map:ima(TX3+'pinotea.jpg',1/1.75,1/1.75,1),color:id==='pinotea-oscura'?'#b09a8c':'#ffffff',roughness:.36}):id==='gris-madera'?st({map:ima(TX3+'gris.jpg',1/1.5,1/1.5,1),color:cl('#fffaf4',1.35),roughness:.42}):st({map:ima(TEX+id+'.webp',1/1.5,1/1.5,1),roughness:.4}));
 const tela=c=>st({map:TE,color:cl(c,1.75),roughness:.95}),lat=st({color:'#dbb47e',roughness:.34,metalness:.55}),osc=st({color:'#4a4038',roughness:.9});
 const M={hoja:st({color:'#f3ead8',roughness:.9}),oro:st({color:'#f7e3bd',roughness:.6}),maceta:st({color:'#f6efe6',roughness:.45}),osc,lat,verde:['#5f9a6a','#7db583'].map(c=>st({color:c,roughness:.6,side:T.DoubleSide})),
  col:['#e98a70','#6fb7a2','#f0b7a6','#a9d6c8','#f7d9bd','#cfe3d6','#c98f78'].map(c=>st({color:c,roughness:.55})),tela:['#eed3b2','#f3b9a6','#b9ddd0'].map(tela),pantalla:st({color:'#fff3df',emissive:'#ffcf95',emissiveIntensity:.7,roughness:.9,side:T.DoubleSide}),tv:st({color:'#0d0f11',roughness:.12,metalness:.2})};
 const foco=new T.PointLight('#ffd3a0',0,2.2,2);S.add(foco);const X=cosas(T,M);
 let grupo,p=0,vivo=1,mov=2,nv=0;function dib(){mov=2;if(!p&&vivo)p=requestAnimationFrame(bucle)}
 function bucle(){p=0;if(!vivo)return;let sigue=true;if(mov>0){mov--;nv=0;F.mueve(cam)}else if(!document.hidden){if(nv){nv=0;F.cambia(cam)}sigue=F.paso(cam)}if(sigue)p=requestAnimationFrame(bucle)}C.addEventListener('change',dib);document.addEventListener('visibilitychange',dib);
 const casco=(g,w,h,d,x,y,z,m)=>{const b=new T.Mesh(rcaja(T,w,h,d,.001),m);b.position.set(x+w/2,y+h/2,z+d/2);b.receiveShadow=true;g.add(b);return b};
 function arma(){if(grupo){S.remove(grupo);grupo.traverse(x=>x.geometry&&x.geometry.dispose())}grupo=new T.Group();const casa=amb.id===mu.propio,l=casa?Math.max(amb.l,mu.a):amb.l,a=casa&&amb.a<1?2.4:amb.a,h=amb.h||2.75,x0=casa&&mu.propio==='sum'?-1.0:(l-mu.a)/2*-1,nic=casa&&mu.propio==='nicho',L0=nic?-1.3:x0,LL=nic?3.56:l;
  const pa=rincon(st({color:'#f4eee2',roughness:.95}),[L0,0,0],[nic||(casa&&mu.propio==='sum')?99:L0+LL,99,99]),zo=st({color:'#f7f4ee',roughness:.6}),pi=piso(amb.piso3d||'roble');
  {const f=new T.Mesh(new T.PlaneGeometry(LL,a),pi),u=f.geometry.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*LL,u.getY(i)*a);f.rotation.x=-Math.PI/2;f.position.set(L0+LL/2,0,a/2);f.receiveShadow=true;grupo.add(f)}
  if(nic){casco(grupo,1.3,h+.5,.1,-1.3,0,.15,pa);casco(grupo,1.3,h+.5,.1,.96,0,.15,pa);casco(grupo,.96,.5,.1,0,h,.15,pa);casco(grupo,.96,h,.02,0,0,-.03,pa);casco(grupo,1.3,.09,.014,-1.3,0,.25,zo);casco(grupo,1.3,.09,.014,.96,0,.25,zo)}
  else{casco(grupo,l,h,.1,L0,0,-.1,pa);if(!(casa&&mu.propio==='sum')){casco(grupo,.1,h,a,L0-.1,0,0,pa);casco(grupo,.014,.09,a,L0,0,0,zo)}if(casa&&mu.pared)mu.pared(T,(w,d,x)=>d>.01&&casco(grupo,w,h,d,x,0,0,pa));if(!casa){casco(grupo,-x0,.09,.014,x0,0,0,zo);if(l-mu.a+x0>.02)casco(grupo,l-mu.a+x0,.09,.014,mu.a,0,0,zo)}else casco(grupo,1,.09,.014,-1,0,0,zo)}
  const m=mu.arma(T,mat,o.sel(),casa,X,M);foco.intensity=m.userData.foco?.5:0;if(m.userData.foco)foco.position.fromArray(m.userData.foco);une(T,m);grupo.add(m);S.add(grupo);F.mate();
  const falta=mu.a-Math.max(amb.l,amb.a),alto=amb.h&&mu.h>amb.h;tx.textContent=casa?'Medidas del plano'+(mu.nota?', '+mu.nota:''):falta>0?`No entra: le faltan ${falta.toFixed(2).replace('.',',')} m de pared`:alto?'No entra de alto':`Entra: sobran ${(Math.max(amb.l,amb.a)-mu.a).toFixed(2).replace('.',',')} m de pared`+(amb.h?'':' (altura sin medir)');tx.className=!casa&&(falta>0||alto)?'no':'';nv=1;if(!p&&vivo)p=requestAnimationFrame(bucle)}
 function camara(){const w=el.clientWidth;if(!w)return;const hh=Math.round(Math.max(320,Math.min(w*.76,620)));R.setPixelRatio(dpr);R.setSize(w,hh,false);F.tam(w*dpr,hh*dpr);cv.style.height=hh+'px';cam.aspect=w/hh;const r=Math.max(mu.a*1.1,mu.h*1.2,2.4),d=(cam.aspect<1.3?1.9:1.6)*r;C.target.set(cx,Math.min(1.08,mu.h*.55+.35),.3);cam.position.set(cx+d*.36,1.6,d*.95+.3);C.minDistance=r*.6;C.maxDistance=r*3;cam.updateProjectionMatrix();C.update();dib()}
 let an=0;const ro=new ResizeObserver(()=>{if(!el.isConnected)return fin();if(el.clientWidth!==an){an=el.clientWidth;camara()}});ro.observe(el);
 se.onchange=()=>{amb=A.find(a=>a.id===se.value);arma();camara()};addEventListener('sel',arma);arma();camara();
 function fin(){if(!vivo)return;vivo=0;ro.disconnect();removeEventListener('sel',arma);removeEventListener('hashchange',fin);document.removeEventListener('visibilitychange',dib);F.libera();R.dispose();R.forceContextLoss()}addEventListener('hashchange',fin)}
