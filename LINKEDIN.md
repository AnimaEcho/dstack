# LinkedIn post

---

Most AI design output is correct and completely uncrafted.

It renders. It aligns. Nothing clashes. And nothing was decided. That gap has been bothering me for a while, so I built a tool for it.

It is called dstack. Six skills for Claude Code that review, improve, animate, systematize, and ship interfaces. Behind them sits a searchable base of 624 practices, so a finding never comes back as "the spacing feels off". It comes back as "card padding is 18, 20 and 24px on the same row, standardize to 20".

To test it I pointed it at a real site. Not a demo. The homepage of JETRO, Japan's national trade agency.

Here is what it found, all measured in the live DOM:

The page has no H1. The only h1 in the document is the cookie banner heading, and it is empty. Twenty one headings, not one of them a title.

Pinch zoom is disabled. user-scalable=no. If you need to magnify text on your phone, you cannot.

37 of 68 touch targets are under 44px.

All 65 animated elements use the browser default easing curve. Zero custom curves in the entire stylesheet.

No reduced motion handling anywhere, while an autoplay carousel runs on load.

17 different spacing values, including 3, 4, 5, 6, 7 and 8 as separate numbers.

Then I rebuilt it. The interesting part was not the fixes, it was the hero. My first attempt was abstract swooshes, the kind of thing that could belong to any global company. Garbage. So I went back and rasterized the actual 47 prefecture coastline of Japan into a dot matrix, 566 cells, with the ten real JETRO offices on it and Tokyo glowing red.

That version could not belong to anyone else. That is the whole point.

One more thing. I ran the ship gate against my own rebuild and it failed. I was animating box-shadow, animating gap and padding-left, and my type ladder had 13 sizes while the comment above it claimed 5. I fixed all three and wrote it into the demo, because a checker that only ever fails other people's work is not a checker.

Repo is public. The full audit, the rebuild, and a 45 second video are in there.

github.com/AnimaEcho/dstack

---

## Notes for posting

- Attach the 45s video (`demo/video/dstack-jetro.mp4`) as native LinkedIn video, not a link. Native video gets far better reach and it is captioned, so it works muted.
- If you would rather lead with a still, use `demo/shots/after-hero.jpg`.
- First comment: drop the repo link there too, since LinkedIn suppresses posts with outbound links in the body. Consider removing the URL from the body and putting it only in the comment.
- Best window for your audience across JP and EU: Tuesday to Thursday, 9 to 11am JST.

## Shorter variant, if you want it tighter

Most AI design output is correct and completely uncrafted. It renders, it aligns, nothing clashes, and nothing was decided.

So I built dstack. Six design skills for Claude Code, backed by 624 practices, so findings come with numbers instead of adjectives.

I tested it on the homepage of Japan's national trade agency. It found no H1 on the page (the only one is an empty cookie banner heading), pinch zoom disabled, 37 of 68 touch targets under 44px, and all 65 transitions running the browser default easing curve.

Then I rebuilt the page. First hero I made was abstract swooshes that could belong to any company, so I threw it out and rasterized Japan's actual coastline into a dot matrix with the real office locations on it.

Then I ran the ship gate on my own rebuild and it failed on three counts. Fixed them and wrote it up, because a checker that only fails other people's work is not a checker.

Public repo, link in comments.
