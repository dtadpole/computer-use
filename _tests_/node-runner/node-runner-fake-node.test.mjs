// node-runner end to end (CU-811) with a local fake node: a throwaway repository is packed, run.sh runs the pack with
// only /usr/bin and /bin on PATH (the "node" it unpacks is a shell script that execs this test's own node), the record
// is accepted and tampered copies are refused; a second commit with a failing test fails the run and is still accepted.
// Everything lives in one temporary folder: no network, no real node, no key.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { hostname, tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const TOOL = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '_tools_', 'node-runner')
const RUNNER = join(TOOL, 'node-runner.mjs')
const TOOL_FILES = ['lib.mjs', 'node-runner.mjs', 'run.sh', 'node-pin.lock']
const SECRET_NAME = ['NODE_RUNNER_FAKE_', 'TOK', 'EN'].join('')
const SECRET_VALUE = ['FAKE_', 'VAL', 'UE'].join('')
const SUMMARY = (failed) => new RegExp(`^node-runner: host \\S+ cores \\d+ jobs 1 suites 1 failed ${failed} wall \\d+ s$`, 'm')
const QUOTE = (pass, tests) => new RegExp(`^accepted: agent-core ${pass} of ${tests} on a [a-z0-9]+ node, \\d+ cores, (?:\\d+ s|\\d+ min(?: \\d+ s)?)$`, 'm')

/** The suite's two passing tests: HOME and TMPDIR under the run root (beside the tree, the cwd), no secret-shaped variable. */
const PASSING = `import assert from 'node:assert/strict'
import { realpathSync } from 'node:fs'
import { dirname } from 'node:path'
import { test } from 'node:test'

test('HOME and TMPDIR sit under the run root, beside the tree', () => {
  const root = realpathSync(dirname(process.cwd()))
  assert.equal(realpathSync(dirname(process.env.HOME)), root)
  assert.equal(realpathSync(dirname(process.env.TMPDIR)), root)
})

test('no secret-shaped variable reaches the suite', () => {
  assert.equal(process.env[['NODE_RUNNER_FAKE_', 'TOK', 'EN'].join('')], undefined)
  assert.equal(process.env.NODE_OPTIONS, undefined)
})
`
const FAILING = `import assert from 'node:assert/strict'
import { test } from 'node:test'

test('a deliberate failure', () => {
  assert.equal(1 + 1, 3)
})
`

const works = (cmd) => {
  const r = spawnSync(cmd, ['--version'], { stdio: 'ignore', timeout: 10_000 })
  return !r.error && r.status === 0
}
const missing = ['git', 'tar'].filter((cmd) => !works(cmd))
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex')
const shQuote = (text) => `'${String(text).replaceAll("'", "'\\''")}'`
/** The parent's environment without GIT_* (a hook's GIT_DIR would point git elsewhere). */
const gitFreeEnv = () => Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')))

function runner(args) {
  const r = spawnSync(process.execPath, [RUNNER, ...args], { encoding: 'utf8', timeout: 60_000, env: gitFreeEnv() })
  return { status: r.status, stdout: r.stdout ?? '', stderr: r.stderr ?? '', out: `${r.stdout ?? ''}${r.stderr ?? ''}${r.error ? r.error.message : ''}` }
}

