# Bebra & Jubilee — A Beautiful Becoming

The wedding keepsake is being migrated from the dependency-free prototype to Next.js App Router, TypeScript, Tailwind CSS, GSAP/ScrollTrigger, and Lenis. The existing visual design and content placeholders have been carried into `app/page.tsx`; the typed client controller is `app/client-experience.tsx`.

## Install and run

```sh
npm install
npm run dev
```

Open http://localhost:3000. `npm run build` and `npm run typecheck` are the production checks. The dependency installation could not run in the agent shell because `registry.npmjs.org` did not resolve there. Run `npm install` in a terminal with npm registry access before using the Next.js app.

The previous static prototype remains available through `npm run legacy` on port 5173 until the Next.js build is verified. This fallback is not the production entry point.

## Project map

- `app/layout.tsx`: metadata, fonts, global CSS and Lenis stylesheet.
- `app/page.tsx`: the one-page wedding experience, including loader, hero, five chapters, gallery, letter placeholder, and closing.
- `app/client-experience.tsx`: GSAP loader timeline, ScrollTrigger reveals, Lenis scroll loop, gallery viewer, interactive prints and cursor.
- `src/content.ts`: centralized photograph and gallery configuration. All photo paths remain `null` until the couple's images arrive.
- `src/components/photo-print.tsx`, `src/photo-utils.ts`: reusable print and gallery primitives.
- `src/tokens.css`, `src/brand.css`, `src/hero-loader.css`, `src/chapters.css`: approved design tokens and responsive art direction.

The personal story, letter and official wedding photographs will be added after they are supplied. See `PROJECT_BRIEF.md` for the approved direction and `IMPLEMENTATION_AUDIT.md` for the current verification status.
