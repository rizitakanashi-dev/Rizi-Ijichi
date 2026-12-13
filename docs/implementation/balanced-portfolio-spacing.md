# Balanced Portfolio Spacing

## Goal

Apply layout A by reducing excess vertical space while keeping the portfolio readable, distinctive, and responsive.

## Approach

Update the existing editorial rules in `src/style.css` rather than appending another override block. Reduce the desktop hero reserve and lower-section padding moderately, then tune tablet and narrow-phone hero stages to match their stacked layouts. Keep the page content, palette, typography, imagery, and controls intact.

## Work steps

1. Adjust desktop hero height from 730px to 670px and its title-to-intro top-padding formula from `clamp(100px, 21.5vw, 344px) + 36px` to `clamp(100px, 18.5vw, 296px) + 24px`; reduce the 1600px hero height from 790px to 720px.
2. At 701px–900px, set hero height to 790px, top padding to 460px, illustration stage to 400px, and proportionally reduce the default, Poster, and Autumn image heights.
3. At 560px and below, set hero top padding to 330px, illustration stage to 245px, and proportionally reduce the default, Poster, and Autumn image heights while retaining the Eyepatch fit rule.
4. Tighten About spacing to 44px desktop, 34px tablet, and 28px narrow mobile; set desktop grid gap to 36px.
5. Tighten project section padding to 32px top / 38px bottom on desktop and 25px on narrow mobile. Set closing padding to 36px desktop and 30px narrow mobile, with a 48px desktop column gap.
6. Run the existing tests and production build, then check overflow and hero layout at 390px, 768px, 1440px, and 1600px in both themes. Check each character choice at mobile and desktop widths.

## Browser refinements

- Keep the illustration inside the middle grid column at 901px–1150px so the portrait cannot cross into either text column.
- Use 21.5vw for the narrow-mobile poster title so the entire word remains visible.
- Leave a visible gap between the clipped illustration stage and the introduction on tablet and mobile.

## Acceptance checks

- The hero becomes shorter without the heading, intro, information rail, or portrait colliding.
- Lower sections retain visible separation and comfortable text line-height.
- No horizontal overflow or clipped copy appears at the listed breakpoints.
- Existing theme and character selections continue to render.

## Verification results

- PASS, R-03/R-34: Chromium checks at 320, 390, 560, 561, 700, 701, 768, 900, 901, 1024, 1150, 1151, 1440, and 1600px found no horizontal overflow or visible portrait/introduction overlap in either theme. The narrow-mobile poster title fits its container.
- PASS, R-26/R-35: At 390, 901, and 1440px, Peace, Poster, Autumn, and Eyepatch loaded; ASCII switched on and off; a local PNG loaded; settings opened and closed; next/previous quote buttons changed the quote number; pause changed its pressed state; visible About and project links were clicked and their destinations existed. No page errors were recorded.
- PASS, R-32/R-39: Settings opened with Enter and closed with Escape at those three widths; screenshots show the keyboard focus outline. Existing native controls, labels, reduced-motion rules, and 44px control sizes are retained.
- PASS, R-33/R-40: Changes were made directly in the CSS. Image/canvas dimensions and high-priority hero loading remain intact, confirmed by the existing structural tests.
- PASS, R-05/R-20/R-31 and craftsmanship: Spacing follows the selected balanced editorial direction. A shorter hero and tighter section padding reduce idle space; separate text columns and a central illustration preserve hierarchy. Mobile, tablet, and laptop screenshots were inspected.
- PASS: All four tests in `tests/editorial-page.test.js`, the Vite production build, and `git diff --check` completed successfully.

Other delivery-gate blocks outside this bounded spacing edit: not applicable.
