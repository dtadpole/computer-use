---
title: '[cu] Integrator - handover'
created: 2026-11-08T04:22:00Z
modified: 2026-12-19T17:21:00Z
level: L2
version: 7.127.0
description: 'What the next [cu] Integrator needs, state at 19 Dec 17:21Z: the desktop-row pair merged on two-phase gates; the eighth one-build chain re-merged once after a code move, pushed, merged on a fresh two-phase gate and closed live.'
status: unverified
grounded_in:
  - source: 'cu-coordinator run decisions, orders and answers of 19 Dec 11:52Z - 16:10Z on the desktop-row pair and the eighth chain'
  - source: 'the chain windows, three two-phase gates and records lanes 2155 to 2173 of 19 Dec 12:30Z - 17:21Z'
---

# [cu] Integrator - handover

**State (19 Dec 17:21Z).** Planned handover (D-129) at a natural break; the seat changed hands at 12:33Z.

**Policy line.** The eighth one-build chain ran its build check, test run, five corpus parts, check, blind probe, held-out and targeted reads, then the one re-merge the coordinator ordered after a desktop PR moved code main, a fresh build check and test run, the push and a first-push round of three non-author OKs read by hand. It merged on a fresh two-phase gate on current code main with tree MATCH, and its verifier close passed with every mutant killed. Three table phases (node windows only) are under way.

**Desktop-row pair.** Both halves merged on fresh two-phase gates with two non-author OKs each, read by hand, and tree MATCH; the issue waits in Verify for the live close after the owner's next helper install.

**Landed.** Nine records lanes and nine reflection eras (five seat swaps, the coordinator among them, three review rounds, a held-out record), each with tree MATCH.

**Lessons.** The review check can read a coordinator answer naming a PR as a hold, so a gate window ends unrun: run the check by hand before the gate and record an override. A PR body naming the closing keyword in prose can close the issue on merge; the author rewords it by REST. A records lane right after a code move needs main's baseline first and can run out; re-book it as the same window.

**Next.** The next holder runs sw110: the live close after the helper install, records lanes and the dailies. Archives still wait.
