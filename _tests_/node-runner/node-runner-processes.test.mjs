// node-runner's suite processes (CU-811 review): a suite that sleeps past its timeout is killed with its whole process
// group and reported failed; a grandchild still holding a suite's output after it exited is killed with the group after
// the grace; SIGHUP stops a Mac fallback run, kills its suites' groups and removes its temporary folder; run.sh's traps
// (a HUP to its process group, a TERM to run.sh alone) stop the runner and its suites at once, exit 129 or 143 and leave
// no fresh folder; and the Mac fallback (`mac`) on a throwaway repository, its record accepted when clean and refused
// with exit 1 when a suite failed. Fake suites are shell scripts or tiny node files; every temporary folder sits under
// os.tmpdir() and is removed after the test, after anything a failed test left running is killed.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

import { suiteFailed } from '../../_tools_/node-runner/lib.mjs'
import { prepareRoot, runSuite } from '../../_tools_/node-runner/node-runner.mjs'
import { FAILING, PASSING, RUNNER, alive, cleanEnv, gone, makeFixture, missingTools, shQuote, sleep } from './node-runner-fixture.mjs'

const missing = missingTools()
/** No clean 'N of N' in a line about a suite that did not pass. */
const N_OF_N = /\b(\d+) of \1\b/

/** The pid a fake suite wrote to `mark`, or null. */
function pidIn(mark) {
  if (!existsSync(mark)) return null
  const pid = Number(readFileSync(mark, 'utf8').trim())
  return Number.isInteger(pid) && pid > 1 ? pid : null
}

/** Kill `pid` if it is still there (a failing test leaves nothing running). */
function reap(pid) {
  if (pid && alive(pid)) {
    try {
      process.kill(pid, 'SIGKILL')
    } catch {
      // gone meanwhile
    }
  }
}

/** Kill the process group `pid` leads, if any is left. */
function reapGroup(pid) {
  if (!pid) return
  try {
    process.kill(-pid, 'SIGKILL')
  } catch {
    // gone already
  }
}

/**
 * A temporary folder for test `t` and the mark its fake suite writes a pid to. After the test that pid is killed if it
 * is still there, then the folder is removed: hooks run in the order they are registered, so the mark is still there.
 */
function tempDir(t) {
  const dir = mkdtempSync(join(tmpdir(), 'cu-node-runner-proc-'))
  const mark = join(dir, 'grandchild.pid')
  t.after(() => reap(pidIn(mark)))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  return { dir, mark }
}

/**
 * A fake "node" for runSuite: a shell script that ignores its arguments, starts `sleep 30` in the background (in its
 * process group, holding its output), writes that pid to `mark`, then runs `tail` (a shell command).
 */
function fakeNode(dir, mark, tail) {
  const path = join(dir, 'fake-node')
  writeFileSync(path, `#!/bin/sh\nsleep 30 &\necho $! > ${shQuote(mark)}\n${tail}\n`)
  chmodSync(path, 0o755)
  return path
}

/** Start `cmd args`, collecting its output; `exited` resolves to `{ code, signal }` and `ended` turns true then. */
function start(cmd, args, options) {
  const child = spawn(cmd, args, { ...options, stdio: ['ignore', 'pipe', 'pipe'] })
  const proc = { child, output: '', ended: false }
  child.stdout.on('data', (chunk) => {
    proc.output += chunk
  })
  child.stderr.on('data', (chunk) => {
    proc.output += chunk
  })
  proc.exited = new Promise((resolveExit) => child.on('exit', (code, signal) => {
    proc.ended = true
    resolveExit({ code, signal })
  }))
  return proc
}

/** Wait (at most `ms`) for the pid a suite writes to `mark` while `proc` runs: the pid, or null. */
async function waitForMark(mark, proc, ms = 15_000) {
  const deadline = Date.now() + ms
  while (pidIn(mark) === null && !proc.ended && Date.now() < deadline) await sleep(50)
  return pidIn(mark)
}

test('runSuite: a suite that sleeps past its timeout is killed with its whole process group and reported failed', { timeout: 20_000 }, async (t) => {
  const { dir, mark } = tempDir(t)
  const node = fakeNode(dir, mark, 'sleep 30')
  const env = prepareRoot(join(dir, 'root'), { PATH: '/usr/bin:/bin' })
  const suite = { name: 'slow-suite', files: ['_tests_/slow-suite/a.test.mjs'] }
  const result = await runSuite({ suite, cwd: dir, env, concurrency: 1, timeoutMs: 2_000, logDir: join(dir, 'logs'), node })
  assert.equal(result.timed_out, true)
  assert.equal(result.exit, null, 'a signal ended it')
  assert.equal(result.tests, null)
  assert.equal(suiteFailed(result), true, 'reported failed')
  assert.ok(result.wall_s >= 1.5 && result.wall_s < 5, `killed at the timeout, not before or long after (${result.wall_s} s)`)
  assert.equal(existsSync(join(dir, 'logs', 'slow-suite.tap')), true)
  const pid = pidIn(mark)
  assert.ok(pid, 'the fake suite started its background sleep')
  assert.equal(await gone(pid), true, 'the background sleep in its process group is not orphaned')
})

