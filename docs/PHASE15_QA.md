# Phase 15 launch review — 31 December 2026

This document records the local implementation. It is not evidence of a new production deployment.

| Requirement | Status | Evidence / next step |
| --- | --- | --- |
| Homepage refinement | Partial | Removed two side labels and strengthened title shadow; three hero portraits remain interactive. Desktop and mobile hero visually checked; further crop review across browsers remains. |
| Story and navigation | Partial | Added a discreet link to the letter. Existing chapter history logic and gallery retained; Back/Forward not retested in every browser. |
| Loader reliability | Partial | Independent eight-second release and no-JavaScript content styles; static letter in noscript. Failure injection has not been exercised in a browser test. |
| Envelope regression | Unverified | Existing implementation and exact signature preserved; rapid interruption and physical extraction need browser regression coverage. |
| Forever counter | Complete | Lagos calendar dates, short months and leap year checks, day-change scheduling; two unit tests pass. |
| Downloadable keepsakes | Partial | Four couple-only portraits; portrait, story, landscape; preview, PNG/JPEG export, native share. Browser preview rendered; download path and native share not confirmed. Optimized web photographs only. |
| Relive the Day | Partial | Silent, manually opened 11-photo slideshow with playback, keyboard, touch, fullscreen, hidden-tab pause and reduced motion. Dialog and controls checked in Chrome; full gesture pass remains. |
| Highlight film | Missing | No real wedding film supplied. Public section remains absent. |
| Advanced photograph viewer | Partial | Zoom, reset, double-click/tap, pinch, pan, swipe-down plus existing prefetch and retry. Desktop zoom reset verified; touch gestures need physical testing. |
| Book of Blessings | Missing | Optional; no backend or public submissions created. Concept: private submissions, moderation queue, approved attribution, server validation, rate limit and spam protection. Owner confirmation needed first. |
| Performance | Partial | New modal features load on demand; existing image previews and GSAP cleanup preserved. No measured bundle or Lighthouse comparison. |
| Social metadata | Partial | Explicit canonical and 1200 × 630 image metadata in local build. Live deployment is older and its canonical was not observed. WhatsApp cache preview unverified. |
| Accessibility | Partial | Dialog labels, focus restoration, controls and reduced motion included. No automated accessibility audit or 200% zoom pass. |
| Privacy | Partial | Download picker excludes guests and children. Existing public `TBS_7409.webp` shows children and should be cleared for public display before reveal. Other guest portraits also need permission review. |
| Automated E2E | Missing | Playwright package and browser runners absent. Existing 8 interaction tests and 2 new calendar tests pass. |
| Responsive and browsers | Partial | Chrome DOM width check at all 8 requested viewports found no document overflow; 390 × 844 and 1440 × 900 hero visually checked. Firefox, WebKit, physical Safari/Android and orientation not tested. |
| Lighthouse and production | Unverified | Local production build passes. No measured Lighthouse scores, LCP, CLS or INP; no Phase 15 deployment. |

## Launch gate

- [x] Local typecheck, interaction tests and production build.
- [x] Preserve approved palette, hero layout, envelope and letter wording.
- [ ] Confirm public display permission for `TBS_7409.webp` and all recognizable guests; remove any unapproved images.
- [ ] Supply an actual wedding highlight film and captions/transcript if that section is wanted.
- [ ] Run Playwright across Chromium, Firefox and WebKit, including loader failure, envelope and gestures.
- [ ] Run accessibility and Lighthouse audits on the deployed candidate and record actual metrics.
- [ ] Verify native sharing, PNG/JPEG downloads, WhatsApp preview, 200% zoom and physical mobile devices.
- [ ] Approve a correctly spelled domain or alias; configure it separately from this code change.
- [ ] Deploy Phase 15 and verify the production URL and share crawler result.
