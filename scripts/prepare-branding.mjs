// Run after prepare-web-assets.py with Playwright Chromium installed.
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(new URL('./social-preview.html', import.meta.url).href);
  await page.evaluate(async () => {
    await document.querySelector('img').decode();
    await document.fonts.ready;
    if ([...document.fonts].some((font) => font.status !== 'loaded')) {
      throw new Error('Missing Inter fonts');
    }
  });
  await page.screenshot({
    path: fileURLToPath(new URL('../public/social-preview.png', import.meta.url)),
  });

  // Expo builds the multi-size favicon.ico from this 48px web icon.
  await page.evaluate(() => {
    document.body.innerHTML = '<div>JT.</div>';
    document.body.style.cssText = 'padding:0;background:transparent';
    document.querySelector('div').style.cssText = `
      width:48px; height:48px; border-radius:10px; background:#2545ce;
      color:white; font:600 30px/48px Inter; letter-spacing:-0.08em;
      text-align:center; padding-right:2px; box-sizing:border-box;
    `;
  });
  await page.locator('div').screenshot({
    omitBackground: true,
    path: fileURLToPath(new URL('../assets/images/favicon.png', import.meta.url)),
  });
} finally {
  await browser.close();
}
