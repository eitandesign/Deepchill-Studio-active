# Deepchill — Brochure Studio: Handoff Document

A form-driven tool that lets a sales/marketing team generate Deepchill brochures from a Figma baseline. Built on the Deepchill Design System. This document captures the full spec + every custom decision so it can be rebuilt on another account.

---

## What it is

A single-page React app rendered from inline JSX. The screen splits into two panes:

- **Left:** tabbed form (Project info → Cover → Exec → What is Deepchill → Why → ROI → Specs → Proof + CTA).
- **Right:** live preview of all 7 brochure pages rendered at US Letter (816 × 1056 px), stacked vertically, scaled to fit the viewport.

A top toolbar carries: editable project name, save status, **Tweaks** toggle, **Projects** dropdown, **Save** button, and **Download PDF** (the deliverable).

Brochures are stored in `localStorage` per browser. Each user maintains their own library. JSON export/import lets brochures move between machines.

---

## Source

- **Figma file:** `Deepchill - AI - Brochure - 2026.fig` — pages under `All-Pages---Reveiw/` are the baseline. Numbered 00–07 (skipping 04).
- **Design system:** Deepchill Design System (navy `#050A28`, red `#FF0100`, Inter only, 6px red top stripe on dark headers, 4px red accent bars next to titles, white/gray-25 surfaces, no emoji, no hype words).

---

## File layout

```
Brochure Studio.html      ← entry point. Loads React, Babel, html2canvas, jsPDF, then schema/pages/form/app.
schema.js                 ← window.DEFAULT_CONTENT (baseline copy for every page) + window.lintCopy (brand-voice linter).
pages.jsx                 ← All 7 brochure pages as absolute-positioned React components. Exports window.BrochurePages + window.PAGE_TABS.
form.jsx                  ← Form primitives (TextField, Repeater, ImageField), AI helpers (aiPolish, aiCaption, aiExecSummary), per-section form bodies. Exports window.FormPane + window.AppIcon.
app.jsx                   ← Top-level App, state, save/load, project picker, Tweaks panel, PDF download.
styles.css                ← App chrome (topbar, panes, form, preview frame, print rules, Tweaks panel).
assets/                   ← cover-image.png, why-image.png, system-image.png, proof-image.png, logo.svg, logo-on-dark.svg, tokens.css.
```

---

## Schema (the contract between form and pages)

`window.DEFAULT_CONTENT` shape:

```js
{
  meta:    { projectName, clientName, vesselName, preparedDate, preparedBy },
  cover:   { eyebrow, titleLine1, titleLine2, subtitle, tagline,
             stats: [{value,label} × ≤3], heroImage },
  exec:    { eyebrow, title, paragraphs: [string,…] },
  whatIs:  { eyebrow, title, intro, subhead, subcopy, bottomImage,
             dcCards: [{percent,label,ice,bar,copy} × ≤2] },
  why:     { eyebrow, title, intro, sideQuote, image,
             benefits: [{title,copy,stat} × ≤4] },
  roi:     { eyebrow, title, intro, sectionTitle, cta,
             bigStats: [{value,label,source} × ≤2],
             items: [{title,copy}, …] },
  specs:   { eyebrow, title, subtitle, productImage, productCaption,
             heroStats: [{value,label} × ≤3],
             specs: [{label,value}, …],
             components: [string, …] },
  proof:   { eyebrow, title, body, image, quote, quoteAttribution,
             ctaTitle, ctaEmail, ctaPhone, ctaWeb, ctaAddress,
             stats: [{value,label,sub} × ≤3] },
}
```

The form mutates this object; pages render from it. Everything else (layouts, accent bars, page numbers) is fixed in `pages.jsx`.

---

## Pages — layout, fidelity to Figma, and custom changes

All pages are 816 × 1056 (US Letter @ 96 dpi). Every page has a **6 px red top stripe** (`TopStripe navy` adds the navy header above it on the cover only). Page footer renders the page number at bottom-left in gray.

