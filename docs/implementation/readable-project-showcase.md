# Readable project showcase

The owner requested larger type and a more creative composition after the initial project showcase shipped.

- Keep the existing Barlow Condensed / DM Sans pairing and charcoal, yellow, pink, and warm-light palette.
- Project descriptions use 18px text, with 20–22px for the larger Rexizo feature. Technology labels use 15px, action links 16px, and contact handles 16px.
- Agri-Sort AI pairs its project story with a real screenshot of the public demo. `public/agri-sort-preview.webp` was captured on 21 December 2026, resized to 1200 × 800, and compressed as WebP. It is not a fabricated app mockup.
- The secondary showcase uses a large Rexizo column alongside the related attendance backend and frontend. Narrow screens return to natural reading order in one column.
- The pink contact panel marks the transition from browsing projects to making contact. Larger text links remain the primary interaction.
- Introduction, learning, navigation, quotes, and footer text were also enlarged for consistency.

## Verification

- `node --test tests/editorial-page.test.js`: 4 passing tests.
- `npm run build`: successful production build.
- `git diff --check`: no whitespace errors.
- Browser checks at 320, 390, 768, 1024, and 1440 pixels in both themes: no document overflow or clipped showcase/contact text. Visible navigation and new project/contact controls are at least 44px high.
- Measured text contrast in the changed showcase/contact sections: minimum 8.13:1 in dark mode and 6.20:1 in light mode.
- Mobile project/contact navigation, settings open/close, and Discord copy verified with real input. Clipboard readback was `rizi00`. No runtime exceptions were observed.
- The Impeccable detector reported a static hierarchy warning from `index.html`, treating all externally styled headings as 16px. Rendered browser measurements resolve this warning: mobile section heading 70px, featured project heading 64px, and body 18px.
- Desktop and mobile screenshots are stored in `/tmp/opencode/portfolio-bolder-*.png` for this session.
