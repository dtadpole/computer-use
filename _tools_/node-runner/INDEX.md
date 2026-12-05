---
title: node-runner
created: 2026-12-05T02:30:00Z
modified: 2026-12-05T02:30:00Z
version: 0.1.0
description: "CU-811 phase 1 - pure-node suites over 60 s run on a Linux test node instead of the Mac: the Mac packs a commit (git archive, the pinned Node 24 tarball, the packed run.sh), the node runs it niced with a scrubbed environment and writes a record, the Mac accepts the record only for the head, tree and pack it expects; until a node is in reach, a niced Mac fallback. No key, token, checkout or local config reaches the node."
grounded_in:
  - source: shared/_conventions_/core-conventions/heavy-runs.md (knowledge bank core conventions - pure-node suites over 60 s leave the Mac)
  - source: _context_/team-operations/decision-log.yaml (D-121, rule 4 - a computer-use runner, and until then niced runs one suite at a time)
  - source: reflection _environments_/test-node/run-on-node.md@1.0.2 and artifacts.lock (the test node - Node 24.19.0 tarballs and their sha256, a job per 4 cores up to 24, niced, a fresh TMPDIR)
  - source: reflection _tools_/integrator-merge/node-test.py (the model for pack, run and accept)
  - source: Linear CU-811
---

# `node-runner`

Writer: cu-developer-two. Node 24, no npm, only node built-ins.

A pure-node suite that takes more than 60 s on the Mac (agent-core first) runs on a Linux test node. What reaches the
node is a pack: the commit as `git archive` makes it (no `.git`, no local config, refused otherwise), the pinned Node
tarball of [`node-pin.lock`](node-pin.lock) (verified against its sha256), and the commit's own [`run.sh`](run.sh). No
key, token, checkout or local configuration goes with it, and the suites' environment drops every credential-shaped
variable, every `CU_*`, `XDG_*` and `GIT_*` setting, `NODE_OPTIONS`, `NODE_PATH`, `OMP_NUM_THREADS` and
`ARTILLERY_CONTEXT`, with `HOME`, `CU_HOME` and `TMPDIR` in a fresh folder.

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
2. **run.sh** (POSIX sh) reads `pack.env` as data, checks both sha256 sums, unpacks Node and the tree into
   `mktemp -d /tmp/cu-node-XXXXXX` (`NODE_RUNNER_TMP` moves it) and runs the tree's own `node-runner.mjs run`, which
   refuses a node other than the pack's pinned version, re-checks `tree.tar` (and its commit id when git is there),
   runs each suite as `nice -n 10 node --test --test-concurrency=J --test-reporter=tap` in its own process group (J a
   job per 4 cores, 1 to 24, or `NODE_RUNNER_JOBS`; killed whole after `--timeout-s`, default 900, which run.sh takes
   from `NODE_RUNNER_TIMEOUT_S`; both must be whole numbers or run.sh refuses), and writes `record.json` (schema
   `cu-node-runner/record@1`, kind node, per suite tests, pass, fail, skipped, exit, timed out and wall, and a node
   block: host, cores, jobs, platform, node version, wall, tree, pack sha256). It prints
   `node-runner: host H cores C jobs J suites N failed F wall W s`. run.sh then copies the TAP logs into the pack's
   `logs/`, removes the fresh folder (`NODE_RUNNER_KEEP=1` keeps it) and exits with the runner's code.
3. **accept** takes the head and tree from git and the pack sha256 from `PACK.json`, and refuses a record for another
   head, tree or pack, a node record without its node block or run on a node version other than the pack's, a packed
   suite with no run and a run of a suite not packed. A failing suite does not refuse it: accept is about provenance,
   failures show in the summary line.

## Interim fallback - Mac (no node yet)

Until a node is in reach, `mac` runs the same suites on this Mac, on a clean checkout at the head, one suite at a time,
`nice -n 10`, node's default test files side by side (cores - 1), with the same scrubbed environment under a fresh temporary folder:

```bash
node _tools_/node-runner/node-runner.mjs mac --repo . --sha <sha> [--suite agent-core]... [--out FILE]
```

Its record has kind mac and a mac block labelled `Mac (no node yet)` with cores, wall and node version, and no host name.

## Hygiene

Only the redacted quote goes into PR bodies and records: `agent-core 2582 of 2582 on a linux node, 16 cores, 2 min
10 s`, or `... on Mac (no node yet), niced, ...`. accept prints it as `accepted: <quote>`; it never names the host. The
host name stays in the node's `record.json` and the summary line, which are not pasted anywhere.

| File | What it owns |
|---|---|
| [`node-runner.mjs`](node-runner.mjs) | the command line and its side effects: git, tar, the Node tarball check, child processes in their own process groups, files |
| [`lib.mjs`](lib.mjs) | the pure parts: Mac-only suites, jobs, the suite plan, the TAP summary, the summary line and quote, accept, the tar and text scans, the scrubbed environment |
| [`run.sh`](run.sh) | the node's bootstrap, packed from the commit |
| [`node-pin.lock`](node-pin.lock) | Node 24.19.0 for linux-x64 and linux-arm64: file, url, sha256 |

Exit codes: 0 ok, 1 a suite failed (run, mac), 2 refused or a usage error.

Tests: [`_tests_/node-runner/`](../../_tests_/node-runner/INDEX.md), `node --test _tests_/node-runner/*.test.mjs`
(the end-to-end test packs a throwaway repository and runs `run.sh` on a local fake node).

**Phase 1:** not wired into any gate, nightly or launcher; the first real node run needs a session holding the node
capabilities or the owner's go (CU-811).
