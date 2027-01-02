// Robô: lê todas as fontes, traduz os títulos em inglês, soma ao histórico e grava
//   noticias.json (últimas 36 h), dias/AAAA-MM-DD.json (10 dias, dia de Brasília) e locais/<lugar>.json (5 dias)
import {FONTES, EXTRAS, LIXO, norm, revisa, lingua, lerFonte, junta} from './nucleo.js';
import {LOCAIS} from './locais.js';
import {mkdirSync, writeFileSync, readFileSync, existsSync} from 'fs';
const S = process.env.SAIDA || 'noticias/saida', RAW = `https://raw.githubusercontent.com/${process.env.GITHUB_REPOSITORY || 'thiagoknag-debug/chuva-maringa'}/noticias-dados/`, D = 864e5;
const dia = t => new Date(t - 108e5).toISOString().slice(0, 10), F = Object.fromEntries([...FONTES, ...EXTRAS].map(f => [f.id, f]));
mkdirSync(S + '/dias', {recursive: true}); mkdirSync(S + '/locais', {recursive: true});
const le = async n => { if (existsSync(S + '/' + n)) return JSON.parse(readFileSync(S + '/' + n)).l; try { const r = await fetch(RAW + n + '?t=' + Date.now()); return r.ok ? (await r.json()).l || [] : []; } catch { return []; } };
const dias = Array.from({length: 10}, (_, i) => dia(Date.now() - i * D));
const antes = (await Promise.all([...dias.map(d => le(`dias/${d}.json`)), le('noticias.json')])).flat();
const rel = [], novas = [];
await Promise.all(FONTES.map(async f => { const t = Date.now(); try { const l = await lerFonte(f, {robo: true}); novas.push(...l); rel.push(`ok   ${f.id.padEnd(7)} ${String(l.length).padStart(3)} itens, ${l.filter(x => x.i).length} com foto, mais nova ${l.length ? new Date(l[0].at).toISOString() : '-'} ${Date.now() - t}ms`); } catch (e) { rel.push(`ERRO ${f.id} ${e.cause?.code || e.message}`); } }));
const l = junta(novas, antes.map(x => revisa(x, F[x.f])).filter(Boolean)).filter(x => F[x.f] && dias.includes(dia(x.at)));
if (!l.length) { console.error('nenhuma notícia'); process.exit(1); }
// notícias por lugar (1ª e 4ª leitura de cada execução)
const lug = {};
{
  // g1 regional: 8 por vez, na 1ª e na 4ª leitura. Google Notícias bloqueia pedidos em rajada: um por vez, com pausa, em rodízio
  const g1 = process.env.LOCAIS === '0' ? [] : LOCAIS.filter(x => !x.gn), gg = LOCAIS.filter(x => x.gn), N = +process.env.GOOGLE || 15, ini = Math.floor(Date.now() / 6e5) * N % gg.length;
  const fl = g1, rod = [...gg.slice(ini), ...gg.slice(0, ini)].slice(0, N), ks = [...new Set(LOCAIS.map(x => x.k))]; let ok = 0, er = 0, gok = 0;
  await Promise.all(Array.from({length: 8}, async () => { for (let f; f = fl.shift();) { try { const x = await lerFonte(f, {robo: true}); ok++; (lug[f.k] ??= []).push(...x.map(y => f.g ? {...y, g: f.g} : y)); } catch { er++; } } }));
  for (const f of rod) { try { const x = await lerFonte(f, {robo: true}); gok++; (lug[f.k] ??= []).push(...x.filter(y => y.c !== 'esportes').map(y => ({...y, g: f.g}))); } catch (e) { rel.push(`Google parou em ${f.g}: ${e.message}`); break; } await new Promise(r => setTimeout(r, 3500)); }
  await Promise.all(ks.map(async k => { lug[k] = junta(lug[k] || [], (await le(`locais/${k}.json`)).map(x => revisa(x, F[x.f])).filter(Boolean)).filter(x => F[x.f] && Date.now() - x.at < 5 * D && !LIXO.test(norm(x.t)) && !(k === 'PT' && /Porto (Velho|Alegre|Seguro|Real|Belo|Nacional|Ferreira)|Aracati|Ariquemes/.test(x.t))).slice(0, 300); }));
  rel.push(`lugares: ${ok} leituras certas, ${er} com erro, Google ${gok} de ${rod.length}, ` + ks.map(k => k + ' ' + lug[k].length).join(', '));
}
const fila = [...l, ...Object.values(lug).flat()].filter(x => lingua(x, F[x.f]) === 'en' && !x.o).slice(0, 2500);
if (fila.length) { const t = Date.now(); try {
  const {traduz} = await import('./tradutor/traduzir.js');
  for (let i = 0; i < fila.length && Date.now() - t < 24e4; i += 40) { const b = fila.slice(i, i + 40), r = await traduz(b.map(x => x.t)); b.forEach((x, k) => { if (r[k]) { x.o = x.t; x.t = r[k]; } }); }
  rel.push(`tradução: ${fila.filter(x => x.o).length} de ${fila.length} em ${Date.now() - t}ms`);
} catch (e) { rel.push('ERRO tradução ' + (e.stack || e)); } }
const em = new Date().toISOString(), grava = (n, x) => writeFileSync(`${S}/${n}`, JSON.stringify({em, l: x}));
grava('noticias.json', l.filter(x => Date.now() - x.at < 1.5 * D).slice(0, 3500));
for (const d of dias) { const x = l.filter(x => dia(x.at) === d); if (x.length) grava(`dias/${d}.json`, x); }
for (const k in lug) grava(`locais/${k}.json`, lug[k]);
writeFileSync(S + '/relatorio.txt', em + '\n' + rel.sort().join('\n') + `\ntotal ${l.length}\n`);
console.log(rel.join('\n'), l.length); process.exit(0);
