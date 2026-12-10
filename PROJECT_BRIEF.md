# Bebra & Jubilee — A Beautiful Becoming

Source: the shared planning conversation supplied by the user on 7 December 2026. This file carries the approved direction into the project.

## Purpose

A post-wedding surprise and digital keepsake for Bebra and Jubilee, both pastors. It is a personal gift from someone who regards Bebra as a pastor, father figure, senior brother, and friend. It celebrates their love, covenant, joy, faith, friendship, and wedding memories. The site is one continuous, immersive, photography-led experience, not an RSVP or event-information website.

## Approved identity

- Website identity: **Bebra & Jubilee**
- Creative theme: **A Beautiful Becoming**
- Line: **Two lives. One covenant. A lifetime of becoming.**
- Monogram: **KB**, for **Kosehunti and Bebra**, following the gold circular mark on the supplied save-the-date flyer. The earlier B&J typographic study is superseded. The website uses the gold KB image mark supplied during this project; an official standalone vector can replace it later.
- Character: editorial, cinematic, playful, intimate
- Art direction: editorial photography meets interactive scrapbook

## Design system V1

| Token | Value | Role |
| --- | --- | --- |
| Ivory | `#F4F0E7` | Main canvas and storytelling |
| Sand | `#D9CBB5` | Paper and photo borders |
| Olive | `#8B9279` | Accent and transitions |
| Wine | `#612C39` | Covenant and intimate chapters |
| Ink | `#252320` | Type, dark gallery, closing |

Ivory 55%, sand 20%, ink 15%, olive 5%, wine 5% is the starting balance. Final tuning follows actual photography. Display type: **Cormorant Garamond**. Supporting type: **Manrope**. Desktop 12-column grid, mobile 4-column grid. Sharp photo corners, restrained effects, natural skin tones, occasional black-and-white, and rotations of approximately -12° to +12°.

The supplied save-the-date flyer reads **Nov. 28th, 2026**. The page displays that date; it can be revised if the actual ceremony date differs.

## Typography and photo presentation implementation

The site loads Cormorant Garamond for expressive display text and Manrope for navigation, body text, and labels. Fluid desktop/mobile sizes distinguish hero names, chapter titles, editorial statements, body, and captions.

Four photo treatments are defined for the eventual real imagery: full-bleed cinematic frame, intimate portrait frame, sand-bordered printed photograph, and overlapping photograph stack. All currently render with labelled colour studies. Corners remain square, rotations are restrained, and image files can be supplied later without replacing the layout.

## Layout and reusable components implementation

The page uses a 12-column desktop grid and a 4-column mobile grid. Desktop gutters are 24px, mobile gutters 12px, page margins scale from 20px to 80px, sections use 160–240px desktop / 80–120px mobile spacing, and the content width is capped at 1600px. The spacing tokens follow 8px increments with deliberate exceptions for photo compositions.

The reusable primitives currently in use are `PhotoFrame` (with cinematic, portrait, and printed variants), `PhotoStack`, `ChapterHeading`, `EditorialButton`, gallery cards, and shared text/photo reveal classes. `src/components.js` creates gallery frames and handles photo loading, while `src/brand.css` defines the layout and visual variants. The KB mark recurs in the loader, navigation, footer, and favicon. Future chapter transitions, custom cursor, and personal letter are part of later sections; they are not claimed as complete here.

## Homepage art direction and opening motion

The homepage is now an album-cover composition on ivory: three overlapping, rotated placeholder prints, the gold KB mark, oversized Bebra & Jubilee lettering, a small covenant line, vertical frame annotations on desktop, and the wedding date. On mobile the central print anchors the composition while the side prints crop into the edges; the title remains legible and touch navigation stays exposed.

The loader runs a roughly 3.2-second sequence on every refresh: three prints enter from separate edges, settle into the hero positions, and crossfade into matching hero prints as the names appear. Reduced-motion visitors receive the hero immediately. The timing and composition are a placeholder implementation inspired by the approved references; actual wedding imagery will replace the colour studies later.

## Experience order

