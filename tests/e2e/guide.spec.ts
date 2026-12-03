import { expect, test, type Page } from '@playwright/test';

async function waitOfflineReady(page: Page) {
  await page.goto('/assistant');
  await expect(page.getByTestId('offline-badge')).toContainText(/Prêt hors ligne|Ready offline|جاهز/, { timeout: 30_000 });
}

async function ask(page: Page, q: string) {
  const n = await page.getByTestId('answer').count();
  await page.locator('#guide-q').fill(q);
  await page.locator('#guide-q').press('Enter');
  await expect(page.getByTestId('answer')).toHaveCount(n + 1);
  return page.getByTestId('answer').nth(n);
}

test('le guide répond hors ligne après une première visite', async ({ page, context }) => {
  await waitOfflineReady(page);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByTestId('net-badge')).toContainText(/Hors ligne|Offline/);
  const a = await ask(page, "Quelles œuvres parlent de l'eau potable ?");
  await expect(a.locator('[data-source]').first()).toBeVisible();
  await expect(a).toContainText(/eau|rosée/i);
  const b = await ask(page, 'Où réserver une visite guidée ?');
  await expect(b).toContainText('Réservation indisponible hors ligne');
  // une autre page du musée s'ouvre aussi hors ligne
  await page.goto('/salles');
  await expect(page.locator('h1')).toBeVisible();
  await context.setOffline(false);
});

test('une question hors sujet reçoit le message d’incertitude', async ({ page }) => {
  await page.goto('/assistant');
  const a = await ask(page, 'Quel temps fera-t-il demain à Rosso ?');
  await expect(a).toHaveAttribute('data-confidence', 'low');
  await expect(a).toContainText('Je ne suis pas sûr');
});

test('une question en arabe reçoit une réponse en arabe (RTL)', async ({ page }) => {
  await page.goto('/assistant');
  const a = await ask(page, 'ما المعروضات التي تتحدث عن ماء الشرب؟');
  await expect(a).toHaveAttribute('lang', 'ar');
  await expect(a).toHaveAttribute('dir', 'rtl');
  await expect(a.locator('.guide-intro')).toContainText(/[؀-ۿ]/);
});

test('les pages existantes répondent toujours (200)', async ({ request }) => {
  for (const path of ['/', '/mcp', '/reservations', '/reservations/S-2030-SAM-14/verifier', '/assistant', '/kb/index.json', '/sw.js']) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(200);
  }
});
