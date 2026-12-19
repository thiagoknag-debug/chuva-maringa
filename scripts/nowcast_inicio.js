// Diagnóstico do início da chuva: com os quadros reais do radar das últimas 2 h, compara quando o nowcast disse que a chuva
// começaria (limiar 20 dBZ e 15 dBZ) com quando o radar e o aeroporto mostraram a chuva de fato sobre o ponto.
const { PNG } = require('pngjs'); const fs = require('fs');
const UA = { 'User-Agent': 'chuva-maringa' };
const png = async u => { for (let t = 0; t < 3; t++) { try { const r = await fetch(u, { headers: UA }); if (r.ok) return PNG.sync.read(Buffer.from(await r.arrayBuffer())); } catch (e) {} } return null; };
const CID = (process.env.CIDADES || 'barcelona:41.389:2.159:LEBL:Europe/Madrid').split(',').map(s => { const [n, la, lo, ic, tz] = s.split(':'); return { n, la: +la, lo: +lo, ic, tz }; });
const hm = (t, tz) => new Date(t * 1000).toLocaleTimeString('pt-BR', { timeZone: tz, hour: '2-digit', minute: '2-digit' });
async function metar(ic, tz) {
  const d = new Date(Date.now() - 86400e3), e = new Date(Date.now() + 86400e3);
  const u = `https://mesonet.agron.iastate.edu/cgi-bin/request/asos.py?station=${ic}&data=metar&tz=Etc/UTC&format=onlycomma&latlon=no&missing=M&report_type=3&report_type=4&year1=${d.getUTCFullYear()}&month1=${d.getUTCMonth() + 1}&day1=${d.getUTCDate()}&year2=${e.getUTCFullYear()}&month2=${e.getUTCMonth() + 1}&day2=${e.getUTCDate()}`;
  try { const t = await (await fetch(u, { headers: UA })).text();
    return t.trim().split('\n').slice(1).map(l => { const i = l.indexOf(','), j = l.indexOf(',', i + 1); const ts = Date.parse(l.slice(i + 1, j).replace(' ', 'T') + ':00Z') / 1000; return { t: ts, hora: hm(ts, tz), m: l.slice(j + 1) }; }).filter(o => o.t > Date.now() / 1000 - 4 * 3600);
  } catch (e) { return [{ erro: String(e) }]; } }
