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
const STAGE_NAMES = ['Beranda', 'Tentang', 'Agri-Sort AI', 'Rexizo & Absensi', 'AT Frontend & Rencana', 'Kontak'];
const STAGES = STAGE_NAMES.length;
const HOME_SELECTORS = [
  '.home-frame .header .identity',
  '.home-frame .header .nav > *',
  '.home-frame .poster-title',
  '.home-frame .hello',
  '.home-frame #heading',
  '.home-frame .intro-focus',
  '.home-frame .intro-copy',
  '.home-frame #hero-about-link',
  '.home-frame .art',
  '.home-frame .rail-note',
  '.home-frame .rail-facts > div',
  '.home-frame .spark-a',
  '.home-frame .spark-b',
  '.home-frame .spark-c',
  '.home-frame .hero-pulse',
  '.home-frame .hero-bottom > span',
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
  await scrollToProgress(page, stage / (STAGES - 1));
}

async function waitForStage(page, stage, label = true) {
  await page.waitForFunction(({ stage, step, stages }) => {
    const scroll = document.querySelector('.bento-scroll');
    const top = scroll.getBoundingClientRect().top + scrollY;
    const travel = scroll.offsetHeight - innerHeight;
    const target = top + travel * (stage / (stages - 1));
    const atStage = Math.abs(scrollY - target) < 3;
    const labelled = !step || document.querySelector('.bento-step')?.textContent === step;
    return atStage && labelled;
  }, { stage, step: label ? String(stage + 1).padStart(2, '0') : '', stages: STAGES }, { timeout: 6000 });
  await nextFrames(page);
}

async function readBento(page) {
  return page.evaluate(selectors => {
    const board = document.querySelector('.bento-board');
    const boardRect = board.getBoundingClientRect();
    const homeStage = document.querySelector('.home-stage');
    const homeFrame = document.querySelector('.home-frame');
    const homeRect = homeFrame.getBoundingClientRect();
    const homeTransform = getComputedStyle(homeFrame).transform;
    const homeMatrix = homeTransform && homeTransform !== 'none'
      ? homeTransform.match(/matrix\(([^)]+)\)/)?.[1].split(',').map(Number)
      : null;
    const homeParts = selectors.flatMap(selector => [...document.querySelectorAll(selector)].map((element, index) => {
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      return {
        selector,
        index,
        transform: element.style.transform,
        inlineOpacity: element.style.opacity,
        opacity: Number(style.opacity),
        x: rect.x,
        y: rect.y,
        w: rect.width,
        h: rect.height,
        cx: rect.x + rect.width / 2,
        cy: rect.y + rect.height / 2,
      };
    }));
    const progressBar = document.querySelector('.bento-progress i');
    const transform = progressBar ? getComputedStyle(progressBar).transform : 'none';
    const scale = transform && transform !== 'none' ? Number(transform.match(/matrix\(([^,]+)/)?.[1]) : null;
    const chrome = document.querySelector('.bento-chrome');
    const progress = document.querySelector('.bento-progress');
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
        opacity: Number(style.opacity),
        reveal: Number(tile.style.getPropertyValue('--content-reveal') || 0),
        children: [...tile.children].slice(0, 6).map(child => {
          const childStyle = getComputedStyle(child);
          return {
            opacity: Number(childStyle.opacity),
            translate: childStyle.translate,
            display: childStyle.display,
          };
        }),
        inlineTransform: tile.style.transform,
        motion: tile.dataset.motion || '',
        overflowX: tile.scrollWidth - tile.clientWidth,
        overflowY: tile.scrollHeight - tile.clientHeight,
      };
    });
    return {
      active: document.querySelector('.bento-scroll').classList.contains('bento-active'),
      running: document.documentElement.classList.contains('bento-running'),
      step: document.querySelector('.bento-step')?.textContent,
      name: document.querySelector('.bento-step-name')?.textContent,
      chromeDisplay: getComputedStyle(chrome).display,
      progressDisplay: getComputedStyle(progress).display,
      chromeVisibility: getComputedStyle(chrome).visibility,
      progressVisibility: getComputedStyle(progress).visibility,
      chromeOpacity: Number(getComputedStyle(chrome).opacity),
      barScale: scale,
      home: {
        visibility: getComputedStyle(homeStage).visibility,
        inert: homeStage.inert,
        frameTransform: homeFrame.style.transform,
        frameComputedTransform: homeTransform,
        x: homeRect.x,
        y: homeRect.y,
        w: homeRect.width,
        h: homeRect.height,
        cx: homeRect.x + homeRect.width / 2,
        cy: homeRect.y + homeRect.height / 2,
        scale: homeMatrix ? Math.hypot(homeMatrix[0], homeMatrix[1]) : 1,
      },
      homeParts,
      board: { x: boardRect.x, y: boardRect.y, w: boardRect.width, h: boardRect.height },
      tiles,
      scrollY,
      overflow: document.documentElement.scrollWidth > innerWidth,
    };
  }, HOME_SELECTORS);
}

