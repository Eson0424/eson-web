# ESON — Signal Ledger

**Status:** Implemented
**Last updated:** 2026-11-16
**Design source:** Penpot file `新建文件 2`, pages `00 — Delivery Index` through `13 — Internal Surfaces`

## 1. Direction

ESON uses an operational-editorial system built around real product evidence:

- Obsidian ground with mineral Paper sections;
- one acid signal for decorative accents, dark-surface states and selected work;
- ember reserved for focus, alerts and secondary emphasis;
- asymmetric editorial composition;
- explicit project states and real source material;
- page-specific information structures.

The site does not use generic SaaS cards, glassmorphism, decorative gradient meshes or repeated centered section headers.

## 2. Color system

```text
Obsidian           #07090A   primary background
Surface            #121719   nested panels and cards
Paper              #F2F0E9   editorial light surface
Paper line         #C9C7BE   rules and dividers on Paper
Ink on Paper       #07090A
Neutral            #A7AEA9   secondary text on Obsidian
Muted (Paper)      #5C6662
Muted (Obsidian)   #7F8A84   AA-safe implementation value
Secondary (Paper)  #4B5550
Line (Obsidian)    #2A3130
Signal Acid        #D9FF57   8% brand signal
Signal Ember fill  #FF6A3D   2% focus / alert / tertiary signal
Ember text (Paper) #B23B1A   AA-safe text variant
Ember wash (Paper) #FAE9E2
```

Penpot's bright Ember remains the fill and signal colour. On Paper its text
equivalent is the darker `#B23B1A`, which remains above `4.5:1` on both Paper
backgrounds; filled Paper accent surfaces use white text and measure above
`4.5:1`. The Penpot muted value `#6B7771` remains valid on Obsidian but measures
`4.09:1` on Paper, so Paper uses `#5C6662` for muted text and `#4B5550` for
secondary text.

Bright Signal Acid is not used as ordinary text on Paper. Project indexes,
category labels and metadata on Paper use the primary/secondary foreground
tokens. Acid remains available for rules, icons, progress, selected states and
text on Obsidian.

Surface semantics are implemented with local CSS variables:

- `.surface-ink` uses Obsidian tokens and Acid as the accent.
- `.surface-paper` switches the same semantic token names to Paper and Ember.
- Shared semantic roles are `text-primary`, `text-secondary`, `text-muted`,
  `text-accent`, `background-primary`, `background-secondary`,
  `border-primary` and `accent-primary`.
- Components therefore keep one API while preserving designed contrast on
  either ground; a component must not combine a fixed Paper foreground with an
  inherited semantic background.

## 3. Typography

```text
Display / interface   Space Grotesk
Chinese body          Noto Sans SC
Latin body            IBM Plex Sans
Metadata / code       IBM Plex Mono
```

Design scale:

```text
Display   96 / 104   -0.05em   Space Grotesk or Noto Sans SC 700
H1        72 / 82    -0.04em   Noto Sans SC 700
H2        48 / 58    -0.03em   Noto Sans SC 600
H3        28 / 38    -0.02em   Noto Sans SC 600
Body      18 / 30      0       Noto Sans SC 400
Meta      11 / 16      0.08em  IBM Plex Mono 500
```

Chinese display headings use Noto Sans SC, controlled line breaks and negative tracking. Metadata is uppercase only for indexes, states, technologies and technical labels. Long-form reading measure is capped at `760px`.

Font delivery: every family is self-hosted. `frontend/public/fonts/` holds the woff2 subsets
(IBM Plex Sans, IBM Plex Mono, Inter, Noto Sans SC) with their SIL OFL licenses under
`public/fonts/licenses/`; `frontend/app/assets/css/fonts.css` declares them with local
`@font-face` rules and `font-display: swap`. No request is made to `fonts.googleapis.com`
or `fonts.gstatic.com`.

## 4. Layout

```text
Page max width       1440px
Content width        1328px
Desktop padding      56px
Tablet breakpoint    768px
Tablet padding       32px
Mobile breakpoint    < 768px
Mobile padding       20px

Desktop grid         12 columns / 20px gutter
Tablet grid          8 columns
Mobile grid          4 columns
```

