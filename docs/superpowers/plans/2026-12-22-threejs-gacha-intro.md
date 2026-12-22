# Three.js SSR Gacha Intro Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (inline execution was selected from the user's request to continue). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a short, skippable, single-SSR gacha intro reconstructed procedurally with Three.js, using the existing portfolio portrait and opening directly into the hero.

**Architecture:** An accessible `#gacha-intro` dialog owns semantic result copy and controls. A focused `src/gacha-intro.js` module dynamically loads Three.js only while the intro is active, renders rings and particles on a decorative canvas, and cleans up the renderer after handoff. `src/motion.js` remains the page-level coordinator for hero entrance, idle motion, reduced-motion state, and gacha callbacks.

**Tech Stack:** Vite, vanilla JavaScript modules, Three.js `^0.188.0`, Anime.js, Web Animations API, native `<dialog>`, CSS media queries.

## Global Constraints

- Reference `https://www.youtube.com/watch?v=RkEAi_AQ5Po` is visual timing inspiration only; do not download, embed, or ship the copyrighted video.
- Use the existing `/Cheerful Blonde Anime Girl Peace Signs.png` portrait. Do not create or add a new character asset.
- Keep the portfolio palette: charcoal stage, yellow SSR charge, pink rarity edge, and existing typography.
- Default sequence is 2.6 seconds, once per tab session, with `Lewati summon`, Escape, keyboard focus, replay, and reduced-motion bypass.
- Dynamic Three.js renderer is capped to `Math.min(window.devicePixelRatio, 1.5)` and destroyed after close.
- The canvas is decorative and must use `aria-hidden="true"`; result text remains semantic HTML.
- No new runtime dependency is needed because Three.js is already in `package.json`.
- Preserve the existing Vanta.js, Lottie, theme, character, settings, and idle-motion behavior.

---

### Task 1: Add the gacha dialog contract and regression tests

**Files:**
- Modify: `index.html:23-40` to add the dialog before `.page`.
- Modify: `index.html:145-155` to replace the removed intro replay row with a gacha replay row.
- Modify: `tests/editorial-page.test.js:43-74` with gacha-specific assertions.

**Interfaces:**
- Produces `#gacha-intro`, `#gacha-canvas`, `#gacha-title`, `#gacha-description`, `#skip-gacha`, `#gacha-status`, and `#replay-gacha` for the renderer and motion coordinator.
- The dialog keeps all user-facing copy outside the WebGL canvas so screen readers and reduced-motion users receive the same identity result.

- [ ] **Step 1: Write the failing tests.** Replace the old no-intro test with source assertions for the new contract:

```js
test('gacha intro has an accessible SSR result contract', () => {
  assert.match(html, /<dialog id="gacha-intro"[^>]*aria-labelledby="gacha-title"[^>]*aria-describedby="gacha-description"/);
  assert.match(html, /<canvas id="gacha-canvas"[^>]*aria-hidden="true"/);
  assert.match(html, /id="gacha-title"[^>]*>RIZI/);
  assert.match(html, /id="gacha-description"[^>]*>AI \/ ML learner/);
  assert.match(html, /id="skip-gacha"[^>]*>Lewati summon/);
  assert.match(html, /id="replay-gacha"/);
  assert.doesNotMatch(html, /intro-profile|intro-video|VICTORY|replay-intro/);
});
```

- [ ] **Step 2: Run the focused test and verify it fails.**

Run: `node --test tests/editorial-page.test.js`

Expected: FAIL because the gacha dialog and controls do not exist yet.

- [ ] **Step 3: Add the dialog markup.** Insert this before `<a id="skip-content"...>`:

```html
<dialog id="gacha-intro" class="gacha-intro" aria-labelledby="gacha-title" aria-describedby="gacha-description">
  <div class="gacha-stage" aria-hidden="true">
    <canvas id="gacha-canvas" width="1440" height="960"></canvas>
    <div class="gacha-scan"></div>
  </div>
  <div class="gacha-card" aria-hidden="true">
    <div class="gacha-card-header"><span>RIZI // SSR</span><span>RESCUE 001</span></div>
    <img src="/Cheerful Blonde Anime Girl Peace Signs.png" width="1018" height="1546" alt="" />
    <div class="gacha-card-footer"><strong>AI / ML LEARNER</strong><span>RARE RESULT</span></div>
  </div>
  <div class="gacha-result-copy">
    <p class="gacha-kicker">SYSTEM / RESCUE PROTOCOL</p>
    <h2 id="gacha-title">RIZI</h2>
    <p id="gacha-description">AI / ML learner yang mengubah rasa penasaran menjadi kode.</p>
  </div>
  <div class="gacha-controls">
    <p id="gacha-status" role="status">Menyiapkan summon…</p>
    <button id="skip-gacha" type="button" autofocus>Lewati summon</button>
  </div>
  <div class="gacha-progress" aria-hidden="true"></div>
</dialog>
```

Remove the old intro replay row if it exists, then add this row inside the settings dialog:

```html
<button id="replay-gacha" class="replay-intro" type="button">Putar ulang summon <span aria-hidden="true">↗</span></button>
```

