// Medidas del cuarto (m). x: 0 = fondo del placard, W = pared de la ventana. z: 0 = pared de la puerta, L = pared verde.
export const PD=.613,W=PD+3.44,L=4.018,H=3.24,DX1=W-1.92,DX0=DX1-.72,DH=2.4,TRIM=.10,WZ1=L-1.313,WZ0=WZ1-1.321,SILL=.80,WTOP=2.72;
const PINO='#d6ad72',BL='#f6f3ee';
export const DEF={
 cucheta:{n:'Cucheta',mk:'cucheta',w:2,d:1,h:2.3,c:PINO},
 escritorio:{n:'Escritorio',mk:'deskDuo',w:1.8,d:.6,h:.75,c:BL},
 torre1:{n:'Torre 1',mk:'columna',w:.46,d:.48,h:1.83,c:BL},
 torre2:{n:'Torre 2',mk:'columna',w:.46,d:.48,h:1.83,c:BL},
 estante1:{n:'Estante de abajo',mk:'estante',wall:1,w:1.6,d:.22,h:.03,c:BL},
 estante2:{n:'Estante de arriba',mk:'estante',wall:1,w:1.6,d:.22,h:.03,c:BL},
 silla1:{n:'Silla 1',mk:'silla',w:.42,d:.42,h:.84,c:'#f1efe9',chica:1},
 silla2:{n:'Silla 2',mk:'silla',w:.42,d:.42,h:.84,c:'#f1efe9',chica:1},
 munecas:{n:'Casa de muñecas',mk:'munecas',w:.65,d:.32,h:1.15,c:'#f0a9bb',est:1},
 sillon:{n:'Sillón violeta',mk:'sillon',w:.75,d:.8,h:.8,c:'#5a3b69',est:1},
 perchero:{n:'Estante con percheros',mk:'perchero',wall:1,w:.4,d:.14,h:.05,c:BL,est:1},
 rack:{n:'Mueble de cubos',mk:'rack',w:1.48,d:.38,h:.775,c:'#ffffff'},
 mesita:{n:'Mesita con sillitas',mk:'mesita',w:.6,d:.6,h:.5,c:BL,est:1},
 cocinita:{n:'Cocinita',mk:'cocinita',w:.75,d:.35,h:.95,c:BL,est:1},
 heladerita:{n:'Heladerita',mk:'heladerita',w:.42,d:.38,h:.95,c:BL,est:1},
 // contenedores de juguetes, de las fotos de octubre de 2026
 ...Object.fromEntries(Object.entries({b1:{n:'Bolsón celeste 1',c:'#9fd3da'},b2:{n:'Bolsón celeste 2',c:'#9fd3da'},b3:{n:'Bolsón celeste 3',c:'#9fd3da'},r1:{n:'Bolsón rosa 1',c:'#dfb3cf'},r2:{n:'Bolsón rosa 2',c:'#dfb3cf'},r3:{n:'Bolsón rosa 3',c:'#e8c6c4'}}).map(([k,v])=>[k,{...v,mk:'bolson',w:.34,d:.34,h:.46,est:1,chica:1}])),
 cajaroja:{n:'Caja roja',mk:'cajaroja',w:.62,d:.24,h:.16,c:'#c8322b',est:1,chica:1},
 baul:{n:'Cajón rosa con tapa',mk:'baul',w:.42,d:.32,h:.26,c:'#e0a3a8',est:1,chica:1},
 valija:{n:'Valija fucsia',mk:'valija',w:.38,d:.28,h:.17,c:'#c9267f',est:1,chica:1},
 casita:{n:'Casita turquesa',mk:'casita',w:.34,d:.2,h:.32,c:'#62b9bf',est:1,chica:1},
 canverde:{n:'Canasto verde',mk:'canasta',w:.28,d:.2,h:.17,c:'#6cbf3a',est:1,chica:1},
 canfucsia:{n:'Canasto fucsia',mk:'canasta',w:.18,d:.18,h:.17,c:'#b32a86',est:1,chica:1}
};
const ZB=L-1; // frente de la cucheta
// [x, z, giro]; muebles de pared: [x, z, giro, alto]. giro 0 = espalda a la pared de la puerta, 1 = placard, 2 = pared verde, 3 = ventana
const desk=[W-.9,.3,0],s1=[W-1.46,.7,2],s2=[W-.345,.7,2],cu=[W-1,L-.5,2],per=[W-.07,.45,3,1.62];
export const OPT={
 A:{n:'Torres al lado de la cucheta',col:'#0f7a5c',p:{cucheta:cu,escritorio:desk,torre1:[W-2.23,L-.24,2],torre2:[W-2.69,L-.24,2],silla1:s1,silla2:s2,munecas:[.965,.16,0],sillon:[W-.57,2.05,3],perchero:per}},
 B:{n:'Estantes arriba del escritorio',col:'#d9482f',p:{cucheta:cu,escritorio:desk,estante1:[W-.8,.11,0,1.28],estante2:[W-.8,.11,0,1.62],silla1:s1,silla2:s2,munecas:[W-2.4,L-.16,2],sillon:[W-.57,2.05,3],perchero:per}},
 C:{n:'Escritorio grande, la cama cambia de pared',col:'#c2703d',dim:{escritorio:2.8,estante1:2.6,estante2:2.6},p:{cucheta:[W-.65,1,3],escritorio:[W-1.42,L-.3,2],estante1:[W-1.42,L-.11,2,1.35],estante2:[W-1.42,L-.11,2,1.69],silla1:[W-.62,L-.7,0],silla2:[W-2.22,L-.7,0],munecas:[.965,.16,0],sillon:[W-.57,2.395,3]}},
 H:{n:'Cómo está hoy',col:'#7d8a86',p:{cucheta:cu,cocinita:[W-2.44,L-.175,2],heladerita:[W-3.05,L-.19,2],sillon:[W-2.55,L-.8,2],rack:[W-.74,.19,0],mesita:[W-1.15,1.3,0],munecas:[W-.34,2.12,3],perchero:per}}
};
// lugar de los contenedores: los bolsones detrás de la puerta, como hoy, y lo demás al pie de la cucheta (o contra el placard si la cama va en la otra pared)
const bols=z0=>Object.fromEntries(['b1','r1','b2','r2','b3','r3'].map((k,i)=>[k,[i%2?W-3.24:W-2.86,z0+.18+Math.floor(i/2)*.35,0]])),
 pie=z=>({baul:[W-.26,2.84,2],casita:[W-.68,2.9,2],valija:[W-1.08,2.86,2],canfucsia:[W-1.4,2.91,2],cajaroja:[PD+.13,z+1.42,1],canverde:[PD+.11,z+1.9,1]}),
 pla=z=>({cajaroja:[PD+.13,z+1.42,1],baul:[PD+.17,z+1.96,1],valija:[PD+.15,z+2.38,1],casita:[PD+.11,z+2.76,1],canverde:[PD+.45,z+1.96,1],canfucsia:[PD+.45,z+2.38,1]});
