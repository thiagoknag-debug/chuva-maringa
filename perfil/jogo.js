{
// Não há servidor próprio: os celulares trocam o estado da partida por servidores MQTT públicos, todos ao mesmo tempo.
// Quem joga publica o estado inteiro com versão maior; todos ficam com a versão mais alta.
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
const SERV = LOCAL ? ['ws://127.0.0.1:9001'] : ['wss://mqtt.eclipseprojects.io:443/mqtt', 'wss://public:public@public.cloud.shiftr.io:443', 'wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const N = 20, DICAS = 16, BONUS = 3;              // cada carta tem 20 números: 16 dicas e 4 surpresas
const SURPRESA = ['Perca a vez', 'Avance 2 casas', 'Volte 2 casas', 'Número da sorte: seu próximo acerto vale 3 casas a mais'];
const CORES = ['#e6332a', '#1f6fe0', '#f5b400', '#11925c', '#8a3fc4', '#f07a13', '#e0479e', '#0aa5b5', '#7a4a24', '#4b5563', '#98b811', '#231123'];
const TIPO = { Pessoa: 'uma pessoa', Lugar: 'um lugar', Coisa: 'uma coisa', Ano: 'um ano', Bicho: 'um bicho' };
const ICONE = {
  Pessoa: '<circle cx="12" cy="7" r="5"/><path d="M2 23c0-7 4-10 10-10s10 3 10 10z"/>',
  Lugar: '<path fill-rule="evenodd" d="M12 1a8 8 0 0 0-8 8c0 6 8 14 8 14s8-8 8-14a8 8 0 0 0-8-8zm0 5a3 3 0 1 1 0 6 3 3 0 0 1 0-6z"/>',
  Coisa: '<path d="M12 1 22 6 12 11 2 6zM1 8l10 5v10L1 18zM23 8l-10 5v10l10-5z"/>',
  Ano: '<path fill-rule="evenodd" d="M6 1h3v3h6V1h3v3h4v19H2V4h4zM5 10v10h14V10z"/>',
  Bicho: '<circle cx="5" cy="10" r="2.6"/><circle cx="19" cy="10" r="2.6"/><circle cx="9" cy="5" r="2.8"/><circle cx="15" cy="5" r="2.8"/><path d="M12 11c4 0 7 5 7 8s-3 4-7 3c-4 1-7 0-7-3s3-8 7-8z"/>'
};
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
    if (ganha(o, S)) { S = o; desde = Date.now(); desenha(); if (minha() && S.st === 'pick') navigator.vibrate?.(120) }
    else if (o.v !== S.v || o.a !== S.a) setTimeout(() => S && manda('s', S), Math.random() * 800);
  } else if (t.startsWith(top('p/'))) {
    const i = t.slice(top('p/').length); if (typeof o.n !== 'string') return;
    const novo = !gente[i]; gente[i] = o.n.slice(0, 16);
    if (novo && (!S || S.ph === 'lobby')) desenha();
    if (novo && i !== eu) setTimeout(() => S && manda('s', S), 1000 + Math.random() * 1500);
  }
}
function entra(cod, modo) {
  sala = cod; gente = { [eu]: nome }; S = null; tarde = false;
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
function sai() { $('conf').close(); cs.forEach(c => c.end(true)); cs = []; sala = ''; S = null; rede(); desenha() }

// ---- regras ----
function joga(n) {
  const pl = n.pl.map(p => ({ ...p }));
  for (const i in gente) if (!pl.some(p => p.i === i) && pl.length < 12) pl.push({ i, n: gente[i], s: 0 });
  S = { ...n, pl, v: n.v + 1, a: eu }; desde = Date.now(); manda('s', S); desenha();
}
const carta = () => CARTAS[S.deck[S.k % S.deck.length]];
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
const fim = pl => { const o = pl.map(p => p.s).sort((a, b) => b - a); return o[0] >= S.meta && o[0] !== o[1] ? 'end' : 'show' };
const vistas = () => { try { return JSON.parse(ls('dd-vistas')) || [] } catch { return [] } };
const baralho = () => { const v = new Set(vistas()), a = mix(seq(CARTAS.length)); return [...a.filter(i => !v.has(CARTAS[i].r)), ...a.filter(i => v.has(CARTAS[i].r))] };

function rodada(n, ini, fala = '') {
  const q = Math.min(12, Math.max(n.pl.length, quantos()));
  joga({ ...n, ph: 'play', ord: mix(seq(N)), ab: [], ini, le: ini % q, t: (comLeitor() ? ini + 1 : ini) % q, st: 'pick', fala, gl: 0, bon: false, ver: false, ant: null });
}
function comeca(fala) {
  if (comLeitor() && quantos() < 2) return;
  rodada({ ...S, pl: S.pl.map(p => ({ ...p, s: 0 })), deck: S.deck || baralho(), k: S.deck ? S.k + 1 : 0 }, 0, fala);
}
function abre(n) {
  if (!possoAbrir() || S.ab.includes(n)) return;
  const ab = [...S.ab, n], e = S.ord[n] - DICAS, v = vez(), b = { ...S, ab, ver: false, ant: null };
  if (e < 0) return joga({ ...b, st: 'guess', fala: '' });
  const f = `Número ${n + 1}, surpresa! `;
  if (e === 0) return passa(b, f + `${v.n} perdeu a vez.`);
  if (e === 3) return joga({ ...b, bon: true, fala: f + `Número da sorte: o próximo acerto vale ${BONUS} casas a mais. ${v.n}, peça outro.` });
  joga({ ...b, pl: anda(S.pl, v.i, e === 1 ? 2 : -2), fala: f + `${v.n} ${e === 1 ? 'avançou' : 'voltou'} 2 casas e pede outro.` });
}
function passa(n, fala) {
  if (acabou(n.ab)) {
    const pl = comLeitor() ? anda(n.pl, leitor().i, N) : n.pl;
    return joga({ ...n, pl, ph: fim(pl), quem: null, pts: 0, gl: comLeitor() ? N : 0, fala });
  }
  let t = (n.t + 1) % n.pl.length; if (comLeitor() && n.pl[t].i === leitor().i) t = (t + 1) % n.pl.length;
  joga({ ...n, t, st: 'pick', fala });
}
function acerta(ant) {
  const pts = N + 1 - S.ab.length + (S.bon ? BONUS : 0), gl = comLeitor() ? S.ab.length - 1 : 0, q = vez().i;
  let pl = anda(S.pl, q, pts); if (gl) pl = anda(pl, leitor().i, gl);
  joga({ ...S, pl, ph: fim(pl), quem: q, pts, gl, fala: '', ant });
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
  certo(g, carta()) ? acerta(null) : passa(S, `${nome} chutou “${g}” e errou.`);
}

// ---- telas ----
const icone = c => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONE[c]}</svg>`;
const peao = (i, n) => `<i class="peao" style="--c:${CORES[i % 12]}">${esc([...String(n)][0]?.toUpperCase())}</i>`;
const link = () => location.origin + location.pathname + '#' + sala;
const placar = () => `<div class="pl">${S.pl.map((p, i) => `<span class="${S.ph === 'play' && i === S.t ? 'on' : ''}">${peao(i, p.n)}${esc(p.n)}${p.i === eu ? ' (você)' : ''}${S.ph === 'play' && p.i === leitor()?.i ? ' lê' : ''} <b>${esc(p.s)}</b></span>`).join('')}</div>`;
function tabuleiro(meta, pl) {
  const em = {}; pl.forEach((p, i) => { const c = Math.min(meta, Math.max(0, +p.s || 0)); (em[c] ||= []).push(peao(i, p.n)) });
  const casas = [];
  for (let l = meta / 10 - 1; l >= 0; l--) { const r = seq(10).map(x => l * 10 + x + 1); casas.push(...(l % 2 ? r.reverse() : r)) }
  return `<div class="tab"><div class="grade">${casas.map(c => `<div class="casa k${c % 5}${c === meta ? ' fim' : ''}"><small>${c === meta ? 'Fim' : c}</small>${em[c] ? `<div class="pe">${em[c].join('')}</div>` : ''}</div>`).join('')}</div>
  <div class="largada"><strong>Largada</strong>${(em[0] || []).join('')}</div></div>`;
}
const faixa = (c, t) => `<header class="faixa">${icone(c)}<h2>${t}</h2></header>`;
const numeros = on => `<div class="nums">${seq(N).map(n => `<button data-a="abrir" data-v="${n}" aria-label="Número ${n + 1}" class="${S.ab.includes(n) ? 'off' : ''}" ${S.ab.includes(n) || !on ? 'disabled' : ''}>${n + 1}</button>`).join('')}</div>`;

function desenha() {
  try { app.innerHTML = tela() } catch (e) { console.error(e); app.innerHTML = '<div class="card"><h2>Algo deu errado nesta sala</h2><button data-a="sair">Voltar ao início</button></div>' }
  document.body.dataset.c = S && S.ph !== 'lobby' && S.deck ? carta()?.c || '' : '';
  relogio(); acorda(); festa();
  if (S && (S.ph === 'show' || S.ph === 'end')) { const r = carta().r, v = vistas(); if (!v.includes(r)) ls('dd-vistas', JSON.stringify([...v, r].slice(-60))) }
}
function telaInicio() {
  const cod = lerSala();
  return `<h1>Vinte<br>dicas</h1><p class="say">Uma pessoa sabe a resposta e lê as dicas. As outras tentam descobrir antes que acabem.</p>
  <div class="card">${cod ? '' : `<div class="demo" aria-hidden="true">${tabuleiro(20, [{ n: 'A', s: 13 }, { n: 'B', s: 7 }, { n: 'C', s: 18 }])}</div>`}
  <label>Seu apelido<input id="nome" maxlength="16" autocomplete="off" value="${esc(nome)}"></label>
  ${cod ? `<button data-a="entrar" data-v="${cod}">Entrar na sala ${cod}</button><button class="alt" data-a="criar">Criar outra sala</button>`
      : `<button data-a="criar">Criar partida</button><label>Ou entre com um código<div class="row"><input id="cod" maxlength="5" autocapitalize="characters" autocomplete="off"><button class="alt" data-a="entrar">Entrar</button></div></label>`}
  <small id="erro" role="alert"></small></div><small class="w">Use só um apelido: a partida passa por servidores públicos gratuitos.</small>`;
}
function telaSala() {
  const ns = Object.values({ ...Object.fromEntries(S.pl.map(p => [p.i, p.n])), ...gente }), so = ns.length === 1;
  const msg = encodeURIComponent((comLeitor() ? 'Bora jogar Vinte dicas na ligação? Entra aqui: ' : 'Bora jogar Vinte dicas? Entra aqui: ') + link());
  const op = (a, v, t, on) => `<button data-a="${a}" data-v="${v}" class="${on ? '' : 'alt'}" aria-pressed="${on}">${t}</button>`;
  return `<div class="card"><p style="text-align:center">Código da sala</p><div class="code">${sala}</div>
  <a class="btn zap" href="https://wa.me/?text=${msg}" target="_blank" rel="noopener">Convidar pelo WhatsApp</a><button class="alt" data-a="copiar">Copiar link</button></div>
  <p class="say">${so ? 'Só você na sala por enquanto' : ns.length + ' pessoas na sala'}</p><div class="pl">${ns.map((n, i) => `<span>${peao(i, n)}${esc(n)}</span>`).join('')}</div>
  <div class="card"><strong>Como vão jogar?</strong><div class="op">${op('modo', 'leitor', 'Em ligação', comLeitor())}${op('modo', 'digita', 'Digitando', !comLeitor())}</div>
  <p>${comLeitor() ? 'A cada carta, uma pessoa vê a resposta e lê as dicas em voz alta. As outras pedem números e respondem falando. O leitor anda 1 casa por número que não resolveu, e na carta seguinte outra pessoa lê.' : 'Ninguém vê a resposta. Na sua vez, peça um número e escreva seu palpite.'}</p>
  <p>Cada carta tem 20 números: 16 dicas e 4 surpresas. Acertar no primeiro número vale 20 casas; cada número a mais tira 1.</p>
  <strong>Tamanho do tabuleiro</strong><div class="op">${[40, 80, 120].map(n => op('meta', n, n + ' casas', S.meta === n)).join('')}</div>
  <button data-a="comecar" ${comLeitor() && so ? 'disabled' : ''}>${comLeitor() && so ? 'Esperando mais alguém entrar' : so ? 'Treinar sozinho' : 'Começar partida'}</button></div>`;
}
function tela() {
  if (!sala) return telaInicio();
  if (!S) return `<h1>Vinte<br>dicas</h1><div class="card"><h2>${tarde ? 'Não achei a sala ' + sala : 'Entrando na sala ' + sala + '…'}</h2>${tarde ? '<p>Confira o código com quem criou a partida. Se ela abrir o jogo de novo, você entra sozinho.</p>' : ''}<button class="alt" data-a="sair">Voltar ao início</button></div>`;
  if (S.ph === 'lobby') return telaSala();
  const c = carta(), tab = tabuleiro(S.meta, S.pl), fala = S.fala ? `<p class="say">${esc(S.fala)}</p>` : '';
  const rei = S.pl.some(p => p.i === eu) ? '<button class="alt claro" data-a="reiniciar">Reiniciar partida</button>' : '';
  const desf = souLeitor() && S.ant ? '<button class="alt claro" data-a="desfazer">Toquei errado, desfazer</button>' : '';
  const linha = (n, tocavel) => { const ab = S.ab.includes(n), t = `<b class="${ab ? 'ficha' : ''}">${n + 1}</b><span>${esc(texto(n))}</span>`, k = `${ab ? 'ja' : ''}${S.ord[n] >= DICAS ? ' sur' : ''}`; return `<li class="${k}">${tocavel && !ab ? `<button class="lin" data-a="abrir" data-v="${n}">${t}</button>` : `<div class="lin">${t}</div>`}</li>` };
  const cartaToda = toc => `<ol class="lista">${seq(N).map(n => linha(n, toc)).join('')}</ol>`;

  if (S.ph !== 'play') {
    const q = S.pl.find(p => p.i === S.quem), rank = [...S.pl].sort((a, b) => b.s - a.s);
    return `${S.ph === 'end' ? `<h1 style="font-size:52px">${esc(rank[0].n)} venceu!</h1>` : ''}<p class="say">${q ? `${q.i === eu ? 'Você acertou' : esc(q.n) + ' acertou'} e andou ${esc(S.pts)} ${S.pts === 1 ? 'casa' : 'casas'}.` : esc(S.fala) + ' Ninguém acertou.'}${S.gl ? ` ${leitor().i === eu ? 'Você leu' : esc(leitor().n) + ' leu'} e andou ${esc(S.gl)}.` : ''}</p>
    <div class="card carta">${faixa(c.c, esc(c.r))}<button data-a="${S.ph === 'end' ? 'comecar' : 'proxima'}">${S.ph === 'end' ? 'Jogar de novo' : 'Próxima carta'}</button></div>
    ${desf}${placar()}${tab}<div class="card"><strong>A carta inteira</strong>${cartaToda(false)}</div>${S.ph === 'end' ? '' : rei}`;
  }
  const m = minha(), v = esc(vez().n), dentro = S.pl.some(p => p.i === eu), ult = S.ab[S.ab.length - 1], sou = 'Sou ' + TIPO[c.c], le = esc(leitor()?.n);
  const bonus = S.bon ? `<p class="bn">Número da sorte: acertar vale ${BONUS} casas a mais.</p>` : '';
  if (souLeitor()) return `${placar()}${fala}<div class="card carta">${faixa(c.c, esc(c.r))}<p>Só você vê esta carta. ${S.ab.length ? '' : `Diga aos jogadores: <strong>“${sou}”</strong>.`}</p>
    ${S.st === 'pick' ? `<p><strong>Peça um número de 1 a 20 para ${v}.</strong> Toque nele na carta, ou ${v} toca no próprio celular.</p>`
      : `<div class="ler"><small>Leia em voz alta para ${v}</small><p>${ult + 1}. ${esc(texto(ult))}</p></div>${bonus}<div class="op"><button class="zap" data-a="acertou">Acertou</button><button data-a="errou">Errou ou passou</button></div>
      ${S.ver ? '<p>A dica está aparecendo na tela de todos.</p>' : '<button class="alt" data-a="mostrar">Ligação falhou? Mostrar a dica na tela deles</button>'}`}
    ${cartaToda(S.st === 'pick')}</div>${desf}${tab}${rei}`;
  const aviso = !dentro ? 'Você entra na próxima jogada.' : S.st === 'pick' ? (m ? 'Sua vez! Peça um número.' : `${v} está escolhendo um número…`)
    : comLeitor() ? (m ? `Ouça a dica ${ult + 1} com ${le} e responda falando.` : `${le} está lendo a dica ${ult + 1} para ${v}.`) : m ? 'Seu palpite?' : `${v} está pensando…`;
  const dica = n => `<li class="${n === ult && S.st === 'guess' ? 'new' : ''}"><div class="lin"><b class="ficha">${n + 1}</b><span>${esc(texto(n))}</span></div></li>`;
  const lista = comLeitor() ? (S.ver && S.st === 'guess' ? `<ol class="lista">${dica(ult)}</ol>` : '') : S.ab.length ? `<ol class="lista">${[...S.ab].reverse().map(dica).join('')}</ol>` : '';
  return `${placar()}${fala}<div class="card carta">${faixa(c.c, sou)}<p><strong>${aviso}</strong></p>${bonus}
    ${S.st === 'guess' && m && !comLeitor() ? `<form id="f"><div class="row"><input id="g" aria-label="Seu palpite" maxlength="40" autocomplete="off" ${c.c === 'Ano' ? 'inputmode="numeric"' : ''}><button>Chutar</button></div></form><button class="alt" data-a="passar">Passar a vez</button>` : ''}
    ${S.st === 'guess' ? lista : ''}${numeros(m && S.st === 'pick')}${S.st === 'pick' ? lista : ''}</div>
    <button class="alt claro" id="pula" data-a="${comLeitor() ? 'proxima' : 'pular'}" hidden>${comLeitor() ? `Trocar de carta (${le} sumiu)` : `Pular ${v} (demorou)`}</button>${tab}${rei}`;
}
function relogio() {
  const b = $('pula'); if (b) b.hidden = !(S && S.ph === 'play' && !(minha() && !comLeitor()) && S.pl.some(p => p.i === eu) && Date.now() - desde > (comLeitor() ? 120 : 45) * 1000);
}
setInterval(relogio, 1000);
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
  comecar: () => comeca(), reiniciar: () => $('conf').showModal(), proxima: () => rodada({ ...S, k: S.k + 1 }, S.ini + 1), abrir: v => abre(+v),
  acertou() { if (souLeitor() && S.st === 'guess') acerta(foto()) },
  errou() { if (souLeitor() && S.st === 'guess') passa({ ...S, ant: foto() }, `${vez().n} não acertou.`) },
  mostrar() { if (souLeitor()) joga({ ...S, ver: true }) },
  desfazer() { if (souLeitor() && S.ant) joga({ ...S.ant, v: S.v }) },
  passar: () => passa(S, `${nome} passou a vez.`), pular: () => passa(S, `${vez().n} demorou e perdeu a vez.`),
  copiar(_, b) { navigator.clipboard.writeText(link()).then(() => b.textContent = 'Link copiado', () => b.textContent = link()) },
  sair() { history.replaceState(null, '', location.pathname); sai() }
};
app.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) A[b.dataset.a](b.dataset.v, b) });
// A confirmação fica fora de #app para não sumir quando chega uma jogada.
$('conf').addEventListener('close', () => { const d = $('conf'); if (d.returnValue === 'sim' && S && S.ph !== 'lobby') { comeca(`${nome} reiniciou a partida.`); scrollTo(0, 0) } d.returnValue = '' });
app.addEventListener('submit', e => { e.preventDefault(); chuta($('g').value) });
addEventListener('hashchange', () => { if (lerSala() && lerSala() !== sala) sai() });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { acorda(); cs.forEach(c => c.connected || c.reconnect()) } });

// Recarregou a página no meio do jogo: volta direto para a sala.
if (lerSala() && nome && ls('dd-sala') === lerSala()) entra(lerSala()); else desenha();
setInterval(() => sala && S && ls('dd-sala', sala), 2000);
}
