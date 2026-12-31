// Golpe: cuadros clave del revés (diestro, red hacia +Z, revés hacia +X), interpolación y cinemática inversa
const RAD=Math.PI/180;
const D=(x,y,z)=>[x,y,z];
// t, pelvis[x,y,z], [giro,inclinación,lateral] cadera, tórax, puño[x,y,z], eje raqueta, normal cuerdas, codo hacia, mano izq: agarre 0-1, posición libre, dedos hacia
const CL=[
{t:-1.6,p:[0,0.93,0],pr:[0,14,0],c:[0,27,0],g:[-0.003,0.954,0.502],a:[0.434,0.362,0.825],n:[0.186,-0.932,0.311],e:[-0.761,-0.633,-0.143],h:1,l:[0.2,1.1,0.4],m:[0,60,14],g0:[-0.009,0.976,0.492],s:-115},
{t:-1.38,p:[0,0.99,0],pr:[0,10,0],c:[0,20,0],g:[0.003,1.045,0.485],a:[0.435,0.393,0.81],n:[0.161,-0.919,0.359],e:[-0.766,-0.629,-0.132],h:1,l:[0.2,1.1,0.4],m:[0,60,8],g0:[-0.004,1.066,0.474],s:-115},
{t:-1.2,p:[0.02,0.88,0],pr:[4,16,0],c:[6,29,0],g:[0.06,0.9,0.502],a:[0.439,0.398,0.805],n:[0.221,-0.917,0.333],e:[-0.714,-0.67,-0.204],h:1,l:[0.2,1.1,0.4],m:[0,60,8],g0:[0.053,0.921,0.494],s:-115},
{t:-0.98,p:[0.1,0.91,-0.02],pr:[38,12,0],c:[52,20,0],g:[0.352,0.942,0.318],a:[0.679,0.444,0.584],n:[0.285,-0.893,0.347],e:[-0.343,-0.929,-0.141],h:1,l:[0.4,1.1,0.2],m:[4,55,8],g0:[0.344,0.971,0.317],s:-110},
{t:-0.72,p:[0.2,0.94,-0.08],pr:[76,9,0],c:[98,13,0],g:[0.607,1.08,-0.21],a:[0.276,0.732,-0.623],n:[0.723,-0.585,-0.367],e:[0.05,-0.927,0.371],h:1,l:[0.4,1.2,-0.3],m:[8,46,8],g0:[0.598,1.1,-0.199],s:-125},
{t:-0.46,p:[0.25,0.93,-0.1],pr:[91,8,0],c:[122,12,0],g:[0.627,1.227,-0.557],a:[-0.166,0.806,-0.568],n:[0.609,-0.37,-0.702],e:[0.376,-0.825,0.423],h:1,l:[0.3,1.3,-0.6],m:[10,38,8],g0:[0.622,1.237,-0.539],s:-125},
{t:-0.27,p:[0.31,0.9,0.06],pr:[90,9,0],c:[122,14,0],g:[0.629,1.114,-0.4],a:[-0.13,0.614,-0.779],n:[0.443,-0.667,-0.6],e:[0.598,-0.673,0.436],h:1,l:[0.25,1.1,-0.6],m:[10,34,8],g0:[0.627,1.121,-0.39],s:-125},
{t:-0.15,p:[0.38,0.885,0.2],pr:[84,10,0],c:[112,16,0],g:[0.722,0.892,-0.067],a:[0.02,-0.34,-0.94],n:[0.565,-0.772,0.291],e:[0.998,-0.062,0.014],h:0,l:[0.32,1.02,-0.55],m:[9,34,8],g0:[0.722,0.893,-0.066],s:0},
{t:-0.09,p:[0.41,0.9,0.28],pr:[79,10,0],c:[101,16,0],g:[0.832,0.821,0.229],a:[0.02,-0.459,-0.888],n:[0.794,-0.533,0.293],e:[0.896,-0.296,0.331],h:0,l:[0.3,1.02,-0.6],m:[8,34,8],g0:[0.831,0.824,0.23],s:0},
{t:-0.045,p:[0.425,0.92,0.33],pr:[75,10,0],c:[90,15,0],g:[0.927,0.854,0.607],a:[0.34,-0.421,-0.841],n:[0.894,-0.132,0.428],e:[0.396,-0.601,0.694],h:0,l:[0.27,1.05,-0.63],m:[8,34,8],g0:[0.926,0.857,0.607],s:0},
{t:0,p:[0.435,0.945,0.37],pr:[71,10,0],c:[80,14,0],g:[0.897,0.99,0.969],a:[0.99,-0.141,0.02],n:[-0.027,-0.046,0.999],e:[0.227,-0.798,0.559],h:0,l:[0.24,1.09,-0.63],m:[8,33,8],g0:[0.893,0.996,0.965],s:0},
{t:0.045,p:[0.44,0.965,0.395],pr:[68,9,0],c:[73,12,0],g:[0.756,1.178,1.209],a:[0.723,0.301,0.622],n:[-0.589,-0.202,0.782],e:[-0.044,-0.915,0.401],h:0,l:[0.21,1.12,-0.62],m:[8,30,8],g0:[0.752,1.184,1.199],s:0},
{t:0.1,p:[0.445,0.98,0.42],pr:[65,8,0],c:[67,9,0],g:[0.528,1.435,1.349],a:[0.359,0.699,0.619],n:[-0.717,-0.218,0.662],e:[-0.344,-0.878,0.334],h:0,l:[0.19,1.14,-0.6],m:[8,22,8],g0:[0.527,1.437,1.336],s:0},
{t:0.2,p:[0.45,0.995,0.44],pr:[61,7,0],c:[59,6,0],g:[0.124,1.754,1.263],a:[-0.03,0.972,0.233],n:[-0.834,-0.153,0.53],e:[-0.626,-0.779,0.048],h:0,l:[0.16,1.12,-0.56],m:[6,4,8],g0:[0.129,1.752,1.254],s:0},
{t:0.4,p:[0.45,1,0.45],pr:[57,6,0],c:[53,4,0],g:[-0.072,1.823,1.103],a:[-0.339,0.934,-0.11],n:[-0.778,-0.212,0.591],e:[-0.55,-0.82,-0.05],h:0,l:[0.14,1.08,-0.5],m:[0,-4,8],g0:[-0.066,1.82,1.097],s:0},
{t:0.66,p:[0.42,0.98,0.4],pr:[42,8,0],c:[40,9,0],g:[0.05,1.40,1.13],a:[0.02,0.90,0.42],n:[-0.707,-0.286,0.647],e:[-0.45,-0.88,0.0],h:0,l:[0.81,1.0,0.385],m:[0,2,8],g0:[-0.059,1.514,1.038],s:0},
{t:0.95,p:[0.22,0.96,0.2],pr:[14,11,0],c:[14,18,0],g:[0.093,1.002,0.72],a:[0.37,0.413,0.833],n:[-0.204,-0.838,0.506],e:[-0.638,-0.72,-0.274],h:0.7,l:[0.35,1.1,0.55],m:[0,45,8],g0:[0.094,1.017,0.713],s:-100},
{t:1.25,p:[0.02,0.94,0],pr:[0,13,0],c:[0,25,0],g:[-0.004,0.97,0.505],a:[0.437,0.391,0.81],n:[0.073,-0.913,0.401],e:[-0.693,-0.674,-0.255],h:1,l:[0.2,1.1,0.4],m:[0,58,8],g0:[-0.01,0.992,0.495],s:-115},
{t:1.4,p:[0,0.93,0],pr:[0,14,0],c:[0,27,0],g:[-0.002,0.953,0.501],a:[0.441,0.371,0.817],n:[0.151,-0.928,0.34],e:[-0.725,-0.656,-0.211],h:1,l:[0.2,1.1,0.4],m:[0,60,14],g0:[-0.009,0.976,0.491],s:-115}];
// Slice: preparación alta, empuñadura Continental, bajada hacia adelante y final largo
const CLS=[
{t:-1.6,p:[0,0.93,0],pr:[0,14,0],c:[0,27,0],g:[-0.002,0.953,0.503],a:[0.438,0.342,0.832],n:[-0.5,-0.676,0.541],e:[-0.747,-0.642,-0.171],h:1,l:[0.2,1.1,0.4],m:[0,60,14],s:-115,g0:[-0.002,0.953,0.503]},
{t:-1.38,p:[0,0.99,0],pr:[0,10,0],c:[0,20,0],g:[0.003,1.043,0.486],a:[0.44,0.363,0.821],n:[-0.524,-0.639,0.563],e:[-0.753,-0.639,-0.158],h:1,l:[0.2,1.1,0.4],m:[0,60,8],s:-115,g0:[0.003,1.043,0.486]},
{t:-1.2,p:[0.02,0.89,0],pr:[4,15,0],c:[6,27,0],g:[0.07,0.93,0.512],a:[0.443,0.384,0.81],n:[-0.442,-0.693,0.57],e:[-0.638,-0.761,-0.113],h:1,l:[0.2,1.1,0.4],m:[0,60,8],s:-115,g0:[0.07,0.93,0.512]},
{t:-0.98,p:[0.1,0.93,-0.02],pr:[38,11,0],c:[52,17,0],g:[0.558,1.13,0.288],a:[0.681,0.571,0.459],n:[0.21,-0.753,0.624],e:[-0.088,-0.979,0.182],h:1,l:[0.4,1.1,0.2],m:[4,55,8],s:-120,g0:[0.559,1.13,0.288]},
{t:-0.72,p:[0.2,0.96,-0.08],pr:[76,8,0],c:[100,11,0],g:[0.725,1.36,-0.265],a:[0.288,0.909,-0.302],n:[0.956,-0.289,0.042],e:[0.44,-0.819,0.367],h:1,l:[0.4,1.2,-0.3],m:[8,46,8],s:-130,g0:[0.726,1.36,-0.266]},
{t:-0.46,p:[0.25,0.95,-0.1],pr:[92,7,0],c:[124,10,0],g:[0.526,1.49,-0.486],a:[-0.205,0.977,-0.064],n:[0.803,0.13,-0.581],e:[0.614,-0.711,0.343],h:1,l:[0.3,1.3,-0.6],m:[10,38,8],s:-140,g0:[0.526,1.49,-0.485]},
{t:-0.27,p:[0.31,0.93,0.06],pr:[91,8,0],c:[122,12,0],g:[0.572,1.43,-0.348],a:[-0.14,0.964,-0.225],n:[0.761,-0.041,-0.648],e:[0.676,-0.637,0.37],h:1,l:[0.25,1.1,-0.6],m:[10,34,8],s:-140,g0:[0.572,1.43,-0.348]},
{t:-0.15,p:[0.38,0.915,0.2],pr:[86,10,0],c:[113,15,0],g:[0.722,1.36,-0.256],a:[0.204,0.92,-0.334],n:[0.885,-0.319,-0.339],e:[0.293,-0.866,0.405],h:0,l:[0.32,1.05,-0.55],m:[9,34,8],s:0,g0:[0.722,1.36,-0.255]},
{t:-0.09,p:[0.41,0.915,0.28],pr:[82,10,0],c:[103,16,0],g:[1.015,1.235,-0.063],a:[0.175,0.786,-0.592],n:[0.957,0.005,0.29],e:[0.059,-0.865,0.497],h:0,l:[0.28,1.05,-0.62],m:[8,34,8],s:0,g0:[1.011,1.235,-0.057]},
{t:-0.068,p:[0.417,0.92,0.304],pr:[80.53,10,0],c:[99.08,16,0],g:[1.194,1.181,0.17],a:[0.527,0.498,-0.688],n:[0.716,0.175,0.675],e:[-0.051,-0.963,0.264],h:0,l:[0.256,1.065,-0.645],m:[8,34,8],s:0,g0:[1.116,1.181,0.213]},
{t:-0.045,p:[0.425,0.925,0.33],pr:[79,10,0],c:[95,16,0],g:[1.246,1.125,0.493],a:[0.803,0.13,-0.582],n:[0.503,0.375,0.778],e:[-0.035,-0.999,0.007],h:0,l:[0.23,1.08,-0.67],m:[8,34,8],s:0,g0:[1.225,1.125,0.494]},
{t:0,p:[0.435,0.935,0.37],pr:[76,10,0],c:[88,15,0],g:[1.005,1,0.907],a:[0.993,0.06,0.101],n:[-0.111,0.21,0.971],e:[0.214,-0.943,0.255],h:0,l:[0.18,1.12,-0.7],m:[8,33,8],s:0,g0:[1.005,1,0.907]},
{t:0.045,p:[0.44,0.94,0.395],pr:[74,10,0],c:[84,14,0],g:[0.762,0.895,0.943],a:[0.802,0.08,0.592],n:[-0.594,0.212,0.776],e:[0.16,-0.923,0.35],h:0,l:[0.14,1.14,-0.72],m:[8,32,8],s:0,g0:[0.788,0.895,0.992]},
{t:0.1,p:[0.445,0.945,0.42],pr:[72,9,0],c:[80,13,0],g:[0.631,0.86,0.903],a:[0.55,0.16,0.82],n:[-0.819,-0.09,0.567],e:[0.039,-0.961,0.273],h:0,l:[0.11,1.15,-0.72],m:[8,30,8],s:0,g0:[0.645,0.86,0.978]},
{t:0.2,p:[0.45,0.955,0.44],pr:[69,8,0],c:[75,11,0],g:[0.491,0.95,1.087],a:[0.3,0.083,0.95],n:[-0.953,-0.014,0.302],e:[-0.254,-0.944,0.208],h:0,l:[0.09,1.13,-0.68],m:[7,20,8],s:0,g0:[0.491,0.95,1.087]},
{t:0.4,p:[0.45,0.97,0.45],pr:[64,7,0],c:[68,9,0],g:[0.281,1.2,1.256],a:[0.109,0.513,0.851],n:[-0.99,0.132,0.048],e:[-0.525,-0.846,0.097],h:0,l:[0.1,1.09,-0.58],m:[2,4,8],s:0,g0:[0.281,1.2,1.255]},
{t:0.66,p:[0.42,0.97,0.4],pr:[44,8,0],c:[44,10,0],g:[0.058,1.22,1.071],a:[-0.024,0.68,0.733],n:[-0.985,0.111,-0.135],e:[-0.499,-0.866,0.016],h:0,l:[0.88,1.02,0.36],m:[0,4,8],s:0,g0:[0.059,1.22,1.07]},
{t:0.95,p:[0.22,0.96,0.2],pr:[14,11,0],c:[14,18,0],g:[0.093,0.996,0.722],a:[0.407,0.371,0.835],n:[-0.837,-0.215,0.504],e:[-0.522,-0.768,-0.371],h:0.7,l:[0.35,1.1,0.55],m:[0,45,8],s:-100,g0:[0.093,0.996,0.722]},
{t:1.25,p:[0.02,0.94,0],pr:[0,13,0],c:[0,25,0],g:[-0.004,0.97,0.505],a:[0.454,0.449,0.769],n:[-0.641,-0.435,0.632],e:[-0.577,-0.71,-0.403],h:1,l:[0.2,1.1,0.4],m:[0,58,8],s:-115,g0:[-0.004,0.97,0.505]},
{t:1.4,p:[0,0.93,0],pr:[0,14,0],c:[0,27,0],g:[-0.001,0.952,0.501],a:[0.459,0.43,0.777],n:[-0.581,-0.516,0.629],e:[-0.623,-0.69,-0.367],h:1,l:[0.2,1.1,0.4],m:[0,60,14],s:-115,g0:[-0.001,0.952,0.501]}];
// pies: punta [x,z], giro, talón arriba (°), altura
const PIE={R:[[-1.6,-.30,.10,-12,8,0],[-1.46,-.30,.10,-12,14,0],[-1.36,-.31,.10,-12,22,.05],[-1.24,-.33,.10,-10,4,0],[-1.0,-.32,.10,10,26,0],[-.80,-.20,.10,30,34,0],[-.62,-.10,.14,45,42,0],[-.44,.28,.42,55,10,.10],[-.27,.52,.835,52,-14,.03],[-.22,.52,.835,50,0,0],[.0,.52,.835,48,0,0],[.40,.52,.835,44,4,0],[.72,.50,.78,34,30,0],[.92,.12,.42,10,20,.07],[1.10,-.28,.12,-8,5,0],[1.40,-.30,.10,-12,8,0]],
L:[[-1.6,.30,.10,12,8,0],[-1.46,.30,.10,12,14,0],[-1.36,.31,.10,12,22,.05],[-1.24,.33,.09,14,4,0],[-1.04,.40,.02,40,16,.05],[-.88,.42,-.08,78,0,0],[-.30,.42,-.08,82,2,0],[-.12,.42,-.07,80,24,0],[0,.42,-.05,78,38,0],[.14,.41,-.03,72,48,0],[.44,.41,-.02,62,46,0],[.58,.50,.10,45,30,.06],[.74,.62,.30,24,8,0],[.98,.60,.28,20,24,0],[1.14,.42,.16,14,18,.05],[1.28,.30,.10,12,6,0],[1.40,.30,.10,12,8,0]]};
function interp(K,get,t){let i=0;while(i<K.length-2&&t>get(K[i+1])[0])i++;return i}
function herm(ts,vs,t,mono){const n=ts.length;let i=0;while(i<n-2&&t>ts[i+1])i++;
 const m=k=>{if(k===0||k===n-1)return 0;const a=(vs[k]-vs[k-1])/(ts[k]-ts[k-1]),b=(vs[k+1]-vs[k])/(ts[k+1]-ts[k]);const w=(ts[k+1]-ts[k])/(ts[k+1]-ts[k-1]);let s=a*w+b*(1-w);if(mono&&(a*b<=0))s=0;return s};
 const h=ts[i+1]-ts[i],u=Math.min(1,Math.max(0,(t-ts[i])/h)),u2=u*u,u3=u2*u;
 return (2*u3-3*u2+1)*vs[i]+(u3-2*u2+u)*h*m(i)+(-2*u3+3*u2)*vs[i+1]+(u3-u2)*h*m(i+1)}
