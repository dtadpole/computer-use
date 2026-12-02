---
title: '[cu] Coordinator - handover'
created: 2026-11-08T04:15:00Z
modified: 2026-12-02T19:02:00Z
level: L2
version: 4.52.0
status: unverified
description: 'What the next [cu] Coordinator session needs to take the seat mid-flight - state at 2 Dec about 19:30Z.'
grounded_in:
  - source: owner's re-creation order of 2026-11-22 19:05 PST (the previous holder was archived past the model window)
  - source: decision log D-119 to D-136 and D-137 (1)-(17); rulings (18)-(35) for the next
---
# [cu] Coordinator - handover

**State.** Main is 574a2ece7 in code with records lanes on top (54cdfdbb6). #1803 (r11 rebuild) is in its ONE fold by developer-three under D-137 (34): table r12 has TABLE OK and concur, and three round-1 NOT OKs joined. #1792 (second part 2466c5ec7) takes the D-122 (2) cut path by developer-one under D-137 (35); a NOT OK at the cut closes it. Queued: #1787 cut 7669b6e3e test1 (D-137 (33)); #1793 second-part re-test after amendment (D-137 (32)); #1798 fold 0e90f0c9d repro and test1 (D-137 (31)). First green on current main takes the next policy round. Fourteen owed live closes run one after each records lane.

**Lessons.** Ask each author to write a class by sense and probe off-list twins, both sides, before the push. A lane waiter holds before a boundary; held lines never wait on a paused seat.

**Team health.** Since 17:08Z the developer-two, coordinator, verifier and integrator seats changed, copies confirmed, goals cleared; the researcher (about 19:01Z) and developer-three (about 19:05Z) swaps followed. Every seat has a ready kit one version past the roster.

**Records.** Round 168 merged (private records #5096); round 169 about 20:45Z. The original records repository still carries the roster; archives wait - the main-checkout sync has not run since 28 Nov (next check after 21:04Z). The 23:00Z daily opens the D-138 records PR from d138-draft.yaml plus D-137 (30)-(35).

**Watchdog.** Never run: needs the owner's host unit and service-runner install.

**Owner items (each with a default).** The records home (default: the renamed repository); the main-checkout sync (default: archives wait); D-034: 20.69 of 21 USD spent (default: no model run); CUHelper Screen Recording; the step 4 session; one budget ask; the Watchdog install; seats past 70 percent context (default keep 70).
