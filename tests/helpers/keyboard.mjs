import assert from 'node:assert/strict';

export async function enterFirefoxScroller(page) {
  if (page.context().browser().browserType().name() !== 'firefox') return;
  // Firefox exposes overflow scrollers to the keyboard without an explicit
  // tabindex. Preserve that native affordance before asserting link order.
  await page.keyboard.press('Tab');
  assert(await page.evaluate(() => {
    const element = document.activeElement;
    return element.tagName === 'DIV'
      && !element.hasAttribute('tabindex')
      && element.scrollHeight > element.clientHeight
      && getComputedStyle(element).overflowY === 'auto';
  }), 'Firefox retains its native keyboard-focusable scroll container');
}
