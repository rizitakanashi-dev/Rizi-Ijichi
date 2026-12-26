import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import {
  BENTO_LAYOUTS, MOTION_VARIANTS, TILE_MOTION_VARIANTS, TRANSITION_VARIANTS,
  easeBento, easeIn, easeOut, morphProgress,
} from '../src/bento-scroll.js';

const [html, css, main, motion, motionCss, bentoScroll, bentoCss, activityAnimation] = await Promise.all([
  readFile(new URL('../index.html', import.meta.url), 'utf8'),
  readFile(new URL('../src/style.css', import.meta.url), 'utf8'),
  readFile(new URL('../src/main.js', import.meta.url), 'utf8'),
  readFile(new URL('../src/motion.js', import.meta.url), 'utf8'),
  readFile(new URL('../src/motion.css', import.meta.url), 'utf8'),
  readFile(new URL('../src/bento-scroll.js', import.meta.url), 'utf8'),
  readFile(new URL('../src/bento.css', import.meta.url), 'utf8'),
  readFile(new URL('../src/lottie/activity.json', import.meta.url), 'utf8').then(JSON.parse),
]);

const TILE_KEYS = [
  'about-intro', 'about-story', 'learning', 'portrait',
  'agri-visual', 'agri-copy',
  'rexizo', 'absensi',
  'frontend', 'planned',
  'contact-intro', 'contact-details', 'quote',
];
const STAGE_NAMES = ['Beranda', 'Tentang', 'Agri-Sort AI', 'Rexizo & Absensi', 'AT Frontend & Rencana', 'Kontak'];

test('editorial page contains the approved portfolio sections and usable navigation', () => {
  for (const id of ['perkenalan', 'tentang', 'proyek', 'rencana', 'kontak', 'closing-title']) {
    assert.match(html, new RegExp(`id="${id}"`), `missing ${id} section`);
  }
  assert.match(html, /PORTOFOLIO/);
  assert.match(html, /AI Workload Manager/);
  assert.match(html, /href="#tentang"/);
  assert.match(html, /href="#proyek"/);
  assert.match(html, /href="#kontak"/);
  assert.match(html, /https:\/\/steampreneur-agri-sort-ai\.vercel\.app/);
  assert.match(html, /https:\/\/at-frontend-opal\.vercel\.app/);
});

test('gacha intro and project morph are gone from markup, styles, and runtime sources', async () => {
  for (const source of [html, css, main, motion, motionCss, bentoScroll, bentoCss]) {
    assert.doesNotMatch(source, /gacha|summon|project-morph|project-sheet|project-scene|replay-gacha/i);
  }
  assert.doesNotMatch(html, /<dialog[^>]*id="(?!settings")/);
  for (const removed of ['gacha-intro.js', 'gacha-intro.css', 'gacha-timeline.js', 'project-morph.css']) {
    await assert.rejects(access(new URL(`../src/${removed}`, import.meta.url)), `${removed} must stay removed`);
  }
});

