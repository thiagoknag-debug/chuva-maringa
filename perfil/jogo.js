{
// Não há servidor próprio: os celulares trocam o estado da partida por servidores MQTT públicos, todos ao mesmo tempo.
// Quem joga publica o estado inteiro com versão maior; todos ficam com a versão mais alta.
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
const SERV = LOCAL ? ['ws://127.0.0.1:9001'] : ['wss://mqtt.eclipseprojects.io:443/mqtt', 'wss://public:public@public.cloud.shiftr.io:443', 'wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const APP = 13;                                   // versão do jogo: quem estiver atrás recarrega sozinho
const N = 20, DICAS = 16, BONUS = 3;              // cada carta tem 20 números: 16 dicas e 4 surpresas
const SURPRESA = ['Perca a vez', 'Avance 2 casas', 'Volte 2 casas', 'Número da sorte: seu próximo acerto vale 3 casas a mais'];
const CORES = ['#e8202c', '#1672ea', '#f2a500', '#0c8a62', '#8a35d3', '#f06a08', '#e0348f', '#0a93a5', '#8a5128', '#5b6b86', '#7fa30a', '#3a2160'];
// Casas-surpresa do tabuleiro (5% das casas): quanto anda e como o aviso conta.
const CASA = {
  foguete: [5, 'Foguete!', 'voa 5 casas para a frente', 'bom'], trampolim: [3, 'Trampolim!', 'pula 3 casas para a frente', 'bom'],
  banana: [-3, 'Casca de banana!', 'escorrega 3 casas para trás', 'ruim'], chiclete: [-2, 'Chiclete!', 'volta 2 casas', 'ruim']
};
// Dificuldade de cada carta: nome e cor da bolinha.
const NIVEL = { 1: ['Fácil', 'verde'], 2: ['Média', 'amarelo'], 3: ['Difícil', 'vermelho'] };
const TIPO = { Pessoa: 'uma pessoa', Lugar: 'um lugar', Coisa: 'uma coisa', Ano: 'um ano', Bicho: 'um bicho' };
const $ = i => document.getElementById(i), app = $('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const ls = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v) } catch { return null } };
const rnd = (n, a) => Array.from(crypto.getRandomValues(new Uint32Array(n)), x => a[x % a.length]).join('');
const mix = a => { a = [...a]; for (let i = a.length; i-- > 1;) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]] } return a };
const seq = n => Array.from({ length: n }, (_, i) => i);
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

let eu = ls('dd-id'); if (!eu) { eu = rnd(10, 'abcdefghijkmnpqrstuvwxyz23456789'); ls('dd-id', eu) }
let nome = ls('dd-nome') || '', sala = '', S = null, gente = {}, cs = [], desde = 0, tarde = false;