1. Photographic loader: photographs enter, stack, rotate, and expand into the hero.
2. Grand introduction: oversized names, B&J signature, “The beginning of always.”
3. Before Forever: preparation and anticipation.
4. The Covenant: ceremony, vows, prayers, rings.
5. Better Together: couple portraits.
6. Oh, What a Joy!: dancing, family, friends, celebration.
7. In Between It All: candid moments and details.
8. The Living Gallery: tactile, horizontal photo exploration and full-screen viewing.
9. With Love: the giver's personal letter.
10. And so, forever begins: final photograph, Mark 10:9, and blessing.

## Approved motion scope

Photographic loader; seamless loader-to-hero transition; animated names; overlapping and rotating photographs; image-reveal masks; scrolling typography and marquees; cinematic chapter transitions; interactive photo stacks; cursor and image hover interactions; horizontal gallery; full-screen viewer; animated closing dedication. Respect reduced-motion settings, keep mobile interactions touch friendly, and optimize photography.

## Reference roles

| Reference | Role |
| --- | --- |
| [Marie Guillaume](https://marieguillaume.com/weddings/coralie-et-alexandre) | Main photo composition and gallery art direction |
| [Marie Guillaume loader](https://www.awwwards.com/inspiration/loading-photo-maries-wedding-gallery) | Opening motion reference |
| [Tatiana de Weber](https://www.tatianadeweber.de/) | Editorial layout and typography motion |
| [Wedding Cinema Club](https://weddingcinema.club/) | Cinematic atmosphere |
| [Michelle & Tonye](https://www.michelleandtonye.com/) | Personality and playful storytelling |

## Content still needed

Official wedding date and hashtag, actual wedding and pre-wedding photos, optional video, verified story details, and the giver's personal letter. The planning chat did not contain how they met or specific milestones. Do not invent them.

## Image inventory and use

The shared conversation contains links to reference sites and illustrative visual studies. It does not include downloadable photographs of Bebra and Jubilee. The project currently contains no image files; its colored frames are temporary layout placeholders. Reference-site photography belongs to those sites and is for studying composition and motion, not for presenting as the couple's wedding.

| Asset group | Images to select | Intended use |
| --- | --- | --- |
| Opening | 1 strong landscape or wide couple portrait; 2–3 complementary portraits | Loader stack and hero reveal |
| Before Forever | Preparations, clothing, details, anticipation | Opening chapter |
| The Covenant | Ceremony, prayers, vows, rings | Intimate chapter |
| Better Together | Couple portraits, wide and close crops | Editorial compositions |
| Oh, What a Joy! | Dancing, family, friends, reception | Playful chapter |
| In Between It All | Candids, hands, flowers, small details | Photo stacks and transitions |
| The Living Gallery | Best varied selections from all chapters | Horizontal gallery and viewer |
| Closing | 1 memorable final portrait | Dedication and blessing |

The image slots are listed in `src/content.js` with `null` sources. The real collection should be curated before assigning files to the loader, hero, chapters, gallery, and closing.

## Implementation note

The original dependency-free prototype includes the loader, hero, introduction, five wedding chapters, living gallery, personal-letter placeholder, and closing. The source has since been carried into a Next.js/TypeScript app with GSAP, ScrollTrigger and Lenis integration; its dependency install and build remain unverified because npm registry access failed in the agent shell. The personal letter and photographs are still pending.

## Visual rhythm and motion implementation

The current scrolling sequence follows the approved order: ivory opening; sand Before Forever; wine Covenant; ivory Better Together; olive Oh, What a Joy!; sand In Between It All; ink Living Gallery; wine With Love; and ink closing. A marquee bridges the quiet and celebratory chapters. Each chapter uses a distinct layout and placeholder treatment.

Motion tokens in `src/tokens.css` standardize interaction timings. Text reveals and composited paper-curtain photo masks trigger as sections enter the viewport. The masks avoid animating large clip paths after scroll stutter was reported. Reduced-motion preferences disable the reveals.

## Item 11: design tokens

`src/tokens.css` is the single source for the approved five colors, Cormorant Garamond / Manrope, page gutter, section spacing, 1600px content width, square photo corners, 8px print borders, reveal easings, and fast/normal/slow durations. It also defines the 8px spacing rhythm and the chapter-specific motion timings. Desktop and mobile section-spacing variants preserve the layout guidance from item 5 while retaining the exact item 11 base token.