const T0=-1.6,T1=1.4,DT=1/400;
const hazPista=CL=>{ // muestreo + suavizado
 const n=Math.round((T1-T0)/DT)+1,ts=CL.map(k=>k.t),cols=[];
 const put=(ts,vs,sg,mono)=>{let x=new Float64Array(n);for(let i=0;i<n;i++)x[i]=herm(ts,vs,T0+i*DT,mono);if(sg){const r=Math.ceil(sg*3/DT),y=new Float64Array(n);for(let i=0;i<n;i++){let s=0,w=0;for(let j=-r;j<=r;j++){const k=Math.min(n-1,Math.max(0,i+j)),q=Math.exp(-.5*(j*DT/sg)**2);s+=q*x[k];w+=q}y[i]=s/w}x=y}cols.push(x)};
 for(const [k,m,sg] of[['p',3,.03],['pr',3,.03],['c',3,.02],['g',3,.008],['a',3,.007],['n',3,.007],['e',3,.02],['l',3,.03],['m',3,.03]])for(let j=0;j<m;j++)put(ts,CL.map(q=>q[k][j]),sg);
 put(ts,CL.map(q=>q.h),.018);put(ts,CL.map(q=>q.s||0),.02);
 for(const s of 'RL')for(let j=1;j<6;j++)put(PIE[s].map(q=>q[0]),PIE[s].map(q=>q[j]),.012,1);
 // reparto del tiempo cerca del impacto: la cabeza de la raqueta alcanza su velocidad máxima justo al pegar, no antes
 const A0=-.20,A1=.16,M=Math.round((A1-A0)/DT),i0=Math.round((A0-T0)/DT),sw=i=>{const a=[cols[12][i],cols[13][i],cols[14][i]],l=Math.hypot(...a)||1;return[0,1,2].map(k=>cols[9+k][i]+a[k]/l*.455)},S=[0];
 for(let i=1;i<=M;i++){const p=sw(i0+i-1),q=sw(i0+i);S.push(S[i-1]+Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]))}
 const va=(S[2]-S[0])/2,vb=(S[M]-S[M-2])/2,i00=Math.round(-A0/DT),Wp=new Float64Array(M+1),Bq=i=>va+(vb-va)*i/M;for(let i=0;i<=M;i++)Wp[i]=i;
 // campana centrada en x0: se busca el x0 que deja el impacto exactamente en su cuadro
 const arma=x0=>{const G=i=>Math.exp(-(((A0+i*DT-x0)/.062)**2));let sb=0,sg=0;for(let i=1;i<=M;i++){sb+=(Bq(i)+Bq(i-1))/2;sg+=(G(i)+G(i-1))/2}const Ak=(S[M]-sb)/sg,C=[0];for(let i=1;i<=M;i++)C.push(C[i-1]+(Bq(i)+Bq(i-1))/2+Ak*(G(i)+G(i-1))/2);return{Ak,C}};
 if(arma(0).Ak>0){let lo=-.06,hi=.06;for(let k=0;k<30;k++){const m=(lo+hi)/2;arma(m).C[i00]>S[i00]?lo=m:hi=m}const C=arma((lo+hi)/2).C;let j=0;for(let i=1;i<M;i++){while(j<M-1&&S[j+1]<C[i])j++;Wp[i]=Math.min(M,Math.max(0,j+(C[i]-S[j])/Math.max(1e-9,S[j+1]-S[j])))}Wp[i00]=i00}
 return{n,cols,at(t){let f=Math.min(n-1.001,Math.max(0,(t-T0)/DT));if(f>i0&&f<i0+M){const k=f-i0,a=k|0;f=i0+Wp[a]+(Wp[Math.min(M,a+1)]-Wp[a])*(k-a)}const i=f|0,u=f-i;return cols.map(c=>c[i]*(1-u)+c[i+1]*u)}}};
