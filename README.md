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

- The welcome page uses a language from the URL, a saved manual choice, or browser preferences, in that order. The branded language chooser appears when no supported language matches. Release and support URLs remain directly accessible. Choosing a language starts “How was your day?” / “오늘 하루 어땠나요?” / “Et votre journée, comment était-elle ?”. Scrolling reveals a notebook behind the question, settles that question onto its cover, then turns the cover to a blank page before any letter text is written. The first sheet contains only the letter: no logo, tagline, chapter tabs or ribbon. The logo fades into the final colophon, where the language switch also remains available. Changing language and returning to the letter reset completed ink rather than revealing all translated text at once.
- Four sheets: the opening question as a cover → a slowly written letter → Mac/iPhone release information → notes and closing credits. The gallery, setup, languages, development preview, FAQ, policy links and company information all remain inside the final sheet. The final sheet grows to fit its complete content and returns to ordinary document scrolling; headings, numbered rows and rules remain attached to the same sheet.
- The intro uses 1.15 viewport heights, a cover hold of 0.4, a cover turn of 1.05, a blank-paper hold of 0.2 and writing over 5.8 viewport heights. Page buttons ease through a turn in 0.75–1.15 seconds; wheel/touch input cancels the button-driven motion immediately. The release page has a reading hold; the final sheet grows naturally when a disclosure expands, without a separate inner scrolling viewport.
- Page turns use one continuous WebGL mesh anchored at the left binding, with a curved front, a quiet reverse side and a cast shadow. The printed surface is drawn locally from the existing DOM and pen paths; no DOM strips or screenshot service is used. Textures and GPU resources are released after each turn. A single CSS sheet remains the fallback if WebGL is unavailable; keyboard navigation during a turn switches to readable static layout.
- `index.html` contains complete English text and native links/disclosures. `assets/notebook.css`, `assets/notebook.js`, `assets/notebook-pen.js` and `assets/notebook-sheet.js` are homepage-only; legal pages retain their existing assets. Scroll is native, without wheel/touch interception. Animation frames run only during scrolling, button navigation or while the pen catches up with the requested text.
- Newsreader and Manrope are bundled locally. The letter has original single-line Latin and composed Hangul pen paths, with ordered strokes, pen-lift and punctuation pauses; scrolling sets a target and the pen has a bounded writing speed. Semantic text remains in the DOM, and normal fonts return in static/accessibility layouts. Korean UI text uses system fonts with separate type sizes, spacing and line height. Website languages are EN/KO/FR (`?lang=ko`, `?lang=fr`), separate from the app's language and AI policies.
- Small/short screens or enlarged text that cannot fit the letter or release page use normal document flow. Motion-off, reduced motion, forced colors, printing and no-JavaScript expose the complete text. Deep links open the matching page and disclosure.
- The existing unmodified NVIDIA Inception badge is restored beside Auxtho’s own mark and the explicit Auxtho membership statement, linked to NVIDIA’s program page. It is not presented as a product endorsement.
- No live AI calls, journal input, analytics or visitor submissions are used. Actual Mac screenshots stay inside the gallery.
- Final flow review: the question and cover title share identical geometry before the handoff; returning from motion-off or a short layout preserves the visible page. EN/KO pen progression, fast-scroll completion, replay, all three turns, closing disclosures and image loads were checked in the local browser.
- The app remains frozen. Homepage publication was authorized on 2026-10-27; this website release does not change or release the app. Verify Store availability before replacing release-status links with download buttons.

Interaction reference: [oso95/scroll-world](https://github.com/oso95/scroll-world), specifically scroll as a scene timeline. Moirion uses its own DOM/CSS text implementation; no video-generation pipeline or third-party runtime was installed.

## Browser-local app preview — 2026-11-08

The owner authorized the rain screen preview on all three website languages, inside **Look inside the app** on the last notebook sheet. The existing cinematic entrance, cover, letter, page turns and logo stay as they were. Actual Mac screenshots remain in a separate disclosure below the preview. The preview explains that saving and live AI are inactive and its editable drafts disappear when it closes.

Location collection is explicitly forbidden: no Geolocation API, IP-region inference, weather service, native sensor bridge, analytics, visitor identifier, tracking cookie or interaction transmission is added. Rain is decorative, not the visitor's actual weather. Ordinary Cloudflare hosting still processes connections for page/asset delivery; do not claim that the provider processes no connection information.

`assets/notebook-rain-engine.js` is a readable, self-contained bundle of five pure Moirion iPhone simulation/painter modules, with its source commit/file hashes in `scripts/rain-engine-source.json`. It has no React or native/app integration. This website snapshot does not change the app source or candidates. The engine is not loaded on the main homepage. `app-preview-host.js` creates a sandboxed iframe only when the final app disclosure opens, destroys it on close, and forwards only a boolean motion state. Off-screen/concealed notebook pages and hidden documents pause it. Language changes recreate the temporary preview with an allowlisted locale.

The preview supports Archive / Write / Talk with fictional examples and temporary editable fields. It provides no saving, API key entry, device pairing, model connection, upload or actual AI response. `notebook-rain.js` runs one <=30 fps loop capped at 1.2 million backing pixels. Only explicit visible input forms shelter rain; navigation and page borders are not colliders. Editing does not pause or reset the rain. Reduced motion, forced colors, printing and the shared Motion button pause animation. The actual temporary text is never read by the rain or host controllers.

The visitor can explicitly choose rain, spring petals, a clear blue summer sky, autumn leaves or winter snow. These are imagined landscapes, not a weather service or location-based choice. `preview-seasons.js` is an original bounded Canvas2D model/painter. Autumn leaves have six colour families, veins, folded faces and fine curled edges. Falling leaves turn in depth, ease into a shallow ground layer and settle; a retained base plus at most 100 recent arrivals keeps the pile bounded (at most 160 ground leaves total and min(44px, 6% height) deposition depth). Summer uses blue daylight, a warm sun and faint cirrus, with dark blue text for contrast. Winter deposits a shallow, capped snow bank; **Brush off snow / 눈 털기 / Chasser la neige** or two direction reversals while dragging empty background scatter it upwards and clear it. Vertical scrolling and input/form/button gestures cannot trigger clearing. No device-motion permission or sensor is used. Reduced motion clears the bank without shaking or scattering. Closing the preview discards the entire scene and gesture state.

Homepage and preview CSP deny script connections (`connect-src 'none'`); Permissions-Policy denies geolocation and sensors. The iframe allows scripts but not same-origin storage/parent access, forms, navigation or downloads. Its only message is a boolean motion flag, sent to that exact child Window. Runtime assets/fonts are same-origin. Privacy instructions apply to future changes too: do not add visitor collection or weather lookup under the name of a visual effect.

No new dependencies are needed. Validate and build to a **new** ignored directory, preserving existing `dist` and old output:

```bash
node --test scripts/notebook-rain.test.mjs scripts/preview-seasons.test.mjs
MOIRION_SITE_OUTPUT=.qa/<unique-release-folder> node scripts/build-pages.mjs
```

Review/commit source locally before the authorized direct Cloudflare production upload, supplying that exact commit and `--commit-dirty=false`. An explicit output must be a new child directory; it is never removed or overwritten. The public allowlist excludes source receipts, tests, release notes and local QA files. No Git push is necessary for direct Pages deployment; remote source preservation remains separate from publication.
