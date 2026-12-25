import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { createServer } from 'vite';
import { chromium } from 'playwright';

let server;
let browser;
let baseURL;
const shots = process.env.MOTION_SCREENSHOTS;

before(async () => {
  server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
  await server.listen();
  baseURL = `http://127.0.0.1:${server.httpServer.address().port}`;
  const executablePath = process.env.PLAYWRIGHT_EXECUTABLE_PATH ||
    ['/usr/bin/brave', '/usr/bin/chromium', '/usr/bin/google-chrome'].find(existsSync);
  browser = await chromium.launch({
    executablePath,
    headless: true,
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
  });
  if (shots) await mkdir(shots, { recursive: true });
});

after(async () => {
  await browser?.close();
  await server?.close();
});

async function visit(t, options = {}, { seen = false, hash = '', delayThree = false, noWebGL = false } = {}) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options });
  t.after(() => context.close());
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  t.after(() => assert.deepEqual(errors, [], 'no uncaught browser errors'));
  await page.route('https://fonts.googleapis.com/**', route => route.fulfill({ contentType: 'text/css', body: '' }));
  if (seen) await page.addInitScript(() => sessionStorage.setItem('rizi-gacha-intro-seen', '1'));
  if (noWebGL) await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type.includes('webgl') ? null : getContext.call(this, type, ...args);
    };
  });
  if (delayThree) await page.route(/three(?:[._-].*)?\.js(?:\?|$)/, async route => {
    await new Promise(resolve => setTimeout(resolve, 3500));
    try { await route.continue(); } catch {}
  });
  await page.goto(baseURL + '/' + hash, { waitUntil: 'domcontentloaded' });
  return page;
}

async function closed(page) {
  await page.waitForFunction(() => !document.querySelector('#gacha-intro').open);
  assert.equal(await page.locator('.page').evaluate(element => element.inert), false);
}

async function replay(page) {
  await page.locator('#open-settings').click();
  await page.locator('#replay-gacha').click();
  assert.equal(await page.locator('#settings').evaluate(element => element.open), false);
  assert.equal(await page.locator('#gacha-intro').evaluate(element => element.open), true);
}

async function screenshot(page, name) {
  if (shots) await page.screenshot({ path: `${shots}/${name}.png` });
}

test('first summon reveals a readable result before automatic cleanup and never repeats on reload', async t => {
  const page = await visit(t);
  await page.waitForFunction(() => document.querySelector('#gacha-intro').open);
  assert.equal(await page.locator(':focus').getAttribute('id'), 'skip-gacha');
  await page.waitForFunction(() => {
    const dialog = document.querySelector('#gacha-intro');
    return dialog.classList.contains('is-revealed') && !dialog.classList.contains('is-handoff') &&
      Number(getComputedStyle(dialog.querySelector('.gacha-card')).opacity) > .99 &&
      Number(getComputedStyle(dialog.querySelector('.gacha-result-copy')).opacity) > .99;
  });
  const layout = await page.evaluate(() => {
    const card = document.querySelector('.gacha-card').getBoundingClientRect();
    const copy = document.querySelector('.gacha-result-copy').getBoundingClientRect();
    return {
      overlap: card.left < copy.right && card.right > copy.left && card.top < copy.bottom && card.bottom > copy.top,
      withinViewport: card.top >= 0 && card.bottom <= innerHeight && copy.bottom <= innerHeight,
    };
  });
  assert.equal(layout.overlap, false, 'result copy must not cover the portrait');
  assert.equal(layout.withinViewport, true);
  await screenshot(page, 'summon-desktop');
  await closed(page);
  assert.equal(await page.locator(':focus').getAttribute('id'), 'heading');
  assert.equal(await page.locator('#gacha-canvas').evaluate(canvas => canvas.width <= 1), true, 'release full-size canvas');
  await page.reload({ waitUntil: 'domcontentloaded' });
  assert.equal(await page.locator('#gacha-intro').evaluate(element => element.open), false);
});

test('skip, Escape, keyboard replay and repeated replay restore the right focus', async t => {
  const page = await visit(t);
  await page.locator('#skip-gacha').click();
  await closed(page);
  assert.equal(await page.locator(':focus').getAttribute('id'), 'heading');
  await replay(page);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  assert.equal(await page.locator(':focus').getAttribute('id'), 'skip-gacha');
  await page.keyboard.press('Escape');
  await closed(page);
  assert.equal(await page.locator(':focus').getAttribute('id'), 'open-settings');
  await page.keyboard.press('Enter');
  await page.locator('#replay-gacha').focus();
  await page.keyboard.press('Enter');
  await page.locator('#skip-gacha').click();
  await closed(page);
  assert.equal(await page.locator(':focus').getAttribute('id'), 'open-settings');
});

test('a slow Three.js import cannot hold the modal open', async t => {
  const page = await visit(t, {}, { delayThree: true });
  await page.waitForFunction(() => document.querySelector('#gacha-intro').open);
  await page.waitForFunction(() => !document.querySelector('#gacha-intro').open, null, { timeout: 3300 });
  assert.equal(await page.locator('.page').evaluate(element => element.inert), false);
});

