import {webkit,devices} from 'playwright';
const U='https://thiagoknag-debug.github.io/chuva-maringa/noticias/';for(let i=0;i<30;i++){if((await (await fetch(U+'?x='+Date.now())).text()).includes('nucleo.js?v=6')){console.log('no ar',i);break}await new Promise(r=>setTimeout(r,8000))}
const b=await webkit.launch();const c=await b.newContext({...devices['iPhone 14'],timezoneId:'America/Sao_Paulo',locale:'pt-BR'});const g=await c.newPage();g.on('pageerror',e=>console.log('ERRO '+e));
for(let i=0;i<3;i++){await g.goto(U);await g.waitForTimeout(25000);console.log(await g.innerText('#st'),await g.locator('article').count());await g.click('#st');console.log(' falharam:',await g.evaluate(()=>[...document.querySelectorAll('#fl li')].filter(l=>/sem resposta/.test(l.textContent)).map(l=>l.textContent).join(', ')));}
await b.close();process.exit(0);
