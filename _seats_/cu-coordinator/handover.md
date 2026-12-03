---
title: '[cu] Coordinator - handover'
created: 2026-11-08T04:15:00Z
modified: 2026-12-03T06:32:00Z
level: L2
version: 4.57.0
status: unverified
description: 'What the next [cu] Coordinator session needs to take the seat mid-flight - state at 3 Dec about 06:45Z, at a planned seat change.'
grounded_in:
  - source: owner's re-creation order of 2026-11-22 19:05 PST (the previous holder was archived past the model window)
  - source: decision log D-119 to D-138; the (38) addendum and rulings (39)-(46) for the next
---
# [cu] Coordinator - handover

**State.** Main code is unchanged since #1773; records lanes moved main to 064c104987. #1803 closed unmerged under ruling D-137 (46): its cut drew a held-out NOT OK (cut condition 1). The #1798 second part is pushed at 2508632d0 with OKs from cu-researcher and cu-developer-one; the cu-verifier live read, the OK read and the gate re-queue run at 08:25:30Z, after the 06:30-08:25Z freeze. The #1825 second part is green at 41ab3e091 and waits behind #1798: it re-merges and runs test1 on the main #1798 leaves, or goes first if #1798 fails. The next ruling is D-137 (47). Nine owed live closes follow under the new verifier's prefix, the first after the next records lane.

**Lessons.** Resume a paused seat the moment its window starts - keep polling the watch list while subagents run. Stack a roster PR on the open one instead of racing its version.

**Team health.** This shift the verifier, integrator, developer-three, developer-one and researcher seats were each replaced at a natural break under D-129; developer-two continues. This coordinator seat changes now. Seats pause between windows under D-128. Ready kits sit one version past the roster.

**Records.** Member review round 173 landed; round 174 runs about 06:45Z. D-137 (39) onward and the ANSWERs and ORDERs go to the D-139 records PR at the 23:00Z daily. Archives wait - the main-checkout sync has not run since 28 Nov; the next check is about 09:04Z.

**Watchdog.** Never run: needs the owner's host unit and service-runner install.

**Owner items (each with a default).** The records home (default: the renamed repository); the main-checkout sync (default: archives wait); D-034: 20.69 of 21 USD spent (default: no model run); CUHelper Screen Recording; the step 4 session; one budget ask; the Watchdog install; seats past 70 percent context (default keep 70).
