import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [html, css, main, motion, motionCss, activityAnimation] = await Promise.all([
  readFile(new URL('../index.html', import.meta.url), 'utf8'),
  readFile(new URL('../src/style.css', import.meta.url), 'utf8'),
  readFile(new URL('../src/main.js', import.meta.url), 'utf8'),
  readFile(new URL('../src/motion.js', import.meta.url), 'utf8'),
  readFile(new URL('../src/motion.css', import.meta.url), 'utf8'),
  readFile(new URL('../src/lottie/activity.json', import.meta.url), 'utf8').then(JSON.parse),
]);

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

test('intro introduces the portfolio profile instead of a match result', () => {
  assert.match(html, /<dialog id="match-intro"[^>]*aria-labelledby="intro-title"[^>]*aria-describedby="intro-description"/);
  assert.match(html, /<h2 id="intro-title"[^>]*>RIZI<\/h2>/);
  assert.match(html, /id="intro-description"[^>]*>AI \/ ML learner/);
  assert.match(html, /id="skip-intro"/);
  assert.doesNotMatch(html, /VICTORY|Ronde berikutnya/);
});

test('profile intro has responsive styling and a 2.8-second timeline', () => {
  assert.match(motionCss, /\.intro-portrait/);
  assert.match(motionCss, /\.intro-profile-copy/);
  assert.match(motionCss, /@media\s*\(max-width:\s*600px\)/);
  assert.match(motionCss, /prefers-reduced-motion:\s*no-preference/);
  assert.match(motion, /setTimeout\(finishIntro, 2800\)/);
  assert.match(motion, /\}, 2250\)/);
});

test('intro uses a rendered Remotion video with an accessible skip control', () => {
  assert.match(html, /<video[^>]*id="intro-video"/);
  assert.match(html, /src="\/intro-profile\.webm"/);
  assert.match(html, /src="\/intro-profile\.mp4"/);
  assert.match(html, /id="skip-intro"/);
  assert.match(motionCss, /prefers-reduced-motion:reduce\)\{\.match-intro \.intro-video\{display:none\}\}/);
  assert.match(motionCss, /video-ready \.intro-bottom \{opacity:1;z-index:5\}/);
});

test('idle motion uses independent Web Animations choreography', () => {
  assert.match(motion, /const idleAnimations = new Set\(\)/);
  assert.match(motion, /iterations: Infinity/);
  assert.match(motion, /cubic-bezier\(\.45,0,\.25,1\)/);
  assert.match(motionCss, /\.idle-running \.portrait,\.idle-running \.art\[data-character=Eyepatch\] \.portrait[\s\S]*animation:none/);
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
