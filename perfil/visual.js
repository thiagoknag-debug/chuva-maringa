// Desenho do tabuleiro, dos pinos e das cartas. As regras ficam em jogo.js.
const Visual = (() => {
const CAT = {
  Pessoa: '#ff5a3c', Lugar: '#2b8ff0', Coisa: '#12a884', Ano: '#ffc42e', Bicho: '#b56be8'
};
const ARTE = {
  Pessoa: `<circle cx="120" cy="130" r="96" fill="#ff7d62"/><path d="M28 262c0-54 38-78 92-78s92 24 92 78z" fill="#34124a"/><path d="M92 190 120 222 148 190 148 168H92z" fill="#fff"/><path d="M112 218h16l8 46h-32z" fill="#ffc42e"/><path d="M76 96h88v44c0 30-20 48-44 48s-44-18-44-48z" fill="#ffd3ab"/><path d="M62 124c0-10 14-10 14 0v16c-10 0-14-6-14-16zM178 124c0-10-14-10-14 0v16c10 0 14-6 14-16z" fill="#ffd3ab"/><path d="M36 98c0-9 30-13 84-13s84 4 84 13-30 14-84 14-84-5-84-14z" fill="#2b8ff0"/><path d="M76 90c0-36 10-56 44-56s44 20 44 56c-22 6-66 6-88 0z" fill="#2b8ff0"/><path d="M75 76c24 7 66 7 90 0v15c-24 7-66 7-90 0z" fill="#ffc42e"/><path d="M106 133c0-20 30-20 30-2 0 13-15 12-15 25" fill="none" stroke="#34124a" stroke-width="9" stroke-linecap="round"/><circle cx="121" cy="171" r="5.5" fill="#34124a"/>`,
  Lugar: `<circle cx="172" cy="74" r="36" fill="#ffc42e"/><path d="M-4 210C14 120 40 56 78 56s58 66 78 154z" fill="#12a884"/><path d="M78 56c38 0 58 66 78 154H96C104 140 98 82 78 56z" fill="#0b7a5e"/><path d="M118 210c12-50 36-78 66-78s50 32 62 78z" fill="#34124a"/><path d="M78 56 184 132" stroke="#fff" stroke-width="3.5"/><path d="M128 92v10" stroke="#fff" stroke-width="3.5"/><rect x="110" y="101" width="36" height="24" rx="7" fill="#ff5a3c"/><path d="M116 107h10v8h-10zM130 107h10v8h-10z" fill="#fff"/><path d="M0 204h240v60H0z" fill="#1460c4"/><path d="M-10 222q15-12 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M-24 242q15-12 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0" fill="none" stroke="#7fc0ff" stroke-width="5" stroke-linecap="round"/>`,
  Coisa: `<circle cx="120" cy="140" r="100" fill="#2fc09d"/><path d="M150 96 196 24" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="197" cy="22" r="8" fill="#ffc42e"/><path d="M64 98V76c0-8 5-13 13-13h62c8 0 13 5 13 13v22" fill="none" stroke="#34124a" stroke-width="10"/><rect x="28" y="92" width="184" height="128" rx="20" fill="#ff5a3c"/><path d="M28 168h184v32a20 20 0 0 1-20 20H48a20 20 0 0 1-20-20z" fill="#d63a20"/><circle cx="84" cy="156" r="42" fill="#34124a"/><circle cx="84" cy="156" r="27" fill="#fff"/><circle cx="84" cy="156" r="12" fill="#34124a"/><rect x="138" y="112" width="58" height="34" rx="7" fill="#fff"/><path d="M148 122v14M157 126v10M166 122v14M175 126v10M184 122v14" stroke="#34124a" stroke-width="3" stroke-linecap="round"/><path d="M172 118v24" stroke="#ff5a3c" stroke-width="3.5"/><circle cx="151" cy="180" r="13" fill="#ffc42e"/><circle cx="184" cy="180" r="13" fill="#ffc42e"/><path d="M151 180v-9M184 180l7-6" stroke="#34124a" stroke-width="4" stroke-linecap="round"/><path d="M52 220v12M188 220v12" stroke="#34124a" stroke-width="12" stroke-linecap="round"/>`,
  Ano: `<circle cx="120" cy="134" r="102" fill="#ffd668"/><rect x="50" y="62" width="150" height="160" rx="18" fill="#e09a00" transform="rotate(7 125 142)"/><rect x="42" y="56" width="156" height="164" rx="18" fill="#fff"/><path d="M42 104V74a18 18 0 0 1 18-18h120a18 18 0 0 1 18 18v30z" fill="#ff5a3c"/><path d="M78 42v28M120 42v28M162 42v28" stroke="#34124a" stroke-width="10" stroke-linecap="round"/><text x="120" y="182" text-anchor="middle" class="bg" font-size="66" fill="#34124a">19??</text><path d="M198 176v44h-44z" fill="#ffc42e"/><path d="M154 220c4-16 2-26-2-34 14 4 30 0 46-10z" fill="#dccbe8"/>`,
  Bicho: `<circle cx="120" cy="128" r="98" fill="#c98af2"/><path d="M-6 222H246" stroke="#7a4324" stroke-width="15" stroke-linecap="round"/><path d="M30 222c-20-34-8-54 8-66 14 22 14 44-8 66zM34 222c6-24 24-32 42-30-4 20-18 32-42 30z" fill="#12a884"/><path d="M172 176 206 262H160L144 190z" fill="#1f0730"/><path d="M104 88c0-42 30-66 62-66 38 0 58 36 58 82 0 66-30 116-68 116-34 0-52-46-52-132z" fill="#34124a"/><path d="M120 104c0-32 18-50 40-50 24 0 32 22 32 46 0 34-18 60-40 60s-32-24-32-56z" fill="#fff"/><path d="M137 52C76 34 22 62 16 122c26-18 60-24 110-16 18-16 22-38 11-54z" fill="#ffc42e"/><path d="M16 122c2-28 14-46 30-58 4 18 2 34-8 48z" fill="#34124a"/><path d="M44 108c26-14 54-16 90-12-2 4-4 7-8 10-36-6-62-5-82 2z" fill="#ff5a3c"/><circle cx="156" cy="76" r="16" fill="#2b8ff0"/><circle cx="156" cy="76" r="8" fill="#1f0730"/><circle cx="159" cy="73" r="2.6" fill="#fff"/><path d="M138 212v18M150 212v18M166 212v18M178 212v18" stroke="#ffc42e" stroke-width="8" stroke-linecap="round"/>`
};
const CASA = ['#ff5a3c', '#2b8ff0', '#ffc42e', '#12a884', '#b56be8'], CLARA = ['#ff907a', '#74bbff', '#ffe08a', '#55d6b6', '#d6a6f8'];
const limpa = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

// ---- trilha: uma linha só que desenha o número 20, dividida em n casas ----
const P = [[100, 372], [100, 210], [170, 140], [270, 140], [375, 140], [436, 215], [436, 318], [436, 470], [310, 532], [196, 655], [104, 754], [72, 860], [232, 860], [400, 860], [560, 860], [742, 860], [850, 860], [905, 740], [905, 500], [905, 260], [850, 140], [740, 140], [630, 140], [576, 260], [576, 500], [576, 580], [580, 640], [590, 700]];
const pts = [], acc = [0];
for (let s = 0; s < P.length - 1; s += 3) {
  const [a, b, c, d] = P.slice(s, s + 4);
  for (let i = s ? 1 : 0; i <= 80; i++) { const t = i / 80, u = 1 - t; pts.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k])) }
}
for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
const L = acc[acc.length - 1];
function em(s) {
  let i = 1; while (i < acc.length - 1 && acc[i] < s) i++;
  const a = pts[i - 1], b = pts[i], r = acc[i] - acc[i - 1], t = (s - acc[i - 1]) / r;
  return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, nx: -(b[1] - a[1]) / r, ny: (b[0] - a[0]) / r };
}
const f = (x, y) => x.toFixed(1) + ' ' + y.toFixed(1), guarda = {};
function trilha(n) {
  if (guarda[n]) return guarda[n];
  const passo = L / n, r = Math.min(9, passo * .24), g = 2 + r, W = 49 - r;
  const casas = Array.from({ length: n }, (_, c) => {
    const s0 = c / n * L + g, s1 = (c + 1) / n * L - g, e = [], d = [];
    for (let k = 0; k <= 3; k++) { const p = em(s0 + (s1 - s0) * k / 3); e.push([p.x + p.nx * W, p.y + p.ny * W]); d.unshift([p.x - p.nx * W, p.y - p.ny * W]) }
    const q = em((s0 + s1) / 2), h = W - 9;
    // o brilho fica sempre no canto de cima, à esquerda
    const [A, B] = [[e[0], d[3]], [d[3], e[0]], [e[3], d[0]], [d[0], e[3]]].sort((a, b) => a[0][0] * .6 + a[0][1] - b[0][0] * .6 - b[0][1])[0];
    const v = t => f(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t);
    return { d: 'M' + [...e, ...d].map(p => f(...p)).join('L') + 'Z', m: `M${f(q.x + q.nx * h, q.y + q.ny * h)}L${f(q.x - q.nx * h, q.y - q.ny * h)}`, b: `M${v(.02)}L${v(.3)}M${v(.44)}L${v(.46)}` };
  });
  const g2 = {
    casas, borda: r * 2, miolo: Math.max(5, passo - 2 * g - 1), brilho: casas.map(x => x.b).join(''),
    junta: (k, c) => casas.filter((_, i) => i % 5 === c).map(x => x[k]).join(''),
    trilho: 'M' + P[0].join(' ') + 'C' + P.slice(1).map(p => p.join(' ')).join(' '),
    // 0 é a largada e n é o fim
    ponto: c => c <= 0 ? { x: 100, y: 396 } : c >= n ? { x: 592, y: 722 } : em((c - .5) / n * L)
  };
  g2.svg = desenho(g2);
  return guarda[n] = g2;
}
const desenho = g => `<svg viewBox="0 0 1000 1000" aria-hidden="true">
<g>
<path d="${g.trilho}" transform="translate(0 12)" fill="none" stroke="#1f0730" stroke-width="122" stroke-linecap="round" stroke-linejoin="round"/>
<path d="${g.trilho}" fill="none" stroke="#fff" stroke-width="112" stroke-linecap="round" stroke-linejoin="round"/>
<path d="${g.junta('d', 0)}" transform="translate(0 7)" fill="#c9341b" stroke="#c9341b" stroke-width="${g.borda}" stroke-linejoin="round"/>
<path d="${g.junta('d', 1)}" transform="translate(0 7)" fill="#1460b4" stroke="#1460b4" stroke-width="${g.borda}" stroke-linejoin="round"/>
<path d="${g.junta('d', 2)}" transform="translate(0 7)" fill="#d98e00" stroke="#d98e00" stroke-width="${g.borda}" stroke-linejoin="round"/>
<path d="${g.junta('d', 3)}" transform="translate(0 7)" fill="#08705a" stroke="#08705a" stroke-width="${g.borda}" stroke-linejoin="round"/>
<path d="${g.junta('d', 4)}" transform="translate(0 7)" fill="#7a35ad" stroke="#7a35ad" stroke-width="${g.borda}" stroke-linejoin="round"/>
<path d="${g.junta('d', 0)}" fill="#ff5a3c" stroke="#ff5a3c" stroke-width="${g.borda}" stroke-linejoin="round"/>
<path d="${g.junta('m', 0)}" fill="none" stroke="#ff907a" stroke-width="${g.miolo}" stroke-linecap="round"/>
<path d="${g.junta('d', 1)}" fill="#2b8ff0" stroke="#2b8ff0" stroke-width="${g.borda}" stroke-linejoin="round"/>
<path d="${g.junta('m', 1)}" fill="none" stroke="#74bbff" stroke-width="${g.miolo}" stroke-linecap="round"/>
<path d="${g.junta('d', 2)}" fill="#ffc42e" stroke="#ffc42e" stroke-width="${g.borda}" stroke-linejoin="round"/>
<path d="${g.junta('m', 2)}" fill="none" stroke="#ffe08a" stroke-width="${g.miolo}" stroke-linecap="round"/>
<path d="${g.junta('d', 3)}" fill="#12a884" stroke="#12a884" stroke-width="${g.borda}" stroke-linejoin="round"/>
<path d="${g.junta('m', 3)}" fill="none" stroke="#55d6b6" stroke-width="${g.miolo}" stroke-linecap="round"/>
<path d="${g.junta('d', 4)}" fill="#b56be8" stroke="#b56be8" stroke-width="${g.borda}" stroke-linejoin="round"/>
<path d="${g.junta('m', 4)}" fill="none" stroke="#d6a6f8" stroke-width="${g.miolo}" stroke-linecap="round"/>
<path d="${g.brilho}" fill="none" stroke="#fff" stroke-width="5.500" stroke-linecap="round"/>
<g class="pisa"></g>
<g transform="translate(176 214) scale(.95)">
<circle cx="150" cy="46" r="34" fill="#ffc42e"/>
<path d="M0 190C14 120 34 62 62 62s42 54 54 128z" fill="#7d43a6"/>
<path d="M62 62c28 0 42 54 54 128H74C80 130 76 84 62 62z" fill="#5d2a82"/>
<path d="M92 190c10-44 30-70 54-70s44 28 56 70z" fill="#9a5cc6"/>
<path d="M62 64 146 122" stroke="#fff" stroke-width="3" fill="none"/>
<rect x="92" y="88" width="24" height="17" rx="5" fill="#ff5a3c"/>
<path d="M4 192H186" stroke="#2b8ff0" stroke-width="12" stroke-linecap="round"/>
</g>
<g transform="translate(340 584) scale(.93)">
<path d="M6 196H168" stroke="#7d43a6" stroke-width="12" stroke-linecap="round"/>
<path d="M118 150 138 226 104 226 92 160z" fill="#5d2a82"/>
<path d="M62 70c0-36 26-58 54-58 34 0 52 30 52 72 0 58-28 104-62 104-30 0-44-42-44-118z" fill="#7d43a6"/>
<path d="M78 84c0-26 16-42 34-42 20 0 28 18 28 38 0 30-16 52-34 52-18 0-28-20-28-48z" fill="#fff"/>
<path d="M92 36C40 24 2 50-2 98c20-14 50-18 92-12 14-14 14-36 2-50z" fill="#ffc42e"/>
<path d="M-2 98C0 76 8 60 20 48c2 16 0 28-6 42z" fill="#ff5a3c"/>
<circle cx="110" cy="58" r="13" fill="#2b8ff0"/><circle cx="110" cy="58" r="6" fill="#1f0730"/>
<path d="M92 184v16M116 184v16" stroke="#ffc42e" stroke-width="8" stroke-linecap="round"/>
</g>
<g transform="translate(54 536) rotate(-8) scale(.8)">
<path d="M0 34H116L150 12V60L116 52H0z" fill="#9a5cc6"/>
<path d="M18-6H92V8H18zM18 74H92V88H18z" fill="#fff"/>
<path d="M28 8V74M82 8V74" stroke="#fff" stroke-width="4"/>
<path d="M-6 16V70" stroke="#ffc42e" stroke-width="8" stroke-linecap="round"/>
<circle cx="54" cy="34" r="12" fill="#ff5a3c"/>
</g>
<g transform="translate(741 490) scale(.92)">
<rect x="-80" y="-118" width="172" height="244" rx="18" fill="#1f0730" transform="translate(4 14)"/>
<rect x="-86" y="-122" width="172" height="244" rx="18" fill="#12a884" stroke="#fff" stroke-width="7" transform="rotate(9)"/>
<rect x="-86" y="-122" width="172" height="244" rx="18" fill="#2b8ff0" stroke="#fff" stroke-width="7" transform="rotate(3)"/>
<rect x="-86" y="-122" width="172" height="244" rx="18" fill="#ff5a3c" stroke="#fff" stroke-width="7" transform="rotate(-4)"/>
<path d="M-70-62V-88Q-70-106-52-106H-10M10-106H18" fill="none" stroke="#ffb3a4" stroke-width="9" stroke-linecap="round" transform="rotate(-4)"/>
</g>
</g>
</svg>`;