test('editorial palette has dark and light theme tokens', () => {
  assert.match(html, /<html[^>]*data-theme="dark"/);
  assert.match(css, /--bg:\s*#202226/i);
  assert.match(css, /:root\[data-theme=light\]/);
  assert.match(css, /--bg:\s*#fffaf1/i);
});

test('all available characters are selectable and include the supplied eyepatch art', () => {
  for (const character of ['Peace', 'Poster', 'Autumn', 'Eyepatch']) {
    assert.match(html, new RegExp(`<option value="${character}">`));
    assert.match(main, new RegExp(`${character}:\\s*\\{`));
  }
  assert.match(main, /Golden-Eyed Eyepatch Schoolgirl Render\.png/);
});

test('hero artwork reserves its dimensions and loads with high priority', () => {
  assert.match(html, /id="character-image"[^>]*width="\d+"[^>]*height="\d+"[^>]*fetchpriority="high"/);
});

test('settings dialog keeps theme, illustration, character, idle, and local upload controls', () => {
  assert.match(html, /<dialog id="settings" aria-labelledby="settings-title">/);
  for (const id of ['theme-select', 'mode-select', 'character-select', 'toggle-idle', 'image-input', 'close-settings']) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
  assert.match(html, /id="theme-select"[^>]*>.*?<option value="dark">Arang<\/option><option value="light">Terang<\/option>/);
});

test('bento markup keeps the home stage and all portfolio sections inside one scroll wrapper', () => {
  assert.match(html, /<section class="bento-scroll"[^>]*>\s*<div class="bento-sticky">\s*<div class="home-stage">\s*<div class="home-frame">\s*<header class="header">/);
  assert.match(html, /<section id="perkenalan" class="hero" aria-labelledby="heading">/);
  assert.match(html, /class="bento-panel">/);
  const homeIndex = html.indexOf('<div class="home-stage">');
  const panelIndex = html.indexOf('<div class="bento-panel">');
  assert.ok(homeIndex > -1 && panelIndex > homeIndex, 'home stage must come before the bento board');
  assert.ok(html.indexOf('id="perkenalan"') < panelIndex, 'hero stays inside the home frame');
  assert.match(html, /class="bento-chrome" aria-hidden="true"/);
  assert.match(html, /class="bento-state"><b class="bento-step">01<\/b><span>\/ 06<\/span><span class="bento-step-name">Beranda<\/span><\/p>/);
  assert.match(html, /class="bento-board"/);
  assert.match(html, /class="bento-progress" aria-hidden="true"><i><\/i><\/div>/);
  const tiles = [...html.matchAll(/data-tile="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(tiles, TILE_KEYS);
  const layoutKeys = new Set(BENTO_LAYOUTS.flatMap(layout => Object.keys(layout)));
  assert.deepEqual([...layoutKeys].sort(), [...TILE_KEYS].sort());
  for (const key of TILE_KEYS) {
    assert.match(html, new RegExp(`data-tile="${key}"`), `missing tile ${key}`);
  }
});

test('bento layouts form five non-overlapping stages on a 12 by 12 board', () => {
  assert.equal(BENTO_LAYOUTS.length, 5);
  for (const [index, layout] of BENTO_LAYOUTS.entries()) {
    const occupied = new Set();
    for (const [key, [column, row, width, height]] of Object.entries(layout)) {
      assert.ok(column >= 0 && row >= 0 && width > 0 && height > 0, `${key} has positive grid bounds`);
      assert.ok(column + width <= 12 && row + height <= 12, `${key} fits the 12 x 12 board`);
      for (let x = column; x < column + width; x += 1) {
        for (let y = row; y < row + height; y += 1) {
          const cell = `${x}:${y}`;
          assert.equal(occupied.has(cell), false, `${key} overlaps another tile at stage ${index + 1}`);
          occupied.add(cell);
        }
      }
    }
    assert.equal(occupied.size, 144, `stage ${index + 1} fills the board`);
  }
});

test('bento layouts alternate mixed-height compositions and morph the shared portrait', () => {
  const signatures = BENTO_LAYOUTS.map(layout => Object.entries(layout)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, rect]) => `${key}:${rect.join(',')}`)
    .join('|'));
  assert.equal(new Set(signatures).size, BENTO_LAYOUTS.length, 'every stage uses a distinct composition');
  assert.ok(BENTO_LAYOUTS.every(layout => layout.portrait), 'the portrait anchors every stage');
  for (let index = 1; index < BENTO_LAYOUTS.length; index += 1) {
    const previous = BENTO_LAYOUTS[index - 1];
    const current = BENTO_LAYOUTS[index];
    const shared = Object.keys(current).filter(key => key in previous);
    assert.deepEqual(shared, ['portrait'], `stage ${index + 1} morphs only the shared portrait`);
  }
  const heights = BENTO_LAYOUTS.map(layout => Object.values(layout).map(([, , , height]) => height));
  assert.ok(heights.some(stage => stage.every(height => height < 12)), 'some stages stack mixed-height tiles instead of full-height columns');
  assert.ok(heights.some(stage => stage.some(height => height === 12)), 'some stages keep an editorial full-height tile');
  assert.ok(new Set(heights.flat()).size >= 3, 'stages mix several tile heights');
});

test('bento transitions vary per stage and per tile with eased overlap', () => {
  assert.equal(TRANSITION_VARIANTS.length, BENTO_LAYOUTS.length);
  assert.equal(new Set(TRANSITION_VARIANTS.map(mood => mood.name)).size, TRANSITION_VARIANTS.length);
  for (const mood of TRANSITION_VARIANTS) {
    assert.ok(mood.name.length > 0);
    for (const field of ['travel', 'cross', 'rotation', 'shrink']) assert.ok(mood[field] > 0, `${mood.name}.${field}`);
  }
  assert.deepEqual(Object.keys(TILE_MOTION_VARIANTS).sort(), [...TILE_KEYS].sort());
  const used = new Set(Object.values(TILE_MOTION_VARIANTS));
  assert.ok(used.size >= 3, 'tiles use several motion recipes');
  for (const variant of used) {
    const recipe = MOTION_VARIANTS[variant];
    assert.ok(recipe, `${variant} recipe exists`);
    assert.ok(recipe.travel > 0 && recipe.shrink > 0 && recipe.cross >= 0);
  }
  const recipes = new Set(Object.values(MOTION_VARIANTS).map(recipe => JSON.stringify(recipe)));
  assert.equal(recipes.size, Object.keys(MOTION_VARIANTS).length, 'each motion variant moves differently');
});

test('bento easing holds stage boundaries and settles symmetrically', () => {
  assert.equal(easeBento(0), 0);
  assert.equal(easeBento(1), 1);
  assert.ok(Math.abs(easeBento(.5) - .5) < 1e-9);
  assert.ok(Math.abs(easeBento(.25) + easeBento(.75) - 1) < 1e-6);
  let previous = -1;
  for (let i = 0; i <= 40; i += 1) {
    const value = easeBento(i / 40);
    assert.ok(value >= previous - 1e-9, 'easing must be monotonic');
    previous = value;
  }
  for (const t of [0, .02, .04]) assert.equal(morphProgress(t), 0, `hold at ${t}`);
  for (const t of [.96, .98, 1]) assert.equal(morphProgress(t), 1, `settle at ${t}`);
  assert.ok(Math.abs(morphProgress(.5) - easeBento(.5)) < 1e-9);
  assert.ok(morphProgress(.3) < morphProgress(.5) && morphProgress(.5) < morphProgress(.7));
  for (const ease of [easeIn, easeOut]) {
    assert.equal(ease(0), 0);
    assert.equal(ease(1), 1);
    let last = -1;
    for (let i = 0; i <= 40; i += 1) {
      const value = ease(i / 40);
      assert.ok(value >= last - 1e-9, 'exit and enter easings stay monotonic');
      last = value;
    }
  }
  for (const t of [.15, .25, .35, .5]) {
    assert.ok(easeOut(t) >= easeIn(t), `enter easing leads exit easing at ${t}`);
  }
  assert.ok(easeOut(.25) > .3, 'enter easing settles smoothly instead of snapping linearly');
});

test('bento CSS is static by default and only pins the home stage and board for no-preference motion', () => {
  assert.match(bentoCss, /^@media\s*\(prefers-reduced-motion:\s*no-preference\)/);
  assert.match(bentoCss, /\.bento-scroll\.bento-active\s*\{[^}]*height:\s*calc\(100svh \+ \(var\(--bento-stages,\s*6\) - 1\) \* 60svh\)[^}]*overflow-anchor:\s*none/s);
  assert.match(bentoCss, /\.bento-scroll\.bento-active\s+\.bento-sticky\s*\{[^}]*position:\s*sticky[^}]*height:\s*100svh/s);
  assert.match(bentoCss, /\.bento-scroll\.bento-active\s+\.home-stage\s*\{[^}]*position:\s*absolute[^}]*overflow:\s*clip/s);
  assert.match(bentoCss, /\.bento-scroll\.bento-active\s+\.home-frame\s*\{[^}]*width:\s*100%/s);
  assert.doesNotMatch(bentoCss, /\.home-frame\s*\{[^}]*transform/s, 'home frame is never moved as one page block');
  assert.match(bentoCss, /\.bento-scroll\.bento-active\s+\.bento-panel\s*\{[^}]*position:\s*absolute[^}]*display:\s*flex/s);
  assert.match(bentoCss, /\.bento-scroll\.bento-active\s+\.bento-chrome\s*\{[^}]*visibility:\s*hidden/s);
  assert.match(bentoCss, /\.bento-scroll\.bento-active\s+\.bento-progress\s*\{[^}]*visibility:\s*hidden/s);
  assert.match(bentoCss, /\.bento-scroll\.bento-active\s+\.bento-tile\s*\{[^}]*position:\s*absolute[^}]*transform-origin:\s*center/s);
  assert.match(bentoCss, /\.bento-scroll\.bento-active\s+\.bento-tile\s*>\s*\*\s*\{[^}]*--stagger[^}]*--child-in[^}]*--content-reveal/s);
  assert.match(bentoCss, /\.bento-scroll\.bento-active\s+\.bento-tile\s*>\s*:nth-child\(2\)\s*\{\s*--stagger:/);
  assert.match(bentoCss, /\.bento-scroll\.bento-active\s+\.project-tech li,[^}]*opacity:\s*var\(--child-in\)/s);
  assert.match(bentoCss, /\.bento-scroll\.bento-active\s+\.bento-tile\[data-tile="contact-details"\]\s*\{[^}]*justify-content:\s*center/s);
  assert.match(bentoCss, /\.bento-scroll\.bento-active\s+\.project-actions\s*\{[^}]*margin-top:\s*auto/s);
  assert.match(bentoCss, /\.bento-scroll\.bento-active\s+\.bento-tile\[data-tile="quote"\]\s*\{[^}]*display:\s*grid/s);
  assert.match(bentoCss, /\.bento-scroll\.bento-active\s+figure\.bento-tile\s*>\s*img\s*\{[^}]*scale:/s);
  assert.match(bentoCss, /\.bento-scroll\.bento-active\s+\.bento-board\s*\{[^}]*overflow:\s*clip/s);
  assert.doesNotMatch(bentoCss, /scroll-snap|scrollbar-width|::-webkit-scrollbar/);
  assert.doesNotMatch(css, /scroll-snap/);
  assert.match(css, /\.bento-board\s*\{[^}]*display:\s*grid/s);
  assert.match(css, /\.bento-chrome,\.bento-progress\s*\{\s*display:\s*none/);
  assert.match(css, /\.bento-tile\s*\{[^}]*position:\s*relative/s);
  assert.match(css, /\.bento-tile\[data-tile="portrait"\]\s*\{\s*display:\s*none\s*\}/);
});

