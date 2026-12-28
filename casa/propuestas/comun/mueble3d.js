// Mueble de TV del SUM en 3D, con las medidas del plano. Se carga recién cuando se toca «Abrir en 3D».
import * as T from 'three';
import {OrbitControls} from '/casa-cuarto/lib/OrbitControls.js';
export function arma(el,o={}){
 const cv=document.createElement('canvas');el.append(cv);const R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.98;
 const S=new T.Scene();if(o.fondo)S.background=new T.Color(o.fondo);const cam=new T.PerspectiveCamera(38,1,.1,40);
 S.add(new T.HemisphereLight('#ffffff','#8d877f',1.15));const sol=new T.DirectionalLight('#fff0de',2.9);sol.position.set(-2.4,3.4,3.6);sol.castShadow=true;sol.shadow.mapSize.set(1024,1024);Object.assign(sol.shadow.camera,{left:-3,right:3,top:3,bottom:-1});sol.shadow.radius=5;sol.shadow.bias=-.0008;S.add(sol);
 const L=new T.TextureLoader(),cache={};const mat=(id,rx=1,ry=1)=>{const k=id+rx+ry;if(cache[k])return cache[k];const t=L.load(BASE+'tex/'+id+'.webp',dib);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return cache[k]=new T.MeshStandardMaterial({map:t,roughness:.62})};
 const liso=(c,r=.7)=>new T.MeshStandardMaterial({color:c,roughness:r});
 const caja=(w,h,d,x,y,z,m)=>{const g=new T.Mesh(new T.BoxGeometry(w,h,d),m);g.position.set(x+w/2,y+h/2,z-d/2);g.castShadow=g.receiveShadow=true;S.add(g);return g};
 // Frente recto en z=0; el fondo sigue la pared: 0,59 / 0,45 / 0,19
 const K=2.88/2.82,MO=[['c',.81,.59],['p',.54,.45],['p',.54,.45],['p',.54,.45],['c',.39,.19]];let x=0;const fr=[],ta=[];const pared=liso('#dcdcd3',.95);
 MO.forEach(([t,w,d],i)=>{const W=w*K;caja(W,.66,d-.02,x,.10,-.02,liso('#77746e'));const g=.0045;
  if(t==='c')for(let j=0;j<3;j++)fr.push(caja(W-g*2,.22-g*2,.018,x+g,.10+j*.22+g,0,mat('melamina')));else fr.push(caja(W-g*2,.66-g*2,.018,x+g,.10+g,0,mat('melamina')));
  ta.push(caja(W+(i===4?.0:0),.04,d+.01,x,.76,.01,mat('roble',W/1.2,.5)));caja(W,.10,d-.06,x,0,-.06,liso('#c9c8c4'));caja(W,2.5,.8,x,0,-d,pared);x+=W});
 caja(1.3,2.5,.4,-1.3,0,-.59,pared);caja(.25,2.5,1.15,2.88,0,.16,pared);caja(1.02,1.68,.012,0,.80,-.555,liso('#4a4038'));
 const piso=new T.Mesh(new T.PlaneGeometry(4.43,2.3),mat('gris-madera',3,1.6));piso.rotation.x=-Math.PI/2;piso.position.set(.915,0,.56);piso.receiveShadow=true;S.add(piso);
 for(let i=0;i<14;i++)caja(.042,1.68,.03,.008+i*.072,.80,-.525,mat('roble',.12,1.2)); // varillado
 caja(1.45,.83,.04,.93,.98,-.36,liso('#121316',.35));caja(1.30,.035,.2,1.03,2.02,-.25,mat('roble',1.1,.3)); // TV de 65" y estante de 1,30
 const pone=()=>{fr.forEach(m=>m.material=mat(SEL.fr,.6,.4));ta.forEach(m=>m.material=mat(SEL.top,.8,.4));dib()};
 const C=new OrbitControls(cam,cv);C.target.set(1.44,.95,-.2);C.enablePan=false;C.minDistance=2.4;C.maxDistance=7;C.minPolarAngle=.7;C.maxPolarAngle=1.56;C.minAzimuthAngle=-1.05;C.maxAzimuthAngle=1.05;C.addEventListener('change',dib);
 let p=0;function dib(){if(p||!R)return;p=requestAnimationFrame(()=>{p=0;R.render(S,cam)})}
 const mide=()=>{const w=el.clientWidth,h=Math.round(Math.max(280,Math.min(w*.62,560)));if(!w)return;R.setSize(w,h,false);cv.style.height=h+'px';cam.aspect=w/h;const d=w/h<1.25?5.9:4.7;cam.position.set(1.44-d*.38,1.75,-.2+d*.9);cam.updateProjectionMatrix();C.update();dib()};
 let an=0;const ro=new ResizeObserver(()=>{if(!el.isConnected){fin();return}if(el.clientWidth!==an){an=el.clientWidth;mide()}});ro.observe(el);addEventListener('sel',pone);pone();mide();
 function fin(){ro.disconnect();removeEventListener('sel',pone);removeEventListener('hashchange',fin);R.dispose();R.forceContextLoss()}addEventListener('hashchange',fin);
 el.insertAdjacentHTML('beforeend','<span class="ay3d">Arrastrá para girar · medidas del plano</span>');
}
