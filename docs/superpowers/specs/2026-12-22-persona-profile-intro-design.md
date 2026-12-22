# Profile File Intro Design

## Goal

Replace the current VICTORY match-result intro with a short, anime-editorial profile reveal inspired by the bold, asymmetric menu language of Persona 5. Use the visual principles as inspiration; do not reproduce its logo, interface assets, or exact layout.

## Visual direction

- Reading this as: a personal portfolio intro for visitors meeting Rizi, in an anime-editorial game-menu style, dial ENERGY 3 / RHYTHM 3 / MOTION 3.
- Keep the full-screen charcoal backdrop and the portfolio's yellow and pink accents.
- Make the existing anime portrait the focal point on the right at desktop sizes.
- Set a compact `PROFILE / RIZI` label opposite the portrait, with large `RIZI` type and `AI / ML learner` as supporting copy. The label anchors the composition as an identity card; the oversize name is the single focal point.
- Use angled planes, clipped edges, and high-contrast editorial type to create a kinetic game-menu feel without battle/result language.
- On narrow screens, stack the profile label and supporting copy while preserving a clear portrait silhouette and a reachable skip control.

## Motion and timing

1. Reveal the profile label over the charcoal field.
2. Uncover the portrait with an angled mask.
3. Stagger in `RIZI` and `AI / ML learner`.
4. End with a short diagonal wipe into the existing hero.

Target total duration is about 2.8 seconds. Keep the intro automatic and once per tab session, with the existing skip control and Escape behavior. Reduced-motion preference should bypass the animated intro and expose the hero directly.

## Implementation boundaries

- Replace the VICTORY-specific intro markup, animation selectors, and styles.
- Reuse Anime.js for the intro timeline and retain the current hero entrance and idle behavior.
- Keep the dialog semantics, focus behavior, skip control, and existing session storage key unless implementation testing finds a concrete accessibility or lifecycle issue.
- Vanta.js and Lottie remain hero-only effects; do not add dependencies or external intro assets.

## Verification

- Run the editorial page tests and production build.
- Browser-check first-visit intro, skip, replay, reduced motion, desktop/mobile layout, and transition into the hero.
- Check for runtime errors and `git diff --check` failures.

## References

- [Visual Design of Games — Practice & Analysis of Persona 5 Royal](https://medium.com/game-design-fundamentals/visual-design-of-games-practice-analysis-of-persona-5-royal-61a5c18ba9c1): high-contrast palette and assertive composition.
- [Game UI Database — Persona 5 menu screens](https://www.gameuidatabase.com/index.php?set=1&scrn=901&plat=1&series=36&tag=84): menu-screen reference for hierarchy and motion framing.
