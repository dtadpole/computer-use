---
title: '[cu] Coordinator - handover'
created: 2026-11-08T04:15:00Z
modified: 2026-11-29T19:40:00Z
level: L2
version: 4.27.0
status: unverified
description: 'What the next [cu] Coordinator session needs to take the seat mid-flight - state at 29 Nov 19:40Z.'
grounded_in:
  - source: owner's re-creation order of 2026-11-22 19:05 PST (the previous holder was archived past the model window)
  - source: decision log D-119 to D-134
---

# [cu] Coordinator - handover

**State.** #1661 (CU-909) landed with tree MATCH. #1668 (CU-936) took one fold; its re-review found the fold's own item unfinished, so a second part of the same fold is in its test window, then one re-OK round and the gate. #1663 (CU-906) drew three class-level NOT OKs; its one fold is built, and its push and re-OK round follow #1668's merge. Then CU-935, CU-933, CU-910, CU-939, #1521, CU-723, CU-904 / CU-908 and fourteen owed live closes. Supersedes 4.26.0 (#1666) and 4.25.0 (#1655).

**Rulings to know.** A green PR already on current main goes ahead of a fold not yet written. A finding at a fold head that shows the fold's own named item unfinished is a second part of that fold; a class found after it means cut or revert. Of two fold test windows, the one armed at a committed head goes first. A PR that adds frees runs will-delete controls before its review round.

**Team health.** Seven seat changes since 17:58Z, each at a natural break with a clean stand-down. Paused seats read no inbox: relay each at its window start, and when a short window before it ends.

**Private records.** The original records repository still carries the roster; archives wait for the main-checkout sync (next check after 21:04Z).

**Watchdog (CU-834).** Never run: needs the owner's host unit and service-runner install.

**Owner items (each with a default).** The records home (default: the renamed repository); the main-checkout sync (default: archives wait); D-034: 20.69 of 21 USD spent (default: no model run); CUHelper Screen Recording; the step 4 session (CU-11, CU-119, CU-135); budget for CU-66; the Watchdog install; seats past 70 percent context (default keep 70).
