// node-runner's suite processes (CU-811 review): a suite that sleeps past its timeout is killed with its whole process
// group and reported failed; a grandchild still holding a suite's output after it exited is killed with the group after
// the grace; a stop kills only the groups of suites whose leader has not exited; a suite's end kills its group only
// while its leader is unreaped (endSuite), never after its exit, and a stop in the grace reaches a stray; SIGHUP stops a Mac fallback run (exit
// 129), kills its suites' groups and removes its temporary folder; SIGINT and SIGTERM stop a run on the node (exit 130
// and 143, as run.sh); run.sh's traps (a HUP to its process group, a TERM to run.sh alone) stop the runner and its suites
// at once, exit 129 or 143 and leave no fresh folder; NODE_RUNNER_TIMEOUT_S (--timeout-s) stops a suite that runs too
// long, end to end; and the Mac fallback (`mac`) on a throwaway repository, its record accepted when clean and refused
// with exit 1 when a suite failed. Fake suites are shell scripts or tiny node files; every temporary folder sits under
// os.tmpdir() and is removed after the test, after anything a failed test left running is killed. Timing bounds are
// loose (a loaded host): each still tells a kill at the timeout or grace from a run to the fake suite's own end.
import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'

import { suiteFailed } from '../../_tools_/node-runner/lib.mjs'
import { endSuite, killActive, killRunning, prepareRoot, runSuite } from '../../_tools_/node-runner/node-runner.mjs'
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

test('runSuite: a suite that sleeps past its timeout is killed with its whole process group and reported failed', { timeout: 30_000 }, async (t) => {
  const { dir, mark } = tempDir(t)
  const node = fakeNode(dir, mark, 'sleep 30')
  const env = prepareRoot(join(dir, 'root'), { PATH: '/usr/bin:/bin' })
  const suite = { name: 'slow-suite', files: ['_tests_/slow-suite/a.test.mjs'] }
  // CU-811: a 5 s timeout leaves the fake sh suite time to start its background sleep and write its pid under a loaded host (gate legs)
  const result = await runSuite({ suite, cwd: dir, env, concurrency: 1, timeoutMs: 5_000, logDir: join(dir, 'logs'), node })
  assert.equal(result.timed_out, true)
  assert.equal(result.exit, null, 'a signal ended it')
  assert.equal(result.tests, null)
  assert.equal(suiteFailed(result), true, 'reported failed')
  // the fake suite sleeps 30 s: under 20 s is the 5 s timeout, not its own end
  assert.ok(result.wall_s >= 4.5 && result.wall_s < 20, `killed at the timeout, not before or long after (${result.wall_s} s)`)
  assert.equal(existsSync(join(dir, 'logs', 'slow-suite.tap')), true)
  const pid = pidIn(mark)
  assert.ok(pid, 'the fake suite started its background sleep')
  assert.equal(await gone(pid), true, 'the background sleep in its process group is not orphaned')
})

test('runSuite: a grandchild still holding the output after the suite exited is killed with the group after the grace; it is not timed out', { timeout: 30_000 }, async (t) => {
  const { dir, mark } = tempDir(t)
  const node = fakeNode(dir, mark, 'exit 0')
  const env = prepareRoot(join(dir, 'root'), { PATH: '/usr/bin:/bin' })
  const suite = { name: 'stray-suite', files: ['_tests_/stray-suite/a.test.mjs'] }
  // the grace (8 s) outlasts the timeout (5 s): the timeout stops counting when the suite's process exits (at once); CU-811: 5 s, not
  // 1 s, so a fake sh suite slow to exit on a loaded host is not recorded timed out (gate legs)
  const result = await runSuite({ suite, cwd: dir, env, concurrency: 1, timeoutMs: 5_000, logDir: join(dir, 'logs'), node, closeGraceMs: 8_000 })
  assert.equal(result.timed_out, false, 'it exited in time: never recorded timed out')
  assert.equal(result.exit, 0)
  assert.equal(result.tests, null, 'no TAP summary')
  assert.equal(suiteFailed(result), true, 'no summary is a failure')
  assert.ok(result.wall_s < 20, `cut after the grace, not at sleep's end (${result.wall_s} s)`)
  const pid = pidIn(mark)
  assert.ok(pid, 'the fake suite started its background sleep')
  assert.equal(await gone(pid), true, 'the stray holding the pipes is killed with the process group')
})

