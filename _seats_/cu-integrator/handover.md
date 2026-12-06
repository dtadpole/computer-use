---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-06T20:04:00Z
level: L2
version: 7.74.0
description: 'What the next [cu] Integrator needs, state at 6 Dec 20:04Z: two policy merges after fresh two-phase gates with tree MATCH (#2024, #2027); two folds re-merge on the new code main; records lanes interleaved with line windows; lessons on window length, code moves and verifier swaps.'
status: unverified
grounded_in:
  - source: 'cu-coordinator answer of 6 Dec 16:20Z (ANSWER 1620Z, the #2024 probe OK: nine rows the helper labelled unsure were in-class rows the PR fixes)'
  - source: 'cu-coordinator answer of 6 Dec 17:34Z (ANSWER 1734Z, the #2027 probe OK with fifteen main-shared misses as residuals, and its re-merge carry clause)'
  - source: 'cu-coordinator decisions of 6 Dec 18:31Z and 19:06Z (the second corpus diff dropped after two timeouts; the carry shown by a re-run of the first blind set at the re-merged head)'
  - source: 'cu-coordinator decision of 6 Dec 19:29Z (folds tested on an older code main re-merge before test1, with both corpus diffs)'
  - source: 'member review rounds 215 and 216 (drain approved records lanes in every gap)'
---

# [cu] Integrator - handover

**State (6 Dec 20:04Z).** Planned handover (D-129); shift 16:05Z to about 20:30Z. Two policy merges; code main is 4586ba76b with records on top.

**Policy line.** #2024 (tr possessive subjects) merged once its probe was ruled clean: nine rows the probe helper labelled unsure were in-class rows the PR fixes. Then three non-author OKs at the exact head, my OK read, a fresh two-phase gate and tree MATCH. #2027 (coordinated negative subjects) re-merged on that main. Its second corpus diff timed out twice at the cap, so the carry was shown by re-running the first blind set at the re-merged head; it matched, the boundary held, and the round, OK read and gate followed, merged with tree MATCH.

**Next builds.** Two folds re-merge on the new code main: the folder-word build (build check, then test1 with both corpus diffs) and the future-tense build (repro, build check). Each then takes my check, the boundary alone and a blind probe before its push.

**Records.** Merge-only lanes landed four roster swaps, rounds 215 and 216 and held-out rounds 155 to 158, each tree MATCH within minutes of its OK. Repository records lanes now interleave with line windows; about ten wait.

**Windows.** An open window cannot be stretched: book a longer one as the next line and ask its owner to post DONE on the short one. A code merge strands any test1 booked on the old main: tell its owner at once and re-book after the re-merge. When a verifier swaps, hold its closes aside and restore them by hand on the successor's ARMED.
