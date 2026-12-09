import { test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Spec 036: what each screen asks of the API when the business has months of
// operations. Runs only with ESCALA_SALIDA; it multiplies the disposable data.
const output = process.env.ESCALA_SALIDA;
const copies = process.env.ESCALA_COPIAS ?? '300';
const routes = ['home', 'purchase-flow', 'sale-flow', 'purchase-history', 'sales-history', 'debts', 'collections', 'cost-settlements', 'reports', 'analytics', 'logistics', 'receipts', 'messaging', 'audit'];

test.describe('medición de escala', () => {
  test.skip(!output, 'Define ESCALA_SALIDA para medir.');
  test.setTimeout(900_000);

  test('peticiones, bytes y tiempo por pantalla con volumen', async ({ page }) => {
    const seeded = spawnSync(process.execPath, [resolve('../backend/test/load/sembrar-volumen.mjs')], { env: { ...process.env, COPIES: copies, SPREAD_DAYS: '28' }, encoding: 'utf8' });
    if (seeded.status !== 0) throw new Error(seeded.stderr);
    const rows: Record<string, unknown>[] = [];
    for (const route of routes) {
      let requests = 0;
      let bytes = 0;
      const failures: Record<string, number> = {};
      const pending: Promise<unknown>[] = [];
      let last = Date.now();
      const listener = (response: import('@playwright/test').Response) => {
        if (!response.url().includes('/api/v1/')) return;
        requests += 1;
        last = Date.now();
        if (response.status() >= 400) failures[String(response.status())] = (failures[String(response.status())] ?? 0) + 1;
        pending.push(response.body().then((body) => { bytes += body.length; }, () => undefined));
      };
      page.on('response', listener);
      const started = Date.now();
      await page.goto(`/${route}`);
      // Quiet for two seconds: the screen stopped asking.
      while (Date.now() - last < 2000 && Date.now() - started < 120_000) await page.waitForTimeout(250);
      await Promise.all(pending);
      page.off('response', listener);
      const text = await page.locator('body').innerText();
      const elements = await page.evaluate(() => document.querySelectorAll('*').length);
      const problem = text.match(/(Se alcanzó[^\n]*|No se pudo[^\n]*|cambi[oó] durante[^\n]*|ThrottlerException[^\n]*|Too Many[^\n]*)/)?.[0] ?? null;
      await page.screenshot({ path: `${output}.${route}.png` });
      const heading = text.replace(/s+/g, ' ').slice(0, 300);
      const row = { heading, route, requests, kb: Math.round(bytes / 1024), seconds: Number(((last - started) / 1000).toFixed(1)), elements, failures, problem };
      rows.push(row);
      console.log(JSON.stringify(row));
      writeFileSync(output!, JSON.stringify(rows, null, 1));
    }
  });
});
