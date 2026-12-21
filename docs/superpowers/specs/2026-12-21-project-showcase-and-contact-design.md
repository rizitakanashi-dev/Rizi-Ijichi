# Project Showcase and Contact Design

## Goal

Update Rizi's portfolio so it presents real projects and gives visitors clear ways to explore the code and make contact. Preserve the existing anime editorial visual identity and Indonesian conversational voice.

## Approved direction

Replace the single planned-project feature with a project showcase. Lead with Agri-Sort AI because it has a live demo and a clear product story. Follow it with Rexizo Assistant, Absensi TEFA, and AT Frontend. Keep AI Workload Manager as a planned project with a link to its repository. Add a compact contact area with the public links listed in the GitHub profile README.

## Project content

- **Agri-Sort AI** — Computer vision quality control and smart pricing for horticultural produce. The repository describes YOLO11, React, and FastAPI. Link to the repository and the live Vercel demo.
- **Rexizo Assistant** — A local-first AI assistant with surveillance capabilities, a local web dashboard, and a Python/FastAPI backend. Link to the repository. Do not imply a public hosted demo.
- **Absensi TEFA** — A REST API for attendance and daily work logs built with ASP.NET Core, MySQL, and JWT. Link to the repository. Do not imply a public hosted demo.
- **AT Frontend** — A React and TypeScript frontend for the AbsensiApp attendance and daily work log system. Link to the repository and the live Vercel demo.
- **AI Workload Manager** — Keep the existing planned-project status and add a repository link. The repository README does not currently contain enough detail for a fuller project description.

Project entries should use short descriptions and readable technology labels. Avoid unsupported claims about Rizi's specific role, project outcomes, usage, or performance.

## Contact links

Add links from the public profile README for GitHub, email, Instagram, Discord, and WhatsApp:

- GitHub: `https://github.com/rizitakanashi-dev`
- Email: `mailto:rizitakanashi@gmail.com`
- Instagram: `https://instagram.com/rizi.belajar_coding`
- Discord: `https://discord.com/users/rizi00`
- WhatsApp: `https://wa.me/6283877800002`

Use text labels so the links remain understandable without icons. Use normal same-tab navigation. The supplied Discord URL uses a username instead of the numeric ID required by Discord profile URLs: display `rizi00` with a copy button and live success/failure feedback rather than publish a broken profile link.

## Layout and behavior

- Keep the existing charcoal, yellow, and pink editorial style and responsive layout.
- Change the navigation label from “Rencana proyek” to “Proyek” and point it to the showcase.
- Give Agri-Sort AI the strongest visual emphasis, then show the remaining projects as compact editorial entries separated by rules rather than nested cards.
- Keep AI Workload Manager visually distinct as a planned project.
- Add a contact section or closing contact row with the five approved links.
- Use semantic headings, accessible link names, visible focus states, and mobile-friendly hit areas.
- Do not fetch project data at runtime; keep the curated content static in the portfolio.

## Acceptance criteria

1. All five approved projects appear with accurate status and repository links.
2. Agri-Sort AI and AT Frontend link to their verified live demos; other projects are not presented as hosted demos.
3. GitHub, email, Instagram, and WhatsApp are reachable using readable labels. The Discord username is visible and can be copied, with manual-copy instructions if clipboard access fails.
4. The project showcase and contact links fit the existing visual direction and work on narrow mobile screens without horizontal overflow.
5. Existing appearance settings, quote controls, and character behavior remain functional.
6. README project and asset descriptions match the current portfolio after the update.