test('killRunning: CU-811 - a stop SIGKILLs only the group of a suite whose leader has not exited (its pid as the fallback); a leader that exited is never signalled, group or pid', { timeout: 30_000 }, async (t) => {
  // made-up pids, recorded and never sent: the leader of 4103 was reaped after a signal, that of 4102 after its exit
  const calls = []
  const fakes = new Map([
    [4101, { exitCode: null, signalCode: null }],
    [4102, { exitCode: 0, signalCode: null }],
    [4103, { exitCode: null, signalCode: 'SIGKILL' }],
  ])
  killRunning(fakes, (pid, sig) => {
    calls.push([pid, sig])
  })
  assert.deepEqual(calls, [[-4101, 'SIGKILL']], 'only the running leader\'s group')
  // the group cannot be signalled: the fallback to the leader itself, still only for the leader that has not exited
  calls.length = 0
  killRunning(fakes, (pid, sig) => {
    calls.push([pid, sig])
    if (pid < 0) throw Object.assign(new Error('no such process group'), { code: 'ESRCH' })
  })
  assert.deepEqual(calls, [[-4101, 'SIGKILL'], [4101, 'SIGKILL']])

  // real children, each leading its own group as a suite does: one exited, one ended by a signal, one running
  const lead = (script) => {
    const child = spawn('/bin/sh', ['-c', script], { detached: true, stdio: 'ignore' })
    const exited = new Promise((resolveExit) => child.once('exit', () => resolveExit()))
    return { child, exited }
  }
  const done = lead('exit 0')
  // exec: the leader is sleep itself, so a signal to it leaves nothing behind in its group
  const signalled = lead('exec sleep 30')
  const running = lead('exec sleep 30')
  // after the test, only a group whose leader is still unreaped (its pid still ours) is killed
  t.after(() => {
    for (const { child } of [signalled, running]) if (child.exitCode === null && child.signalCode === null) reapGroup(child.pid)
  })
  await done.exited
  signalled.child.kill('SIGTERM')
  await signalled.exited
  assert.deepEqual([done.child.exitCode, done.child.signalCode], [0, null])
  assert.deepEqual([signalled.child.exitCode, signalled.child.signalCode], [null, 'SIGTERM'])
  assert.deepEqual([running.child.exitCode, running.child.signalCode], [null, null])
  const sent = []
  killRunning(new Map([done, signalled, running].map(({ child }) => [child.pid, child])), (pid, sig) => {
    sent.push([pid, sig])
    process.kill(pid, sig)
  })
  assert.deepEqual(sent, [[-running.child.pid, 'SIGKILL']], 'neither exited leader\'s group nor pid is signalled')
  await running.exited
  assert.equal(running.child.signalCode, 'SIGKILL', 'the running leader\'s group is killed')
})

test('endSuite: CU-811 - a suite\'s end SIGKILLs its group only while its leader is unreaped, never the bare pid; a leader that exited is never signalled', () => {
  // made-up pids, recorded and never sent
  const sent = (child, fail = false) => {
    const calls = []
    endSuite(child, (pid, sig) => {
      calls.push([pid, sig])
      if (fail) throw Object.assign(new Error('no such process group'), { code: 'ESRCH' })
    })
    return calls
  }
  assert.deepEqual(sent({ pid: 4201, exitCode: 0, signalCode: null }), [], 'exited: no kill')
  assert.deepEqual(sent({ pid: 4202, exitCode: null, signalCode: 'SIGKILL' }), [], 'ended by a signal: no kill')
  assert.deepEqual(sent({ pid: 4203, exitCode: null, signalCode: null }), [[-4203, 'SIGKILL']], 'live: its group, once')
  assert.deepEqual(sent({ pid: 4204, exitCode: null, signalCode: null }, true), [[-4204, 'SIGKILL']], 'no fallback to the bare pid')
  assert.deepEqual(sent({ pid: undefined, exitCode: null, signalCode: null }), [], 'never started: no kill')
})

