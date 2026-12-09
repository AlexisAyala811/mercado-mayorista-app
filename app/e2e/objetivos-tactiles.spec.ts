import { expect, test, type Page } from '@playwright/test';

// Spec 011 (RQ-ST15–RQ-ST17, T1199): measures in the browser every touchable
// element of the main screens at 1280 × 800 and checks it is at least 48 × 48.
// react-native-web does not apply hitSlop to the DOM, so the icons that live
// inside a field or a cell (RQ-ST17) are listed apart and measured on their
// touchSlop in the unit test instead.
const minimum = 48;
const insideField = /^(Limpiar|Quitar fecha|Cancelar la corrección del saco|Anular saco|Editar o cambiar variedad|Cambiar calidad y procedencia)/;
const shots = process.env.E2E_SHOTS_DIR;

type Measured = { label: string; width: number; height: number };

async function measure(page: Page) {
  return page.evaluate(() => {
    const selector = '[role="button"], [role="radio"], [role="tab"], [role="checkbox"], [role="switch"], button, input, textarea, a[href]';
    const out: { label: string; width: number; height: number }[] = [];
    for (const element of Array.from(document.querySelectorAll<HTMLElement>(selector))) {
      const box = element.getBoundingClientRect();
      const style = window.getComputedStyle(element);
      if (box.width === 0 || box.height === 0 || style.visibility === 'hidden' || style.display === 'none') continue;
      if (element.closest('[aria-hidden="true"]')) continue;
      const label = (element.getAttribute('aria-label') ?? element.textContent ?? element.getAttribute('placeholder') ?? '').trim().replace(/\s+/g, ' ').slice(0, 60);
      out.push({ height: Math.round(box.height), label, width: Math.round(box.width) });
    }
    return out;
  });
}

async function check(page: Page, screen: string) {
  await page.waitForLoadState('networkidle');
  if (shots) await page.screenshot({ path: `${shots}/${screen}.png` });
  const measured: Measured[] = await measure(page);
  expect(measured.length, `${screen}: hay controles que medir`).toBeGreaterThan(0);
  const small = measured.filter((item) => (item.width < minimum || item.height < minimum) && !insideField.test(item.label));
  expect(small, `${screen}: controles de menos de ${minimum} px`).toEqual([]);
}

test.describe('objetivos táctiles de 48 px', () => {
  test('acceso', async ({ browser }) => {
    const context = await browser.newContext({ storageState: undefined, viewport: { height: 800, width: 1280 } });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.getByRole('textbox', { name: 'Usuario', exact: true })).toBeVisible();
    await check(page, 'acceso');
    await context.close();
  });

  for (const [screen, route] of [
    ['menu', '/home'],
    ['compra', '/purchase-flow'],
    ['venta', '/sale-flow'],
    ['ver-compras', '/purchase-history'],
    ['deudas', '/debts'],
    ['carros', '/logistics'],
    ['reportes', '/reports'],
  ] as const) {
    test(screen, async ({ page }) => {
      await page.goto(route);
      await check(page, screen);
    });
  }
});
