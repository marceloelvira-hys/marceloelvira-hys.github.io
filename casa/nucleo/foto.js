// Luz de estudio para three.js, compartida por el diseñador del escritorio (r128) y la página de la casa (r160).
// Mientras se mueve la cámara dibuja un cuadro común, con el brillo igualado al final; al quedar quieto junta muchas tomas con el sol y el cielo corridos y sale con sombras suaves y sombra de contacto.
// Si cambia el mueble y la cámara no se movió (cambia), la imagen anterior queda en pantalla y la nueva entra fundida: sin relampagueo.
export function luzFoto(T,R,S,o){
 const nueva=+T.REVISION>150,PI=nueva?Math.PI:1,N=o.n||96,c=o.centro;let n=0,A,B,U,w=0,h=0,kk=1,hay=0,lim=20;
 R.toneMapping=T.NoToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
 const hemi=new T.HemisphereLight('#fffdf9','#dfcfc0',1),sol=new T.DirectionalLight('#ffe3c0',1),cie=new T.DirectionalLight('#ffffff',0);S.add(hemi,sol,sol.target,cie,cie.target);
 const cam=(l,q,far,m)=>{l.castShadow=true;l.shadow.mapSize.set(m,m);Object.assign(l.shadow.camera,{left:-q,right:q,top:q,bottom:-q,near:.1,far});l.shadow.bias=-.0004;l.shadow.normalBias=.012;};
 cam(sol,o.medio||3.7,24,2048);cam(cie,o.medio||3.7,12,1024);cie.target.position.copy(c);
 const ds=new T.Vector3().fromArray(o.sol).normalize(),lado=new T.Vector3().crossVectors(ds,new T.Vector3(0,1,0)).normalize(),arr=new T.Vector3().crossVectors(lado,ds),dv=new T.Vector3().fromArray(o.ventana).normalize(),lv=new T.Vector3().crossVectors(dv,new T.Vector3(0,1,0)).normalize(),v=new T.Vector3();
 const I=Object.assign({sol:2.9,hemi:1.0,cielo:1.75,vent:1.9,resto:.24,exp:1.13,mov:.77},o.luz||{}),fr=x=>x-Math.floor(x);
 // reja de sol: una pared lejana con el hueco de la ventana, que sólo ve la luz del sol
 if(o.reja){const g=o.reja,s=new T.Shape();s.moveTo(-7,-6);s.lineTo(7,-6);s.lineTo(7,8);s.lineTo(-7,8);s.closePath();g.huecos.forEach(q=>{const p=new T.Path();p.moveTo(q[0],q[1]);p.lineTo(q[2],q[1]);p.lineTo(q[2],q[3]);p.lineTo(q[0],q[3]);p.closePath();s.holes.push(p)});
  const m=new T.Mesh(new T.ShapeGeometry(s),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide}));m.castShadow=true;m.rotation.y=g.giro;m.position.fromArray(g.en).addScaledVector(ds,7.5);S.add(m);}
 // entorno chico para los reflejos
 (function(){const e=new T.Scene(),mk=(col,i,sx,sy,sz,x,y,z)=>{const m=new T.Mesh(new T.BoxGeometry(sx,sy,sz),new T.MeshBasicMaterial({color:new T.Color(col).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);e.add(m)};
  mk('#f6efe6',.85,10,.1,10,0,4,0);mk('#b09078',.5,10,.1,10,0,-2,0);[[0,-5],[0,5]].forEach(q=>mk('#f1ebe3',.62,10,6,.1,0,1,q[1]));mk('#f1ebe3',.62,.1,6,10,-5,1,0);mk('#f1ebe3',.62,.1,6,10,5,1,0);const q=dv.clone().multiplyScalar(4.6);mk('#fff6e8',7,Math.abs(dv.x)>.5?.2:2.6,2.6,Math.abs(dv.x)>.5?2.6:.2,q.x,1.4,q.z);
  const p=new T.PMREMGenerator(R);S.environment=p.fromScene(e,.035).texture;p.dispose()})();
 const ortho=new T.OrthographicCamera(-1,1,1,-1,0,1),esc=new T.Scene(),vs='varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const mez=new T.ShaderMaterial({uniforms:{a:{value:null},b:{value:null},k:{value:1}},vertexShader:vs,fragmentShader:'uniform sampler2D a,b;uniform float k;varying vec2 q;void main(){gl_FragColor=mix(texture2D(a,q),min(texture2D(b,q),vec4(12.)),k);}',depthTest:false,depthWrite:false});
 const fin=new T.ShaderMaterial({uniforms:{a:{value:null},b:{value:null},k:{value:0},e:{value:I.exp},g:{value:1}},vertexShader:vs,depthTest:false,depthWrite:false,fragmentShader:`uniform sampler2D a,b;uniform float k,e,g;varying vec2 q;
 vec3 neutro(vec3 c){float x=min(c.r,min(c.g,c.b)),f=x<.08?x-6.25*x*x:.04;c-=f;float p=max(c.r,max(c.g,c.b));if(p<.72)return c;float d=.28,np=1.-d*d/(p+d-.72);c*=np/p;float g=1.-1./(.15*(p-np)+1.);return mix(c,vec3(np),g);}
 void main(){vec3 c=mix(texture2D(a,q).rgb,texture2D(b,q).rgb*g,k)*e;vec2 z=q-.5;c*=1.-.22*dot(z,z);c=neutro(c);c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.06);c=clamp(c,0.,1.);c=mix(c*12.92,1.055*pow(max(c,vec3(1e-4)),vec3(1./2.4))-.055,step(.0031308,c));
 c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(c,1.);}`});
 const cua=new T.Mesh(new T.PlaneGeometry(2,2),mez);cua.frustumCulled=false;esc.add(cua);
 const pasa=(m,t)=>{cua.material=m;R.setRenderTarget(t);R.render(esc,ortho)};
 const fuera=()=>[A,B,U].forEach(t=>t&&t.dispose());
 function tam(pw,ph){pw=Math.round(pw);ph=Math.round(ph);if(pw===w&&ph===h)return;w=pw;h=ph;n=0;hay=0;fuera();C&&C.dispose();const op={type:T.HalfFloatType,format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter};A=new T.WebGLRenderTarget(w,h,{...op,depthBuffer:false});B=new T.WebGLRenderTarget(w,h,{...op,depthBuffer:false});
  if(nueva)U=new T.WebGLRenderTarget(w,h,{...op,samples:4});else U=new T.WebGLMultisampleRenderTarget(w,h,op);C=new T.WebGLRenderTarget(w,h,{...op,depthBuffer:false})}
 let C;
 const muestra=k=>{kk=k;fin.uniforms.g.value=1+1.1/Math.max(8,n);fin.uniforms.a.value=C.texture;fin.uniforms.b.value=A.texture;fin.uniforms.k.value=k;pasa(fin,null)};
 const escena=cm=>{R.shadowMap.needsUpdate=true;R.setRenderTarget(U);R.render(S,cm)};
 function mueve(cm){if(!w)return;n=0;hay=1;lim=20;hemi.intensity=I.hemi*I.mov*PI;hemi.color.set('#f4fbff');cie.intensity=0;sol.intensity=I.sol*PI;sol.position.copy(c).addScaledVector(ds,13);sol.target.position.copy(c);escena(cm);mez.uniforms.b.value=U.texture;mez.uniforms.k.value=1;pasa(mez,C);muestra(0)}
 // lo que se está viendo pasa a ser el punto de partida del fundido
 const PRE=10;
 function cambia(cm){if(!w)return;if(!hay)return mueve(cm);if(n){mez.uniforms.a.value=C.texture;mez.uniforms.b.value=A.texture;mez.uniforms.k.value=kk;pasa(mez,B);[B,C]=[C,B]}n=0;kk=0;lim=PRE+9}
 // orden de las tomas para que el brillo promedio quede parejo desde el principio (medido en ocho vistas)
 const ORD=[63,99,77,43,72,97,94,84,85,89,105,106,2,83,11,17,16,61,51,75,47,60,37,96,24,53,82,49,103,36,33,14,5,54,95,73,35,42,13,23,26,59,8,65,0,12,22,76,71,4,107,15,93,62,64,92,45,9,10,32,31,27,55,34,21,25,101,68,50,56,19,78,3,30,6,66,28,91,40,109,98,46,87,90,1,108,81,29,58,20,79,104,100,74,44,88,38,39,86,70,67,69,41,57,52,80,18,7,102,48];
 function una(cm){const i=n+1,g=.7548776662*i,j=.5698402910*i;hemi.color.set('#fffdf9');hemi.intensity=I.hemi*I.resto*PI;
  const id=ORD[n]||0,a1=fr(.7548776662*id+.31)*6.2832,r1=Math.sqrt(fr(.5698402910*id+.17))*.07;sol.position.copy(c).addScaledVector(ds,13).addScaledVector(lado,Math.cos(a1)*r1).addScaledVector(arr,Math.sin(a1)*r1);
  const t=id%5,q=id/5|0,ve=t===0||t===3,z=ve?q*2+(t?1:0):q*3+[0,0,1,0,2][t],g1=fr(.7548776662*z+.42),j1=fr(.5698402910*z+.61);
  if(ve){const a=g1*6.2832,r=Math.sqrt(j1)*.62;v.copy(dv).addScaledVector(lv,Math.cos(a)*r);v.y+=.22+Math.sin(a)*r*.8;cie.color.set('#fffaf2');cie.intensity=I.vent*PI*1.25}
  else{const y=-.3+1.3*g1,s=Math.sqrt(Math.max(0,1-y*y)),a=j1*6.2832;v.set(Math.cos(a)*s,y,Math.sin(a)*s);cie.color.set(y<0?'#ecd3bc':'#ffffff');cie.intensity=I.cielo*PI*(y<0?.7:1.65)}
  v.normalize();cie.position.copy(c).addScaledVector(v,5.5);
  cm.setViewOffset(w,h,fr(g*1.7+.5)-.5,fr(j*1.3+.5)-.5,w,h);escena(cm);cm.clearViewOffset();
  mez.uniforms.a.value=A.texture;mez.uniforms.b.value=U.texture;mez.uniforms.k.value=1/i;pasa(mez,B);[A,B]=[B,A];n=i}
 return {tam,mueve,cambia,N,/*M*/get n(){return n},paso(cm){if(!w||n>=N)return false;
  // tras un cambio se juntan primero unas tomas sin mostrarlas y después se funde
  if(lim>PRE+5&&lim!==20&&n<PRE){const h=Math.min(PRE,n+4);while(n<h)una(cm);R.setRenderTarget(null);return true}
  una(cm);const k=Math.min(1,lim===20?n/20:(n-PRE)/(lim-PRE));muestra(k*k*(3-2*k));return n<N},
  foto(cm,k){mueve(cm);for(let i=0;i<(k||48);i++)una(cm);muestra(1)},
  mate(){S.traverse(m=>{const q=m.material;if(q&&q.isMeshStandardMaterial&&!q.userData.env){q.userData.env=1;q.envMapIntensity=q.metalness>.3?1:q.roughness<.45?.55:.26}})},libera(){fuera();C&&C.dispose()}}}
// caja con cantos redondeados; la veta corre a lo largo (coordenadas en metros)
let sem=0;
export function rcaja(T,w,h,d,r,s){const D=[w,h,d],mn=Math.min(w,h,d);r=Math.min(r===undefined?.0035:r,mn*.45);s=s||1;const P=[],Nn=[],Q=[],X=[],la=D.indexOf(Math.max(w,h,d)),of=(sem=(sem+.377)%7.1);
 const lis=H=>{const L=[];for(let i=s;i>=0;i--)L.push(-(H-r)-r*Math.tan(.785398*i/s));for(let i=0;i<=s;i++)L.push(H-r+r*Math.tan(.785398*i/s));return L};
 for(let c=0;c<3;c++)for(const g of[-1,1]){const a=(c+1)%3,b=(c+2)%3,LA=lis(D[a]/2),LB=lis(D[b]/2),k0=P.length/3,m=LA.length;
  const ua=a===la||(b!==la&&D[a]>=D[b]);
  for(const y of LB)for(const x of LA){const p=[0,0,0],q=[0,0,0];p[c]=g*D[c]/2;p[a]=x;p[b]=y;let l=0;for(let i=0;i<3;i++){const z=D[i]/2-r,e=Math.max(-z,Math.min(z,p[i]));q[i]=p[i]-e;p[i]=e;l+=q[i]*q[i]}l=Math.sqrt(l)||1;for(let i=0;i<3;i++){q[i]/=l;p[i]+=q[i]*r}P.push(...p);Nn.push(...q);Q.push((ua?x:y)+of*1.3,(ua?y:x)+of+c*.17)}
  for(let j=0;j<m-1;j++)for(let i=0;i<m-1;i++){const e=k0+j*m+i;g>0?X.push(e,e+1,e+m+1,e,e+m+1,e+m):X.push(e,e+m+1,e+1,e,e+m,e+m+1)}}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));G.setAttribute('uv',new T.Float32BufferAttribute(Q,2));G.setIndex(X);return G}
