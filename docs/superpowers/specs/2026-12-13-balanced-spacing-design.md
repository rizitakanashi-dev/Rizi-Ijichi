# Balanced Portfolio Spacing Design

## Goal

Make the portfolio feel more complete by reducing leftover vertical space while preserving the calm editorial pacing and clear anime-character focal point.

## Approved direction

Use layout A, “Ritme seimbang.” Shorten the hero moderately, bring its introductory content closer to the oversized title, and tighten section padding by a smaller amount. Retain clear separations between sections and comfortable text line-height. The central character remains prominent; content is not added just to fill space.

## Scope

- Adjust responsive spacing and hero dimensions in `src/style.css` only.
- Desktop hero minimum height changes from 730px to 670px, with the 1600px breakpoint changing from 790px to 720px.
- Reduce the desktop hero top-padding formula from `clamp(100px, 21.5vw, 344px) + 36px` to `clamp(100px, 18.5vw, 296px) + 24px`.
- At tablet widths (701px–900px), reduce hero minimum height from 850px to 790px, top padding from 500px to 460px, and the reserved illustration stage from 450px to 420px.
- At narrow mobile widths (560px and below), reduce the hero top reserve from 360px to 330px and the illustration stage from 285px to 260px, keeping the portrait proportional to the stage.
- Reduce desktop About padding from 58px to 44px and its grid gap from 45px to 36px. Use 34px tablet and 28px narrow-mobile section padding.
- Reduce desktop project section padding from 38px/48px to 32px/38px, with narrow-mobile padding changing from 30px to 25px.
- Reduce the closing section padding from 45px to 36px and column gap from 60px to 48px; use 30px narrow-mobile padding.

## Constraints

- Keep the existing charcoal, golden-yellow, pink, and warm-light palette.
- Keep all existing copy, sections, character choices, image handling, theme controls, ASCII mode, and quote behavior.
- Do not add new assets, decorative elements, or content to occupy space.
- Preserve minimum tap targets, readable text, reduced-motion behavior, and the current character positioning rules.

## Acceptance criteria

1. The desktop opening feels shorter and more connected without making the hero copy or character collide.
2. About, project, and closing sections read as one page with balanced gaps, not as compressed blocks.
3. At 390px, 768px, 1440px, and 1600px viewport widths, there is no horizontal overflow, clipped copy, or collision between the intro and the character.
4. Both dark and light themes retain their current contrast and layout.
5. Existing character choices continue to fit the updated hero at mobile and desktop sizes.

## Decision reasons

- **Spacing:** reduce only the oversized top reserve and large section paddings; retain margins around reading groups so density improves without crowding.
- **Hero composition:** keep the same title, portrait, and information rails so the user’s chosen editorial direction remains recognizable.
- **Responsive behavior:** tune tablet and narrow-phone values separately because the character stage and text stack differently at those widths.