- [ ] **Step 4: Run the focused test and verify it passes.**

Run: `node --test tests/editorial-page.test.js`

Expected: the gacha contract test passes; the module lifecycle assertions added in Task 2 remain the only failures.

- [ ] **Step 5: Commit the semantic contract.**

```bash
git add index.html tests/editorial-page.test.js
git commit -m "feat: add accessible gacha intro markup"
```

### Task 2: Implement the isolated Three.js summon renderer

**Files:**
- Create: `src/gacha-intro.js`.
- Create: `src/gacha-intro.css`.
- Modify: `tests/editorial-page.test.js` with renderer lifecycle assertions.

**Interfaces:**
- Consumes the elements from Task 1 and `matchMedia('(prefers-reduced-motion: reduce)')`.
- Produces `setupGachaIntro(options)` returning `{ play, destroy, isOpen, shouldPlayInitial }`.
- `options` is `{ dialog, page, replayButton, preference, onStateChange, onReveal }`.
- `onStateChange(open: boolean)` lets `src/motion.js` pause idle effects while the dialog is open.
- `onReveal(replay: boolean)` starts the existing hero entrance after the dialog closes.

- [ ] **Step 1: Write the failing source contract tests.** Add:

```js
test('gacha renderer is dynamic, capped, and cleans up', () => {
  const gacha = await readFile(new URL('../src/gacha-intro.js', import.meta.url), 'utf8');
  assert.match(gacha, /import\('three'\)/);
  assert.match(gacha, /Math\.min\(window\.devicePixelRatio, 1\.5\)/);
  assert.match(gacha, /renderer\.dispose\(\)/);
  assert.match(gacha, /cancelAnimationFrame/);
  assert.match(gacha, /rizi-gacha-intro-seen/);
  assert.match(gacha, /prefers-reduced-motion/);
});
```

- [ ] **Step 2: Run the focused test and verify it fails.**

Run: `node --test tests/editorial-page.test.js`

Expected: FAIL because `src/gacha-intro.js` does not exist.

- [ ] **Step 3: Implement the public lifecycle.** Create `setupGachaIntro` with these exact behaviors:

```js
export function setupGachaIntro({
  dialog = document.querySelector('#gacha-intro'),
  page = document.querySelector('.page'),
  replayButton = document.querySelector('#replay-gacha'),
  preference = matchMedia('(prefers-reduced-motion: reduce)'),
  onStateChange = () => {},
  onReveal = () => {},
} = {}) {
  // Return {play, destroy, isOpen, shouldPlayInitial}.
}
```

`shouldPlayInitial()` returns false when a hash is present or the session key
`rizi-gacha-intro-seen` is set. `play(true)` always replays unless reduced
motion is active. In reduced motion, `play()` calls `onReveal(false)` without
opening the dialog.

- [ ] **Step 4: Implement the Three.js scene.** In `play()` dynamically import Three.js, then create an alpha renderer on `#gacha-canvas` with `antialias: true`, the capped pixel ratio, and the viewport size. Use a transparent `Scene` and `OrthographicCamera`. Add:

```js
const rings = [0.9, 1.25, 1.65].map((radius, index) => {
  const mesh = new THREE.Mesh(
    new THREE.TorusGeometry(radius, index === 1 ? 0.012 : 0.02, 8, 96),
    new THREE.MeshBasicMaterial({
      color: index === 1 ? 0xf5a9c8 : 0xf5ce62,
      transparent: true,
      opacity: 0.18,
    }),
  );
  scene.add(mesh);
  return mesh;
});
```

Create one `BufferGeometry` with 180 points, `PointsMaterial({color: 0xf5ce62,
size: 0.025, transparent: true, opacity: 0.65})`, and deterministic positions
from a local loop. Do not use random values in the render loop.

- [ ] **Step 5: Implement the 2.6-second timeline.** Drive all updates from normalized progress `(performance.now() - startedAt) / 2600` and clamp it to `[0, 1]`. Rotate rings during `0.35–0.95`, pulse the particle opacity at `0.95`, and add the dialog classes `is-charging`, `is-revealed`, and `is-handoff` at the corresponding boundaries. Update `.gacha-progress` with `scaleX`. At `progress >= 1`, call `finish(false)`.

- [ ] **Step 6: Implement skip, Escape, replay, fallback, and cleanup.** `#skip-gacha` calls `finish(false)`. The dialog `cancel` event prevents the browser default and calls `finish(false)`. `replayButton` calls `play(true)`. `finish()` must be idempotent, remove inert and active classes, close the dialog, cancel the RAF, remove the resize listener, dispose every material and geometry, call `renderer.dispose()`, clear the canvas, call `onReveal(replaying)`, and focus `#heading` for the initial run or `#open-settings` for replay. If import or WebGL creation fails, add `gacha-fallback`, keep the semantic card visible, and close through the same finish path.

- [ ] **Step 7: Add purposeful CSS.** In `src/gacha-intro.css`, style the dialog as a full-viewport charcoal summon chamber. Keep the canvas behind the DOM card, use diagonal clipping for the card handoff, and limit glow to the yellow charge ring and pink SSR edge. Add `prefers-reduced-motion: reduce` rules that remove transition/animation and hide the canvas. Preserve a 44px minimum button target and visible focus outline.

