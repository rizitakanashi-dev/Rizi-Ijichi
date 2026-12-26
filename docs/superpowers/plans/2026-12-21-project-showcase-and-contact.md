# Project Showcase and Contact Implementation Plan

> **For agentic workers:** Execute inline with the executing-plans workflow. Track the tasks below and validate the complete page in a browser.

**Goal:** Present five curated projects and the owner's public contact channels in the existing portfolio.

**Architecture:** Keep the showcase and contacts in semantic, static HTML. Extend the existing editorial CSS; add only a small Discord-copy handler to the current JavaScript entry point. No runtime GitHub requests or new dependencies.

**Tech Stack:** HTML, CSS, vanilla JavaScript, Vite, Node.js test runner.

## Global Constraints

- Follow the approved design in `docs/superpowers/specs/2026-12-21-project-showcase-and-contact-design.md`.
- Preserve the charcoal, golden-yellow, and pink identity and both working themes.
- Display repository-supported descriptions; present AI Workload Manager as a planned project.
- Use the public demo URLs for Agri-Sort AI and AT Frontend only.
- Keep character settings, ASCII rendering, and quote controls functional.
- Discord's supplied URL contains a username rather than the required numeric profile ID. Display and copy the public username `rizi00` instead of presenting a broken profile link.
- Use same-tab navigation for external links and native buttons for actions.

## Task 1: Project showcase

**Files:** `index.html`, `src/style.css`, `tests/editorial-page.test.js`.

- [x] Change the navigation destination to `#proyek`; add `#kontak`.
- [x] Add the `#proyek` section with an Agri-Sort AI feature using the current yellow two-column project panel. Include its QC/smart-pricing description, React/FastAPI/YOLO11 labels, repository, and Vercel demo.
- [x] Add ruled project entries for Rexizo Assistant (React, Python, OpenCV), Absensi TEFA (ASP.NET Core, MySQL, JWT), and AT Frontend (React, TypeScript, Vite). Each entry includes a specific repository link; only AT Frontend includes a demo link.
- [x] Retain `#rencana` on the compact AI Workload Manager planned-project entry and add its repository link.
- [x] Use flexible action rows and single-column project entries on mobile. Keep links at least 44px high and use theme-aware foreground colors.
- [x] Update the existing navigation regression check for `#proyek` and the added contact section. Run `node --test tests/editorial-page.test.js`.

## Task 2: Contact section and documentation

**Files:** `index.html`, `src/style.css`, `src/main.js`, `README.md`.

- [x] Add a semantic contact section before the closing quote section. Use a prominent `mailto:rizitakanashi@gmail.com` link and readable GitHub, Instagram, and WhatsApp links from the approved spec.
- [x] Add a native button for copying Discord username `rizi00`. Use `navigator.clipboard.writeText('rizi00')`; report success in a `role="status"` element. On failure, display the username for manual copying.
- [x] Style the contact area as an editorial two-column section; stack it on phones and allow long handles/email to wrap.
- [x] Update README to describe the actual default theme, character options and assets, five projects, demo destinations, and contact editing locations.

## Task 3: Verification and review

**Files:** the implementation files above; save temporary screenshots/checks outside tracked source.

- [x] Run `node --test tests/editorial-page.test.js`, `npm run build`, and `git diff --check`.
- [x] Run the page and check 390px, 768px, and 1440px layouts in both themes for document overflow and clipped new content.
- [x] Check navigation anchors, project destinations, contact destinations, Discord-copy success/failure, keyboard focus, appearance dialog, themes, ASCII mode, character choices, and quote controls.
- [x] Capture desktop and mobile screenshots; record verification results and any material limitations.
- [x] Review the diff against the approved spec and leave the work on its feature branch for owner integration.

## Design reasons

- Keep the existing colors and condensed headings so the additions belong to the owner's anime editorial identity (ENERGY 3 / RHYTHM 2 / MOTION 1).
- Give Agri-Sort AI the yellow feature panel to prioritize the project with a concrete computer-vision story and public demo.
- Use ruled rows for secondary projects so descriptions, technology labels, and actions stay readable without nested cards.
- Keep the planned project smaller and explicitly labeled to distinguish intention from demonstrated work.
- Use text contact labels and a large email link so visitors can identify each destination without relying on icons.
- Keep new interactions limited to direct links and copying a public handle; static content needs no loading or empty states.

## Verification results

- Node regression suite: 4 tests passed. Vite production build passed. `git diff --check` passed.
- Headless Brave/CDP: no document overflow, clipped showcase/contact content, or new link/button heights below 44px at 320, 390, 768, and 1440 pixels in both themes.
- New section text contrast: minimum 8.13:1 in dark mode and 6.20:1 in light mode, measured from computed foreground and background colors.
- Clicked Proyek, Kontak, Tentangku, and the identity link: each reached its intended anchor.
- Clicked Discord: clipboard readback was `rizi00`. Simulated clipboard rejection: manual-copy instructions appeared.
- Quote next/previous updated the counter; pause/resume updated the button's pressed state.
- Opened appearance settings, changed theme and ASCII mode with keyboard input, selected all four characters, closed with Escape and the close button, and checked focus return. No runtime exceptions or browser error logs were observed during these checks.
- Inspected every project/contact link destination against the GitHub sources. Both public demo pages loaded over HTTP; authenticated app workflows and external contact applications were outside this portfolio change.
- Screenshots: `/tmp/opencode/portfolio-projects-desktop.png`, `/tmp/opencode/portfolio-projects-mobile.png`, `/tmp/opencode/portfolio-contact-light.png`, `/tmp/opencode/portfolio-contact-mobile.png`.
- Scoped UI delivery gate: PASS for sourced copy, native interactions, responsive layout, both themes, contrast, and keyboard settings behavior. No new assets, runtime data fetches, or motion were added.