Canonical Penpot public boards:

```text
Home desktop          1440 × 5620
Work desktop          1440 × 3300
Project detail        1440 × 4880
Lab desktop           1440 × 2820
Lab detail            1440 × 4460
Writing desktop       1440 × 3240
Article detail        1440 × 3980
Experience desktop    1440 × 3080
About desktop         1440 × 3720
Contact desktop       1440 × 2600
```

Home alternates Obsidian / Paper to create editorial rhythm. Work, Writing, Experience and About use Paper as the primary surface. Lab and Contact begin on Obsidian. Header and mobile menu adapt to the current top-level surface.

## 5. Components

Shared public components:

- responsive navigation with sticky desktop bar and full-screen mobile menu;
- language switcher;
- signal button and text link;
- signal tag;
- page masthead and section heading;
- project archive item and project carousel;
- lab, writing and experience records;
- cover, gallery and deterministic archive fallback;
- loading, empty, error and contact states;
- footer.

Cards use square geometry except small category/status pills. Radius is limited to `0–4px`.

## 6. Motion and interaction

Motion follows Penpot page `10 — Motion & Prototype`.

- Page transition: current page fades to `0` and moves toward `-32%`; route content enters from `40px` over `420ms` with `ease-out`.
- Navigation: desktop links use text plus underline; mobile menu uses clip-path reveal and fade/slide close.
- Hero text: lines enter at `12px` Y offset and an `18%` opacity difference (`0.82 → 1`), separated by `60ms`.
- Numeric metrics count from `0` to the real value over `600ms`; no random character animation is used.
- Project carousel: manual previous/next, touch swipe, visible progress, synchronized content and autoplay every `8s`; autoplay pauses on hover and focus.
- Reduced motion: carousel changes immediately, page transition becomes a `140ms` dissolve, hero remains static, and hover keeps color/focus feedback only.

The Home Hero visual is an SVG orbital signal with subtle pointer parallax and pulse. Penpot explicitly records that WebGL, particles and complex timelines are not implemented in this design; no additional 3D/WebGL dependency is introduced.

## 7. Page behavior

- Home: dark index-cover hero, metric band, immediate Work carousel with real project evidence, capabilities ledger, Lab specimen, Writing archive, Experience strip and Contact close. The former standalone practice statement is intentionally omitted; its enduring ideas live on the About page.
- Work: project masthead, category filters, featured project, systems band, business flow and archive principle. Zero-result filters remain explicit.
- Project detail: status, real cover, metadata, case chapters, technology section, gallery, links and next project.
- Lab: dark research system; Lab detail preserves process, status, constraints and reusable workflow stages.
- Writing: editorial archive with five real articles and a truthful empty state pattern; detail uses TOC, reading progress and long-form layout.
- Experience: derived career span, chronological responsibility ledger and capability direction.
- About: manifesto, growth path, working principles and capability map.
- Contact: dark enquiry header, direct email and availability, then a Paper project brief form with client validation and API submission states.
- Admin: internal surfaces use the same Obsidian system for login, dashboard, unified content source, media/messages and taxonomy. Existing authentication and API behavior remain unchanged.

## 8. Content and imagery

- Public content comes from the generated ESON Knowledge Base snapshot.
- Admin continues to read the management snapshot through protected APIs.
- No customer count, revenue, conversion, rating, usage metric or project result is invented.
- Project images use real uploaded media; missing media uses the labeled archive visual.
- Page labels may be UI translations, but project, article, experience and profile facts remain sourced from the Knowledge Base.

## 9. Accessibility and performance

- every route has exactly one semantic H1;
- interactive targets are at least `44px` high where space permits;
- focus is visible with a `2px` signal outline and `2px` offset;
- state is communicated with text and color;
- images retain alt text and stable ratios;
- motion respects `prefers-reduced-motion`;
- Reveal entrances never hold readable content below `82%` opacity, and elements already in the viewport are marked visible immediately;
- the Home visual uses lightweight SVG instead of WebGL;
- Public content remains SSR; Admin remains CSR;
- no public API contract, database schema, authentication behavior or content source was replaced.
