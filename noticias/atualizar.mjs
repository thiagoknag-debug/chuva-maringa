// Robô: lê todas as fontes, traduz os títulos em inglês, soma ao histórico e grava
//   noticias.json (últimas 36 h) e dias/AAAA-MM-DD.json (10 dias, dia de Brasília)
import {FONTES, lerFonte, junta} from './nucleo.js';
import {mkdirSync, writeFileSync, readFileSync, existsSync} from 'fs';
const S = process.env.SAIDA || 'noticias/saida', RAW = `https://raw.githubusercontent.com/${process.env.GITHUB_REPOSITORY || 'thiagoknag-debug/chuva-maringa'}/noticias-dados/`, D = 864e5;
const dia = t => new Date(t - 108e5).toISOString().slice(0, 10), F = Object.fromEntries(FONTES.map(f => [f.id, f]));
mkdirSync(S + '/dias', {recursive: true});
const le = async n => { if (existsSync(S + '/' + n)) return JSON.parse(readFileSync(S + '/' + n)).l; try { const r = await fetch(RAW + n + '?t=' + Date.now()); return r.ok ? (await r.json()).l || [] : []; } catch { return []; } };
const dias = Array.from({length: 10}, (_, i) => dia(Date.now() - i * D));
const antes = (await Promise.all([...dias.map(d => le(`dias/${d}.json`)), le('noticias.json')])).flat();
const rel = [], novas = [];
await Promise.all(FONTES.map(async f => { const t = Date.now(); try { const l = await lerFonte(f, {robo: true}); novas.push(...l); rel.push(`ok   ${f.id.padEnd(7)} ${String(l.length).padStart(3)} itens, ${l.filter(x => x.i).length} com foto, mais nova ${l.length ? new Date(l[0].at).toISOString() : '-'} ${Date.now() - t}ms`); } catch (e) { rel.push(`ERRO ${f.id} ${e.cause?.code || e.message}`); } }));
const l = junta(novas, antes).filter(x => F[x.f] && dias.includes(dia(x.at)));
if (!l.length) { console.error('nenhuma notícia'); process.exit(1); }
const fila = l.filter(x => F[x.f].lg === 'en' && !x.o).slice(0, 1500);
if (fila.length) { const t = Date.now(); try {
  const {traduz} = await import('./tradutor/traduzir.js');
  for (let i = 0; i < fila.length && Date.now() - t < 24e4; i += 40) { const b = fila.slice(i, i + 40), r = await traduz(b.map(x => x.t)); b.forEach((x, k) => { if (r[k]) { x.o = x.t; x.t = r[k]; } }); }
  rel.push(`tradução: ${fila.filter(x => x.o).length} de ${fila.length} em ${Date.now() - t}ms`);
} catch (e) { rel.push('ERRO tradução ' + (e.stack || e)); } }
const em = new Date().toISOString(), grava = (n, x) => writeFileSync(`${S}/${n}`, JSON.stringify({em, l: x}));
grava('noticias.json', l.filter(x => Date.now() - x.at < 1.5 * D).slice(0, 3500));
for (const d of dias) { const x = l.filter(x => dia(x.at) === d); if (x.length) grava(`dias/${d}.json`, x); }
writeFileSync(S + '/relatorio.txt', em + '\n' + rel.sort().join('\n') + `\ntotal ${l.length}\n`);
console.log(rel.join('\n'), l.length); process.exit(0);
