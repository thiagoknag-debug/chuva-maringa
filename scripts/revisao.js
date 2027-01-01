// Revisão como usuário: abre o site em situações reais e guarda o texto de cada bloco, a régua de horas, a semana e as fichas dos dias.
const { chromium, devices } = require('playwright'); const fs = require('fs');
const BASE = process.env.SITE || 'http://localhost:8000/';
const CEN = [
  ['maringa_agora', { tz: 'America/Sao_Paulo' }],
  ['pb', { tz: 'America/Sao_Paulo', hash: '#praia-brava-sc' }],
  ['balneario', { tz: 'America/Sao_Paulo', hash: '#balneario-camboriu-sc' }],
  ['principal_em_paris', { tz: 'Europe/Paris' }],
  ['londres_fuso_local', { tz: 'Europe/London', hash: '#londres-gb', fuso: { tz: 'Europe/London', nome: 'Londres' } }],
  ['lisboa_brasilia', { tz: 'Europe/Lisbon', hash: '#lisboa-pt' }],
];
if (process.env.CEN) { const q = process.env.CEN.split(','); const base = CEN.slice(); CEN.length = 0; for (const n of q) { const c = base.find(x => x[0] === n); if (c) CEN.push([n + '_' + CEN.length, c[1]]); } }
(async () => {
  const b = await chromium.launch(); fs.mkdirSync('lab/revisao', { recursive: true }); const out = { gerado: new Date().toISOString(), cenarios: {} };
  for (const [nome, o] of CEN) {
    const ctx = await b.newContext({ ...devices['iPhone 13'], timezoneId: o.tz, locale: 'pt-BR' }); const p = await ctx.newPage(); const r = { erros: [] };
    p.on('pageerror', e => r.erros.push(String(e).slice(0, 200)));
    r.ens = []; r.nav = []; const t0 = Date.now(), ini = new Map(), mdl = u => (u.match(/models=([^&]+)/) || [])[1], lat = u => (u.match(/latitude=([^&]+)/) || [])[1];
    p.on('request', x => { if (/ensemble-api/.test(x.url())) ini.set(x, Date.now()); });
    p.on('response', x => { const u = x.url(); if (/ensemble-api/.test(u)) r.ens.push(`${x.status()} ${mdl(u)} lat ${lat(u)} em ${((Date.now() - (ini.get(x.request()) || t0)) / 1000).toFixed(1)} s (aos ${((Date.now() - t0) / 1000).toFixed(0)} s)`); });
    p.on('requestfailed', x => { const u = x.url(); if (/ensemble-api/.test(u)) r.ens.push(`FALHOU ${mdl(u)} lat ${lat(u)} ${(x.failure() || {}).errorText || ''} após ${((Date.now() - (ini.get(x) || t0)) / 1000).toFixed(1)} s (aos ${((Date.now() - t0) / 1000).toFixed(0)} s)`); });
    p.on('framenavigated', f => { if (f === p.mainFrame()) r.nav.push(((Date.now() - t0) / 1000).toFixed(1) + ' s ' + f.url().slice(-40)); });
    if (o.fuso) await ctx.addInitScript(f => { try { localStorage.setItem('fuso', JSON.stringify(f)); } catch (e) {} }, o.fuso);
    try {
      await p.goto(BASE + '?t=' + Date.now() + (o.hash || ''));
      await p.waitForSelector('.hero .box', { timeout: 90000 });
      await p.waitForFunction(() => document.querySelector('#nc .nc-h') || /sem imagem|relógio|indisponível/.test((document.querySelector('#nc .hint') || {}).textContent || ''), null, { timeout: 60000 }).catch(() => r.erros.push('60 min não carregou'));
      await p.waitForTimeout(12000);
      r.blocos = await p.evaluate(() => { const o = []; for (const el of document.querySelectorAll('header, #alerts, #hero, #semana, #qh, #nc, #ra, #vt, #radar, #hrsnota, #hours, #days, #audit, #calibNota, footer, .stamp, #fusoBtn')) { if (el.hidden || !el.offsetParent && el.id !== 'fusoBtn') continue; const t = el.innerText.replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim(); if (t) o.push({ id: el.id || el.tagName.toLowerCase(), t: t.slice(0, 2500) }); } return o; });
      r.relogio_aparelho = await p.evaluate(() => new Date().toString().slice(0, 24));
      r.horas_lista = await p.$$eval('#hours .h', x => x.slice(0, 30).map(e => e.innerText.replace(/\s+/g, ' ').trim()));
      r.regua = [];
      const n = await p.$eval('#hsl', e => +e.max).catch(() => -1);
      for (const i of [0, 1, 2, 3, 6, 12, 18, 24, 36, 48].filter(i => i <= n)) {
        await p.$eval('#hsl', (e, i) => { e.value = i; e.dispatchEvent(new Event('input', { bubbles: true })); }, i); await p.waitForTimeout(120);
        r.regua.push({ i, t: (await p.textContent('#hslo')).replace(/\s+/g, ' ').trim() }); }
      r.semana = await p.$$eval('#wkg .wkc', x => x.map(e => e.innerText.replace(/\s+/g, ' ').trim()));
      r.fichas = [];
      const nk = await p.$$eval('#wkg .wkc', x => x.length);
      for (let k = 0; k < Math.min(nk, 3); k++) {
        await p.$$eval('#wkg .wkc', (x, k) => x[k].click(), k); await p.waitForTimeout(500);
        r.fichas.push((await p.evaluate(() => (document.getElementById('sheet-body') || {}).innerText || '')).replace(/[ \t]+/g, ' ').replace(/\n+/g, ' / ').slice(0, 1800));
        await p.keyboard.press('Escape'); await p.evaluate(() => { const s = document.getElementById('sheet'); if (s && !s.hidden) { const c = s.querySelector('[data-close],.close,button'); c && c.click(); } }); await p.waitForTimeout(300); }
      await p.screenshot({ path: `lab/revisao/${nome}.jpg`, type: 'jpeg', quality: 55, fullPage: true });
    } catch (e) { r.erros.push('FATAL ' + String(e).slice(0, 200)); }
    out.cenarios[nome] = r; await ctx.close();
  }
  fs.writeFileSync('lab/revisao/revisao.json', JSON.stringify(out, null, 1)); await b.close();
})();