test('runSuite: CU-811 - a suite whose command exits (0 or 3) is ended by one SIGKILL to its own group while the leader is unreaped, none after; exit code and output as the command gave them', { timeout: 30_000 }, async (t) => {
  const { dir } = tempDir(t)
  const env = prepareRoot(join(dir, 'root'), { PATH: '/usr/bin:/bin' })
  const tap = 'TAP version 13\nok 1 - one\n1..1\n# tests 1\n# pass 1\n# fail 0\n'
  for (const code of [0, 3]) {
    const pgidFile = join(dir, `pgid-${code}`)
    const node = join(dir, `fake-node-${code}`)
    // the fake suite: its process group (the leader's pid), then its output, then its exit code; no stray
    writeFileSync(node, `#!/bin/sh\nps -o pgid= -p $$ > ${shQuote(pgidFile)}\nprintf '%s' ${shQuote(tap)}\necho 'a warning' >&2\nexit ${code}\n`)
    chmodSync(node, 0o755)
    const sent = []
    const kill = (pid, sig) => {
      // the leader is our child: until node reaps it, its pid still names a process (alive, or a zombie)
      let held = true
      try {
        process.kill(Math.abs(pid), 0)
      } catch {
        held = false
      }
      sent.push({ pid, sig, held })
      process.kill(pid, sig)
    }
    const suite = { name: `exits-${code}`, files: ['_tests_/exits/a.test.mjs'] }
    const result = await runSuite({ suite, cwd: dir, env, concurrency: 1, timeoutMs: 20_000, logDir: join(dir, 'logs'), node, closeGraceMs: 20_000, kill })
    assert.equal(result.exit, code, `exit ${code}: the command's own exit code`)
    assert.equal(result.timed_out, false)
    assert.deepEqual([result.tests, result.pass, result.fail], [1, 1, 0])
    assert.ok(result.wall_s < 10, `ended when its output closed, not after the grace (${result.wall_s} s)`)
    assert.equal(readFileSync(join(dir, 'logs', `exits-${code}.tap`), 'utf8'), tap)
    assert.equal(readFileSync(join(dir, 'logs', `exits-${code}.err`), 'utf8'), 'a warning\n')
    const pgid = Number(readFileSync(pgidFile, 'utf8').trim())
    assert.ok(Number.isInteger(pgid) && pgid > 1, 'the fake suite wrote its process group')
    assert.deepEqual(sent, [{ pid: -pgid, sig: 'SIGKILL', held: true }], `exit ${code}: one SIGKILL to its own group, its leader unreaped`)
    // the leader's exit comes after that kill; nothing is sent once it has been reaped
    await sleep(500)
    assert.equal(sent.length, 1, `exit ${code}: no signal after the leader's exit`)
  }
})

test('runSuite: CU-811 - the suite\'s group leader (a shell) adds nothing to the suite\'s environment', { timeout: 30_000 }, async (t) => {
  const { dir } = tempDir(t)
  const env = prepareRoot(join(dir, 'root'), { PATH: `${dirname(process.execPath)}:/usr/bin:/bin`, LANG: 'C' })
  // a node fake (no shell of its own): it prints the names of the variables it sees
  const node = join(dir, 'fake-node')
  writeFileSync(node, '#!/usr/bin/env node\nconsole.log(JSON.stringify(Object.keys(process.env).sort()))\n')
  chmodSync(node, 0o755)
  const suite = { name: 'env-suite', files: ['_tests_/env-suite/a.test.mjs'] }
  const result = await runSuite({ suite, cwd: dir, env, concurrency: 1, timeoutMs: 20_000, logDir: join(dir, 'logs'), node })
  assert.equal(result.exit, 0, readFileSync(join(dir, 'logs', 'env-suite.err'), 'utf8'))
  // macOS itself adds __CF_USER_TEXT_ENCODING to every process it starts
  const seen = JSON.parse(readFileSync(join(dir, 'logs', 'env-suite.tap'), 'utf8')).filter((k) => !k.startsWith('__CF_'))
  assert.deepEqual(seen, Object.keys(env).sort(), 'exactly the runner\'s environment: no _, PWD, OLDPWD or SHLVL')
})

