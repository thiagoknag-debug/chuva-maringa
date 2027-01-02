// Traduz títulos do inglês para o português no próprio aparelho (ou no robô). Nada é enviado para fora.
import {TranslatorBacking, BatchTranslator} from './translator.js';
const MOD = 'https://raw.githubusercontent.com/thiagoknag-debug/chuva-maringa/noticias-tradutor/';
async function baixa(n) {
  const u = MOD + n + '.gz'; let r, c = null;
  try { c = globalThis.caches && await caches.open('plantao-tradutor-1'); r = c && await c.match(u); } catch {}
  if (!r) { r = await fetch(u); if (!r.ok) throw Error('modelo ' + r.status); try { await c?.put(u, r.clone()); } catch {} }
  return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
class Base extends TranslatorBacking {
  async loadModelRegistery() { return [{from: 'en', to: 'pt', files: Object.fromEntries(['model', 'lex', 'vocab'].map(k => [k, {name: k + '.bin'}]))}]; }
  fetch(n) { return baixa(n); }
}
// palavras de manchete que o modelo costuma errar ("strikes" virava "greves")
const ajeita = x => {
  x = x.replace(/\s*[|]\s*/g, ': ').replace(/\b(US|U\.S\.|Israel|Israeli|American)[-–](Israeli|Israel|US|U\.S\.|American)\b/g, 'US and Israeli').replace(/\bmissile fire\b/gi, 'missile launches').replace(/\bNo\.? 10\b/g, 'Downing Street')
    .replace(/\bdual national\b/gi, 'dual citizen').replace(/\bfresh (air|attack|strike|wave|round)/gi, 'new $1').replace(/\b(rips|slams|blasts)\b(?= (?!of|from|in|near|at)\w)/g, 'criticizes');
  return /\b(workers?|unions?|nurses|teachers|labor|labour|walkouts?|drivers|pilots)\b/i.test(x) ? x : x.replace(/\bstrikes\b/g, 'attacks').replace(/\bStrikes\b/g, 'Attacks').replace(/\bstrike\b(?! a| the| deal)/g, 'attack').replace(/\bStrike\b(?! a| the| deal)/g, 'Attack');
};
let t = null, fim = 0;
export const pode = typeof DecompressionStream !== 'undefined' && typeof WebAssembly !== 'undefined';
export async function traduz(lista) {
  clearTimeout(fim);
  t ??= new BatchTranslator({workers: 1, batchSize: 8}, new Base({downloadTimeout: 0}));
  const r = await Promise.all(lista.map(x => t.translate({from: 'en', to: 'pt', text: ajeita(x), html: false, qualityScores: false}).then(r => r.target.text.trim())));
  fim = setTimeout(solta, 45000); fim.unref?.();   // libera a memória do celular
  return r;
}
export function solta() { clearTimeout(fim); const x = t; t = null; try { x?.delete(); } catch {} }
