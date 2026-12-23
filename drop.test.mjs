import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';

const { chromium } = await import(process.env.DROP_CHECK_PLAYWRIGHT
  ? pathToFileURL(process.env.DROP_CHECK_PLAYWRIGHT).href
  : 'playwright');
const order = ['1.png','2.png','3.png','10.png','11.png'];
const fixtures = [
  ['exact', order, order, 'Exact match.'],
  ['cyclic', order, ['3.png','10.png','11.png','1.png','2.png'], /cyclic rotation/],
  ['lexical', order, ['1.png','10.png','11.png','2.png','3.png'], /position 2/],
  ['subset', order, ['1.png','2.png'], /position 3/],
  ['duplicates', ['a','b','a','c'], ['a','c','a','b'], /cyclic rotation/],
  ['blank expected', [], ['1.png'], /Order captured/],
  ['empty drop', order, [], /No files dropped yet/],
  ['names remain literal', ['<tag>',' x '], ['<tag>',' x '], 'Exact match.'],
];

test('Offline drop target receives and compares file names', async t => {
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.DROP_CHECK_BROWSER ? { channel: process.env.DROP_CHECK_BROWSER } : {}),
  });
  t.after(() => browser.close());
  for (const [name, wanted, seen, status] of fixtures) {
    await t.test(name, async () => {
      const page = await browser.newPage();
      try {
        await page.goto(new URL('./index.html', import.meta.url).href);
        await page.locator('#expected').fill(wanted.join('\n'));
        await page.locator('#drop').evaluate((el, names) => {
          const dataTransfer = new DataTransfer();
          names.forEach(x => dataTransfer.items.add(new File([], x)));
          el.dispatchEvent(new DragEvent('drop', { dataTransfer, bubbles: true, cancelable: true }));
        }, seen);
        assert.deepEqual(await page.locator('#received li').allTextContents(), seen);
        const actual = await page.locator('#status').textContent();
        if (typeof status === 'string') assert.equal(actual, status);
        else assert.match(actual, status);
      } finally {
        await page.close();
      }
    });
  }
});
