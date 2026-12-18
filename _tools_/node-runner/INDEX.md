---
title: node-runner
created: 2026-12-05T02:30:00Z
modified: 2026-12-18T11:45:00Z
version: 0.5.1
description: "CU-811 phase 1 - pure-node suites over 60 s run on a Linux test node instead of the Mac: the Mac packs a commit (git archive, the pinned Node 24 tarball, the packed run.sh), the node runs it niced with an allowlisted environment and writes a record, the Mac accepts the record only for the head, tree and pack it expects and only when every suite passed; until a node is in reach, a niced Mac fallback. No key, token, checkout or local config reaches the node."
grounded_in:
  - source: shared/_conventions_/core-conventions/heavy-runs.md (knowledge bank core conventions - pure-node suites over 60 s leave the Mac)
  - source: _context_/team-operations/decision-log.yaml (D-121, rule 4 - a computer-use runner, and until then niced runs one suite at a time)
  - source: reflection _environments_/test-node/run-on-node.md@1.0.2 and artifacts.lock (the test node - Node 24.19.0 tarballs and their sha256, a job per 4 cores up to 24, niced, a fresh TMPDIR)
  - source: reflection _tools_/integrator-merge/node-test.py (the model for pack, run and accept)
  - source: Linear CU-811
  - source: the CU-811 phase 1 review (accept refuses failed suites, SIGHUP and process-group kills, an environment allowlist, the node sha256 checked on the node, NODE_RUNNER_JOBS 1 to 64)
  - source: the CU-811 follow-up review minors (accept refuses an empty run, a stop kills only the groups of suites whose leader has not exited, the runner exits 128 + the signal as run.sh does)
  - source: the integrator's notes on the minors PR (an all-skipped run refused as empty; exit 2 for an empty run end to end)
---

# `node-runner`

Writer: cu-developer-two. Node 24, no npm, only node built-ins.

