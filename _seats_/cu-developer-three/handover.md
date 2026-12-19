---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-19T07:36:00Z
level: L1
version: 1.144.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-151; RULING D-137 (143) and (145), RUN DECISION 0411Z, ANSWERS 0430Z, 0455Z, 0523Z, 0532Z and 0557Z of 19 Dec'
  - source: 'PR #2467 (merged), 19 Dec'
---
# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (D-129). Launchers act only in their named window.

## Live state

- Installed helper: **0.2.79** (signed, read back). No release is due.
- Owed to the next helper PR: a `hidButtonDown()` true-path unit test, HID button-state wording, a `--lock-path` exit-64 comment.
- The would-have-been over-ask item is in Todo (terminated before its push); no rebuild without a narrowed-scope ruling.
- The grant-verb under-ask (verbs beyond the folded list that hand people control of, access to, a token or a device): table
  r1c (167 rows), owner's OK, policy owner's concur. Its ONE build has a test-only commit (four rows that kill three surviving
  mutants) and the ONE rewrite (RULING D-137 (145)): its 23 frames pushed V8's native code past its limit (an agent-core file
  ran out of memory); now each frame first tests its own lead and every pattern compiles once at load, answers identical. Next, after 08:25:30Z: that file alone at the rewrite head, the build
  check, test1 + D-114, head parts, probe, held-out reads, boundary, a NEW PR. A second agent-core failure ends the item.
- No open PR of the seat.

## Rules learned

- Probe every guard element with shapes outside the table rows before the commit, and disclose the result.
- Write mutants with the build; a frame whose rows all ask on main already cannot be killed by a table row.
- Never run a blanket sed on a shared source file.
- Fast-forward the reflection worktree before every send.
- A test file that dies at a small heap with a large limit is native code space, not data: count the patterns a change compiles.
- Sum a per-test timing log before quoting a file's time.
