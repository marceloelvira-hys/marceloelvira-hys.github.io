// Biblioteca 3D: cada mueble se arma una vez y se puede poner en cualquier ambiente.
// arma(T,mat,sel) devuelve un grupo con origen en la esquina izquierda, contra la pared (z=0) y el frente hacia +z.
import {ESCAL} from './dibujos.js';
const caja=(T,g,w,h,d,x,y,z,m)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x+w/2,y+h/2,z+d/2);o.castShadow=o.receiveShadow=true;g.add(o);return o};
export const MUEBLES={
 sum:{n:'Mueble de TV del SUM',a:2.88,h:.80,p:.59,propio:'sum',usa:['top','fr'],
  arma(T,mat,sel,enCasa){const g=new T.Group(),K=2.88/2.82,B=mat('#77746e'),F=mat(sel.fr,.6,.4),P=.59;let x=0;
   [['c',.81,.59],['p',.54,.45],['p',.54,.45],['p',.54,.45],['c',.39,.19]].forEach(([t,w,d])=>{const W=w*K,e=.0045;if(!enCasa)d=P;caja(T,g,W,.66,d-.03,x,.10,P-d,B);
    if(t==='c')for(let j=0;j<3;j++)caja(T,g,W-e*2,.22-e*2,.018,x+e,.10+j*.22+e,P-.018,F);else caja(T,g,W-e*2,.66-e*2,.018,x+e,.10+e,P-.018,F);
    caja(T,g,W,.04,d+.01,x,.76,P-d,mat(sel.top,.8,.4));caja(T,g,W,.10,d-.08,x,0,P-d,mat('#c9c8c4'));x+=W});
   if(enCasa){caja(T,g,1.02,1.7,.012,0,.80,0,mat('#4a4038'));for(let i=0;i<14;i++)caja(T,g,.042,1.7,.03,.008+i*.072,.80,.012,mat('roble',.12,1.2));caja(T,g,1.45,.83,.04,.93,.98,.17,mat('#121316'));caja(T,g,1.30,.035,.2,1.03,2.02,.14,mat(sel.top,1.1,.3))}
   return g},
  pared(T,caja2){let x=0;const K=2.88/2.82;[[.81,.59],[.54,.45],[.54,.45],[.54,.45],[.39,.19]].forEach(([w,d])=>{caja2(w*K,.59-d,x);x+=w*K})}},
 escalera:{n:'Biblioteca de la escalera',a:.96,h:2.14,p:.25,propio:'nicho',usa:['top'],nota:'fondo estimado de 0,25 m, falta medir',
  arma(T,mat,sel){const g=new T.Group(),M=mat(sel.top,.6,.4),D=.25,t=(x,y,w,h)=>caja(T,g,w,h,D,x,y,0,M);caja(T,g,.96,2.14,.01,0,0,0,mat('#f3f0e9'));t(0,0,.02,2.14);t(.94,0,.02,2.14);let y=2.14;
   ESCAL.filas.forEach(q=>{y-=.03;t(.02,y,.92,.03);t(.02+q.v,y-q.h,.02,q.h);[[q.izq,.02,q.v],[q.der,.04+q.v,.90-q.v]].forEach(([c,x,w])=>{let z=y;(c||[]).slice(0,-1).forEach(h=>{z-=h;t(x,z-.01,w,.02)})});y-=q.h});t(.02,0,.92,.03);return g}}
};