const pista=hazPista(CL),pistaS=hazPista(CLS);
const base=(y,h)=>{ // matriz con Y=y y X≈h
 const Y=y.clone().normalize(),X=h.clone().addScaledVector(Y,-h.dot(Y)).normalize(),Z=X.clone().cross(Y);return new THREE.Matrix4().makeBasis(X,Y,Z)};
const qb=(y,h,y0,h0)=>new THREE.Quaternion().setFromRotationMatrix(base(y,h).multiply(base(y0,h0).invert()));
// ---------- agarre: flexiona cada dedo hasta que las falanges apoyan sobre el mango
// resuelto de antemano contra la forma real de la raqueta y la piel de cada cuerpo: los dedos apoyan y no entran.
// o: centro de la raqueta visto desde la mano. x: flexión de las tres falanges, apertura y giro; pulgar: base (3) y dos falanges
const AGARRES=/*AG*/{"jug":{"R":{"o":[-0.01486,-0.07127,0.07947],"x":{"f2":[0.731,1.081,0.675,0.005,0.013],"f3":[0.981,0.853,0.578,-0.22,0],"f4":[1.122,0.628,0.068,-0.22,0.2],"f1":[0.031,0.972,0.978,0.22,-0.2],"th":[-0.675,-0.772,-0.462,0.247,-0.559]}},"L":{"o":[0.07895,-0.17006,-0.05928],"x":{"f2":[0.337,0.688,0.331,0.037,0],"f3":[0.366,0.672,0.319,0.36,0],"f4":[0.341,0.409,0.209,0.36,-0.35],"f1":[0.244,0.388,0.313,-0.36,0.266],"th":[-0.019,0.541,-0.225,0.275,0.087]}}},"mus":{"R":{"o":[-0.01897,-0.07446,0.04866],"x":{"f2":[1.269,1.469,0.906,0.089,-0.009],"f3":[1.509,1.044,0.931,-0.164,0.106],"f4":[1.544,0.916,0.553,-0.22,0.078],"f1":[0.966,1.212,0.716,0.22,-0.144],"th":[0.287,1.15,0.306,-0.9,-1.1]}},"L":{"o":[-0.15879,-0.0564,0.08278],"x":{"f2":[0.628,0.959,0.594,0,0],"f3":[0.691,0.909,0.367,0.169,-0.05],"f4":[0.709,0.544,0.269,0.36,-0.084],"f1":[0.6,0.416,0.741,-0.291,0.15],"th":[-0.197,0.047,-0.287,0.247,0.069]}}}}/*AG*/;
// la carne se amolda: los puntos de la mano derecha que quedarían dentro del mango se corren hasta su superficie
function amolda(malla,C,J){J.pose(0);C.huesos.pelvis.updateMatrixWorld(true);C.esq.update();const G=malla.geometry,P=G.attributes.position,SI=G.attributes.skinIndex,SW=G.attributes.skinWeight,ok=C.nombres.map(n=>/^(hand|tw3|th|f\d)/.test(n)&&n.slice(-1)==='R'),{g,a,n}=J.raqueta,l=a.clone().cross(n),p=V3(),B=C.esq.boneMatrices,m=new THREE.Matrix4(),e=m.elements,L=[];
 for(let i=0;i<P.count;i++){let w=0;for(let k=0;k<4;k++)if(ok[SI.array[i*4+k]])w+=SW.getComponent?SW.getComponent(i,k):SW.array[i*4+k]/(SW.normalized?255:1);if(w<.5)continue;p.fromBufferAttribute(P,i);malla.boneTransform(i,p);p.sub(g);const y=p.dot(a);if(y<-.090||y>.115)continue;const x=p.dot(l),z=p.dot(n),r=Math.hypot(x,z);let R;
  if(y<-.072)R=.0196;else{const u=x/1.06,v=z/.96,t=Math.atan2(v,u),k=Math.PI/4,q=((t%k)+k)%k-k/2,f=(.0166-.0006*(y+.073)/.182)*Math.cos(Math.PI/8)/Math.cos(q)*1.045;R=r<1e-5?.017:f*r/Math.hypot(u,v)}
  const h=R+.0002-r;if(h<=0||r<1e-5)continue;const d=l.clone().multiplyScalar(x/r).addScaledVector(n,z/r).multiplyScalar(h);
  for(let k=0;k<16;k++)e[k]=0;for(let k=0;k<4;k++){const b=SI.array[i*4+k],s=SW.array[i*4+k];for(let j=0;j<16;j++)e[j]+=B[b*16+j]*s}e[3]=e[7]=e[11]=0;const s=Math.cbrt(Math.abs(new THREE.Matrix4().copy(m).setPosition(0,0,0).determinant()/(e[15]||1)))||1;for(let j=0;j<12;j++)e[j]/=s;e[12]=e[13]=e[14]=0;e[15]=1;d.applyMatrix4(m.invert());
  L.push([i,P.getX(i),P.getY(i),P.getZ(i),d.x,d.y,d.z])}
 const pon=c=>{for(const q of L)P.setXYZ(q[0],q[1]+q[4]*c,q[2]+q[5]*c,q[3]+q[6]*c);P.needsUpdate=true};pon(1);return{pon,n:L.length}}
