---
title: node-runner test suite
created: 2026-12-05T02:30:00Z
modified: 2026-12-05T02:30:00Z
version: 0.1.0
description: "Unit and end-to-end tests of the CU-811 node runner - jobs, the suite plan, the TAP summary, the summary line and the redacted quote, accept and each tamper it refuses, the tar and text scans, the scrubbed environment, and pack, run.sh and accept on a local fake node."
grounded_in:
  - source: _tools_/node-runner/INDEX.md@0.1.0
  - source: Linear CU-811
---

# `node-runner` tests

`node --test _tests_/node-runner/*.test.mjs` from the project folder. No network, no real node and no key: the
end-to-end test works in one temporary folder and is skipped only when `git` or `tar` is missing.

| File | Judges |
|---|---|
| [`node-runner-lib.test.mjs`](node-runner-lib.test.mjs) | `jobsFor` bounds; `planSuites` happy, unknown, empty, Mac-only and fixture-launching files; `parseTap` with and without a summary; `summaryLine`; `quote` never names the host; `acceptRecord` accepts and refuses another head, tree or pack, a missing node or mac block, a missing or other node version, a missing or extra suite run; `scanTarEntries`, `scanText`; `scrubEnv` |
| [`node-runner-fake-node.test.mjs`](node-runner-fake-node.test.mjs) | a throwaway repository packed; a tarball the lock does not name and a Mac-only suite refused; `run.sh` with only `/usr/bin:/bin` on PATH unpacks a fake node (a script that execs the test's node), the suite sees its HOME under the run root and no secret-shaped variable, the TAP log lands in the pack and the run root is removed; accept takes the record with a quote that has no host name and refuses tampered copies, each with its reason; a failing test exits 1 and is still accepted |

## Read next

[`../INDEX.md`](../INDEX.md).