A pure-node suite that takes more than 60 s on the Mac (agent-core first) runs on a Linux test node. What reaches the
node is a pack: the commit as `git archive` makes it (no `.git`, no local config, refused otherwise), the pinned Node
tarball of [`node-pin.lock`](node-pin.lock) (verified against its sha256), and the commit's own [`run.sh`](run.sh). No
key, token, checkout or local configuration goes with it, and the suites inherit only an allowlist of variables (see
[the suites' environment](#the-suites-environment)), with `HOME`, `CU_HOME` and `TMPDIR` in a fresh folder.

## The three steps

```bash
# 1. Mac: pack a commit (default suite agent-core; Mac-only suites are refused)
node _tools_/node-runner/node-runner.mjs pack --repo . --sha <sha> --out /tmp/cu-pack \
  --node-tarball /tmp/node-v24.19.0-linux-x64.tar.gz --arch linux-x64 [--suite agent-core]...
# 2. Node: copy /tmp/cu-pack over, then (no node needed there)
sh /tmp/cu-pack/run.sh /tmp/cu-pack            # writes /tmp/cu-pack/record.json
# 3. Mac: copy record.json back and accept it
node _tools_/node-runner/node-runner.mjs accept --pack /tmp/cu-pack --record /tmp/record.json --repo . --sha <sha>
```

1. **pack** resolves the commit and its tree, plans the suites (the tracked `_tests_/<name>/*.test.mjs`; an unknown,
   empty or Mac-only suite, or a test file that launches CU Fixture, is refused), writes `tree.tar` and refuses it when
   a member is git metadata, absolute, has a `..` segment or is local config; copies the Node tarball under the lock's
   name only when its sha256 matches; writes `run.sh` from the commit, `PACK.json` (schema `cu-node-runner/pack@1`:
   sha, tree, suites, `tree_tar_sha256`, node) and `pack.env` (three `KEY=value` lines), and refuses either when it
   holds the home folder. It prints the pack sha256, the sha256 of the `PACK.json` bytes.
2. **run.sh** (POSIX sh) reads `pack.env` as data, refuses a `NODE_SHA256` that is not the node sha256 `PACK.json`
   pins (so a `pack.env` and tarball swapped together are refused before anything is unpacked), checks both sha256
   sums, unpacks Node and the tree into `mktemp -d /tmp/cu-node-XXXXXX` (`NODE_RUNNER_TMP` moves it) and runs the
   tree's own `node-runner.mjs run --node-sha256 <the tarball's sha256>` in the background, waiting on it: a trap on
   EXIT, INT, TERM and HUP - to run.sh alone or to its process group - stops the runner with TERM at once, waits for
   it, removes the fresh folder however run.sh ends and exits 130, 143 or 129 on those signals. run refuses a node
   other than the pack's pinned version, a `--node-sha256` or a tarball in the pack (hashed itself, as `PACK.json`
   names it) whose sha256 is not the one `PACK.json` pins - before anything is written - re-checks `tree.tar` (and
   its commit id when git is there), runs each suite as `nice -n 10 node --test --test-concurrency=J
   --test-reporter=tap` in its own process group (J a job per 4 cores, 1 to 24, or `NODE_RUNNER_JOBS`, a whole number
   from 1 to 64 - anything else is refused with exit 2 before a suite runs, by run.sh and by run; killed whole after
   `--timeout-s`, default 900, which run.sh takes from `NODE_RUNNER_TIMEOUT_S`, whole seconds, counted until the
   suite's process exits; when a suite ends, whatever is left of its process group - a grandchild still holding its
   output 5 s after it exited - is killed too, though a grandchild that made its own session or group is beyond
   reach; SIGINT, SIGTERM and SIGHUP kill every running suite's group and exit 130, 143 or 129 - 128 + the signal,
   as run.sh does - and the runner's own exit, however it comes, kills any group still running: only the group of a
   suite whose leader has not exited, since once node has reaped a leader its pid and group id may name someone
   else's processes), prints a line per suite (`agent-core 2582 of 2582, 130.2 s`, or its failed form, as in the quote), and
   writes `record.json` (schema
   `cu-node-runner/record@1`, kind node, per suite tests, pass, fail, skipped, exit, timed out and wall, and a node
   block: host, cores, jobs, platform, node version, wall, tree, pack sha256). It prints
   `node-runner: host H cores C jobs J suites N failed F wall W s`. Each suite's group leader is a thin POSIX sh that
   runs the niced command, reports its exit status on a pipe (the shell's own status: a command killed by its own
   signal N records 128 + N, and a missing `env` or `nice` records 127) and then blocks on a pipe the runner holds, so
   it stays alive and unreaped until the runner has killed what is left of its group (`endSuite`): no signal goes to a group
   or pid after its leader's exit, and a stop within the grace still reaches a stray. run.sh then copies the TAP
   logs into the pack's `logs/`, removes the fresh folder (`NODE_RUNNER_KEEP=1` keeps it) and exits with the runner's code.
3. **accept** takes the head and tree from git and the pack sha256 from `PACK.json`, and refuses (exit 2) a record
   for another head, tree or pack, a node record without its node block or run on a node version other than the
   pack's, a packed suite with no run, a run of a suite not packed and an empty run (no suite, suites that count 0
   tests in all, or suites that passed on their own terms with 0 tests passing - every test skipped or todo). A record whose provenance holds but that shows a suite that did not pass (a failed test, a non-zero exit, no summary or a timeout) is refused too, with exit 1 and
   each such suite named (`refused: 1 suite(s) did not pass: agent-core failed - exit 1, 2581 passed, 1 failed, 2582 tests`); only a record with
   its provenance in order and every suite passed is accepted (exit 0).

## Interim fallback - Mac (no node yet)

Until a node is in reach, `mac` runs the same suites on this Mac, on a clean checkout at the head, one suite at a time,
`nice -n 10`, node's default test files side by side (cores - 1), with the same allowlisted environment under a fresh temporary folder:

```bash
node _tools_/node-runner/node-runner.mjs mac --repo . --sha <sha> [--suite agent-core]... [--out FILE]
```

Its record has kind mac and a mac block labelled `Mac (no node yet)` with cores, wall and node version, and no host name.
SIGINT, SIGTERM or SIGHUP stops it: its suites' process groups are killed, its temporary folder is removed and it
exits 130, 143 or 129 (128 + the signal) without a record.

## The suites' environment

An allowlist, not a credential denylist: a suite inherits only `PATH`, `HOME`, `LANG`, `LC_*`, `TZ`, `TMPDIR`, `TERM`,
`CI`, `NO_COLOR`, `FORCE_COLOR` and `NODE_RUNNER_*`, and the runner then sets `HOME`, `CU_HOME` and `TMPDIR` under the
run's fresh folder (`ALLOWED_ENV` and `scrubEnv` in [`lib.mjs`](lib.mjs)). Everything else stays behind whatever its
name: tokens, keys, passwords, connection strings such as `DATABASE_URL`, `*_CREDENTIALS` and `*_AUTH` settings,
`CU_*` and `XDG_*` local configuration, `GIT_*` (a hook's `GIT_DIR` would aim a suite's git at the caller's checkout),
`NODE_OPTIONS` and `NODE_PATH` (they change every child node), `NODE_TEST_CONTEXT`, `OMP_NUM_THREADS` and
`ARTILLERY_CONTEXT`. The runner sets no `NODE_OPTIONS` of its own. A suite that needs another variable gets it by
name in this list, in a reviewed change.

## Hygiene

Only the redacted quote goes into PR bodies and records: `agent-core 2582 of 2582 on a linux node, 16 cores, 2 min
10 s`, or `... on Mac (no node yet), niced, ...`; a suite that did not pass never quotes `N of N` (nor any `P of T`)
but `agent-core failed - exit 1, 2581 passed, 1 failed, 2582 tests` (`exit none` when a signal ended it,
`, timed out` after the exit when it timed out). accept prints it as `accepted: <quote>`; it never names the host. The
host name stays in the node's `record.json` and the summary line, which are not pasted anywhere.

| File | What it owns |
|---|---|
| [`node-runner.mjs`](node-runner.mjs) | the command line and its side effects: git, tar, the Node tarball check, child processes in their own process groups, files |
| [`lib.mjs`](lib.mjs) | the pure parts: Mac-only suites, jobs, the suite plan, the TAP summary, the summary line and quote, accept and the failed suites, the tar and text scans, the environment allowlist |
| [`run.sh`](run.sh) | the node's bootstrap, packed from the commit |
| [`node-pin.lock`](node-pin.lock) | Node 24.19.0 for linux-x64 and linux-arm64: file, url, sha256 |

Exit codes: 0 ok, 1 a suite failed (run, mac) or the record shows one (accept), 2 refused or a usage error, 129, 130
or 143 stopped by SIGHUP, SIGINT or SIGTERM (run, mac; 128 + the signal, as run.sh).

Tests: [`_tests_/node-runner/`](../../_tests_/node-runner/INDEX.md), `node --test _tests_/node-runner/*.test.mjs`
(the end-to-end tests pack a throwaway repository and run `run.sh` on a local fake node).

**Phase 1:** not wired into any gate, nightly or launcher; the first real node run needs a session holding the node
capabilities or the owner's go (CU-811).
