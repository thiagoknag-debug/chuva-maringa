// Motor do app de notícias: fontes, leitura e classificação.
// O MESMO arquivo roda no celular (ao tocar em Atualizar) e no robô do GitHub (histórico).
export const CATS = {guerra:'Guerra', brasil:'Brasil', mundo:'Mundo', esportes:'Esportes', maringa:'Maringá', parana:'Paraná', economia:'Economia'};

// t: wp = WordPress (libera leitura direta), rss = RSS liberado, espn = JSON da ESPN,
//    ponte = RSS que o celular só lê pelo rss2json (pode atrasar até 1 h); o robô lê direto
//    robo = só o robô do GitHub consegue ler
// p: país da redação; est: veículo estatal; lg: idioma quando não é português (en é traduzido no aparelho)
// c: categoria quando o texto não decide; fixa: nunca reclassifica; im: onde o WordPress guarda a foto
// usadas só na tela de localização (não entram na lista geral)
export const EXTRAS = [
  {id:'lg1', n:'g1', h:'g1.globo.com', t:'loc', c:'brasil'}, {id:'lgn', n:'', gn:1, h:'news.google.com', t:'loc', c:'brasil'},
  {id:'lgne', n:'', gn:1, lg:'en', h:'news.google.com', t:'loc', c:'mundo'}, {id:'lgns', n:'', gn:1, lg:'es', h:'news.google.com', t:'loc', c:'mundo'}
];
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
  {id:'agbr', est:1, n:'Agência Brasil', h:'agenciabrasil.ebc.com.br', t:'rss', c:'brasil', u:'https://agenciabrasil.ebc.com.br/rss/ultimasnoticias/feed.xml'},
  {id:'dw', p:'Alemanha', n:'DW Brasil', h:'www.dw.com', t:'rss', c:'mundo', u:'https://rss.dw.com/rdf/rss-br-all'},
  {id:'cbmun', n:'Correio Braziliense', h:'www.correiobraziliense.com.br', t:'rss', c:'mundo', u:'https://www.correiobraziliense.com.br/mundo/rss.xml'},
  {id:'cbbra', n:'Correio Braziliense', h:'www.correiobraziliense.com.br', t:'rss', c:'brasil', u:'https://www.correiobraziliense.com.br/brasil/rss.xml'},
  {id:'cbpol', n:'Correio Braziliense', h:'www.correiobraziliense.com.br', t:'rss', c:'brasil', u:'https://www.correiobraziliense.com.br/politica/rss.xml'},
  {id:'espn', n:'ESPN', h:'www.espn.com.br', t:'espn', c:'esportes', fixa:1, u:'https://site.api.espn.com/apis/site/v2/sports/soccer/bra.1/news?lang=pt&region=br&limit=30'},
  {id:'g1', n:'g1', h:'g1.globo.com', t:'ponte', c:'brasil', u:'https://g1.globo.com/rss/g1/'},
  {id:'g1mun', n:'g1', h:'g1.globo.com', t:'ponte', c:'mundo', u:'https://g1.globo.com/rss/g1/mundo/'},
  {id:'g1pr', n:'g1 Norte e Noroeste', h:'g1.globo.com', t:'ponte', c:'parana', u:'https://g1.globo.com/rss/g1/pr/norte-noroeste/'},
  {id:'ge', n:'ge', h:'ge.globo.com', t:'ponte', c:'esportes', fixa:1, u:'https://ge.globo.com/rss/ge/'},
  {id:'bbc', p:'Reino Unido', n:'BBC News Brasil', h:'www.bbc.com', t:'ponte', c:'mundo', u:'https://feeds.bbci.co.uk/portuguese/rss.xml'},
  {id:'rfi', p:'França', n:'RFI', h:'www.rfi.fr', t:'ponte', c:'mundo', u:'https://www.rfi.fr/br/rss'},
  // ---- Maringá e Paraná
  {id:'cbn', n:'CBN Maringá', h:'www.cbnmaringa.com.br', t:'wp', c:'maringa', im:'yo'},
  {id:'manch', n:'Maringá Manchete', h:'maringamanchete.com.br', t:'wp', c:'maringa', im:'em'},
  {id:'rigon', n:'Angelo Rigon', h:'angelorigon.com.br', t:'wp', c:'maringa', im:'em'},
  {id:'gmc', n:'GMC Online', h:'gmconline.com.br', t:'robo', c:'maringa', u:'https://gmconline.com.br/feed/'},
  {id:'jnor', n:'Jornal Noroeste', h:'jornalnoroeste.com', t:'wp', c:'parana', im:'yo'},
  {id:'trint', n:'Tribuna do Interior', h:'tribunadointerior.com.br', t:'wp', c:'parana', im:'em'},
  {id:'opar', n:'O Paraná', h:'www.oparana.com.br', t:'wp', c:'parana', im:'yo'},
  {id:'massa', n:'Massa', h:'massa.com.br', t:'wp', c:'parana', im:'yo'},
  {id:'bempr', n:'Bem Paraná', h:'www.bemparana.com.br', t:'wp', c:'brasil', im:'yo'},
  {id:'prport', n:'Paraná Portal', h:'www.paranaportal.com', t:'wp', c:'brasil', im:'jp'},
  {id:'folhal', n:'Folha de Londrina', h:'www.folhadelondrina.com.br', t:'robo', c:'parana', u:'https://www.folhadelondrina.com.br/rss'},
  {id:'obem', n:'OBemdito', h:'obemdito.com.br', t:'robo', wp:1, c:'parana', im:'yo'},
  // ---- Brasil, só pelo robô
  {id:'cnnbr', n:'CNN Brasil', h:'www.cnnbrasil.com.br', t:'robo', c:'brasil', u:'https://www.cnnbrasil.com.br/feed/'},
  {id:'metro', n:'Metrópoles', h:'www.metropoles.com', t:'robo', c:'brasil', u:'https://www.metropoles.com/feed'},
  {id:'gpovo', n:'Gazeta do Povo', h:'www.gazetadopovo.com.br', t:'robo', c:'mundo', u:'https://www.gazetadopovo.com.br/feed/rss/mundo.xml'},
  // ---- Estados Unidos
  {id:'nyt', p:'EUA', lg:'en', n:'New York Times', h:'www.nytimes.com', t:'rss', c:'mundo', u:'https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml'},
  {id:'nytw', p:'EUA', lg:'en', n:'New York Times', h:'www.nytimes.com', t:'rss', c:'mundo', u:'https://rss.nytimes.com/services/xml/rss/nyt/World.xml'},
  {id:'nytm', p:'EUA', lg:'en', n:'New York Times', h:'www.nytimes.com', t:'rss', c:'mundo', u:'https://rss.nytimes.com/services/xml/rss/nyt/MiddleEast.xml'},
  {id:'fox', p:'EUA', lg:'en', n:'Fox News', h:'www.foxnews.com', t:'rss', c:'mundo', u:'https://moxie.foxnews.com/google-publisher/latest.xml'},
  {id:'foxw', p:'EUA', lg:'en', n:'Fox News', h:'www.foxnews.com', t:'rss', c:'mundo', u:'https://moxie.foxnews.com/google-publisher/world.xml'},
  {id:'wsj', p:'EUA', lg:'en', n:'Wall Street Journal', h:'www.wsj.com', t:'rss', c:'mundo', u:'https://feeds.content.dowjones.io/public/rss/RSSWorldNews'},
  {id:'hill', p:'EUA', lg:'en', n:'The Hill', h:'thehill.com', t:'wp', c:'mundo', im:'jp'},
  {id:'taskp', p:'EUA', lg:'en', n:'Task & Purpose', h:'taskandpurpose.com', t:'wp', c:'guerra', im:'jp'},
  {id:'twz', p:'EUA', lg:'en', n:'The War Zone', h:'www.twz.com', t:'wp', c:'guerra', im:'jp'},
  {id:'icept', p:'EUA', lg:'en', n:'The Intercept', h:'theintercept.com', t:'wp', c:'mundo', im:'jp'},
  {id:'cbs', p:'EUA', lg:'en', n:'CBS News', h:'www.cbsnews.com', t:'robo', c:'mundo', u:'https://www.cbsnews.com/latest/rss/main'},
  {id:'nbc', p:'EUA', lg:'en', n:'NBC News', h:'www.nbcnews.com', t:'robo', c:'mundo', u:'https://feeds.nbcnews.com/nbcnews/public/news'},
  {id:'npr', p:'EUA', lg:'en', n:'NPR', h:'www.npr.org', t:'robo', c:'mundo', u:'https://feeds.npr.org/1001/rss.xml'},
  {id:'axios', p:'EUA', lg:'en', n:'Axios', h:'www.axios.com', t:'robo', c:'mundo', u:'https://api.axios.com/feed/'},
  // ---- Israel
  {id:'ihay', p:'Israel', lg:'en', n:'Israel Hayom', h:'www.israelhayom.com', t:'wp', c:'mundo', im:'jp'},
  {id:'arutz', p:'Israel', lg:'en', n:'Arutz Sheva', h:'www.israelnationalnews.com', t:'rss', c:'mundo', u:'https://www.israelnationalnews.com/Rss.aspx'},
  {id:'aurora', p:'Israel', lg:'es', n:'Aurora', h:'aurora-israel.co.il', t:'wp', c:'mundo', im:'em'},
  {id:'haar', p:'Israel', lg:'en', n:'Haaretz', h:'www.haaretz.com', t:'robo', c:'mundo', u:'https://www.haaretz.com/srv/haaretz-latest-headlines'},
  {id:'jpost', p:'Israel', lg:'en', n:'Jerusalem Post', h:'www.jpost.com', t:'robo', c:'mundo', u:'https://www.jpost.com/rss/rssfeedsfrontpage.aspx'},
  {id:'ynet', p:'Israel', lg:'en', n:'Ynet', h:'www.ynetnews.com', t:'robo', c:'mundo', u:'https://www.ynetnews.com/Integration/StoryRss3082.xml'},
  // ---- Irã e mundo árabe
  {id:'irna', p:'Irã', est:1, lg:'en', n:'IRNA', h:'en.irna.ir', t:'robo', c:'mundo', u:'https://en.irna.ir/rss'},
  {id:'isna', p:'Irã', lg:'en', n:'ISNA', h:'en.isna.ir', t:'robo', c:'mundo', u:'https://en.isna.ir/rss'},
  {id:'iintl', p:'Irã', lg:'en', n:'Iran International (exílio)', h:'www.iranintl.com', t:'robo', c:'mundo', u:'https://www.iranintl.com/en/feed'},
  {id:'alj', p:'Mundo árabe', lg:'en', n:'Al Jazeera', h:'www.aljazeera.com', t:'robo', c:'mundo', u:'https://www.aljazeera.com/xml/rss/all.xml'},
  {id:'arabn', p:'Mundo árabe', lg:'en', n:'Arab News', h:'www.arabnews.com', t:'robo', c:'mundo', u:'https://www.arabnews.com/rss.xml'},
  {id:'mee', p:'Mundo árabe', lg:'en', n:'Middle East Eye', h:'www.middleeasteye.net', t:'robo', c:'mundo', u:'https://www.middleeasteye.net/rss'},
  // ---- Ucrânia e Rússia
  {id:'euro', p:'Ucrânia', lg:'en', n:'Euromaidan Press', h:'euromaidanpress.com', t:'wp', c:'guerra', im:'yo'},
  {id:'kyiv', p:'Ucrânia', lg:'en', n:'Kyiv Independent', h:'kyivindependent.com', t:'robo', c:'guerra', u:'https://kyivindependent.com/news-archive/rss/'},
  {id:'ukrf', p:'Ucrânia', est:1, lg:'en', n:'Ukrinform', h:'www.ukrinform.net', t:'robo', c:'guerra', u:'https://www.ukrinform.net/rss/block-lastnews'},
  {id:'tass', p:'Rússia', est:1, lg:'en', n:'TASS', h:'tass.com', t:'robo', c:'mundo', u:'https://tass.com/rss/v2.xml'},
  {id:'meduza', p:'Rússia', lg:'en', n:'Meduza (exílio)', h:'meduza.io', t:'robo', c:'mundo', u:'https://meduza.io/rss/en/all'},
  // ---- Europa, Ásia e América Latina
  {id:'bbcw', p:'Reino Unido', lg:'en', n:'BBC News', h:'www.bbc.com', t:'robo', c:'mundo', u:'https://feeds.bbci.co.uk/news/world/rss.xml'},
  {id:'indep', p:'Reino Unido', lg:'en', n:'The Independent', h:'www.independent.co.uk', t:'robo', c:'mundo', u:'https://www.independent.co.uk/news/world/rss'},
  {id:'elpais', p:'Espanha', lg:'es', n:'El País', h:'elpais.com', t:'rss', c:'mundo', u:'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/portada'},
  {id:'rtp', p:'Portugal', n:'RTP', h:'www.rtp.pt', t:'robo', c:'mundo', u:'https://www.rtp.pt/noticias/rss'},
  {id:'obs', p:'Portugal', n:'Observador', h:'observador.pt', t:'robo', c:'mundo', u:'https://observador.pt/feed/'},
  {id:'scmp', p:'China', lg:'en', n:'South China Morning Post', h:'www.scmp.com', t:'robo', c:'mundo', u:'https://www.scmp.com/rss/91/feed'},
  {id:'yonh', p:'Coreia do Sul', lg:'en', n:'Yonhap', h:'en.yna.co.kr', t:'robo', c:'mundo', u:'https://en.yna.co.kr/RSS/news.xml'},
  {id:'hindu', p:'Índia', lg:'en', n:'The Hindu', h:'www.thehindu.com', t:'robo', c:'mundo', u:'https://www.thehindu.com/news/international/feeder/default.rss'},
  {id:'dawn', p:'Paquistão', lg:'en', n:'Dawn', h:'www.dawn.com', t:'rss', c:'mundo', u:'https://www.dawn.com/feeds/home'},
  {id:'radhc', p:'Cuba', est:1, lg:'en', n:'Radio Habana Cuba', h:'radiohc.cu', t:'wp', c:'mundo', im:'em'},
  {id:'cibc', p:'Cuba', lg:'es', n:'CiberCuba (exílio)', h:'www.cibercuba.com', t:'robo', c:'mundo', u:'https://www.cibercuba.com/rss.xml'},
  {id:'lanac', p:'Argentina', lg:'es', n:'La Nación', h:'www.lanacion.com.ar', t:'robo', c:'mundo', u:'https://www.lanacion.com.ar/arc/outboundfeeds/rss/category/el-mundo/?outputType=xml'},
  {id:'cocuyo', p:'Venezuela', lg:'es', n:'Efecto Cocuyo', h:'efectococuyo.com', t:'wp', c:'mundo', im:'em'},
  {id:'onu', p:'ONU', n:'ONU News', h:'news.un.org', t:'robo', c:'mundo', u:'https://news.un.org/feed/subscribe/pt/news/all/rss.xml'},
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
const NAC = /\b(stf|stj|tse|lula|bolsonaro|congresso|senado|senador(es)?|camara dos deputados|deputados? (federal|federais|da base)|planalto|governo federal|ministeri?os?|ministr[oa]s?|inss|anvisa|receita federal|mega da virada|mega-sena)\b/;
export const LIXO = /\b(horoscopo|signos?|simpatia para|palavras? cruzadas?|tarot|numeros da sorte|bet365|codigo promocional|cupom)\b|^videos: |^siga o |^ao vivo: assista|^assista ao? |ao vivo: assista aos|assista aos telejornais|^as mais lidas|^capa \d|^#ep\d|^primeira pagina$|^previsao do tempo hoje para |probabilidades$|\bodds\b|globoesporte\.com$/;
const PR = /\b(parana|paranaense|curitiba|londrina|cascavel|foz do iguacu|ponta grossa|umuarama|campo mourao|guarapuava|apucarana|paranavai|cianorte|arapongas|toledo|paranagua|guaratuba|matinhos|ratinho junior|simepar|copel|br-376|br-277|br-369)\b/;
// inglês e espanhol
const X_GUE = /\b(airstrikes?|air strikes?|strikes? (on|against|in|hits?|kills?)|struck|missiles?|ceasefire|cease-fire|truce|hamas|hezbollah|houthis?|khamenei|idf|irgc|gaza|wars?|warfare|drones?|bomb\w*|explosions?|troops|soldiers?|navy|army|pentagon|frontline|invasion|nuclear|iran's|moab|ofensiva|ataques?|ataca\w*|misil(es)?|bombarde\w+|guerra|tregua|tropas|ejercito|fdi|nucleares?)\b/;
const X_IRA = /\biran\w*\b.*\b(israel\w*|trump|eua|u\.?s\.?|attacks?|ataques?|talks|regime|retaliat\w+|negocia\w+)\b|\b(israel\w*|trump|eua|u\.?s\.?|attacks?|ataques?)\b.*\biran\w*\b/;
const X_ESP = /\b(nfl|nba|mlb|nhl|premier league|super bowl|rose bowl|quarterback|touchdown|playoffs?|champions league|soccer|football|wrestling|grand slam|tennis|ncaa|college football|cotton bowl|orange bowl|sugar bowl|united cup|laliga|futbol|jornada de liga|seleccion|olympics?)\b/;
const X_ECO = /\b(stocks?|wall street|oil prices?|markets?|inflation|federal reserve|tariffs?|economy|gdp|exports?|bitcoin|earnings|dolar|petroleo|inflacion|bolsa|aranceles)\b/;
const X_LIXO = /\b(wordle|crosswords?|recipes?|horoscope|spelling bee|best deals|quiz|cartoonists?|newsletter|podcast|obituary|book review|what to watch|lottery|powerball|shabbat shalom|connections hints?|here.s the latest|loteria|horoscopo|receta)\b/;
export function classifica(f, t, r, u) {
  if (f.fixa) return f.c;
  if (f.lg) { const a = norm(t); return X_ESP.test(a) || /\/(sports?|deportes)\//.test(u) ? 'esportes' : X_GUE.test(a) || X_IRA.test(a) ? 'guerra' : X_ECO.test(a) || /\/(economia|business|markets?)\//.test(u) ? 'economia' : f.c; }
  const a = norm(t), b = a + ' ' + norm(r), p = norm(u);
  if (CIDADE.test(a) || f.c === 'maringa' && CIDADE.test(b)) return 'maringa';
  if (PR.test(a) && !ESP.test(a)) return 'parana';
  if (ESP_U.test(p)) return 'esportes';
  if (GUERRA.test(a) || X_IRA.test(a) || LUGAR.test(a) && BELICO.test(b)) return 'guerra';
  if (ESP.test(a)) return 'esportes';
  if (/\bmega[ -](da virada|sena)\b/.test(a)) return 'brasil';
  if (ECO_U.test(p) || ECO.test(a)) return 'economia';
  if (MUN_U.test(p) || LUGAR.test(a) || MUN.test(a) && !BR_U.test(p)) return 'mundo';
  if (BR_U.test(p)) return 'brasil';
  if ((f.c === 'maringa' || f.c === 'parana') && NAC.test(a)) return 'brasil';   // assunto nacional em site local
  return f.c;
}

// ---------- leitura
const semHora = t => t.replace(/^\d{1,2}h(\d\d)?\.? (?=\S)/, '');   // RTP e Observador colam a hora no título: "2h Irão retalia"
// alguns veículos em inglês publicam também em espanhol: não traduzir como se fosse inglês
const ESPA = /\b(el|los|las|del|una|con|para|por|en|que|su|sus|contra|desde|tras|y|mas|la)\b/g;
export const lingua = (x, f) => f.lg === 'en' && !x.o && new Set(norm(x.t).match(ESPA) || []).size >= 2 ? 'es' : f.lg;
// reaplica as regras atuais ao que já estava guardado
export function revisa(x, f) {
  if (!f) return null;
  const a = norm(x.o || x.t); if (LIXO.test(a) || f.lg && X_LIXO.test(a)) return null;
  x.t = semHora(x.t); x.c = classifica(f, x.o || x.t, x.r || '', x.u); return x;
}
function item(f, x) {
  const t = semHora(texto(x.t)), u = https(x.u), at = Date.parse(x.at);
  if (!t || !u || !isFinite(at) || at > Date.now() + 3e5 || LIXO.test(norm(t)) || f.lg && X_LIXO.test(norm(t))) return null;
  if (f.gn && /^(instagram|facebook|youtube|tiktok|x|x\.com|threads|linkedin|reddit|pinterest)\b/i.test(texto(x.n))) return null;
  let r = texto(x.r).replace(/\s*(The post|O post) .*? (appeared first|apareceu primeiro).*$/i, '').replace(/\[…\]|\[\.\.\.\]/g, '…');
  if (norm(r).startsWith(norm(t).slice(0, 50))) r = '';
  return {t: corta(t, 180), r: f.lg ? '' : corta(r, 170), u, i: https(x.i), at, f: f.id, ...(x.n ? {n: texto(x.n).slice(0, 40)} : {}), c: classifica(f, t, r, u)};
}
const tag = (x, n) => (x.match(new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`, 'i')) || [])[1] || '';
const MES = {jan:0,feb:1,fev:1,mar:2,apr:3,abr:3,may:4,mai:4,jun:5,jul:6,aug:7,ago:7,sep:8,set:8,oct:9,out:9,nov:10,dec:11,dez:11};
function lerRSS(f, xml) {
  return (xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || []).map(x => {
    const d = tag(x, 'description') || tag(x, 'content:encoded');
    const i = (x.match(/<(?:media:content|media:thumbnail|enclosure)[^>]*url=["']([^"']+)/i) || ent(d).match(/<img[^>]*src=["']([^"']+)/i) || [])[1] || (ent(tag(x, 'content:encoded')).match(/<img[^>]*src=["']([^"']+)/i) || [])[1] || (x.match(/<image>\s*(?:<url>)?\s*(https?:[^<\s]+)/i) || [])[1] || tag(x, 'imagem-destaque').trim();
    return gn(f, {t: tag(x, 'title'), u: tag(x, 'link').replace(/<!\[CDATA\[|\]\]>/g, '') || (x.match(/rdf:about="([^"]+)/) || [])[1], r: f.gn ? '' : d, i, at: texto(tag(x, 'pubDate') || tag(x, 'dc:date')), n: f.gn ? tag(x, 'source') : ''});
  });
}
function gn(f, x) { if (!f.gn) return x; const t = texto(x.t), k = t.lastIndexOf(' - '); return {...x, t: k > 0 ? t.slice(0, k) : t, n: x.n || (k > 0 ? t.slice(k + 3) : 'Google Notícias')}; }

export async function lerFonte(f, {robo = false, de = 0, ate = 0, busca = '', signal} = {}) {
  let u = f.u, lista;
  const op = {signal: signal || AbortSignal.timeout(robo ? 25000 : 12000), ...(robo ? {headers: {'User-Agent': 'Mozilla/5.0 (compatible; leitor-rss-pessoal)', 'Accept-Language': 'pt-BR'}} : {credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store'})};
  const pega = async x => { const r = await fetch(x, op); if (!r.ok) throw Error('HTTP ' + r.status); return r; };
  if (f.t === 'wp' || f.wp) {
    u = `https://${f.h}/wp-json/wp/v2/posts${f.barra ? '/' : ''}?per_page=${ate ? 50 : robo ? 30 : 20}&_fields=date_gmt,link,title,excerpt,` + ({jp:'jetpack_featured_media_url', yo:'yoast_head_json.og_image', em:'_links&_embed=wp:featuredmedia'})[f.im];
    if (ate) u += `&after=${new Date(de).toISOString()}&before=${new Date(ate).toISOString()}`;
    if (busca) u += `&search=${encodeURIComponent(busca)}&after=${new Date(Date.now() - 6048e5).toISOString()}`;
    const j = await (await pega(u)).json(); if (!Array.isArray(j)) throw Error('resposta inesperada');
    lista = j.map(p => ({t: p.title?.rendered, r: p.excerpt?.rendered, u: p.link, at: p.date_gmt + 'Z', i: {jp: p.jetpack_featured_media_url, yo: p.yoast_head_json?.og_image?.[0]?.url, em: p._embedded?.['wp:featuredmedia']?.[0]?.source_url}[f.im]}));
  } else if (f.t === 'espn') {
    lista = ((await (await pega(u)).json()).articles || []).map(a => ({t: a.headline, r: a.description, u: a.links?.web?.href, at: a.published, i: a.images?.[0]?.url}));
  } else if (f.t === 'ponte' && !robo) {
    const j = await (await pega('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(u))).json(); if (j.status !== 'ok') throw Error('ponte fora');
    lista = (j.items || []).map(a => gn(f, {t: a.title, r: f.gn ? '' : a.description, u: a.link, at: String(a.pubDate).replace(' ', 'T') + 'Z', i: a.enclosure?.link || a.thumbnail || (String(a.description).match(/<img[^>]*src=["']([^"']+)/i) || [])[1]}));
  } else lista = lerRSS(f, await (await pega(u)).text());
  return lista.map(x => item(f, x)).filter(Boolean).sort((a, b) => b.at - a.at).slice(0, ate ? 50 : f.id === 'g1' ? 80 : 40);
}

// junta sem repetir o mesmo endereço nem o mesmo título na mesma fonte; aproveita a tradução já feita (o = título original)
export function junta(...ls) {
  const m = new Map(), ur = new Map(), nome = Object.fromEntries([...FONTES, ...EXTRAS].map(f => [f.id, f.n]));
  for (const x of ls.flat()) {
    const o = norm(x.o || x.t).replace(/[^a-z0-9]/g, ''), k = (x.n || nome[x.f]) + o.slice(0, 90), uk = x.u.replace(/[?#].*$/, '') || x.u, jk = m.has(k) ? k : ur.get(uk), v = jk && m.get(jk);
    if (!v) { m.set(k, x); ur.set(uk, k); continue; }
    if (!v.i && x.i) v.i = x.i; if (!v.g && x.g) v.g = x.g;
    if (!v.o && x.o && norm(x.o) === norm(v.t)) { v.o = x.o; v.t = x.t; }
  }
  return [...m.values()].sort((a, b) => b.at - a.at);
}

// ---------- agrupa a mesma notícia de várias fontes (cobertura)
const STOP = new Set('para como mais pelo pela pelos pelas sobre apos entre contra dizem afirma segundo novo nova anos hoje onde quem veja video fotos sera foram esta este essa esse isso com que dos das uma por nao sao tem ser diz ano dia sua seu ate nos nas'.split(' '));
const chaves = t => new Set((norm(t).match(/[a-z0-9]{3,}/g) || []).filter(w => !STOP.has(w)).map(w => w.slice(0, 6)));
const EST = new Set(FONTES.filter(f => f.lg).map(f => f.id));   // capa do grupo: prefere quem escreve em português e tem foto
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
  for (const c of g) { c.nf = new Set(c.l.map(x => x.n || FONTES.find(f => f.id === x.f)?.n)).size; const bom = [x => x.i && !EST.has(x.f), x => x.i, x => !EST.has(x.f)]; for (const b of bom) { const j = c.l.findIndex(x => b(x) && c.at - x.at < 108e5); if (j >= 0) { c.l.unshift(...c.l.splice(j, 1)); break; } } }
  return g;
}