// ---- pinos ----
const mistura = (c, com, q) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * (1 - q) + com * q).toString(16).padStart(2, '0')).join('');
const luz = c => [1, 3, 5].reduce((s, i, k) => s + (parseInt(c.slice(i, i + 2), 16) / 255) ** 2.2 * [.2126, .7152, .0722][k], 0);
function pino(cor, letra) {
  const esc = mistura(cor, 0, .36), cla = mistura(cor, 255, .48);
  return `<svg class="pino" viewBox="0 0 84 116" aria-hidden="true"><path d="M42 4C59 4 69 16 69 30 69 40 64 47 58 51 61 62 63 72 67 80 71 86 78 90 78 98 78 109 62 112 42 112S6 109 6 98C6 90 13 86 17 80 21 72 23 62 26 51 20 47 15 40 15 30 15 16 25 4 42 4Z" fill="${esc}" stroke="#fff" stroke-width="7" stroke-linejoin="round"/><path d="M42 4C59 4 69 16 69 30 69 40 64 47 58 51 61 62 63 72 67 80 71 86 78 88 78 94 78 102 62 105 42 105S6 102 6 94C6 88 13 86 17 80 21 72 23 62 26 51 20 47 15 40 15 30 15 16 25 4 42 4Z" fill="${cor}"/><path d="M30 55C29 66 25 78 19 86 15 91 13 93 16 96" fill="none" stroke="${cla}" stroke-width="7" stroke-linecap="round"/><path d="M58 51C52 56 32 56 26 51" fill="none" stroke="${esc}" stroke-width="4" stroke-linecap="round"/><path d="M23 25C24 17 29 12 36 11" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><ellipse cx="35" cy="30" rx="6.5" ry="8" fill="#fff"/><ellipse cx="53" cy="30" rx="6.5" ry="8" fill="#fff"/><circle cx="37" cy="31" r="3.8" fill="#1f0730"/><circle cx="55" cy="31" r="3.8" fill="#1f0730"/><path d="M39 42q5 4.5 10 0" fill="none" stroke="#1f0730" stroke-width="3" stroke-linecap="round"/><text class="bg" x="43" y="95" text-anchor="middle" font-size="35" fill="${luz(cor) > .3 ? '#1f0730' : '#fff'}">${limpa(letra)}</text></svg>`;
}
const carta = (c, nome = true) => `<div class="verso" aria-hidden="true"><div class="vf"><div class="vp" style="background:${CAT[c]}"><svg viewBox="0 0 240 260" preserveAspectRatio="xMidYMid slice">${ARTE[c]}</svg></div>${nome ? `<b>${c}</b>` : ''}</div></div>`;

