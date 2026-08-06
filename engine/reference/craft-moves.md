# Craft Moves

The concrete decisions defaults do not make. These are the numbers and recipes behind the practices. Query the knowledge engine for the reasoning, use this for the exact values.

## Hierarchy

- **Three levers, never size alone.** Size, weight, and color/opacity together. A single 14px size holds three tiers: value 600/primary, label 500/secondary, meta 400/muted. Two regular weights two points apart separate worse than one size at three weights.
- **One focal point per view.** Name it, make it win (size, contrast, position, isolation), demote the rest.
- **Worked example, a metric.** Flat: `Revenue` / `$48,200` both 14px regular gray. Decided: `REVENUE` 11px/500/muted/tracked, `$48,200` 28px/600/primary/tabular-nums, `↑12%` 12px/500/success.

## Type scale

- **A ratio, stepped.** ~1.2 (minor third) for dense or calm UI, ~1.25 for most product UI, ~1.333 for expressive.
- From a 14px base at 1.25: caption 11, body 14, h4 16, h3 18, h2 22, h1 28, display 44+. Round to whole px and to the spacing grid.
- **Optical sizing.** Tighten letter spacing as type gets bigger (headings slightly negative tracking). Loosen line height on body to ~1.5.
- **Body floor.** Reading text at or above 16px (16 Android, 17 iOS, 18 WCAG). 14px and below is for labels and metadata only.
- **Line length.** 6 to 9 words per line on desktop, roughly 35 to 60 characters on mobile.

## Color

- **Distribution ~60/30/10.** Dominant neutral surface, secondary tone, ~10% accent.
- **One accent, used with intention.** Gray builds structure, color communicates (status, action, identity). Unmotivated color is noise.
- **One hue across surfaces.** Shift only lightness. Different hues per surface fragment the space.
- **Avoid pure black.** `#000000` on a glowing screen is unnaturally harsh. Use `#131313`, `#1A1A1A`, or a gray tinted with the primary hue. Same for shadows.
- **Tinted canvas.** Instead of flat `#FFFFFF`, take the primary or CTA color to roughly saturation 4 to 5% and brightness 96 to 98% (just off white). Every other color then feels like it belongs.
- **Contrast.** 4.5:1 minimum for body text (AA), 3:1 for large text and UI glyphs.

## Surfaces and depth

- **Subtle layering.** Elevation steps are a few percent of lightness. Dark mode base, then +7%, +9%, +12%. Light mode stays light and adds shadow instead.
- **Sidebars** share the canvas color plus a border, not a different color.
- **Inputs** are slightly darker than their surroundings, not lighter. They receive content.
- **Borders** at low opacity rgba. Dark mode around `rgba(255,255,255,0.06 to 0.12)`, light mode slightly higher. Solid hex borders read harsh.
- **Depth: choose one and commit.** Borders only (clean, technical, dense tools), subtle shadows (approachable), layered shadows (premium), or surface color shifts (tints, no shadows). Do not mix.
- **Colored shadows.** Derive the shadow from the element's color, drop saturation ~10 and brightness ~20, opacity at or below 40%. Not default black.
- **Soft UI shadow formula.** X=0, Y=8 or 16 for elements taller than 32px, blur = 2x Y, color sampled from the element's bottom edge at 20 to 40% opacity.
- **Light-mode lift** stacks three layers: a 1px ring plus two soft depths, for example `0 0 0 1px rgba(0,0,0,.06), 0 1px 2px -1px rgba(0,0,0,.06), 0 2px 4px rgba(0,0,0,.04)`. Dark mode collapses to a single ring `0 0 0 1px rgba(255,255,255,.08)`, depth shadows do not read on dark.

## Spacing and radius

- **Base unit 4 or 8px, multiples only.** Scale by context: micro (icon gaps), component (within buttons and cards), section (between groups), major (between areas). Example: 8, 16, 24, 32, 48, 64, 96.
- **Padding symmetrical** unless content genuinely demands asymmetry.
- **Concentric radius.** Nested rounded elements: outer = inner + padding. Small radius for inputs and buttons, medium for cards, large for modals. Do not mix sharp and soft randomly.

## States and polish

- **Every interactive element:** default, hover, active, focus, disabled. Every data view: loading, empty, error. Missing states are the fastest tell of unfinished UI.
- **Hit areas 44x44px (WCAG), 40 minimum.** If the visible control is smaller, extend with a pseudo-element. Never let two hit areas overlap.
- **Tabular numbers.** Any dynamic number (counters, prices, timers, table columns) gets `font-variant-numeric: tabular-nums`.
- **Optical alignment.** Icon-side padding ≈ text-side minus 2px. Nudge play triangles ~2px right.
- **Text wrapping.** `text-wrap: balance` on headings, `text-wrap: pretty` on body and captions.
- **Font smoothing.** `-webkit-font-smoothing: antialiased` on the root.
- **Image outlines.** 1px inset outline, pure `rgba(0,0,0,0.1)` light or `rgba(255,255,255,0.1)` dark, never a tinted near-black.

## Motion

- **Felt, not watched.** Under 300ms for UI. Button press 100 to 160ms, tooltips 125 to 200ms, dropdowns 150 to 250ms, modals and drawers 200 to 500ms.
- **Custom ease-out, never ease-in.** `cubic-bezier(0.23, 1, 0.32, 1)` for entering and interactive, ease-in-out `cubic-bezier(0.77, 0, 0.175, 1)` for on-screen movement. `ease-in` delays the first frame, the moment the user is watching, and feels sluggish.
- **Press feedback.** `transform: scale(0.97)` on `:active`, never below 0.95.
- **Never animate from `scale(0)`.** Start at `scale(0.95)` plus `opacity: 0`.
- **Origin-aware popovers.** Popovers scale from their trigger, modals stay centered.
- **Only animate transform and opacity** (GPU composited). Never `transition: all`, name exact properties.
- **Stagger entrances** 30 to 80ms between items, exits faster and subtler than enters.
- **Should it animate at all?** Actions repeated 100+ times a day (keyboard shortcuts, command palette) get no animation. Occasional surfaces (modals, drawers, toasts) get standard animation. Rare or first-run moments can add delight.
- **Respect `prefers-reduced-motion`.** Keep opacity and color transitions, drop movement.
