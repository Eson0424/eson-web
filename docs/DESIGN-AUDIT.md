# ESON Web — Signal Ledger implementation audit

Date: 2026-11-16

## Design source

Penpot file `新建文件 2`:

- `00 — Delivery Index`
- `01 — Design System`
- `02 — Home`
- `03 — Work`
- `04 — Project Detail`
- `05 — Lab`
- `06 — Writing`
- `07 — Experience`
- `08 — About`
- `09 — Contact`
- `10 — Motion & Prototype`
- `11 — Content & Handoff`
- `12 — Interactive Prototype`
- `13 — Internal Surfaces`

The Penpot MCP execution endpoint did not expose a live plugin instance during this run. The connected Penpot workspace was available through the browser UI, so layer names, absolute bounds, SVG paths, fill/stroke values, typography and board dimensions were read from the actual rendered design DOM. No design values were inferred from screenshots alone.

## Implemented visual system

- Obsidian `#07090A`, Surface `#121719`, Paper `#F2F0E9`, Signal Acid `#D9FF57`, Signal Ember `#FF6A3D` and Neutral `#A7AEA9`.
- Space Grotesk / IBM Plex Sans / Noto Sans SC / IBM Plex Mono.
- Penpot `12 / 8 / 4` column responsive system with the `1328px` desktop content width.
- Home section rhythm matching the `1440 × 5620` desktop composition.
- Page-specific layouts for Home, Work, case study, Lab, Lab detail, Writing, article detail, Experience, About, Contact and Admin surfaces.
- Real Knowledge Base content retained through existing composables and generated snapshot.
- Project carousel, Work filtering, mobile navigation, article reading progress/TOC, Contact validation and Admin authentication retained.

## Interaction implementation

- Reveal animation uses the Penpot-defined `18%` opacity difference (`0.82 → 1`), not an absolute `0.18` opacity. A MutationObserver and initial viewport pass prevent page headers from remaining in a pending state.
- Hero SVG orbit follows pointer movement when motion is allowed.
- Hero title lines and metric values use the Penpot motion specification.
- Project carousel supports autoplay, previous/next, touch/pointer swipe, keyboard-operable controls, focus/hover pause and reduced-motion state changes.
- Page transitions follow the `420ms` route motion and `140ms` reduced-motion dissolve.
- Mobile menu uses full-screen clip-path reveal, focus movement, Escape close and scroll locking.
- Work filters produce real subsets and explicit zero-result states.
- Contact invalid submission marks all required fields, exposes text errors and focuses the first invalid field.

## Retained system boundaries

- Backend API, NestJS modules, Prisma schema and database data unchanged.
- Admin JWT behavior, permissions and media handling unchanged.
- Public and Admin continue to use their existing single Knowledge Base snapshots.
- Existing i18n, SEO metadata, canonical URLs, structured data and sitemap sources retained.

## Contrast correction

The browser audit found that the pending Reveal state, not a blur or overlay, caused the washed-out appearance. The title header was measured at `opacity: 0.18` because the initial Observer scan ran before the route DOM was fully mounted.

The correction:

- changes Reveal's pending opacity from `0.18` to `0.82`;
- marks in-view elements visible immediately;
- rescans route DOM through a MutationObserver;
- raises Paper muted text from `#6B7771` (`4.09:1`) to `#5C6662` (`5.21:1`);
- uses `#4B5550` for secondary Paper text;
- uses `#B9411D` for Ember text on Paper (`4.80:1`) while retaining `#FF6A3D` as the fill signal;
- raises form placeholders and low-opacity stage labels;
- fixes Lab stage cards that were incorrectly using the light `bg-ink-soft` token as a dark background.

Verified contrast ratios:

```text
Ink on Paper              17.50:1
Secondary text on Paper    6.78:1
Muted text on Paper        5.21:1
Ember text on Paper        4.80:1
Paper text on Obsidian    17.50:1
Neutral text on Obsidian   8.81:1
Acid signal on Obsidian   17.47:1
Ember fill with dark text  7.01:1
```

## Verification

Completed checks:

- `pnpm typecheck` — PASS, frontend and backend
- `pnpm test` — PASS, 361 frontend tests and 309 backend unit tests
- `pnpm --filter frontend build` — PASS
- `git diff --check` — PASS

Browser checks at `1440`, `768` and `390` widths:

- all public routes rendered with one H1;
- no page-level horizontal overflow;
- no broken images on the tested routes;
- no raw translation keys after the i18n delimiter correction;
- no new browser console errors or warnings after the final reload;
- Home desktop total document height measured `5621px` against the Penpot `5620px` board;
- language switching changed content and `<html lang>`;
- Work filtering and zero-result state worked;
- Project carousel manual, keyboard and autoplay state updates worked;
- mobile menu opened with all routes, locked scrolling, closed with Escape and restored focus;
- empty Contact submission produced four field errors and focused the Name field;
- Admin login rendered and remained noindex-protected.

The current Public pages use `contentVersion ae32501f722be115`. The PostgreSQL content tables remain migration/operations data and are not used as the Public content source.
