// Spec 035: puts several captures side by side in one picture, with their
// names, to review them and to keep before/after evidence.
//   node e2e/ui-mosaico.mjs salida.png ancho-por-imagen alto-máximo etiqueta=archivo.png …
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';

const [output, width, height, ...entries] = process.argv.slice(2);
const cells = entries.map((entry) => {
  const at = entry.indexOf('=');
  const data = readFileSync(entry.slice(at + 1)).toString('base64');
  return `<figure><figcaption>${entry.slice(0, at)}</figcaption><div><img src="data:image/png;base64,${data}"></div></figure>`;
});
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: Math.min(entries.length, 4) * (Number(width) + 16) + 16, height: 200 } });
await page.setContent(`<style>body{margin:8px;background:#334155;display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start;font:600 14px sans-serif;color:#fff}figure{margin:0;width:${width}px}figcaption{padding:4px 0}div{max-height:${height}px;overflow:hidden}img{width:100%;display:block}</style>${cells.join('')}`);
await page.screenshot({ path: output, fullPage: true });
await browser.close();
