// child-cleanup.mjs keeps a test file from hanging on its child (Part of CU-811). Each case runs a scratch test file as its own
// process, whose child reads stdin and never answers - server.mjs under a start too slow for the wait - and reads how it ends.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath, pathToFileURL } from 'node:url'

const HELPER = pathToFileURL(join(dirname(fileURLToPath(import.meta.url)), 'child-cleanup.mjs')).href
const SILENT = 'process.stdin.resume()'
// A child deaf to both stops the after hook tries first - stdin end and SIGTERM - that says when its handlers are in place.
const STUBBORN = "process.on('SIGTERM', () => {}); process.stdin.on('end', () => {}); process.stdin.resume(); setInterval(() => {}, 1000); process.stdout.write('{\"ready\":true}\\n')"
const alive = (pid) => { try { process.kill(pid, 0); return true } catch { return false } }

/** Write `body` as a test file in a scratch folder, run it as a process bounded by `ms`, and return how it ended and its child's pid. */
function runFixture(t, body, ms) {
  const dir = mkdtempSync(join(tmpdir(), 'cu-mcp-cleanup-'))
  const pidFile = join(dir, 'child.pid')
  const file = join(dir, 'fixture.test.mjs')
  writeFileSync(file, body.replaceAll('@HELPER@', HELPER).replaceAll('@PIDFILE@', JSON.stringify(pidFile)).replaceAll('@SILENT@', JSON.stringify(SILENT)).replaceAll('@STUBBORN@', JSON.stringify(STUBBORN)))
  let pid = null
  t.after(() => {
    if (pid && alive(pid)) process.kill(pid, 'SIGKILL')
    rmSync(dir, { recursive: true, force: true })
  })
  const run = spawnSync(process.execPath, [file], { encoding: 'utf8', timeout: ms, killSignal: 'SIGKILL' })
  pid = existsSync(pidFile) ? Number(readFileSync(pidFile, 'utf8')) : null
  assert.ok(pid > 0, `the fixture spawned its child; stderr: ${String(run.stderr).slice(-500)}`)
  return { ...run, pid }
}

test('an owned child that never answers: the failed wait is named, the file ends, the child is gone', { timeout: 40_000 }, (t) => {
  const run = runFixture(t, `
import { writeFileSync } from 'node:fs'
import { test } from 'node:test'
import { ownedChild } from '@HELPER@'
test('a child that never answers', { timeout: 10_000 }, async (t) => {
  const server = ownedChild(t, process.execPath, ['-e', @SILENT@])
  writeFileSync(@PIDFILE@, String(server.child.pid))
  await server.jsonLines(2, 300)
})
`, 30_000)
  assert.equal(run.signal, null, 'the file ended by itself, not at the bound')
  assert.equal(run.status, 1)
  assert.match(run.stdout, /2 stdout lines not seen within 300 ms \(0 seen\)/)
  assert.ok(!alive(run.pid), 'no child is left')
})

test('an owned child at a test timeout: the after hook stops it and the file ends', { timeout: 40_000 }, (t) => {
  const run = runFixture(t, `
import { writeFileSync } from 'node:fs'
import { test } from 'node:test'
import { ownedChild } from '@HELPER@'
test('a test that times out on its child', { timeout: 500 }, async (t) => {
  const server = ownedChild(t, process.execPath, ['-e', @SILENT@])
  writeFileSync(@PIDFILE@, String(server.child.pid))
  await server.exit(60_000)
})
`, 30_000)
  assert.equal(run.signal, null, 'the file ended by itself, not at the bound')
  assert.equal(run.status, 1)
  assert.match(run.stdout, /timed out after 500ms/)
  assert.ok(!alive(run.pid), 'no child is left')
})

test('an owned child deaf to stdin end and SIGTERM: the SIGKILL fallback stops it and the file ends', { timeout: 40_000 }, (t) => {
  const run = runFixture(t, `
import { writeFileSync } from 'node:fs'
import { test } from 'node:test'
import { ownedChild } from '@HELPER@'
test('a child that ignores stdin end and SIGTERM', { timeout: 10_000 }, async (t) => {
  const server = ownedChild(t, process.execPath, ['-e', @STUBBORN@], {}, { killAfterMs: 300 })
  writeFileSync(@PIDFILE@, String(server.child.pid))
  await server.jsonLines(1, 10_000)
  await server.jsonLines(2, 300)
})
`, 30_000)
  assert.equal(run.signal, null, 'the file ended by itself, not at the bound')
  assert.equal(run.status, 1)
  assert.match(run.stdout, /2 stdout lines not seen within 300 ms \(1 seen\)/, 'the child was ready - its handlers in place - before the stop')
  assert.ok(!alive(run.pid), 'no child is left')
})

test('the unowned pattern the fix replaces still hangs its file (the case above discriminates)', { timeout: 40_000 }, (t) => {
  const run = runFixture(t, `
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { test } from 'node:test'
test('an unowned child, the old wait', async () => {
  const child = spawn(process.execPath, ['-e', @SILENT@], { stdio: ['pipe', 'pipe', 'pipe'] })
  writeFileSync(@PIDFILE@, String(child.pid))
  let out = ''
  child.stdout.on('data', (chunk) => { out += chunk })
  for (let i = 0; i < 15 && out.split('\\n').filter(Boolean).length < 2; i += 1) await new Promise((resolve) => setTimeout(resolve, 20))
  assert.ok(out.split('\\n').filter(Boolean)[1], 'no second reply')
  child.stdin.end()
})
`, 5_000)
  assert.equal(run.signal, 'SIGKILL', 'the file was still running at the 5 s bound')
})
