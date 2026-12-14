// Grava todas as respostas das fontes de dados (HAR) para reproduzir o site sem internet ao redesenhar o visual
const { chromium, devices } = require('playwright');
const fs = require('fs');
(async () => {
  fs.mkdirSync('lab/har', { recursive: true });
  const b = await chromium.launch(); const meta = {};
  for (const [n, h, tz] of [['maringa', '', 'America/Sao_Paulo'], ['paris', '#paris-fr', 'Europe/Paris']]) {
    const t0 = Date.now();
    const ctx = await b.newContext({ ...devices['iPhone 13'], timezoneId: tz, locale: 'pt-BR',
      recordHar: { path: `lab/har/${n}.zip`, urlFilter: /open-meteo\.com|iastate\.edu|rainviewer\.com|inmet\.gov\.br|realearth|bigdatacloud/ } });
    const p = await ctx.newPage();
    await p.goto('http://localhost:8000/' + h, { waitUntil: 'load' });
    await p.waitForSelector('.hero .box', { timeout: 120000 }).catch(() => {});
    await p.waitForTimeout(20000);
    meta[n] = { t0, tz, hash: h };
    await ctx.close();
  }
  fs.writeFileSync('lab/har/meta.json', JSON.stringify(meta));
  await b.close();
})();
