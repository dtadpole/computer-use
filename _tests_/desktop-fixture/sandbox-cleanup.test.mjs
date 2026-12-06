// CU-674: launchFixture() made a /tmp/cu-fixture-sandbox-XXXXXX folder for every launch that passed no sandbox and never
// removed it - 3,762 of them under /tmp on 23 Nov 03:37Z, loading fseventsd and the daily tmp cleanup. A sandbox the
// launch made now goes when the fixture is closed (or fails to say hello); a caller's own sandbox is never touched.
// A stand-in speaks the fixture's JSON lines and the launch lock is answered by a stub, so no CU Fixture starts here.
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { launchFixture } from '../../_tools_/desktop-fixture/client.mjs'

const dir = mkdtempSync(join(tmpdir(), 'cu-sandbox-cleanup-'))
after(() => rmSync(dir, { recursive: true, force: true }))

/**
 * A stand-in fixture. It notes the --sandbox it was given in SANDBOX_NOTE, then: HELLO=exit leaves at once without a
 * word, HELLO=answer (the default) answers hello, CRASH_AFTER_HELLO=1 exits 100 ms after answering, and quit exits.
 */
const standIn = join(dir, 'stand-in.mjs')
writeFileSync(standIn, `import { writeFileSync } from 'node:fs'
import { createInterface } from 'node:readline'
const sandbox = process.argv[process.argv.indexOf('--sandbox') + 1]
if (process.env.SANDBOX_NOTE) writeFileSync(process.env.SANDBOX_NOTE, sandbox)
if (process.env.HELLO === 'exit') process.exit(2)
createInterface({ input: process.stdin }).on('line', (line) => {
  const { id, method } = JSON.parse(line)
  const answer = (result) => process.stdout.write(JSON.stringify({ id, result }) + '\\n')
  if (method === 'hello') {
    answer({ app: 'stand-in' })
    if (process.env.CRASH_AFTER_HELLO === '1') setTimeout(() => process.exit(3), 100)
    return
  }
  if (method === 'quit') { answer({}); return process.exit(0) }
  answer({ windows: [] })
})
`)

const OWN = /^\/tmp\/cu-fixture-sandbox-[A-Za-z0-9]{6}$/
let notes = 0

async function launch(env = {}, options = {}) {
  const keys = ['HELLO', 'CRASH_AFTER_HELLO', 'SANDBOX_NOTE']
  const note = join(dir, `note-${++notes}`)
  for (const key of keys) delete process.env[key]
  for (const [key, value] of Object.entries({ ...env, SANDBOX_NOTE: note })) process.env[key] = value
  try {
    return { note, fixture: await launchFixture('unused', { lockCheck: () => ({ ok: true }), spawnArgs: [process.execPath, standIn], timeoutMs: 5000, ...options }) }
  } finally {
    for (const key of keys) delete process.env[key]
  }
}

test('CU-674: a sandbox the launch made is removed when the fixture is closed', async () => {
  const { fixture } = await launch()
  assert.match(fixture.sandbox, OWN)
  assert.ok(existsSync(fixture.sandbox), 'it exists while the fixture runs')
  writeFileSync(join(fixture.sandbox, 'report.txt'), 'written by a task')
  await fixture.close()
  assert.equal(existsSync(fixture.sandbox), false, 'gone after close, files and all')
})

test('CU-674: a caller\'s own sandbox is kept - also one named like the launch\'s own (the desktop-fixture verifier removes its own)', async () => {
  const mine = mkdtempSync(join(dir, 'sandbox-'))
  const named = mkdtempSync('/tmp/cu-fixture-sandbox-')
  try {
    for (const sandbox of [mine, named]) {
      const { fixture } = await launch({}, { sandbox })
      assert.equal(fixture.sandbox, sandbox)
      await fixture.close()
      assert.ok(existsSync(sandbox), `${sandbox} stays: the caller owns it`)
    }
  } finally {
    rmSync(named, { recursive: true, force: true })
  }
})

test('CU-674: a fixture that never says hello is stopped, and the sandbox made for it goes with it', async () => {
  const started = Date.now()
  let note
  await assert.rejects(async () => {
    const launched = launch({ HELLO: 'exit' }, { timeoutMs: 1500 })
    note = join(dir, `note-${notes}`)
    await launched
  }, /fixture hello got no answer within 1500 ms/)
  assert.ok(Date.now() - started < 15_000, 'it gave up at its bound')
  const sandbox = readFileSync(note, 'utf8')
  assert.match(sandbox, OWN)
  assert.equal(existsSync(sandbox), false, 'the failed launch left nothing in /tmp')
})

test('CU-674: an app that died before close still has its sandbox removed by close', async () => {
  const { fixture } = await launch({ CRASH_AFTER_HELLO: '1' })
  await fixture.exited
  assert.ok(existsSync(fixture.sandbox), 'nothing removes it behind the caller\'s back')
  await fixture.close()
  assert.equal(existsSync(fixture.sandbox), false)
})
