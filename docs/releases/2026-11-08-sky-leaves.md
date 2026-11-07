# Clear summer sky and settled autumn leaves — 2026-11-08 KST

## Scope

Homepage-only follow-up to `cb6dc40`. The owner requested bright clear summer skies and beautiful, more realistic multicoloured autumn accumulation. Native Mac/iPhone code, frozen candidates, original notebook film and other products are unchanged. Existing location/sensor/weather-service/collection prohibitions remain. No dependencies or remote media were added. Manual scenes still load only inside the disposable final-sheet preview.

## Changes

- Summer replaces the former green garden/pool caustics with a blue daylight gradient, warm bright sun/halo, fine slow high cirrus and pale horizon haze. Mobile places the sun lower, in the open sky. Dark blue text has computed contrast **5.33:1 (ink) / 5.12:1 (muted)** against the darkest blue sky stop; the pale writing paper remains readable. These are computed colour checks, not a claim of complete accessibility acceptance.
- Autumn retains fallen leaves instead of recycling them all out of sight. A sparse static base supports up to 100 subsequent arrivals (base <=60, total ground leaves <=160); the deposition profile is capped at min(44px, 6% height). New arrivals retain species, size and colour, slow near the floor, and ease into their settled angle. Resize preserves bounds. At capacity the oldest non-base arrival is replaced; rendering and memory stay bounded.
- Six independent colour families (red, orange, gold, burgundy, olive and honey) across maple, ginkgo and oval shapes. Curved outlines, secondary veins, a lit midrib, a small curled edge, folded light/shade, dry undersides, depth turning and grounded contact shadows improve material cues. It is an original procedural Canvas2D illustration, not a photographic texture or a claim of full physical realism.
- Input focus continuity, snow clearing, pause conditions, sandbox, no collection and <=30fps/1.2-million-pixel bounds remain. No new pointer interaction or sensor was introduced.

## Validation

- Before implementation the added tests reproduced **8 pass / 2 fail**: no retained autumn pile, and the old green rather than blue sky. After implementation the same file is **10/10 pass**.
- Combined regressions: `node --test scripts/notebook-rain.test.mjs scripts/preview-seasons.test.mjs`: **30 pass, 0 fail, 0 skipped**. Includes deterministic/finite scenes, forced repeated landings, identity retention, base preservation, maximum pile count/depth, colour diversity, resize safety, painter immutability, blue sky/warm sun output, winter clear and all prior controller/privacy/lazy-preview checks. Fixtures only; no user input/data is read.
- Fresh build: `/Users/tonkatsu/Desktop/Auxtho/moirion-site/.qa/sky-leaves-release-20261108-v1`. Existing outputs and dist preserved. Browser local preview shows clear blue summer daylight and multicoloured fallen/falling leaves; layout and delivery verification continue below after final checks.

## Publication evidence

Source commit, output binding, deployment and final live verification are recorded only after completion. A later evidence-only commit must not be confused with the deployed source.

### Final source, output and production

- Deployed source **`c6053e03f2e81c23f563cec8ebf8064b68d45d7f`**, clean before upload. Project `moirion`, production/main deployment **`090fa325-9d55-4853-8d73-cdf095e6ec70`**, version URL **https://090fa325.moirion.pages.dev**. The Cloudflare production list confirms source `c6053e0`. No Git push or app distribution.
- All **44/44** files in the preserved v1 output match source or the exact established Terser transform; no maps/private sources/docs/tests are published. Receipt: `.qa/sky-leaves-binding-20261108.json`. `git diff --check` passes.
- Release marker **`2026-11-08-sky-leaves`**. **12/12** live root/preview checks across apex/www/pages.dev/version URL passed, including both preview route spellings and retained CSP, no-store, denied location/sensors. **8/8** relevant live runtime JS/CSS hashes match the output. No analytics markup observed. Receipts: `.qa/sky-leaves-live-20261108.json`, `.qa/sky-leaves-deployments-20261108.json`.
- Actual production last-sheet preview: summer sun/blue sky and falling/settled multicolour autumn leaves observed. The autumn pile remains at the floor after resizing from desktop to mobile. Desktop measured **1104×900**, child content **842px**; phone layout **390×844**, child content **322px**. Neither parent nor child has horizontal overflow. Canvas reports `running` with the selected scene; no console errors/warnings observed. Temporary browser zoom/viewport sizing was measured rather than assumed; the final production captures use the measured dimensions above. Viewport override was reset.
- Saved actual public screenshots: `.qa/moirion-live-clear-summer-20261108.jpg`, `.qa/moirion-live-clear-summer-mobile-20261108.jpg`, `.qa/moirion-live-layered-autumn-20261108.jpg`. The public Korean last-sheet tab is retained as the deliverable. Browser rendering is verified; physical-device heat/battery and photographic realism are not claimed.
- This is evidence-only documentation added after deployment. It does not change the deployed source or frozen native app candidates. The owned temporary local preview server is stopped during teardown; all output folders are preserved.