async function readStatic(page) {
  return page.evaluate(selectors => {
    const scroll = document.querySelector('.bento-scroll');
    const homeStage = document.querySelector('.home-stage');
    const homeFrame = document.querySelector('.home-frame');
    const header = document.querySelector('.header');
    const hero = document.querySelector('.hero');
    const panel = document.querySelector('.bento-panel');
    const chrome = document.querySelector('.bento-chrome');
    const progress = document.querySelector('.bento-progress');
    const headerRect = header.getBoundingClientRect();
    const heroRect = hero.getBoundingClientRect();
    const homeParts = selectors.flatMap(selector => [...document.querySelectorAll(selector)].map((element, index) => ({
      selector,
      index,
      inlineTransform: element.style.transform,
      inlineOpacity: element.style.opacity,
    })));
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
        inlineOpacity: tile.style.opacity,
        inlineTransform: tile.style.transform,
        inlineVisibility: tile.style.visibility,
        inlineReveal: tile.style.getPropertyValue('--content-reveal'),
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
      chromeDisplay: getComputedStyle(chrome).display,
      progressDisplay: getComputedStyle(progress).display,
      chromeInline: { opacity: chrome.style.opacity, visibility: chrome.style.visibility },
      progressInline: { opacity: progress.style.opacity, visibility: progress.style.visibility },
      homeStage: {
        position: getComputedStyle(homeStage).position,
        visibility: homeStage.style.visibility,
        inert: homeStage.inert,
      },
      homeFrame: {
        position: getComputedStyle(homeFrame).position,
        transform: homeFrame.style.transform,
      },
      homeParts,
      panelPosition: getComputedStyle(panel).position,
      header: {
        display: getComputedStyle(header).display,
        top: headerRect.top,
        bottom: headerRect.bottom,
        height: headerRect.height,
      },
      hero: {
        position: getComputedStyle(hero).position,
        top: heroRect.top,
        height: heroRect.height,
      },
      overflow: document.documentElement.scrollWidth > innerWidth,
      tiles,
    };
  }, HOME_SELECTORS);
}

