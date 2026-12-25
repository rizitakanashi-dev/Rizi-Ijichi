import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { BENTO_LAYOUTS } from '../src/bento-scroll.js';

let server;
let browser;
let baseURL;
const shots = process.env.MOTION_SCREENSHOTS;
const STAGE_NAMES = ['Tentang', 'Agri-Sort AI', 'Rexizo & Absensi', 'AT Frontend & Rencana', 'Kontak'];
const TRANSITIONS = [
  { exit: 'left', enter: 'right' },
  { exit: 'top', enter: 'bottom' },
  { exit: 'right', enter: 'left' },
  { exit: 'top', enter: 'bottom' },
];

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

async function visit(t, options = {}, { hash = '', noWebGL = false } = {}) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options });
  t.after(() => context.close());
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  t.after(() => assert.deepEqual(errors, [], 'no uncaught browser errors'));
  await page.route('https://fonts.googleapis.com/**', route => route.fulfill({ contentType: 'text/css', body: '' }));
  if (noWebGL) await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type.includes('webgl') ? null : getContext.call(this, type, ...args);
    };
  });
  await page.goto(baseURL + '/' + hash, { waitUntil: 'domcontentloaded' });
  return page;
}

async function nextFrames(page) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

async function waitForScrollSettled(page) {
  await page.waitForFunction(() => new Promise(resolve => {
    let last = scrollY;
    let stable = 0;
    const check = () => {
      if (Math.abs(scrollY - last) < .5) stable += 1;
      else {
        last = scrollY;
        stable = 0;
      }
      if (stable >= 6) resolve(true);
      else requestAnimationFrame(check);
    };
    requestAnimationFrame(check);
  }), null, { timeout: 5000 });
  await nextFrames(page);
}

async function waitActive(page) {
  await page.waitForFunction(() => document.querySelector('.bento-scroll')?.classList.contains('bento-active'), null, { timeout: 5000 });
  await nextFrames(page);
}

async function scrollToProgress(page, progress) {
  await page.evaluate(progress => {
    const scroll = document.querySelector('.bento-scroll');
    const top = scroll.getBoundingClientRect().top + scrollY;
    const travel = scroll.offsetHeight - innerHeight;
    window.scrollTo({ top: top + travel * progress, behavior: 'instant' });
  }, progress);
  await nextFrames(page);
}

async function scrollToStage(page, stage) {
  await scrollToProgress(page, stage / (BENTO_LAYOUTS.length - 1));
}

async function waitForStage(page, stage, label = true) {
  await page.waitForFunction(({ stage, step }) => {
    const scroll = document.querySelector('.bento-scroll');
    const top = scroll.getBoundingClientRect().top + scrollY;
    const travel = scroll.offsetHeight - innerHeight;
    const target = top + travel * (stage / 4);
    const atStage = Math.abs(scrollY - target) < 3;
    const labelled = !step || document.querySelector('.bento-step')?.textContent === step;
    return atStage && labelled;
  }, { stage, step: label ? String(stage + 1).padStart(2, '0') : '' }, { timeout: 6000 });
  await nextFrames(page);
}

