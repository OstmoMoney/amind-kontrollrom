import puppeteer from 'puppeteer-core';
import fs from 'fs';

const [,, url, outDir, durStr, fpsStr] = process.argv;
const dur = +durStr, fps = +(fpsStr || 30), frames = Math.round(dur * fps);
fs.mkdirSync(outDir, { recursive: true });

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const b = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--force-color-profile=srgb', '--hide-scrollbars', '--disable-gpu-vsync']
});
const p = await b.newPage();
await p.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
await p.goto(url, { waitUntil: 'networkidle0' });
await p.evaluate(() => document.fonts.ready);
await p.waitForFunction('window.__ready===true', { timeout: 25000 });

const t0 = Date.now();
for (let f = 0; f < frames; f++) {
  const t = f / fps;
  await p.evaluate(t => window.__draw(t), t);
  const n = String(f).padStart(4, '0');
  await p.screenshot({ path: `${outDir}/f${n}.png` });
  if (f % 60 === 0) console.log(`  frame ${f}/${frames} (${((Date.now()-t0)/1000).toFixed(0)}s)`);
}
await b.close();
console.log(`captured ${frames} frames -> ${outDir}`);