// la izquierda abraza el cuello por afuera: palma del lado de las cuerdas, dedos por un borde y pulgar por el otro
const CUELLO=[35*RAD,10*RAD];
function aplicaAgarre(J,s,r,X){const m=s==='R'?1:-1,Q=(v,a)=>new THREE.Quaternion().setFromAxisAngle(v,a),out={};
 for(const d of['f1','f2','f3','f4']){const x=X[d],dir=J[d+'2'+s].clone().sub(J[d+'1'+s]).normalize(),ej=r.r.clone().addScaledVector(dir,-r.r.dot(dir)).normalize();out[d+1]=Q(ej,m*x[0]).multiply(Q(r.p,x[3])).multiply(Q(dir,x[4]));out[d+2]=Q(ej,m*x[1]);out[d+3]=Q(ej,m*x[2])}
 const x=X.th;out.th1=Q(r.r,x[0]).multiply(Q(r.f,x[1])).multiply(Q(r.p,x[2]));out.th2=Q(r.r,x[3]*.3).multiply(Q(r.f,x[3]));out.th3=Q(r.r,x[4]*.3).multiply(Q(r.f,x[4]));return out}
// ---------- volumen del cuerpo, medido sobre la malla: tronco por franjas, cabeza y muslos. Sirve para que manos y brazos no lo atraviesen
function hazVolumen(C,partes){const J=C.J,nm=C.nombres,ix=n=>nm.indexOf(n),T=new Set(['pelvis','lumbar','chest','neck','clavR','clavL'].map(ix)),NB=30,y0=J.femR.y-.15,y1=J.neck.y+.02,B=[];for(let i=0;i<NB;i++)B.push([9,-9,9,-9]);
 const cab=[9,-9,9,-9,9,-9],ih=ix('head'),ifm=ix('femR'),a=J.femR,ej=J.tibR.clone().sub(a),L=ej.length();ej.normalize();const R=[[],[]],p=new THREE.Vector3();
 for(const[n,esp]of partes){if(!C.P[n])continue;const g=C.geo(C.P[n],esp),P=g.attributes.position,I=g.attributes.skinIndex,Wt=g.attributes.skinWeight;for(let i=0;i<P.count;i++){let b=0,w=-1;for(let k=0;k<4;k++){const q=Wt.array[i*4+k];if(q>w){w=q;b=I.array[i*4+k]}}p.fromBufferAttribute(P,i);
   if(T.has(b)){const k=Math.round((p.y-y0)/(y1-y0)*(NB-1));if(k>=0&&k<NB){const q=B[k];q[0]=Math.min(q[0],p.x);q[1]=Math.max(q[1],p.x);q[2]=Math.min(q[2],p.z);q[3]=Math.max(q[3],p.z)}}
   else if(b===ih){for(let k=0;k<3;k++){const v=p.getComponent(k);cab[k*2]=Math.min(cab[k*2],v);cab[k*2+1]=Math.max(cab[k*2+1],v)}}
   else if(b===ifm){const d=p.clone().sub(a),u=d.dot(ej)/L;if(u>.05&&u<.95)R[u<.5?0:1].push(d.addScaledVector(ej,-d.dot(ej)).length())}}g.dispose()}
 const pc=A=>{A.sort((x,y)=>x-y);return A.length?A[Math.floor(A.length*.85)]:.08},fr=B.map(q=>q[1]>q[0]?[(q[0]+q[1])/2,(q[1]-q[0])/2*1.03,(q[2]+q[3])/2,(q[3]-q[2])/2*1.03]:[0,0,0,0]);
 return{NB,y0,y1,fr,cab:[V3((cab[0]+cab[1])/2,(cab[2]+cab[3])/2,(cab[4]+cab[5])/2).sub(J.head),((cab[1]-cab[0])+(cab[3]-cab[2])+(cab[5]-cab[4]))/6],rt:Math.min(pc(R[0]),.205*L),rk:.145*L,seg:[['pelvis',-9,J.lumbar.y],['lumbar',J.lumbar.y,J.chest.y],['chest',J.chest.y,9]]}}
