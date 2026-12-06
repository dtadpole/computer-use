// Shared by the node-runner end-to-end tests (CU-811), not a test file itself: a throwaway repository holding the runner
// and a small agent-core suite, a fake node tarball (<folder>/bin/node, a shell script that execs this test's own node)
// with a lock pinning it, and wrappers to pack, run run.sh and call the runner. Everything lives in one temporary folder
// under os.tmpdir(), removed after the test: no network, no real node, no key.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { chmodSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const TOOL = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '_tools_', 'node-runner')
export const RUNNER = join(TOOL, 'node-runner.mjs')
const TOOL_FILES = ['lib.mjs', 'node-runner.mjs', 'run.sh', 'node-pin.lock']
/** The fake node's file name in the pack, as the lock names it. */
export const NODE_FILE = 'node-v0-fake.tar.gz'

const works = (cmd) => {
  const r = spawnSync(cmd, ['--version'], { stdio: 'ignore', timeout: 10_000 })
  return !r.error && r.status === 0
}
/** Of git and tar, which the end-to-end tests need, those missing here (the tests skip without them). */
export const missingTools = () => ['git', 'tar'].filter((cmd) => !works(cmd))
export const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex')
export const shQuote = (text) => `'${String(text).replaceAll("'", "'\\''")}'`
export const sleep = (ms) => new Promise((resolveSleep) => setTimeout(resolveSleep, ms))

/**
 * The parent's environment without GIT_* (a hook's GIT_DIR would point git elsewhere) and NODE_RUNNER_* (a caller's own
 * settings would steer the runner), plus `extra`.
 */
export function cleanEnv(extra = {}) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_') && !k.startsWith('NODE_RUNNER_')))
  return { ...env, ...extra }
}

/** Is `pid` a live process: not gone, not a zombie waiting for its reaper? */
export function alive(pid) {
  try {
    process.kill(pid, 0)
  } catch {
    return false
  }
  const r = spawnSync('ps', ['-o', 'stat=', '-p', String(pid)], { encoding: 'utf8', timeout: 5_000 })
  if (r.error) return true
  if (r.status !== 0) return false
  return !String(r.stdout).trim().startsWith('Z')
}

/** Wait until `pid` is gone (at most `ms`, loose for a loaded host; it returns as soon as it is): true when it is. */
export async function gone(pid, ms = 9_000) {
  const deadline = Date.now() + ms
  while (Date.now() < deadline) {
    if (!alive(pid)) return true
    await sleep(50)
  }
  return !alive(pid)
}

/** A suite file with two passing tests. */
export const PASSING = `import assert from 'node:assert/strict'
import { test } from 'node:test'

test('one', () => {
  assert.equal(1 + 1, 2)
})

test('two', () => {
  assert.equal(2 * 2, 4)
})
`
/** A suite file with one failing test. */
export const FAILING = `import assert from 'node:assert/strict'
import { test } from 'node:test'

test('a deliberate failure', () => {
  assert.equal(1 + 1, 3)
})
`

/**
 * Write a fake node tarball at `path`: <folder>/bin/node execs this test's node; `marker` makes its bytes differ.
 * With `bin: false` the folder holds only a README, no bin/node.
 */
export function makeTarball(dir, path, marker = 'one', { bin = true } = {}) {
  const fake = mkdtempSync(join(dir, 'fake-'))
  mkdirSync(join(fake, 'node-v0-fake', 'bin'), { recursive: true })
  if (bin) {
    const script = join(fake, 'node-v0-fake', 'bin', 'node')
    writeFileSync(script, `#!/bin/sh\n# fake node ${marker}\nexec ${shQuote(process.execPath)} "$@"\n`)
    chmodSync(script, 0o755)
  } else {
    rmSync(join(fake, 'node-v0-fake', 'bin'), { recursive: true, force: true })
    writeFileSync(join(fake, 'node-v0-fake', 'README'), `no node here (${marker})\n`)
  }
  const r = spawnSync('tar', ['-czf', path, '-C', fake, 'node-v0-fake'], { encoding: 'utf8', timeout: 30_000, env: { ...process.env, COPYFILE_DISABLE: '1' } })
  assert.equal(r.status, 0, `tar: ${r.stderr}${r.error ? r.error.message : ''}`)
  rmSync(fake, { recursive: true, force: true })
  return path
}

