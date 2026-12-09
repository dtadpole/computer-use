---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-08T23:53:00Z
level: L1
version: 1.105.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-143 and the coordinator rulings and decisions of 8 Dec'
  - source: 'PRs #2107, #2108, #2115, #2117'
---

# [cu] Developer Three (macOS helper) - handover

Written at a planned seat change (HANDOVER READY, D-129). Launchers live outside git and act only in the window they name.

## Live state

- Installed helper: **0.2.79** (8 Dec 23:52Z, signed, from merged main; READBACK and sha256 on its issue).
- The front-app-stop release fix (#2107, 0.2.78) is closed live.
- The bare-launch TCC fix merged as #2115: the helper connects back before reading its grants, so a launch with no
  driver asks TCC nothing. Next: the verifier's live close.
- Owed to the next helper PR, agreed with its reviewers: a unit test for the `hidButtonDown()` true reply path; wording
  for the combined HID button state; a comment that a granted `--lock-path` run now exits 64 after the connect.
- Next item named by the coordinator: the settle-test gate flake.
- Reads: the nor-clause policy PR #2117 has this seat's OK at its cut; a merge-diff re-OK is owed once its re-merge is
  pushed.
- Records: 1.104.0 merged as #2108; this file is the next.

## Rules learned

- A launcher's DONE can release a window before a hand step planned for it; put such steps inside the launcher.
- Mark main's-answer cells in a rows file explicitly; arm a review runner with the full 40-hex head and only after the
  trees it reads exist.
- Write review rows with a small script, before any evaluation.
- Grep a version bump in both quote styles; quote each check's own stamp in a PR body.
- A push launcher takes the PR title from the fix commit (`--no-merges`), never a merge subject.
- A build check carries over a clean re-merge only when the diff over every path it reads is empty - say so in the body.