// junta en una sola malla por material lo que no hace falta tocar por separado
export function une(T,g){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone();inv.copy(inv).invert();const K=new Map(),fu=[];g.traverse(m=>{if(m.isMesh){fu.push(m);const k=m.material.uuid;(K.get(k)||K.set(k,[]).get(k)).push(m)}});
 K.forEach(L=>{const P=[],N=[],Q=[],X=[];let b=0;const v=new T.Vector3(),nm=new T.Matrix3(),M4=new T.Matrix4();L.forEach(m=>{M4.multiplyMatrices(inv,m.matrixWorld);nm.getNormalMatrix(M4);const p=m.geometry.attributes.position,n=m.geometry.attributes.normal,u=m.geometry.attributes.uv,ix=m.geometry.index;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M4);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);u?Q.push(u.getX(i),u.getY(i)):Q.push(0,0)}if(ix)for(let i=0;i<ix.count;i++)X.push(ix.getX(i)+b);else for(let i=0;i<p.count;i++)X.push(i+b);b+=p.count;m.geometry.dispose()});
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(N,3));G.setAttribute('uv',new T.Float32BufferAttribute(Q,2));G.setIndex(X);const m=new T.Mesh(G,L[0].material);m.castShadow=m.receiveShadow=true;L[0].userData.sec&&(m.userData.sec=L[0].userData.sec);K.set(L[0].material.uuid,m)});
 while(g.children.length)g.remove(g.children[0]);K.forEach(m=>g.add(m));return g}
