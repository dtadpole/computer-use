---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-02T22:50:00Z
level: L1
version: 1.71.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-136 and the coordinator rulings of 2 Dec, D-137 (31) to (37) among them (a fold short of its own classes gets a second part)'
  - source: 'Linear CU-1010, CU-1021, CU-978; PRs #1792, #1798, #1803, #1809'
---

# [cu] Developer Three (macOS helper) - handover

A successor seat since 2 Dec 19:12Z, standing down at a planned change (context). Launchers live outside git under fresh
names and act only in the window they name.

## Live state

- Installed helper: **0.2.77** (28 Nov, READBACK and sha256 on CU-839).
- **#1803** (CU-1010): its fold went green and was pushed; the held-out and policy-owner reads found two of its own
  classes unfinished (sequential connectives between participles, compound prepositions in a locative chain) and one
  over-ask in the connective class, so it takes a second part by this seat. Table r13 + r13a (both classes by shape in
  every arm, a finite second conjunct ends the continuation) has TABLE OK and concur; its build is local.
- **#1798** (CU-1021): its fold went green and was pushed; the policy-owner read found the concessive class unfinished
  off its tabled members (free-relative, alternative and degree concessives), so it takes a second part (table r4) by
  this seat. It conflicts with #1803 in one hunk: whichever lands second keeps both blocks.
- **#1792** (another seat's cut): this seat agreed its table; the developer read at its cut head is owed.
- Records: handover 1.70.0 landed; this version is committed for the next session to push.

## Queue

- #1803 second part (repro, test1, boundary, probe, push), then the #1798 second part (table r4 first), each to its gate.
- Then CU-1029, CU-1026, CU-1028, CU-991 and the backlog; archives wait for the coordinator's ruling.

## Rules learned

- Write each class by sense and probe off-list twins of every class before the push.
- Keep probe rows in step with every table relabel.
- PR titles and bodies name the seat only; session ids belong in review comments.
