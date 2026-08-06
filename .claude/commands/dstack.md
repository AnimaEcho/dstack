---
name: dstack:dstack
description: Router for the whole design stack. Sends any design, interface, animation, or video request to the right dstack skill, or runs the full stack in order.
argument-hint: "[what you want done, or leave empty]"
---

# dstack

Invoke the `dstack` skill and route the request below.

Request: $ARGUMENTS

If the request is empty, ask what they are working on, or offer the five skills:
review, improve, motion, system, ship.

If the request spans several skills, announce the order and run them in sequence:
review, then improve, then motion, then system, then ship. Report one line per stage
rather than dumping each skill's full output.