// ---- conexão ----
const lerSala = () => (location.hash.slice(1).toUpperCase().match(/^[A-Z0-9]{5}$/) || [''])[0];
const top = x => `dezdicas-tk/v3/${sala}/${x}`;
const manda = (t, o) => cs.forEach(c => c.publish(top(t), JSON.stringify(o), { retain: true, qos: 1 }));
const ganha = (a, b) => !b || a.v > b.v || (a.v === b.v && a.a > b.a);
function recebe(t, txt) {
  let o; try { o = JSON.parse(txt) } catch { return }
  if (!o || typeof o !== 'object') return;
  if (t === top('s')) {
    if (!Number.isSafeInteger(o.v) || !Array.isArray(o.pl)) return;
    if (o.app?.n > APP && atualiza(o.app.n)) return;
    if (ganha(o, S)) { S = o; desde = Date.now(); desenha(); if (minha() && S.st === 'pick') navigator.vibrate?.(120) }
    else if (o.v !== S.v || o.a !== S.a) setTimeout(() => S && manda('s', S), Math.random() * 800);
  } else if (t.startsWith(top('p/'))) {
    const i = t.slice(top('p/').length); if (typeof o.n !== 'string') return;
    const novo = !gente[i]; gente[i] = o.n.slice(0, 16);
    if (novo && (!S || S.ph === 'lobby')) desenha();
    if (novo && i !== eu) setTimeout(() => S && manda('s', S), 1000 + Math.random() * 1500);
  }
}
// Alguém na sala já tem uma versão mais nova: recarrega uma vez e volta para a mesma sala.
function atualiza(v) {
  try { if (!Number.isSafeInteger(v) || sessionStorage.getItem('dd-app') === '' + v) return false; sessionStorage.setItem('dd-app', v) } catch { return false }
  ls('dd-sala', sala); location.replace(location.pathname + '?v=' + v + '#' + sala); return true;
}
function entra(cod, modo) {
  sala = cod; gente = { [eu]: nome }; S = null; tarde = false; chegando = true; Visual.limpa(); Visual.carrega();
  if (lerSala() !== cod) history.replaceState(null, '', '#' + cod);
  cs.forEach(c => c.end(true));
  cs = SERV.map(u => {
    const c = mqtt.connect(u, { clientId: 'dd' + rnd(12, 'abcdefghijkmnpqrstuvwxyz23456789'), keepalive: 25, reconnectPeriod: 2000, connectTimeout: 9000 });
    c.on('connect', () => { rede(); c.subscribe([top('s'), top('p/+')], { qos: 1 }, () => c.publish(top('p/' + eu), JSON.stringify({ n: nome }), { retain: true, qos: 1 })) });
    c.on('message', (t, m) => recebe(t, m.toString()));
    c.on('close', rede); c.on('error', () => { });
    return c;
  });
  rede();
  if (modo) joga({ v: 0, ph: 'lobby', pl: [], modo, meta: 80 });
  else { desenha(); setTimeout(() => { if (!S && sala === cod) { tarde = true; desenha() } }, 10000) }
}
const diag = location.search === '?diag';
function rede() {
  const on = cs.some(c => c.connected); $('net').hidden = !sala || (on && !diag);
  if (diag) $('net').textContent = cs.map((c, i) => SERV[i].replace(/^.*@|^wss?:\/\//, '') + (c.connected ? ' ok' : ' fora')).join(' | ');
}
function sai() { $('conf').close(); $('pulc').close(); cs.forEach(c => c.end(true)); cs = []; sala = ''; S = null; rede(); desenha() }

// ---- regras ----
function joga(n) {
  const pl = n.pl.map(p => ({ ...p }));
  for (const i in gente) if (!pl.some(p => p.i === i) && pl.length < 12) pl.push({ i, n: gente[i], s: 0 });
  S = { ...n, pl, v: n.v + 1, a: eu, app: { n: APP, v: n.v + 1 } }; desde = Date.now(); manda('s', S); desenha();
}
const carta = () => CARTAS[S.deck[(S.k - (S.k0 || 0)) % S.deck.length]];   // k0 é a rodada em que este baralho começou
const vez = () => S.pl[S.t % S.pl.length];
const comLeitor = () => S.modo === 'leitor';
const leitor = () => comLeitor() ? S.pl[S.le % S.pl.length] : null;   // vê a resposta e lê as dicas
const souLeitor = () => S.ph !== 'lobby' && leitor()?.i === eu;
const minha = () => S?.ph === 'play' && vez().i === eu;
const possoAbrir = () => S.ph === 'play' && S.st === 'pick' && (minha() || souLeitor());
const quantos = () => Object.keys({ ...Object.fromEntries(S.pl.map(p => [p.i, 1])), ...gente }).length;
const texto = n => S.ord[n] < DICAS ? carta().d[S.ord[n]] : SURPRESA[S.ord[n] - DICAS];
const acabou = ab => ab.filter(x => S.ord[x] < DICAS).length >= DICAS;
const anda = (pl, i, q) => pl.map(p => p.i === i ? { ...p, s: Math.max(0, p.s + q) } : p);
// As casas-surpresa saem do código da sala e do número da partida, então são iguais em todos os celulares.
function surpresas() {
  let h = 2166136261; for (const c of `${sala}/${S.pa || 0}/${S.meta}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const sorteio = q => { h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9 | 0; return ((h ^ (h >>> 13)) >>> 0) % q };
  const q = Math.round(S.meta * .05), vao = Math.floor((S.meta - 8) / q), tipos = Object.keys(CASA), ini = sorteio(4), r = {}; let ult = -9;
  for (let k = 0; k < q; k++) { let c = 5 + k * vao + sorteio(vao - 1); while (c - ult < 6 || c % 10 < 2 || c % 10 > 8) c++; ult = c; r[c] = tipos[(ini + k * 3) % 4] }
  return r;
}
// Anda e, se parar em casa-surpresa, aplica o efeito. "ca" guarda onde cada um caiu.
function move(pl, i, q, ca) {
  const de = pl.find(p => p.i === i).s, r = anda(pl, i, q), em = r.find(p => p.i === i).s, t = em !== de && em < S.meta && surpresas()[em];
  if (!t) return r;
  ca.push({ q: i, c: em, t }); return anda(r, i, CASA[t][0]);
}
const fim = pl => { const o = pl.map(p => p.s).sort((a, b) => b - a); return o[0] >= S.meta && o[0] !== o[1] ? 'end' : 'show' };
const vistas = () => { try { return JSON.parse(ls('dd-vistas')) || [] } catch { return [] } };
// Primeiro as cartas que este celular ainda não viu; depois as vistas há mais tempo.
function baralho(k) {
  const v = vistas(), dif = S.dif || '123', ord = i => v.indexOf(CARTAS[i].r);
  return { k, k0: k, nc: CARTAS.length, deck: mix(seq(CARTAS.length)).filter(i => dif.includes(CARTAS[i].n)).sort((a, b) => ord(a) - ord(b)) };
}
// Próxima carta; baralho novo quando este acaba ou quando o jogo ganhou cartas.
const seguinte = () => S.deck && S.nc === CARTAS.length && S.k + 1 - (S.k0 || 0) < S.deck.length ? { k: S.k + 1 } : baralho(S.deck ? S.k + 1 : 0);

// Avisos da partida: cada um guarda o tipo e quem fez; cada celular monta a frase do seu ponto de vista.
const AVISO = {
  passou: ['neutro', 'passou a vez'], errou: ['ruim', 'não acertou'], demorou: ['ruim', 'demorou e perdeu a vez'],
  chutou: ['ruim', 'errou o chute'], perdeu: ['ruim', 'perdeu a vez'], avancou: ['bom', 'avançou 2 casas'], voltou: ['ruim', 'voltou 2 casas'],
  sorte: ['bom', 'achou o número da sorte'], pulou: ['neutro', 'pulou a carta'], desfez: ['neutro', 'desfez a última jogada'], reiniciou: ['neutro', 'reiniciou a partida']
};
// "m" é quantas casas andou de fato: perto da largada não dá para voltar 2.
const acaoDe = e => e.t === 'voltou' && e.m === 0 ? 'ficou na Largada' : e.t === 'voltou' && e.m === 1 ? 'voltou 1 casa' : AVISO[e.t][1];
const diz = (t, q, x = '', m) => ({ fala: `${S.pl.find(p => p.i === q)?.n || nome} ${acaoDe({ t, m })}.`, ev: { t, q, x, m, id: S.v + 1 } });
const calado = { fala: '', ev: null };
function rodada(n, ini, fala = calado) {
  const q = Math.min(12, Math.max(n.pl.length, quantos()));
  joga({ ...n, ph: 'play', ord: mix(seq(N)), ab: [], ini, le: ini % q, t: (comLeitor() ? ini + 1 : ini) % q, st: 'pick', ...fala, gl: 0, bon: false, ver: false, pulou: false, ant: null, ca: null,
    ...(n.pulou ? { le: n.le, t: n.t } : {}) });   // carta pulada: a mesma pessoa continua
}
function comeca(fala) {
  if (comLeitor() && quantos() < 2) return;
  rodada({ ...S, pl: S.pl.map(p => ({ ...p, s: 0 })), pa: (S.pa || 0) + 1, ...seguinte() }, 0, fala);
}
function abre(n) {
  if (!possoAbrir() || S.ab.includes(n)) return;
  const ab = [...S.ab, n], e = S.ord[n] - DICAS, v = vez(), b = { ...S, ab, ver: false, ant: null, ca: null };
  if (e < 0) return joga({ ...b, st: 'guess', ...calado });
  const f = (t, m) => diz(t, v.i, n + 1, m);
  if (e === 0) return passa(b, f('perdeu'));
  if (e === 3) return joga({ ...b, bon: true, ...f('sorte') });
  const ca = [], pl = move(S.pl, v.i, e === 1 ? 2 : -2, ca);
  joga({ ...b, pl, ca, ...(e === 1 ? f('avancou') : f('voltou', Math.min(2, v.s))) });
}
function passa(n, fala) {
  if (acabou(n.ab)) {
    const ca = [], pl = comLeitor() ? move(n.pl, leitor().i, N, ca) : n.pl;
    return joga({ ...n, pl, ca, ph: fim(pl), quem: null, pts: 0, gl: comLeitor() ? N : 0, ...fala });
  }
  let t = (n.t + 1) % n.pl.length; if (comLeitor() && n.pl[t].i === leitor().i) t = (t + 1) % n.pl.length;
  joga({ ...n, t, st: 'pick', ...fala });
}
// Ninguém conhece: mostra a resposta, ninguém anda e segue para a próxima carta.
function pulaCarta(k) {
  if (S?.ph !== 'play' || S.k !== k || !S.pl.some(p => p.i === eu)) return;
  joga({ ...S, ph: 'show', quem: null, pts: 0, gl: 0, ca: null, pulou: true, ...diz('pulou', eu), ant: comLeitor() ? foto() : null });
}
function acerta(ant) {
  const pts = N + 1 - S.ab.length + (S.bon ? BONUS : 0), gl = comLeitor() ? S.ab.length - 1 : 0, q = vez().i;
  const ca = []; let pl = move(S.pl, q, pts, ca); if (gl) pl = move(pl, leitor().i, gl, ca);
  joga({ ...S, pl, ca, ph: fim(pl), quem: q, pts, gl, ...calado, ant });
}
const foto = () => ({ ...S, ant: null });          // para o leitor desfazer um toque errado
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().replace(/^(o|a|os|as|um|uma) /, '').replace(/ /g, '');
function dist(a, b) {
  let p = seq(b.length + 1);
  for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q }
  return p[b.length];
}
const certo = (g, c) => { const x = norm(g); return [c.r, ...c.o].some(r => { r = norm(r); return x === r || (!/^\d/.test(r) && dist(x, r) <= (r.length >= 10 ? 2 : r.length >= 6 ? 1 : 0)) }) };
function chuta(g) {
  g = g.trim().slice(0, 40); if (!g || !minha() || comLeitor() || S.st !== 'guess') return;
  certo(g, carta()) ? acerta(null) : passa(S, diz('chutou', eu, g));
}

// ---- telas ----
const peao = (i, n) => Visual.pino(i, [...String(n)][0]?.toUpperCase());
const link = () => location.origin + location.pathname + '#' + sala;
const placar = () => `<div class="pl${S.pl.length > 4 ? ' muitos' : ''}">${S.pl.map((p, i) => `<span class="${S.ph === 'play' && i === S.t ? 'on' : ''}">${peao(i, p.n)}<em>${esc(p.n)}${p.i === eu ? ' (você)' : ''}${S.ph === 'play' && p.i === leitor()?.i ? ' lê' : ''}</em> <b>${esc(p.s)}</b></span>`).join('')}</div>`;
const tabuleiro = () => Visual.tabuleiro(S.meta, S.pl.map((p, i) => ({ i: p.i, n: p.n, s: p.s, letra: [...String(p.n)][0]?.toUpperCase() })), surpresas(), S.ph === 'play' ? S.t % S.pl.length : -1);
const nivel = c => `<i class="niv ${NIVEL[c.n][1]}">${NIVEL[c.n][0]}</i>`;
const faixa = (c, t, r) => `<header class="faixa"><div><span>${t}</span>${nivel(c)}</div>${r ? `<h2>${r}</h2>` : ''}</header>`;
const ICO = { perdeu: 'perdeu', avancou: 'avancou', voltou: 'voltou', sorte: 'sorte' };
let evChave = '', evHora = 0, caChave = '', chegando = true;
const quemE = i => i === eu ? 'Você' : esc(S.pl.find(p => p.i === i)?.n);
function frase(e) {
  const v = vez(), eh = v.i === e.q, sou = v.i === eu, x = esc(e.x), le = leitor();
  const pede = eh ? (sou ? 'Peça outro número.' : `${esc(v.n)} pede outro número.`) : sou ? 'Agora é a sua vez! Peça um número.' : `Agora é a vez de ${esc(v.n)}.`;
  const segue = le ? (le.i === eu ? 'Você continua lendo.' : `${esc(le.n)} continua lendo.`) : (sou ? 'A vez continua com você.' : `A vez continua com ${esc(v.n)}.`);
  const antes = e.t === 'chutou' ? `“${x}” não é a resposta. ` : e.t === 'sorte' ? `O próximo acerto vale ${BONUS} casas a mais. ` : ICO[e.t] ? `Surpresa do número ${x}. ` : '';
  return antes + (e.t === 'pulou' ? 'Ninguém anda. ' + segue : S.ph !== 'play' ? 'As dicas desta carta acabaram.' : S.st === 'guess' ? `A dica ${S.ab[S.ab.length - 1] + 1} voltou para ${sou ? 'você' : esc(v.n)}.` : pede);
}
function notifica() {
  const atras = S.app?.v !== S.v;                 // versões antigas copiam este campo sem atualizar
  const velho = atras && S.a !== eu ? `<p class="velho">O celular de ${esc(S.pl.find(p => p.i === S.a)?.n || 'alguém')} está com a versão antiga do jogo. Peça para recarregar a página.</p>` : '';
  const e = atras ? null : S.ev, i = e ? S.pl.findIndex(p => p.i === e.q) : -1;
  if (!e || i < 0 || !Object.hasOwn(AVISO, e.t)) return velho + (S.fala ? `<div class="nota neutro"><div><b>${esc(S.fala)}</b></div></div>` : '');
  const chave = [sala, e.id, e.t].join(), nova = chave !== evChave, tom = AVISO[e.t][0], acao = acaoDe(e);
  if (nova) {
    evChave = chave; evHora = Date.now();
    if (ICO[e.t] && !chegando) Visual.estoura({ ico: ICO[e.t], tom, titulo: `${quemE(e.q)} ${acao}!`, texto: frase(e), pino: peao(i, S.pl[i].n) });
  }
  return `${velho}<div class="nota ${tom}${S.ph === 'play' && vez().i === eu ? ' sua' : ''}${Date.now() - evHora < 4500 ? ' nova' : ''}${nova ? ' pop' : ''}" role="status">${peao(i, S.pl[i].n)}<div><b>${quemE(e.q)} ${acao}</b><span>${frase(e)}</span></div>${ICO[e.t] ? Visual.icone(ICO[e.t]) : ''}</div>`;
}
// Quem caiu em casa-surpresa nesta jogada: o pino para nela, o aviso aparece e só então ele segue.
function paradas() {
  const ca = Array.isArray(S.ca) ? S.ca.filter(c => c && Object.hasOwn(CASA, c.t) && S.pl.some(p => p.i === c.q)) : [], chave = [sala, S.k, S.ab.length, S.ph].join();
  const nova = ca.length && chave !== caChave && !chegando; if (ca.length) caChave = chave; chegando = false;
  return nova ? ca.map(c => ({ i: c.q, c: +c.c || 0, avisa: () => Visual.estoura({ ico: c.t, tom: CASA[c.t][3], titulo: CASA[c.t][1], texto: `${quemE(c.q)} caiu na casa-surpresa ${+c.c} e ${CASA[c.t][2]}.`, pino: peao(S.pl.findIndex(p => p.i === c.q), S.pl.find(p => p.i === c.q)?.n) }) })) : [];
}
const numeros = on => `<div class="nums${on ? '' : ' espera'}">${seq(N).map(n => `<button data-a="abrir" data-v="${n}" aria-label="Número ${n + 1}" class="${S.ab.includes(n) ? 'off' : ''}" ${S.ab.includes(n) || !on ? 'disabled' : ''}>${n + 1}</button>`).join('')}</div>`;

function desenha() {
  try { app.innerHTML = tela() } catch (e) { console.error(e); app.innerHTML = '<div class="card"><h2>Algo deu errado nesta sala</h2><button data-a="sair">Voltar ao início</button></div>' }
  document.body.dataset.c = S ? S.ph !== 'lobby' && S.deck ? carta()?.c || '' : 'Sala' : '';
  if (S && S.ph !== 'lobby') Visual.chega(S.pl, paradas());
  topo();
  relogio(); acorda(); festa();
  if (S && (S.ph === 'show' || S.ph === 'end')) { const r = carta().r, v = vistas(); if (v[v.length - 1] !== r) ls('dd-vistas', JSON.stringify([...v.filter(x => x !== r), r].slice(-400))) }
}
// Volta ao alto da tela quando muda a fase, para ninguém perder a dica nova nem o pino andando.
let fase = '', faseHora = 0;
function topo() { const f = S ? [S.ph, S.k, souLeitor() ? S.st + S.ab?.length : ''].join() : ''; if (f !== fase) { fase = f; faseHora = Date.now(); scrollTo(0, 0) } }
function telaInicio() {
  const cod = lerSala();
  return `<h1>Vinte<br>dicas</h1><div class="leque">${Visual.carta('Lugar')}${Visual.carta('Ano')}${Visual.carta('Bicho')}</div><p class="say">Uma pessoa sabe a resposta e lê as dicas. As outras tentam descobrir antes que acabem.</p>
  <div class="card">
  <label>Seu apelido<input id="nome" maxlength="16" autocomplete="off" value="${esc(nome)}"></label>
  ${cod ? `<button class="ouro" data-a="entrar" data-v="${cod}">Entrar na sala ${cod}</button><button class="alt" data-a="criar">Criar outra sala</button>`
      : `<button class="ouro" data-a="criar">Criar partida</button><label>Ou entre com um código<div class="row"><input id="cod" maxlength="5" autocapitalize="characters" autocomplete="off"><button class="azul" data-a="entrar">Entrar</button></div></label>`}
  <small id="erro" role="alert"></small></div><small class="w">Use só um apelido: a partida passa por servidores públicos gratuitos.</small>`;
}
function telaSala() {
  const ns = Object.values({ ...Object.fromEntries(S.pl.map(p => [p.i, p.n])), ...gente }), so = ns.length === 1;
  const msg = encodeURIComponent((comLeitor() ? 'Bora jogar Vinte dicas na ligação? Entra aqui: ' : 'Bora jogar Vinte dicas? Entra aqui: ') + link());
  const op = (a, v, t, on) => `<button data-a="${a}" data-v="${v}" class="${on ? 'roxo' : 'alt'}" aria-pressed="${on}">${t}</button>`;
  return `<div class="card"><p style="text-align:center">Código da sala</p><div class="code">${sala}</div>
  <a class="btn zap" href="https://wa.me/?text=${msg}" target="_blank" rel="noopener">Convidar pelo WhatsApp</a><button class="alt" data-a="copiar">Copiar link</button></div>
  <p class="say">${so ? 'Só você na sala por enquanto' : ns.length + ' pessoas na sala'}</p><div class="turma">${ns.map((n, i) => `<span>${peao(i, n)}${esc(n)}</span>`).join('')}</div>
  <div class="card"><strong>Como vão jogar?</strong><div class="op">${op('modo', 'leitor', 'Em ligação', comLeitor())}${op('modo', 'digita', 'Digitando', !comLeitor())}</div>
  <p>${comLeitor() ? 'A cada carta, uma pessoa vê a resposta e lê as dicas em voz alta. As outras pedem números e respondem falando. O leitor anda 1 casa por número que não resolveu, e na carta seguinte outra pessoa lê.' : 'Ninguém vê a resposta. Na sua vez, peça um número e escreva seu palpite.'}</p>
  <p>Cada carta tem 20 números: 16 dicas e 4 surpresas. Acertar no primeiro número vale 20 casas; cada número a mais tira 1.</p>
  <p>No tabuleiro, ${Math.round(S.meta * .05)} casas escondem surpresas: foguete, trampolim, casca de banana ou chiclete.</p>
  <strong>Dificuldade das cartas</strong><div class="op">${[1, 2, 3].map(n => { const on = (S.dif || '123').includes(n); return `<button data-a="dif" data-v="${n}" class="dif ${NIVEL[n][1]} ${on ? '' : 'solta'}" aria-pressed="${on}">${NIVEL[n][0]}</button>` }).join('')}</div>
  <p class="nota-dif">Toque para tirar ou pôr uma cor. Com estas, são ${CARTAS.filter(c => (S.dif || '123').includes(c.n)).length} cartas.</p>
  <strong>Tamanho do tabuleiro</strong><div class="op">${[40, 80, 120].map(n => op('meta', n, n + ' casas', S.meta === n)).join('')}</div>
  <button class="ouro" data-a="comecar" ${comLeitor() && so ? 'disabled' : ''}>${comLeitor() && so ? 'Esperando mais alguém entrar' : so ? 'Treinar sozinho' : 'Começar partida'}</button></div>`;
}
function tela() {
  if (!sala) return telaInicio();
  if (!S) return `<h1>Vinte<br>dicas</h1><div class="card"><h2>${tarde ? 'Não achei a sala ' + sala : 'Entrando na sala ' + sala + '…'}</h2>${tarde ? '<p>Confira o código com quem criou a partida. Se ela abrir o jogo de novo, você entra sozinho.</p>' : ''}<button class="alt" data-a="sair">Voltar ao início</button></div>`;
  if (S.ph === 'lobby') return telaSala();
  const c = carta(), tab = tabuleiro(), fala = notifica();
  const rei = S.pl.some(p => p.i === eu) ? '<button class="alt claro" data-a="reiniciar">Reiniciar partida</button>' : '';
  const desf = souLeitor() && S.ant ? '<button class="alt claro" data-a="desfazer">Toquei errado, desfazer</button>' : '';
  const linha = (n, tocavel) => { const ab = S.ab.includes(n), t = `<b class="${ab ? 'ficha' : ''}">${n + 1}</b><span>${esc(texto(n))}</span>`, k = `${ab ? 'ja' : ''}${S.ord[n] >= DICAS ? ' sur' : ''}`; return `<li class="${k}">${tocavel && !ab ? `<button class="lin" data-a="abrir" data-v="${n}">${t}</button>` : `<div class="lin">${t}</div>`}</li>` };
  const cartaToda = toc => `<ol class="lista">${seq(N).map(n => linha(n, toc)).join('')}</ol>`;

  if (S.ph !== 'play') {
    const q = S.pl.find(p => p.i === S.quem), rank = [...S.pl].sort((a, b) => b.s - a.s);
    const acertou = q ? `${q.i === eu ? 'Você' : esc(q.n)} acertou!` : S.pulou ? 'Carta pulada' : 'Ninguém acertou', anda = (i, t, n) => `<p class="anda"><b style="background:${CORES[S.pl.findIndex(p => p.i === i) % 12]}">+${esc(n)}</b><span>${t}</span></p>`;
    return `<h1 class="tit">${S.ph === 'end' ? Visual.icone('trofeu') + `<span>${esc(rank[0].n)} venceu!</span>` : acertou}</h1>${q ? '' : fala}
    <div class="saiu">${Visual.carta(c.c)}<div>${S.ph === 'end' ? `<p>${acertou}</p>` : ''}<h2>${esc(c.r)}</h2><p>${nivel(c)}</p>${q ? anda(q.i, (q.i === eu ? 'Você anda' : esc(q.n) + ' anda'), S.pts) : ''}${S.gl ? anda(leitor().i, leitor().i === eu ? 'Você leu e anda' : esc(leitor().n) + ' leu e anda', S.gl) : ''}${(S.ca || []).filter(k => Object.hasOwn(CASA, k.t)).map(k => `<p class="anda">${Visual.icone(k.t)}<span>${quemE(k.q)} ${CASA[k.t][2]}</span></p>`).join('')}</div></div>
    ${S.ph === 'show' && rank[1] && rank[0].s >= S.meta && rank[0].s === rank[1].s ? `<p class="bn">${Visual.icone('trofeu')}Empate na chegada! A próxima carta decide.</p>` : ''}
    ${tab}<button class="ouro" data-a="${S.ph === 'end' ? 'comecar' : 'proxima'}">${S.ph === 'end' ? 'Jogar de novo' : 'Próxima carta'}</button>
    ${desf}${placar()}<div class="card carta">${faixa(c, 'A carta inteira', esc(c.r))}${cartaToda(false)}</div>${S.ph === 'end' ? '' : rei}`;
  }
  const m = minha(), v = esc(vez().n), dentro = S.pl.some(p => p.i === eu), ult = S.ab[S.ab.length - 1], sou = 'Sou ' + TIPO[c.c], le = esc(leitor()?.n);
  const bonus = S.bon ? `<p class="bn">${Visual.icone('sorte')}Número da sorte: acertar vale ${BONUS} casas a mais.</p>` : '';
  const pular = dentro => dentro ? '<button class="roxo fina" data-a="pularCarta">Ninguém conhece? Pular carta</button>' : '';
  if (souLeitor()) return `${placar()}${fala}<div class="ler">${S.st === 'pick'
      ? `<p>${S.ab.length ? '' : `Diga aos jogadores: “${sou}”. `}Peça um número de 1 a 20 para ${v}.</p><small>Toque nele na carta aqui embaixo, ou ${v} toca no próprio celular.</small>`
      : `<div><b class="ficha">${ult + 1}</b><span>Leia em voz alta para ${v}</span></div><p>${esc(texto(ult))}</p>`}</div>
    ${S.st === 'pick' ? '' : `${bonus}<div class="op"><button class="zap" data-a="acertou">Acertou</button><button class="verm" data-a="errou">Errou ou passou</button></div>
      ${S.ver ? '<p><strong>A dica está aparecendo na tela de todos.</strong></p>' : '<button class="alt claro" data-a="mostrar">Ligação falhou? Mostrar a dica na tela deles</button>'}`}
    ${pular(true)}${desf}<strong>Só você vê esta carta</strong><div class="card carta">${faixa(c, sou, esc(c.r))}${cartaToda(S.st === 'pick')}</div>${tab}${rei}`;
  const aviso = !dentro ? 'Você entra na próxima jogada.' : S.st === 'pick' ? (m ? 'Sua vez! Peça um número.' : `${v} está escolhendo um número…`)
    : comLeitor() ? (m ? `Ouça a dica ${ult + 1} com ${le} e responda falando.` : `${le} está lendo a dica ${ult + 1} para ${v}.`) : m ? 'Seu palpite?' : `${v} está pensando…`;
  const dica = n => `<li class="${n === ult && S.st === 'guess' ? 'new' : ''}"><div class="lin"><b class="ficha">${n + 1}</b><span>${esc(texto(n))}</span></div></li>`;
  const lista = comLeitor() ? (S.ver && S.st === 'guess' ? `<ol class="lista">${dica(ult)}</ol>` : '') : S.ab.length ? `<ol class="lista">${[...S.ab].reverse().map(dica).join('')}</ol>` : '';
  return `${placar()}${fala}${comLeitor() ? tab : ''}<div class="card carta"><div class="sou">${Visual.carta(c.c, false)}<div>${nivel(c)}<h2>${sou}</h2><p${m ? ' class="minha"' : ''}>${aviso}</p></div></div>${bonus}
    ${S.st === 'guess' && m && !comLeitor() ? `<form id="f"><div class="row"><input id="g" aria-label="Seu palpite" maxlength="40" autocomplete="off" ${c.c === 'Ano' ? 'inputmode="numeric"' : ''}><button class="zap">Chutar</button></div></form><button class="azul fina" data-a="passar">Passar a vez</button>` : ''}
    ${S.st === 'guess' && m && comLeitor() ? '<button class="azul" data-a="passar">Não sei, passar a vez</button>' : ''}
    ${S.st === 'guess' ? lista : ''}${numeros(m && S.st === 'pick')}${S.st === 'pick' ? lista : ''}</div>
    <button class="alt claro" id="pula" data-a="${comLeitor() ? 'proxima' : 'pular'}" hidden>${comLeitor() ? `Trocar de carta (${le} sumiu)` : `Pular ${v} (demorou)`}</button>${pular(dentro)}${comLeitor() ? '' : tab}${rei}`;
}
function relogio() {
  const b = $('pula'); if (b) b.hidden = !(S && S.ph === 'play' && !(minha() && !comLeitor()) && S.pl.some(p => p.i === eu) && Date.now() - desde > (comLeitor() ? 120 : 45) * 1000);
}
setInterval(() => { relogio(); if (Date.now() - evHora >= 4500) document.querySelector('.nota.nova')?.classList.remove('nova') }, 1000);
// Mantém a tela acesa durante a partida (útil na ligação).
let trava = null, festejou = '';
async function acorda() { if (trava || !S || S.ph === 'lobby' || document.hidden || !navigator.wakeLock) return; try { trava = await navigator.wakeLock.request('screen'); trava.addEventListener('release', () => trava = null) } catch { } }
function festa() {
  if (S?.ph === 'play') document.querySelectorAll('.festa').forEach(d => d.remove());
  if (!S || !S.quem || !['show', 'end'].includes(S.ph) || festejou === S.k + sala) return; festejou = S.k + sala;
  const d = document.createElement('div'); d.className = 'festa'; d.setAttribute('aria-hidden', 'true');
  d.innerHTML = seq(20).map(i => `<i style="left:${Math.random() * 100}%;animation-delay:${Math.random() * .4}s">${i + 1}</i>`).join('');
  document.body.append(d); setTimeout(() => d.remove(), 2400);
}

// ---- toques ----
const temNome = () => { nome = ($('nome').value || '').trim().slice(0, 16); if (!nome) { $('erro').textContent = 'Escreva seu apelido para entrar.'; $('nome').focus(); return false } ls('dd-nome', nome); return true };
const A = {
  criar() { temNome() && entra(rnd(5, LETRAS), 'leitor') },
  entrar(v) { const c = (v || $('cod').value).trim().toUpperCase(); if (!temNome()) return; if (!/^[A-Z0-9]{5}$/.test(c)) return void ($('erro').textContent = 'O código tem 5 letras ou números.'); entra(c) },
  modo: v => S.ph === 'lobby' && joga({ ...S, modo: v }), meta: v => S.ph === 'lobby' && joga({ ...S, meta: +v }),
  dif(v) { if (S.ph !== 'lobby') return; const d = S.dif || '123', n = d.includes(v) ? d.replace(v, '') : [...d, v].sort().join(''); if (n) joga({ ...S, dif: n }) },   // sempre sobra uma cor
  comecar: () => comeca(), reiniciar: () => $('conf').showModal(), proxima: () => rodada({ ...S, ...seguinte() }, S.pulou ? S.ini : S.ini + 1), abrir: v => abre(+v),
  acertou() { if (souLeitor() && S.st === 'guess') acerta(foto()) },
  errou() { if (souLeitor() && S.st === 'guess') passa({ ...S, ant: foto() }, diz('errou', vez().i)) },
  mostrar() { if (souLeitor()) joga({ ...S, ver: true }) },
  desfazer() { if (souLeitor() && S.ant) joga({ ...S.ant, v: S.v, ...diz('desfez', eu) }) },
  passar() { if (minha() && S.st === 'guess') passa(comLeitor() ? { ...S, ant: foto() } : S, diz('passou', eu)) },
  pularCarta() { $('pulc').dataset.k = S.k; $('pulc').showModal() }, pular: () => passa(S, diz('demorou', vez().i)),
  copiar(_, b) { navigator.clipboard.writeText(link()).then(() => b.textContent = 'Link copiado', () => b.textContent = link()) },
  sair() { history.replaceState(null, '', location.pathname); sai() }
};
app.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && Date.now() - faseHora > 350) A[b.dataset.a](b.dataset.v, b) });
// A confirmação fica fora de #app para não sumir quando chega uma jogada.
$('conf').addEventListener('close', () => { const d = $('conf'); if (d.returnValue === 'sim' && S && S.ph !== 'lobby') { comeca(diz('reiniciou', eu)); scrollTo(0, 0) } d.returnValue = '' });
$('pulc').addEventListener('close', () => { const d = $('pulc'); if (d.returnValue === 'sim') pulaCarta(+d.dataset.k); d.returnValue = '' });
app.addEventListener('submit', e => { e.preventDefault(); chuta($('g').value) });
addEventListener('hashchange', () => { if (lerSala() && lerSala() !== sala) sai() });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { acorda(); cs.forEach(c => c.connected || c.reconnect()) } });

// Recarregou a página no meio do jogo: volta direto para a sala.
if (lerSala() && nome && ls('dd-sala') === lerSala()) entra(lerSala()); else desenha();
setInterval(() => sala && S && ls('dd-sala', sala), 2000);
}
