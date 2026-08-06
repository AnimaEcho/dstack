# Demo: jetro.go.jp/en run through the stack

A real site, audited and rebuilt with dstack. Every number below was measured in the live DOM, not estimated.

Target: https://www.jetro.go.jp/en/ (Japan External Trade Organization, the national trade and investment agency), reviewed 2026-08-07 at 1440x900.

| Before | After |
|---|---|
| ![before](shots/before-hero.jpg) | ![after](shots/after-hero.jpg) |

## The 37 second version

[![watch](video/poster.jpg)](video/dstack-jetro.mp4)

**[demo/video/dstack-jetro.mp4](video/dstack-jetro.mp4)** &middot; 1920x1080, 45s, 3.9MB, captions burned in, no audio track.

Built with the stack's own video lane: `explainer-video-guide` for structure, `motion-designer` for the scene plan, `remotion-best-practices` for the build, `ffmpeg` for delivery. It follows the rules in the motion base rather than describing them: verdict inside 3 seconds, one idea per scene at 3.4 to 5.4 seconds each, a 9 frame stagger so six findings land in about 500ms, one easing curve throughout, captions at two lines inside the safe margin, and every `interpolate` clamped at both ends.

Source is in [`/video`](../video). `npx remotion studio src/index.ts` to open it.

## What design-review found

Score: **5/10.** Competent institutional site. Renders correctly, nothing embarrassing, and almost nothing decided. The two accessibility items are blockers, not polish.

### Blockers

**1. The page has no H1.**
The only `<h1>` in the document is `id="consent_banner_title"`, the cookie banner heading, and it is empty. Twenty one headings on the page, all H2 and H3. For the homepage of a national trade agency this costs search visibility and leaves screen reader users with no page title in the outline.

**2. Pinch zoom is disabled.**
`<meta name="viewport" content="width=device-width, user-scalable=no, initial-scale=1, minimum-scale=1, maximum-scale=1">`
`user-scalable=no` with `maximum-scale=1` fails WCAG 1.4.4. Anyone who needs to magnify text on a phone cannot.

**3. Touch targets.**
37 of 68 interactive elements are under the 44px minimum. The entire utility navigation sits at 14px tall. The carousel stop button, which does exist, is 36px.

### High

**4. No motion was designed.**
All 65 elements with a transition use `ease`, the browser default. Zero custom curves anywhere in the stylesheet. Four elements use `transition: all`, which animates properties nobody chose.

**5. No reduced motion handling.**
No `prefers-reduced-motion` rule exists in any stylesheet on the page, while an autoplaying hero carousel runs on load.

**6. Spacing is not a scale.**
17 distinct values in use: 3, 4, 5, 6, 7, 8, 10, 12, 15, 20, 22, 24, 25, 30, 36, 45, 50. The presence of 3, 4, 5, 6, 7 and 8 as separate values is the signature of no system.

**7. Display type at default tracking.**
Headline at 68px with `letter-spacing: normal` and `line-height: 1.5`. Above 32px type needs negative tracking and tight leading, or it reads as body copy that got enlarged.

### Medium

**8.** Two blues one RGB unit apart: `rgb(0, 110, 200)` and `rgb(0, 111, 200)`. Nobody chose both.

**9.** "Scroll PageTop" measures 4.29:1 against its background. AA requires 4.5:1.

**10.** The world map's office counts are set at roughly 6px inside the pins. The most quotable numbers on the page are illegible.

**11.** Typo in a shipped aria-label: `"Display Business Oppotunities navigation"`.

**12.** Hero headline is white type over an unscrimmed photograph of a city at sunset, so its effective contrast changes with every carousel slide.

## What design-improve changed

Intent, written before touching anything:

```
Human:   a foreign executive evaluating entry into the Japanese market,
         ten minutes between meetings, often not a native English speaker
Job:     work out what JETRO actually does for them, and find the one door
         that matches how far along they already are
Feeling: institutional precision. Quietly authoritative, not bureaucratic,
         not a startup landing page
```

Product world: aizome indigo, washi paper, the hanko seal, trade routes, ports. Tokens are named for it, so `--aizome-700`, `--washi-050`, `--sumi-900`, `--hanko-600` rather than `--gray-700`.

**Signature.** Their world map already existed, buried mid page as decoration behind pins with roughly 6px numbers in them. It got promoted to the structural idea of the hero.

The first attempt was abstract bezier curves, which could have belonged to any global company, so it was thrown out. The version that shipped rasterises the real 47 prefecture coastline of Japan (986 rings, 74,779 vertices from the `dataofjapan/land` GeoJSON) into a 566 cell dot matrix, equirectangular with a cos(37N) correction so the country is not stretched. Dot size and opacity come from a distance transform, so cells fade toward the coast. The ten office nodes are real coordinates. Okinawa and Ogasawara are excluded so the mainland stays legible, the same call most Japanese maps make with an inset.

The reveal runs coastline inward on four depth bands, not on 566 individual elements. The first build animated every dot and 566 concurrent transitions silently failed to start, which is also a straight violation of the motion base's own cap of about 20.

| Fix | Before | After |
|---|---|---|
| H1 | empty cookie banner title | real H1, correct outline |
| Pinch zoom | `user-scalable=no` | restored |
| Targets under 44px | 37 of 68 | 0 of 18 |
| Contrast failures | 1 measured, plus unscrimmed hero type | 0 |
| Easing curves | `ease` on all 65 (browser default) | `cubic-bezier(0.16, 1, 0.3, 1)` on all 37 |
| Durations | 3 arbitrary | 150ms and 250ms |
| `transition: all` | 4 elements | 0 |
| Reduced motion | absent | present and tested |
| Spacing values | 17, unsystematic | 7, all on a 4px scale |
| Type sizes | 10 | 7 steps |
| Display tracking | `normal` at 68px | `-0.028em` at 72px, line-height 1.06 |
| Neutrals | `#333333`, pure gray | `#1C1A17`, warm, tinted toward paper |

## What design-ship caught in the rebuild

The gate was run against the rebuild, not just the original, and it failed the first pass on three counts. All three were fixed rather than argued away:

- `box-shadow` was being transitioned on card hover. Replaced with a stacked pseudo element whose opacity fades, so the hover stays on the compositor.
- `gap` and `padding-left` were being animated on the news rows and link arrows. Replaced with `transform: translateX`.
- The type ladder measured 13 distinct sizes despite claiming 5. Collapsed to 7 real steps.

Final gate: 0 contrast failures, 0 targets under 44px, 0 non compositor properties animated, one easing curve, two durations, reduced motion present, correct heading order, every image with alt text.

## Caveats

This is a design exercise on a public homepage, not a commissioned audit, and JETRO has not been contacted. The rebuild covers the hero, an entry point section, and the news list. It does not attempt the full site, the Japanese edition, or the CMS constraints the real team works within. Some of what looks like a decision here would be a six month negotiation there.

## Run it yourself

```bash
python3 -m http.server 8777 --directory demo
open http://localhost:8777/jetro-after.html
```
