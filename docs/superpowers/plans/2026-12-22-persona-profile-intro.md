# Persona-Inspired Profile Intro Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the VICTORY match-result intro with a short Persona 5-inspired profile reveal that transitions into the existing portfolio hero.

**Architecture:** Keep the existing native dialog and session lifecycle. Replace its contents with a profile label, portrait, name, and role; animate these elements with the existing Anime.js dependency and preserve a CSS fallback. Keep Vanta.js and Lottie attached only to the hero.

**Tech Stack:** HTML, CSS, Anime.js 5, Vite, Node.js built-in test runner, browser-use.

## Global Constraints

- Keep the charcoal backdrop and the portfolio's yellow and pink accents.
- Use the existing anime portrait as the desktop focal point on the right; stack the profile content on narrow screens.
- Use diagonal masks, clipped edges, and high-contrast editorial typography without battle/result language.
- Target an automatic intro duration of about 2.8 seconds, once per tab session.
- Preserve skip, Escape, focus behavior, and reduced-motion bypass.
- Add no dependencies or external intro assets.
- Do not reproduce Persona 5 logos, interface assets, or exact layouts.

---

## File Map

- `index.html`: intro dialog content and accessible labels.
- `src/motion.css`: responsive profile-file composition, entrance/exit fallback animations, and intro-specific keyframes; keep hero idle rules intact.
- `src/motion.js`: Anime.js profile sequence and synchronized 2.8-second timer; keep existing hero, idle, Vanta, and Lottie behavior.
- `tests/editorial-page.test.js`: intro semantic regression coverage.
- `README.md`: update intro behavior description.

### Task 1: Replace VICTORY intro content with profile semantics

**Files:**
- Modify: `tests/editorial-page.test.js`
- Modify: `index.html:23-37`

**Interfaces:**
- Produces: `#intro-title` with visible text `RIZI`, `#intro-description` with `AI / ML learner`, a decorative intro portrait, and the existing `#skip-intro` button.
- Preserves: `#match-intro` dialog ID, `aria-labelledby`, `aria-describedby`, and skip button ID.

- [ ] **Step 1: Write a failing regression test**

Add a test to `tests/editorial-page.test.js` that asserts the intro title is RIZI, the description contains AI / ML learner, the dialog keeps its skip button and labels, and the intro no longer contains `VICTORY` or `Ronde berikutnya`.

```js
test('intro introduces the portfolio profile instead of a match result', () => {
  assert.match(html, /<dialog id="match-intro"[^>]*aria-labelledby="intro-title"[^>]*aria-describedby="intro-description"/);
  assert.match(html, /<h2 id="intro-title"[^>]*>RIZI<\/h2>/);
  assert.match(html, /id="intro-description"[^>]*>AI \/ ML learner/);
  assert.match(html, /id="skip-intro"/);
  assert.doesNotMatch(html, /VICTORY|Ronde berikutnya/);
});
```

- [ ] **Step 2: Run the focused test and verify it fails**

Run: `node --test tests/editorial-page.test.js`

Expected: the new intro test fails because the current intro still uses VICTORY and match-result copy.

- [ ] **Step 3: Replace the intro markup**

Replace only the children of `#match-intro` with a compact profile-file structure: an `Rizi@Ijichi.` brand label, a decorative image using `/Cheerful Blonde Anime Girl Peace Signs.png`, a `PROFILE / RIZI` kicker, an `h2` containing `RIZI`, the accessible description `AI / ML learner`, one supporting line about building ideas with code, the existing skip button, and the timer. Keep the portrait decorative with `alt=""` and `aria-hidden="true"` because the dialog heading and description provide its introduction.

- [ ] **Step 4: Run the focused tests and verify they pass**

Run: `node --test tests/editorial-page.test.js`

Expected: all tests pass, including the new profile-intro test.

- [ ] **Step 5: Commit the semantic intro change**

```bash
git add index.html tests/editorial-page.test.js
git commit -m "feat: replace match intro with profile identity"
```

### Task 2: Implement the profile reveal motion and responsive layout

**Files:**
- Modify: `tests/editorial-page.test.js`
- Modify: `src/motion.css`
- Modify: `src/motion.js`