async function readBento(page) {
  return page.evaluate(() => {
    const board = document.querySelector('.bento-board');
    const boardRect = board.getBoundingClientRect();
    const progressBar = document.querySelector('.bento-progress i');
    const transform = progressBar ? getComputedStyle(progressBar).transform : 'none';
    const scale = transform && transform !== 'none' ? Number(transform.match(/matrix\(([^,]+)/)?.[1]) : null;
    const tiles = [...document.querySelectorAll('.bento-tile')].map(tile => {
      const rect = tile.getBoundingClientRect();
      const style = getComputedStyle(tile);
      return {
        key: tile.dataset.tile,
        x: rect.x,
        y: rect.y,
        w: rect.width,
        h: rect.height,
        cx: rect.x + rect.width / 2,
        cy: rect.y + rect.height / 2,
        visibility: style.visibility,
        display: style.display,
        position: style.position,
        inert: tile.inert,
        overflowX: tile.scrollWidth - tile.clientWidth,
        overflowY: tile.scrollHeight - tile.clientHeight,
      };
    });
    return {
      active: document.querySelector('.bento-scroll').classList.contains('bento-active'),
      running: document.documentElement.classList.contains('bento-running'),
      step: document.querySelector('.bento-step')?.textContent,
      name: document.querySelector('.bento-step-name')?.textContent,
      chromeDisplay: getComputedStyle(document.querySelector('.bento-chrome')).display,
      progressDisplay: getComputedStyle(document.querySelector('.bento-progress')).display,
      barScale: scale,
      board: { x: boardRect.x, y: boardRect.y, w: boardRect.width, h: boardRect.height },
      tiles,
      scrollY,
      overflow: document.documentElement.scrollWidth > innerWidth,
    };
  });
}

async function readStatic(page) {
  return page.evaluate(() => {
    const scroll = document.querySelector('.bento-scroll');
    const tiles = [...document.querySelectorAll('.bento-tile')].map(tile => {
      const rect = tile.getBoundingClientRect();
      const style = getComputedStyle(tile);
      return {
        key: tile.dataset.tile,
        w: rect.width,
        h: rect.height,
        display: style.display,
        position: style.position,
        inert: tile.inert,
        inlineWidth: tile.style.width,
        inlineHeight: tile.style.height,
        inlineTransform: tile.style.transform,
        inlineVisibility: tile.style.visibility,
        overflowX: tile.scrollWidth - tile.clientWidth,
        overflowY: tile.scrollHeight - tile.clientHeight,
      };
    });
    return {
      active: scroll.classList.contains('bento-active'),
      running: document.documentElement.classList.contains('bento-running'),
      stages: scroll.style.getPropertyValue('--bento-stages'),
      stickyPosition: getComputedStyle(document.querySelector('.bento-sticky')).position,
      boardDisplay: getComputedStyle(document.querySelector('.bento-board')).display,
      chromeDisplay: getComputedStyle(document.querySelector('.bento-chrome')).display,
      progressDisplay: getComputedStyle(document.querySelector('.bento-progress')).display,
      overflow: document.documentElement.scrollWidth > innerWidth,
      tiles,
    };
  });
}

function assertStaticLayout(state) {
  assert.equal(state.active, false, 'bento enhancement must be off');
  assert.equal(state.running, false, 'bento runtime class must be off');
  assert.equal(state.stages, '', 'wrapper height variable must be cleared');
  assert.equal(state.stickyPosition, 'relative');
  assert.equal(state.boardDisplay, 'grid');
  assert.equal(state.chromeDisplay, 'none');
  assert.equal(state.progressDisplay, 'none');
  assert.equal(state.overflow, false, 'no horizontal page overflow in static layout');
  let visible = 0;
  for (const tile of state.tiles) {
    if (tile.key === 'portrait') {
      assert.equal(tile.display, 'none', 'decorative portrait stays out of the static grid');
      continue;
    }
    visible += 1;
    assert.notEqual(tile.display, 'none', `${tile.key} is displayed in static layout`);
    assert.equal(tile.position, 'relative', `${tile.key} stays in normal flow`);
    assert.equal(tile.inlineWidth, '', `${tile.key} width is not pinned`);
    assert.equal(tile.inlineHeight, '', `${tile.key} height is not pinned`);
    assert.equal(tile.inlineTransform, '', `${tile.key} transform is not pinned`);
    assert.equal(tile.inlineVisibility, '', `${tile.key} visibility is not pinned`);
    assert.equal(tile.inert, false, `${tile.key} stays reachable`);
    assert.ok(tile.w > 0 && tile.h > 0, `${tile.key} has layout size`);
    assert.ok(tile.overflowX <= 1, `${tile.key} clips horizontally (${tile.overflowX}px)`);
    assert.ok(tile.overflowY <= 1, `${tile.key} clips vertically (${tile.overflowY}px)`);
  }
  assert.equal(visible, 12);
}

function assertBoundary(state, stage) {
  const expected = Object.keys(BENTO_LAYOUTS[stage]).sort();
  const visible = state.tiles
    .filter(tile => tile.visibility === 'visible' && tile.display !== 'none' && tile.w > 1 && tile.h > 1)
    .map(tile => tile.key)
    .sort();
  assert.deepEqual(visible, expected, `stage ${stage + 1} shows exactly its bento tiles`);
  assert.equal(state.step, String(stage + 1).padStart(2, '0'));
  assert.equal(state.name, STAGE_NAMES[stage]);
  assert.equal(state.chromeDisplay, 'flex');
  assert.equal(state.progressDisplay, 'block');
  assert.ok(state.overflow === false, 'bento board must not add horizontal page overflow');
  for (const tile of state.tiles) {
    if (expected.includes(tile.key)) {
      assert.equal(tile.inert, false, `${tile.key} must be interactive at stage ${stage + 1}`);
      assert.ok(tile.x >= state.board.x - 1, `${tile.key} inside board left`);
      assert.ok(tile.y >= state.board.y - 1, `${tile.key} inside board top`);
      assert.ok(tile.x + tile.w <= state.board.x + state.board.w + 1, `${tile.key} inside board right`);
      assert.ok(tile.y + tile.h <= state.board.y + state.board.h + 1, `${tile.key} inside board bottom`);
      assert.ok(tile.w > 80 && tile.h > 80, `${tile.key} keeps a readable size`);
      assert.ok(tile.overflowX <= 1, `${tile.key} clips horizontally by ${tile.overflowX}px at stage ${stage + 1}`);
      assert.ok(tile.overflowY <= 1, `${tile.key} clips vertically by ${tile.overflowY}px at stage ${stage + 1}`);
    } else {
      assert.equal(tile.visibility, 'hidden', `${tile.key} hidden at stage ${stage + 1}`);
      assert.equal(tile.inert, true, `${tile.key} inert at stage ${stage + 1}`);
    }
  }
  const rects = expected.map(key => state.tiles.find(tile => tile.key === key));
  for (let i = 0; i < rects.length; i += 1) {
    for (let j = i + 1; j < rects.length; j += 1) {
      const a = rects[i];
      const b = rects[j];
      const separated = a.x + a.w <= b.x + 1 || b.x + b.w <= a.x + 1 ||
        a.y + a.h <= b.y + 1 || b.y + b.h <= a.y + 1;
      assert.ok(separated, `${a.key} and ${b.key} must not overlap at stage ${stage + 1}`);
    }
  }
}

async function screenshot(page, name) {
  if (shots) await page.screenshot({ path: `${shots}/${name}.png` });
}

test('desktop shows five bento stages, progress, native wheel/key scrolling, and reverse morph', async t => {
  const page = await visit(t);
  await waitActive(page);
  assert.ok(await page.locator('.bento-scroll').evaluate(element => element.offsetHeight > innerHeight * 3));
  const boundaries = [];
  for (let stage = 0; stage < BENTO_LAYOUTS.length; stage += 1) {
    await scrollToStage(page, stage);
    const state = await readBento(page);
    assertBoundary(state, stage);
    if (stage === 0) assert.ok(Math.abs(state.barScale - .02) < .01, 'progress starts at 2%');
    if (stage === BENTO_LAYOUTS.length - 1) assert.ok(Math.abs(state.barScale - 1) < .02, 'progress ends at 100%');
    boundaries.push(state);
    await screenshot(page, `bento-stage-${stage + 1}-dark`);
  }
  for (let stage = 1; stage < boundaries.length; stage += 1) {
    assert.ok(boundaries[stage].barScale > boundaries[stage - 1].barScale, 'progress grows across stages');
  }
  const snap = await page.evaluate(() => [
    getComputedStyle(document.documentElement).scrollSnapType,
    getComputedStyle(document.body).scrollSnapType,
  ]);
  for (const value of snap) assert.ok(value === 'none' || value === '', 'no CSS scroll snapping');

  await page.evaluate(() => {
    window.__wheelPrevented = [];
    addEventListener('wheel', event => window.__wheelPrevented.push(event.defaultPrevented), { passive: true });
  });
  await scrollToStage(page, 2);
  const beforeWheel = await page.evaluate(() => scrollY);
  await page.mouse.move(720, 450);
  await page.mouse.wheel(0, 360);
  await page.waitForFunction(y => scrollY > y + 100, beforeWheel);
  await waitForScrollSettled(page);
  assert.deepEqual(await page.evaluate(() => window.__wheelPrevented), [false], 'wheel is not intercepted');

  const beforeKey = await page.evaluate(() => scrollY);
  await page.keyboard.press('PageDown');
  await page.waitForFunction(y => scrollY > y + 200, beforeKey, { timeout: 5000 });
  await waitForScrollSettled(page);
  const beforeArrow = await page.evaluate(() => scrollY);
  await page.keyboard.press('ArrowDown');
  await page.waitForFunction(y => scrollY > y, beforeArrow, { timeout: 5000 });
  await waitForScrollSettled(page);

  await scrollToStage(page, 0);
  const reversed = await readBento(page);
  assertBoundary(reversed, 0);
  for (const original of boundaries[0].tiles.filter(tile => tile.visibility === 'visible')) {
    const current = reversed.tiles.find(tile => tile.key === original.key);
    assert.ok(Math.abs(current.x - original.x) < 2 && Math.abs(current.w - original.w) < 2,
      `${original.key} restores on reverse scroll`);
    assert.ok(Math.abs(current.y - original.y) < 2 && Math.abs(current.h - original.h) < 2,
      `${original.key} restores its height on reverse scroll`);
  }
});

test('mid-morph tiles slide and shrink on opposite sides for each transition', async t => {
  const page = await visit(t);
  await waitActive(page);
  const boundaries = [];
  for (let stage = 0; stage < BENTO_LAYOUTS.length; stage += 1) {
    await scrollToStage(page, stage);
    boundaries.push(await readBento(page));
  }
  for (let index = 0; index < TRANSITIONS.length; index += 1) {
    await scrollToProgress(page, (index + .5) / (BENTO_LAYOUTS.length - 1));
    const mid = await readBento(page);
    const fromKeys = new Set(Object.keys(BENTO_LAYOUTS[index]));
    const toKeys = new Set(Object.keys(BENTO_LAYOUTS[index + 1]));
    const visible = mid.tiles.filter(tile => tile.visibility === 'visible' && tile.w > 1 && tile.h > 1);
    const exiting = visible.filter(tile => fromKeys.has(tile.key));
    const entering = visible.filter(tile => toKeys.has(tile.key));
    assert.ok(exiting.length > 0, `transition ${index + 1} keeps an outgoing tile partially on board`);
    assert.ok(entering.length > 0, `transition ${index + 1} brings an incoming tile onto the board`);
    const { exit, enter } = TRANSITIONS[index];
    for (const tile of exiting) {
      const original = boundaries[index].tiles.find(candidate => candidate.key === tile.key);
      assert.ok(tile.w < original.w && tile.h < original.h, `${tile.key} contracts while exiting`);
      if (exit === 'left') assert.ok(tile.cx < original.cx - 60, `${tile.key} exits left`);
      if (exit === 'right') assert.ok(tile.cx > original.cx + 60, `${tile.key} exits right`);
      if (exit === 'top') assert.ok(tile.cy < original.cy - 60, `${tile.key} exits upward`);
      if (exit === 'bottom') assert.ok(tile.cy > original.cy + 60, `${tile.key} exits downward`);
    }
    for (const tile of entering) {
      const target = boundaries[index + 1].tiles.find(candidate => candidate.key === tile.key);
      assert.ok(tile.w < target.w && tile.h < target.h, `${tile.key} grows while entering`);
      if (enter === 'right') assert.ok(tile.cx > target.cx + 60, `${tile.key} enters from right`);
      if (enter === 'left') assert.ok(tile.cx < target.cx - 60, `${tile.key} enters from left`);
      if (enter === 'bottom') assert.ok(tile.cy > target.cy + 60, `${tile.key} enters from bottom`);
      if (enter === 'top') assert.ok(tile.cy < target.cy - 60, `${tile.key} enters from top`);
    }
    await screenshot(page, `bento-transition-${index + 1}`);
  }
});

test('range links, hash changes, and deep links land on their bento stages and inert tiles are unreachable', async t => {
  const page = await visit(t, {}, { hash: '#proyek' });
  await waitActive(page);
  await waitForStage(page, 1);
  let state = await readBento(page);
  assertBoundary(state, 1);
  assert.equal(await page.evaluate(() => location.hash), '#proyek');
  assert.equal(await page.evaluate(() => {
    document.querySelector('#copy-discord').focus();
    return document.activeElement?.id || '';
  }), '', 'links inside hidden inert tiles cannot be focused');
  assert.equal(await page.evaluate(() => {
    const link = document.querySelector('[data-tile="agri-copy"] a');
    link.focus();
    return document.activeElement === link;
  }), true, 'links inside the visible tile stay focusable');

  await page.evaluate(() => document.querySelector('.nav a[href="#kontak"]').click());
  await waitForStage(page, 4);
  state = await readBento(page);
  assertBoundary(state, 4);
  assert.equal(await page.evaluate(() => location.hash), '#kontak');

  await page.evaluate(() => { location.hash = '#rencana'; });
  await waitForStage(page, 3);
  state = await readBento(page);
  assertBoundary(state, 3);
  assert.equal(await page.evaluate(() => location.hash), '#rencana');

  await page.evaluate(() => document.querySelector('#about-link').click());
  await waitForStage(page, 0);
  state = await readBento(page);
  assertBoundary(state, 0);
  assert.equal(await page.evaluate(() => location.hash), '#tentang');
});

test('theme, idle, and quote settings stay usable while the bento scroll is active', async t => {
  const page = await visit(t);
  await waitActive(page);
  await page.locator('#open-settings').click();
  await page.locator('#theme-select').selectOption('light');
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
  assert.equal(await page.evaluate(() => localStorage.getItem('rizi-poster-theme')), 'light');
  assert.equal(await page.locator('#toggle-idle').getAttribute('aria-pressed'), 'true');
  await page.locator('#toggle-idle').click();
  assert.equal(await page.locator('#toggle-idle').getAttribute('aria-pressed'), 'false');
  assert.equal(await page.locator('#toggle-idle').textContent(), 'Dijeda');
  assert.equal(await page.evaluate(() => localStorage.getItem('rizi-poster-idle')), 'off');
  await page.locator('#toggle-idle').click();
  assert.equal(await page.locator('#toggle-idle').textContent(), 'Aktif');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#settings').evaluate(element => element.open), false);

  await scrollToStage(page, 4);
  assertBoundary(await readBento(page), 4);
  assert.equal(await page.evaluate(() => getComputedStyle(document.body).backgroundColor), 'rgb(255, 250, 241)');
  const firstQuote = await page.locator('#quote').textContent();
  await page.locator('#quote-next').click();
  assert.equal(await page.locator('#quote-number').textContent(), '02');
  assert.notEqual(await page.locator('#quote').textContent(), firstQuote);
  assert.match(await page.locator('#quote').textContent(), /Bukan bug/);
  await page.locator('#quote-pause').click();
  assert.equal(await page.locator('#quote-pause').getAttribute('aria-pressed'), 'true');
  await screenshot(page, 'bento-stage-5-light');

  await page.reload({ waitUntil: 'domcontentloaded' });
  await waitActive(page);
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
  assert.equal(await page.locator('#toggle-idle').getAttribute('aria-pressed'), 'true');
});

test('reduced motion, mobile, short landscape, and no-JavaScript views stay static and readable', async t => {
  const reduced = await visit(t, { reducedMotion: 'reduce' });
  await reduced.waitForFunction(() => document.querySelector('#toggle-idle')?.disabled);
  assert.equal(await reduced.locator('#toggle-idle').textContent(), 'Mengikuti perangkat');
  assertStaticLayout(await readStatic(reduced));
  assert.equal(await reduced.locator('#vanta-halo canvas').count(), 0);
  await screenshot(reduced, 'bento-reduced-motion');

  for (const viewport of [{ width: 390, height: 844 }, { width: 844, height: 390 }, { width: 1280, height: 600 }]) {
    const page = await visit(t, { viewport });
    await page.waitForFunction(() => document.documentElement.classList.contains('motion-ready'));
    assertStaticLayout(await readStatic(page));
    const before = await page.evaluate(() => scrollY);
    await page.mouse.move(viewport.width / 2, viewport.height / 2);
    await page.mouse.wheel(0, 260);
    await page.waitForFunction(y => scrollY > y, before);
    await screenshot(page, `bento-static-${viewport.width}x${viewport.height}`);
  }

  const nojs = await visit(t, { javaScriptEnabled: false });
  // Vite dev injects CSS through JavaScript; the production build links the stylesheet.
  assert.equal(await nojs.locator('.bento-scroll').evaluate(element => element.classList.contains('bento-active')), false);
  assert.equal(await nojs.locator('.bento-tile').count(), 13);
  assert.equal(await nojs.locator('.bento-tile').evaluateAll(tiles => tiles.every(tile =>
    !tile.style.width && !tile.style.height && !tile.style.transform && !tile.style.visibility && !tile.inert
  )), true);
  assert.equal(await nojs.locator('a[href="https://steampreneur-agri-sort-ai.vercel.app"]').textContent(), 'Buka demo Agri-Sort AI');
  assert.equal(await nojs.locator('a[href="https://at-frontend-opal.vercel.app"]').textContent(), 'Buka demo AT Frontend');
  assert.match(await nojs.locator('body').innerText(), /Kenal lebih dekat/);
  assert.match(await nojs.locator('body').innerText(), /Sedikit kode/);
  await screenshot(nojs, 'bento-nojs');
});

test('reduced motion toggles and viewport resizes cleanly disable and restore the bento board', async t => {
  const page = await visit(t);
  await waitActive(page);
  await scrollToStage(page, 2);
  assertBoundary(await readBento(page), 2);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForFunction(() => !document.querySelector('.bento-scroll').classList.contains('bento-active'));
  const reduced = await readStatic(page);
  assertStaticLayout(reduced);
  for (const tile of reduced.tiles) {
    if (tile.key === 'portrait') continue;
    assert.ok(tile.w > 0 && tile.h > 0, `${tile.key} is restored into normal flow`);
  }

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await waitActive(page);
  await scrollToStage(page, 2);
  assertBoundary(await readBento(page), 2);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForFunction(() => !document.querySelector('.bento-scroll').classList.contains('bento-active'));
  assertStaticLayout(await readStatic(page));

  await page.setViewportSize({ width: 1440, height: 900 });
  await waitActive(page);
  await scrollToStage(page, 1);
  assertBoundary(await readBento(page), 1);
});

test('WebGL failure and pageshow restore keep the bento scroll usable', async t => {
  const page = await visit(t, {}, { noWebGL: true });
  await waitActive(page);
  await page.waitForFunction(() => document.querySelector('#vanta-halo').hidden, null, { timeout: 6000 });
  await scrollToStage(page, 1);
  assertBoundary(await readBento(page), 1);
  await page.evaluate(() => {
    dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
    dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
  });
  await nextFrames(page);
  assertBoundary(await readBento(page), 1);
  await screenshot(page, 'bento-no-webgl');
});
