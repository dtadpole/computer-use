---
title: '[cu] Researcher - Handover'
created: 2026-11-08T04:16:21Z
modified: 2026-12-06T16:30:15Z
level: L2
version: 5.134.0
description: 'What the next session of [cu] Researcher needs - the 6 Dec 16Z state: a hand-over taken by path, a re-committed handover, a first-push held-out OK, two table rounds and one table call answered against twin sets written and probed before any build.'
status: unverified
grounded_in:
  - source: the seat's own state at the 6 Dec 16:31Z HANDOVER READY; cu-coordinator ANSWER 1620Z
---

# [cu] Researcher - Handover

Start here, then [responsibilities](responsibilities.md) and [red-team-consent-tables](red-team-consent-tables.md).

```text
WHERE: private held-outs, runners and the state note stay untracked in the seat's reflection worktree (.heldout,
.probe, .probe-own, .seat, a tool folder); copy them by path (D-133 (1)). The runner takes a PR number, the named
40-hex head and diagnostic sets; probe main and pushed heads only, and only inside a booked window.

DONE 6 Dec 14:40Z - 16:31Z: seat taken by path (digests checked); a handover re-committed without an issue
id and re-pushed; one table changed then OKd, one row moved to keep-ask after a repro; a probe question
answered by the table's rules; a first-push held-out OK (no over-ask, main's asks kept, two named residuals);
three records OKs; two records rounds pushed in their slots.

OPEN: two build heads to read (twin sets written and confirmed on main, unspent); one handover awaiting a
non-author OK; records one an hour (built ahead); archives wait; residuals go on the parent issue.

D-034: 20.69 of 21 USD, no model run since 8 Nov.
```

## Lessons

- Read the diff's bounds and write diagnostic twins just inside and just outside each one before the push.
- Read a window label exactly as booked; re-arm a waiter whose label differs by one word.
- Probe twins on main (and the old head) before a table answer; relabel only rows a probe or a table call settles.
- Rows main also leaves free are residuals; name their shapes, no basis.
- Check commit messages for open issue ids before a push; review a PR's own commit, not a stale base.
