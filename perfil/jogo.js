{
// Não há servidor próprio: os celulares trocam o estado da partida por servidores MQTT públicos, todos ao mesmo tempo.
// Quem joga publica o estado inteiro com versão maior; todos ficam com a versão mais alta.
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
const SERV = LOCAL ? ['ws://127.0.0.1:9001'] : ['wss://mqtt.eclipseprojects.io:443/mqtt', 'wss://public:public@public.cloud.shiftr.io:443', 'wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const BONUS = 3;
const $ = i => document.getElementById(i), app = $('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const ls = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v) } catch { return null } };
const rnd = (n, a) => Array.from(crypto.getRandomValues(new Uint32Array(n)), x => a[x % a.length]).join('');
const mix = a => { a = [...a]; for (let i = a.length; i-- > 1;) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]] } return a };
const seq = n => Array.from({ length: n }, (_, i) => i);

let eu = ls('dd-id'); if (!eu) { eu = rnd(10, 'abcdefghijkmnpqrstuvwxyz23456789'); ls('dd-id', eu) }
let nome = ls('dd-nome') || '', sala = '', S = null, gente = {}, cs = [], desde = 0, tarde = false;

const lerSala = () => (location.hash.slice(1).toUpperCase().match(/^[A-Z0-9]{5}$/) || [''])[0];
const top = x => `dezdicas-tk/v2/${sala}/${x}`;
const manda = (t, o) => cs.forEach(c => c.publish(top(t), JSON.stringify(o), { retain: true, qos: 1 }));
const ganha = (a, b) => !b || a.v > b.v || (a.v === b.v && a.a > b.a);

function recebe(t, txt) {
  let o; try { o = JSON.parse(txt) } catch { return }
  if (!o || typeof o !== 'object') return;
  if (t === top('s')) {
    if (!Number.isSafeInteger(o.v) || !Array.isArray(o.pl)) return;
    if (ganha(o, S)) { S = o; desde = Date.now(); desenha(); avisa() }
    else if (o.v !== S.v || o.a !== S.a) setTimeout(() => S && manda('s', S), Math.random() * 800);
  } else if (t.startsWith(top('p/'))) {
    const i = t.slice(top('p/').length); if (typeof o.n !== 'string') return;
    const novo = !gente[i]; gente[i] = o.n.slice(0, 16);
    if (novo && (!S || S.ph === 'lobby')) desenha();
    if (novo && i !== eu) setTimeout(() => S && manda('s', S), 1000 + Math.random() * 1500);
  }
}
function entra(cod, cria, modo) {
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
  if (cria) joga({ v: 0, ph: 'lobby', pl: [], modo: modo || 'digita', meta: 30 });
  else { desenha(); setTimeout(() => { if (!S && sala === cod) { tarde = true; desenha() } }, 10000) }
}
const diag = location.search === '?diag';
function rede() {
  const on = cs.some(c => c.connected); $('net').hidden = !sala || (on && !diag);
  if (diag) $('net').textContent = cs.map((c, i) => SERV[i].replace(/^.*@|^wss?:\/\//, '') + (c.connected ? ' ok' : ' fora')).join(' | ');
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) acorda(), cs.forEach(c => c.connected || c.reconnect()) });