### 00 — Cover

Navy hero (`#050A28`) with **DEEPCHILL · EST. 1978** wordmark top-left, optional "PREPARED FOR" block top-right (pulls from `meta.clientName` + `vesselName`).

Title splits into two lines (`titleLine1` / `titleLine2`) — Inter Bold 68, line-height 74, `-0.02em` tracking.
Subtitle Inter 15/24 at 65% white.

4 px red stripe below hero, then tagline (Inter Medium 42) on white.

**Stat cards (3 navy cards):**
- ⚠️ **Custom:** descriptions are **pure white** (was `rgba(255,255,255,0.55)`).
- ⚠️ **Custom:** content is **vertically centered** in the card (flex column, `justify-content: center`).

**Hero image (bottom):**
- ⚠️ **Custom:** image **contains** inside a fixed container (was `center/cover`, which cropped). Image fits via `<img>` with `maxWidth/maxHeight: 100%` + `object-fit: contain`.
- ⚠️ **Custom:** container background is **transparent** (was gray-25).

### 01 — Executive Summary

Eyebrow + 36 px headline.

**Body:**
- Stored as `paragraphs: string[]`.
- Rendered as **flex column with 16 px gaps**, each entry a `<p>` at Inter 15/26 — gives proper paragraph spacing in the document.
- Form-side, all paragraphs are edited as **one large textarea** (`rows={14}`) — blank line in the textarea = new paragraph. Splits/joins on `\n{2,}` to round-trip into the array. AI polish preserves paragraph structure.

There's a "Generate from notes" Field above it — paste rough notes, hit the button, `aiExecSummary` drafts 5 paragraphs in brand voice.

### 02 — What is Deepchill

Eyebrow / 44 px title / 15 px intro / 20 px subhead "Can your ice do this?" / 13 px subcopy.

**DC cards (2):** percent label, use-case label, progress bar (`card.bar` → width %), ice-crystal note, body copy. Each card has a 4 px red top accent on a 40%-width strip and 8 px radius.

**⚠️ Custom: Bottom image slot** — fixed-height container (`top: 687, bottom: 65`), transparent background, image contains. Field added: `bottomImage`. Mirrors page 00's pattern. **Keep this field — the user explicitly asked for it.**

### 03 — Why it Matters

Eyebrow / 44 px title / 15 px intro.

**2×2 benefits grid:** each card has a red top stripe, title, copy, and a navy "stat chip" pinned to the bottom (28 px tall, centered text, Inter Medium 11). 4 benefits max.

**Side quote + image row (bottom):**
- Quote card on the left: 173 px wide × 260 px, 8 px radius, gray-25 background.
- ⚠️ **Custom:** the top accent bar is rendered as a flat strip *inside* the card with `overflow: hidden` on the card, so the bar is clipped by the radius — corners match the rest of the system. (Was using an absolute-positioned `AccentBar` with `radius: 0` that visually flattened the top corners.)
- Image on the right: contains inside transparent container.

### 05 — ROI

Eyebrow / 40 px title / 14 px intro.

**Big stats (2):** navy cards, 28 px white value, pale-blue label, 10 px source line.

"Get More For Your Catch" section title, then an items list. Each item has a 4 px full-height red bar to the left, title, body. Items separated by 1 px gray dividers.

Pale-blue (`#D0E2F6`) CTA block at the bottom with the model-CTA copy.

### 06 — System Specs

Eyebrow / 40 px title / 14 px subtitle.

**Hero stats (3):** white cards with red top accent, 28 px value.

**Two-column body (left = 342 px, right = 322 px):**
- Left: red **SPECIFICATIONS** label, then `<row>` table of label/value pairs (12 px each, 1 px divider). Then red **SYSTEM COMPONENTS** label, then a gray-25 box listing component lines.
- ⚠️ **Custom:** Both red labels are rendered as **inline divs** with `marginTop`, not as `<Eyebrow>` (the Eyebrow primitive uses `position: absolute` + `top: 0`, which was stacking both labels on top of each other).
- Right column: product image (322 × 360 container, transparent, contains).

