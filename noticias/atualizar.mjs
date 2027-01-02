// Robô: lê todas as fontes, soma ao histórico e guarda 7 dias (branch noticias-dados).
import {FONTES, lerFonte, junta} from './nucleo.js';
import {mkdirSync, writeFileSync} from 'fs';
const repo = process.env.GITHUB_REPOSITORY || 'thiagoknag-debug/chuva-maringa';
let antes = [];
try { const r = await fetch(`https://raw.githubusercontent.com/${repo}/noticias-dados/noticias.json?t=${Date.now()}`); if (r.ok) antes = (await r.json()).l || []; } catch {}
const rel = [], novas = [];
await Promise.all(FONTES.map(async f => { const t = Date.now(); try { const l = await lerFonte(f, {robo: true}); novas.push(...l); rel.push(`ok   ${f.id.padEnd(7)} ${String(l.length).padStart(3)} itens, ${l.filter(x => x.i).length} com foto, mais nova ${l.length ? new Date(Math.max(...l.map(x => x.at))).toISOString() : '-'} ${Date.now() - t}ms`); } catch (e) { rel.push(`ERRO ${f.id} ${e.cause?.code || e.message}`); } }));
const corte = Date.now() - 7 * 864e5;
const l = junta(novas, antes).filter(x => x.at > corte && FONTES.some(f => f.id === x.f)).slice(0, 3500);
if (!l.length) { console.error('nenhuma notícia'); process.exit(1); }
mkdirSync('noticias/saida', {recursive: true});
writeFileSync('noticias/saida/noticias.json', JSON.stringify({em: new Date().toISOString(), l}));
writeFileSync('noticias/saida/relatorio.txt', rel.sort().join('\n') + `\ntotal ${l.length}\n`);
console.log(rel.join('\n'), l.length);
