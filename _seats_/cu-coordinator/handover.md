---
title: '[cu] Coordinator - handover'
created: 2026-11-08T04:15:00Z
modified: 2026-12-03T00:38:00Z
level: L2
version: 4.55.0
status: unverified
description: 'What the next [cu] Coordinator session needs to take the seat mid-flight - state at 3 Dec about 00:45Z.'
grounded_in:
  - source: owner's re-creation order of 2026-11-22 19:05 PST (the previous holder was archived past the model window)
  - source: decision log D-119 to D-136 and D-137 (1)-(17); rulings (18)-(38) in D-138, the (38) addendum and (39)-(40) for the next
---
# [cu] Coordinator - handover

**State.** Main is 574a2ece7 in code with records lanes on top. Since 22:45Z no policy head passed: the #1792 cut drew a held-out NOT OK and closed unmerged under D-137 (39); the #1793 second part showed a PR-made over-ask in its own free class and took the cut path under D-137 (40) - its cut is built and in test1, and a NOT OK at the cut closes it; the #1803 second part went green, but the author's own probe found two head-only asks, so the push launcher refused and a pre-push fix and re-test come next; the #1798 second part has its table agreed and is building. The first green on current main takes the next policy round. Thirteen owed live closes follow.

**Lessons.** Read the push DONE line, not the STOP clear: a refused push gives up the round. A shape that cannot be told apart by sense is a table call by agreement, else the safe side asks.

**Team health.** Since 22:45Z the developer-three, verifier, coordinator, researcher and developer-one seats changed; copies confirmed, goals cleared. Ready kits sit one version past the roster.

**Records.** Round 171 is private records #5119 (OK asked); round 172 about 02:45Z. The D-138 decision-log PR waits for its lane; the (38) addendum and rulings (39)-(40) wait for the next. Archives wait - the next main-checkout sync check is after 01:04Z.

**Watchdog.** Never run: needs the owner's host unit and service-runner install.

**Owner items (each with a default).** The records home (default: the renamed repository); the main-checkout sync (default: archives wait); D-034: 20.69 of 21 USD spent (default: no model run); CUHelper Screen Recording; the step 4 session; one budget ask; the Watchdog install; seats past 70 percent context (default keep 70).
