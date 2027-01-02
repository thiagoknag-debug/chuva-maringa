// Motor do app de notícias: fontes, leitura e classificação.
// O MESMO arquivo roda no celular (ao tocar em Atualizar) e no robô do GitHub (histórico).
export const CATS = {guerra:'Guerra', brasil:'Brasil', mundo:'Mundo', esportes:'Esportes', maringa:'Maringá', economia:'Economia'};

// t: wp = WordPress (libera leitura direta), rss = RSS liberado, espn = JSON da ESPN,
//    ponte = RSS que o celular só lê pelo rss2json (pode atrasar até 1 h); o robô lê direto
// c: categoria quando o texto não decide; fixa: nunca reclassifica; im: onde o WordPress guarda a foto
export const FONTES = [
  {id:'mpost', n:'Maringá Post', h:'maringapost.com.br', t:'wp', c:'maringa', im:'yo'},
  {id:'ofato', n:'O Fato Maringá', h:'ofatomaringa.com', t:'wp', c:'maringa', im:'jp'},
  {id:'mmais', n:'Maringá Mais', h:'www.maringamais.com.br', t:'wp', c:'maringa', im:'jp'},
  {id:'tvmga', n:'TV Maringá', h:'tvmaringa.com.br', t:'wp', c:'maringa', im:'jp'},
  {id:'leoj', n:'Léo Júnior', h:'leojunior.com.br', t:'wp', c:'brasil', im:'em'},
  {id:'ric', n:'RIC', h:'ric.com.br', t:'wp', c:'brasil', im:'yo'},
  {id:'p360', n:'Poder360', h:'www.poder360.com.br', t:'wp', c:'brasil', im:'yo'},
  {id:'jp', n:'Jovem Pan', h:'jovempan.com.br', t:'wp', c:'brasil', im:'em'},
  {id:'veja', n:'Veja', h:'veja.abril.com.br', t:'wp', c:'brasil', im:'jp'},
  {id:'b247', n:'Brasil 247', h:'www.brasil247.com', t:'wp', c:'brasil', im:'jp'},
  {id:'agpod', n:'Agenda do Poder', h:'agendadopoder.com.br', t:'wp', c:'brasil', im:'jp'},
  {id:'exame', n:'Exame', h:'exame.com', t:'wp', c:'economia', im:'jp', barra:1},   // redireciona sem a barra final, e o navegador bloqueia
  {id:'infom', n:'InfoMoney', h:'www.infomoney.com.br', t:'wp', c:'economia', im:'jp'},
  {id:'mtime', n:'Money Times', h:'www.moneytimes.com.br', t:'wp', c:'economia', im:'yo'},
  {id:'seud', n:'Seu Dinheiro', h:'www.seudinheiro.com', t:'wp', c:'economia', im:'yo'},
  {id:'gazesp', n:'Gazeta Esportiva', h:'www.gazetaesportiva.com', t:'wp', c:'esportes', fixa:1, im:'yo'},
  {id:'aereo', n:'Poder Aéreo', h:'www.aereo.jor.br', t:'wp', c:'guerra', im:'jp'},
  {id:'forte', n:'Forças Terrestres', h:'www.forte.jor.br', t:'wp', c:'guerra', im:'jp'},
  {id:'defnet', n:'DefesaNet', h:'www.defesanet.com.br', t:'wp', c:'guerra', im:'yo'},
  {id:'agbr', n:'Agência Brasil', h:'agenciabrasil.ebc.com.br', t:'rss', c:'brasil', u:'https://agenciabrasil.ebc.com.br/rss/ultimasnoticias/feed.xml'},
  {id:'dw', n:'DW Brasil', h:'www.dw.com', t:'rss', c:'mundo', u:'https://rss.dw.com/rdf/rss-br-all'},
  {id:'cbmun', n:'Correio Braziliense', h:'www.correiobraziliense.com.br', t:'rss', c:'mundo', u:'https://www.correiobraziliense.com.br/mundo/rss.xml'},
  {id:'cbbra', n:'Correio Braziliense', h:'www.correiobraziliense.com.br', t:'rss', c:'brasil', u:'https://www.correiobraziliense.com.br/brasil/rss.xml'},
  {id:'cbpol', n:'Correio Braziliense', h:'www.correiobraziliense.com.br', t:'rss', c:'brasil', u:'https://www.correiobraziliense.com.br/politica/rss.xml'},
  {id:'espn', n:'ESPN', h:'www.espn.com.br', t:'espn', c:'esportes', fixa:1, u:'https://site.api.espn.com/apis/site/v2/sports/soccer/bra.1/news?lang=pt&region=br&limit=30'},
  {id:'g1', n:'g1', h:'g1.globo.com', t:'ponte', c:'brasil', u:'https://g1.globo.com/rss/g1/'},
  {id:'g1mun', n:'g1', h:'g1.globo.com', t:'ponte', c:'mundo', u:'https://g1.globo.com/rss/g1/mundo/'},
  {id:'g1pr', n:'g1 Norte e Noroeste', h:'g1.globo.com', t:'ponte', c:'brasil', u:'https://g1.globo.com/rss/g1/pr/norte-noroeste/'},
  {id:'ge', n:'ge', h:'ge.globo.com', t:'ponte', c:'esportes', fixa:1, u:'https://ge.globo.com/rss/ge/'},
  {id:'bbc', n:'BBC News Brasil', h:'www.bbc.com', t:'ponte', c:'mundo', u:'https://feeds.bbci.co.uk/portuguese/rss.xml'},
  {id:'rfi', n:'RFI', h:'www.rfi.fr', t:'ponte', c:'mundo', u:'https://www.rfi.fr/br/rss'},
  {id:'gnmga', n:'', h:'news.google.com', t:'ponte', gn:1, c:'maringa', u:'https://news.google.com/rss/search?q=Maring%C3%A1+when:1d&hl=pt-BR&gl=BR&ceid=BR:pt-419'}
];

