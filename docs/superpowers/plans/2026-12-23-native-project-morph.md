# Native project morph implementation plan

> Execution: inline, continuing the owner's approved SSR intro and native-scroll morph.

**Goal:** Finish the SSR reveal and add a bounded, native-scroll project scene
without replacing the existing editorial design or hero idle choreography.

**Architecture:** Three.js draws only the summon energy. Semantic HTML draws
the result card, and one controller owns its timer, cancellation and cleanup.
CSS view timelines drive a desktop-only Agri-Sort scene; the default document
is the existing static, accessible composition.

## Constraints

- Intro: 2600ms, once per tab, skip/Escape/replay, reduced-motion bypass.
- Existing portrait only; no YouTube video, new artwork or runtime dependency.
- Pixel ratio at most 1.5; stop and dispose WebGL on every exit path.
- Morph only above 1100px width / 650px height with timeline support and
  motion allowed. At most 70vh additional travel. No wheel/touch/key interception.
- Keep existing copy, destinations, theme controls, and independent idle loops.

## Task 1: Finish intro lifecycle and visual handoff

- [x] Add executable browser regression tests in `tests/motion.browser.js`.
  Check first visit, reveal visibility before handoff, canvas cleanup, skip,
  Escape, replay focus, reduced motion and a delayed Three.js request.
- [x] Run `npm run test:browser` and confirm the missing behaviors fail.
- [x] Correct `src/gacha-intro.js` so timeline progress runs independently of
  module loading; a per-run token rejects late loads from closed/replaced runs.
  Clear timers, geometry, materials, canvas and renderer on completion.
- [x] Use elapsed time for scene motion, not per-frame increments. Keep rings
  facing the viewer and reuse one points buffer. Preserve the original 2600ms
  phase boundaries through `src/gacha-timeline.js`.
- [x] Compose the result card and text without overlap in
  `src/gacha-intro.css`; implement one bounded flash and two diagonal curtains.
- [x] Guard asynchronous hero effects in `src/motion.js` while gacha is open;
  ensure teardown and page-cache return do not disable replay.

## Task 2: Native-scroll project morph

- [x] Add browser assertions for screenshot crop changes across scene progress,
  reverse scrolling, native wheel/PageDown, focus-settled text, and static
  mobile/reduced-motion/no-JS fallback.
- [x] Wrap the existing `.project-sheet` in `.project-scene` in `index.html`.
- [x] Create `src/project-morph.css` and import it in `src/motion.css`.
  Inside `@supports(animation-timeline:view())` and the desktop/motion media
  query, use a named view timeline on the scene, sticky feature sheet,
  transform/crop animation on the preview, and a coordinated panel entrance.
- [x] Exclude the morph feature from the old one-shot IntersectionObserver
  animation. Keep all other section entrances unchanged.
- [x] Disable the scene animations on `:focus-within` and show the complete
  readable end composition. No hidden link may stay outside its panel.

## Task 3: Verify and document

- [x] Run `node --test tests/editorial-page.test.js` and `npm run test:browser`.
- [x] Run `npm run build` and `git diff --check`.
- [x] Capture desktop/mobile intro and morph screenshots in `/tmp/opencode/`.
  Inspect both together; fix defects in one batch and confirm once.
- [x] Update `README.md` with intro/replay/fallback and scroll behavior,
  reference attribution, test commands and existing build warnings.
- [x] Record checks and scoped UI delivery gate in an ignored
  `.agents/reports/` note. Commit only project source, tests and public docs.
  Do not push or merge.
