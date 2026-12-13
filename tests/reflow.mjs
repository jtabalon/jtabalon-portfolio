import assert from 'node:assert/strict';
import { chromium, firefox, webkit } from 'playwright';
import { serveExport } from './helpers/serve-export.mjs';
import { enterFirefoxScroller } from './helpers/keyboard.mjs';

const engine = process.env.NAVIGATION_BROWSER ?? 'chromium';
const browserType = { chromium, firefox, webkit }[engine];
assert(browserType, 'NAVIGATION_BROWSER must be chromium, firefox, or webkit');
const server = serveExport();
let browser;

try {
  browser = await browserType.launch();
  const touch = await browser.newPage({ hasTouch: true, viewport: { width: 390, height: 844 } });
  try {
    await touch.goto(server.url.href, { waitUntil: 'networkidle' });
    const work = touch.getByRole('navigation').getByRole('link', { name: 'Work' });
    const background = () => work.evaluate(el => getComputedStyle(el).backgroundColor);
    const resting = await background();
    // Hit the new padding, outside the original 32px target.
    await work.tap({ position: { x: 20, y: 3 } });
    await touch.waitForURL('**/#work', { timeout: 5000 });
    await touch.waitForFunction(() => document.activeElement === document.querySelector('#work h2'),
      undefined, { timeout: 5000 });
    await work.evaluate(el => Promise.all(el.getAnimations().map(animation => animation.finished)));
    assert.equal(await background(), resting, 'Touch navigation must not leave a pressed highlight');
    console.log(`PASS touch-navigation-${engine}`);
  } finally {
    await touch.close();
  }

  for (const width of [320, 390]) {
    for (const scale of [1, 2]) {
      const name = `reflow-${engine}-${width}-${scale * 100}pct`;
      const page = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: 'reduce' });
      page.setDefaultTimeout(5000);
      page.setDefaultNavigationTimeout(10000);
      const applicationErrors = [];
      page.on('pageerror', error => applicationErrors.push(error.message));
      try {
        await page.goto(server.url.href, { waitUntil: 'networkidle' });
        assert.equal(await page.evaluate(() => document.fonts.status), 'loaded');
        if (scale === 2) {
          // Enlarge all rendered text while retaining viewport and spacing. This
          // simulates text reflow; it is not genuine browser zoom or a WCAG audit.
          await page.evaluate(() => {
            const nodes = [...document.body.querySelectorAll('*')].filter(element =>
              !['SCRIPT', 'STYLE'].includes(element.tagName) && [...element.childNodes].some(node =>
                node.nodeType === Node.TEXT_NODE && node.textContent.trim()));
            const sizes = nodes.map(element => ({ element,
              size: parseFloat(getComputedStyle(element).fontSize),
              line: parseFloat(getComputedStyle(element).lineHeight) }));
            for (const { element, size, line } of sizes) {
              element.style.fontSize = `${size * 2}px`;
              if (Number.isFinite(line)) element.style.lineHeight = `${line * 2}px`;
            }
          });
        }

        // The document's scrollWidth alone misses text clipped inside the native
        // scroll container. Measure actual text fragments and visible link boxes.
        const issues = await page.evaluate(() => {
          const errors = [];
          // The homepage uses opaque sRGB text on solid surfaces.
          const luminance = color => {
            const [r, g, b] = color.match(/\d+/g).map(value => {
              const channel = Number(value) / 255;
              return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
            });
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
          };
          const checkContrast = (element, label) => {
            let surface = element;
            while (surface && getComputedStyle(surface).backgroundColor === 'rgba(0, 0, 0, 0)') {
              surface = surface.parentElement;
            }
            const color = getComputedStyle(element).color;
            const background = surface && getComputedStyle(surface).backgroundColor;
            if (!color.startsWith('rgb(') || !background?.startsWith('rgb(')) {
              errors.push(`${label}: unsupported contrast pair ${color} on ${background}`);
              return;
            }
            const a = luminance(color);
            const b = luminance(background);
            const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
            if (ratio < 4.5) errors.push(`${label}: text contrast ${ratio.toFixed(2)}:1`);
          };
          const check = (bounds, element, label) => {
            if (bounds.width <= 0 || bounds.height <= 0 || !element.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) {
              errors.push(`${label} has no visible layout`);
            }
            if (bounds.left < -1 || bounds.right > innerWidth + 1) {
              errors.push(`${label} outside viewport: ${bounds.left}..${bounds.right}`);
            }
            for (let ancestor = element.parentElement; ancestor; ancestor = ancestor.parentElement) {
              if (!['hidden', 'clip', 'auto', 'scroll'].includes(getComputedStyle(ancestor).overflowX)) continue;
              const container = ancestor.getBoundingClientRect();
              if (bounds.left < container.left - 1 || bounds.right > container.right + 1) {
                errors.push(`${label} clipped by scroll container: ${bounds.left}..${bounds.right}`);
                break;
              }
            }
          };
          for (const element of document.body.querySelectorAll('*')) {
            if (['SCRIPT', 'STYLE'].includes(element.tagName)) continue;
            for (const node of element.childNodes) {
              if (node.nodeType !== Node.TEXT_NODE || !node.textContent.trim()) continue;
              checkContrast(element, node.textContent.trim());
              const range = document.createRange();
              range.selectNodeContents(node);
              for (const bounds of range.getClientRects()) check(bounds, element, node.textContent.trim());
            }
          }
          for (const link of document.querySelectorAll('a')) {
            const rect = link.getBoundingClientRect();
            const label = link.textContent.trim();
            check(rect, link, label);
            if (rect.width < 44 || rect.height < 44) {
              errors.push(`${label}: target is only ${rect.width} × ${rect.height}`);
            }
          }
          return errors;
        });
        assert.deepEqual(issues, [], `${name}: text contrast and horizontal fit`);

        const navigation = page.getByRole('navigation');
        const tabTo = async link => {
          const indicator = () => link.evaluate(element => {
            const style = getComputedStyle(element);
            return [style.boxShadow, style.outlineStyle === 'none' || style.outlineColor === 'rgba(0, 0, 0, 0)'
              ? 'none' : style.outline];
          });
          const before = await indicator();
          await page.keyboard.press('Tab');
          const label = await link.innerText();
          assert(await link.evaluate(element => element === document.activeElement),
            `${name}: Tab reaches ${label}`);
          const focused = await indicator();
          assert(focused.some((value, i) => value !== 'none' && value !== before[i]),
            `${name}: ${label} gains a keyboard focus indicator`);
        };
        await enterFirefoxScroller(page);
        for (const [label, id] of [['Work', 'work'], ['About', 'about'], ['Contact', 'contact']]) {
          const link = navigation.getByRole('link', { name: label, exact: true });
          assert.equal(await link.getAttribute('href'), `/#${id}`);
          await tabTo(link);
          await link.click({ trial: true });
        }
        const emails = page.getByRole('link', { name: 'Email me', exact: true });
        assert.equal(await emails.count(), 2, `${name}: both email actions remain available`);
        await tabTo(emails.first());
        const headerCount = await navigation.getByRole('link').count();
        const links = await page.getByRole('link').all();
        for (const link of links.slice(headerCount + 1)) await tabTo(link);
        for (const email of await emails.all()) {
          assert.equal(await email.getAttribute('href'), 'mailto:joseph@tabalon.io');
          assert.notEqual(await email.evaluate(element => getComputedStyle(element).backgroundColor), 'rgba(0, 0, 0, 0)', `${name}: Email me retains its filled surface`);
          await email.click({ trial: true });
        }
        const linkedIn = page.getByRole('link', { name: 'LinkedIn', exact: true });
        assert.equal(await linkedIn.getAttribute('href'), 'https://www.linkedin.com/in/josephtabalonjr');
        assert.equal(await linkedIn.evaluate(element => getComputedStyle(element).backgroundColor), 'rgba(0, 0, 0, 0)', `${name}: LinkedIn remains subordinate to Email me`);
        await linkedIn.click({ trial: true });
        assert.deepEqual(applicationErrors, [], `${name}: reflow must not throw application errors`);
        console.log(`PASS ${name}`);
      } finally {
        await page.close();
      }
    }
  }
} finally {
  await browser?.close();
  server.stop(true);
}
