// Dibujos de frente, en metros, con las medidas del plano. boceto:1 = sólo línea (para el PDF).
const B=new URL('.',import.meta.url).href;
const MOD=[['caj',.81],['pu',.54],['pu',.54],['pu',.54],['caj',.39]],ESC=2.88/2.82;
export const LINEA='#1e4b43';
const defs=(u,o,ts)=>o.boceto?'':`<defs>${ts.map(([id,t,w])=>`<pattern id="${u}${id}" patternUnits="userSpaceOnUse" width="${w}" height="${w}"><image href="${B}tex/${t}.webp" width="${w}" height="${w}"/></pattern>`).join('')}</defs>`;
const cot=(x0,x1,y,t,l)=>`<path d="M${x0} ${y}H${x1}M${x0-2} ${y+2}l4-4M${x1-2} ${y+2}l4-4" stroke="${l}" stroke-width=".6" fill="none"/><text x="${(x0+x1)/2}" y="${y-2.5}" text-anchor="middle">${t}</text>`;
const cov=(x,y0,y1,t,l)=>`<path d="M${x} ${y0}V${y1}M${x-2} ${y0+2}l4-4M${x-2} ${y1+2}l4-4" stroke="${l}" stroke-width=".6" fill="none"/><text x="${x+4}" y="${(y0+y1)/2+3}">${t}</text>`;
function sum(o){const u='s'+Math.random().toString(36).slice(2,7),L=o.linea,Y=230;let x=0,s='';const f=t=>o.boceto?'#fff':`url(#${u}${t})`,W=.7;
 if(o.pared!==0){s+=`<path d="M0 ${Y-10}V20L100 2V${Y-10}Z" fill="${f('v')}" stroke="${L}" stroke-width="${W}"/>`;if(o.boceto)for(let i=0;i<16;i++)s+=`<path d="M${6+i*6} ${Y-82}V${20-(6+i*6)*.18}" stroke="${L}" stroke-width=".4"/>`}
 s+=`<rect x="4" y="${Y-10}" width="280" height="10" fill="${o.boceto?'#fff':'#dfe3dd'}" stroke="${L}" stroke-width="${W}"/>`;
 MOD.forEach(([t,w])=>{const w2=w*ESC*100,r=(y,h)=>s+=`<rect x="${x.toFixed(1)}" y="${y}" width="${w2.toFixed(1)}" height="${h}" fill="${f('f')}" stroke="${L}" stroke-width="${W}"/>`;if(t==='caj')[0,1,2].forEach(j=>r(Y-76+j*22,22));else r(Y-76,66);x+=w2});
 s+=`<rect x="-1" y="${Y-80}" width="290" height="4" fill="${f('t')}" stroke="${L}" stroke-width="${W}"/>`;
 if(o.pared!==0)s+=`<rect x="71.5" y="${Y-176}" width="145" height="83" rx="1" fill="${o.boceto?'#fff':'#20302c'}" stroke="${L}" stroke-width="${W}"/><rect x="104" y="${Y-196}" width="130" height="4" fill="${f('t')}" stroke="${L}" stroke-width="${W}"/>`;
 if(o.cotas!==0){let q=0;s+=`<g font-size="8.5" fill="${L}" font-family="inherit">`;['0,81','0,54','0,54','0,54','0,39'].forEach((t,i)=>{const w=MOD[i][1]*ESC*100;s+=cot(+q.toFixed(1),+(q+w).toFixed(1),Y+15,t,L);q+=w});s+=cot(0,288,Y+30,'2,88 m',L)+(o.pared!==0?cot(104,234,Y-202,'1,30',L):'')+cov(297,Y,Y-80,'0,80',L)+'</g>'}
 const y0=o.pared!==0?-6:Y-92;return [-6,y0,o.cotas!==0?330:302,(o.cotas!==0?Y+36:Y+6)-y0,defs(u,o,[['t',o.top,90],['f',o.fr,90],['v','varillado',56]])+s]}
// Biblioteca del nicho: tablas de 0,03 y laterales de 0,02
export const ESCAL={a:.96,h:2.14,filas:[{h:.22,v:.60},{h:1.5,v:.30,izq:[.30,.60,.60],der:[.60,.30,.60]},{h:.30,v:.60}]};
function escalera(o){const u='e'+Math.random().toString(36).slice(2,7),L=o.linea,f=t=>o.boceto?'#fff':`url(#${u}${t})`;let s=`<rect x="0" y="0" width="96" height="214" fill="${o.boceto?'#fff':'#f7f4ee'}" stroke="${L}" stroke-width=".7"/>`,y=0;const t=(x,y,w,h)=>s+=`<rect x="${x}" y="${y.toFixed(1)}" width="${w}" height="${h}" fill="${f('t')}" stroke="${L}" stroke-width=".45"/>`;
 t(0,0,2,214);t(94,0,2,214);ESCAL.filas.forEach(q=>{t(2,y,92,3);y+=3;const v=q.v*100;t(2+v,y,2,q.h*100);[[q.izq,2,v],[q.der,4+v,90-v]].forEach(([c,x,w])=>{let z=y;(c||[]).slice(0,-1).forEach(h=>{z+=h*100;t(x,z-1,w,2)})});y+=q.h*100});t(2,y,92,3);
 if(o.cotas!==0)s+=`<g font-size="6.4" fill="${L}" font-family="inherit">${cot(0,96,-8,'0,96 m',L)}${cot(2,62,228,'0,60',L)}${cot(64,94,228,'0,30',L)}${cov(104,214,0,'2,14 m',L)}<text x="17" y="42" text-anchor="middle">0,30</text><text x="17" y="90" text-anchor="middle">0,60</text><text x="17" y="150" text-anchor="middle">0,60</text><text x="64" y="58" text-anchor="middle">0,60</text><text x="64" y="104" text-anchor="middle">0,30</text><text x="64" y="150" text-anchor="middle">0,60</text><text x="32" y="17" text-anchor="middle">0,22</text><text x="32" y="198" text-anchor="middle">0,30</text></g>`;
 return [-6,-20,o.cotas!==0?138:108,o.cotas!==0?254:240,defs(u,o,[['t',o.top,70]])+s]}
export function dibujo(k,o){o={top:'roble',fr:'melamina',linea:LINEA,...o};const[x,y,w,h,s]=({sum,escalera})[k](o);return `<svg xmlns="http://www.w3.org/2000/svg" class="dib dib-${k}" viewBox="${x} ${y} ${w} ${h}" ${o.px?`width="${o.px}" height="${Math.round(o.px*h/w)}"`:''} font-family="${o.px?'Arial,sans-serif':'inherit'}" role="img" aria-label="Dibujo con medidas">${s}</svg>`}