// ---- regras ----
function joga(n) {
  const pl = n.pl.map(p => ({ ...p }));
  for (const i in gente) if (!pl.some(p => p.i === i) && pl.length < 12) pl.push({ i, n: gente[i], s: 0 });
  S = { ...n, pl, v: n.v + 1, a: eu }; desde = Date.now(); manda('s', S); desenha();
}
const carta = () => CARTAS[S.deck[S.k % S.deck.length]];
const vez = () => S.pl[S.t % S.pl.length];
const liga = () => S.modo === 'liga';
const leitor = () => liga() ? S.pl[S.le % S.pl.length] : null;   // no modo ligação, quem lê as dicas em voz alta
const souLeitor = () => leitor()?.i === eu;
const minha = () => S.ph === 'play' && vez().i === eu;
const possoAbrir = () => S.ph === 'play' && S.st === 'pick' && (minha() || souLeitor());
const vistas = () => { try { return JSON.parse(ls('dd-vistas')) || [] } catch { return [] } };
const baralho = () => { const v = new Set(vistas()), a = mix(seq(CARTAS.length)); return [...a.filter(i => !v.has(CARTAS[i].r)), ...a.filter(i => v.has(CARTAS[i].r))] };
function rodada(n, ini) {
  const q = Math.max(n.pl.length, Object.keys(gente).length);
  joga({ ...n, ph: 'play', ord: mix(seq(10)), ab: [], bn: Math.random() * 10 | 0, ini, le: ini % q, t: (n.modo === 'liga' ? ini + 1 : ini) % q, st: 'pick', fala: '', gl: 0 });
}
function comeca() {
  if (liga() && Object.keys({ ...Object.fromEntries(S.pl.map(p => [p.i, 1])), ...gente }).length < 2) return;
  rodada({ ...S, pl: S.pl.map(p => ({ ...p, s: 0 })), deck: S.deck || baralho(), k: S.deck ? S.k + 1 : 0 }, 0);
}
function proxima() { rodada({ ...S, k: S.k + 1 }, S.ini + 1) }
function abre(n) { if (possoAbrir() && !S.ab.includes(n)) joga({ ...S, ab: [...S.ab, n], st: 'guess', fala: '' }) }
const temBonus = () => S.ab[S.ab.length - 1] === S.bn;
const fimOuMostra = pl => { const o = pl.map(p => p.s).sort((a, b) => b - a); return o[0] >= S.meta && o[0] !== o[1] ? 'end' : 'show' };
function passa(fala) {
  if (S.ab.length >= 10) {
    const pl = S.pl.map(p => liga() && p.i === leitor().i ? { ...p, s: p.s + 10 } : p);
    return joga({ ...S, pl, ph: fimOuMostra(pl), quem: null, pts: 0, gl: liga() ? 10 : 0, fala });
  }
  let t = (S.t + 1) % S.pl.length; if (liga() && S.pl[t].i === leitor().i) t = (t + 1) % S.pl.length;
  joga({ ...S, t, st: 'pick', fala });
}
function acerta() {
  const pts = 11 - S.ab.length + (temBonus() ? BONUS : 0), gl = liga() ? S.ab.length - 1 : 0, q = vez().i;
  const pl = S.pl.map(p => p.i === q ? { ...p, s: p.s + pts } : gl && p.i === leitor().i ? { ...p, s: p.s + gl } : p);
  joga({ ...S, pl, ph: fimOuMostra(pl), quem: q, pts, gl, fala: '' });
}
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().replace(/^(o|a|os|as|um|uma) /, '').replace(/ /g, '');
function dist(a, b) {
  let p = seq(b.length + 1);
  for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q }
  return p[b.length];
}
const certo = (g, c) => { const x = norm(g); return [c.r, ...c.o].some(r => { r = norm(r); return x === r || (!/^\d/.test(r) && dist(x, r) <= (r.length >= 10 ? 2 : r.length >= 6 ? 1 : 0)) }) };
function chuta(g) {
  g = g.trim().slice(0, 40); if (!g || !minha() || liga() || S.st !== 'guess') return;
  if (!certo(g, carta())) return passa(`${nome} chutou “${g}” e errou.`);
  acerta();
}
function avisa() { if (minha() && S.st === 'pick') navigator.vibrate?.(120) }

// ---- telas ----
const placar = () => `<div class="pl">${S.pl.map((p, i) => `<span class="${S.ph === 'play' && i === S.t ? 'on' : ''}">${esc(p.n)}${p.i === eu ? ' (você)' : ''}${S.ph === 'play' && p.i === leitor()?.i ? ' lê' : ''} · ${esc(p.s)}</span>`).join('')}</div>`;
const link = () => location.origin + location.pathname + '#' + sala;
const bolas = `<div class="nums" aria-hidden="true">${seq(10).map(i => `<span>${i + 1}</span>`).join('')}</div>`;

