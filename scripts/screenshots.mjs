// Captures d'écran (bureau + mobile, sombre + clair) avec le Chrome du système.
// Usage : node scripts/screenshots.mjs [baseUrl] [outDir] [pages...]
import { chromium } from '@playwright/test';
const base = process.argv[2] ?? 'http://localhost:5173';
const out = process.argv[3] ?? '.shots';
const pages = process.argv.slice(4).length ? process.argv.slice(4) : ['/', '/mcp', '/reservations', '/reservations/S-2030-SAM-14/verifier'];
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const variants = [
  { name: 'desktop', viewport: { width: 1440, height: 900 }, scheme: 'dark' },
  { name: 'mobile', viewport: { width: 360, height: 780 }, scheme: 'dark', isMobile: true, deviceScaleFactor: 2 },
  { name: 'light', viewport: { width: 1440, height: 900 }, scheme: 'light' },
];
for (const v of variants) {
  const ctx = await browser.newContext({ viewport: v.viewport, colorScheme: v.scheme, isMobile: v.isMobile, deviceScaleFactor: v.deviceScaleFactor ?? 1, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  for (const p of pages) {
    await page.goto(base + p, { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    const file = `${out}/${v.name}${p.replace(/\//g, '_') || '_home'}.png`;
    await page.screenshot({ path: file, fullPage: true });
    console.log(file, overflow > 0 ? `⚠ horizontal overflow ${overflow}px` : 'ok');
  }
  await ctx.close();
}
await browser.close();