test('reduced motion bypasses summon, skips WebGL, and uses the static project layout', async t => {
  const page = await visit(t, { reducedMotion: 'reduce' });
  await page.waitForFunction(() => document.querySelector('#toggle-idle').disabled);
  assert.equal(await page.locator('#gacha-intro').evaluate(element => element.open), false);
  assert.equal(await page.locator('#gacha-canvas').evaluate(canvas => canvas.width <= 1), true);
  assert.equal(await page.locator('.project-sheet').evaluate(element => getComputedStyle(element).position), 'static');
  await screenshot(page, 'reduced-motion');
});

test('WebGL failure and enabling reduced motion mid-summon both leave the page usable', async t => {
  const page = await visit(t, {}, { noWebGL: true });
  await page.waitForFunction(() => document.querySelector('#gacha-intro').classList.contains('gacha-fallback'));
  await page.locator('#skip-gacha').click();
  await closed(page);
  await replay(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await closed(page);
  assert.equal(await page.locator('#toggle-idle').isDisabled(), true);
});

test('returning from the page cache leaves replay usable', async t => {
  const page = await visit(t);
  await page.locator('#skip-gacha').click();
  await closed(page);
  await page.evaluate(() => {
    dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
    dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
  });
  await replay(page);
  await page.locator('#skip-gacha').click();
  await closed(page);
});

async function sceneAt(page, progress) {
  await page.evaluate(progress => {
    const scene = document.querySelector('.project-scene');
    const travel = scene.offsetHeight - innerHeight + 48;
    window.scrollTo({ top: scene.getBoundingClientRect().top + scrollY - 24 + travel * progress, behavior: 'instant' });
  }, progress);
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  return page.locator('.project-preview').evaluate(element => {
    const box = element.getBoundingClientRect();
    return { left: box.left, width: box.width, top: box.top };
  });
}

test('desktop project panels morph with native scroll, reverse, and settle for keyboard focus', async t => {
  const page = await visit(t, {}, { seen: true });
  await page.locator('.project-scene').waitFor();
  const start = await sceneAt(page, 0);
  await screenshot(page, 'project-morph-start');
  const end = await sceneAt(page, .95);
  assert.ok(start.width - end.width > 150, 'screenshot panel should contract to reveal project information');
  assert.ok(end.left - start.left > 150, 'panels must share a moving edge');
  await screenshot(page, 'project-morph-end');
  const reversed = await sceneAt(page, 0);
  assert.ok(Math.abs(reversed.width - start.width) < 5, 'reverse scroll restores initial crop');
  const scrollBefore = await page.evaluate(() => scrollY);
  await page.mouse.wheel(0, 180);
  await page.waitForFunction(y => scrollY > y, scrollBefore);
  await page.keyboard.press('PageDown');
  await page.waitForFunction(y => scrollY > y + 200, scrollBefore);
  await sceneAt(page, 0);
  await page.locator('.project-feature-copy .project-actions a').first().focus();
  assert.equal(await page.locator('.project-preview').evaluate(element => getComputedStyle(element).animationName), 'none');
  assert.equal(await page.locator('.project-feature-copy').evaluate(element => Number(getComputedStyle(element).opacity)), 1);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
});

test('mobile and short landscape stay in normal flow with usable summon controls', async t => {
  for (const viewport of [{ width: 390, height: 844 }, { width: 844, height: 390 }]) {
    const page = await visit(t, { viewport });
    await page.waitForFunction(() => document.querySelector('#gacha-intro').open);
    const button = await page.locator('#skip-gacha').boundingBox();
    assert.ok(button.height >= 44 && button.width >= 44);
    await page.locator('#skip-gacha').click();
    await closed(page);
    assert.equal(await page.locator('.project-sheet').evaluate(element => getComputedStyle(element).position), 'static');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await screenshot(page, `hero-${viewport.width}`);
  }
});

test('themes, deep links and no-JavaScript fallback preserve project content', async t => {
  const page = await visit(t, {}, { hash: '#proyek' });
  assert.equal(await page.locator('#gacha-intro').evaluate(element => element.open), false);
  await page.locator('#open-settings').click();
  await page.locator('#theme-select').selectOption('light');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
  await sceneAt(page, .95);
  await screenshot(page, 'project-light');
  await page.locator('a[href="#kontak"]').click();
  await page.waitForFunction(() => Math.abs(document.querySelector('#kontak').getBoundingClientRect().top) < 80);
  const fallback = await visit(t, { javaScriptEnabled: false }, { seen: true });
  assert.equal(await fallback.locator('.project-sheet').evaluate(element => getComputedStyle(element).position), 'static');
  assert.equal(await fallback.getByRole('link', { name: 'Buka demo Agri-Sort AI', exact: true }).getAttribute('href'), 'https://steampreneur-agri-sort-ai.vercel.app');
});