(async () => {
  const j = await (await fetch('https://api.rainviewer.com/public/weather-maps.json', { headers: UA })).json();
  const out = { gerado: new Date().toISOString(), cidades: {} };
  for (const c of CID) {
    global.LOC = { lat: c.la, lon: c.lo, nome: c.n }; delete require.cache[require.resolve('./nowcast.core.js')]; const NC = require('./nowcast.core.js');
    const Q = [];
    for (const f of j.radar.past) { const G = NC.novaGrade(); let ok = 0;
      await Promise.all(NC.tiles().map(async t => { const p = await png(`${j.host}${f.path}/256/${NC.Z}/${t.x}/${t.y}/2/0_0.png`); if (p) { NC.poeTile(G, p.data, t.ox, t.oy); ok++; } }));
      if (ok >= 7) Q.push({ t: f.time, G }); }
    if (process.env.SALVAR) { const zl = require('zlib'); fs.mkdirSync('lab/radar_eventos', { recursive: true });
      const nome = `lab/radar_eventos/${c.n}_${new Date(Q[Q.length - 1].t * 1000).toISOString().slice(0, 16).replace(/[-:]/g, '')}`;
      fs.writeFileSync(nome + '.bin.gz', zl.gzipSync(Buffer.concat(Q.map(q => Buffer.from(q.G.buffer)))));
      fs.writeFileSync(nome + '.json', JSON.stringify({ cidade: c, N: NC.N, Z: NC.Z, tiles: NC.tiles(), t: Q.map(q => q.t) })); console.log('salvo', nome); }
    const dist = (G, lim) => { let b = null; const R = 120 / NC.KM; for (let y = Math.max(0, Math.floor(NC.PY - R)); y < Math.min(NC.N, NC.PY + R); y++) for (let x = Math.max(0, Math.floor(NC.PX - R)); x < Math.min(NC.N, NC.PX + R); x++) { if (G[y * NC.N + x] < lim) continue; const d = Math.hypot(x - NC.PX, y - NC.PY); if (!b || d < b.d) b = { d, x, y }; }
      if (!b) return null; const az = (Math.atan2(b.x - NC.PX, -(b.y - NC.PY)) * 180 / Math.PI + 360) % 360; return Math.round(b.d * NC.KM) + ' km ' + ['N', 'NE', 'L', 'SE', 'S', 'SO', 'O', 'NO'][Math.round(az / 45) % 8]; };
    const obs = Q.map(q => { const d = NC.disco(q.G, NC.PX, NC.PY, 2.5 / NC.KM); let zmax = -128; for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) zmax = Math.max(zmax, q.G[(Math.round(NC.PY) + y) * NC.N + Math.round(NC.PX) + x]);
      return { d20: dist(q.G, 20), d40: dist(q.G, 40), hora: hm(q.t, c.tz), p20: Math.round(100 * d.p), p15: Math.round(100 * d.p15), z75: d.z, zmax }; });
    const prev = [];
    for (let k = 2; k < Q.length; k++) { const Qk = Q.slice(0, k + 1), agora = Q[k].t + 12 * 60, V = NC.velocidade(Qk, null), P = NC.prever(Qk, V.v, agora, null, null);
      const on = th => { for (let m = 0; m <= 90; m++) if ((th === 20 ? P[m].p : P[m].p15) >= 0.5) return m; return null; };
      const m20 = on(20), m15 = on(15), pos = th => { for (let m = 0; m <= 90; m++) if ((th === 20 ? P[m].p : P[m].p15) >= 0.3) return m; return null; };
      prev.push({ radar: hm(Q[k].t, c.tz), site_calcula: hm(agora, c.tz), vel_kmh: Math.round(V.kmh), fonte: V.fonte,
        chuva20_em: m20, chuva20_hora: m20 == null ? null : hm(agora + m20 * 60, c.tz), possivel20_em: pos(20),
        chuva15_em: m15, chuva15_hora: m15 == null ? null : hm(agora + m15 * 60, c.tz), possivel15_em: pos(15),
        P0: { p20: Math.round(100 * P[0].p), p15: Math.round(100 * P[0].p15), z: P[0].z } }); }
    const agora = Date.now() / 1000, V = NC.velocidade(Q, null), P = NC.prever(Q, V.v, agora, null, null);
    out.cidades[c.n] = { agora: hm(agora, c.tz), ultimo_radar: hm(Q[Q.length - 1].t, c.tz), atraso_min: Math.round((agora - Q[Q.length - 1].t) / 60),
      radar_no_ponto: obs, hindcast: prev, agora_P: P.filter(x => x.m <= 40 && x.m % 5 === 0).map(x => ({ m: x.m, p20: Math.round(100 * x.p), p15: Math.round(100 * x.p15), z: x.z })),
      metar: await metar(c.ic, c.tz) };
    const o = out.cidades[c.n]; console.log(`\n===== ${c.n} agora ${o.agora} (radar ${o.ultimo_radar}, atraso ${o.atraso_min} min)`);
    console.log('distância da chuva (≥20 / ≥40 dBZ):', obs.map(x => `${x.hora} ${x.d20 ?? '—'} / ${x.d40 ?? '—'}`).join(' | '));
    console.log('radar sobre o ponto:', obs.map(x => `${x.hora} ${x.p20}/${x.p15}% z${x.z75 ?? '-'} max${x.zmax}`).join(' | '));
    for (const p of prev) console.log(`  radar ${p.radar} → site ${p.site_calcula}: ≥20 dBZ ${p.chuva20_em == null ? '—' : p.chuva20_em + ' min (' + p.chuva20_hora + ')'} | ≥15 dBZ ${p.chuva15_em == null ? '—' : p.chuva15_em + ' min (' + p.chuva15_hora + ')'} | P0 ${p.P0.p20}/${p.P0.p15} | ${p.vel_kmh} km/h ${p.fonte}`);
    console.log('agora:', o.agora_P.map(x => `${x.m}m ${x.p20}/${x.p15}`).join(' '));
    for (const m of o.metar) console.log('  METAR', m.hora, m.m);
  }
  fs.writeFileSync('lab/nowcast_inicio.json', JSON.stringify(out, null, 1));
})();
