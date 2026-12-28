// Biblioteca 3D: cada mueble se arma una vez y se puede poner en cualquier ambiente.
// arma(T,mat,sel,enCasa,X,M) devuelve un grupo con origen en la esquina izquierda, contra la pared (z=0) y el frente hacia +z.
// X = cajas con canto redondeado y objetos de foto.js; M = materiales de los objetos.
import {ESCAL} from './dibujos.js?v=2';
const TIRA=[['c',.81,.59],['p',.54,.45],['p',.54,.45],['p',.54,.45],['c',.39,.19]],KS=2.88/2.82;
export const MUEBLES={
 sum:{n:'Mueble de TV del SUM',a:2.88,h:.80,p:.59,propio:'sum',usa:['top','fr'],
  arma(T,mat,sel,enCasa,X,M){const g=new T.Group(),B=mat('#8d8a83'),F=mat(sel.fr),TP=mat(sel.top),P=.59,caja=(w,h,d,x,y,z,m,r)=>X.caja(w,h,d,m,x+w/2,y+h/2,z+d/2,g,r);let x=0;
   TIRA.forEach(([t,w,d])=>{const W=w*KS,e=.0016;if(!enCasa)d=P;caja(W,.656,d-.03,x,.10,P-d,B);
    const tir=(cx,y)=>X.caja(.13,.010,.016,M.lat,cx,y,P+.007,g,.005,3);
    if(t==='c')for(let j=0;j<3;j++){caja(W-e*2,.22-e*2,.018,x+e,.10+j*.22+e,P-.018,F,.002);tir(x+W/2,.10+j*.22+.192)}else{caja(W-e*2,.66-e*2,.018,x+e,.10+e,P-.018,F,.002);tir(x+W/2,.732)}
    caja(W,.10,d-.08,x,0,P-d,mat('#dcdad4'));x+=W});
   if(enCasa){x=0;TIRA.forEach(([t,w,d],i)=>{const W=w*KS;caja(W+(i<4?.002:0),.04,d+.012,x,.76,P-d,TP,.003);x+=W})}else caja(2.88,.04,P+.012,0,.76,0,TP,.003);
   if(enCasa){caja(1.02,1.92,.012,0,.80,0,mat('#5a4a3c'));for(let i=0;i<20;i++)caja(.030,1.92,.028,.006+i*.0508,.80,.012,mat('roble'),.003);
    caja(1.45,.83,.035,.99,.98,.172,M.tv,.006);caja(1.43,.81,.002,1.0,.99,.2075,M.tv,.001);X.caja(1.30,.035,.2,TP,1.70,2.04,.24,g,.003);
    const y=2.0575;X.florero(1.16,y,.24,1.0,M.col[0],g);X.florero(1.29,y,.25,.7,M.maceta,g);X.planta(2.18,y,.24,1.25,g,M.col[1]);[.03,.024,.03,.02,.026].reduce((q,w,i)=>(X.libro(w,.19+.02*(i%3),.14,M.col[(i*2+1)%7],q+w/2,y,.24,g),q+w+.001),1.62)}
   const z=enCasa?.36:.30,yt=.80;X.florero(.17,yt,z,1.55,M.maceta,g);X.florero(.36,yt,z+.05,1.0,M.col[2],g);X.canasto(.26,.15,.2,M.tela[0],.62,yt,z,g);X.planta(2.60,yt,enCasa?.50:.30,1.7,g,M.col[3]);
   X.torno([[0,0],[.055,0],[.058,.006],[.05,.012],[.01,.016],[0,.016]],M.lat,.85,yt,z+.05,g);X.palo([.85,yt+.01,z+.05],[.85,yt+.26,z+.05],.006,.006,M.lat,g);X.torno([[.085,.20],[.05,.33]],M.pantalla,.85,yt,z+.05,g);g.userData.foco=[.85,yt+.24,z+.06];
   return g},
  pared(T,caja2){let x=0;TIRA.forEach(([,w,d])=>{caja2(w*KS,.59-d,x);x+=w*KS})}},
 escalera:{n:'Biblioteca de la escalera',a:.96,h:2.14,p:.25,propio:'nicho',usa:['top'],nota:'fondo estimado de 0,25 m, falta medir',
  arma(T,mat,sel,enCasa,X,M){const g=new T.Group(),W=mat(sel.top),D=.25,t=(x,y,w,h)=>X.caja(w,h,D,W,x+w/2,y+h/2,D/2,g,.0022),C=[];X.caja(.96,2.14,.01,mat('#f6f2ea'),.48,1.07,.005,g,.001);t(0,0,.02,2.14);t(.94,0,.02,2.14);let y=2.14;
   ESCAL.filas.forEach(q=>{y-=.03;t(.02,y,.92,.03);t(.02+q.v,y-q.h,.02,q.h);[[q.izq,.02,q.v],[q.der,.04+q.v,.90-q.v]].forEach(([c,x,w])=>{let z=y;const L=c||[q.h];L.forEach((h,i)=>{z-=h;const ult=i===L.length-1;if(!ult)t(x,z-.01,w,.02);C.push([x,z+(ult?0:.01),w,h-(ult?.01:.02)])})});y-=q.h});t(.02,0,.92,.03);
   C.forEach(([x,y,w,h],i)=>{if(y<.02)y=.03;const z=D/2+.01;let q=x+.012,n=0;const libros=(fin,s)=>{while(q<fin){const a=.018+((i*7+n*5)%6)*.004,al=Math.min(h-.03,.17+((i*3+n*7)%5)*.018);X.libro(a,al,.16,M.col[(i*2+n*3)%7],q+a/2,y,z-.01,g);q+=a+.0012;n++}};
    if(h<.24){if(i%2)X.canasto(Math.min(w-.06,.24),h*.62,.18,M.tela[i%3],x+w/2,y,z,g);else{libros(x+w*.42);X.planta(x+w*.76,y,z,1.05,g)}}
    else if(w>.45){libros(x+w*(.40+.1*(i%3)));i%2?X.florero(x+w*.80,y,z,1.25,M.col[(i+2)%7],g):X.planta(x+w*.78,y,z,1.5,g,M.col[(i+1)%7])}
    else if(i%3===0)X.canasto(w-.07,.19,.19,M.tela[i%3],x+w/2,y,z,g);else if(i%3===1){libros(x+w*.55);X.florero(x+w*.80,y,z,.8,M.maceta,g)}else X.planta(x+w/2,y,z,1.45,g,M.col[0])});return g}}
};
