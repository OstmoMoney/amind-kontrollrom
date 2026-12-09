import puppeteer from 'puppeteer-core';
const url = process.argv[2];
const tag = process.argv[3] || 'r1';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args:['--no-sandbox','--force-color-profile=srgb','--hide-scrollbars'] });
const p = await b.newPage();
await p.setViewport({ width:1920, height:1080, deviceScaleFactor:1 });
const errs=[]; p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
p.on('pageerror',e=>errs.push('PAGEERROR: '+e.message));
await p.goto(url,{waitUntil:'networkidle0'});
await p.evaluate(()=>document.fonts.ready);
try{ await p.waitForFunction('window.__ready===true',{timeout:20000}); }catch(e){ console.log('NOT READY — errors:', errs.slice(0,5)); await b.close(); process.exit(1); }
for(const t of [1,5,10,15,19]){ await p.evaluate(t=>window.__draw(t), t); await p.screenshot({ path:`probe-${tag}-t${t}.png` }); }
await b.close();
console.log('probe ok', tag, 'console errors:', errs.length);
