# Prezentownik — Design System

Redesign direction: **Scandinavian Warm Minimalism** with a subtle Christmas undertone.
Inspired by two Refero style references:

- [Campsite](https://styles.refero.design/style/5d8ad116-b3d8-4890-a969-5b856b35c678) — warm paper canvas, rationed color, flat hairline surfaces, confident compact type.
- [Runway](https://styles.refero.design/style/874aaea0-c718-454e-8a58-f3beed1284ec) — financial ledger feel for budgets: cream canvas, one accent color per action, metric-tile pattern for numbers, warm-tinted (not cool-gray) shadows.

Both sources push the same idea applied here: **one brand color carries the UI, color is rationed to functional punctuation, surfaces are flat with hairline borders instead of heavy shadows/gradients.**

## Brand colors (fixed by brief)

| Role | Token | Hex |
| --- | --- | --- |
| Page background | `--color-background` | `#F8F5EF` |
| Card / surface | `--color-surface` | `#FFFFFF` |
| Primary (brand) | `pine-700` | `#234638` |
| Accent — burgundy | `burgundy-600` | `#A64242` |
| Accent — gold | `gold-500` | `#C8A66D` |
| Text (ink) | `sand-900` | `#242824` |

## Color scales

Four ramps, all warm-neutral or warm-hued (no cool blue/violet/sky grays), generated around the brand anchors above:

- `pine-50…950` — primary brand scale, anchored at `pine-700 = #234638`. Used for primary buttons, links, active nav/tab states, progress fills, the "fulfilled" end of status progressions.
- `gold-50…900` — festive/highlight accent, anchored at `gold-500 = #C8A66D`. Used sparingly: decision/in-progress states, the season badge, subtle highlight washes. Never used as a second primary-button color.
- `burgundy-50…900` — alert/urgency accent, anchored at `burgundy-600 = #A64242`. Used only for destructive actions, overdue/high-priority signals, and budget-over-limit states.
- `sand-50…900` — warm neutral scale replacing generic cool grays (slate). `sand-900` equals the text ink `#242824`. Used for body/secondary text, hairline borders, muted surfaces, dividers, placeholders.

### Color rationing rule

Everything defaults to **ink on cream/white with hairline sand borders**. A hue only appears when it is doing a job:

- **pine** = brand action / success / completed
- **gold** = attention without alarm (decision pending, due soon, festive accent)
- **burgundy** = alarm (overdue, destructive, over budget)

No sky blue, violet, amber, rose or emerald utility colors remain in the UI — those were collapsed into the four scales above.

## Typography

- **Manrope** (weights 600/700/800) — `font-display`, used for all headings, page titles, card titles, and large numeric values (budget amounts, stat tiles). Confident, geometric, a little festive without being a script/serif.
- **Inter** (weights 400/500/600) — body copy, labels, buttons, nav, form fields. Both fonts load with `latin` + `latin-ext` subsets so Polish diacritics (ą ć ę ł ń ó ś ź ż) render correctly everywhere, including in the historically-latin-only previous setup.
- Headings use `tracking-tight`; body text stays at normal tracking for legibility at small sizes (WCAG AA — avoid overly tight tracking below ~16px).

## Spacing & shape

- Base spacing unit: 4px (Tailwind default scale), used as-is — no new scale invented.
- Border radius: `8px` (inputs, small chips), `12px` (buttons), `16px` (cards, modals), `full` (avatars, pills, view-toggle). Soft but not pill-everywhere — keeps the "warm minimalism" register rather than Campsite's full-pill identity.
- Borders: 1px hairline `sand-200`/`sand-100` instead of layered drop shadows wherever possible.
- Shadows: one subtle warm-tinted shadow token (`shadow-warm-sm`) using the ink color at low opacity — never a cool gray or colored glow, never more than a 2-layer stack.

## No unnecessary decoration

Per the brief: no gradients, no decorative blur blobs, no motion that isn't functional.

- Removed the radial-gradient page background wash and the blurred color blobs on the dashboard hero card.
- Removed the gradient fill on the header logo mark (flat `pine-700` now).
- Removed hover `translate-y` "lift" micro-animation on person cards (kept a simple border/shadow change).
- Kept only functional, short (≤220ms) transitions that communicate state change: modal/toast enter, focus rings, progress-bar width, drag states. These aid usability rather than decorate.

## Components (how the rationing plays out)

- **Buttons** — `primary` (pine fill), `secondary` (white + sand border), `ghost` (text-only), `danger` (burgundy fill). Only one filled brand-color button style exists; burgundy fill is reserved for destructive confirmation.
- **Badges** — exactly four tones: `neutral` (sand), `pine`, `gold`, `burgundy`. Status progressions (gift status, task status) move from neutral → gold (decision/in-progress) → pine (fulfilled), so the *shade*, not a hue swap, tells the story. Priority uses neutral/gold/burgundy for low/medium/high.
- **Cards** — white surface, hairline sand border, one soft warm shadow, 16px radius.
- **Budgets (Runway influence)** — the dashboard's season-budget block and `StatTile` read like a ledger metric tile: small uppercase sand caption label, a large Manrope value, a thin progress bar (pine normally, burgundy once at/over 100%), and a muted helper line — instead of colorful gauges.
- **Empty states / loaders** — unchanged structurally, recolored to the new palette, dashed sand border instead of a tinted pine wash box where it previously used a colored tint.

## Accessibility (WCAG 2.2 AA)

- Primary text `sand-900 (#242824)` on `background #F8F5EF` and on `surface #FFFFFF` exceeds 4.5:1.
- `pine-700` on white and white-on-`pine-700` both exceed 4.5:1 for button labels.
- `burgundy-600`/`burgundy-700` used for text/icons are checked against white/cream at ≥4.5:1; lighter `burgundy-400/300` is only ever used as a background fill behind dark text, never as text-on-light itself.
- `gold-500` is a mid-tone and is **not** used as text-on-white at small sizes (fails contrast); it's used as background fill (badges, highlight wash) with dark `sand-900`/`pine-900` text on top, or as a large-icon accent.
- All interactive elements keep a visible 2px focus ring (`focus-visible:outline`) in a color with sufficient contrast against its surface.
- Status/priority information is never color-only: every badge still carries a text label.
