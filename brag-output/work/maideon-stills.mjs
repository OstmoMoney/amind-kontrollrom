import puppeteer from 'puppeteer-core'; import path from 'path';
const [lang,...ts]=process.argv.slice(2);
const b=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:'new',args:['--force-color-profile=srgb','--hide-scrollbars']});
const p=await b.newPage();await p.setViewport({width:1920,height:1080}); p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file:///'+path.resolve('maideon-demo.html').replace(/\\/g,'/')+'?lang='+lang,{waitUntil:'networkidle0'});
await p.waitForFunction('window.__ready===true',{timeout:25000});
for(const t of ts.map(Number)){await p.evaluate(t=>window.__draw(t),t);await p.screenshot({path:`stills/m-${lang}-${t}.png`});}
await b.close();console.log('ok');