const ENT = {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',ndash:'–',mdash:'—',hellip:'…',lsquo:'‘',rsquo:'’',ldquo:'“',rdquo:'”',aacute:'á',eacute:'é',iacute:'í',oacute:'ó',uacute:'ú',atilde:'ã',otilde:'õ',ccedil:'ç',acirc:'â',ecirc:'ê',ocirc:'ô',agrave:'à',Aacute:'Á',Eacute:'É',Iacute:'Í',Oacute:'Ó',Uacute:'Ú',Atilde:'Ã',Otilde:'Õ',Ccedil:'Ç',Acirc:'Â',Ecirc:'Ê',ordm:'º',ordf:'ª',deg:'°'};
const ent = s => s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => { if (e[0] !== '#') return ENT[e] ?? m;
  const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1); return n > 31 && n < 0x110000 ? String.fromCodePoint(n) : ' '; });
export const texto = s => ent(ent(String(s ?? '').replace(/<!\[CDATA\[|\]\]>/g, '')).replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
export const norm = s => String(s).replace(/Irã(?!\p{L})/gu, 'iran').replace(/França/g, 'frnca').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const corta = (s, n) => s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, '') + '…';
const https = u => { const s = String(u || '').trim().replace(/^http:/, 'https:').replace(/&amp;/g, '&'); return /^https:\/\/[^\s"'<>]+$/.test(s) ? s : ''; };

// ---------- classificação
const CIDADE = /\b(maringa|maringaense|sarandi|paicandu|mandaguari|marialva|mandaguacu|uem|willie davids)\b/;
const LUGAR = /\b(iran|iranian[oa]s?|teera|israel|israelenses?|gaza|palestin\w+|ucrani\w+|russi\w+|russos?|kremlin|putin|cuba|cuban[oa]s?|havana|venezuela|liban\w+|hezbollah|iemen|houthis?|siria|sirios?|taiwan|sudao|trump|eua|estados unidos|pentagono|coreia|paquistao|otan|arabia saudita|iraque|colombia)\b/;
const BELICO = /\b(atac\w+|ataques?|guerras?|retalia\w*|ofensivas?|militar\w*|conflitos?|treguas?|nuclear\w*|invas\w+|invad\w+|drones?|tropas|explos\w+|misse?i[ls]\w*|bomb\w+|exercito|soldados?|sirenes)\b/;
const GUERRA = /\b(cessar-fogo|missil|misseis|hamas|hezbollah|houthis?|khamenei|guarda revolucionaria|faixa de gaza|forcas de defesa de israel|moab|estreito de ormuz|zelensky|caca-bombardeiros?)\b/;
const ESP_U = /\/(esportes?|futebol|sports?|poder-sportsmkt|copa[\w-]*|basquete|volei|formula-1|automobilismo|tenis|lutas|surfe)\b/;
const ESP = /\b(brasileirao|libertadores|sul-americana|copa do brasil|paulistao|premier league|champions league|campeonato (brasileiro|paranaense|paulista|carioca|ingles)|futebol|atacante|zagueiro|volante|goleiro|meia-atacante|lateral-(direito|esquerdo)|escalacoes|nba|nfl|ufc|formula 1|f1|sao silvestre|copinha|tenista|piloto da|selecao brasileira|palmeiras|corinthians|flamengo|sao paulo fc|vasco|fluminense|gremio|cruzeiro|atletico-mg|athletico|coritiba|santos fc)\b/;
const ECO_U = /\/(economia|mercados?|negocios?|invest\w*|financas?|minhas-financas|onde-investir|poder-economia|poder-empreendedor|dinheiro|agro\w*)\b/;
const ECO = /\b(dolar|ibovespa|bitcoin|criptomoedas?|selic|ipca|inflacao|petroleo|brent|dividendos|salario minimo|impostos?|tributari[oa]s?|cbs|ibs|bolsa de valores|acoes d[ae]|banco central|copom|pib|varejo|tarifas?)\b/;
const MUN_U = /\/(mundo|internacional|poder-internacional|world|global)\b/;
const MUN = /\b(onu|papa leao|vaticano|uniao europeia|reino unido|frnca|paris|londres|alemanha|berlim|italia|espanha|portugal|china|japao|india|argentina|milei|paraguai\w*|uruguai|chile|mexico|canada|australia|nova (york|iorque)|california|europa|europe[iu]\w*|suica|africa|turquia|grecia|hong kong|holand\w+)\b/;
const BR_U = /\/(brasil|politica|cotidiano|poder-justica|poder-congresso|poder-governo|cidades)\//;
const LIXO = /\b(horoscopo|signos?|simpatia para|palavras? cruzadas?|tarot|numeros da sorte|bet365|codigo promocional|cupom)\b|^videos: |^siga o |globoesporte\.com$/;
export function classifica(f, t, r, u) {
  if (f.fixa) return f.c;
  const a = norm(t), b = a + ' ' + norm(r), p = norm(u);
  if (CIDADE.test(a) || f.c === 'maringa' && CIDADE.test(b)) return 'maringa';
  if (ESP_U.test(p)) return 'esportes';
  if (GUERRA.test(a) || LUGAR.test(a) && BELICO.test(b)) return 'guerra';
  if (ESP.test(a)) return 'esportes';
  if (ECO_U.test(p) || ECO.test(a)) return 'economia';
  if (MUN_U.test(p) || LUGAR.test(a) || MUN.test(a) && !BR_U.test(p)) return 'mundo';
  if (BR_U.test(p)) return 'brasil';
  return f.c;
}

// ---------- leitura
function item(f, x) {
  const t = texto(x.t), u = https(x.u), at = Date.parse(x.at);
  if (!t || !u || !isFinite(at) || at > Date.now() + 3e5 || LIXO.test(norm(t))) return null;
  let r = texto(x.r).replace(/\s*(The post|O post) .*? (appeared first|apareceu primeiro).*$/i, '').replace(/\[…\]|\[\.\.\.\]/g, '…');
  if (norm(r).startsWith(norm(t).slice(0, 50))) r = '';
  return {t: corta(t, 180), r: corta(r, 170), u, i: https(x.i), at, f: f.id, ...(x.n ? {n: texto(x.n).slice(0, 40)} : {}), c: classifica(f, t, r, u)};
}
const tag = (x, n) => (x.match(new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`, 'i')) || [])[1] || '';
const MES = {jan:0,feb:1,fev:1,mar:2,apr:3,abr:3,may:4,mai:4,jun:5,jul:6,aug:7,ago:7,sep:8,set:8,oct:9,out:9,nov:10,dec:11,dez:11};
function lerRSS(f, xml) {
  return (xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || []).map(x => {
    const d = tag(x, 'description') || tag(x, 'content:encoded');
    const i = (x.match(/<(?:media:content|media:thumbnail|enclosure)[^>]*url=["']([^"']+)/i) || ent(d).match(/<img[^>]*src=["']([^"']+)/i) || [])[1] || tag(x, 'imagem-destaque').trim();
    return gn(f, {t: tag(x, 'title'), u: tag(x, 'link').replace(/<!\[CDATA\[|\]\]>/g, '') || (x.match(/rdf:about="([^"]+)/) || [])[1], r: f.gn ? '' : d, i, at: texto(tag(x, 'pubDate') || tag(x, 'dc:date')), n: f.gn ? tag(x, 'source') : ''});
  });
}
function gn(f, x) { if (!f.gn) return x; const t = texto(x.t), k = t.lastIndexOf(' - '); return {...x, t: k > 0 ? t.slice(0, k) : t, n: x.n || (k > 0 ? t.slice(k + 3) : 'Google Notícias')}; }

export async function lerFonte(f, {robo = false, de = 0, ate = 0, signal} = {}) {
  let u = f.u, lista;
  const op = {signal: signal || AbortSignal.timeout(robo ? 25000 : 12000), ...(robo ? {headers: {'User-Agent': 'Mozilla/5.0 (compatible; leitor-rss-pessoal)', 'Accept-Language': 'pt-BR'}} : {credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store'})};
  const pega = async x => { const r = await fetch(x, op); if (!r.ok) throw Error('HTTP ' + r.status); return r; };
  if (f.t === 'wp') {
    u = `https://${f.h}/wp-json/wp/v2/posts${f.barra ? '/' : ''}?per_page=${ate ? 50 : 30}&_fields=date_gmt,link,title,excerpt,` + ({jp:'jetpack_featured_media_url', yo:'yoast_head_json.og_image', em:'_links&_embed=wp:featuredmedia'})[f.im];
    if (ate) u += `&after=${new Date(de).toISOString()}&before=${new Date(ate).toISOString()}`;
    const j = await (await pega(u)).json(); if (!Array.isArray(j)) throw Error('resposta inesperada');
    lista = j.map(p => ({t: p.title?.rendered, r: p.excerpt?.rendered, u: p.link, at: p.date_gmt + 'Z', i: {jp: p.jetpack_featured_media_url, yo: p.yoast_head_json?.og_image?.[0]?.url, em: p._embedded?.['wp:featuredmedia']?.[0]?.source_url}[f.im]}));
  } else if (f.t === 'espn') {
    lista = ((await (await pega(u)).json()).articles || []).map(a => ({t: a.headline, r: a.description, u: a.links?.web?.href, at: a.published, i: a.images?.[0]?.url}));
  } else if (f.t === 'ponte' && !robo) {
    const j = await (await pega('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(u))).json(); if (j.status !== 'ok') throw Error('ponte fora');
    lista = (j.items || []).map(a => gn(f, {t: a.title, r: f.gn ? '' : a.description, u: a.link, at: String(a.pubDate).replace(' ', 'T') + 'Z', i: a.enclosure?.link || a.thumbnail || (String(a.description).match(/<img[^>]*src=["']([^"']+)/i) || [])[1]}));
  } else lista = lerRSS(f, await (await pega(u)).text());
  return lista.map(x => item(f, x)).filter(Boolean);
}

// junta sem repetir o mesmo endereço nem o mesmo título na mesma fonte
export function junta(...ls) {
  const m = new Map(), nome = Object.fromEntries(FONTES.map(f => [f.id, f.n]));
  for (const x of ls.flat()) { const k = (x.n || nome[x.f]) + norm(x.t).replace(/[^a-z0-9]/g, '').slice(0, 90), v = m.get(k); if (!v || !v.i && x.i) m.set(k, v ? {...v, i: x.i} : x); }
  return [...m.values()].sort((a, b) => b.at - a.at);
}

// ---------- agrupa a mesma notícia de várias fontes (cobertura)
const STOP = new Set('para como mais pelo pela pelos pelas sobre apos entre contra dizem afirma segundo novo nova anos hoje onde quem veja video fotos sera foram esta este essa esse isso com que dos das uma por nao sao tem ser diz ano dia sua seu ate nos nas'.split(' '));
const chaves = t => new Set((norm(t).match(/[a-z0-9]{3,}/g) || []).filter(w => !STOP.has(w)).map(w => w.slice(0, 6)));
export function agrupa(l) {
  const g = [], ks = l.map(x => chaves(x.t)), df = {};   // palavra rara vale mais que palavra comum
  for (const k of ks) for (const w of k) df[w] = (df[w] || 0) + 1;
  const peso = k => { let s = 0; for (const w of k) s += Math.log(1 + l.length / df[w]); return s; };
  for (const [ix, x] of l.entries()) {
    const k = ks[ix], pk = peso(k); let best = null, bs = 0;
    for (const c of g) {
      if (c.c !== x.c || Math.abs(c.at - x.at) > 432e5) continue;
      let n = 0, v = 0; for (const w of k) if (c.k.has(w)) { n++; v += Math.log(1 + l.length / df[w]); }
      const s = v / Math.min(pk, c.p);
      if (n >= 3 && s >= .5 && s > bs) { best = c; bs = s; }
    }
    if (best) best.l.push(x); else g.push({k, p: pk, c: x.c, at: x.at, l: [x]});
  }
  for (const c of g) { c.nf = new Set(c.l.map(x => x.n || FONTES.find(f => f.id === x.f)?.n)).size; if (!c.l[0].i) { const j = c.l.findIndex(x => x.i); if (j > 0 && c.at - c.l[j].at < 108e5) c.l.unshift(...c.l.splice(j, 1)); } }
  return g;
}