test('runSuite: a grandchild still holding the output after the suite exited is killed with the group after the grace; it is not timed out', { timeout: 20_000 }, async (t) => {
  const { dir, mark } = tempDir(t)
  const node = fakeNode(dir, mark, 'exit 0')
  const env = prepareRoot(join(dir, 'root'), { PATH: '/usr/bin:/bin' })
  const suite = { name: 'stray-suite', files: ['_tests_/stray-suite/a.test.mjs'] }
  // the grace (2 s) outlasts the timeout (1 s): the timeout stops counting when the suite's process exits (at once)
  const result = await runSuite({ suite, cwd: dir, env, concurrency: 1, timeoutMs: 1_000, logDir: join(dir, 'logs'), node, closeGraceMs: 2_000 })
  assert.equal(result.timed_out, false, 'it exited in time: never recorded timed out')
  assert.equal(result.exit, 0)
  assert.equal(result.tests, null, 'no TAP summary')
  assert.equal(suiteFailed(result), true, 'no summary is a failure')
  assert.ok(result.wall_s < 5, `cut after the grace, not at sleep's end (${result.wall_s} s)`)
  const pid = pidIn(mark)
  assert.ok(pid, 'the fake suite started its background sleep')
  assert.equal(await gone(pid), true, 'the stray holding the pipes is killed with the process group')
})

/**
 * A suite that starts a node grandchild (it ends by itself after 60 s), writes its pid to NODE_RUNNER_TEST_MARK
 * (atomically) and waits to be stopped.
 */
const HOLDING = `import { spawn } from 'node:child_process'
import { renameSync, writeFileSync } from 'node:fs'
import { test } from 'node:test'

test('holds a grandchild and waits to be stopped', async () => {
  const mark = process.env.NODE_RUNNER_TEST_MARK
  const child = spawn(process.execPath, ['-e', 'setTimeout(() => {}, 60000)'], { stdio: 'ignore' })
  writeFileSync(mark + '.tmp', String(child.pid))
  renameSync(mark + '.tmp', mark)
  await new Promise((resolve) => setTimeout(resolve, 60000))
})
`

test('SIGHUP: a Mac fallback run stopped by SIGHUP kills its suites\' process group, removes its temporary folder and exits 130', { timeout: 30_000 }, async (t) => {
  if (missing.length) {
    t.skip(`needs ${missing.join(' and ')} on PATH`)
    return
  }
  // deterministic: the signal is sent only once the suite itself has written its grandchild's pid, so the runner's
  // handlers (installed before any suite starts) are in place
  const fx = makeFixture(t, { suite: { 'a.test.mjs': HOLDING } })
  const mark = join(fx.dir, 'grandchild.pid')
  const macTmp = join(fx.dir, 'mac-tmp')
  mkdirSync(macTmp)
  const outFile = join(fx.dir, 'mac-record.json')
  const runner = start(process.execPath, [RUNNER, 'mac', '--repo', fx.repo, '--sha', 'HEAD', '--out', outFile], {
    env: cleanEnv({ TMPDIR: macTmp, NODE_RUNNER_TEST_MARK: mark }),
  })
  fx.onCleanup(() => {
    if (!runner.ended) runner.child.kill('SIGKILL')
    reap(pidIn(mark))
  })
  const pid = await waitForMark(mark, runner)
  assert.ok(pid, `the suite did not start its grandchild: ${runner.output}`)
  assert.equal(alive(pid), true, 'the grandchild runs before the signal')
  assert.equal(readdirSync(macTmp).length, 1, 'the fallback\'s temporary folder exists while the suite runs')
  runner.child.kill('SIGHUP')
  const { code, signal } = await runner.exited
  assert.deepEqual({ code, signal }, { code: 130, signal: null }, runner.output)
  assert.equal(await gone(pid), true, 'the suite\'s grandchild is killed with its process group')
  assert.equal(existsSync(outFile), false, 'a stopped run writes no record')
  assert.deepEqual(readdirSync(macTmp), [], 'the stop removed the fallback\'s temporary folder')
})

