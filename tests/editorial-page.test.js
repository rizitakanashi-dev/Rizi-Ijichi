import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { getGachaPhases } from '../src/gacha-timeline.js';

const [html, css, main, motion, motionCss, activityAnimation, gachaSource] = await Promise.all([
  readFile(new URL('../index.html', import.meta.url), 'utf8'),
  readFile(new URL('../src/style.css', import.meta.url), 'utf8'),
  readFile(new URL('../src/main.js', import.meta.url), 'utf8'),
  readFile(new URL('../src/motion.js', import.meta.url), 'utf8'),
  readFile(new URL('../src/motion.css', import.meta.url), 'utf8'),
  readFile(new URL('../src/lottie/activity.json', import.meta.url), 'utf8').then(JSON.parse),
  readFile(new URL('../src/gacha-intro.js', import.meta.url), 'utf8').catch(() => ''),
]);
const morphCss = await readFile(new URL('../src/project-morph.css', import.meta.url), 'utf8').catch(() => '');

test('editorial page contains the approved portfolio sections and usable navigation', () => {
  for (const id of ['perkenalan', 'tentang', 'proyek', 'rencana', 'kontak', 'closing-title']) {
    assert.match(html, new RegExp(`id="${id}"`), `missing ${id} section`);
  }
  assert.match(html, /PORTOFOLIO/);
  assert.match(html, /AI Workload Manager/);
  assert.match(html, /href="#tentang"/);
  assert.match(html, /href="#proyek"/);
  assert.match(html, /href="#kontak"/);
});

test('editorial palette has dark and light theme tokens', () => {
  assert.match(css, /--bg:\s*#202226/i);
  assert.match(css, /data-theme=dark/);
  assert.match(css, /data-theme=light/);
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

test('gacha intro has an accessible SSR result contract', () => {
  assert.match(html, /<dialog id="gacha-intro"[^>]*aria-labelledby="gacha-title"[^>]*aria-describedby="gacha-description"/);
  assert.match(html, /<canvas id="gacha-canvas"[^>]*aria-hidden="true"/);
  assert.match(html, /id="gacha-title"[^>]*>RIZI/);
  assert.match(html, /id="gacha-description"[^>]*>AI \/ ML learner/);
  assert.match(html, /id="skip-gacha"[^>]*>Lewati summon/);
  assert.match(html, /id="replay-gacha"/);
  assert.match(html, /class="gacha-curtain gacha-curtain-a"/);
  assert.match(html, /class="gacha-curtain gacha-curtain-b"/);
  assert.doesNotMatch(html, /intro-profile|intro-video|VICTORY/);
});

test('gacha renderer is dynamic, capped, and cleans up', () => {
  assert.match(gachaSource, /import\('three'\)/);
  assert.match(gachaSource, /Math\.min\(window\.devicePixelRatio, 1\.5\)/);
  assert.match(gachaSource, /renderer\.dispose\(\)/);
  assert.match(gachaSource, /cancelAnimationFrame/);
  assert.match(gachaSource, /rizi-gacha-intro-seen/);
  assert.match(gachaSource, /prefers-reduced-motion/);
});

test('gacha reveal stays visible before the final handoff', () => {
  assert.deepEqual(getGachaPhases(.1), { charging: false, revealed: false, handoff: false });
  assert.deepEqual(getGachaPhases(350 / 2600), { charging: true, revealed: false, handoff: false });
  assert.deepEqual(getGachaPhases(950 / 2600), { charging: true, revealed: true, handoff: false });
  assert.deepEqual(getGachaPhases(.7), { charging: true, revealed: true, handoff: false });
  assert.deepEqual(getGachaPhases(2150 / 2600), { charging: true, revealed: true, handoff: true });
});

test('project morph keeps the current project sheet inside a native-scroll scene', () => {
  assert.match(html, /<div class="project-scene"[^>]*>\s*<article class="project-sheet"/);
  assert.match(morphCss, /animation-timeline:\s*--agri-scene/);
  assert.match(morphCss, /prefers-reduced-motion:\s*no-preference/);
  assert.match(morphCss, /@supports\s*\(animation-timeline:\s*view\(\)\)/);
  assert.doesNotMatch(morphCss, /scroll-snap|preventDefault|addEventListener\(['"]wheel/);
  assert.doesNotMatch(motion, /project-sheet/);
});

test('motion coordinator wires gacha state to hero and idle motion', () => {
  assert.match(motion, /import \{ setupGachaIntro \} from '\.\/gacha-intro\.js'/);
  assert.match(motion, /setupGachaIntro\(/);
  assert.match(motion, /onReveal: showHero/);
  assert.match(motion, /!gachaOpen/);
  assert.match(motion, /shouldPlayInitial\(\)/);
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
