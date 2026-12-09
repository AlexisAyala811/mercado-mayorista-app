import { test, type Page } from '@playwright/test';

/**
 * Signs in through the screen. The server admits five sign-ins per minute and
 * address and the limit stays on in the tests: when a run reaches it, they wait
 * for the window to pass and send the form once more.
 */
export async function signIn(page: Page, username: string, password: string) {
  await page.goto('/');
  await page.getByRole('textbox', { name: 'Usuario', exact: true }).fill(username);
  await page.getByRole('textbox', { name: 'Contraseña', exact: true }).fill(password);
  const submit = page.getByRole('button', { name: 'Iniciar sesión' });
  await submit.click();
  const limited = page.getByText('Se alcanzó el límite de intentos.');
  await limited.waitFor({ state: 'visible', timeout: 3000 }).catch(() => undefined);
  if (!(await limited.isVisible())) return;
  test.setTimeout(150_000);
  await page.waitForTimeout(61_000);
  await submit.click();
}