const QI=new THREE.Quaternion(),BETA=12*RAD,GAMA=36*RAD;
function Jugador(C,O={}){const dy=O.dy||0,kB=O.kB||1,suela=O.suela||.029,VOL=O.vol||null;
 const {J,huesos:H}=C,sub=(a,b)=>a.clone().sub(b);
 const HX=V3(-1,0,0),KX=V3(1,0,0);
 const R0={};
 for(const s of 'RL'){const m=s==='R'?1:-1;
  const f=J['f21'+s].clone().add(J['f31'+s]).multiplyScalar(.5).sub(J['hand'+s]).normalize();
  let r=J['f11'+s].clone().sub(J['f41'+s]).normalize();r.addScaledVector(f,-r.dot(f)).normalize();
  const p=(s==='R'?r.clone().cross(f):f.clone().cross(r)).normalize(); // palma
  const D1=sub(J['fore'+s],J['hum'+s]).normalize(),D2=sub(J['hand'+s],J['fore'+s]).normalize(),h0=O.codo?D1.clone().cross(D2).normalize():HX.clone(),fd=h0.clone().cross(D2).normalize(),pp=p.clone().addScaledVector(D2,-p.dot(D2)).normalize(),t0=Math.atan2(fd.clone().cross(pp).dot(D2),fd.dot(pp));
  R0[s]={h0,t0,f,r,p,d1:sub(J['fore'+s],J['hum'+s]).normalize(),d2:sub(J['hand'+s],J['fore'+s]).normalize(),L1:J['fore'+s].distanceTo(J['hum'+s]),L2:J['hand'+s].distanceTo(J['fore'+s]),
   g1:sub(J['tib'+s],J['fem'+s]).normalize(),g2:sub(J['foot'+s],J['tib'+s]).normalize(),K1:J['tib'+s].distanceTo(J['fem'+s]),K2:J['foot'+s].distanceTo(J['tib'+s]),
   grip:J['f21'+s].clone().add(J['f11'+s]).add(J['f31'+s]).multiplyScalar(1/3).sub(J['hand'+s]).multiplyScalar(.80).addScaledVector(p,.031)}}
 const eu=(y,p,r)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(p*RAD,y*RAD,r*RAD,'YXZ'));
 const AK=AGARRES[O.mano||'jug'],AG={},REL={L:{}};for(const s of 'RL')AG[s]=aplicaAgarre(J,s,R0[s],AK[s].x);R0.R.o0=R0.R.grip,R0.R.grip=V3(...AK.R.o);
 const marcoL=(()=>{const[th,ta]=CUELLO,r=R0.L,p=V3(-Math.sin(th),0,-Math.cos(th)),f=V3(-Math.cos(th),0,Math.sin(th)).multiplyScalar(Math.cos(ta)).add(V3(0,Math.sin(ta),0)),q=p.clone().cross(f),h=r.p.clone().cross(r.f),e=k=>r.p.clone().multiplyScalar(p[k]).addScaledVector(r.f,f[k]).addScaledVector(h,q[k]);return new THREE.Matrix4().makeBasis(e('x'),e('y'),e('z')).invert()})();
 {const r=R0.L;['f1','f2','f3','f4'].forEach((d,i)=>{[12+i*4,18+i*3,12].forEach((g,j)=>REL.L[d+(j+1)]=new THREE.Quaternion().setFromAxisAngle(r.r,-g*RAD))});for(let j=1;j<4;j++)REL.L['th'+j]=new THREE.Quaternion()}
 const W={};// rotaciones globales
 const local=(n)=>{const p=PADRE[n];H[n].quaternion.copy(W[p]).invert().multiply(W[n])};
 const pos=n=>H[n].getWorldPosition(V3());
 const raqueta={g:V3(),a:V3(),n:V3(),q:new THREE.Quaternion()},med={};
 function ik(S,T,L1,L2,polo,lim=.9985){let d=T.clone().sub(S),l=d.length();const mx=(L1+L2)*lim;if(l>mx){med.falta=Math.max(med.falta||0,l-mx);l=mx}d.normalize();const c=(L1*L1+l*l-L2*L2)/(2*L1*l),x=Math.acos(Math.min(1,Math.max(-1,c)));
  const q=polo.clone().addScaledVector(d,-polo.dot(d)).normalize();const E=S.clone().addScaledVector(d,Math.cos(x)*L1).addScaledVector(q,Math.sin(x)*L1);return{E,F:S.clone().addScaledVector(d,l)}}
 const suelo=suela,PR={},sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mI=new THREE.Matrix4(),qv=V3();
 // saca un punto de adentro del cuerpo: lo empuja hacia afuera por el camino más corto
 function libra(p,r){if(!VOL)return p;const o=p.clone(),ac=V3();
  for(const[b,lo,hi]of VOL.seg){qv.copy(p).applyMatrix4(mI.copy(H[b].matrixWorld).invert()).add(J[b]);const w=sm(lo-.03,lo+.03,qv.y)*(1-sm(hi-.03,hi+.03,qv.y));if(w<=0)continue;const f=(qv.y-VOL.y0)/(VOL.y1-VOL.y0)*(VOL.NB-1);if(f<-1||f>VOL.NB)continue;const i=Math.min(VOL.NB-2,Math.max(0,Math.floor(f))),u=Math.min(1,Math.max(0,f-i)),A=VOL.fr[i],B=VOL.fr[i+1],ed=sm(-1,0,f)*(1-sm(VOL.NB-1,VOL.NB,f)),cx=A[0]+(B[0]-A[0])*u,a=(A[1]+(B[1]-A[1])*u)*ed,cz=A[2]+(B[2]-A[2])*u,bb=(A[3]+(B[3]-A[3])*u)*ed;if(a<.01||bb<.01)continue;
   const x=qv.x-cx,z=qv.z-cz,e=Math.hypot(x/(a+r),z/(bb+r));if(e>=1)continue;const k=1/Math.max(e,.06)-1;ac.add(V3(e<.02?0:x*k,0,e<.02?(bb+r):z*k).applyQuaternion(W[b]).multiplyScalar(w))}
  o.add(ac);
  {const c=VOL.cab[0].clone().applyQuaternion(W.head).add(H.head.getWorldPosition(qv)),d=o.clone().sub(c),R=VOL.cab[1]+r,l=d.length();if(l<R)o.addScaledVector(d.normalize(),R-l)}
  for(const s of 'RL'){const[S,E]=PR[s],ej=E.clone().sub(S),L=ej.length();ej.normalize();const d=o.clone().sub(S),u=Math.min(1,Math.max(0,d.dot(ej)/L)),c=S.clone().addScaledVector(ej,u*L),q=o.clone().sub(c),R=VOL.rt+(VOL.rk-VOL.rt)*u+r,l=q.length();if(l<R&&l>1e-4)o.addScaledVector(q.normalize(),R-l)}
  return o}
 function pose(t,mod,k){const v=pista.at(t);if(mod&&k)mod(v,t,k);return poseV(v,t)}
 function poseV(v,t,ex){let k=0;const q3=()=>V3(v[k++],v[k++],v[k++]);
  const p=q3(),pr=q3(),c=q3(),g=q3(),a=q3().normalize(),n=q3(),e=q3().normalize(),l=q3(),m=q3(),h=Math.min(1,Math.max(0,v[k++])),psi=v[k++]*RAD;
  const pies={R:v.slice(k,k+5),L:v.slice(k+5,k+10)};med.falta=0;
  n.addScaledVector(a,-n.dot(a)).normalize();
  p.y+=dy;H.pelvis.position.copy(p);W.pelvis=eu(pr.x,pr.y,pr.z);H.pelvis.quaternion.copy(W.pelvis);
  W.chest=eu(c.x,c.y,c.z);W.lumbar=W.pelvis.clone().slerp(W.chest,.5);
  // cabeza: mira a la pelota (m = giro mundo, bajada, inclin.)
  W.head=eu(m.y+m.x*.0,0,0);W.head=eu(m.y,m.z,0);
  W.neck=W.chest.clone().slerp(W.head,.5);
  for(const b of['lumbar','chest','neck','head'])local(b);
  H.pelvis.updateMatrixWorld(true);
  H.pelvis.updateMatrixWorld(true);
  // piernas
  for(const s of 'RL'){const r=R0[s],[x,z,yw,he,al]=pies[s],toe0=J['toe'+s],Qy=eu(yw,0,0),Qp=new THREE.Quaternion().setFromAxisAngle(V3(1,0,0),he*RAD),Qf=Qy.clone().multiply(Qp);
   const tal=V3(J['foot'+s].x-toe0.x,0,J['foot'+s].z-toe0.z-.05).applyQuaternion(Qp),pun=V3(x,toe0.y+suelo+Math.max(0,al)+Math.max(0,-tal.y),z),tob=pun.clone().add(sub(J['foot'+s],toe0).applyQuaternion(Qf));
   const S=pos('fem'+s),polo=V3(Math.sin(yw*RAD),0,Math.cos(yw*RAD)).multiplyScalar(.75).add(V3(0,0,1).applyQuaternion(W.pelvis).multiplyScalar(.35));
   const {E,F}=ik(S,tob,r.K1,r.K2,polo),d1=E.clone().sub(S).normalize(),d2=F.clone().sub(E).normalize();let hx=d1.clone().cross(d2);if(hx.length()<1e-3)hx=V3(0,1,0).cross(polo);hx.normalize();
   W['fem'+s]=qb(d1,hx,r.g1,KX);W['tib'+s]=qb(d2,hx,r.g2,KX);W['foot'+s]=Qf;W['toe'+s]=Qy.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V3(1,0,0),(he>0?he*.6*sm(.01,.06,al):he)*RAD));
   for(const b of['fem','tib','foot','toe'])local(b+s);med['rod'+s]=180-d1.angleTo(d2)/RAD;med['tob'+s]=tob;PR[s]=[S,E]}
  // raqueta
  raqueta.g.copy(g);raqueta.a.copy(a);raqueta.n.copy(n);const T=n.clone().cross(a);raqueta.q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(T.clone().negate(),a,n)); // x=-arriba? local: Y eje, Z cuerdas
  const brazo=(s,HT,Qh,polo,libre,giro=85,flex=0)=>{const r=R0[s],sg=s==='R'?-1:1,lat=V3(sg,0,0);
   const S0=pos('hum'+s);if(!ex&&!O.noLim){const qc=W.chest.clone().invert(),v=HT.clone().sub(S0).applyQuaternion(qc),L=v.length(),zm=-.40*L,dl=.22*L;if(v.z<zm+dl){const w=sm(0,.45*L,zm+dl-v.z);v.z=zm+dl*Math.exp((v.z-zm-dl)/dl);const hx=Math.sqrt(Math.max(0,L*L-v.z*v.z-v.y*v.y));v.x+=(sg*hx-v.x)*w;HT=S0.clone().add(v.applyQuaternion(W.chest))}}const ad=HT.clone().sub(S0).normalize().applyQuaternion(W.chest.clone().invert());ad.y=Math.max(ad.y,-.12);
   W['clav'+s]=W.chest.clone().multiply(new THREE.Quaternion().setFromUnitVectors(lat,lat.clone().addScaledVector(ad,.34).normalize()));local('clav'+s);H['clav'+s].updateMatrixWorld(true);
   const S=pos('hum'+s);if(s==='R'&&!libre&&kB!==1)HT=S.clone().addScaledVector(HT.clone().sub(S),kB);if(s==='R')med.munObj=HT.clone();let E,F,po=polo;med['emp'+s]=0;for(let it=0;it<7;it++){({E,F}=ik(S,HT,r.L1,r.L2,po,s==='L'?.975:.9985));if(!VOL||ex||O.noEvita)break;const dd=F.clone().sub(E).normalize(),hc=libre>.5?F.clone().addScaledVector(dd,.085):F.clone().add(r.grip.clone().applyQuaternion(Qh)),mi=E.clone().lerp(F,.5),q1=E.clone().lerp(F,.25);
     const dF=libra(F,.045).sub(F),dH=libra(hc,libre>.5?.06:.045).sub(hc),dM=libra(mi,.046).sub(mi),dQ=libra(q1,.048).sub(q1),dE=libra(E,.05).sub(E),tp=F.clone().addScaledVector(dd,.17),dT=libre>.5?libra(tp,.035).sub(tp):V3(),m=Math.max(dT.length(),dF.length(),dH.length(),dM.length(),dE.length(),dQ.length());if(m<.0015)break;med['emp'+s]=Math.max(med['emp'+s],m);
     HT=HT.clone().add([dF,dH,dT].sort((a,b)=>b.length()-a.length())[0]).addScaledVector(dM,.9);po=E.clone().add(dE).add(dQ).addScaledVector(dM,.6).sub(S)}
   if(!ex&&!O.noLim){const v=E.clone().sub(S).applyQuaternion(W.chest.clone().invert()),L=v.length();if(v.z<-.45*L){const w=sm(0,.2*L,-.45*L-v.z);v.z+=(-.45*L-v.z)*w;const hx2=Math.sqrt(Math.max(0,L*L-v.z*v.z-v.y*v.y));v.x+=(sg*hx2-v.x)*w;({E,F}=ik(S,HT,r.L1,r.L2,v.applyQuaternion(W.chest),s==='L'?.975:.9985))}}
   // brazo libre: el codo se acomoda para que el húmero casi no gire sobre su eje (si no, se retuerce el hombro)
   if(libre>0&&!ex&&!O.noLim){const eje=F.clone().sub(S).normalize(),E0=E.clone().sub(S),qi=W['clav'+s].clone().invert(),rtDe=an=>{const e=E0.clone().applyAxisAngle(eje,an),a1=e.clone().normalize(),h1=a1.clone().cross(F.clone().sub(S).sub(e).normalize());if(h1.length()<1e-3)return 0;const q=qi.clone().multiply(qb(a1,h1.normalize(),r.d1,r.h0));let v=2*Math.atan2(V3(q.x,q.y,q.z).dot(r.d1),q.w);return v-2*Math.PI*Math.round(v/2/Math.PI)};
    // costo: giro del húmero, codo por detrás del pecho y choque con el cuerpo
    const qp=W.chest.clone().invert(),FS=F.clone().sub(S),lc=E0.length(),cos=an=>{const e=E0.clone().applyAxisAngle(eje,an),z=e.clone().applyQuaternion(qp).z/lc,p1=S.clone().add(e),p2=p1.clone().lerp(F,.35);let c=(rtDe(an)/(52*RAD))**2+(Math.max(0,-z-.26)/.14)**2+.12*(1-Math.cos(an));if(VOL)c+=(libra(p1,.045).distanceTo(p1)/.02)**2+(libra(p2,.045).distanceTo(p2)/.02)**2;return c};
    let an=0,cm=1e9;for(let i=-12;i<12;i++){const a=i/12*Math.PI,c=cos(a);if(c<cm){cm=c;an=a}}for(let p=.13;p>.002;p*=.5)for(const s2 of[-1,1]){const c=cos(an+s2*p);if(c<cm){cm=c;an+=s2*p}}
    E=S.clone().add(E0.applyAxisAngle(eje,an*sm(0,1,libre)))}
   const d1=E.clone().sub(S).normalize(),d2=F.clone().sub(E).normalize();let hx=d1.clone().cross(d2);
   if(hx.length()<1e-3)hx.set(1,0,0);hx.normalize();
   W['hum'+s]=qb(d1,hx,r.d1,r.h0);W['fore'+s]=qb(d2,hx,r.d2,r.h0);
   if(libre>0){const Q=W['fore'+s].clone().multiply(new THREE.Quaternion().setFromAxisAngle(r.d2,(s==='R'?-1:1)*giro*RAD-r.t0)).multiply(new THREE.Quaternion().setFromUnitVectors(r.f,r.d2)).multiply(new THREE.Quaternion().setFromAxisAngle(r.r,(s==='R'?1:-1)*flex*RAD));Qh=Qh.clone().slerp(Q,sm(.25,1,libre))}
   med['lim'+s]=null;if(!libre&&!ex&&!O.noLim){const f=r.f.clone().applyQuaternion(Qh),pn=r.p.clone().applyQuaternion(Qh),rn=r.r.clone().applyQuaternion(Qh),fl=Math.atan2(pn.dot(d2),f.dot(d2))/RAD,dv=Math.asin(Math.max(-1,Math.min(1,rn.dot(d2))))/RAD,m=Math.hypot(fl/60,dv/34);
    if(m>1){const m2=1+.18*(1-Math.exp(-(m-1)*5)),k=f.clone().cross(d2),th=Math.atan2(k.length(),f.dot(d2));if(k.length()>1e-5){const q=new THREE.Quaternion().setFromAxisAngle(k.normalize(),th*(1-m2/m));Qh.premultiply(q);med['lim'+s]=q}}}
   const rel=W['fore'+s].clone().invert().multiply(Qh);let tw=2*Math.atan2(V3(rel.x,rel.y,rel.z).dot(r.d2),rel.w);
   // supinado=0; pronación: R +, L − alrededor del eje codo→muñeca
   const cen=(s==='R'?-1:1)*85*RAD-r.t0;while(tw-cen>Math.PI)tw-=2*Math.PI;while(tw-cen<-Math.PI)tw+=2*Math.PI;med['tw'+s]=(tw+r.t0)/RAD;
   for(let i=1;i<4;i++)W['tw'+i+s]=W['fore'+s].clone().multiply(new THREE.Quaternion().setFromAxisAngle(r.d2,tw*i/3));
   W['hand'+s]=Qh;for(const b of['hum','fore','tw1','tw2','tw3','hand'])local(b+s);
   const f=r.f.clone().applyQuaternion(Qh),pn=r.p.clone().applyQuaternion(Qh),rn=r.r.clone().applyQuaternion(Qh);med['muneca'+s]=Math.atan2(pn.dot(d2),f.dot(d2))/RAD;med['desv'+s]=-Math.asin(Math.max(-1,Math.min(1,rn.dot(d2))))/RAD;med['polo'+s]=E.clone().sub(S);
   const rh=W['clav'+s].clone().invert().multiply(W['hum'+s]);let rt=2*Math.atan2(V3(rh.x,rh.y,rh.z).dot(r.d1),rh.w)/RAD;if(rt>180)rt-=360;if(rt<-180)rt+=360;med['rot'+s]=rt;med['codo'+s]=180-d1.angleTo(d2)/RAD;med['homb'+s]=S;return S};
  // mano derecha: empuñadura Este de revés
  const cambio=Math.min(1,Math.max(0,(t+1.2)/.35)),be=api.be,ga=GAMA;
  const pw=T.clone().multiplyScalar(-Math.cos(be)).addScaledVector(n,-Math.sin(be)),b=pw.clone().cross(a),fw=b.clone().multiplyScalar(Math.cos(ga)).addScaledVector(a,Math.sin(ga)),rw=a.clone().multiplyScalar(Math.cos(ga)).addScaledVector(b,-Math.sin(ga));
  const r=R0.R,Qh=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(rw,fw,rw.clone().cross(fw)).multiply(new THREE.Matrix4().makeBasis(r.r,r.f,r.r.clone().cross(r.f)).invert()));
  if(ex)brazo('R',V3(...ex.R),Qh,V3(...ex.eR).normalize(),1,ex.tR,ex.fR);else brazo('R',g.clone().sub(r.grip.clone().applyQuaternion(Qh)),Qh,e);
  if(!ex){if(med.limR){a.applyQuaternion(med.limR);n.applyQuaternion(med.limR);raqueta.a.copy(a);raqueta.n.copy(n);const T2=n.clone().cross(a);raqueta.q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(T2.clone().negate(),a,n))}raqueta.g.copy(pos('handR')).add(r.grip.clone().applyQuaternion(Qh));g.copy(raqueta.g)}
  // mano izquierda en el cuello de la raqueta / libre
  // la izquierda queda fija a la raqueta mientras la sostiene: mismo apoyo, sin resbalar
  const Qa=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(a.clone().cross(n),a,n).multiply(marcoL)),Pa=g.clone().sub(V3(...AK.L.o).applyQuaternion(Qa)).addScaledVector(R0.L.p.clone().applyQuaternion(Qa),t>.5?-.05*sm(0,.15,1-h)-.04*sm(0,.4,1-h):-.07*sm(0,.4,1-h));
    const poloL=V3(.3,-1,-.15).applyQuaternion(eu(c.x,0,0));if(ex)brazo('L',V3(...ex.L),Qa,V3(...ex.eL).normalize(),1,ex.tL,ex.fL);else brazo('L',l.clone().lerp(Pa,h),Qa,poloL,1-h);
  // dedos: derecha siempre en el mango; izquierda en el cuello o relajada
  for(const d of['th','f1','f2','f3','f4'])for(let j=1;j<4;j++){H[d+j+'R'].quaternion.copy(AG.R[d+j]);const c=ex?1:Math.max(t>.5?sm(.90,1,h):sm(.78,1,h),api.cL||0),q=H[d+j+'L'].quaternion;q.copy(REL.L[d+j]);if(!ex&&d!=='th'){const ab=sm(.35,.75,h)*(t>.5?1:.3);if(ab)q.slerp(QI,ab)}q.slerp(AG.L[d+j],c)}
  H.pelvis.updateMatrixWorld(true);
  med.giroCadera=pr.x;med.giroHombros=c.x;med.manoR=pos('handR');med.codoP=pos('foreR');med.cadera=p;med.pies=pies;return med}
 const api={AG,pose,poseV,raqueta,med,R0,be:BETA,libra,VOL};return api}
