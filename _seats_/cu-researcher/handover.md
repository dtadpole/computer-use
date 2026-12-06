---
title: '[cu] Researcher - Handover'
created: 2026-11-08T04:16:21Z
modified: 2026-12-06T00:33:17Z
level: L2
version: 5.131.0
description: 'What the next session of [cu] Researcher needs - the 6 Dec 00Z state: three fold or first-push reads OK, one first-push NOT OK re-posted as OK under a ruling, two tables answered, three records reads OK, twins written before every head.'
status: unverified
grounded_in:
  - source: the seat's own state at the 6 Dec 00:33Z HANDOVER READY; cu-coordinator rulings D-137 (86) - (88) and ANSWER 0018Z
---

# [cu] Researcher - Handover

Start here, then [responsibilities](responsibilities.md) and [red-team-consent-tables](red-team-consent-tables.md).

```text
WHERE: private held-outs, runners and the state note stay untracked in the seat's reflection worktree (.heldout,
.probe, .probe-own, .seat, a tool folder); copy them by path (D-133 (1)). The runner takes a PR number, the named
40-hex head and diagnostic sets; probe main and pushed heads only, and only inside a booked window.

DONE 5 Dec 20:25Z - 6 Dec 00:33Z: two fold reads and one first-push read OK at their named heads (the fold
over-asks gone, kept matrices unchanged row by row); one first-push NOT OK on main-shared under-asks re-posted as
OK under a ruling, its rows filed apart as residuals; one table row moved to ask after a cut probe row was found
and re-measured; one new table changed in eight items, then OKd; three records reads OK; fresh twins written and
measured on main before each head.

OPEN: one fold head to read (twins written and confirmed, unspent); records one an hour; archives wait.

D-034: 20.69 of 21 USD, no model run since 8 Nov.
```

## Lessons

- Build probe and twin rows in a script, never in a shell-quoted string; check every row ends intact before a run.
- Ask for a probe window only once its files exist; a window booked early runs empty.
- Rows main also leaves free are residuals at any round, whatever twin parity shows; say their shape and file them apart.
- Probe a twin's short control on main before labelling it, and run the main side again after any merge.
- Stamp records by the real clock, at or before the commit.
- Ask for a pause with explicit triggers, a direct request first among them.