/**
 * A throwaway setup in a fresh temporary folder `dir`, removed after test `t`: `repo` (the runner and
 * `_tests_/agent-core/` holding `suite`, one commit `sha1`), `tarball` (the fake node) and `lock` (pinning it and this
 * test's own node version, which run requires), with `git(...args)`, `commit(files, message)` (more suite files, a new
 * commit, its sha), `pack(out, extra)`, `runSh(out, env)` (run.sh with only /usr/bin and /bin on PATH and HOME at `home`,
 * its fresh folders under `roots`), `runner(args, env)` and `onCleanup(fn)`: `fn` runs after the test, before the
 * folder is removed (to kill what a failed test left running while its pid files are still there).
 */
export function makeFixture(t, { suite = { 'a.test.mjs': PASSING } } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'cu-node-runner-'))
  const cleanups = []
  t.after(() => {
    for (const fn of cleanups) {
      try {
        fn()
      } catch {
        // best effort: the folder goes anyway
      }
    }
    rmSync(dir, { recursive: true, force: true })
  })
  const hooks = join(dir, 'no-hooks')
  mkdirSync(hooks)
  const repo = join(dir, 'repo')
  const email = ['test', 'example.invalid'].join('@')
  const git = (...args) => {
    const r = spawnSync('git', [
      '-c', 'user.name=test', '-c', `user.email=${email}`, '-c', 'commit.gpgsign=false', '-c', `core.hooksPath=${hooks}`,
      '-c', 'init.defaultBranch=main', ...args,
    ], { cwd: repo, encoding: 'utf8', timeout: 30_000, env: cleanEnv() })
    assert.equal(r.status, 0, `git ${args.join(' ')}: ${r.stderr}${r.error ? r.error.message : ''}`)
    return r.stdout.trim()
  }
  const commit = (files, message) => {
    for (const [name, text] of Object.entries(files)) writeFileSync(join(repo, '_tests_', 'agent-core', name), text)
    git('add', '-A')
    git('commit', '-q', '--no-verify', '-m', message)
    return git('rev-parse', 'HEAD')
  }
  mkdirSync(join(repo, '_tools_', 'node-runner'), { recursive: true })
  mkdirSync(join(repo, '_tests_', 'agent-core'), { recursive: true })
  for (const file of TOOL_FILES) copyFileSync(join(TOOL, file), join(repo, '_tools_', 'node-runner', file))
  git('init', '-q')
  const sha1 = commit(suite, 'first')

  const tarball = makeTarball(dir, join(dir, NODE_FILE))
  const lock = join(dir, 'pin.lock')
  const entry = { file: NODE_FILE, url: `https://example.invalid/${NODE_FILE}`, sha256: sha256(readFileSync(tarball)) }
  writeFileSync(lock, `${JSON.stringify({ node: { version: process.versions.node, files: { 'linux-x64': entry } } }, null, 2)}\n`)

  const roots = join(dir, 'roots')
  const home = join(dir, 'home')
  mkdirSync(roots)
  mkdirSync(home)
  const result = (r) => ({
    status: r.status, stdout: r.stdout ?? '', stderr: r.stderr ?? '', out: `${r.stdout ?? ''}${r.stderr ?? ''}${r.error ? r.error.message : ''}`,
  })
  const runner = (args, env = {}) => result(spawnSync(process.execPath, [RUNNER, ...args], { encoding: 'utf8', timeout: 60_000, env: cleanEnv(env) }))
  const pack = (out, extra = []) => runner([
    'pack', '--repo', repo, '--sha', 'HEAD', '--out', out, '--node-tarball', tarball, '--arch', 'linux-x64', '--lock', lock, ...extra,
  ])
  const runSh = (out, env = {}) => result(spawnSync('/bin/sh', [join(out, 'run.sh'), out], {
    encoding: 'utf8', timeout: 60_000, env: { PATH: '/usr/bin:/bin', HOME: home, NODE_RUNNER_TMP: roots, ...env },
  }))
  return { dir, repo, sha1, git, commit, tarball, lock, roots, home, runner, pack, runSh, onCleanup: (fn) => cleanups.push(fn) }
}
