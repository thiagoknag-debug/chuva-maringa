// Desenho do tabuleiro, dos pinos, das cartas e dos avisos grandes. As regras ficam em jogo.js.
// As imagens em img/ foram renderizadas em 3D; a trilha daqui usa as mesmas medidas do render.
const Visual = (() => {
const limpa = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const img = n => `img/${n}.webp?v=11`;
const dorme = ms => new Promise(r => setTimeout(r, ms));

// ---- trilha: quatro fileiras ligadas por curvas, de baixo (largada) para cima (fim) ----
const pts = [], acc = [0], Y = [868, 622, 376, 130];
const reta = (a, b, y) => { for (let k = 0; k <= 60; k++) { const u = k / 60; pts.push([a + (b - a) * u, y - 8 * (1 - Math.cos(2 * Math.PI * u))]) } };
const arco = (cx, cy, r, d) => { for (let k = 1; k < 60; k++) { const a = Math.PI / 2 - Math.PI * k / 60; pts.push([cx + d * r * Math.cos(a), cy + r * Math.sin(a)]) } };
reta(112, 765, Y[0]); arco(765, 745, 123, 1); reta(765, 235, Y[1]); arco(235, 499, 123, -1); reta(235, 765, Y[2]); arco(765, 253, 123, 1); reta(765, 150, Y[3]);
for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
const L = acc[acc.length - 1];
function em(s) {
  let i = 1; while (i < acc.length - 1 && acc[i] < s) i++;
  const a = pts[i - 1], b = pts[i], r = acc[i] - acc[i - 1], t = (s - acc[i - 1]) / r;
  return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, nx: -(b[1] - a[1]) / r, ny: (b[0] - a[0]) / r };
}
const ponto = (c, n) => c <= 0 ? { x: 92, y: 868 } : c >= n ? { x: 150, y: 170 } : em((c - .5) / n * L);   // 0 é a largada e n é o fim
function recorte(c, n) {                          // contorno de uma casa, em % do tabuleiro
  const e = [], d = [];
  for (let k = 0; k <= 3; k++) { const p = em((c - 1 + k / 3) / n * L); e.push([p.x + p.nx * 47, p.y + p.ny * 47]); d.unshift([p.x - p.nx * 47, p.y - p.ny * 47]) }
  return 'polygon(' + [...e, ...d].map(p => `${(p[0] / 10).toFixed(2)}% ${(p[1] / 10).toFixed(2)}%`).join() + ')';
}

// ---- peças ----
const pino = (i, letra) => `<span class="pino" aria-hidden="true"><img src="${img('pino-' + String(i % 12).padStart(2, '0'))}" alt=""><i>${limpa(letra)}</i></span>`;
const carta = (c, nome = true) => `<div class="verso" aria-hidden="true"><div class="vf"><img src="${img('carta-' + c.toLowerCase())}" alt="">${nome ? `<b>${c}</b>` : ''}</div></div>`;
const icone = (n, k = '') => `<img class="ico ${k}" src="${img('i-' + n)}" alt="">`;

// ---- tabuleiro ----
// "onde" é a casa em que cada pino aparece; ele anda até a casa real, que vem do jogo.
// "via" é a casa-surpresa em que ele para antes de seguir.
let onde = {}, via = {}, alvo = [], meta = 80, andando = false;
const prende = s => Math.min(meta, Math.max(0, +s || 0));
function lugares(casas) {                         // pinos na mesma casa ficam em leque, três por fila
  const usados = {};
  return casas.map(c => {
    const k = usados[c] = (usados[c] ?? -1) + 1, p = ponto(c, meta), fila = Math.floor(k / 3), lado = [0, 1, -1][k % 3];
    return { x: Math.min(945, Math.max(55, p.x + lado * 42 + (fila % 2 ? 20 : 0))), y: p.y - fila * 62 - (lado ? 32 : 0) + 24 };
  });
}
const estilo = p => `left:${p.x / 10}%;top:${p.y / 10}%;z-index:${10 + Math.round(p.y)}`;
const fixo = (c, k, t) => { const p = ponto(c, meta); return `<b class="${k}" style="left:${p.x / 10}%;top:${p.y / 10}%">${t}</b>` };
function tabuleiro(n, pl, surpresas = {}, vez = -1) {
  if (n !== meta) { meta = n; onde = {}; via = {} }
  const ls = lugares(pl.map(p => prende(onde[p.i] ?? p.s)));
  const marcos = Array.from({ length: n / 10 - 1 }, (_, i) => fixo(i * 10 + 10, 'marco', i * 10 + 10)).join('');
  const surp = Object.keys(surpresas).map(c => fixo(+c, 'surp', icone('surpresa'))).join('');
  return `<div class="tabu n${n}" role="img" aria-label="${limpa('Tabuleiro: ' + pl.map(p => p.n + ' na casa ' + prende(p.s)).join(', '))}"><div class="tq" style="--tab:url(${img('tab' + n)})"><div class="pisa"></div>${marcos}${surp}<b class="larg">Largada</b>${pl.map((p, i) => `<div class="pp${i === vez ? ' vez' : ''}" data-k="${i}" style="${estilo(ls[i])}"><i></i><div class="corpo">${pino(i, p.letra)}</div></div>`).join('')}</div></div>`;
}
const calmo = matchMedia('(prefers-reduced-motion: reduce)');
const acha = k => document.querySelector(`.tabu .pp[data-k="${k}"]`);
const escala = a => a.map(t => ({ transform: `scale(${t})` }));
function arruma() { const ls = lugares(alvo.map(p => onde[p.i])); alvo.forEach((p, k) => acha(k)?.setAttribute('style', estilo(ls[k]))) }
// Chamada depois de cada tela desenhada. "paradas": [{ i, c, avisa }] para quem caiu em casa-surpresa nesta jogada.
function chega(pl, paradas = []) {
  const vale = pl.map(p => ({ i: p.i, s: prende(p.s) }));
  for (const q of paradas) if (onde[q.i] !== undefined) via[q.i] = q;
  for (const p of vale) {
    const a = onde[p.i], v = via[p.i];
    if (a === undefined || calmo.matches || document.hidden || (p.s === 0 && a > 6 && !v)) { onde[p.i] = p.s; if (v) { delete via[p.i]; if (!document.hidden) v.avisa() } }
  }
  alvo = vale; arruma();
  if (!andando) anda();
}
const rumo = p => via[p.i] ? via[p.i].c : p.s;
async function anda() {
  andando = true;
  try {
    let antes = null, espera = true;
    for (;;) {
      const falta = p => onde[p.i] !== p.s || via[p.i];
      let k = alvo.findIndex(p => p.i === antes && falta(p)); if (k < 0) k = alvo.findIndex(falta);
      if (k < 0) break;
      const p = alvo[k];
      if (document.hidden || !acha(k)) { onde[p.i] = p.s; delete via[p.i]; arruma(); continue }
      if (espera) { espera = false; await dorme(450); await fila; continue }
      antes = p.i;
      const c = onde[p.i], d = rumo(p) - c;
      if (!d) {                                   // parou na casa-surpresa
        const v = via[p.i]; delete via[p.i]; await dorme(250); if (v) await v.avisa(); continue;
      }
      const prox = c + Math.sign(d);
      await pula(k, c, prox, Math.abs(d) > 8 ? 190 : 250);
      if (onde[p.i] === c) onde[p.i] = prox;
      arruma(); treme(prox);
      if (onde[p.i] === rumo(p)) { acha(k)?.querySelector('.corpo').animate(escala(['1.22,.76', '.86,1.16', '1.1,.91', '.96,1.04', '1,1']), { duration: 620, easing: 'ease-out' }); await dorme(400) }
    }
  } finally { andando = false }
}
async function pula(k, c, prox, t) {
  const el = acha(k), w = el.parentNode.clientWidth / 1000, casas = alvo.map(p => onde[p.i]);
  const a = lugares(casas)[k]; casas[k] = prox; const b = lugares(casas)[k];
  const vai = el.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${(b.x - a.x) * w}px,${(b.y - a.y) * w}px)` }], { duration: t, easing: 'ease-in-out', fill: 'forwards' });
  el.querySelector('.corpo').animate([{ transform: 'translateY(0) scale(1.2,.78)' }, { transform: 'translateY(-34%) scale(.88,1.16)', offset: .5 }, { transform: 'translateY(0) scale(1.2,.78)' }], { duration: t, easing: 'ease-in-out' });
  await dorme(t);
  requestAnimationFrame(() => vai.cancel());
}
function treme(c) {                               // a própria gelatina da casa balança
  const e = document.querySelector('.tabu .pisa'); if (!e || c < 1 || c >= meta) return;
  const p = ponto(c, meta); e.style.clipPath = recorte(c, meta); e.style.transformOrigin = `${p.x / 10}% ${p.y / 10}%`;
  e.animate(escala(['1,1', '1.16,.84', '.92,1.1', '1.06,.95', '1,1']), { duration: 430, easing: 'ease-out' });
}

// ---- aviso grande: um por vez; some sozinho ou com um toque ----
let fila = Promise.resolve();
function estoura({ ico, tom, titulo, texto, pino: pn = '' }) {
  return fila = fila.then(() => new Promise(fim => {
    if (document.hidden) return fim();
    const d = document.createElement('div'); d.className = 'estouro ' + tom; d.setAttribute('role', 'alert');
    d.innerHTML = `<div class="ec">${icone(ico)}<h2>${titulo}</h2><div class="eq">${pn}<p>${texto}</p></div></div>`;
    const sai = () => { clearTimeout(t); if (!d.isConnected) return; d.classList.add('sai'); setTimeout(() => { d.remove(); fim() }, calmo.matches ? 0 : 180) };
    const t = setTimeout(sai, 2600); d.addEventListener('click', sai); document.body.append(d);
  }));
}
// Baixa os desenhos dos avisos antes de precisar deles.
let baixou = false;
const carrega = () => { if (baixou) return; baixou = true; for (const n of ['perdeu', 'avancou', 'voltou', 'sorte', 'foguete', 'trampolim', 'banana', 'chiclete', 'trofeu']) new Image().src = img('i-' + n) };
return { carrega, tabuleiro, pino, carta, icone, chega, estoura, limpa: () => { onde = {}; via = {}; alvo = []; document.querySelectorAll('.estouro').forEach(e => e.click()) } };
})();