test('pack, run.sh on a fake node, accept; tampered records refused; a failing suite fails the run and is still accepted', { timeout: 120_000 }, (t) => {
  if (missing.length) {
    t.skip(`needs ${missing.join(' and ')} on PATH`)
    return
  }
  const dir = mkdtempSync(join(tmpdir(), 'cu-node-runner-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const hooks = join(dir, 'no-hooks')
  mkdirSync(hooks)
  const repo = join(dir, 'repo')
  const git = (...args) => {
    const r = spawnSync('git', [
      '-c', 'user.name=test', '-c', 'user.email=test@example.invalid', '-c', 'commit.gpgsign=false', '-c', `core.hooksPath=${hooks}`,
      '-c', 'init.defaultBranch=main', ...args,
    ], { cwd: repo, encoding: 'utf8', timeout: 30_000, env: gitFreeEnv() })
    assert.equal(r.status, 0, `git ${args.join(' ')}: ${r.stderr}${r.error ? r.error.message : ''}`)
    return r.stdout.trim()
  }

  // a repository holding the runner and a two-test agent-core suite
  mkdirSync(join(repo, '_tools_', 'node-runner'), { recursive: true })
  mkdirSync(join(repo, '_tests_', 'agent-core'), { recursive: true })
  for (const file of TOOL_FILES) copyFileSync(join(TOOL, file), join(repo, '_tools_', 'node-runner', file))
  writeFileSync(join(repo, '_tests_', 'agent-core', 'a.test.mjs'), PASSING)
  git('init', '-q')
  git('add', '-A')
  git('commit', '-q', '--no-verify', '-m', 'first')
  const sha1 = git('rev-parse', 'HEAD')

  // the fake node: <dir>/bin/node, a shell script that execs this test's node, in a .tar.gz like the real one
  const fake = join(dir, 'fake')
  mkdirSync(join(fake, 'node-v0-fake', 'bin'), { recursive: true })
  const script = join(fake, 'node-v0-fake', 'bin', 'node')
  writeFileSync(script, `#!/bin/sh\nexec ${shQuote(process.execPath)} "$@"\n`)
  chmodSync(script, 0o755)
  const tarball = join(dir, 'node-v0-fake.tar.gz')
  const tarred = spawnSync('tar', ['-czf', tarball, '-C', fake, 'node-v0-fake'], { encoding: 'utf8', timeout: 30_000, env: { ...process.env, COPYFILE_DISABLE: '1' } })
  assert.equal(tarred.status, 0, tarred.stderr)
  const lockFor = (sha) => {
    const path = join(dir, `pin-${sha.slice(0, 8)}.lock`)
    const entry = { file: 'node-v0-fake.tar.gz', url: 'https://example.invalid/node-v0-fake.tar.gz', sha256: sha }
    // the pinned version is this test's own node: the fake node execs it, and run refuses any other version
    writeFileSync(path, `${JSON.stringify({ node: { version: process.versions.node, files: { 'linux-x64': entry } } }, null, 2)}\n`)
    return path
  }
  const lock = lockFor(sha256(readFileSync(tarball)))
  const packArgs = (out, lockPath = lock, extra = []) => [
    'pack', '--repo', repo, '--sha', 'HEAD', '--out', out, '--node-tarball', tarball, '--arch', 'linux-x64', '--lock', lockPath, ...extra,
  ]

  // refusals before anything is written: a tarball the lock does not name, a Mac-only suite
  const badOut = join(dir, 'pack-bad')
  const bad = runner(packArgs(badOut, lockFor('0'.repeat(64))))
  assert.equal(bad.status, 2, bad.out)
  assert.match(bad.stderr, /refused: the node tarball's sha256 \S+ is not the lock's/)
  assert.equal(existsSync(join(badOut, 'PACK.json')), false)
  const macOnly = runner(packArgs(join(dir, 'pack-mac-only'), lock, ['--suite', 'macos-helper']))
  assert.equal(macOnly.status, 2, macOnly.out)
  assert.match(macOnly.stderr, /refused: suite macos-helper is Mac-only/)

  // pack
  const out1 = join(dir, 'pack1')
  const packed = runner(packArgs(out1))
  assert.equal(packed.status, 0, packed.out)
  const packSha = /^pack sha256 ([0-9a-f]{64})$/m.exec(packed.stdout)?.[1]
  assert.equal(packSha, sha256(readFileSync(join(out1, 'PACK.json'))))
  assert.deepEqual(readdirSync(out1).sort(), ['PACK.json', 'node-v0-fake.tar.gz', 'pack.env', 'run.sh', 'tree.tar'])
  const meta = JSON.parse(readFileSync(join(out1, 'PACK.json'), 'utf8'))
  assert.equal(meta.sha, sha1)
  assert.deepEqual(meta.suites, [{ name: 'agent-core', files: ['_tests_/agent-core/a.test.mjs'] }])
  const envLines = readFileSync(join(out1, 'pack.env'), 'utf8').split('\n').filter(Boolean)
  assert.equal(envLines.length, 3)
  for (const line of envLines) assert.match(line, /^(?:TREE_TAR_SHA256|NODE_FILE|NODE_SHA256)=[A-Za-z0-9._-]+$/)

  // run on the "node": only /usr/bin and /bin on PATH, a secret-shaped variable set by this parent
  const roots = join(dir, 'roots')
  mkdirSync(roots)
  mkdirSync(join(dir, 'home'))
  const runEnv = { PATH: '/usr/bin:/bin', HOME: join(dir, 'home'), NODE_RUNNER_TMP: roots, NODE_RUNNER_JOBS: '1', [SECRET_NAME]: SECRET_VALUE }
  const runPack = (out) => spawnSync('/bin/sh', [join(out, 'run.sh'), out], { encoding: 'utf8', timeout: 60_000, env: runEnv })
  const ran = runPack(out1)
  assert.equal(ran.status, 0, `${ran.stdout}${ran.stderr}`)
  assert.match(ran.stdout, SUMMARY(0))
  const record = JSON.parse(readFileSync(join(out1, 'record.json'), 'utf8'))
  assert.equal(record.kind, 'node')
  assert.equal(record.sha, sha1)
  assert.equal(record.pack_sha256, packSha)
  assert.equal(record.node.jobs, 1)
  assert.equal(record.suites.length, 1)
  assert.deepEqual([record.suites[0].tests, record.suites[0].pass, record.suites[0].fail, record.suites[0].exit, record.suites[0].timed_out], [2, 2, 0, 0, false])
  assert.equal(record.node.node_version, process.version)
  assert.equal(existsSync(join(out1, 'logs', 'agent-core.tap')), true, 'the TAP log is copied into the pack')
  assert.deepEqual(readdirSync(roots), [], 'the run root is removed after the run')

  // accept, and its quote carries no host name
  const recordFile = join(out1, 'record.json')
  const accepted = runner(['accept', '--pack', out1, '--record', recordFile, '--repo', repo, '--sha', sha1])
  assert.equal(accepted.status, 0, accepted.out)
  assert.match(accepted.stdout, QUOTE(2, 2))
  const quoteLine = /^accepted: .*$/m.exec(accepted.stdout)[0]
  const host = hostname()
  if (host && !'accepted: agent-core 2 of 2 on a darwin linux node, cores min s'.includes(host)) assert.ok(!quoteLine.includes(host), 'no host name in the quote')

  // tampered copies are refused, each with its reason
  const tampers = {
    sha: [(r) => { r.sha = 'f'.repeat(40) }, /the record is for f{9}, the head is /],
    tree: [(r) => { r.tree = 'e'.repeat(40) }, /the record tested tree e{9}, the head's is /],
    'pack-sha256': [(r) => { r.pack_sha256 = 'd'.repeat(64) }, /the record answers another pack \(d{9}, this one is /],
    'node-block': [(r) => { delete r.node }, /the record has no node block \(missing host, /],
    'node-version': [(r) => { r.node.node_version = 'v0.0.0' }, /the record ran node v0\.0\.0, the pack pins v\d+\.\d+\.\d+/],
    suite: [(r) => { r.suites = [] }, /the record lacks a run for 1 packed suite\(s\): agent-core/],
  }
  for (const [what, [change, reason]] of Object.entries(tampers)) {
    const copy = structuredClone(record)
    change(copy)
    const file = join(dir, `tampered-${what}.json`)
    writeFileSync(file, JSON.stringify(copy))
    const r = runner(['accept', '--pack', out1, '--record', file, '--repo', repo, '--sha', sha1])
    assert.equal(r.status, 2, `${what}: ${r.out}`)
    assert.match(r.stderr, /^refused: /m, what)
    assert.match(r.stderr, reason, what)
  }

  // a second commit with a failing test: the run exits 1, the record shows the failure, accept still takes it
  writeFileSync(join(repo, '_tests_', 'agent-core', 'b.test.mjs'), FAILING)
  git('add', '-A')
  git('commit', '-q', '--no-verify', '-m', 'second')
  const sha2 = git('rev-parse', 'HEAD')
  const out2 = join(dir, 'pack2')
  const packed2 = runner(packArgs(out2))
  assert.equal(packed2.status, 0, packed2.out)
  const ran2 = runPack(out2)
  assert.equal(ran2.status, 1, `${ran2.stdout}${ran2.stderr}`)
  assert.match(ran2.stdout, SUMMARY(1))
  const record2 = JSON.parse(readFileSync(join(out2, 'record.json'), 'utf8'))
  assert.deepEqual([record2.suites[0].tests, record2.suites[0].pass, record2.suites[0].fail, record2.suites[0].exit], [3, 2, 1, 1])
  const accepted2 = runner(['accept', '--pack', out2, '--record', join(out2, 'record.json'), '--repo', repo, '--sha', sha2])
  assert.equal(accepted2.status, 0, accepted2.out)
  assert.match(accepted2.stdout, QUOTE(2, 3))
  const stale = runner(['accept', '--pack', out1, '--record', recordFile, '--repo', repo, '--sha', sha2])
  assert.equal(stale.status, 2, 'the first record does not answer the second head')
  assert.match(stale.stderr, new RegExp(`the record is for ${sha1.slice(0, 9)}, the head is ${sha2.slice(0, 9)}`))
})
