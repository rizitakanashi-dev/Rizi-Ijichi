# Rizi@Ijichi — Work In Progress

Approved direction: a single-screen temporary portfolio inspired by ramadityo.com.

- Identity: `Rizi@Ijichi`.
- Main heading: `Work In Progress`, split into three large typographic lines when needed.
- Two independent, persisted preferences: dark retro / soft playful theme and original / ASCII character rendering.
- Theme initially follows the operating system. Character initially uses ASCII.
- Quotes in Indonesian rotate every six seconds; provide previous/next and pause controls. Reduced motion defaults to paused and disables reveal transitions.
- Dark palette: midnight blue, ivory typography, muted amber accent. Soft palette: warm cream, forest typography, sage and golden accents.
- Character is the user's supplied transparent illustration at `/Cheerful Blonde Anime Girl Peace Signs.png`. Offer a local file picker for previewing a different image.
- Preserve the supplied transparency without automatic background removal. Render a theme-aware ASCII/pixel version from the same source.
- Desktop: copy left, art right/bottom. Mobile: copy above art, scrolling permitted on short screens.
- Accessible labeled buttons, visible focus, semantic heading/main, image failure state, guarded local storage.
- No fabricated social links, counters, or contact information.

Implementation uses a lightweight Vite vanilla-JavaScript page, CSS tokens, and Canvas 2D. No backend is necessary.