function assertStaticLayout(state) {
  assert.equal(state.active, false, 'bento enhancement must be off');
  assert.equal(state.running, false, 'bento runtime class must be off');
  assert.equal(state.stages, '', 'wrapper height variable must be cleared');
  assert.equal(state.stickyPosition, 'relative');
  assert.equal(state.boardDisplay, 'grid');
  assert.equal(state.chromeDisplay, 'none');
  assert.equal(state.progressDisplay, 'none');
  assert.deepEqual(state.chromeInline, { opacity: '', visibility: '' });
  assert.deepEqual(state.progressInline, { opacity: '', visibility: '' });
  assert.equal(state.homeStage.position, 'static', 'home stage returns to normal flow');
  assert.equal(state.homeStage.visibility, '', 'home stage visibility is not pinned');
  assert.equal(state.homeStage.inert, false, 'home content stays reachable');
  assert.equal(state.homeFrame.position, 'static', 'home frame returns to normal flow');
  assert.equal(state.homeFrame.transform, '', 'home frame transform is cleared');
  assert.equal(state.panelPosition, 'static', 'bento panel returns to normal flow');
  for (const part of state.homeParts) {
    if (part.selector === '.home-frame .poster-title' || part.selector === '.home-frame .art') continue;
    assert.equal(part.inlineTransform, '', `${part.selector}[${part.index}] transform is cleared`);
    assert.equal(part.inlineOpacity, '', `${part.selector}[${part.index}] opacity is cleared`);
  }
  assert.equal(state.header.display, 'flex');
  assert.ok(state.header.height >= 70, 'header keeps its normal height');
  assert.ok(state.hero.position === 'relative', 'hero stays in normal flow');
  assert.ok(state.hero.top >= state.header.bottom - 1, 'hero follows the header in normal flow');
  assert.ok(state.hero.height > 200, 'hero keeps its layout height');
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
    assert.equal(tile.inlineOpacity, '', `${tile.key} opacity is not pinned`);
    assert.equal(tile.inlineReveal, '', `${tile.key} content reveal is cleared`);
    assert.equal(tile.inert, false, `${tile.key} stays reachable`);
    assert.ok(tile.w > 0 && tile.h > 0, `${tile.key} has layout size`);
    assert.ok(tile.overflowX <= 1, `${tile.key} clips horizontally (${tile.overflowX}px)`);
    assert.ok(tile.overflowY <= 1, `${tile.key} clips vertically (${tile.overflowY}px)`);
  }
  assert.equal(visible, 12);
}

function expectedStageKeys(stage) {
  return stage === 0 ? [] : Object.keys(BENTO_LAYOUTS[stage - 1]).sort();
}

