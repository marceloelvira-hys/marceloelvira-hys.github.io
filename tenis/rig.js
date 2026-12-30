// Cuerpo articulado: arma las mallas con piel desde cuerpo.json + cuerpo.bin
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const PADRE={lumbar:'pelvis',chest:'lumbar',neck:'chest',head:'neck'};
for(const s of 'RL'){Object.assign(PADRE,{['clav'+s]:'chest',['hum'+s]:'clav'+s,['fore'+s]:'hum'+s,['tw1'+s]:'fore'+s,['tw2'+s]:'fore'+s,['tw3'+s]:'fore'+s,['hand'+s]:'fore'+s,['fem'+s]:'pelvis',['tib'+s]:'fem'+s,['foot'+s]:'tib'+s,['toe'+s]:'foot'+s});
 for(const d of['th','f1','f2','f3','f4']){PADRE[d+'1'+s]='hand'+s;PADRE[d+'2'+s]=d+'1'+s;PADRE[d+'3'+s]=d+'2'+s}}
function armarCuerpo(meta,buf,ESC,CU=1.75){
 const J={};for(const n of meta.names){const s=n.slice(-1),b=n.slice(0,-1);if(meta.J[n])J[n]=V3(...meta.J[n]);else{J[n]=V3(...meta.J[b]);if(s==='L')J[n].x*=-1}}
 for(const s of 'RL')for(const d of['th','f1','f2','f3','f4']){J[d+'e'+s]=V3(...meta.J[d+'e']);if(s==='L')J[d+'e'+s].x*=-1}
 for(const k in J)J[k].multiplyScalar(ESC);
 const huesos={},lista=meta.names.map(n=>{const b=new THREE.Bone();b.name=n;huesos[n]=b;return b});
 for(const n of meta.names){const p=PADRE[n];if(p){huesos[p].add(huesos[n]);huesos[n].position.copy(J[n]).sub(J[p])}else huesos[n].position.copy(J[n])}
 huesos.pelvis.updateMatrixWorld(true);
 const esq=new THREE.Skeleton(lista);
 function geo(p,espejo){
  const g=new THREE.BufferGeometry(),n=p.v,q=new Int16Array(buf,p.p,n*3),pos=new Float32Array(n*3),k=CU/32767*ESC;
  for(let i=0;i<n*3;i++)pos[i]=q[i]*k*(espejo&&i%3===0?-1:1);
  const idx=(n<65536?new Uint16Array(buf,p.i,p.f*3):new Uint32Array(buf,p.i,p.f*3)).slice();
  if(espejo)for(let i=0;i<idx.length;i+=3){const t=idx[i];idx[i]=idx[i+1];idx[i+1]=t}
  const ji=new Uint8Array(buf,p.ji,n*4).slice();if(espejo)for(let i=0;i<ji.length;i++)ji[i]=meta.swap[ji[i]];
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(new THREE.BufferAttribute(idx,1));
  g.setAttribute('skinIndex',new THREE.BufferAttribute(ji,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(new Uint8Array(buf,p.jw,n*4).slice(),4,true));
  if(p.g!==undefined){const s=new Uint8Array(buf,p.g,n),a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=s[i]?s[i]+(espejo?64:0):0;g.setAttribute('grupo',new THREE.BufferAttribute(a,1))}
  const o=new Uint8Array(buf,p.o,n).slice();g.setAttribute('ao',new THREE.BufferAttribute(o,1,true));
  if(p.g!==undefined){const a=new Float32Array(n*2);if(p.fb!==undefined){const q=new Uint16Array(buf,p.fb,n*2);for(let i=0;i<n;i++){a[i*2]=q[i*2]/600;a[i*2+1]=q[i*2+1]/65535}}g.setAttribute('fb',new THREE.BufferAttribute(a,2))}
  if(p.uv!==undefined)g.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(buf,p.uv,n*2).slice(),2,true));
  if(p.ex!==undefined)g.setAttribute('ex',new THREE.BufferAttribute(new Uint8Array(buf,p.ex,n*4).slice(),4,true));
  if(p.nm!==undefined){const q=new Int8Array(buf,p.nm,n*4).slice();if(espejo)for(let i=0;i<q.length;i+=4)q[i]*=-1;const a=new Float32Array(n*3);for(let i=0;i<n;i++){const x=q[i*4],y=q[i*4+1],z=q[i*4+2],l=Math.hypot(x,y,z)||1;a[i*3]=x/l;a[i*3+1]=y/l;a[i*3+2]=z/l}g.setAttribute('normal',new THREE.BufferAttribute(a,3))}else g.computeVertexNormals();return g}
 const P={};for(const p of meta.parts||[])P[p.n]=p;
 return{J,huesos,esq,geo,P,nombres:meta.names}}
