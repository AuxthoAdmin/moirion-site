# Public privacy alignment — 13 November 2026 KST

The owner authorized publication of the existing adopted privacy/beta notice for current Moirion iPhone0.1.5(28) and Mac0.1.1(4) candidates. This is a website-only update, not an app upload, beta invitation or review submission.

- Source: `05c8fb57bf87efd726858a9107f475a3caedc22e`, local `main`. No Git push.
- Production Cloudflare Pages deployment: `d55658e2-4994-4d94-bfb3-0c4b05e71e78`, [versioned URL](https://d55658e2.moirion.pages.dev/privacy).
- Public notice: [English](https://moirion.com/privacy#policy-en), [한국어](https://moirion.com/privacy#policy-ko), [Français](https://moirion.com/privacy#policy-fr), [beta participation/data notice](https://moirion.com/privacy#beta-guide). Existing `/privacy.html` links redirect to `/privacy`.
- Privacy revision: `2026-11-13`, in the document's date/meta. The unchanged whole-site release header stays `2026-11-08-sky-leaves`; it identifies the retained homepage/preview, not this policy revision.

The published text reuses the owner-adopted policy and beta notice from the app release documents. It distinguishes local journals from optional Apple Weather/approved LAN/file-provider transfers, support mail and TestFlight diagnostics. It preserves the browser-only atmosphere statement. It does not promise TestFlight availability, France inclusion, working Windows onboarding, legal classification or blanket zero processing by providers.

Validation: policy HTML/anchors/languages and removal of stale development-only app claims passed. The unchanged build script used existing dependencies and a new output directory. Of44 public files, only `privacy.html` changed; the other43 match the previous production receipt byte-for-byte. Committed source snapshot excludes all unrelated dirty files. Build privacy SHA-256: `1ff4538daa861041f26f0c95011255c0e7f509731f805d828413eb3cbcccd521` (41741 bytes).

Apex, www, pages.dev and the versioned privacy route returned HTTP200 and exactly matched the published main text after decoding existing Cloudflare email protection. Existing homepage main text is preserved. Browser observation confirmed the new revision, all language sections and the beta notice; no horizontal overflow at the observed default viewport. The temporary viewport override did not yield its requested dimensions, so it is not credited as a390px device test; it was reset. No actual iPhone app test was repeated. [Public screenshot](../../.qa/privacy-20261113-v1/public-privacy-ko.jpg).

Evidence is retained under `.qa/privacy-20261113-v1/`: `before.json`, `build-binding.json`, `deployments-after.json`, `live-verification.json`, screenshot and logs. Initial local helper limitations (Python3.9 tar extraction/HTTP308 handling and Cloudflare's nested email span) were corrected in the preparation/verification helpers; no product checks were relaxed. Wrangler warned about the dirty parent checkout; the uploaded directory was nevertheless the verified clean committed archive above, not that working tree.

All nine earlier dirty paths and the existing privacy atmosphere hunk remain uncommitted and preserved. Existing `dist`, previous outputs, app candidates, source, keys and completed app tests are unchanged. Apple upload/review submission, invitations/notifications, X/ads and public Store launch still require the owner's later final decision.
