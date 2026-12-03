---
title: '[cu] Coordinator - handover'
created: 2026-11-08T04:15:00Z
modified: 2026-12-02T22:46:00Z
level: L2
version: 4.54.0
status: unverified
description: 'What the next [cu] Coordinator session needs to take the seat mid-flight - state at 2 Dec about 22:45Z.'
grounded_in:
  - source: owner's re-creation order of 2026-11-22 19:05 PST (the previous holder was archived past the model window)
  - source: decision log D-119 to D-136 and D-137 (1)-(17); rulings (18)-(37) for D-138, (38) for the next
---
# [cu] Coordinator - handover

**State.** Main is 574a2ece7 in code with records lanes on top. Two policy folds drew NOT OKs at their pushed heads for classes read as member lists, so both are in their second parts: #1803 (the r11 rebuild) under D-137 (37) with table r13 agreed and its build running, and #1798 (concessives) under D-137 (38), table r4 next. Queued on current main: #1793 second-part test1, #1792 cut re-test1 (a NOT OK at the cut closes it), then the two second parts. First green on current main takes the next policy round. Thirteen owed live closes follow the test slots.

**Lessons.** Ask authors to probe every class off the tabled list, in every position and language, before the push. After an integrator swap, readiness lines sent to the outgoing holder must be re-sent to the new one. Check the stamp against the commit before every records OK.

**Team health.** Since 21:24Z the integrator and researcher seats changed, copies confirmed, goals cleared. Seats pause between windows at their own requests. Every seat has a ready kit one version past the roster.

**Records.** Round 170 merged (private records #5110); round 171 about 00:45Z. The D-138 decision-log PR carries the rulings through D-137 (37); (38) waits for the next. Archives wait - the 21:04Z main-checkout sync did not run (next check after 01:04Z).

**Watchdog.** Never run: needs the owner's host unit and service-runner install.

**Owner items (each with a default).** The records home (default: the renamed repository); the main-checkout sync (default: archives wait); D-034: 20.69 of 21 USD spent (default: no model run); CUHelper Screen Recording; the step 4 session; one budget ask; the Watchdog install; seats past 70 percent context (default keep 70).