test('runSuite: CU-811 - a stop during the grace (killActive, what SIGINT, SIGTERM and SIGHUP run first) kills a stray left in the suite\'s group', { timeout: 30_000 }, async (t) => {
  const { dir, mark } = tempDir(t)
  const cmdMark = join(dir, 'command.pid')
  // the command starts a stray (sleep 30, holding the output), writes its own pid and exits 0 at once
  const node = fakeNode(dir, mark, `echo $$ > ${shQuote(cmdMark)}\nexit 0`)
  const env = prepareRoot(join(dir, 'root'), { PATH: '/usr/bin:/bin' })
  const suite = { name: 'grace-suite', files: ['_tests_/grace-suite/a.test.mjs'] }
  const running = runSuite({ suite, cwd: dir, env, concurrency: 1, timeoutMs: 30_000, logDir: join(dir, 'logs'), node, closeGraceMs: 20_000 })
  const proc = { ended: false }
  running.then(() => {
    proc.ended = true
  })
  const stray = await waitForMark(mark, proc)
  assert.ok(stray, 'the fake suite started its stray')
  const command = await waitForMark(cmdMark, proc)
  assert.ok(command && await gone(command), 'the command itself has exited')
  await sleep(300)
  assert.equal(alive(stray), true, 'the stray outlives the command, holding the output, within the 20 s grace')
  killActive()
  const result = await running
  assert.equal(await gone(stray), true, 'the stop killed the stray with the suite\'s group')
  assert.equal(result.exit, 0, 'the command had reported its exit before the stop: the stop came in the grace')
  assert.equal(result.timed_out, false)
  assert.ok(result.wall_s < 10, `ended by the stop, not by the grace (${result.wall_s} s)`)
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

test('SIGHUP: a Mac fallback run stopped by SIGHUP kills its suites\' process group, removes its temporary folder and exits 129 (128 + the signal, as run.sh)', { timeout: 60_000 }, async (t) => {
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
  assert.deepEqual({ code, signal }, { code: 129, signal: null }, runner.output)
  assert.equal(await gone(pid), true, 'the suite\'s grandchild is killed with its process group')
  assert.equal(existsSync(outFile), false, 'a stopped run writes no record')
  assert.deepEqual(readdirSync(macTmp), [], 'the stop removed the fallback\'s temporary folder')
})

test('CU-811 - SIGINT and SIGTERM to the runner stop a run on the node: exit 130 and 143 (128 + the signal, as run.sh), its suite\'s process group killed, no record', { timeout: 90_000 }, async (t) => {
  if (missing.length) {
    t.skip(`needs ${missing.join(' and ')} on PATH`)
    return
  }
  const fx = makeFixture(t, { suite: { 'a.test.mjs': HOLDING } })
  const out = join(fx.dir, 'pack')
  const packed = fx.pack(out)
  assert.equal(packed.status, 0, packed.out)
  const meta = JSON.parse(readFileSync(join(out, 'PACK.json'), 'utf8'))
  for (const [i, [sig, expected]] of [['SIGINT', 130], ['SIGTERM', 143]].entries()) {
    // what run.sh does before it calls run: the packed tree unpacked into a fresh run root
    const root = join(fx.dir, `root-${i}`)
    mkdirSync(join(root, 'tree'), { recursive: true })
    const untar = spawnSync('tar', ['-C', join(root, 'tree'), '-xf', join(out, 'tree.tar')], { encoding: 'utf8', timeout: 30_000 })
    assert.equal(untar.status, 0, `${sig}: tar: ${untar.stderr}`)
    const mark = join(fx.dir, `grandchild-run-${i}.pid`)
    // the runner alone gets the signal (its suite leads a process group of its own), sent once the suite has written
    // its grandchild's pid
    const runner = start(process.execPath, [RUNNER, 'run', '--pack', out, '--root', root, '--node-sha256', meta.node.sha256], {
      env: cleanEnv({ NODE_RUNNER_TEST_MARK: mark, NODE_RUNNER_JOBS: '1' }),
    })
    fx.onCleanup(() => {
      if (!runner.ended) runner.child.kill('SIGKILL')
      reap(pidIn(mark))
    })
    const pid = await waitForMark(mark, runner)
    assert.ok(pid, `${sig}: the suite did not start its grandchild: ${runner.output}`)
    assert.equal(alive(pid), true, `${sig}: the grandchild runs before the signal`)
    runner.child.kill(sig)
    const { code, signal } = await runner.exited
    assert.deepEqual({ code, signal }, { code: expected, signal: null }, `${sig}: ${runner.output}`)
    assert.equal(await gone(pid), true, `${sig}: the suite's grandchild is killed with its process group`)
    assert.equal(existsSync(join(out, 'record.json')), false, `${sig}: a stopped run writes no record`)
  }
})

test('CU-811 - --timeout-s end to end: run.sh with NODE_RUNNER_TIMEOUT_S stops a suite that runs too long and kills its process group; the run exits 1 with the suite timed out and accept refuses the record (1)', { timeout: 90_000 }, async (t) => {
  if (missing.length) {
    t.skip(`needs ${missing.join(' and ')} on PATH`)
    return
  }
  // HOLDING waits 60 s; run.sh passes NODE_RUNNER_TIMEOUT_S=5 to the runner as --timeout-s 5
  const fx = makeFixture(t, { suite: { 'a.test.mjs': HOLDING } })
  const out = join(fx.dir, 'pack')
  const packed = fx.pack(out)
  assert.equal(packed.status, 0, packed.out)
  const mark = join(fx.dir, 'grandchild.pid')
  const sh = start('/bin/sh', [join(out, 'run.sh'), out], {
    detached: true,
    env: { PATH: '/usr/bin:/bin', HOME: fx.home, NODE_RUNNER_TMP: fx.roots, NODE_RUNNER_TEST_MARK: mark, NODE_RUNNER_TIMEOUT_S: '5' },
  })
  fx.onCleanup(() => {
    if (!sh.ended) reapGroup(sh.child.pid)
    reap(pidIn(mark))
  })
  const pid = await waitForMark(mark, sh)
  assert.ok(pid, `the suite did not start its grandchild before its timeout: ${sh.output}`)
  const { code, signal } = await sh.exited
  assert.deepEqual({ code, signal }, { code: 1, signal: null }, sh.output)
  assert.match(sh.output, /^agent-core no result \(timed out\), [\d.]+ s$/m, 'the progress line of a timed-out suite')
  assert.match(sh.output, /^node-runner: host \S+ cores \d+ jobs \d+ suites 1 failed 1 wall \d+ s$/m)
  const record = JSON.parse(readFileSync(join(out, 'record.json'), 'utf8'))
  const [s] = record.suites
  assert.deepEqual([s.timed_out, s.exit, s.tests], [true, null, null], 'killed by the timeout: no exit code, no summary')
  // the suite would run 60 s: under 15 s is the 5 s timeout, not its own end
  assert.ok(s.wall_s >= 4.5 && s.wall_s < 15, `killed at the timeout, not before or long after (${s.wall_s} s)`)
  assert.equal(await gone(pid), true, 'the suite\'s grandchild is killed with its process group')
  assert.deepEqual(readdirSync(fx.roots), [], 'the fresh folder is removed')
  const accepted = fx.runner(['accept', '--pack', out, '--record', join(out, 'record.json'), '--repo', fx.repo, '--sha', fx.sha1])
  assert.equal(accepted.status, 1, accepted.out)
  assert.match(accepted.stderr, /^refused: 1 suite\(s\) did not pass: agent-core no result \(timed out\)$/m)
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
