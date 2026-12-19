// Mede o erro do horário de início previsto pelo radar: usa quadros salvos em lab/radar_eventos (diagnóstico do nowcast), ~1.250 pontos num raio de 90 km.
// Uso: node scripts/nowcast_onset.js maringa_20261219T0440 ; depois python3 a análise em casos.json
global.LOC={lat:-23.42,lon:-51.94,nome:'Maringá'};const NC=require('./nowcast.core.js');const fs=require('fs'),zl=require('zlib');
const base=require('path').join(__dirname,'..','lab','radar_eventos')+'/'+(process.argv[2]||'maringa_20261219T0440');
const meta=JSON.parse(fs.readFileSync(base+'.json')),buf=zl.gunzipSync(fs.readFileSync(base+'.bin.gz')),S=NC.N*NC.N;
const Q=meta.t.map((t,i)=>({t,G:new Int8Array(buf.buffer,buf.byteOffset+i*S,S)}));
const R=+process.env.RAIO||90,STEP=4,pts=[];
for(let y=NC.PY-R/NC.KM;y<=NC.PY+R/NC.KM;y+=STEP)for(let x=NC.PX-R/NC.KM;x<=NC.PX+R/NC.KM;x+=STEP)if(Math.hypot(x-NC.PX,y-NC.PY)*NC.KM<=R)pts.push([x,y]);
const chove=(G,p)=>NC.disco(G,p[0],p[1],2.5/NC.KM).p>=0.5;
const forteDist=(G,p)=>{let b=1e9;const r=30/NC.KM;for(let y=Math.max(0,Math.floor(p[1]-r));y<Math.min(NC.N,p[1]+r);y+=2)for(let x=Math.max(0,Math.floor(p[0]-r));x<Math.min(NC.N,p[0]+r);x+=2)if(G[y*NC.N+x]>=40)b=Math.min(b,Math.hypot(x-p[0],y-p[1]));return b*NC.KM;};
const chuvaDist=(G,p)=>{let b=1e9;const r=30/NC.KM;for(let y=Math.max(0,Math.floor(p[1]-r));y<Math.min(NC.N,p[1]+r);y++)for(let x=Math.max(0,Math.floor(p[0]-r));x<Math.min(NC.N,p[0]+r);x++)if(G[y*NC.N+x]>=20)b=Math.min(b,Math.hypot(x-p[0],y-p[1]));return b*NC.KM;};
const casos=[];
for(let k=2;k<Q.length-1;k++){const Qk=Q.slice(0,k+1),V=NC.velocidade(Qk,null);
  for(const p of pts){if(chove(Q[k].G,p))continue; /* já chovendo no último quadro: fora */
    const fd=forteDist(Q[k].G,p),cd=chuvaDist(Q[k].G,p);
    /* quando começou de fato: primeiro quadro seguinte com chuva no ponto (entre o anterior e ele) */
    let j=null;for(let i=k+1;i<Q.length;i++)if(chove(Q[i].G,p)){j=i;break;}
    const horiz=Q[Q.length-1].t;
    for(const lag of [3,8,13]){const ag=Q[k].t+lag*60,P=NC.prever(Qk,V.v,ag,p,null,60,1);
      let m=null;for(let i=0;i<=60;i++)if(P[i].p>=0.5){m=i;break;}
      let mp=null;for(let i=0;i<=60;i++)if(P[i].p>=0.3){mp=i;break;}
      const zf=m!=null?Math.max(...P.slice(m,m+11).map(o=>o.z??0)):null;
      casos.push({k,lag,ag,m,mp,zf,fd,cd,ta0:j!=null?Q[j-1].t:null,ta1:j!=null?Q[j].t:null,horiz});}}}
fs.writeFileSync(process.env.SAIDA||'casos.json',JSON.stringify(casos));console.log('casos',casos.length,'pontos',pts.length,'quadros',Q.length);