### 07 — Global Proof + CTA

Eyebrow / 44 px title (supports `\n` for forced break — Figma title is "Proven worldwide\nfor over 40 years.").

Body / image / stat cards / customer quote / navy CTA block.

**⚠️ Custom — image upsized:** image container is **top: 290, height: 380** (was 280 px) to make it visibly larger. All subsequent components were tightened to fit:
- Body moved from `top: 230` → `215`.
- Stats moved from `top: 620` → `690`, padding/font sizes nudged smaller (26 px value, 12 px label).
- Quote moved from `top: 730` → `810`, font 15/24.
- CTA moved from `top: 870` → `920`, internal padding/font tightened (16/20 padding, 18 px title, 12 px contact line, 10 px address).

**⚠️ Custom — 3 stat cards** (was 2 raw values):
- Each card: gray-25 background, 8 px radius, **28 px wide × 4 px tall red accent bar** at `left: 16, top: 0` (a marker, not a full-width stripe).
- Defaults: `40+ Countries`, `40+ Years of operation`, `1978 Founded in Canada`.
- Max in form bumped to 3.

CTA block: 8 px radius, navy. Title in white, email/phone/web on one line separated by 12 × 1 px red dividers. Address line in muted white.

---

## Form (`form.jsx`)

Built from these primitives:

- **`Field`** — wraps a label, optional `aiAction` button, the input, optional hint, optional warnings.
- **`TextField`** — input or textarea. `lint` prop runs `window.lintCopy` to surface brand-voice warnings (soft, never blocking). `isHeadline` / `isLabel` flavor the lint. `ai` prop adds a ✨ Polish button that calls `window.claude.complete` with `aiPolish(text)`.
- **`ImageField`** — file picker → reads as base64 → stored inline in the JSON.
- **`Repeater`** — list with add / move-up / move-down / delete and an optional max-count.

Each page section is a top-level function (`SectionCover`, `SectionExec`, etc.) registered in the `SECTIONS` map; `window.FormPane` switches between them based on the active tab.

### AI helpers (call `window.claude.complete`)

- **`aiPolish(text, extra?)`** — rewrites in Deepchill voice. Used on Polish buttons across most prose fields.
- **`aiCaption(label, context?)`** — short 5–9-word caption. Used on cover stat labels via the "Suggest" button.
- **`aiExecSummary(notes)`** — drafts 5 paragraphs from rough notes; bound to the "Draft paragraphs" button on page 01.

All three prepend `VOICE_RULES`: confident, technical, plain-spoken; sentence case; periods on headlines; no emoji; no hype words; no exclamation points; no question-form headlines; lead with numbers.

### `window.lintCopy(text, {isHeadline, isLabel})`

Soft brand-voice linter. Surfaces warnings (yellow bullets under the field) for:
- Hype words (`revolutionize`, `unleash`, `world-class`, etc.).
- Emoji.
- Exclamation points.
- Headlines missing a trailing period.
- Question-form headlines.
- ALL-CAPS body copy (only flags strings > 20 chars).

---

## App shell (`app.jsx`)

### State

- `content` — the full schema object. Initialized from `window.DEFAULT_CONTENT`.
- `activeTab` — string id matching `window.PAGE_TABS`.
- `store` — `{ [projectId]: { content, updated } }`. Lives in `localStorage` key `deepchill_brochure_projects_v1`.
- `activeId` — currently-loaded project id (`localStorage` key `deepchill_brochure_active_v1`).
- `saveStatus` — "Saved" / "Unsaved changes" / `"Saved · 1:23:45 PM"`.
- `tweaks` — `{ previewStyle, previewScale }`. Persisted via `__edit_mode_set_keys` to the EDITMODE-BEGIN/END JSON block at top of `app.jsx`.

### Save / load

