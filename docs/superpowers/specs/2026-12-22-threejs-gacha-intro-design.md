> **Superseded (2026-12-25):** the gacha intro has been removed at the owner's
> request. The portfolio now opens directly on the hero and uses the five-stage
> native-scroll bento board described in `README.md`, implemented in
> `src/bento-scroll.js` and `src/bento.css`. This document is kept as history.

# Three.js SSR Gacha Intro Design

## Goal

Restore a short intro for the portfolio, but replace the rejected profile-file
and rendered-video approaches with a procedural single-SSR summon. The intro
should feel like a high-rarity reveal from *Chaos Zero Nightmare* without
copying its logo, UI, characters, or proprietary animation assets.

## Reference and licensing boundary

The motion reference is the search result [10x Pull and THIS Happens… Kayron
Appears | Chaos Zero Nightmare](https://www.youtube.com/watch?v=RkEAi_AQ5Po),
a no-commentary full-summon clip. The YouTube clip is reference material only:
it is not downloaded, embedded, or shipped with the portfolio. The final
effect is an original Three.js reconstruction using the existing portfolio
portrait.

## Visual direction

Reading this as: a personal developer portfolio for visitors meeting Rizi, in
an anime game-summon language, dial ENERGY 3 / RHYTHM 3 / MOTION 3.

- **Palette:** charcoal is the stage, yellow marks the SSR charge, and pink
  marks the rare-result edge. These are the existing portfolio colors, so the
  intro belongs to the page instead of becoming a separate theme.
- **Focal point:** one holographic result card. The ring and particles point
  toward it; they do not compete with the portrait or copy.
- **Typography:** existing Barlow Condensed and DM Sans remain the voice. The
  condensed face gives the result card the game-poster impact while DM Sans
  keeps the status text readable.
- **Texture:** a restrained scanline and particle field establish the summon
  chamber. They are limited to the intro canvas and are removed when it closes.

## Timeline

The default sequence is 2.6 seconds:

1. **0.00–0.35s, system lock:** a small `SYSTEM / RESCUE PROTOCOL` label and
   scan line appear over a dark field.
2. **0.35–0.95s, charge:** a summon ring rotates and contracts while particles
   gather toward the center. Yellow is introduced only at the charge peak.
3. **0.95–1.35s, rarity break:** a holographic card snaps upward, pink edge
   light crosses it, and one short SSR flash confirms the reveal.
4. **1.35–2.15s, result:** the existing anime portrait resolves inside the
   card with `RIZI`, `SSR`, and `AI / ML LEARNER`. The card gets a subtle tilt,
   not a continuous floating loop.
5. **2.15–2.60s, handoff:** two diagonal masks split the card and expose the
   portfolio hero beneath it.

## Architecture

- `#gacha-intro` is an accessible dialog containing a canvas, semantic result
  text, a skip button, and a non-semantic progress bar.
- `src/gacha-intro.js` owns the Three.js renderer, scene objects, timeline,
  cleanup, and reduced-motion fallback. It exposes `setupGachaIntro()` and
  `destroyGachaIntro()` so the page motion controller does not own WebGL
  details.
- Three.js is loaded dynamically only when the intro is actually shown. The
  renderer uses a capped pixel ratio, a small fixed particle count, and a
  canvas sized to the viewport. It is destroyed after handoff, so the hero's
  Vanta renderer remains the only long-lived WebGL effect.
- The portrait texture is loaded from the existing local image. No new image,
  video, font, or external runtime dependency is introduced.

## Interaction and accessibility

- The intro runs once per tab session on a direct visit, with a replay action
  available from the settings dialog.
- `Lewati summon` and Escape close the dialog immediately and focus the hero
  heading or the settings trigger when replaying.
- The dialog traps focus natively, has a labelled result, and keeps the
  canvas decorative with `aria-hidden="true"`.
- `prefers-reduced-motion: reduce` skips the animated sequence and shows the
  hero directly. The replay control remains available but does not start a
  WebGL animation in that mode.
- If Three.js fails to load or the context cannot be created, the intro uses a
  static result card with the same copy and skip behavior, then closes on the
  normal short timeout.

## Verification

- Unit-level source tests verify the dialog semantics, Three.js lifecycle,
  once-per-session behavior, skip/replay wiring, reduced-motion branch, and
  cleanup.
- Production build verifies the dynamic Three.js import and asset paths.
- Browser checks cover first visit, SSR reveal, skip, Escape, replay, reduced
  motion, desktop, mobile width, theme switching, and absence of console
  errors.
- `git diff --check` must pass.
