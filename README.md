# Moirion Site

Static product site for `moirion.com`.

## Local development

```bash
npm install
npm run build
python3 -m http.server 4173
```

Open `http://127.0.0.1:4173`.

## Notes

- `assets/og-image.png` is the branded social card. Actual Mac captures remain available in the notebook homepage.
- Release links show platform status and support contact until verified App Store download URLs are available.
- Auxtho main site should link here, but remain enterprise-first in tone

## Production hosting

Cloudflare Pages project `moirion` is the only production target. It owns:

- `https://moirion.com`
- `https://www.moirion.com`
- `https://moirion.pages.dev`

Firebase Hosting and GitHub Pages are not deployment targets. Do not restore
`.firebaserc`, `firebase.json`, or `CNAME`; those files can revive an older
site through a second hosting path.

Deploy only a clean committed `main` revision, then bind that exact commit to
the production Pages deployment:

```bash
npm ci
npm run build
npx --yes wrangler@4.133.0 pages deploy ./dist \
  --project-name moirion \
  --branch main \
  --commit-hash "$(git rev-parse HEAD)" \
  --commit-message "$(git log -1 --format=%s)" \
  --commit-dirty=false
```

After deployment, verify that the apex, `www`, `pages.dev`, and versioned
deployment all report the same `X-Moirion-Site-Release` response header and do
not contain `Preview 0315` or the retired direct macOS download.

## Notebook homepage structure

- The entrance first asks English / 한국어 without showing a logo. Choosing a language starts “How was your day?” / “오늘 하루 어땠나요?”. Scrolling reveals a notebook behind the question, settles that question onto its cover, then turns the cover to a blank page before any letter text is written. The first sheet contains only the letter: no logo, tagline, chapter tabs or ribbon. The logo fades into the final colophon, where the language switch also remains available. Changing language and returning to the letter reset completed ink rather than revealing all translated text at once.
- Four sheets: the opening question as a cover → a slowly written letter → Mac/iPhone release information → notes and closing credits. The gallery, setup, languages, development preview, FAQ, policy links and company information all remain inside the final sheet. The final sheet grows to fit its complete content and returns to ordinary document scrolling; headings, numbered rows and rules remain attached to the same sheet.
- The intro uses 1.65 viewport heights, a cover hold 0.65, a cover turn 1.4, a blank-paper hold 0.35, writing 8, and later page turns 1.4. Page buttons ease through a turn in 0.85–1.6 seconds; wheel/touch input cancels the button-driven motion immediately. The release page has a reading hold; the final sheet grows naturally when a disclosure expands, without a separate inner scrolling viewport.
- Page turns use one continuous WebGL mesh anchored at the left binding, with a curved front, a quiet reverse side and a cast shadow. The printed surface is drawn locally from the existing DOM and pen paths; no DOM strips or screenshot service is used. Textures and GPU resources are released after each turn. A single CSS sheet remains the fallback if WebGL is unavailable; keyboard navigation during a turn switches to readable static layout.
- `index.html` contains complete English text and native links/disclosures. `assets/notebook.css`, `assets/notebook.js`, `assets/notebook-pen.js` and `assets/notebook-sheet.js` are homepage-only; legal pages retain their existing assets. Scroll is native, without wheel/touch interception. Animation frames run only during scrolling, button navigation or while the pen catches up with the requested text.
- Newsreader and Manrope are bundled locally. The letter has original single-line Latin and composed Hangul pen paths, with ordered strokes, pen-lift and punctuation pauses; scrolling sets a target and the pen has a bounded writing speed. Semantic text remains in the DOM, and normal fonts return in static/accessibility layouts. Korean UI text uses system fonts with separate type sizes, spacing and line height. Website languages are EN/KO (`?lang=ko`), separate from the app's EN/KO/FR interface and English-first AI policy.
- Small/short screens or enlarged text that cannot fit the letter or release page use normal document flow. Motion-off, reduced motion, forced colors, printing and no-JavaScript expose the complete text. Deep links open the matching page and disclosure.
- The existing unmodified NVIDIA Inception badge is restored beside Auxtho’s own mark and the explicit Auxtho membership statement, linked to NVIDIA’s program page. It is not presented as a product endorsement.
- No live AI calls, journal input, analytics or visitor submissions are used. Actual Mac screenshots stay inside the gallery.
- Final flow review: the question and cover title share identical geometry before the handoff; returning from motion-off or a short layout preserves the visible page. EN/KO pen progression, fast-scroll completion, replay, all three turns, closing disclosures and image loads were checked in the local browser.
- The app remains frozen. Homepage publication was authorized on 2026-10-27; this website release does not change or release the app. Verify Store availability before replacing release-status links with download buttons.

Interaction reference: [oso95/scroll-world](https://github.com/oso95/scroll-world), specifically scroll as a scene timeline. Moirion uses its own DOM/CSS text implementation; no video-generation pipeline or third-party runtime was installed.