function desenha() {
  try { app.innerHTML = tela() } catch (e) { console.error(e); app.innerHTML = '<div class="card"><h2>Algo deu errado nesta sala</h2><button data-a="sair">Voltar ao início</button></div>' }
  document.body.dataset.c = S && S.ph !== 'lobby' && S.deck ? carta()?.c || '' : '';
  relogio(); acorda(); festa();
  if (S && (S.ph === 'show' || S.ph === 'end')) { const r = carta().r, v = vistas(); if (!v.includes(r)) ls('dd-vistas', JSON.stringify([...v, r].slice(-60))) }
}
// Mantém a tela acesa durante a partida (útil na ligação).
let trava = null;
async function acorda() { if (trava || !S || S.ph === 'lobby' || document.hidden || !navigator.wakeLock) return; try { trava = await navigator.wakeLock.request('screen'); trava.addEventListener('release', () => trava = null) } catch { } }
let festejou = 0;
function festa() {
  if (!S || !S.quem || !['show', 'end'].includes(S.ph) || festejou === S.k + sala) return; festejou = S.k + sala;
  const d = document.createElement('div'); d.className = 'festa'; d.setAttribute('aria-hidden', 'true');
  d.innerHTML = seq(22).map(i => `<i style="left:${Math.random() * 100}%;animation-delay:${Math.random() * .5}s">${i % 10 + 1}</i>`).join('');
  document.body.append(d); setTimeout(() => d.remove(), 2600);
}
function tela() {
  if (!sala) {
    const cod = lerSala();
    return `<h1>Dez<br>dicas</h1><p class="say">Descubra a pessoa, o lugar, a coisa ou o ano. Quanto menos dicas, mais pontos.</p>
    <div class="card">${cod ? '' : bolas}<label>Seu apelido<input id="nome" maxlength="16" autocomplete="off" value="${esc(nome)}"></label>
    ${cod ? `<button data-a="entrar" data-v="${cod}">Entrar na sala ${cod}</button><button class="alt" data-a="criar">Criar outra sala</button>`
        : `<button data-a="criar">Criar partida</button><button class="zap" data-a="criarLiga">Criar partida por ligação</button><label>Ou entre com um código<div class="row"><input id="cod" maxlength="5" autocapitalize="characters" autocomplete="off"><button class="alt" data-a="entrar">Entrar</button></div></label>`}
    <small id="erro" role="alert"></small></div><small class="w">Use só um apelido: a partida passa por servidores públicos gratuitos.</small>`;
  }
  if (!S) return `<h1>Dez<br>dicas</h1><div class="card"><h2>${tarde ? 'Não achei a sala ' + sala : 'Entrando na sala ' + sala + '…'}</h2>${tarde ? '<p>Confira o código com quem criou a partida. Se ela abrir o jogo de novo, você entra sozinho.</p>' : ''}<button class="alt" data-a="sair">Voltar ao início</button></div>`;
  if (S.ph === 'lobby') {
    const ns = Object.values({ ...Object.fromEntries(S.pl.map(p => [p.i, p.n])), ...gente });
    const msg = encodeURIComponent((liga() ? 'Bora jogar Dez dicas na ligação? Entra aqui: ' : 'Bora jogar Dez dicas? Entra aqui: ') + link());
    const op = (a, v, t, on) => `<button data-a="${a}" data-v="${v}" class="${on ? '' : 'alt'}" aria-pressed="${on}">${t}</button>`, so = ns.length === 1;
    return `<div class="card"><p style="text-align:center">Código da sala</p><div class="code">${sala}</div>
    <a class="btn zap" href="https://wa.me/?text=${msg}" target="_blank" rel="noopener">Convidar pelo WhatsApp</a><button class="alt" data-a="copiar">Copiar link</button></div>
    <p class="say">${so ? 'Só você na sala por enquanto' : ns.length + ' pessoas na sala'}</p><div class="pl">${ns.map(n => `<span>${esc(n)}</span>`).join('')}</div>
    <div class="card"><strong>Como vão jogar?</strong><div class="op">${op('modo', 'digita', 'Digitando', !liga())}${op('modo', 'liga', 'Em ligação', liga())}</div>
    <p>${liga() ? 'A cada carta, um de vocês vê a resposta e lê as dicas em voz alta. O outro escolhe os números e responde falando. Quem lê ganha 1 ponto por dica que não resolveu, e na carta seguinte vocês trocam.' : 'Na sua vez, escolha um número para abrir uma dica e escreva um palpite. Todos veem as dicas na tela.'}</p>
    <p>Acertar com 1 dica vale 10 pontos; com 10 dicas, 1 ponto. Um dos números esconde um bônus de ${BONUS}.</p>
    <strong>Ganha quem chegar a</strong><div class="op">${[30, 50, 80].map(n => op('meta', n, n, S.meta === n)).join('')}</div>
    <button data-a="comecar" ${liga() && so ? 'disabled' : ''}>${liga() && so ? 'Esperando mais alguém entrar' : so ? 'Treinar sozinho' : 'Começar partida'}</button></div>`;
  }
  const c = carta(), dica = (n, i) => `<li class="${S.ph === 'play' && i === S.ab.length - 1 ? 'new' : ''}"><b>${+n + 1}</b><span>${esc(c.d[S.ord[n]])}</span></li>`;
  const lista = `<ol>${S.ab.map(dica).reverse().join('')}</ol>`;
  if (S.ph === 'play') {
    const m = minha(), v = esc(vez().n), dentro = S.pl.some(p => p.i === eu);
    const bonus = S.st === 'guess' && temBonus() ? `<p class="bn">Número da sorte: acertar agora vale ${BONUS} pontos a mais!</p>` : '';
    const grade = `<div class="nums">${seq(10).map(n => `<button data-a="abrir" data-v="${n}" aria-label="Dica ${n + 1}" class="${S.ab.includes(n) ? 'off' : ''}" ${S.ab.includes(n) || !possoAbrir() ? 'disabled' : ''}>${n + 1}</button>`).join('')}</div>`;
    const tipo = { Pessoa: 'Sou uma pessoa', Lugar: 'Sou um lugar', Coisa: 'Sou uma coisa', Ano: 'Sou um ano', Bicho: 'Sou um bicho' }[c.c], ult = S.ab[S.ab.length - 1];
    const fala = S.fala ? `<p class="say">${esc(S.fala)}</p>` : '', le = esc(leitor()?.n);
    if (liga() && souLeitor()) return `${placar()}${fala}<div class="card"><p>Só você vê. A resposta é</p><h2>${esc(c.r)}</h2>
      ${S.st === 'pick' ? `<p><strong>${S.ab.length ? '' : `Diga: “${tipo}”. `}Peça um número para ${v}. Ele aparece aqui, ou toque você mesmo.</strong></p>${grade}`
        : `<p>Leia em voz alta para ${v}:</p><p class="ler">${esc(c.d[S.ord[ult]])}</p>${bonus}<div class="op"><button class="zap" data-a="acertou">Acertou</button><button data-a="errou">Errou ou passou</button></div>`}
      </div>${S.ab.length ? `<div class="card"><strong>Dicas já lidas</strong>${lista}</div>` : ''}`;
    if (liga()) return `${placar()}${fala}<div class="card"><h2>${tipo}</h2><p><strong>${!dentro ? 'Você entra na próxima carta.' : S.st === 'pick' ? (m ? 'Sua vez! Toque em um número.' : `${v} está escolhendo um número…`) : m ? `Ouça a dica ${ult + 1} com ${le} e responda falando.` : `${le} está lendo a dica ${ult + 1} para ${v}.`}</strong></p>${bonus}${grade}</div>
      <button class="alt" id="pula" data-a="proxima" hidden>Trocar de carta (${le} sumiu)</button>`;
    return `${placar()}${fala}
    <div class="card"><h2>${tipo}</h2>
    <p><strong>${!dentro ? 'Você entra na próxima jogada.' : m ? (S.st === 'pick' ? 'Sua vez! Escolha um número.' : 'Seu palpite?') : S.st === 'pick' ? `${v} está escolhendo um número…` : `${v} está pensando…`}</strong></p>
    ${bonus}${S.st === 'guess' && m ? `<form id="f"><div class="row"><input id="g" aria-label="Seu palpite" maxlength="40" autocomplete="off" ${c.c === 'Ano' ? 'inputmode="numeric"' : ''}><button>Chutar</button></div></form><button class="alt" data-a="passar">Passar a vez</button>` : ''}
    ${S.st === 'guess' ? lista : ''}
    ${grade}
    ${S.st === 'pick' ? lista : ''}</div><button class="alt" id="pula" data-a="pular" hidden>Pular ${v} (demorou)</button>`;
  }
  const q = S.pl.find(p => p.i === S.quem), rank = [...S.pl].sort((a, b) => b.s - a.s);
  return `${S.ph === 'end' ? `<h1 style="font-size:52px">${esc(rank[0].n)} venceu!</h1>` : ''}<p class="say">${q ? `${q.i === eu ? 'Você acertou' : esc(q.n) + ' acertou'} e ganhou ${S.pts} ${S.pts === 1 ? 'ponto' : 'pontos'}.` : esc(S.fala) + ' Ninguém acertou.'}${S.gl ? ` ${leitor().i === eu ? 'Você leu' : esc(leitor().n) + ' leu'} e ganhou ${S.gl}.` : ''}</p>
  <div class="card"><p>A resposta era</p><h2>${esc(c.r)}</h2><button data-a="${S.ph === 'end' ? 'comecar' : 'proxima'}">${S.ph === 'end' ? 'Jogar de novo' : 'Próxima carta'}</button></div>${placar()}
  <div class="card"><strong>Todas as dicas</strong><ol>${seq(10).map(dica).join('')}</ol></div>`;
}
function relogio() {
  const b = $('pula'); if (b) b.hidden = !(S && S.ph === 'play' && !minha() && S.pl.some(p => p.i === eu) && Date.now() - desde > (liga() ? 120 : 45) * 1000);
}
setInterval(relogio, 1000);

