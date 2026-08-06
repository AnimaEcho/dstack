# Design System

The shape for `.pixel-surgeon/system.md`. Fill it once, then every future session reads it and holds to it.

## Direction

**Personality:** [Precision and Density | Warmth and Approachability | Sophistication and Trust | Boldness and Clarity | Utility and Function | Data and Analysis]

**Foundation:** [warm | cool | neutral | tinted]

**Depth:** [borders-only | subtle-shadows | layered-shadows | surface-tints]

**Feel in one line:** [warm like a notebook, cold like a terminal, dense like a trading floor, ...]

## Tokens

### Spacing
Base: [4px | 8px]
Scale: [8, 12, 16, 24, 32, 48]

### Colors
```
--foreground: [slate-900]
--secondary:  [slate-600]
--muted:      [slate-400]
--faint:      [slate-200]
--accent:     [blue-600]
```

### Radius
Scale: [4px, 6px, 8px] (sharp) | [8px, 12px, 16px] (soft)

### Typography
Font: [system | Inter | Geist | ...]
Scale ratio: [1.2 | 1.25 | 1.333]
Sizes: [11, 14 (base), 16, 18, 22, 28]
Weights: [400, 500, 600]

## Patterns

Record a pattern when a component is used twice or more and has values worth remembering.

### Button Primary
- Height: 36px
- Padding: 12px 16px
- Radius: 6px
- Font: 14px, 500 weight
- Background: accent

### Card Default
- Border: 1px low-opacity rgba
- Padding: 16px
- Radius: 8px
- Depth: per the chosen strategy

## Decisions

| Decision | Rationale | Date |
|----------|-----------|------|
| Borders-only depth | Dashboard tool, users want density. Shadows add weight without information value. | YYYY-MM-DD |
| 4px spacing base | Tight enough for data tables, divisible by common UI sizes. | YYYY-MM-DD |
