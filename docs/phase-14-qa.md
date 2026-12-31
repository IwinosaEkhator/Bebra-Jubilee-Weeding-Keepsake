# Phase 14 — experience stabilization and final polish

Run the following from the project root:

```sh
npm run test:interactions
npm run typecheck
npm run build
npm run dev
```

The interaction tests exercise pure calculations and the curated image data.
They are not a substitute for testing the actual browser rendering.

## Visual and interaction sign-off

- **Desktop (Chrome/Edge, Firefox, Safari):** complete the photographic opening; ensure the three hero prints open their corresponding photos when clicked. Hover each print; the names and their soft ivory backdrop should remain unchanged.
- **Navigation:** use Gallery, Browse the photographs, Continue the story, With love and the chapter index. Confirm that the destination is visible without travelling through every intermediate chapter. Reload a deep link, then use browser Back/Forward after multiple chapter jumps. Keyboard activation should focus the destination's heading.
- **Gallery:** advance three prints rapidly, drag the rail, scroll naturally, and return to the first/last print. The position counter, progress indicator and View all starting photo must follow the displayed rail position.
- **Photo viewer:** open a chapter photo, traverse it using the arrows, keyboard, and thumbnail strip. Under network throttling, the blurred preview or last decoded photo must remain visible. Simulate a failed image request, then use Retry. Close and check focus returns to the triggering print.
- **Phones/tablets:** check 320x568, 375x667, 390x844, 768x1024 and landscape orientation. Only one header navigation should be visible. The names and scroll cue should not overlap; thumbnails should pan independently of the full image swipe; the viewer's previous/next and close controls should remain reachable.
- **Reduced motion:** enable the operating system/browser preference and reload. Check direct chapter navigation, native horizontal gallery scrolling, visible photos, and the normal mouse cursor. Ensure the UI is still usable when the preference changes with the viewer open.
- **Dedication:** with the separate Phase 13 envelope retraction patch applied, open, close, and reverse the letter rapidly on desktop and mobile. The paper should remain behind the triangular pocket, never protrude beneath the envelope, and be completely readable when extracted. Verify scroll position and keyboard focus.
- **Launch:** repeat the key checks on the deployed build, including Safari on iPhone and an Android browser. Do not mark platform-specific checks as passed until actually tested.

No new wedding images, captions, text, theme colors, or loader design changes are required by this phase.
