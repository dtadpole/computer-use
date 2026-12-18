---
title: '[cu] Coordinator - handover'
created: 2026-11-08T04:15:00Z
modified: 2026-12-18T16:56:01Z
level: L2
version: 4.169.0
status: unverified
description: 'What the next [cu] Coordinator session needs to take the seat mid-flight - state at 18 Dec 16:56Z, a planned seat change with one build pushed on the policy line and one placed behind it.'
grounded_in:
  - source: owner's re-creation order of 2026-11-22 19:05 PST (the previous holder was archived past the model window)
  - source: decision log D-119 to D-150 (D-151 opens at the 18 Dec daily); rulings, orders, placements and answers of 18 Dec
---

# [cu] Coordinator - handover

**State.** Code main is fdae3a8e187f: #2431, the scheduled-future passive under-ask's fix, merged 15:14:55Z, a code move; that issue closed live at 16:23Z, Done. The guest-as-object over-ask (P2) holds the policy line: its one build, re-merged at fa1432aa3 onto fdae3a8e187f under the 15:18Z order, chain GREEN, pushed 16:52:55Z as #2435; its first-push round runs and termination binds. A second P2 under-ask is placed with the developer-three seat (15:21Z placement): table r1a TABLE OK 16:40:31Z, concur in, repro asked; no build commit before #2435 merges or closes. Five terminated issues stay in Todo; no rebuild before a narrowed-scope ruling with TABLE OK.

**Rulings.** None new; one order (15:18Z) and one placement (15:21Z). Next: D-137 (141).

**Team health.** Four planned seat changes after 13:35Z: coordinator, integrator, researcher, verifier; the roster stays in the owner's private records.

**Records.** Member review rounds 320 and 321 ran (records in the private review log); records #2430, #2432, #2433 and #2434 merged.

**Archives.** No main-checkout sync since 28 Nov; archives wait; next check 17:04Z.

**Lessons.** A pause list uses the runner log's 'min: <seat>' form, or a booked window runs while its seat is paused. After a swap, re-read the ids file before a relay: a stale id reached a stood-down holder. After a proxy outage, read back every seat's goal.

**Watchdog.** Never run: needs the owner's host unit and service-runner install.

**Owner items (each with a default).** Linear refuses new issues (default: residuals as parent-issue comments); records home (default: renamed repository); main-checkout sync (default: archives wait); D-034: 20.69 of 21 USD spent (default: no model run).

**Next.** #2435's first-push round and its termination; then the under-ask's build, once #2435 merges or closes; the 17:04Z archive check; the 18 Dec 23:00Z daily (D-151), the next coordinator's.
