# AI Slop Tells

The signatures that make someone glance at a UI and think an AI made this. The tell is rarely one wrong value, it is the sum. Slop is compositional, so look at the rendered thing first, then fix the lines.

## Compositional (worst, invisible in a diff)

1. **No focal point.** Nothing leads, every element competes equally, the eye has nowhere to land. Fix: find the one thing the user came for and make it dominate, demote the rest.
2. **Flat hierarchy.** Cannot tell primary from secondary from metadata without reading the words. Everything one size, one weight, one color. Fix: tiers from weight plus a four step color ramp, not size alone.
3. **Monotone layout.** Same card size, same gap, same density edge to edge, the grid of identical boxes. Fix: vary density by zone, group by proximity, differentiate cards by content and role.
4. **Timid color.** A palette spread evenly across five low-commitment tints, or one accent applied to everything until nothing is emphasized. Fix: one intentional accent at ~10%, the rest structural neutrals.
5. **Borders doing the work of space.** Structure drawn with lines everywhere instead of whitespace and tonal shift. Fix: replace dividers with spacing and surface steps, keep borders only where separation needs a line.

## Line-level (scan the diff)

**Tokens and color.** Generic names (`--gray-700`, `--surface-2`, inline hex). Competing accents. Decorative gradients and tints. Different hues per surface. Pure `#000000` text or shadows on a glowing screen.

**Typography.** System or Inter default where a direction exists. Size-only hierarchy. Slack tracking on large headings. Proportional numbers that update (should be `tabular-nums`). Reading text below 16px.

**Surfaces and depth.** Harsh solid borders. Dramatic elevation jumps. Sidebar a different color from the canvas. Mixed depth strategies. Same radius on nested parent and child.

**States and motion.** Missing hover, focus, active, disabled. `transition: all`. `ease-in` or default easing. No press feedback. Animation on a keyboard repeated action. Hit areas under 44x44px.

**Spacing and structure.** Off-grid values (17px, 23px on a 4/8 base). Unmotivated asymmetric padding. Structural hacks: negative margins undoing parent padding, escape hatch `calc()`, absolute positioning to dodge flow.

**Reinvention (high value tell).** `<div onClick>` as a button. A from-scratch dropdown, select, modal, or tooltip with no keyboard nav, focus, or ARIA. A one-off className string duplicating a shipped component. The same long className sprayed everywhere. Hardcoded literals where tokens exist. An inaccessible hand-rolled control is both slop and a real bug.

**Content.** Emoji as structural icons. Title, body, and metrics that belong to three different products. Placeholder truth: numbers and labels that do not tell one coherent story.

## Not slop, leave it alone

- A bold or unusual choice that is clearly motivated. Distinctive is the goal.
- An intentional deviation with a reason (a one-off radius, a heavier border on a focal card).
- Anything outside the diff, or anything a linter owns.
- Choices `.pixel-surgeon/system.md` already ratifies.

Generated UI looks generated because it defaulted. It does not become good by defaulting harder. When in doubt, leave it and note it rather than churn it.