- Autosaves the active project 800 ms after the last edit.
- **Projects** dropdown lists all saved brochures sorted by `updated`. Switching prompts on unsaved changes. **New blank project** spawns a fresh schema clone. **Duplicate current** copies the in-memory content into a new entry. **Export / Import JSON** roundtrips a single brochure as a `.json` file.

### Download PDF

Replaced the original `window.print()` button. Click flow:

1. Find every `.brochure-page` inside `.preview-stack`.
2. Temporarily zero each page's `transform`, margins, and box-shadow so html2canvas captures authored geometry, not the scaled-down preview.
3. Loop pages → `html2canvas(page, { scale: 2, width: 816, height: 1056, windowWidth: 816, windowHeight: 1056 })` → `pdf.addImage(jpeg, 0, 0, 8.5, 11)` on a fresh letter page each time.
4. Save as `<projectName>.pdf`.
5. Restore the saved inline styles in a `finally`-ish sweep.

Loaded CDN libraries:
```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
```

`jsPDF` is grabbed as `(window.jspdf && window.jspdf.jsPDF) || window.jsPDF` so either UMD shape works.

### Tweaks

Floating panel bottom-right, toggled from the toolbar and from the host's edit-mode messages. Two controls:

- **Preview style** — `classic` (Figma baseline), `navy-dominant` (the What-is DC cards flip to navy with pale-blue labels), `image-forward` (cover hero is taller and the hero image runs full-bleed). Passed through to `BrochurePages` as `variant`.
- **Preview scale** — slider 35–100 %. Sets `transform: scale(...)` on every `.brochure-page` and compensates with negative margins so the stack still flows.

`TWEAK_DEFAULTS` lives inside `/*EDITMODE-BEGIN*/{...}/*EDITMODE-END*/` so persisted changes survive reloads.

---

## Print CSS (still present as a fallback)

`@media print` hides the topbar + form + scroll chips, drops shadows and margins, and adds `page-break-after: always` to each brochure page. Useful if Download PDF ever breaks and the user falls back to `Cmd+P`.

---

## Things to know if you rebuild this

1. **The Eyebrow primitive is `position: absolute`** — never put two of them inside the same parent without explicit `top` offsets. Page 06's bug was exactly this.
2. **Images always use a fixed container + `object-fit: contain`** across every page. Backgrounds on those containers are transparent (was a gray-25 placeholder; the user asked for it removed everywhere).
3. **Cover stat cards are flex-centered with white labels** — they were the user's first styling change and set the tone for "more legible, less translucent" across the deck.
4. **Page 02 has a bottom-image slot** that the user added explicitly. Don't quietly drop the field on a rebuild.
5. **Page 01's body is a single textarea on the form side, an array on the data side** — the round-trip via `\n\n` is the bridge. Don't replace with a Repeater of paragraphs (that was the original, the user asked for one editor).
6. **Page 07 was re-spaced to grow the image to 380 px tall.** Other components were tightened to compensate; don't restore the old generous spacing without also shrinking the image.
7. **Brand voice rules are duplicated in three places:** `VOICE_RULES` constant for AI calls, `window.lintCopy` for warnings, the Deepchill Design System README for humans. Keep them in sync.
8. **Babel + React are loaded with pinned integrity hashes.** Don't change versions casually.
9. **Style objects are scoped inline** — there's no shared `const styles = ...`. Safe across files.

---

## What's still rough / next steps

- Variant `navy-dominant` only touches page 02; could extend to other pages for a fuller dark-mode option.
- PDF export is rasterized (JPEG @ scale 2). For true vector text, swap to a server-side renderer or `jsPDF.html()` with the cost of layout drift.
- No diff/review flow between two saved brochures — sales managers might want this.
- No multi-user collaboration; everything is browser-local. Sharing happens via JSON export/import.
- Logo on the cover is a wordmark reconstruction (the .ai masters mentioned in the design system brief never landed). Drop in the real SVG when available.
