// Teste do botão de fuso: celular no horário do Brasil, em Paris; clica "usar o fuso daqui" e depois "voltar para Brasília"
const { chromium, devices } = require('playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const out = { passos: [], erros: [] };
  const ctx = await b.newContext({ ...devices['iPhone 13'], timezoneId: 'America/Sao_Paulo', locale: 'pt-BR', geolocation: { latitude: 48.86, longitude: 2.35 }, permissions: ['geolocation'] });
  const p = await ctx.newPage(); p.on('pageerror', e => out.erros.push(String(e).slice(0, 200)));
  const le = async (n) => { await p.waitForSelector('.hero .box', { timeout: 90000 }).catch(() => out.erros.push(n + ': sem resumo'));
    await p.waitForTimeout(2500);
    out.passos.push({ n, stamp: await p.textContent('#stamp').catch(() => null), botao: await p.textContent('#fusoBtn').catch(() => null),
      horas: (await p.$$eval('#hours .h .t', e => e.slice(0, 3).map(x => x.textContent)).catch(() => [])).join(' ') }); };
  await p.goto('http://localhost:8000/#paris-fr'); await le('inicio');
  await p.click('#fusoBtn').catch(e => out.erros.push('clique 1: ' + e)); await p.waitForTimeout(4000); await le('fuso_daqui');
  await p.click('#fusoBtn').catch(e => out.erros.push('clique 2: ' + e)); await p.waitForTimeout(4000); await le('volta_brasilia');
  await p.goto('http://localhost:8000/'); await le('maringa');
  fs.writeFileSync('lab/teste_fuso.json', JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1));
  await b.close();
})();
