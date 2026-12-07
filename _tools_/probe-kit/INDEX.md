---
title: probe-kit
created: 2026-11-09T23:30:00Z
modified: 2026-12-06T23:20:00Z
version: 0.7.0
description: "CU-384 (D-100): target and context builders shaped as the drivers and the loop send them, and the real deciding components, so a consent policy probe judges the shape a run will see; a drift test fails when a producing file stops naming a field."
grounded_in:
  - source: _context_/team-operations/decision-log.yaml (D-100 - a probe builds its target as the driver sends it and runs the real deciding components)
  - source: Linear CU-384 (cu-researcher's 9 Nov reflection - four probe slips were assumed shapes)
  - source: _context_/team-operations/decision-log.yaml (D-103 - a fix that depends on a loop-derived field is probed through the loop)
  - source: Linear CU-458 (the review tools kept on the kit; cu-coordinator's go 20:36Z 11 Nov)
  - source: Linear CU-562 (a reboot emptied /tmp on 15 Nov and took the review's matrix specs with it)
  - source: Linear CU-944 (the shared class-twin probe set, table r1 with the r1a additions)
---

# `probe-kit`

Writer: cu-researcher. Node 24, no npm, no browser, no model. A probe is a policy-level check: it says what the
policy decides for a shape, not what a live run does; name it a policy probe in a filing (D-098).

| File | What it does |
|---|---|
| [`shapes.mjs`](shapes.mjs) | `web.*` and `desk.*` targets, `ctx.*` contexts (boundMenuItem, selection, typeOptions, paste, dropTarget and dragSource) and `act.*` actions, in the drivers' and loop.mjs's field names; `SOURCES` lists the file that produces each field |
| [`policies.mjs`](policies.mjs) | `webPolicy(allow)` (createPolicy over the real createSitePolicy), `deskPolicy(apps)` (createAppPolicy over a real approvals store in a temp folder, with `dispose()`), `verdict`, and `check(rows)` |
| [`loop.mjs`](loop.mjs) | D-103: `throughLoop({ kind, frontmost, apps, targets, focused, actions })` drives agent-core's runTask with its fake environment and a scripted model and returns each action event's status, class and rule; `lastStatus` reads 'declined' (asked) or 'done' (free) |
| [`sweeps.mjs`](sweeps.mjs) | Part of CU-458: the canonical-form sweeps. `FAMILIES` (quantifier, acknowledgement, 'I'm sure', glyph, label, compound, qualifier, scope, question, polite, curly; each `ruled` or not), `sweep(matrices)` wraps every asking row of ruled matrices in each form and lists the forms that go free, `ruledGaps(result)`; the CLI reads matrix JSON files `{ site, rows }` and exits 1 on a ruled gap. The matrices themselves stay private while their held-outs matter `--json OUT` keeps the full result; `diff MAIN.json CHANGE.json` (`diffSweeps`) names every newly free form, exit 1 on any. |
| [`class-sweeps.mjs`](class-sweeps.mjs) | Part of CU-458: `CLASSES`, one sweep per under-ask class filed on 16 Nov (destroy, recovery, purchase, currency, release, weakening, egress, exposure, gerund, targets, dbclients, secrets, wallet), 20-35 phrasings each written from the class, not the filing; `runClass(id)` returns `{ issue, total, free }` (web click, desktop click, or typing into a named web box and desktop box); `diffClasses(a, b)`; CLI `class-sweeps.mjs [--json OUT] [class ...]` and `class-sweeps.mjs diff MAIN.json CHANGE.json` (exit 1 on a newly free name). It reports frees; a review names which a ruling may leave free. Private held-out items never go in it |
| [`reclass.mjs`](reclass.mjs) | Part of CU-458, the D-108 guard: `reclassMap(matrices, extra)` classifies every name on its own page for one tree; `reclassDiff(base, head)` lists asks `lost`, `gained`, `changed` and `narrowed` (a head class set missing a base class); `lostEquals(diff, ruled)` checks a lowering PR against its ruled list exactly. CLI `map` / `diff` (exits 1 on a loss or a narrowing) |
| [`heldout.mjs`](heldout.mjs) | Part of CU-458: `measure(set)` runs a private held-out set (web items on their page, dialog items with the dialog's words, desktop items by bundle id; classes may be 'a+b' (a union: every class present) or 'a|b'; out-of-scope items reported apart); the CLI refuses a spent set and `--retire PR` marks it spent |
| [`lowering-check.mjs`](lowering-check.mjs) | Part of CU-458 (CU-429 rounds): `checkLowering(ruling)` - every LOWER item free, every KEEP item asking, every CLASS item with its ruled class, on one tree; pair it with the reclass diff so nothing else is lost |
| [`test-matrices.mjs`](test-matrices.mjs) | Part of CU-562: `testMatrices({ cap })` rebuilds the kept matrices from the agent-core tests on demand - per test file, the first page it names, its asking names by class (first `cap`) and a few free ones; the CLI writes one `{ site, rows, free }` file each for `sweeps.mjs` and `reclass.mjs` (`node test-matrices.mjs OUT_DIR 10`), so the sweep set follows the tests and no reboot can lose it |
| [`class-twins.mjs`](class-twins.mjs) | Part of CU-944: `CLASS_TWINS`, the team's shared class-twin set - T1 adversative correction, T2 restrictive comparative, T3 determiner-head subjects, T4 pronoun + locative, T5 exceptive tails, T6 until / without-confirmation, in en es fr pt it de nl tr under each language's own Empty Trash button and Trash title; K twins keep the removal asserted, F twins negate it or never state it (wants are documentation). CLI `class-twins.mjs MAIN_TREE HEAD_TREE [--rows FILE] [--class NAME]` answers every row on each tree in its own child process (web click and desktop click), prints one line per row and a CHANGED block (freed K twins first), ends `SUMMARY rows N changed C unread U`; exit 0 clean, 1 changed, 2 error or unread. Public shapes only, never held-out rows |
| [`matrices/`](matrices/) | kept red-team matrices on the kit: [`cu370-select.mjs`](matrices/cu370-select.mjs), [`cu377-file-into-app.mjs`](matrices/cu377-file-into-app.mjs), [`cu381-delete-key.mjs`](matrices/cu381-delete-key.mjs), [`cu387-drag-through-loop.mjs`](matrices/cu387-drag-through-loop.mjs) (through the loop; its url-leaf row fails until PR #429 lands); each prints the rows that disagree and exits 1 when any does |

Rules for a probe built here: when the fix depends on a field loop.mjs derives, use `throughLoop`, not a hand-filled context (D-103) - a keypress's target is one (keyTarget, else the focus), so a key probe sets `focused`; take every target from a builder (add a field to `shapes.mjs` and `SOURCES` with its
producing file, never inline); read a context field's name from loop.mjs before adding it; read every output field of
the verdict (`class`, `classes`, `alsoNeeds`, `approvalKey`, `runOnly`, `askEachTime`). Secret-shaped values come from
[`../../_tests_/fixture-shapes/shapes.mjs`](../../_tests_/fixture-shapes/shapes.mjs), never literals.

The drift test is [`../../_tests_/probe-kit/`](../../_tests_/probe-kit/INDEX.md). A field still in review carries
`pending: '<PR>'`; once it lands, the test fails until the mark is dropped.

## Read next

[`../INDEX.md`](../INDEX.md).
