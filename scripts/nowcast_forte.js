// Hindcast da chance de CHUVA FORTE (≥40 dBZ) na próxima hora, em ~1.250 pontos por evento.
const fs=require('fs'),zl=require('zlib');
const evs=process.argv.slice(2);const out=[];
for(const ev of evs){
  const base=require('path').join(__dirname,'..','lab','radar_eventos')+'/'+ev,meta=JSON.parse(fs.readFileSync(base+'.json'));
  global.LOC={lat:meta.cidade.la,lon:meta.cidade.lo,nome:meta.cidade.n};delete require.cache[require.resolve('./nowcast.core.js')];const NC=require('./nowcast.core.js');
  const buf=zl.gunzipSync(fs.readFileSync(base+'.bin.gz')),S=NC.N*NC.N,Q=meta.t.map((t,i)=>({t,G:new Int8Array(buf.buffer,buf.byteOffset+i*S,S)}));
  const R=90,STEP=4,pts=[];for(let y=NC.PY-R/NC.KM;y<=NC.PY+R/NC.KM;y+=STEP)for(let x=NC.PX-R/NC.KM;x<=NC.PX+R/NC.KM;x+=STEP)if(Math.hypot(x-NC.PX,y-NC.PY)*NC.KM<=R)pts.push([x,y]);
  const obsF=(G,p)=>NC.disco(G,p[0],p[1],2.5/NC.KM).p40>=0.25;
  /* núcleo forte mais próximo (km) e se aproxima */
  const nucleo=(G,p)=>{let b=1e9;const r=40/NC.KM;for(let y=Math.max(0,Math.floor(p[1]-r));y<Math.min(NC.N,p[1]+r);y+=2)for(let x=Math.max(0,Math.floor(p[0]-r));x<Math.min(NC.N,p[0]+r);x+=2)if(G[y*NC.N+x]>=40)b=Math.min(b,Math.hypot(x-p[0],y-p[1]));return b*NC.KM;};
  const tl=Q[Q.length-1].t;
  for(let k=2;k<Q.length;k++){const Qk=Q.slice(0,k+1),V=NC.velocidade(Qk,null);
    for(const lag of [3,8,13]){const ag=Q[k].t+lag*60;if(ag+3600>tl)continue;
      for(const p of pts){if(obsF(Q[k].G,p))continue; /* já em chuva forte: fora (queremos 'chegando') */
        const P=NC.prever(Qk,V.v,ag,p,null,60,2);
        const sA=Math.max(...P.map(o=>o.p40)),sR=Math.max(...P.map(o=>o.p));
        /* B: disco 2x maior (crescimento/deslocamento incerto) */
        let sB=0;for(let m=0;m<=60;m+=4){const L=(ag-Q[k].t)/60+m,rk=2*(2.5+0.09*L)/NC.KM;sB=Math.max(sB,NC.disco(Q[k].G,p[0]-V.v.vx*L,p[1]-V.v.vy*L,rk).p40);}
        let y=0;for(let j=k+1;j<Q.length;j++)if(Q[j].t>ag-600&&Q[j].t<=ag+3600&&obsF(Q[j].G,p)){y=1;break;}
        out.push([ev,k,lag,+sA.toFixed(3),+sB.toFixed(3),+sR.toFixed(3),Math.round(nucleo(Q[k].G,p)),y]);}}}
  console.error(ev,'quadros',Q.length,'pontos',pts.length,'casos até agora',out.length);
}
fs.writeFileSync('forte.json',JSON.stringify(out));
