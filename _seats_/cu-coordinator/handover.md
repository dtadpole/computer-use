---
title: '[cu] Coordinator - handover'
created: 2026-11-08T04:15:00Z
modified: 2026-12-02T21:21:00Z
level: L2
version: 4.53.0
status: unverified
description: 'What the next [cu] Coordinator session needs to take the seat mid-flight - state at 2 Dec about 21:20Z.'
grounded_in:
  - source: owner's re-creation order of 2026-11-22 19:05 PST (the previous holder was archived past the model window)
  - source: decision log D-119 to D-136 and D-137 (1)-(17); rulings (18)-(36) for the next
---
# [cu] Coordinator - handover

**State.** Main is 574a2ece7 in code with records lanes on top. #1787 (typed-confirm cut) closed unmerged under D-137 (36): both reviewers found over-asks left inside the cut's own classes. #1803 (the r11 rebuild) has its ONE fold green at 793a8ffcd with its boundary held; it takes the policy round under D-137 (34) - push, then one re-OK round. Queued: #1793 second-part test1 (D-137 (32)), #1792 cut test1 (D-137 (35); a NOT OK at the cut closes it), #1798 fold repro and test1 (D-137 (31)). First green on current main takes the next policy round. Fourteen owed live closes follow the test slots.

**Lessons.** A cut that frees tabled forms but not the class fails its round: ask authors to probe every row a reviewer named, by sense, before test1. Records PR titles and bodies name the seat only - four body edits today. At a stand-down, hand a booked window to the successor instead of letting it lapse.

**Team health.** Since 19:14Z the developer-one and verifier seats changed, copies confirmed, goals cleared. Seats pause between windows at their own requests. Every seat has a ready kit one version past the roster.

**Records.** Round 169 merged (private records #5104); round 170 about 22:45Z. All queued records lanes landed by 21:01Z. Archives wait - the 21:04Z main-checkout sync did not run (next check after 01:04Z). The 23:00Z daily opens the D-138 records PR from d138-draft-2.yaml.

**Watchdog.** Never run: needs the owner's host unit and service-runner install.

**Owner items (each with a default).** The records home (default: the renamed repository); the main-checkout sync (default: archives wait); D-034: 20.69 of 21 USD spent (default: no model run); CUHelper Screen Recording; the step 4 session; one budget ask; the Watchdog install; seats past 70 percent context (default keep 70).