- [ ] **Step 8: Run the focused tests and verify they pass.**

Run: `node --test tests/editorial-page.test.js`

Expected: all gacha renderer and existing portfolio assertions pass.

- [ ] **Step 9: Commit the renderer.**

```bash
git add src/gacha-intro.js src/gacha-intro.css tests/editorial-page.test.js
git commit -m "feat: render procedural ssr summon with threejs"
```

### Task 3: Wire gacha lifecycle into page motion and hero handoff

**Files:**
- Modify: `src/motion.js:1-207` to import and initialize `setupGachaIntro`.
- Modify: `src/motion.css` to import or preserve gacha styles without reintroducing old intro selectors.
- Modify: `tests/editorial-page.test.js` with coordinator assertions.

**Interfaces:**
- Consumes `setupGachaIntro` from Task 2.
- Keeps `showHero()` as the existing Anime.js entrance and calls it from the gacha `onReveal` callback.

- [ ] **Step 1: Write the failing wiring assertions.** Add:

```js
test('motion coordinator wires gacha state to hero and idle motion', () => {
  assert.match(motion, /import \{ setupGachaIntro \} from '\.\/gacha-intro\.js'/);
  assert.match(motion, /setupGachaIntro\(/);
  assert.match(motion, /onReveal: showHero/);
  assert.match(motion, /!gachaOpen/);
  assert.match(motion, /shouldPlayInitial\(\)/);
});
```

- [ ] **Step 2: Run the focused test and verify it fails.**

Run: `node --test tests/editorial-page.test.js`

Expected: FAIL because `src/motion.js` does not yet import or initialize the gacha module.

- [ ] **Step 3: Add the coordinator import and state.** Add `import { setupGachaIntro } from './gacha-intro.js';`, declare `let gachaOpen = false;`, and include `!gachaOpen` in both third-party and procedural idle active checks.

- [ ] **Step 4: Initialize the module before the initial hero decision.** After `showHero` is declared, initialize:

```js
const gachaIntro = setupGachaIntro({
  preference,
  onStateChange: open => {
    gachaOpen = open;
    syncIdle();
  },
  onReveal: showHero,
});
```

Then replace the direct `showHero();` at the end with:

```js
if (gachaIntro.shouldPlayInitial()) gachaIntro.play();
else showHero();
```

Use the existing `#gacha-intro`, `.page`, and `#replay-gacha` defaults from
the module rather than duplicating selectors in `motion.js`.

- [ ] **Step 5: Ensure reduced motion and pagehide cleanup remain safe.** On a preference change, call `gachaIntro.destroy()` only when the page is being torn down; when reduced motion becomes active during a summon, let the module finish directly and call `syncIdle()`. Add `window.addEventListener('pagehide', gachaIntro.destroy)`.

- [ ] **Step 6: Run the focused tests and verify they pass.**

Run: `node --test tests/editorial-page.test.js`

Expected: all tests pass and no old `match-intro`, `intro-video`, `finishIntro`, or `rizi-match-intro-seen` selector remains.

- [ ] **Step 7: Commit the wiring.**

```bash
git add src/motion.js src/motion.css tests/editorial-page.test.js
git commit -m "feat: hand off gacha intro to portfolio hero"
```

### Task 4: Update documentation and verify the complete experience

**Files:**
- Modify: `README.md` intro and motion behavior paragraphs.
- Modify: `tests/editorial-page.test.js` only if a final regression is needed.

- [ ] **Step 1: Update README.** State that the site opens with a procedural
  Three.js single-SSR summon, reference the YouTube URL as inspiration only,
  document skip/Escape/replay/reduced-motion behavior, and explain that the
  renderer is destroyed after handoff.

- [ ] **Step 2: Run all source tests.**

Run: `node --test tests/editorial-page.test.js`

Expected: all tests pass.

- [ ] **Step 3: Build production output.**

Run: `npm run build`

Expected: Vite completes successfully. Existing Three.js chunk-size and Lottie
`eval` warnings may remain, but there must be no new build error.

- [ ] **Step 4: Run browser verification.** With the dev server running, verify:

1. First visit opens the dialog and shows `SYSTEM / RESCUE PROTOCOL`, the ring,
   particles, card, and SSR handoff.
2. Skip closes the dialog, focuses `#heading`, and starts hero/idle motion.
3. Escape closes the dialog with the same handoff and no console errors.
4. Settings → `Putar ulang summon` reopens the dialog and returns focus to
   `#open-settings` after handoff.
5. Reduced motion bypasses the dialog, hides the canvas, and shows the hero.
6. Desktop and 390px mobile have no horizontal overflow and the skip button is
   at least 44px tall.
7. Dark and light themes keep the card text readable.
8. After close, `renderer` is disposed and no gacha RAF continues.

- [ ] **Step 5: Run the final hygiene check.**

Run: `git diff --check`

Expected: no output and exit code 0.

- [ ] **Step 6: Commit documentation.**

```bash
git add README.md
git commit -m "docs: document threejs gacha intro"
```
