import type { Page } from '@playwright/test';

// Before sending a queued operation the app asks the server whether it already
// has it; «not yet» is a 404 and is the normal answer for a new one.
const normal = [/^GET \/api\/v1\/operations\/[0-9a-f-]+ 404$/];

/** Collects script errors and API calls that fail while a test uses the page. */
export function watchFailures(page: Page, expected: RegExp[] = []) {
  const failures: string[] = [];
  const add = (text: string) => {
    if (![...normal, ...expected].some((pattern) => pattern.test(text))) failures.push(text);
  };
  page.on('pageerror', (error) => add(`script: ${error.message}`));
  page.on('response', (response) => {
    if (response.url().includes('/api/v1/') && response.status() >= 400)
      add(`${response.request().method()} ${new URL(response.url()).pathname} ${response.status()}`);
  });
  page.on('requestfailed', (request) => {
    if (request.url().includes('/api/v1/') && request.failure()?.errorText !== 'net::ERR_ABORTED')
      add(`sin respuesta: ${new URL(request.url()).pathname} ${request.failure()?.errorText}`);
  });
  return failures;
}