// sombra de rincón para paredes, piso y techo del cuarto
export function rincon(m,a,b){m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRin;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRin=(modelMatrix*vec4(position,1.)).xyz;');
 const v=q=>`vec3(${q.map(x=>x.toFixed(4)).join(',')})`;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vRin;').replace('#include <map_fragment>',`#include <map_fragment>\n{vec3 d0=abs(vRin-${v(a)}),d1=abs(${v(b)}-vRin);vec3 e=(1.-.34*exp(-d0/.16)*step(.025,d0))*(1.-.34*exp(-d1/.16)*step(.025,d1));diffuseColor.rgb*=e.x*e.y*e.z;}`)};m.customProgramCacheKey=()=>'rin'+a+b;return m}
// objetos
export const cosas=(T,mt)=>{const M=(g,mat,x,y,z,p)=>{const m=new T.Mesh(g,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m},caja=(w,h,d,m,x,y,z,p,r,s)=>M(rcaja(T,w,h,d,r,s),m,x,y,z,p);
 const palo=(a,b,r0,r1,m,p)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),o=M(new T.CylinderGeometry(r1,r0,v.length(),14),m,0,0,0,p);o.position.copy(A).addScaledVector(v,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o};
 const torno=(pts,m,x,y,z,p,s)=>M(new T.LatheGeometry(pts.map(q=>new T.Vector2(q[0],q[1])),s||36),m,x,y,z,p);
 const libro=(w,h,d,m,x,y,z,p)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);caja(w,h,d,m,0,h/2,0,g,.0016);caja(w*.7,.002,d-.012,mt.hoja,0,h+.0004,-.004,g,.0005);if(w>.022)caja(w+.0006,.006,.004,mt.oro,0,h*.82,d/2-.0014,g,.0005);return g};
 const hoja=(l,a)=>{const g=new T.PlaneGeometry(a,l,4,7),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)/l+.5,s=p.getX(i)/a;p.setXYZ(i,s*a*Math.pow(Math.sin(Math.PI*Math.min(1,t*.93+.05)),.8),t*l*(1-.12*t),l*.42*t*t+Math.abs(s)*a*.35)}g.computeVertexNormals();return g};
 const planta=(x,y,z,e,p,mac)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);torno([[0,0],[.034*e,0],[.045*e,.075*e],[.047*e,.08*e],[.041*e,.08*e],[.038*e,.068*e],[0,.068*e]],mac||mt.maceta,0,0,0,g);
  for(let i=0;i<17;i++){const c=new T.Group();c.position.y=.066*e;c.rotation.y=i*2.4;g.add(c);const q=M(hoja((.09+.05*((i*7)%5)/4)*e,.042*e),mt.verde[i%2],0,0,.004*e,c);q.rotation.x=.12+.95*((i*5)%7)/7}return g};
 const lapicero=(x,y,z,p,cs)=>{torno([[0,0],[.032,0],[.034,.09],[.031,.09],[.029,.006],[0,.006]],mt.maceta,x,y,z,p);cs.forEach((m,i)=>{const a=i*1.4;palo([x+Math.cos(a)*.012,y+.01,z+Math.sin(a)*.012],[x+Math.cos(a)*.03,y+.15+.012*(i%3),z+Math.sin(a)*.03],.0036,.0036,m,p)})};
 const florero=(x,y,z,e,m,p)=>torno([[0,0],[.03,0],[.05,.03],[.056,.07],[.042,.115],[.022,.145],[.02,.165],[.026,.178],[.021,.178],[.015,.16],[0,.15]].map(q=>[q[0]*e,q[1]*e]),m,x,y,z,p);
 const canasto=(w,h,d,m,x,y,z,p)=>{caja(w,h,d,m,x,y+h/2,z,p,.014,3);const c=M(new T.CircleGeometry(.013,20),mt.osc,x,y+h*.72,z+d/2+.0006,p);c.scale.x=2.1;c.castShadow=false};
 return {M,caja,palo,torno,libro,planta,lapicero,florero,canasto,hoja}};