const temNome = () => { nome = ($('nome').value || '').trim().slice(0, 16); if (!nome) { $('erro').textContent = 'Escreva seu apelido para entrar.'; $('nome').focus(); return false } ls('dd-nome', nome); return true };
const A = {
  criar() { temNome() && entra(rnd(5, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'), true) },
  criarLiga() { temNome() && entra(rnd(5, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'), true, 'liga') },
  modo: v => S.ph === 'lobby' && joga({ ...S, modo: v }), meta: v => S.ph === 'lobby' && joga({ ...S, meta: +v }),
  acertou() { if (souLeitor() && S.st === 'guess') acerta() }, errou() { if (souLeitor() && S.st === 'guess') passa(`${vez().n} não acertou.`) },
  entrar(v) { const c = (v || $('cod').value).trim().toUpperCase(); if (!temNome()) return; if (!/^[A-Z0-9]{5}$/.test(c)) return void ($('erro').textContent = 'O código tem 5 letras ou números.'); entra(c) },
  comecar: comeca, proxima, abrir: v => abre(+v), passar: () => passa(`${nome} passou a vez.`), pular: () => passa(`${vez().n} demorou e perdeu a vez.`),
  copiar(_, b) { navigator.clipboard.writeText(link()).then(() => b.textContent = 'Link copiado', () => b.textContent = link()) },
  sair() { cs.forEach(c => c.end(true)); cs = []; sala = ''; S = null; history.replaceState(null, '', location.pathname); rede(); desenha() }
};
app.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) A[b.dataset.a](b.dataset.v, b) });
app.addEventListener('submit', e => { e.preventDefault(); chuta($('g').value) });
addEventListener('hashchange', () => { if (lerSala() && lerSala() !== sala) { A_sair(); } });
function A_sair() { cs.forEach(c => c.end(true)); cs = []; sala = ''; S = null; rede(); desenha() }

// Recarregou a página no meio do jogo: volta direto para a sala.
if (lerSala() && nome && ls('dd-sala') === lerSala()) entra(lerSala()); else desenha();
setInterval(() => sala && S && ls('dd-sala', sala), 2000);
}
