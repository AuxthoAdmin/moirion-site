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
