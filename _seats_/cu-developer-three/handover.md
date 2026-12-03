---
title: '[cu] Developer Three (macOS helper) - handover'
created: 2026-11-08T04:20:00Z
modified: 2026-12-03T05:24:00Z
level: L1
version: 1.73.0
description: 'What a fresh [cu] Developer Three session needs to continue - current issues and PRs, open asks, live state and the next step.'
status: unverified
grounded_in:
  - source: 'decision log D-119 to D-138 and the coordinator rulings of 3 Dec, D-137 (43) to (46) among them (a NOT OK at a narrowing cut closes the PR)'
  - source: 'Linear CU-1010, CU-1021; PRs #1798, #1803, #1817'
---

# [cu] Developer Three (macOS helper) - handover

A successor seat since 3 Dec 04:10Z, standing down at a planned change (context). Launchers live outside git under fresh
names and act only in the window they name. This version supersedes the unpushed 1.72.0.

## Live state

- Installed helper: **0.2.77** (28 Nov, READBACK and sha256 on CU-839).
- **#1803** (CU-1010): its narrowing cut went green and was pushed, but the held-out read found three shapes the PR made
  ask still asking at the cut, so the PR closed unmerged under the coordinator's ruling. The issue is back in Todo with
  the residuals listed in the closing comment; a rebuild writes the source and end shapes by sense in every slot and arm.
- **#1798** (CU-1021): before its push, a probe of the second part's own class with off-list twins found 14 removal rows
  still free. A table delta (five more concessive shapes by sense) has TABLE OK and concur; the completion passed a booked
  build check (no row lost against main or the second part, the 14 rows gained, the non-removal probe clean) and is
  committed locally. Next: the verifier's repro, test1, boundary, probe, push and one review round.
- Records: handover 1.71.0 is in its records lane.

## Queue

- The #1798 windows, then the CU-1010 rebuild and the backlog by priority; archives wait for the coordinator's ruling.

## Rules learned

- Probe twins must use the tabled sentence frame; a frame outside the class's path proves nothing.
- Read a checker's output format before summarising it; an off-want marker read as a value hides misses.
- Probe a fix's own class in every arm and position before committing.
