---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-11-28T22:50:00Z
level: L2
version: 7.23.0
description: 'What the next [cu] Integrator needs on the night of 28 Nov: CU-905 landed, CU-874 on its one re-merge, the policy line behind it, the records lanes, and the reflection repository cut-over.'
status: unverified
grounded_in:
  - source: 'cu-coordinator rulings of 28 Nov 18:39Z (reflection repository cut-over, interim), 21:10Z (archives wait) and 22:11Z (#1623 gate before records lanes)'
  - source: 'decisions D-120, D-123, D-125, D-128, D-129, D-131, D-132, D-133'
---

# [cu] Integrator - handover

**State (28 Nov 22:50Z).** Landed with tree MATCH, each on a fresh full two-phase gate with three non-author OKs at the exact head and the OK list posted: #1615 (CU-892 + CU-890), #1616 (CU-861), #1623 (CU-905, 7316efe54); records #1614 and #1621.

**Policy line (one policy PR at a time).** #1624 (CU-874) re-merges main once after #1623: re-merge with D-114, boundary, three OKs at the pushed re-merge head, then its gate. Then CU-907 + CU-912 (cu-verifier's CU-907 repro first), the CU-911 and CU-920 repros, CU-919 / CU-920, CU-921 / CU-923, #1521 last.

**Exact heads.** A developer's build window merges main at its start, so the pushed head differs from the test1 head it named. Book review windows on the pushed head, named in its own line; a label naming an older head makes a reviewer's launcher measure nothing.

**Records lanes.** computer-use #1620 and #1618; then the reflection records chain. Since the reflection cut-over these go to the renamed github-era repository, pushed and merged by explicit URL; landers that targeted the replaced repository stay retired.

**Archives.** Three earlier integrator sessions wait for the owner's ruling.
