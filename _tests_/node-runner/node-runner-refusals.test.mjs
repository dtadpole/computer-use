// node-runner's refusals on the node (CU-811 review), with the local fake node of node-runner-fixture.mjs: run.sh
// refuses a node tarball, a tree.tar or a pack.env that does not match, a NODE_SHA256 that PACK.json does not pin
// (pack.env and tarball swapped together), and a tarball with no bin/node after its fresh folder exists; run refuses a
// tree.tar that differs from PACK.json or comes from another commit, a --node-sha256 or a node tarball in the pack that
// is not the one PACK.json pins; NODE_RUNNER_JOBS outside 1 to 64 is refused by run.sh and by run. Every refusal exits
// 2 and writes nothing: no record, no logs, no fresh folder left behind.
import assert from 'node:assert/strict'
import { appendFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'

import { MAX_JOBS, Refusal, jobsFromEnv } from '../../_tools_/node-runner/node-runner.mjs'
import { NODE_FILE, makeFixture, makeTarball, missingTools, sha256 } from './node-runner-fixture.mjs'

const missing = missingTools()
const BAD_JOBS = ['0', '65', '10000', 'abc']

/** A packed fixture: `out` holds the pack of its first commit, `meta` its PACK.json. */
function packed(t) {
  const fx = makeFixture(t)
  const out = join(fx.dir, 'pack')
  const r = fx.pack(out)
  assert.equal(r.status, 0, r.out)
  const meta = JSON.parse(readFileSync(join(out, 'PACK.json'), 'utf8'))
  /** A copy of the pack to tamper with. */
  const copy = (name) => {
    const path = join(fx.dir, name)
    cpSync(out, path, { recursive: true })
    return path
  }
  /** A fresh, empty run root for calling run directly. */
  const freshRoot = (name) => {
    const path = join(fx.dir, name)
    mkdirSync(path)
    return path
  }
  return { ...fx, out, meta, copy, freshRoot }
}

/** Refused with exit 2 for `reason`, and nothing written: no record or logs in the pack, no fresh folder left. */
function assertRefusedClean(fx, r, pack, reason, what) {
  assert.equal(r.status, 2, `${what}: ${r.out}`)
  assert.match(r.stderr, reason, what)
  assert.equal(existsSync(join(pack, 'record.json')), false, `${what}: no record`)
  assert.equal(existsSync(join(pack, 'logs')), false, `${what}: no logs`)
  assert.deepEqual(readdirSync(fx.roots), [], `${what}: no fresh folder left`)
}

test('jobsFromEnv: unset or empty is null; 1 to 64 pass; 0, 65, 10000, abc, a sign or a fraction are refused', () => {
  assert.equal(MAX_JOBS, 64)
  assert.equal(jobsFromEnv(undefined), null)
  assert.equal(jobsFromEnv(''), null)
  assert.equal(jobsFromEnv('1'), 1)
  assert.equal(jobsFromEnv('24'), 24)
  assert.equal(jobsFromEnv('64'), 64)
  for (const value of [...BAD_JOBS, '-1', '1.5', ' 8', '08', '1e1', '64 ']) {
    assert.throws(() => jobsFromEnv(value), (error) => error instanceof Refusal && /NODE_RUNNER_JOBS must be a whole number from 1 to 64/.test(error.message), value)
  }
})

test('run.sh refuses a node tarball, a tree.tar or a pack.env that does not match its pack, with exit 2 and nothing written', { timeout: 60_000 }, (t) => {
  if (missing.length) {
    t.skip(`needs ${missing.join(' and ')} on PATH`)
    return
  }
  const fx = packed(t)
  const cases = [
    ['a changed node tarball', (p) => appendFileSync(join(p, NODE_FILE), 'x'), /^node-runner run\.sh: node-v0-fake\.tar\.gz: its sha256 differs from pack\.env$/m],
    ['a changed tree.tar', (p) => appendFileSync(join(p, 'tree.tar'), 'x'), /^node-runner run\.sh: tree\.tar: its sha256 differs from pack\.env$/m],
    ['a pack.env with another line', (p) => appendFileSync(join(p, 'pack.env'), 'EXTRA=1\n'), /pack\.env holds a line other than TREE_TAR_SHA256=, NODE_FILE= and NODE_SHA256=/],
    ['a pack.env with a command in a value', (p) => {
      const text = readFileSync(join(p, 'pack.env'), 'utf8').replace(/^NODE_FILE=.*$/m, ['NODE_FILE=', '$(', 'touch x', ')'].join(''))
      writeFileSync(join(p, 'pack.env'), text)
    }, /pack\.env holds a line other than/],
    ['a pack.env with a key twice', (p) => {
      const line = /^NODE_SHA256=.*$/m.exec(readFileSync(join(p, 'pack.env'), 'utf8'))[0]
      appendFileSync(join(p, 'pack.env'), `${line}\n`)
    }, /pack\.env needs exactly one NODE_SHA256 line/],
    ['no pack.env', (p) => rmSync(join(p, 'pack.env')), /no pack\.env in /],
  ]
  for (const [i, [what, tamper, reason]] of cases.entries()) {
    const pack = fx.copy(`tampered-${i}`)
    tamper(pack)
    assertRefusedClean(fx, fx.runSh(pack), pack, reason, what)
  }
})

test('run refuses a tree.tar that is missing, differs from PACK.json or was archived from another commit (exit 2, nothing written)', { timeout: 60_000 }, (t) => {
  if (missing.length) {
    t.skip(`needs ${missing.join(' and ')} on PATH`)
    return
  }
  const fx = packed(t)
  const run = (pack, root) => fx.runner(['run', '--pack', pack, '--root', root, '--node-sha256', fx.meta.node.sha256])
  const differs = /^refused: tree\.tar is missing or differs from the pack's checksum$/m

  const gonePack = fx.copy('no-tree-tar')
  rmSync(join(gonePack, 'tree.tar'))
  const goneRoot = fx.freshRoot('root-no-tree-tar')
  assertRefusedClean(fx, run(gonePack, goneRoot), gonePack, differs, 'no tree.tar')
  assert.deepEqual(readdirSync(goneRoot), [], 'the run root stays empty')

  const changedPack = fx.copy('changed-tree-tar')
  appendFileSync(join(changedPack, 'tree.tar'), 'x')
  const changedRoot = fx.freshRoot('root-changed-tree-tar')
  assertRefusedClean(fx, run(changedPack, changedRoot), changedPack, differs, 'a changed tree.tar')
  assert.deepEqual(readdirSync(changedRoot), [], 'the run root stays empty')

  // a tree.tar archived from a second commit, its checksum written into PACK.json: the commit id gives it away
  const sha2 = fx.commit({ 'b.test.mjs': "import { test } from 'node:test'\n\ntest('more', () => {})\n" }, 'second')
  const otherPack = fx.copy('other-commit')
  fx.git('archive', '--format=tar', '-o', join(otherPack, 'tree.tar'), sha2)
  const meta = { ...fx.meta, tree_tar_sha256: sha256(readFileSync(join(otherPack, 'tree.tar'))) }
  writeFileSync(join(otherPack, 'PACK.json'), `${JSON.stringify(meta, null, 2)}\n`)
  const otherRoot = fx.freshRoot('root-other-commit')
  const reason = new RegExp(`^refused: tree\\.tar was archived from ${sha2.slice(0, 9)}, the pack names ${fx.sha1.slice(0, 9)}$`, 'm')
  assertRefusedClean(fx, run(otherPack, otherRoot), otherPack, reason, 'a tree.tar from another commit')
  assert.deepEqual(readdirSync(otherRoot), [], 'the run root stays empty')
})

test('NODE_SHA256: a node tarball and pack.env swapped together are refused against PACK.json (exit 2, nothing written); run needs the right --node-sha256', { timeout: 60_000 }, (t) => {
  if (missing.length) {
    t.skip(`needs ${missing.join(' and ')} on PATH`)
    return
  }
  const fx = packed(t)
  // another fake node under the pinned name, pack.env rewritten to match it: run.sh refuses before its fresh folder
  const swapped = fx.copy('swapped-node')
  makeTarball(fx.dir, join(swapped, NODE_FILE), 'two')
  const otherSha = sha256(readFileSync(join(swapped, NODE_FILE)))
  assert.notEqual(otherSha, fx.meta.node.sha256)
  const envText = readFileSync(join(swapped, 'pack.env'), 'utf8').replace(/^NODE_SHA256=.*$/m, `NODE_SHA256=${otherSha}`)
  writeFileSync(join(swapped, 'pack.env'), envText)
  const reason = /^node-runner run\.sh: pack\.env's NODE_SHA256 is not the node sha256 PACK\.json pins$/m
  assertRefusedClean(fx, fx.runSh(swapped), swapped, reason, 'a swapped node tarball')

  // run hashes the tarball PACK.json names in the pack itself: another file under that name, or none, is refused
  const tarballRoot = fx.freshRoot('root-tarball')
  const runWithPin = (pack) => fx.runner(['run', '--pack', pack, '--root', tarballRoot, '--node-sha256', fx.meta.node.sha256])
  const fileReason = (what) => new RegExp(`^refused: the node tarball node-v0-fake\\.tar\\.gz in the pack ${what}, PACK\\.json pins ${fx.meta.node.sha256.slice(0, 9)}$`, 'm')
  assertRefusedClean(fx, runWithPin(swapped), swapped, fileReason(`has sha256 ${otherSha.slice(0, 9)}`), 'another tarball in the pack')
  const noTarball = fx.copy('no-node-tarball')
  rmSync(join(noTarball, NODE_FILE))
  assertRefusedClean(fx, runWithPin(noTarball), noTarball, fileReason('is missing'), 'no tarball in the pack')
  assert.deepEqual(readdirSync(tarballRoot), [], 'the run root stays empty')

  // run called directly: a wrong --node-sha256 is refused, a missing one is a usage error
  const root = fx.freshRoot('root-direct')
  const wrong = fx.runner(['run', '--pack', fx.out, '--root', root, '--node-sha256', 'f'.repeat(64)])
  assertRefusedClean(fx, wrong, fx.out, /^refused: the node tarball run\.sh unpacked has sha256 f{9}, PACK\.json pins /m, 'a wrong --node-sha256')
  const none = fx.runner(['run', '--pack', fx.out, '--root', root])
  assertRefusedClean(fx, none, fx.out, /node-runner run: needs --node-sha256/, 'no --node-sha256')
  assert.deepEqual(readdirSync(root), [], 'the run root stays empty')
})

test('run.sh: a refusal after its fresh folder exists (a node tarball with no bin/node, re-pinned everywhere) leaves no fresh folder', { timeout: 60_000 }, (t) => {
  if (missing.length) {
    t.skip(`needs ${missing.join(' and ')} on PATH`)
    return
  }
  const fx = packed(t)
  // a tarball holding no <folder>/bin/node, pinned in pack.env and PACK.json alike: run.sh passes its checks, makes its
  // fresh folder, unpacks the tarball and only then refuses - the trap removes the folder
  const pack = fx.copy('no-bin-node')
  makeTarball(fx.dir, join(pack, NODE_FILE), 'three', { bin: false })
  const sha = sha256(readFileSync(join(pack, NODE_FILE)))
  const envText = readFileSync(join(pack, 'pack.env'), 'utf8').replace(/^NODE_SHA256=.*$/m, `NODE_SHA256=${sha}`)
  writeFileSync(join(pack, 'pack.env'), envText)
  writeFileSync(join(pack, 'PACK.json'), `${JSON.stringify({ ...fx.meta, node: { ...fx.meta.node, sha256: sha } }, null, 2)}\n`)
  const r = fx.runSh(pack)
  assertRefusedClean(fx, r, pack, /^node-runner run\.sh: node-v0-fake\.tar\.gz holds no single <folder>\/bin\/node$/m, 'a tarball with no bin/node')
  assert.doesNotMatch(r.stderr, /PACK\.json pins/, 'it got past the sha256 checks')
})

test('NODE_RUNNER_JOBS: 0, 65, 10000 and abc are refused with exit 2 before running, by run.sh and by run; 1 and 64 run', { timeout: 60_000 }, (t) => {
  if (missing.length) {
    t.skip(`needs ${missing.join(' and ')} on PATH`)
    return
  }
  const fx = packed(t)
  const root = fx.freshRoot('root-jobs')
  for (const value of BAD_JOBS) {
    const bySh = fx.runSh(fx.out, { NODE_RUNNER_JOBS: value })
    assertRefusedClean(fx, bySh, fx.out, /^node-runner run\.sh: NODE_RUNNER_JOBS must be a whole number from 1 to 64$/m, `run.sh with ${value}`)
    const byRun = fx.runner(['run', '--pack', fx.out, '--root', root, '--node-sha256', fx.meta.node.sha256], { NODE_RUNNER_JOBS: value })
    assertRefusedClean(fx, byRun, fx.out, /^refused: NODE_RUNNER_JOBS must be a whole number from 1 to 64, not /m, `run with ${value}`)
    assert.deepEqual(readdirSync(root), [], `run with ${value}: the run root stays empty`)
  }
  for (const value of ['1', '64']) {
    const ran = fx.runSh(fx.out, { NODE_RUNNER_JOBS: value })
    assert.equal(ran.status, 0, `run.sh with ${value}: ${ran.out}`)
    const record = JSON.parse(readFileSync(join(fx.out, 'record.json'), 'utf8'))
    assert.equal(record.node.jobs, Number(value), `run.sh with ${value}`)
    assert.deepEqual([record.suites[0].tests, record.suites[0].pass, record.suites[0].exit], [2, 2, 0], `run.sh with ${value}`)
    assert.deepEqual(readdirSync(fx.roots), [], `run.sh with ${value}: the fresh folder is removed`)
  }
})