test('run.sh: a HUP to its process group or a TERM to run.sh alone stops the runner and its suites at once, exits 129 or 143 and leaves no fresh folder', { timeout: 60_000 }, async (t) => {
  if (missing.length) {
    t.skip(`needs ${missing.join(' and ')} on PATH`)
    return
  }
  const fx = makeFixture(t, { suite: { 'a.test.mjs': HOLDING } })
  const out = join(fx.dir, 'pack')
  const packed = fx.pack(out)
  assert.equal(packed.status, 0, packed.out)
  const cases = [
    ['a HUP to the process group', 'SIGHUP', true, 129],
    ['a TERM to run.sh alone', 'SIGTERM', false, 143],
  ]
  for (const [i, [what, sig, toGroup, expected]] of cases.entries()) {
    const mark = join(fx.dir, `grandchild-${i}.pid`)
    // detached: run.sh leads its own process group (the runner is in it; each suite has a group of its own)
    const sh = start('/bin/sh', [join(out, 'run.sh'), out], {
      detached: true, env: { PATH: '/usr/bin:/bin', HOME: fx.home, NODE_RUNNER_TMP: fx.roots, NODE_RUNNER_TEST_MARK: mark },
    })
    fx.onCleanup(() => {
      if (!sh.ended) reapGroup(sh.child.pid)
      reap(pidIn(mark))
    })
    const pid = await waitForMark(mark, sh)
    assert.ok(pid, `${what}: the suite did not start its grandchild: ${sh.output}`)
    assert.equal(readdirSync(fx.roots).length, 1, `${what}: the fresh folder exists while the suite runs`)
    process.kill(toGroup ? -sh.child.pid : sh.child.pid, sig)
    const { code, signal } = await sh.exited
    assert.deepEqual({ code, signal }, { code: expected, signal: null }, `${what}: ${sh.output}`)
    assert.deepEqual(readdirSync(fx.roots), [], `${what}: the trap removed the fresh folder`)
    assert.equal(await gone(pid), true, `${what}: the suite's grandchild is killed with its process group`)
    assert.equal(existsSync(join(out, 'record.json')), false, `${what}: a stopped run writes no record`)
  }
})

test('mac: the fallback runs the suite niced on a clean checkout; accept takes a clean mac record (0) and refuses one with a failed suite (1)', { timeout: 60_000 }, (t) => {
  if (missing.length) {
    t.skip(`needs ${missing.join(' and ')} on PATH`)
    return
  }
  const fx = makeFixture(t, { suite: { 'a.test.mjs': PASSING } })
  const macTmp = join(fx.dir, 'mac-tmp')
  mkdirSync(macTmp)
  const mac = (out) => fx.runner(['mac', '--repo', fx.repo, '--sha', 'HEAD', '--out', out], { TMPDIR: macTmp })
  const accept = (record, sha) => fx.runner(['accept', '--record', record, '--repo', fx.repo, '--sha', sha])

  const clean = join(fx.dir, 'mac-clean.json')
  const ran = mac(clean)
  assert.equal(ran.status, 0, ran.out)
  assert.match(ran.stdout, /^agent-core 2 of 2, [\d.]+ s$/m, 'the progress line of a clean suite')
  assert.match(ran.stdout, /^node-runner: host mac cores \d+ jobs \d+ suites 1 failed 0 wall \d+ s$/m)
  assert.match(ran.stdout, /^agent-core 2 of 2 on Mac \(no node yet\), niced, \d+ cores, (?:\d+ s|\d+ min(?: \d+ s)?)$/m)
  const record = JSON.parse(readFileSync(clean, 'utf8'))
  assert.equal(record.kind, 'mac')
  assert.equal(record.sha, fx.sha1)
  assert.equal(record.mac.label, 'Mac (no node yet)')
  assert.equal(Object.hasOwn(record.mac, 'host'), false, 'a mac record names no host')
  assert.equal(Object.hasOwn(record, 'node'), false)
  const accepted = accept(clean, fx.sha1)
  assert.equal(accepted.status, 0, accepted.out)
  assert.match(accepted.stdout, /^accepted: agent-core 2 of 2 on Mac \(no node yet\), niced, \d+ cores, /m)

  // a failing test in a second commit: the fallback exits 1, its progress line and quote have no N of N, accept
  // refuses it with 1
  const sha2 = fx.commit({ 'b.test.mjs': FAILING }, 'second')
  const failing = join(fx.dir, 'mac-failing.json')
  const ran2 = mac(failing)
  assert.equal(ran2.status, 1, ran2.out)
  assert.match(ran2.stdout, /^agent-core failed - exit 1, 2 passed, 1 failed, 3 tests, [\d.]+ s$/m, 'the progress line of a failed suite')
  assert.match(ran2.stdout, /^agent-core failed - exit 1, 2 passed, 1 failed, 3 tests on Mac \(no node yet\), niced, /m)
  for (const line of ran2.stdout.split('\n').filter((l) => l.startsWith('agent-core'))) {
    assert.doesNotMatch(line, N_OF_N, `no N of N for a failed suite: ${line}`)
  }
  const refused = accept(failing, sha2)
  assert.equal(refused.status, 1, refused.out)
  assert.match(refused.stderr, /^refused: 1 suite\(s\) did not pass: agent-core failed - exit 1, 2 passed, 1 failed, 3 tests$/m)
  assert.doesNotMatch(refused.stdout, /^accepted: /m)
  // provenance first: the clean record of the first commit does not answer the second head
  const stale = accept(clean, sha2)
  assert.equal(stale.status, 2, stale.out)
  assert.match(stale.stderr, new RegExp(`the record is for ${fx.sha1.slice(0, 9)}, the head is ${sha2.slice(0, 9)}`))
})
