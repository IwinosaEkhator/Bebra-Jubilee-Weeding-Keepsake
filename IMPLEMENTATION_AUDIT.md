# Bebra & Jubilee implementation audit — 7 December 2026

This records the local prototype and the Next.js migration source. `PROJECT_BRIEF.md` carries the approved scope into this project.

## Framework migration status

The App Router page, TypeScript content and interaction modules, Tailwind v4 PostCSS configuration, GSAP/ScrollTrigger timeline and reveal triggers, and Lenis ticker integration are written. The original CSS and static prototype remain as a runnable fallback. The agent shell could not resolve `registry.npmjs.org`, so `npm install`, a Next.js build, and a browser comparison of the migrated app are still outstanding. Do not treat the Next.js version as verified until those checks pass.

| Approved element | Current state | Remaining work |
| --- | --- | --- |
| Five-colour identity, display/body fonts, KB mark | Implemented in tokens and page | Tune against real photographs; obtain official vector if desired |
| Responsive editorial grid and album-cover hero | Implemented with desktop and phone CSS | Review real image crops and more phone sizes |
| Photographic loader and hero handoff | Three placeholder prints enter from separate edges, settle into matching hero coordinates, and crossfade; replays on refresh | Add photos and preload them; test slower devices |
| Animated names and overlapping prints | Implemented | Tune timing and layering with photos |
| Five story chapters | Present in approved order with distinct layouts and colours | Add verified memories and photos |
| Image-reveal masks | Composited paper curtains uncover chapter frames as each photo enters view | Tune colours and timing with real images; profile on slower phones |
| Scrolling typography and marquees | Continuous marquee and viewport text reveals | More varied scroll-linked typography pending |
| Cinematic chapter transitions | Colour rhythm, staggered chapter labels, text reveals, and photographic curtains | Tune with real content; more elaborate transitions remain optional |
| Interactive photo stacks | Story and celebration prints can be raised by click, tap, Enter, or Space | Tune behavior with actual photo crops |
| Cursor and image hover interactions | Contextual Explore/View cursor on precise pointers, plus print hover/focus | Verify across more browsers and devices |
| Horizontal gallery and full-screen viewer | Implemented with arrows, keyboard controls, Escape, and focus restoration | Populate photos; check image loading, swipe, and focus trap |
| Animated closing dedication | Viewport reveals and a clear final-portrait placeholder | Add final portrait and personal letter |
| Reduced motion | Loader bypass; reveal curtain and cursor disabled | Complete assistive-technology review |

## Verification

- Desktop Chrome: loader replay, mid-transition frame alignment, settled hero, chapter scrolling, and gallery viewer were visually checked.
- Loader and hero print rectangles matched exactly at handoff. A CSS specificity bug that kept loader prints opaque was fixed.
- At a 390px viewport, hero, first chapter, and closing dedication were visually reviewed with no horizontal overflow. The final portrait caption was moved clear of the logo.
- Story and celebration prints selected correctly; keyboard selection and gallery Escape/focus restoration were checked.
- JavaScript syntax checks passed. The prototype has no automated browser test suite.

## Next stage

1. Curate real photographs and verify the date, story details, and personal letter. Every image source in `src/content.js` is currently `null`.
2. Optimize and map images to loader, hero, chapters, gallery, and closing. Preload opening images so slow networks do not reveal empty frames.
3. Profile the motion on slower phones; review more breakpoints, keyboard, and reduced-motion behavior with real content.
4. Decide the production deployment approach and complete the final content and performance pass.

This is a working visual prototype, not a complete production wedding gallery.
