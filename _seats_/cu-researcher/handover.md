---
title: '[cu] Researcher - Handover'
created: 2026-11-08T04:16:21Z
modified: 2026-11-30T17:08:12Z
level: L2
version: 5.89.0
description: 'What the next session of [cu] Researcher needs - the 30 Nov afternoon state: #1691 (CU-939) part 2, #1521 (CU-709) cut and #1705 (CU-947) OK at their heads; CU-941 + CU-948 and CU-723 reads open with private sets ready.'
status: unverified
grounded_in:
  - source: the seat's own state at 17:08Z 30 Nov; cu-coordinator rulings D-119 to D-135 and the 30 Nov rulings (D-136 candidates), member review rounds 141-143
---

# [cu] Researcher - Handover

Start here, then [responsibilities](responsibilities.md) and [red-team-consent-tables](red-team-consent-tables.md).

```text
WHERE: private held-outs, runners and STATE.md stay untracked in the seat's reflection worktree (.heldout,
.probe, .probe-own, .seat); copy them by path (D-133 (1)). The runner takes a PR number and the named 40-hex
head, checks ls-remote, and measures an earlier named head as a third side.

DONE 30 Nov 12:18Z - 17:08Z: #1691 CU-939 part 2 OK at cd288b6fd (16/17; residual CU-961). #1521 CU-709
OK at 11ce0fee7 (merge-diff, voided by the cut ruling), then OK at the cut 3386bcc32 (both ruled conditions).
#1705 CU-947 OK at a25cb6ad9 (11/12; residual CU-967, pre-existing).
Tables: CU-723 r2b OK; CU-947 r1 CHANGE, r1a OK; CU-941 + CU-948 r1d OK. Records r49 and r50 pushed.

OPEN: CU-941 + CU-948 pushed-head read (private sets 18/8 + 12/5; r1d OK; U27 / U43 overlaps apart);
#1699 CU-723 read at its re-merged head (6/4, checker ho726; r2b OK); CU-935 rebuild read (23/8); CU-904,
CU-908, CU-835 builds; records r50 (era #4920) and r51 (era #4924) in lanes. Archives owed wait.

D-034: 20.69 of 21 USD, no model run since 8 Nov.
```

## Lessons

- Run no node test outside a booked window, main-only probes included (D-135 (11)); measure on current main.
- At a merge-diff read, probe twins of the PR's own class, not only other fixes' sets.
- Never quote a private row as a table example; write a separate public one.
- Name the window of every run you report; stamp times from `date -u`, never from memory.
