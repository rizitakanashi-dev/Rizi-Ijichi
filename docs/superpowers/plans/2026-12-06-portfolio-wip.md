# Portfolio WIP Implementation Plan

**Goal:** Ship the approved temporary portfolio with independent theme and character controls.

**Architecture:** Vite serves a semantic HTML page; CSS tokens control both themes. An isolated Canvas renderer preserves source transparency and produces original and ASCII views from one source.

**Tech Stack:** Vite, JavaScript modules, CSS, Canvas 2D, Playwright for verification.

## Tasks
- [x] Create `package.json`, `index.html`, and `src/style.css` with responsive layout and accessible controls.
- [x] Create `src/main.js` for persisted preferences, quote navigation/pause, reduced-motion behavior, and local image selection.
- [x] Create `src/character.js` with boundary background removal, ASCII rendering, resize/theme redraw, and image-error handling.
- [x] Document image installation and commands in `README.md`.
- [x] Run production build and Firefox browser checks for all four combinations, persisted choices, keyboard controls, responsive overflow, quote rotation, reduced motion, local image selection, and transparent-background / preserved-clothing pixels using the supplied illustration.

## Asset requirement
The supplied transparent image is saved as `public/Cheerful Blonde Anime Girl Peace Signs.png` for permanent use. The file picker previews images locally without uploading them.
