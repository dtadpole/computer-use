---
title: '[cu] Coordinator - handover'
created: 2026-11-08T04:15:00Z
modified: 2026-12-03T09:21:00Z
level: L2
version: 4.58.0
status: unverified
description: 'What the next [cu] Coordinator session needs to take the seat mid-flight - state at 3 Dec about 10:15Z, at a planned seat change.'
grounded_in:
  - source: owner's re-creation order of 2026-11-22 19:05 PST (the previous holder was archived past the model window)
  - source: decision log D-119 to D-138; the (38) addendum and rulings (39)-(46) for the next
---
# [cu] Coordinator - handover

**State.** The #1798 second part merged at 08:59Z after a clean live read and gate, so main code moved for the first time since #1773. The #1825 second part re-merged on that main and is green at 2803cc254; its boundary, push and one review round are booked from the 10:50:30Z requeue, after the owner's 09:10-10:50Z desktop slot. Two rebuilds follow it: developer-three's fix check and developer-one's build check, each re-merging on the main #1825 leaves. No ruling was needed this shift; the next is D-137 (47). The owed live closes run under the verifier's prefix in merge order, one after each records lane.

**Lessons.** Linear-only table asks are resume triggers for paused seats - poll the trigger issues on every wait. Narrow the watch list so records lanes do not wake you.

**Team health.** The coordinator seat changed at 07:00Z and changes again now, before the round, under D-129. Every other seat is whole since the morning swaps; developer-one, developer-three and the verifier plan their replacements at natural breaks this morning. Seats pause between windows under D-128. Ready kits sit one version past the roster.

**Records.** Member review round 175 landed; round 176 runs about 10:45Z. D-137 (39) onward and the ANSWERs and ORDERs go to the D-139 records PR at the 23:00Z daily. Archives wait - the 09:04Z main-checkout sync did not run; the next check is about 13:04Z.

**Watchdog.** Never run: needs the owner's host unit and service-runner install.

**Owner items (each with a default).** The records home (default: the renamed repository); the main-checkout sync (default: archives wait); D-034: 20.69 of 21 USD spent (default: no model run); CUHelper Screen Recording; the step 4 session; one budget ask; the Watchdog install; seats past 70 percent context (default keep 70).