Object.assign(OPT.A.p,bols(.34),pie(.34));Object.assign(OPT.B.p,bols(0),pie(0));Object.assign(OPT.C.p,bols(.34),pla(.34));Object.assign(OPT.H.p,bols(0),pie(0));
export function estado(k){const o=OPT[k],r={};for(const id in DEF){const d=DEF[id],q=o.p[id]||[(PD+W)/2,L/2,d.wall?0:2,1.4];r[id]={x:q[0],z:q[1],r:q[2],y:q[3]||0,on:!!o.p[id],c:d.c,w:(o.dim&&o.dim[id])||d.w};if(d.wall&&!o.p[id]){r[id].z=d.d/2;r[id].x=W-.9}}return r}
export function caja(id,s){const d=DEF[id],v=s.r%2,hx=(v?d.d:s.w)/2,hz=(v?s.w:d.d)/2;return{x0:s.x-hx,x1:s.x+hx,z0:s.z-hz,z1:s.z+hz,y0:d.wall?s.y-(id==='perchero'?.45:.02):0,y1:d.wall?s.y+.2:d.h}}
const ov=(a0,a1,b0,b1)=>Math.min(a1,b1)-Math.max(a0,b0);
export function pisa(a,b){return ov(a.x0,a.x1,b.x0,b.x1)>.012&&ov(a.z0,a.z1,b.z0,b.z1)>.012&&ov(a.y0,a.y1,b.y0,b.y1)>.012}
// Lo que se calcula de cada armado: piso libre, ventana tapada, cajones, metros de estante y choques.
export function medir(st){const ids=Object.keys(DEF).filter(i=>st[i].on),B={};ids.forEach(i=>B[i]=caja(i,st[i]));
 let piso=3.44*L,av=[];ids.forEach(i=>{if(!DEF[i].wall&&!DEF[i].chica)piso-=st[i].w*DEF[i].d});
 const tr=[];ids.forEach(i=>{const b=B[i];if(!DEF[i].wall&&!DEF[i].chica&&DEF[i].h>SILL+.02&&b.x1>W-.6){const t=ov(b.z0,b.z1,WZ0,WZ1);if(t>.005)tr.push([i,t])}});
 const nuevos=tr.filter(t=>/torre|cucheta|munecas/.test(t[0])).reduce((a,t)=>a+t[1],0);
 for(let a=0;a<ids.length;a++)for(let b=a+1;b<ids.length;b++){const p=ids[a],q=ids[b];if(pisa(B[p],B[q])){const sil=DEF[p].mk==='silla'||DEF[q].mk==='silla',des=p==='escritorio'||q==='escritorio';if(!(sil&&des))av.push([DEF[p].n+' y '+DEF[q].n.toLowerCase()+' se pisan',p,q])}}
 const puerta={x0:DX0-.02,x1:DX1,z0:0,z1:.72,y0:0,y1:2.2};ids.forEach(i=>{if(pisa(B[i],puerta))av.push([DEF[i].n+' no deja abrir la puerta',i])});
 ids.forEach(i=>{if(!DEF[i].wall&&B[i].x0<PD+.45&&DEF[i].h>.3&&!DEF[i].chica)av.push([DEF[i].n+' queda a '+Math.round((B[i].x0-PD)*100)+' cm del placard',i])});
 tr.forEach(t=>av.push([DEF[t[0]].n+' tapa '+Math.round(t[1]*100)+' cm de ventana',t[0]]));
 const tor=(st.torre1.on?1:0)+(st.torre2.on?1:0);
 return{piso,ventana:nuevos,cajones:(st.escritorio.on?4:0)+tor*4,estantes:tor*4*.42+['estante1','estante2'].reduce((a,i)=>a+(st[i].on?st[i].w:0),0),torres:tor,av}}
