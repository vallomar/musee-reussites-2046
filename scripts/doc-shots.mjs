// Captures pour le README et le PDF : on rejoue la vraie démo dans Chrome.
// Les requêtes vers l'adresse publique sont servies par le serveur local (npm run dev),
// pour que les URL affichées soient celles du site en ligne.
// Usage : node scripts/doc-shots.mjs [http://localhost:5173]
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const local = process.argv[2] ?? 'http://localhost:5173';
const PUBLIC = 'https://musee-reussites-2046.vercel.app';
const out = 'docs/screenshots';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] });

async function context(opts) {
  const ctx = await browser.newContext({ deviceScaleFactor: 2, colorScheme: 'dark', ...opts });
  await ctx.route(`${PUBLIC}/**`, async (route) => {
    const req = route.request();
    const url = req.url().replace(PUBLIC, local);
    const headers = { ...req.headers(), host: new URL(local).host };
    delete headers.origin;
    const res = await fetch(url, { method: req.method(), headers, body: req.postDataBuffer() ?? undefined });
    const h = Object.fromEntries(res.headers.entries());
    delete h['content-encoding'];
    await route.fulfill({ status: res.status, headers: h, body: Buffer.from(await res.arrayBuffer()) });
  });
  return ctx;
}

await fetch(`${local}/api/site`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'reset' }) });

const ctx = await context({ viewport: { width: 1360, height: 900 } });
const page = await ctx.newPage();
await page.goto(`${PUBLIC}/mcp`);
await page.addStyleTag({ content: '.site-header{position:static!important}.counter-card{position:static!important}' });
await page.waitForTimeout(1200);
await page.screenshot({ path: `${out}/mcp-1-hero.png` });
await page.getByRole('button', { name: /Lancer la démo/ }).click();
await page.getByRole('button', { name: 'Confirmer' }).waitFor({ timeout: 30000 });
await page.locator('.c-demo').screenshot({ path: `${out}/mcp-2-confirmation.png` });
await page.getByRole('button', { name: 'Confirmer' }).click();
await page.getByText(/C’est réservé/).waitFor({ timeout: 30000 });
await page.waitForTimeout(2500);
await page.locator('.c-demo').screenshot({ path: `${out}/mcp-3-reservation.png` });
await page.getByRole('button', { name: /Lire l’œuvre piégée/ }).click();
await page.waitForTimeout(2500);
await page.locator('.terminal').screenshot({ path: `${out}/mcp-4-journal.png` });
await page.locator('.trap').screenshot({ path: `${out}/mcp-5-injection.png` });
await page.locator('.tools-grid').scrollIntoViewIfNeeded();
await page.waitForTimeout(2500);
await page.locator('.tools-grid').screenshot({ path: `${out}/mcp-6-outils.png` });

const p2 = await ctx.newPage();
await p2.goto(`${PUBLIC}/reservations`);
await p2.waitForTimeout(1800);
await p2.locator('#S-2030-SAM-14').screenshot({ path: `${out}/mcp-7-site-a-jour.png` });
await p2.goto(`${PUBLIC}/`);
await p2.waitForTimeout(1200);
await p2.screenshot({ path: `${out}/site-accueil.png` });

const m = await context({ viewport: { width: 390, height: 844 }, isMobile: true });
const mp = await m.newPage();
await mp.goto(`${PUBLIC}/mcp`);
await mp.waitForTimeout(1500);
await mp.screenshot({ path: `${out}/mcp-mobile.png` });

const light = await context({ viewport: { width: 1360, height: 900 }, colorScheme: 'light' });
const lp = await light.newPage();
await lp.goto(`${PUBLIC}/reservations/S-2030-SAM-14/verifier`);
await lp.waitForTimeout(1200);
await lp.screenshot({ path: `${out}/site-data-detective-clair.png` });

await browser.close();
console.log('ok');
