import * as T from 'three';
import {PD,W,L,H,DX0,DX1,DH,TRIM,WZ0,WZ1,SILL,WTOP} from './cuarto.js?v=3';
const rnd=s=>{const x=Math.sin(s)*10000;return x-Math.floor(x)};
export const mat=(c,r=.75,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,...o});
function parquet(){const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d'),n=12,pw=1024/n;
 for(let i=0;i<n;i++){let y=-rnd(i*3+1)*500,k=0;while(y<1024){const len=1024*(.5+rnd(i*11+k)*.45),t=rnd(i*17+k*5);g.fillStyle=`hsl(${22+t*6},${50+t*8}%,${31+t*7}%)`;g.fillRect(i*pw,y,pw,len);
  for(let q=0;q<9;q++){g.strokeStyle=`rgba(60,28,10,${.06+rnd(i+k+q)*.1})`;g.lineWidth=1+rnd(q*i+k)*2;const xx=i*pw+rnd(i*99+k*7+q)*pw;g.beginPath();g.moveTo(xx,y);g.bezierCurveTo(xx+5,y+len/3,xx-5,y+2*len/3,xx+2,y+len);g.stroke()}
  g.fillStyle='rgba(30,14,6,.5)';g.fillRect(i*pw,y,pw,2);y+=len;k++}g.fillStyle='rgba(30,14,6,.45)';g.fillRect(i*pw,0,2,1024)}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3.2,1.6);t.rotation=Math.PI/2;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
const M={white:mat('#f6f3ee',.6),trim:mat('#f3efe6',.6),wood:mat('#c9a173',.6),dark:mat('#2a2a2a',.5),alu:mat('#c4c6c6',.4,{metalness:.4}),tq:mat('#4fbfb2',.6),
 mirror:mat('#c3d2d6',.12,{metalness:.7}),curt:mat('#bcb5a0',1),glass:mat('#cfe3ea',.1,{transparent:true,opacity:.3}),pane:mat('#e4ecec',.3,{transparent:true,opacity:.6}),
 bk:['#b23a55','#5f9c8f','#e0b356','#4a6a94','#d97f55'].map(c=>mat(c,.8))};
