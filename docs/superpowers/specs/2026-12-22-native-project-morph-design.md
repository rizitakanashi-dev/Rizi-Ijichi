> **Superseded (2026-12-25):** the single-scene project morph has been replaced
> by the five-stage bento board after the hero. See `README.md`,
> `src/bento-scroll.js`, and `src/bento.css`. This document is kept as history.

# Native-scroll project morph

## Approved direction

Adapt `/home/Rizi/Pictures/bento-morph-studio.html` as a motion reference,
not as a replacement design. The owner selected **morph + normal scrolling**.
Keep the anime editorial palette, typography, project content, working links,
and independent hero idle motion.

## Scope

- A short sticky scene around the existing Agri-Sort AI feature on desktop.
- Scroll expands its cropped screenshot from a framed preview into the
  existing image-and-project-information composition. Panels share an edge;
  the text itself is never stretched.
- Take the reference's measured crops, continuous panel relationship, and
  slow-start/soft-settle easing. Do not copy its studio identity, typeface,
  imagery, fabricated metrics, text-typing sequence, or full-screen navigation.
- All other projects and the contact section keep their natural document flow.
- The SSR intro remains a separate, automatic 2.6-second first-visit sequence.

## Interaction

Use native vertical scrolling. Never intercept wheel, touch, PageDown, Space,
or arrow keys. Do not add snapping, a replacement scrollbar, or artificial
scroll velocity. A desktop scene adds at most 70vh of scroll travel.

Only enhance when the viewport is at least 1100px wide and 650px high,
reduced motion is off, and the browser supports scroll-driven animations.
Otherwise render the existing editorial layout immediately. No JavaScript
or animation support must still leave all content and links available.

Keyboard focus inside the scene settles it to its readable end composition.
Anchor navigation to projects or contact must reach the actual destination.
Resizing, changing theme, and toggling reduced motion must not strand hidden
content or leave a pinned empty region.

## Boundaries and performance

`src/project-morph.css` owns the bounded sticky composition and native scroll
timeline. Existing project HTML is reused with one scene wrapper. No new
image, font, runtime library, render loop, or external request is required.
Remove the old one-shot reveal only from this enhanced feature so it does
not compete with the scroll timeline; preserve other section effects.

## Visual reasons

- A continuous shared edge connects the screenshot to the project it explains.
- The large crop gives the real product screenshot a focal moment, without
  replacing the established editorial hierarchy with a generic bento grid.
- Yellow retains the feature's existing emphasis; all text keeps the current
  theme-safe foreground colors.
- Motion is limited to this one project scene. Mobile reading remains quiet.

## Verification

Browser tests cover the scene before, during, and after scrolling, reverse
scroll, keyboard focus, wheel/PageDown navigation, project and contact anchors,
desktop and phone widths, short landscape, both themes, reduced motion, and
no-JavaScript fallback. Confirm there is no horizontal overflow, clipped
interactive content, console error, or extra idle render loop.
