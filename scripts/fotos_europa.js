// Fotos (iPhone) das cidades da viagem: topo da página e lista de dias
const { chromium, devices } = require('playwright');
const fs = require('fs');
(async () => {
  fs.mkdirSync('lab/fotos', { recursive: true });
  const b = await chromium.launch(); const erros = [];
  for (const [h, tz] of [['paris-fr', 'Europe/Paris'], ['viena-at', 'Europe/Vienna'], ['', 'Europe/London']]) {
    const ctx = await b.newContext({ ...devices['iPhone 13'], timezoneId: tz, locale: 'pt-BR' });
    const p = await ctx.newPage(); p.on('pageerror', e => erros.push(h + ': ' + String(e).slice(0, 200)));
    await p.goto('http://localhost:8000/?t=' + Date.now() + (h ? '#' + h : ''), { waitUntil: 'load' });
    await p.waitForSelector('.hero .box', { timeout: 90000 }).catch(() => erros.push(h + ': sem hero'));
    await p.waitForTimeout(5000);
    const n = h || 'principal-londres';
    await p.screenshot({ path: `lab/fotos/eu_${n}_topo.png` });
    await p.locator('#days').screenshot({ path: `lab/fotos/eu_${n}_dias.png` }).catch(() => {});
    await ctx.close();
  }
  fs.writeFileSync('lab/fotos/eu_erros.json', JSON.stringify(erros, null, 1));
  await b.close();
})();