test('bento controller uses native passive scroll, desktop gating, inert cleanup, and no input interception', () => {
  assert.match(bentoScroll, /const DESKTOP_QUERY = '\(min-width: 1100px\) and \(min-height: 650px\)'/);
  assert.match(bentoScroll, /addEventListener\('scroll',\s*scheduleRender,\s*\{\s*passive:\s*true/);
  assert.match(bentoScroll, /CSS\.supports\('height',\s*'100svh'\)/);
  assert.match(bentoScroll, /'inert' in HTMLElement\.prototype/);
  assert.match(bentoScroll, /ResizeObserver/);
  assert.match(bentoScroll, /reducedMotion\.matches \|\| !desktop\.matches/);
  assert.match(bentoScroll, /reducedMotion\.addEventListener\('change',\s*syncMode/);
  assert.match(bentoScroll, /desktop\.addEventListener\('change',\s*syncMode/);
  assert.match(bentoScroll, /controller\.abort\(\)/);
  assert.match(bentoScroll, /cancelAnimationFrame/);
  assert.match(bentoScroll, /history\.replaceState/);
  assert.match(bentoScroll, /addEventListener\('hashchange'/);
  assert.match(bentoScroll, /addEventListener\('pageshow'/);
  assert.match(bentoScroll, /tile\.inert = true/);
  assert.match(bentoScroll, /tile\.inert = false/);
  assert.doesNotMatch(bentoScroll, /['"](?:wheel|mousewheel|touchstart|touchmove|touchend|keydown|keyup|keypress)['"]/);
  assert.doesNotMatch(bentoScroll, /setInterval\(|setTimeout\(/);
  assert.match(bentoScroll, /const HOME_STAGES = \['Beranda', 'Tentang', 'Agri-Sort AI', 'Rexizo & Absensi', 'AT Frontend & Rencana', 'Kontak'\]/);
  assert.doesNotMatch(bentoScroll, /BENTO_TRANSITIONS/, 'no single global page-slide axis drives every tile');
  assert.match(bentoScroll, /const HOME_PART_SELECTORS = \[/);
  for (const selector of ['\.home-frame \.header \.identity', '\.home-frame \.poster-title', '\.home-frame #heading', '\.home-frame \.art', '\.home-frame \.rail-note', '\.home-frame \.spark-a', '\.home-frame \.hero-pulse']) {
    assert.ok(bentoScroll.includes(selector), `home part selector ${selector} is choreographed`);
  }
  assert.match(bentoScroll, /function createHomeParts\(scroll\)/);
  assert.match(bentoScroll, /function paintHomePart\(part, local\)/);
  assert.match(bentoScroll, /function motionSpec\(key, order, kind, side, transitionIndex = 0\)/);
  assert.match(bentoScroll, /function paintMorph\(tile, from, to, eased\)/);
  assert.match(bentoScroll, /tile\.dataset\.motion = 'morph'/);
  assert.match(bentoScroll, /export const TRANSITION_VARIANTS = \[/);
  assert.match(bentoScroll, /const mood = TRANSITION_VARIANTS\[transitionIndex % TRANSITION_VARIANTS\.length\]/);
  assert.match(bentoScroll, /const ENTER_OFFSET = 0\.18;/);
  assert.match(bentoScroll, /const ENTER_GAP = 0\.05;/);
  assert.match(bentoScroll, /const EXIT_GAP = 0\.04;/);
  assert.match(bentoScroll, /function sideFor\(base, key, order\)/);
  assert.match(bentoScroll, /function travelFor\(base, spec\)/);
  assert.match(bentoScroll, /function paintExit\(tile, base, p, spec\)/);
  assert.match(bentoScroll, /function paintEnter\(tile, base, linear, p, spec\)/);
  assert.match(bentoScroll, /style\.setProperty\('--content-reveal'/);
  assert.match(bentoScroll, /style\.opacity = '1'/);
  assert.match(bentoScroll, /export const easeIn = bezier/);
  assert.match(bentoScroll, /export const easeOut = bezier/);
  assert.match(bentoScroll, /order \* \(kind === 'in' \? ENTER_GAP : EXIT_GAP\)/);
  assert.match(bentoScroll, /paintChrome\(index, local\)/);
  assert.match(bentoScroll, /homeStage\.inert = local > 0\.32/);
  assert.match(bentoScroll, /homeStage\.style\.pointerEvents = local > 0\.32 \? 'none' : ''/);
  assert.doesNotMatch(bentoScroll, /homeFrame|homeTravel|homeFit|stageHeight/);
  assert.match(bentoScroll, /'#perkenalan':\s*0,\s*'#tentang':\s*1,\s*'#proyek':\s*2,\s*'#rencana':\s*4,\s*'#kontak':\s*5/);
  for (const name of STAGE_NAMES) assert.match(bentoScroll, new RegExp(`'${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}'`));
  assert.doesNotMatch(motion, /project-sheet|gacha/);
});

test('motion coordinator wires hero idle motion to the bento scroll controller', () => {
  assert.match(motion, /import \{ setupBentoScroll \} from '\.\/bento-scroll\.js'/);
  assert.match(motion, /setupBentoScroll\(\)/);
  assert.match(motion, /idleAnimations/);
  assert.match(motion, /vanta-halo/);
  assert.match(motion, /activity-lottie/);
  assert.doesNotMatch(motion, /shouldPlayInitial|gachaOpen|onReveal/);
  assert.match(motionCss, /@import '\.\/bento\.css'/);
});

test('idle motion uses independent Web Animations choreography', () => {
  assert.match(motion, /const idleAnimations = new Set\(\)/);
  assert.match(motion, /iterations: Infinity/);
  assert.match(motion, /cubic-bezier\(\.45,0,\.25,1\)/);
});

test('activity animation layers have visible frame ranges and vector shapes', () => {
  assert.ok(activityAnimation.layers.length > 0);
  for (const layer of activityAnimation.layers) {
    assert.ok(layer.op > layer.ip, `${layer.nm} must have a non-empty frame range`);
    assert.ok(layer.shapes.some(shape => shape.ty === 'gr' && shape.it.some(item => item.ty === 'el')));
  }
});

test('reenabling idle motion resumes an already-loaded Lottie animation', () => {
  assert.match(motion, /if\s*\(active\)\s*\{[\s\S]*?startActivity\(\);\s*activity\?\.play\(\);/);
});