**Interfaces:**
- Consumes: `#intro-title`, `#intro-description`, the intro portrait, and `#skip-intro` from Task 1.
- Produces: a roughly 2.8-second intro where portrait and profile copy enter before a diagonal wipe reveals the hero.

- [ ] **Step 1: Write a failing intro-motion regression test**

Extend the test file's existing `Promise.all` reads with `src/motion.css` as `motionCss` and `src/motion.js` as `motionJs`. Add a test that checks the intro motion styles include the profile portrait and profile text selectors, a mobile layout rule, and the `prefers-reduced-motion: no-preference` boundary; assert `src/motion.js` schedules intro finish at 2800 ms and starts the exit wipe at 2250 ms.

```js
test('profile intro has responsive styling and a 2.8-second timeline', () => {
  assert.match(motionCss, /\.intro-portrait/);
  assert.match(motionCss, /\.intro-profile-copy/);
  assert.match(motionCss, /@media\s*\(max-width:\s*600px\)/);
  assert.match(motionCss, /prefers-reduced-motion:\s*no-preference/);
  assert.match(motionJs, /setTimeout\(finishIntro, 2800\)/);
  assert.match(motionJs, /\}, 2250\)/);
});
```

- [ ] **Step 2: Run the focused test and verify it fails**

Run: `node --test tests/editorial-page.test.js`

Expected: the new test fails because existing styles and timing target the VICTORY layout and the intro timer is 3200 ms.

- [ ] **Step 3: Implement the responsive profile composition**

Replace VICTORY-specific CSS selectors and keyframes with profile-intro rules. At desktop widths, place the angular-masked portrait on the right and `PROFILE / 01`, `RIZI`, role, and supporting line on the left. Use the existing charcoal, yellow, and pink palette, Barlow Condensed for the name, and the existing font/body tokens. At `max-width: 600px`, stack text and portrait with the portrait silhouette and skip control remaining visible. Keep the current reduced-motion media boundary so entrance animations do not run when reduced motion is requested.

- [ ] **Step 4: Implement Anime.js and CSS fallback timing**

In `src/motion.js`, replace only the VICTORY-specific intro timeline selectors with sequential label, portrait-mask, title, and role reveals. Start the diagonal exit wipe at 2250 ms, call `startHero` at the same point, and finish the intro at 2800 ms. Change the timer bar to 2800 ms. Update CSS fallback delays/durations to match the same entrance and exit timing. Retain the current skip, close, focus, session-storage, and reduced-motion paths.

- [ ] **Step 5: Run the focused tests and verify they pass**

Run: `node --test tests/editorial-page.test.js`

Expected: all tests pass.

- [ ] **Step 6: Commit the responsive animation change**

```bash
git add src/motion.css src/motion.js tests/editorial-page.test.js
git commit -m "feat: animate profile intro reveal"
```

### Task 3: Update documentation and verify the complete intro flow

**Files:**
- Modify: `README.md:24-26`
- Verify: `index.html`, `src/motion.css`, `src/motion.js`, `tests/editorial-page.test.js`

**Interfaces:**
- Consumes: the completed profile intro from Tasks 1 and 2.
- Produces: documentation and verification for first visit, replay, skip, reduced motion, mobile layout, and the hero transition.

- [ ] **Step 1: Update the README intro description**

Replace the VICTORY-specific description with the profile reveal, Anime.js motion, approximate duration, skip/replay behavior, and reduced-motion behavior. Retain the paragraph's existing hero idle and Vanta/Lottie descriptions.

- [ ] **Step 2: Run the test suite and production build**

Run: `node --test tests/editorial-page.test.js && npm run build`

Expected: all editorial tests pass and Vite produces the production build.

- [ ] **Step 3: Browser-check the intro flow**

With `npm run dev`, verify first-visit entry, title/portrait sequence, diagonal exit into the hero, skip button, Escape close, replay from settings, reduced-motion bypass, and a 390 px wide viewport. Confirm no runtime errors.

- [ ] **Step 4: Check whitespace and commit documentation**

Run: `git diff --check`

Then commit:

```bash
git add README.md
git commit -m "docs: describe profile intro"
```
