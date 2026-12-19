---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-19T11:47:00Z
level: L1
version: 1.145.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-151; RULINGS D-137 (145) - (147), ANSWER 0905Z and PLACEMENT 1143Z of 19 Dec'
  - source: 'PRs #2473 and #2479 (merged), 19 Dec'
---
# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (D-129). Launchers act only in their named window.

## Live state

- Installed helper: **0.2.79** (signed, read back). No release is due.
- Owed to the next helper PR: a `hidButtonDown()` true-path unit test, HID button-state wording, a `--lock-path` exit-64 comment.
- The grant-verb under-ask merged as #2479 (rewrite proven: the agent-core file alone in 247 s against main's 472 s; three
  non-author OKs, full gate). It waits for the live close; four in-class blind-probe misses stay filed apart at main's answer.
- Next item, the desktop dial row (helper half): a native row should report a boolean `dialHref` when a descendant link
  within depth 3 and 20 elements carries a tel: / sip: / callto: URL. Reproduced by reading on main (describe() reads no
  descendant link; the driver and policy gate never see it). Scope table r1 is on the issue; next the policy owner's concur on
  the driver / policy mapping and the run decision - no build or window before it. Its live check waits for the next install.
- No open PR of the seat.

## Rules learned

- A records stamp must be at or before its commit: stamp the minute, commit within it.
- Port a launcher's result patterns with its data: a check that wants main 'pass >= 1' fails aggregate tests.
- Post the blind set's moved-row list before the per-class read.
- Fast-forward the reflection worktree before every send.
- A test file that dies at a small heap with a large limit is native code space: count the patterns a change compiles.
