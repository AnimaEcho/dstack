---
name: dstack:design-review
description: Audit an interface against a real approval bar. Scores craft, cites the practice, names the exact fix. Finds, does not edit.
argument-hint: "[file, URL, screenshot, or component]"
---

# Design review

Invoke the `design-review` skill on the target below.

Target: $ARGUMENTS

If no target is given, review the current working state: the uncommitted UI changes if
this is a git repo, otherwise ask what to look at.

Do not edit anything in this command. Report findings, score, and the one change that
matters most. If the user wants them applied, hand off to `design-improve`.