function assertBoundary(state, stage) {
  const expected = expectedStageKeys(stage);
  const visible = state.tiles
    .filter(tile => tile.visibility === 'visible' && tile.display !== 'none' && tile.w > 1 && tile.h > 1)
    .map(tile => tile.key)
    .sort();
  assert.deepEqual(visible, expected, `stage ${stage + 1} shows exactly its expected tiles`);
  assert.equal(state.step, String(stage + 1).padStart(2, '0'));
  assert.equal(state.name, STAGE_NAMES[stage]);
  assert.equal(state.chromeDisplay, 'flex');
  assert.equal(state.progressDisplay, 'block');
  assert.ok(state.overflow === false, 'scroll board must not add horizontal page overflow');
  if (stage === 0) {
    assert.equal(state.home.visibility, 'visible', 'home hero is shown at stage 1');
    assert.equal(state.home.inert, false, 'home hero is interactive at stage 1');
    assert.equal(state.home.frameTransform, '', 'home frame is never transformed as one page');
    assert.equal(state.home.frameComputedTransform, 'none', 'home frame stays in place at stage 1');
    assert.ok(Math.abs(state.home.x - 1) < 2, 'home frame keeps its layout position');
    assert.ok(state.home.w > 1000 && state.home.h > 600, 'home frame fills the first stage');
    for (const part of state.homeParts) {
      if (part.selector === '.home-frame .poster-title' || part.selector === '.home-frame .art') continue;
      assert.equal(part.transform, '', `${part.selector}[${part.index}] rests untransformed on home`);
      assert.equal(part.inlineOpacity, '', `${part.selector}[${part.index}] rests at full opacity on home`);
    }
    assert.equal(state.chromeVisibility, 'hidden', 'bento chrome is hidden on the home stage');
    assert.equal(state.progressVisibility, 'hidden', 'progress is hidden on the home stage');
    assert.equal(state.chromeOpacity, 0);
    assert.ok(Math.abs(state.barScale - .02) < .01, 'progress starts at 2%');
  } else {
    assert.equal(state.home.visibility, 'hidden', 'home stage leaves after stage 1');
    assert.equal(state.home.inert, true, 'hidden home stage is inert');
    assert.equal(state.chromeVisibility, 'visible', 'bento chrome is visible on bento stages');
    assert.equal(state.progressVisibility, 'visible', 'progress is visible on bento stages');
    assert.equal(state.chromeOpacity, 1);
  }
  for (const tile of state.tiles) {
    if (expected.includes(tile.key)) {
      assert.equal(tile.inert, false, `${tile.key} must be interactive at stage ${stage + 1}`);
      assert.ok(tile.x >= state.board.x - 1, `${tile.key} inside board left`);
      assert.ok(tile.y >= state.board.y - 1, `${tile.key} inside board top`);
      assert.ok(tile.x + tile.w <= state.board.x + state.board.w + 1, `${tile.key} inside board right`);
      assert.ok(tile.y + tile.h <= state.board.y + state.board.h + 1, `${tile.key} inside board bottom`);
      assert.ok(tile.w > 80 && tile.h > 80, `${tile.key} keeps a readable size`);
      assert.ok(Math.abs(tile.reveal - 1) < .01, `${tile.key} rests with revealed content at stage ${stage + 1}`);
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

test('desktop shows the pinned home hero and five bento stages, progress, native scrolling, and reverse morph', async t => {
  const page = await visit(t);
  await waitActive(page);
  assert.ok(await page.locator('.bento-scroll').evaluate(element => element.offsetHeight > innerHeight * 3));
  const boundaries = [];
  for (let stage = 0; stage < STAGES; stage += 1) {
    await scrollToStage(page, stage);
    const state = await readBento(page);
    assertBoundary(state, stage);
    if (stage === STAGES - 1) assert.ok(Math.abs(state.barScale - 1) < .02, 'progress ends at 100%');
    boundaries.push(state);
    await screenshot(page, `bento-stage-${stage + 1}-dark`);
  }
  for (let stage = 2; stage < boundaries.length; stage += 1) {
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

  await scrollToStage(page, 1);
  const tentang = await readBento(page);
  assertBoundary(tentang, 1);
  await scrollToStage(page, 0);
  const reversed = await readBento(page);
  assertBoundary(reversed, 0);
  assert.ok(Math.abs(reversed.home.x - boundaries[0].home.x) < 2, 'home hero restores its horizontal position');
  assert.ok(Math.abs(reversed.home.w - boundaries[0].home.w) < 2, 'home hero restores its size');
  assert.ok(Math.abs(reversed.home.scale - boundaries[0].home.scale) < .01, 'home hero restores its scale');
  await scrollToStage(page, 1);
  const restoredTentang = await readBento(page);
  for (const original of boundaries[1].tiles.filter(tile => tile.visibility === 'visible')) {
    const current = restoredTentang.tiles.find(tile => tile.key === original.key);
    assert.ok(Math.abs(current.x - original.x) < 2 && Math.abs(current.w - original.w) < 2,
      `${original.key} restores on reverse scroll`);
    assert.ok(Math.abs(current.y - original.y) < 2 && Math.abs(current.h - original.h) < 2,
      `${original.key} restores its height on reverse scroll`);
  }
});

test('home stage keeps the original header and hero layout at every desktop size', async t => {
  for (const viewport of [
    { width: 1280, height: 720 },
    { width: 1366, height: 768 },
    { width: 1440, height: 900 },
    { width: 1680, height: 1050 },
  ]) {
    const page = await visit(t, { viewport });
    await waitActive(page);
    const layout = await page.evaluate(() => {
      const header = document.querySelector('.header').getBoundingClientRect();
      const hero = document.querySelector('.hero').getBoundingClientRect();
      const frame = document.querySelector('.home-frame').getBoundingClientRect();
      const pageElement = document.querySelector('.page');
      const pageRect = pageElement.getBoundingClientRect();
      const transform = getComputedStyle(document.querySelector('.home-frame')).transform;
      const matrix = transform && transform !== 'none'
        ? transform.match(/matrix\(([^)]+)\)/)?.[1].split(',').map(Number)
        : null;
      const homeParts = [...document.querySelectorAll('.home-frame .header .identity, .home-frame #heading, .home-frame .intro-copy, .home-frame .rail-note, .home-frame .spark-a, .home-frame .hero-pulse, .home-frame .hero-bottom > span')];
      return {
        active: document.querySelector('.bento-scroll').classList.contains('bento-active'),
        homeVisibility: getComputedStyle(document.querySelector('.home-stage')).visibility,
        homePartsClean: homeParts.every(element => !element.style.transform && !element.style.opacity),
        frameInlineTransform: document.querySelector('.home-frame').style.transform,
        frame: { left: frame.left, top: frame.top, width: frame.width, height: frame.height },
        header: { left: header.left, top: header.top, bottom: header.bottom, height: header.height },
        hero: { left: hero.left, top: hero.top, bottom: hero.bottom, height: hero.height },
        page: { left: pageRect.left, width: pageRect.width, clientWidth: pageElement.clientWidth },
        scale: matrix ? Math.hypot(matrix[0], matrix[1]) : 1,
        translateX: matrix ? matrix[4] : 0,
        overflow: document.documentElement.scrollWidth > innerWidth,
      };
    });
    const label = `${viewport.width}x${viewport.height}`;
    assert.equal(layout.active, true, `${label} activates the scroll deck`);
    assert.equal(layout.homeVisibility, 'visible', `${label} shows home first`);
    assert.ok(Math.abs(layout.frame.width - layout.page.clientWidth) < 1, `${label} home stays full page width`);
    assert.ok(Math.abs(layout.frame.left - (layout.page.left + 1)) < 1, `${label} home stays inside page borders`);
    assert.ok(Math.abs(layout.frame.height - (layout.header.height + layout.hero.height)) < 1, `${label} wrappers do not add layout height`);
    assert.ok(Math.abs(layout.header.top - layout.frame.top) < 1, `${label} header stays at the top`);
    assert.ok(Math.abs(layout.hero.top - layout.header.bottom) < 1, `${label} hero stays directly below header`);
    assert.ok(Math.abs(layout.scale - 1) < .001, `${label} home is not resized to fit the viewport`);
    assert.ok(Math.abs(layout.translateX) < .5, `${label} home starts untranslated`);
    assert.equal(layout.frameInlineTransform, '', `${label} home frame has no inline transform`);
    assert.equal(layout.homePartsClean, true, `${label} home elements rest untransformed`);
    assert.ok(Math.abs((layout.header.left - layout.frame.left) - layout.frame.width * .04) < 1.5, `${label} header keeps its 4% inset`);
    assert.equal(layout.overflow, false, `${label} adds no horizontal overflow`);
  }
});

test('varied bento layouts stay readable and mixed in size across desktop viewports', async t => {
  const viewports = [
    { width: 1100, height: 650 },
    { width: 1280, height: 720 },
    { width: 1366, height: 768 },
    { width: 1680, height: 1050 },
  ];
  for (const viewport of viewports) {
    const page = await visit(t, { viewport });
    await waitActive(page);
    const label = `${viewport.width}x${viewport.height}`;
    for (let stage = 1; stage < STAGES; stage += 1) {
      await scrollToStage(page, stage);
      const state = await readBento(page);
      assertBoundary(state, stage);
      const visible = state.tiles.filter(tile => tile.visibility === 'visible');
      const widths = new Set(visible.map(tile => Math.round(tile.w)));
      const heights = new Set(visible.map(tile => Math.round(tile.h)));
      assert.ok(widths.size >= 2 || heights.size >= 2, `${label} stage ${stage + 1} mixes tile sizes`);
      await screenshot(page, `bento-layout-${viewport.width}x${viewport.height}-stage-${stage + 1}`);
    }
  }
});

test('home elements and bento tiles transition independently with staggered motion', async t => {
  const page = await visit(t);
  await waitActive(page);
  const boundaries = [];
  for (let stage = 0; stage < STAGES; stage += 1) {
    await scrollToStage(page, stage);
    boundaries.push(await readBento(page));
  }
  const samples = [.18, .28, .38, .48, .58, .68, .82, .94];
  for (let index = 0; index < BENTO_LAYOUTS.length; index += 1) {
    const fromLayout = index === 0 ? null : BENTO_LAYOUTS[index - 1];
    const toLayout = BENTO_LAYOUTS[index];
    const fromKeys = fromLayout ? Object.keys(fromLayout) : [];
    const toKeys = Object.keys(toLayout);
    const frames = [];
    for (const local of samples) {
      await scrollToProgress(page, (index + local) / (STAGES - 1));
      frames.push(await readBento(page));
    }
    if (index === 0) {
      const original = boundaries[0];
      for (const frame of frames) {
        assert.equal(frame.home.visibility, 'visible', 'home stage stays visible while its elements leave');
        assert.equal(frame.home.frameTransform, '', 'home frame is never moved as one page block');
        assert.equal(frame.home.frameComputedTransform, 'none', 'home frame transform stays none mid-transition');
        assert.ok(Math.abs(frame.home.x - original.home.x) < 1, 'home frame keeps its horizontal position');
        assert.ok(Math.abs(frame.home.w - original.home.w) < 1, 'home frame keeps its width');
      }
      original.homeParts.forEach((base, partIndex) => {
        const animates = frames.some(frame => {
          const part = frame.homeParts[partIndex];
          return part && (part.transform !== '' || part.opacity < .99);
        });
        assert.ok(animates, `${base.selector}[${base.index}] animates on its own schedule`);
      });
      const atMid = frames[2].homeParts;
      const transforms = new Set(atMid.map(part => part.transform).filter(Boolean));
      assert.ok(transforms.size >= 5, 'home elements have distinct independent transforms');
      const opacities = new Set(atMid.map(part => part.opacity.toFixed(2)));
      assert.ok(opacities.size >= 4, 'home elements fade on staggered schedules');
      assert.ok(frames.at(-1).homeParts.some(part => part.opacity < .2), 'home elements clear before the panel finishes');
    }

    const directions = (keys, lookup, originalOf) => {
      const sides = new Set();
      for (const key of keys) {
        const original = originalOf(key);
        let best = null;
        for (const frame of frames) {
          const tile = lookup(frame, key);
          if (!tile || tile.visibility !== 'visible' || tile.w < 2 || tile.h < 2) continue;
          if (tile.opacity < .05) continue;
          const dx = tile.cx - original.cx;
          const dy = tile.cy - original.cy;
          const distance = Math.hypot(dx, dy);
          if (!best || distance > best.distance) best = { dx, dy, distance };
        }
        if (best && best.distance > 8) {
          sides.add(`${Math.sign(best.dx)}:${Math.sign(best.dy)}`);
        }
      }
      return sides;
    };

    const exitingKeys = fromKeys.filter(key => !toKeys.includes(key));
    const sharedKeys = fromKeys.filter(key => toKeys.includes(key));
    const enteringKeys = toKeys.filter(key => !fromKeys.includes(key));

    if (exitingKeys.length) {
      const exitDirections = directions(exitingKeys, (frame, key) => frame.tiles.find(tile => tile.key === key), key => boundaries[index].tiles.find(tile => tile.key === key));
      assert.ok(exitDirections.size >= Math.min(2, exitingKeys.length), `transition ${index + 1} moves exiting tiles along different paths`);
    }
    for (const key of exitingKeys) {
      const original = boundaries[index].tiles.find(tile => tile.key === key);
      const moving = frames.some(frame => {
        const tile = frame.tiles.find(candidate => candidate.key === key);
        if (!tile || tile.visibility !== 'visible' || tile.w < 20 || tile.h < 20) return false;
        const dx = tile.cx - original.cx;
        const dy = tile.cy - original.cy;
        const shifted = Math.hypot(dx, dy) > 10;
        const changed = tile.w < original.w - 2 || tile.h < original.h - 2;
        const fading = tile.reveal < .96 || tile.opacity < .96;
        return shifted && (changed || fading);
      });
      assert.ok(moving, `${key} exits through its own local path`);
    }

    for (const key of sharedKeys) {
      const original = boundaries[index].tiles.find(tile => tile.key === key);
      const target = boundaries[index + 1].tiles.find(tile => tile.key === key);
      let morphing = 0;
      for (const frame of frames) {
        const tile = frame.tiles.find(candidate => candidate.key === key);
        assert.ok(tile, `${key} exists throughout transition ${index + 1}`);
        assert.equal(tile.visibility, 'visible', `${key} stays visible while morphing`);
        assert.equal(tile.inert, false, `${key} stays reachable while morphing`);
        assert.ok(tile.opacity > .9, `${key} stays opaque while morphing`);
        assert.equal(tile.motion, 'morph', `${key} tags its morph frames`);
        const leftOrigin = Math.abs(tile.x - original.x) > 2 || Math.abs(tile.y - original.y) > 2 ||
          Math.abs(tile.w - original.w) > 2 || Math.abs(tile.h - original.h) > 2;
        const leftTarget = Math.abs(tile.x - target.x) > 2 || Math.abs(tile.y - target.y) > 2 ||
          Math.abs(tile.w - target.w) > 2 || Math.abs(tile.h - target.h) > 2;
        if (leftOrigin && leftTarget) morphing += 1;
      }
      assert.ok(morphing > 0, `${key} morphs between its shared slots`);
    }

    if (enteringKeys.length) {
      const enterDirections = directions(enteringKeys, (frame, key) => frame.tiles.find(tile => tile.key === key), key => boundaries[index + 1].tiles.find(tile => tile.key === key));
      assert.ok(enterDirections.size >= Math.min(2, enteringKeys.length), `transition ${index + 1} brings entering tiles in from different edges`);
    }
    const enteredVariants = new Set();
    let staggeredChild = false;
    for (const key of enteringKeys) {
      const target = boundaries[index + 1].tiles.find(tile => tile.key === key);
      let moving = false;
      for (const frame of frames) {
        const tile = frame.tiles.find(candidate => candidate.key === key);
        if (!tile) continue;
        if (tile.motion) enteredVariants.add(tile.motion);
        if (tile.visibility !== 'visible' || tile.w < 20 || tile.h < 20) continue;
        if (tile.opacity < .05) continue;
        const dx = tile.cx - target.cx;
        const dy = tile.cy - target.cy;
        const shifted = Math.hypot(dx, dy) > 10;
        const scaled = tile.w < target.w - 2 || tile.h < target.h - 2;
        const revealing = tile.reveal > 0 && tile.reveal < .99;
        if ((shifted || scaled) && (revealing || tile.opacity < .99 || scaled)) moving = true;
      }
      assert.ok(moving, `${key} enters along its own staggered path`);
      if (!staggeredChild) {
        staggeredChild = frames.some(frame => {
          const tile = frame.tiles.find(candidate => candidate.key === key);
          if (!tile || tile.visibility !== 'visible' || tile.opacity < .05) return false;
          const opacities = tile.children
            .filter(child => child.display !== 'none')
            .map(child => child.opacity);
          return opacities.length > 1 &&
            Math.max(...opacities) - Math.min(...opacities) > .08 &&
            opacities.some(value => value > .05 && value < .95);
        });
      }
    }
    assert.ok(enteredVariants.size >= Math.min(2, enteringKeys.length), `transition ${index + 1} uses distinct tile motion variants`);
    assert.ok(staggeredChild, `transition ${index + 1} reveals tile content elements one by one`);
    await scrollToProgress(page, (index + .5) / (STAGES - 1));
    await screenshot(page, `bento-transition-${index + 1}`);
  }
});

test('range links, hash changes, and deep links land on their stages and inert content is unreachable', async t => {
  const page = await visit(t, {}, { hash: '#proyek' });
  await waitActive(page);
  await waitForStage(page, 2);
  let state = await readBento(page);
  assertBoundary(state, 2);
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

  await page.evaluate(() => { location.hash = '#rencana'; });
  await waitForStage(page, 4);
  state = await readBento(page);
  assertBoundary(state, 4);
  assert.equal(await page.evaluate(() => location.hash), '#rencana');

  await page.evaluate(() => { location.hash = '#kontak'; });
  await waitForStage(page, 5);
  state = await readBento(page);
  assertBoundary(state, 5);
  assert.equal(await page.evaluate(() => location.hash), '#kontak');

  await page.evaluate(() => { location.hash = '#perkenalan'; });
  await waitForStage(page, 0);
  state = await readBento(page);
  assertBoundary(state, 0);
  assert.equal(await page.evaluate(() => location.hash), '#perkenalan');

  await page.locator('#hero-about-link').click();
  await waitForStage(page, 1);
  state = await readBento(page);
  assertBoundary(state, 1);
  assert.equal(await page.evaluate(() => location.hash), '#tentang');

  await page.evaluate(() => { location.hash = '#perkenalan'; });
  await waitForStage(page, 0);
  await page.locator('.nav a[href="#proyek"]').click();
  await waitForStage(page, 2);
  state = await readBento(page);
  assertBoundary(state, 2);
  assert.equal(await page.evaluate(() => location.hash), '#proyek');

  await page.evaluate(() => { location.hash = '#perkenalan'; });
  await waitForStage(page, 0);
  await page.locator('#about-link').click();
  await waitForStage(page, 1);
  state = await readBento(page);
  assertBoundary(state, 1);
  assert.equal(await page.evaluate(() => location.hash), '#tentang');
});

test('theme, idle, and quote settings stay usable while the scroll deck is active', async t => {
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
  await screenshot(page, 'bento-stage-1-light');

  await scrollToStage(page, 5);
  assertBoundary(await readBento(page), 5);
  assert.equal(await page.evaluate(() => getComputedStyle(document.body).backgroundColor), 'rgb(255, 250, 241)');
  const firstQuote = await page.locator('#quote').textContent();
  await page.locator('#quote-next').click();
  assert.equal(await page.locator('#quote-number').textContent(), '02');
  assert.notEqual(await page.locator('#quote').textContent(), firstQuote);
  assert.match(await page.locator('#quote').textContent(), /Bukan bug/);
  await page.locator('#quote-pause').click();
  assert.equal(await page.locator('#quote-pause').getAttribute('aria-pressed'), 'true');
  await screenshot(page, 'bento-stage-6-light');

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
  assert.equal(await nojs.locator('.home-frame').evaluate(element => !element.style.transform), true);
  assert.equal(await nojs.locator('.home-stage').evaluate(element => !element.style.visibility && !element.inert), true);
  assert.equal(await nojs.locator('a[href="https://steampreneur-agri-sort-ai.vercel.app"]').textContent(), 'Buka demo Agri-Sort AI');
  assert.equal(await nojs.locator('a[href="https://at-frontend-opal.vercel.app"]').textContent(), 'Buka demo AT Frontend');
  assert.match(await nojs.locator('body').innerText(), /Kenal lebih dekat/);
  assert.match(await nojs.locator('body').innerText(), /Sedikit kode/);
  await screenshot(nojs, 'bento-nojs');
});

test('reduced motion toggles and viewport resizes cleanly disable and restore the scroll deck', async t => {
  const page = await visit(t);
  await waitActive(page);
  await scrollToStage(page, 3);
  assertBoundary(await readBento(page), 3);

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
  await scrollToStage(page, 3);
  assertBoundary(await readBento(page), 3);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForFunction(() => !document.querySelector('.bento-scroll').classList.contains('bento-active'));
  assertStaticLayout(await readStatic(page));

  await page.setViewportSize({ width: 1440, height: 900 });
  await waitActive(page);
  await scrollToStage(page, 2);
  assertBoundary(await readBento(page), 2);
  await scrollToStage(page, 0);
  assertBoundary(await readBento(page), 0);
});

test('WebGL failure and pageshow restore keep the home and bento scroll usable', async t => {
  const page = await visit(t, {}, { noWebGL: true });
  await waitActive(page);
  await page.waitForFunction(() => document.querySelector('#vanta-halo').hidden, null, { timeout: 6000 });
  assertBoundary(await readBento(page), 0);
  await scrollToStage(page, 2);
  assertBoundary(await readBento(page), 2);
  await page.evaluate(() => {
    dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
    dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
  });
  await nextFrames(page);
  assertBoundary(await readBento(page), 2);
  await screenshot(page, 'bento-no-webgl');
});
