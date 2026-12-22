# TrueConcept.ai – Landing page (plain HTML + CSS)

Open `index.html` in a browser, or serve the folder with any static server. No build step.

## Structure
- `index.html` – semantic page, sections in order: announcement, navbar, hero, problem, solution, why, features, how it works, audience, comparison, accuracy & trust, final CTA, FAQ, footer
- `css/tokens.css` variables · `base.css` reset/layout · `components.css` buttons, cards, app mockups · `sections.css` per section · `animations.css` motion · `responsive.css` 1280/1024/768/480
- `js/chat-demo.js` hero chat animation · `js/demo-chat.js` interactive Demo window (Light/Dark toggle is CSS only; replies are the `ANSWERS` object + `DEMO_TEXT` at the top of the file, no API)
- `js/main.js` – scroll reveal, navbar state/active link, mobile menu (FAQ, tabs, hovers are CSS only)
- `assets/icons/` one SVG per icon (inlined in the HTML so they inherit colour) · `assets/images/` · `assets/fonts/` (Google Fonts are linked)

## Conventions
BEM names (`block__element--modifier`), one token file, no inline styles, no `!important`.
Reveal: add `data-animate="fade-up|fade-in|scale-in|slide-right|lines"` (+ `data-delay="1-8"`); `main.js` adds `.is-inview`.
Hidden start states only exist under `html.js` and motion-OK; content is visible without JS or with reduced motion.

## Image placeholders (`.img-placeholder`) – replace with real photos
1. Audience panels ×5, 1200×403 (`.audience-panel__bg--1…5`; JEE/NEET is `--3`)
2. Final CTA and FAQ doubt-card texture overlays were not exportable from Figma and are omitted.
Included: `assets/images/usp-accuracy.jpg` (Core USP card), `assets/images/problem-student.jpg` (Problem section).