// ---- tabuleiro ----
// "onde" é a casa em que cada pino aparece; ele anda até a casa real, que vem do jogo.
let onde = {}, alvo = [], meta = 80, andando = false;
const prende = s => Math.min(meta, Math.max(0, +s || 0));
function lugares(casas) {                         // pinos na mesma casa ficam em leque, três por fila
  const g = trilha(meta), usados = {};
  return casas.map(c => {
    const k = usados[c] = (usados[c] ?? -1) + 1, p = g.ponto(c), fila = Math.floor(k / 3), lado = [0, 1, -1][k % 3];
    const dx = lado * 42 + (fila % 2 ? 20 : 0), dy = -fila * 62 - (lado ? 32 : 0);
    return { x: Math.min(950, Math.max(50, p.x + dx)), y: p.y + dy + 22 };
  });
}
const estilo = p => `left:${p.x / 10}%;top:${p.y / 10}%;z-index:${10 + Math.round(p.y)}`;
function tabuleiro(n, pl, vez = -1) {
  if (n !== meta) { meta = n; onde = {} }
  const g = trilha(n), ls = lugares(pl.map(p => prende(onde[p.i] ?? p.s)));
  const marcos = Array.from({ length: n / 10 - 1 }, (_, i) => { const p = g.ponto(i * 10 + 10); return `<b class="marco" style="left:${p.x / 10}%;top:${p.y / 10}%">${i * 10 + 10}</b>` }).join('');
  return `<div class="tabu" role="img" aria-label="${limpa('Tabuleiro: ' + pl.map(p => p.n + ' na casa ' + prende(p.s)).join(', '))}"><div class="tq">${g.svg}<b class="baralho">Vinte<br>dicas</b>${marcos}<b class="larg">Largada</b><b class="fimc">Fim</b>${pl.map((p, i) => `<div class="pp${i === vez ? ' vez' : ''}" data-k="${i}" style="${estilo(ls[i])}"><i></i><div class="corpo">${pino(p.cor, p.letra)}</div></div>`).join('')}</div></div>`;
}
const calmo = matchMedia('(prefers-reduced-motion: reduce)');
const dorme = ms => new Promise(r => setTimeout(r, ms));
const acha = k => document.querySelector(`.tabu .pp[data-k="${k}"]`);
const escala = a => a.map(t => ({ transform: `scale(${t})` }));
function arruma() {
  const ls = lugares(alvo.map(p => onde[p.i]));
  alvo.forEach((p, k) => acha(k)?.setAttribute('style', estilo(ls[k])));
}
function chega(pl) {                              // chamada depois de cada tela desenhada
  const vale = pl.map(p => ({ i: p.i, s: prende(p.s) }));
  for (const p of vale) {
    const a = onde[p.i];
    if (a === undefined || calmo.matches || document.hidden || (p.s === 0 && a > 4)) onde[p.i] = p.s;
  }
  alvo = vale; arruma();
  if (!andando) anda();
}
async function anda() {
  andando = true;
  try {
    let antes = null, espera = true;
    for (;;) {
      let k = alvo.findIndex(p => p.i === antes && onde[p.i] !== p.s);
      if (k < 0) k = alvo.findIndex(p => onde[p.i] !== p.s);
      if (k < 0) break;
      const p = alvo[k];
      if (document.hidden || !acha(k)) { onde[p.i] = p.s; arruma(); continue }
      if (espera) { espera = false; await dorme(600); continue }
      antes = p.i;
      const c = onde[p.i], falta = p.s - c, prox = c + Math.sign(falta);
      await pula(k, c, prox, Math.abs(falta) > 8 ? 200 : 260);
      if (onde[p.i] === c) onde[p.i] = prox;
      arruma(); treme(prox);
      if (onde[p.i] === p.s) {
        acha(k)?.querySelector('.corpo').animate(escala(['1.22,.76', '.86,1.16', '1.1,.91', '.96,1.04', '1,1']), { duration: 620, easing: 'ease-out' });
        await dorme(450);
      }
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
function treme(c) {
  const g = trilha(meta), x = g.casas[c - 1], e = document.querySelector('.tabu .pisa');
  if (!x || !e || c >= meta) return;
  const i = (c - 1) % 5;
  e.innerHTML = `<path d="${x.d}" fill="${CASA[i]}" stroke="${CASA[i]}" stroke-width="${g.borda}" stroke-linejoin="round"/><path d="${x.m}" fill="none" stroke="${CLARA[i]}" stroke-width="${g.miolo}" stroke-linecap="round"/><path d="${x.b}" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/>`;
  e.animate(escala(['1,1', '1.16,.84', '.92,1.1', '1.05,.96', '1,1']), { duration: 420, easing: 'ease-out' });
}
return { tabuleiro, pino, carta, chega, limpa: () => { onde = {}; alvo = [] } };
})();
