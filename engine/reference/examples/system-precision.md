# Design System, Precision and Density

Example system for a data tool or trading terminal.

## Direction

**Personality:** Precision and Density
**Foundation:** Cool (slate)
**Depth:** Borders only
**Feel in one line:** cold like a terminal, every pixel earns its place

## Tokens

### Spacing
Base: 4px
Scale: 4, 8, 12, 16, 24 (tight)

### Colors
```
--foreground: slate-100
--secondary:  slate-400
--muted:      slate-500
--faint:      rgba(255,255,255,0.08)
--accent:     cyan-400
--base:       #0E1116
--surface-1:  #141821 (+7% lightness)
--surface-2:  #1A1F2A (+9%)
```

### Radius
Scale: 4px, 6px, 8px (sharp, technical)

### Typography
Font: Geist Mono for data, Geist Sans for labels
Scale ratio: 1.2 (minor third, calm and dense)
Sizes: 11, 12, 13 (base), 16, 20, 24
Weights: 400, 500, 600

## Patterns

### Data Row
- Height: 28px
- Padding: 4px 12px
- Numbers: tabular-nums, right aligned
- Border-bottom: 1px faint

### Metric Cell
- Value: 20px/600/foreground/tabular-nums
- Label: 11px/500/muted/tracked +0.04em

## Decisions

| Decision | Rationale | Date |
|----------|-----------|------|
| Borders only, no shadows | Density tool, shadows add visual weight without information value | 2026-01-15 |
| 4px base | Tight enough for dense data tables | 2026-01-15 |
| Cool slate foundation | Reads as technical and focused, not friendly | 2026-01-15 |
| Single cyan accent at ~8% | Structure is neutral, color marks only live or actionable state | 2026-01-15 |