export function B(w,h,d,m,x,y,z,p){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
const cyl=(a,b,h,m,x,y,z,p,n=16)=>{const o=new T.Mesh(new T.CylinderGeometry(a,b,h,n),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
let ns=0;const ES={},estrellas=c=>ES[c]||(ES[c]=(()=>{const k=document.createElement('canvas');k.width=k.height=256;const g=k.getContext('2d');g.fillStyle=c;g.fillRect(0,0,256,256);g.fillStyle='#fbfaf6';for(let i=0;i<22;i++){const x=rnd(i*3+1)*256,y=rnd(i*5+2)*256,r=8+rnd(i*7)*9,a=rnd(i)*6;[[0,0],[256,0],[-256,0],[0,256],[0,-256]].forEach(([p,q])=>{g.beginPath();for(let j=0;j<10;j++){const t=a+j*Math.PI/5,s=j%2?r*.45:r;g.lineTo(x+p+Math.cos(t)*s,y+q+Math.sin(t)*s)}g.fill()})}const t=new T.CanvasTexture(k);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(4,2);t.colorSpace=T.SRGBColorSpace;return t})());
const Q=[[-1,-1],[1,-1],[-1,1],[1,1]];
const libros=(g,x,y,z,n,s,h=.2)=>{for(let k=0;k<n;k++){const bh=h*(.75+rnd(k*7+s)*.35);B(.027,bh,.15,M.bk[(k+s)%5],x+k*.031,y+bh/2,z,g)}};
// ---- muebles: centro de la huella en el origen, espalda hacia -z ----
export const MK={
 cucheta(g,c,w,d,h){const P=.07,yl=.3,yu=1.12,hp=1.62,bd=[mat('#fbf7f0',.95),mat('#f4d3da',.95),mat('#cfe0ea',.95)];
  Q.forEach(([a,b])=>B(P,hp,P,c,a*(w/2-P/2),hp/2,b*(d/2-P/2),g));
  [yl,yu].forEach((y,k)=>{[1,-1].forEach(s=>{B(w-2*P,.12,.03,c,0,y,s*(d/2-.02),g);B(.03,.12,d-2*P,c,s*(w/2-.02),y,0,g)});
   B(w-.12,.15,d-.12,bd[0],0,y+.11,0,g);B(w*.6,.05,d-.09,bd[1+k],w*.17,y+.2,0,g);B(.36,.1,.56,bd[0],-w/2+.3,y+.23,0,g)});
  B(w-2*P-.5,.05,.03,c,-.25,yu+.42,d/2-.02,g);for(let i=0;i<9;i++)B(.05,.34,.02,c,-w/2+.16+i*.155,yu+.23,d/2-.02,g);
  B(w-2*P,.05,.03,c,0,yu+.42,-d/2+.02,g);for(let i=0;i<12;i++)B(.05,.34,.02,c,-w/2+.16+i*.153,yu+.23,-d/2+.02,g);
  [-1,1].forEach(s=>[yu,yl].forEach(y=>{B(.03,.05,d-2*P,c,s*(w/2-.02),y+.42,0,g);for(let i=0;i<5;i++)B(.02,.32,.05,c,s*(w/2-.02),y+.24,-.32+i*.16,g)}));
  [w/2-.5,w/2-.08].forEach(x=>B(.05,yu+.42,.04,c,x,(yu+.42)/2,d/2-.005,g));for(let i=0;i<4;i++)B(.38,.06,.035,c,w/2-.29,.3+i*.26,d/2-.005,g);
  B(w-2*P-.02,.21,.03,c,0,.12,d/2-.03,g);
  const sl=Math.hypot(d/2,h-hp),an=Math.atan2(h-hp,d/2);[-1,1].forEach(a=>[-1,1].forEach(b=>{B(P,P,sl,c,a*(w/2-P/2),(hp+h)/2-.03,b*d/4,g).rotation.x=b*an}));B(w,P,P,c,0,h-.035,0,g)},
 deskDuo(g,c,w,d,h){const y=h-.03;B(w,.03,d,c,0,h-.015,0,g);Q.forEach(([a,b])=>cyl(.022,.018,y,M.wood,a*(w/2-.07),y/2,b*(d/2-.07),g));
  B(.42,y-.04,.5,c,0,(y+.04)/2,-.03,g);const f=(y-.05)/4;for(let i=0;i<4;i++)B(.415,f-.008,.018,c,0,.05+f*(i+.5),.229,g);
  // lámpara, lapicero y cuadernos
  cyl(.06,.07,.02,M.tq,-w/2+.16,h+.01,-.15,g);cyl(.008,.008,.3,M.tq,-w/2+.16,h+.16,-.15,g);cyl(.04,.075,.11,M.tq,-w/2+.2,h+.32,-.1,g).rotation.z=.5;
  cyl(.035,.035,.1,M.bk[0],w/2-.16,h+.05,-.18,g);[0,1,2].forEach(i=>B(.007,.15,.007,M.bk[i+1],w/2-.175+i*.014,h+.12,-.18,g));B(.21,.014,.28,M.bk[1],-.5,h+.007,.06,g);B(.21,.014,.28,M.bk[4],.48,h+.007,.05,g)},
 columna(g,c,w,d,h){const t=.018,yd=.83;[-1,1].forEach(s=>B(t,h,d,c,s*(w/2-t/2),h/2,0,g));B(w,t,d,c,0,h-t/2,0,g);B(w-2*t,h,.01,c,0,h/2,-d/2+.006,g);
  B(w-2*t,yd-.05,d-.03,c,0,.05+(yd-.05)/2,-.015,g);const f=(yd-.05)/4;for(let i=0;i<4;i++)B(w-.004,f-.008,.018,c,0,.05+f*(i+.5),d/2-.009,g);
  const n=(h-yd)/4;for(let i=0;i<4;i++){const y=yd+n*i;if(i)B(w-2*t,t,d-.01,c,0,y+t/2,-.005,g);if(i%2===0)libros(g,-w/2+.05,y+(i?t:.002),.04,8,i,.2);else B(.22,.13,.22,[M.tq,M.bk[2]][i>>1],.05,y+t+.066,.04,g)}},
 estante(g,c,w,d,h){B(w,.03,d,c,0,0,0,g);[-1,1].forEach(s=>B(.02,.1,d*.8,M.wood,s*(w/2-.18),-.06,-d*.1,g));libros(g,-w/2+.06,.015,0,11,w>1.2?1:4,.21);B(.2,.13,.16,M.tq,w*.08,.08,0,g);libros(g,w*.2,.015,0,w>1.2?9:5,3,.21);
  B(.13,.17,.02,M.wood,w/2-.12,.1,-.02,g)},
 silla(g,c,w){const s=c.color.getHexString()==='f1efe9'?mat('#58b8ab',.7):mat(c.color.clone().offsetHSL(0,0,.05),.8);B(.4,.035,.4,c,0,.45,0,g);B(.4,.36,.03,c,0,.67,-.185,g);B(.34,.025,.34,s,0,.475,.01,g);Q.forEach(([a,b])=>cyl(.016,.013,.44,M.wood,a*.16,.22,b*.16,g,10))},
 munecas(g,c,w,d,h){const wh=M.white,t=.014,he=.66;[-1,1].forEach(s=>B(t,he,d,wh,s*(w/2-.04),he/2,0,g));[.04,.34,he].forEach(y=>B(w-.07,t,d,wh,0,y,0,g));B(w-.08,he,.008,mat('#fbe4ea',.9),0,he/2,-d/2+.006,g);B(t,.3,d-.02,wh,.04,.19,0,g);B(t,.3,d-.02,wh,-.1,.5,0,g);
  const a=Math.atan2(h-he,w/2),sl=Math.hypot(h-he,w/2);[-1,1].forEach(s=>{B(sl,.016,d+.02,c,s*w/4,(h+he)/2,0,g).rotation.z=-s*a});
  const sh=new T.Shape([[-w/2+.02,0],[w/2-.02,0],[0,h-he-.02]].map(p=>new T.Vector2(...p))),tr=new T.Mesh(new T.ShapeGeometry(sh),mat('#cdece6',.9,{side:T.DoubleSide}));tr.position.set(0,he,-d/2+.012);g.add(tr);
  B(.1,.07,.09,M.tq,-.12,.08,.02,g);B(.07,.13,.05,M.wood,.16,.11,-.06,g);B(.14,.05,.1,M.bk[0],.15,.375,0,g);B(.06,.1,.05,M.tq,-.2,.4,-.04,g);B(.13,.05,.09,M.tq,.05,.69,0,g);B(.05,.1,.05,M.bk[2],-.1,.72,-.02,g)},
 sillon(g,c,w,d){const k=mat(c.color.clone().offsetHSL(0,0,.05),.95);B(w,.2,d,c,0,.12,0,g);B(w-.24,.18,d-.2,k,0,.3,.09,g);B(w,.55,.2,c,0,.5,-d/2+.1,g);[-1,1].forEach(s=>B(.12,.32,d-.2,c,s*(w/2-.06),.36,.1,g));B(w-.26,.36,.14,k,0,.56,-d/2+.25,g).rotation.x=-.15},
 perchero(g,c,w,d){B(w,.022,d,c,0,0,0,g);B(w,.07,.018,c,0,-.05,-d/2+.012,g);[M.bk[0],mat('#f2b6c6',.95),M.dark].forEach((m,i)=>{const x=-.13+i*.13;B(.012,.03,.05,M.alu,x,-.07,-d/2+.04,g);B(.1,i===1?.34:.2,.05,m,x,i===1?-.25:-.18,-d/2+.05,g)});B(.1,.1,.02,M.bk[2],.09,.06,0,g);cyl(.05,.05,.02,M.bk[0],-.08,.06,0,g).rotation.x=Math.PI/2},
 rack(g,c,w,d,h){const P=.018,cw=(w-P)/4;B(w+.01,.022,d+.01,M.wood,0,h-.011,0,g);B(w,h-.02,.01,c,0,h/2,-d/2+.006,g);[.03,h/2].forEach(y=>B(w,P,d,c,0,y,0,g));for(let i=0;i<5;i++)B(P,h-.03,d,c,-w/2+P/2+i*cw,h/2,0,g);
  for(let r=0;r<2;r++)for(let i=0;i<4;i++){const x=-w/2+P+i*cw,y=.04+r*(h/2-.02);if((r+i)%2)B(cw-.07,.22,d-.08,[M.tq,M.bk[2],M.bk[0]][(i+r)%3],x+cw/2-.01,y+.115,0,g);else libros(g,x+.03,y,.06,8,i+r,.25)}
  [[-.5,0],[-.15,2],[.3,4],[.55,1]].forEach(([x,m],i)=>B(.2,.1+.05*(i%2),.2,M.bk[m],x,h+.05+.025*(i%2),0,g))},
 bolson(g,c,w,d,h){const hx='#'+c.color.getHexString(),R=new T.MeshStandardMaterial({map:estrellas(hx),roughness:.95,side:T.DoubleSide}),cr=mat('#efe3d2',.95),n=(ns=ns%6+1),lat=(p,m)=>{const o=new T.Mesh(new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),36),m),q=o.geometry.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),t=Math.atan2(z,x),k=1+(.03*Math.sin(t*3+n*2+y*9)+.02*Math.sin(t*7+n+y*17))*Math.min(1,y/.08);q.setX(i,x*k);q.setZ(i,z*k)}o.geometry.computeVertexNormals();o.castShadow=o.receiveShadow=true;g.add(o)};
  lat([[0,0],[.115,0],[.148,.02],[.163,.09],[.168,.2],[.16,.31],[.15,h-.055],[.156,h-.03]],R);lat([[.156,h-.045],[.168,h-.035],[.17,h-.012],[.16,h],[.146,h-.012],[.14,h-.075],[0,h-.085]],cr);
  const b=(r,k,x,y,z)=>{const o=new T.Mesh(new T.SphereGeometry(r,18,14),mat(k,.95));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o)},y=h-.045;
  if(n%3===1){const k='#c99a63';b(.066,k,-.035,y+.055,-.02);[-1,1].forEach(q=>b(.022,k,-.035+q*.048,y+.108,-.02));b(.026,'#ecd6b4',-.035,y+.045,.038);b(.05,'#8cc4e6',.075,y+.01,.03);b(.042,'#f1b7c6',.045,y+.015,-.085)}else if(n%3===2){b(.075,'#f6f3ee',.02,y+.035,.01);b(.05,'#f0c25a',-.085,y+.005,-.03);b(.045,'#7fc08a',-.01,y,-.095)}else{B(.15,.13,.03,M.bk[2],-.02,y+.03,-.05,g).rotation.y=.3;b(.05,'#e9a3b8',-.07,y+.01,.055);b(.036,'#b79be0',.07,y+.005,.075)}},
 cajaroja(g,c,w,d,h){B(w,h-.03,d,c,0,(h-.03)/2,0,g);B(w+.008,.05,d+.008,M.white,0,h-.025,0,g);[0,2,3].forEach((k,i)=>B(w*.25,.004,d*.7,M.bk[k],(-.33+i*.33)*w,h+.001,0,g))},
 baul(g,c,w,d,h){const l=mat(c.color.clone().offsetHSL(0,0,.04),.45);B(w-.03,h-.05,d-.03,c,0,(h-.05)/2,0,g);B(w,.05,d,l,0,h-.028,0,g);B(w-.1,.012,d-.09,l,0,h-.002,0,g)},
 valija(g,c,w,d,h){const l=mat(c.color.clone().offsetHSL(0,0,.09),.4);B(w,h*.52,d-.03,c,0,h*.26,-.015,g);B(w,h*.44,d-.03,l,0,h*.76,-.015,g);[-1,1].forEach(q=>B(.03,.045,.014,M.bk[2],q*w*.3,h*.52,d/2-.026,g));B(.14,.016,.016,c,0,h*.5,d/2-.008,g);[-1,1].forEach(q=>B(.014,.014,.03,c,q*.063,h*.5,d/2-.02,g))},
 casita(g,c,w,d,h){const r=mat('#ec9db3',.5),v=mat('#2f6f78',.4),l=mat('#8d6fc4',.5);B(w,h*.66,d,c,0,h*.33,0,g);B(w+.012,h*.22,d+.012,r,0,h*.76,0,g);for(let f=0;f<2;f++)for(let i=0;i<4;i++){const x=-w*.36+i*w*.24,y=h*(.18+f*.3);B(.046,.056,.006,M.white,x,y,d/2+.001,g);B(.032,.042,.006,v,x,y,d/2+.003,g)}B(.14,.02,.022,l,0,h-.012,0,g);[-1,1].forEach(q=>B(.02,.035,.022,l,q*.06,h*.9,0,g))},
 canasta(g,c,w,d,h){B(w-.03,.01,d-.03,c,0,.005,0,g);[0,1,2,3].forEach(q=>{const y=.02+q*(h-.03)/3,e=q===3?.022:.012;[-1,1].forEach(s=>{B(w,e,.008,c,0,y,s*d*.48,g);B(.008,e,d*.96,c,s*w*.49,y,0,g)})});const n=Math.round(w/.03),m=Math.round(d/.03);for(let i=0;i<=n;i++)[-1,1].forEach(s=>B(.007,h-.02,.007,c,(-.49+.98*i/n)*w,h/2,s*d*.48,g));for(let i=1;i<m;i++)[-1,1].forEach(s=>B(.007,h-.02,.007,c,s*w*.49,h/2,(-.48+.96*i/m)*d,g));
  for(let i=0;i<9;i++){const o=new T.Mesh(new T.SphereGeometry(.026+rnd(i*3)*.012,12,9),M.bk[i%5]);o.position.set((rnd(i*7+1)-.5)*(w-.07),h*.45+rnd(i*5)*h*.42,(rnd(i*11+2)-.5)*(d-.07));o.castShadow=true;g.add(o)}},
 mesita(g,c,w,d,h){B(w,.025,d,c,0,h-.012,0,g);Q.forEach(([a,b])=>B(.04,h-.025,.04,M.wood,a*(w/2-.04),(h-.025)/2,b*(d/2-.04),g));
  [[0,d/2+.14,0],[-w/2-.14,0,1]].forEach(([x,z,r])=>{const q=new T.Group();q.position.set(x,0,z);q.rotation.y=r?-Math.PI/2:0;g.add(q);B(.3,.03,.3,M.tq,0,.29,0,q);B(.3,.24,.03,M.tq,0,.45,.14,q);Q.forEach(([a,b])=>B(.03,.28,.03,M.tq,a*.12,.14,b*.12,q))})},
 cocinita(g,c,w,d,h){const t=.018;[-1,1].forEach(s=>B(t,h,d,c,s*(w/2-t/2),h/2,0,g));[.03,.3,.62,h-t/2].forEach(y=>B(w,t,d,c,0,y,0,g));B(w,h,.008,c,0,h/2,-d/2+.005,g);
  B(.34,.28,d-.04,c,0,.79,0,g);B(.22,.18,.012,M.dark,0,.79,d/2-.02,g);cyl(.09,.075,.2,M.bk[0],-.22,.41,0,g);cyl(.09,.075,.2,mat('#74b84a'),.02,.41,0,g);B(.17,.14,.2,M.bk[2],.24,.38,0,g);B(.3,.18,.2,M.tq,-.15,.14,0,g)},
 heladerita(g,c,w,d,h){B(w,h,d-.02,c,0,h/2,-.01,g);[[.23,.44],[.71,.46]].forEach(([y,k])=>B(w-.006,k,.02,c,0,y,d/2-.01,g));[.36,.68].forEach(y=>B(.02,.12,.02,M.wood,-w/2+.07,y,d/2+.01,g));
  cyl(.05,.06,.02,M.dark,-.08,h+.01,0,g);cyl(.007,.007,.2,M.dark,-.08,h+.12,0,g);cyl(.05,.1,.13,mat('#f5ead2'),-.08,h+.27,0,g)}
};
// ---- cuarto: devuelve grupos por lado para esconder el que tapa la vista ----
export function cuarto(root){const G={};['x0','xW','z0','zL','ceil','fijo'].forEach(k=>{G[k]=new T.Group();G[k].name='LADO_'+k;root.add(G[k])});
 const bx=(w,h,d,m,x,y,z,s)=>B(w,h,d,m,x+w/2,y+h/2,z+d/2,G[s]);
 const wl=mat('#efeae0',.95,{side:T.DoubleSide}),gr=mat('#c4e0d5',.95,{side:T.DoubleSide});
 const wall=(ox,oz,ux,uz,len,hole,s,m)=>{const sh=new T.Shape([[0,0],[len,0],[len,H],[0,H]].map(p=>new T.Vector2(...p)));if(hole){const [a,b,c,e]=hole,p=new T.Path();p.moveTo(a,b);p.lineTo(c,b);p.lineTo(c,e);p.lineTo(a,e);p.lineTo(a,b);sh.holes.push(p)}
  const o=new T.Mesh(new T.ShapeGeometry(sh),m),u=new T.Vector3(ux,0,uz),v=new T.Vector3(0,1,0);o.applyMatrix4(new T.Matrix4().makeBasis(u,v,new T.Vector3().crossVectors(u,v)).setPosition(ox,0,oz));o.receiveShadow=o.castShadow=true;G[s].add(o)};
 const f=new T.Mesh(new T.PlaneGeometry(W,L),new T.MeshStandardMaterial({map:parquet(),roughness:.5}));f.rotation.x=-Math.PI/2;f.position.set(W/2,0,L/2);f.receiveShadow=true;G.fijo.add(f);
 const ce=new T.Mesh(new T.PlaneGeometry(W,L),mat('#f4f1ec',1));ce.rotation.x=Math.PI/2;ce.position.set(W/2,H,L/2);G.ceil.add(ce);
 wall(0,0,1,0,W,[DX0,0,DX1,DH],'z0',wl);wall(W,L,-1,0,W,null,'zL',gr);wall(0,L,0,-1,L,null,'x0',wl);wall(W,0,0,1,L,[WZ0,SILL,WZ1,WTOP],'xW',wl);
 const t=M.trim,RA=2.38;bx(W-PD,.1,.06,t,PD,H-.1,0,'z0');bx(W-PD,.1,.06,t,PD,H-.1,L-.06,'zL');bx(.06,.1,L,t,W-.06,H-.1,0,'xW');
 bx(DX0-TRIM-PD,.05,.025,t,PD,RA,0,'z0');bx(W-DX1-TRIM,.05,.025,t,DX1+TRIM,RA,0,'z0');bx(W-PD,.05,.025,t,PD,RA,L-.025,'zL');bx(.025,.05,WZ0-.1,t,W-.025,RA,0,'xW');bx(.025,.05,L-WZ1-.1,t,W-.025,RA,WZ1+.1,'xW');
 bx(W-DX1-TRIM,.12,.015,t,DX1+TRIM,0,0,'z0');bx(W-PD,.12,.015,t,PD,0,L-.015,'zL');bx(.015,.12,L,t,W-.015,0,0,'xW');
 // puerta de 15 vidrios, abierta hacia el placard
 bx(TRIM,DH+TRIM,.03,t,DX0-TRIM,0,0,'z0');bx(TRIM,DH+TRIM,.03,t,DX1,0,0,'z0');bx(DX1-DX0,TRIM,.03,t,DX0,DH,0,'z0');bx(.04,DH-.02,.68,M.white,DX0,0,.02,'z0');for(let r=0;r<5;r++)for(let c=0;c<3;c++)bx(.046,.3,.165,M.pane,DX0-.003,.72+r*.33,.08+c*.195,'z0');bx(.08,.12,.012,M.white,DX1+TRIM+.05,1.15,0,'z0');
 // ventana
 const ww=WZ1-WZ0,yb=WTOP-.42;[SILL,WTOP-.06,yb].forEach(y=>bx(.08,.06,ww,t,W-.04,y,WZ0,'xW'));[WZ0,WZ0+ww/2-.03,WZ1-.06].forEach(z=>bx(.08,WTOP-SILL,.06,t,W-.04,SILL,z,'xW'));for(let i=1;i<3;i++)bx(.05,.03,ww,t,W-.025,SILL+i*(yb-SILL)/3,WZ0,'xW');[.25,.75].forEach(k=>bx(.05,yb-SILL,.025,t,W-.025,SILL,WZ0+ww*k,'xW'));
 bx(.1,.04,ww+.16,t,W-.1,SILL-.04,WZ0-.08,'xW');bx(.025,.025,ww+.9,M.dark,W-.14,2.93,WZ0-.45,'xW');
 const cort=[WZ0-.36,WZ1+.02].map(z0=>{const mk=(y0)=>{const g=new T.Group();for(let i=0;i<6;i++)cyl(.034,.034,2.92-y0,M.curt,W-.125+(i%2)*.02,(2.92+y0)/2,z0+.03+i*.056,g,10);G.xW.add(g);return g};return{z0,z1:z0+.34,larga:mk(.02),corta:mk(SILL+.02)}});
 bx(.21,.29,.85,M.white,W-.21,2.62,L-1.05,'xW');
 // vinilos: mariposas y hojitas sobre la pared de la puerta
 for(let i=0;i<26;i++)bx(.05,.035,.003,mat('#e2dbc9',1),DX1+.2+rnd(i*3+2)*1.6,1.35+rnd(i*5+1)*.95,.001,'z0');
 // placard
 const yA=2.45,zs=L-.52,pw=zs/3;bx(PD-.02,H,zs,M.white,0,0,0,'x0');bx(PD-.02,H-yA,L-zs,M.white,0,yA,zs,'x0');for(let i=0;i<3;i++){bx(.022,yA-.06,pw-.012,i===1?M.mirror:M.white,PD-.02+(i%2)*.012,.04,i*pw+.006,'x0');bx(.03,yA-.06,.012,M.alu,PD-.012,.04,(i+1)*pw-.006,'x0')}
 bx(.03,.03,L,M.alu,PD-.012,yA,0,'x0');for(let i=0;i<4;i++)bx(.02,H-yA-.05,L/4-.012,M.white,PD-.008,yA+.035,i*L/4+.006,'x0');
 const fo=['#f3ede4','#e8c9cf','#cfe0e6','#e9e6df'].map(c=>mat(c,.95));for(let k=0;k<9;k++){const y=.12+k*.26;bx(.56,.018,.5,M.white,.02,y,zs+.01,'x0');bx(.4,.14,.4,fo[k%4],.12,y+.02,zs+.06,'x0')}
 bx(PD,.05,L,mat('#d9ddd6',.9),0,.001,0,'fijo');
 // lámpara
 const la=new T.Mesh(new T.SphereGeometry(.17,14,8,0,Math.PI*2,0,Math.PI*.6),new T.MeshStandardMaterial({color:'#ffffff',wireframe:true}));la.position.set(PD+1.72,2.55,L/2);G.ceil.add(la);cyl(.005,.005,.55,M.dark,PD+1.72,2.97,L/2,G.ceil,6);
 return{G,cort}}
