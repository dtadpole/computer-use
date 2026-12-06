---
title: node-runner test suite
created: 2026-12-05T02:30:00Z
modified: 2026-12-06T11:19:00Z
version: 0.4.0
description: "Unit and end-to-end tests of the CU-811 node runner - jobs, the suite plan, the TAP summary, the summary line and the redacted quote (no N of N for a suite that did not pass), the progress line, accept and each tamper it refuses, an empty run refused (no suite, 0 tests, or every test skipped or todo; exit 2 through the CLI too), a failed suite refusing a record with exit 1, the tar and text scans, the environment allowlist, pack, run.sh and accept on a local fake node, the refusals on the node (tarball, tree.tar, pack.env, commit id, node sha256 against PACK.json in run.sh and run, the tarball hashed by run, NODE_RUNNER_JOBS 1 to 64, a refusal after the fresh folder exists), suite timeouts and process-group kills, a stop killing only the groups of suites whose leader has not exited, SIGHUP on the Mac fallback (exit 129), SIGINT and SIGTERM on a run (exit 130 and 143), NODE_RUNNER_TIMEOUT_S end to end, run.sh's signal traps, and the Mac fallback."
grounded_in:
  - source: _tools_/node-runner/INDEX.md@0.3.0
  - source: Linear CU-811
---

# `node-runner` tests

`node --test _tests_/node-runner/*.test.mjs` from the project folder. No network, no real node and no key: the
end-to-end tests work in temporary folders under the system's temporary folder, removed afterwards, and are skipped
only when `git` or `tar` is missing.

| File | Judges |
|---|---|
| [`node-runner-lib.test.mjs`](node-runner-lib.test.mjs) | `jobsFor` bounds; `planSuites` happy, unknown, empty, Mac-only and fixture-launching files; `parseTap` with and without a summary; `summaryLine`; `progressLine`; `quote` never names the host and never quotes `N of N` for a suite that did not pass (`<name> failed - exit X, P passed, F failed, T tests`); `acceptRecord` accepts a clean record, refuses another head, tree or pack, a missing node or mac block, a missing or other node version, a missing or extra suite run, an empty run (no suite, or 0 tests in all; a record that ran tests is still accepted), and reports each failed suite (`failed`) with provenance reasons deciding when both; `scanTarEntries`, `scanText`; `scrubEnv` passes only the allowlist |
| [`node-runner-fake-node.test.mjs`](node-runner-fake-node.test.mjs) | a throwaway repository packed; a tarball the lock does not name and a Mac-only suite refused; `run.sh` with only `/usr/bin:/bin` on PATH unpacks a fake node (a script that execs the test's node), the suite sees its HOME under the run root, PATH and `NODE_RUNNER_*` but none of the planted credential-shaped variables, the TAP log lands in the pack and the run root is removed; accept takes the record with a quote that has no host name and refuses tampered copies, each with its reason (exit 2); a failing test exits 1 and accept refuses its record with exit 1, naming the suite |
| [`node-runner-refusals.test.mjs`](node-runner-refusals.test.mjs) | `jobsFromEnv` bounds; `run.sh` refuses a changed node tarball or `tree.tar` and a `pack.env` with another line, a command, a key twice or none; `run` refuses a missing or changed `tree.tar` and one archived from another commit; a node tarball and `pack.env` swapped together are refused by `run.sh` against `PACK.json`'s sha256, and by `run` (which hashes the tarball itself), a missing tarball and a wrong or missing `--node-sha256` too; a tarball with no `bin/node`, re-pinned everywhere, refused after `run.sh` made its fresh folder, which the trap removes; `NODE_RUNNER_JOBS` 0, 65, 10000 and abc refused by `run.sh` and `run`, 1 and 64 run - every refusal exits 2 and writes nothing |
| [`node-runner-processes.test.mjs`](node-runner-processes.test.mjs) | `runSuite` kills a suite that sleeps past its timeout with its whole process group (reported failed, no orphan) and, after the grace, a grandchild still holding a finished suite's output (not timed out: the timeout stops at the suite's exit); `killRunning`, with an injected kill, SIGKILLs only the group of a suite whose leader has not exited, never the group or pid of one that exited (fake and real children); SIGHUP stops a `mac` fallback run (exit 129), kills its suite's process group and removes its temporary folder; SIGINT and SIGTERM stop a `run` on an unpacked tree (exit 130 and 143), kill its suite's process group and write no record; `run.sh` stopped by a HUP to its process group (exit 129) or a TERM to it alone (exit 143) stops the runner and its suites at once and leaves no fresh folder - each signalled only once the suite has written its grandchild's pid; `run.sh` with `NODE_RUNNER_TIMEOUT_S=5` stops a suite that would run 60 s (timed out, exit 1, its grandchild killed) and accept refuses the record (1); timing bounds are loose for a loaded host; `mac` on a throwaway repository, its progress lines, its clean record accepted (0) and one with a failed suite refused (1) |
| [`node-runner-fixture.mjs`](node-runner-fixture.mjs) | not a test: the throwaway repository, fake node tarball, lock and wrappers the end-to-end tests share |

## Read next

[`../INDEX.md`](../INDEX.md).
