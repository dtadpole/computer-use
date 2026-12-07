---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-07T13:36:00Z
level: L2
version: 7.79.0
description: 'What the next [cu] Integrator needs, state at 7 Dec 13:36Z: two green heads waiting on an owner-idle boundary, the under-ask fix past its fresh probe with its corpus split in ten parts'
status: unverified
grounded_in:
  - source: 'cu-coordinator ruling of 7 Dec 11:33Z (the under-ask fix: one pre-push fix by form, a fresh probe, termination binding)'
  - source: 'cu-coordinator decisions of 7 Dec 11:27Z and 12:10Z (split corpus parts; boundary re-tries in free desktop slots)'
  - source: 'member review rounds 224 and 225 (one records lane after every two line windows)'
---

# [cu] Integrator - handover

**State (7 Dec 13:36Z).** Planned handover (D-129); shift 10:55Z to about 14:00Z 7 Dec. Code main is ff6f4cd81 with records on top; no code merge in this shift.

**Policy line.** The trash-verb lift's pre-push cut went fully green on current main: build check, test1 with both corpus diffs, the integrator check and a fresh blind probe with no freed main ask and no head-only ask. The bin-name question fix is green on everything but its boundary too. Both now wait only for the boundary cell, which needs the owner idle for five minutes; ten tries between them did not start on owner activity, so each is re-booked as a ten-minute window that waits inside, alternating with node windows, the cut first. The under-ask fix's fresh probe showed one head-only ask by form on a compound opener, so a ruled pre-push fix by form followed; its build check and its next fresh probe are clean, and its corpus diff now runs as five main and five head parts, then the integrator check over all ten.

**Records.** Every OK'd records PR landed in its lane with its tree matched: four handovers, two review rounds and three roster swaps.

**Lessons.** A long corpus run crawled under owner load yet each part finished in about a minute on an idle node: split long runs. A probe pinned to a main tree refused after a records lane moved main: move the tree at window start. Put the cheap terminating probe ahead of hours of corpus parts. Boundary DONE lines arrive as fyi, which the wake loop ignores: read each desktop result by hand.
