// node-runner's pure parts (CU-811): job count, suite plan, TAP summary, summary line, the redacted quote (no
// 'N of N' for a suite that did not pass), accepting a record, each way a record is refused (an empty run too) and a
// failed suite refusing it, the pack's hygiene scans and the suites' allowlisted environment.
import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  ALLOWED_ENV, DEFAULT_SUITES, MAC_LABEL, MAC_ONLY_SUITES, PACK_SCHEMA, RECORD_SCHEMA, acceptRecord, duration, envAllowed,
  failedSuites, jobsFor, launchesFixtureApp, parseTap, planSuites, progressLine, quote, scanTarEntries, scanText, scrubEnv,
  suiteFailed, summaryLine,
} from '../../_tools_/node-runner/lib.mjs'

const SHA = '1'.repeat(40)
const TREE = '2'.repeat(40)
const PACK_SHA = '3'.repeat(64)
const HOST = ['zz', 'distinctive', 'host', 'qq'].join('-')

const pack = (over = {}) => ({
  schema: PACK_SCHEMA, sha: SHA, tree: TREE, suites: [{ name: 'agent-core', files: ['_tests_/agent-core/a.test.mjs'] }],
  tree_tar_sha256: '4'.repeat(64), node: { version: '24.19.0', arch: 'linux-x64', file: 'node.tar.gz', sha256: '5'.repeat(64) }, ...over,
})
const suite = (over = {}) => ({ name: 'agent-core', files: 1, tests: 2582, pass: 2582, fail: 0, skipped: 0, exit: 0, timed_out: false, wall_s: 120.4, ...over })
const nodeRecord = (over = {}) => ({
  schema: RECORD_SCHEMA, kind: 'node', sha: SHA, tree: TREE, pack_sha256: PACK_SHA, suites: [suite()],
  node: { host: HOST, cores: 16, jobs: 4, platform: 'linux', arch: 'x64', node_version: 'v24.19.0', wall_s: 130.2, tree: TREE, pack_sha256: PACK_SHA },
  ...over,
})
const macRecord = (over = {}) => ({
  schema: RECORD_SCHEMA, kind: 'mac', sha: SHA, tree: TREE, suites: [suite()],
  mac: { label: MAC_LABEL, cores: 10, jobs: 2, wall_s: 243, node_version: 'v24.19.0' }, ...over,
})
const accept = (record, extra = {}) => acceptRecord({ pack: pack(), packSha256: PACK_SHA, record, expectSha: SHA, expectTree: TREE, ...extra })
/** 'N of N': never in the quote of a suite that did not pass. */
const CLEAN_N_OF_N = /\b(\d+) of \1\b/

test('jobsFor: a job per 4 cores, at least 1, at most 24', () => {
  assert.equal(jobsFor(1), 1)
  assert.equal(jobsFor(4), 1)
  assert.equal(jobsFor(7), 1)
  assert.equal(jobsFor(8), 2)
  assert.equal(jobsFor(16), 4)
  assert.equal(jobsFor(96), 24)
  assert.equal(jobsFor(200), 24)
  assert.equal(jobsFor(0), 1)
  assert.equal(jobsFor(Number.NaN), 1)
})

test('planSuites: the tracked test files of each named suite, sorted; unknown, empty and Mac-only suites refused', () => {
  const tracked = [
    '_tests_/agent-core/b.test.mjs', '_tests_/agent-core/a.test.mjs', '_tests_/agent-core/helper.mjs', '_tests_/agent-core/INDEX.md',
    '_tests_/agent-core/deeper/c.test.mjs', '_tests_/fixture-shapes/shapes.mjs', '_tests_/fixture-site/x.test.mjs',
    '_tests_/macos-helper/helper.test.mjs', '_tests_/live-view/server.test.mjs', '_tools_/agent-core/loop.mjs',
  ]
  assert.deepEqual(planSuites(tracked, ['agent-core']), [{ name: 'agent-core', files: ['_tests_/agent-core/a.test.mjs', '_tests_/agent-core/b.test.mjs'] }])
  assert.deepEqual(planSuites(tracked, ['agent-core', 'fixture-site', 'agent-core']).map((s) => s.name), ['agent-core', 'fixture-site'])
  assert.deepEqual([...DEFAULT_SUITES], ['agent-core'])
  assert.throws(() => planSuites(tracked, ['no-such-suite']), /unknown suite no-such-suite/)
  assert.throws(() => planSuites(tracked, ['fixture-shapes']), /suite fixture-shapes is empty/)
  for (const name of ['macos-helper', 'live-view', 'desktop-suite', 'chrome-browser']) {
    assert.ok(MAC_ONLY_SUITES.includes(name))
    assert.throws(() => planSuites(tracked, [name]), new RegExp(`suite ${name} is Mac-only`))
  }
  assert.throws(() => planSuites(tracked, []), /no suite named/)
  assert.throws(() => planSuites(tracked, ['../agent-core']), /is not a suite name/)
  assert.throws(() => planSuites(tracked, ['agent-core'], ['_tests_/agent-core/b.test.mjs']), /Mac-only file\(s\) that launch CU Fixture/)
})

test('launchesFixtureApp: an import of desktop-fixture build or client counts, a mention in a string does not', () => {
  // the module paths are joined at runtime so that this file's own source never reads as one that launches CU Fixture
  const client = ['desktop-fixture', 'client.mjs'].join('/')
  const build = ['desktop-fixture', 'build.mjs'].join('/')
  assert.equal(launchesFixtureApp(`import { launchFixture } from '../../_tools_/${client}'\n`), true)
  assert.equal(launchesFixtureApp(`const m = await import('../../_tools_/${build}')\n`), true)
  assert.equal(launchesFixtureApp(`const note = 'see ${build}'\n`), false)
})

test('parseTap: the closing counts of the TAP reporter; null without a summary', () => {
  const tap = [
    'TAP version 13', '# Subtest: one', 'ok 1 - one', '# tests 99', '1..3', '# tests 3', '# suites 0', '# pass 2', '# fail 1',
    '# cancelled 0', '# skipped 0', '# todo 0', '# duration_ms 41.2', '',
  ].join('\n')
  assert.deepEqual(parseTap(tap), { tests: 3, pass: 2, fail: 1, skipped: 0, todo: 0, cancelled: 0 })
  assert.deepEqual(parseTap('# tests 2\r\n# pass 2\r\n'), { tests: 2, pass: 2, fail: 0, skipped: 0, todo: 0, cancelled: 0 })
  assert.equal(parseTap('TAP version 13\nnot ok 1 - crashed\n'), null)
  assert.equal(parseTap(''), null)
  assert.equal(parseTap(undefined), null)
})

test('summaryLine: host, cores, jobs, suites, failed (fail, non-zero exit, no summary, timed out) and wall', () => {
  assert.equal(summaryLine(nodeRecord()), `node-runner: host ${HOST} cores 16 jobs 4 suites 1 failed 0 wall 130 s`)
  const mixed = nodeRecord({
    suites: [suite(), suite({ name: 'b', fail: 1, pass: 2581, exit: 1 }), suite({ name: 'c', tests: null, pass: null, fail: null, exit: 1 }),
      suite({ name: 'd', exit: null, timed_out: true }), suite({ name: 'e', exit: 1 })],
  })
  assert.equal(summaryLine(mixed), `node-runner: host ${HOST} cores 16 jobs 4 suites 5 failed 4 wall 130 s`)
  assert.equal(summaryLine(macRecord()), 'node-runner: host mac cores 10 jobs 2 suites 1 failed 0 wall 243 s')
  assert.equal(suiteFailed(suite()), false)
  assert.equal(suiteFailed(null), true)
})

test('quote: per suite pass of tests, the node kind, cores and wall - never the host name', () => {
  const q = quote(nodeRecord())
  assert.equal(q, 'agent-core 2582 of 2582 on a linux node, 16 cores, 2 min 10 s')
  assert.ok(!q.includes(HOST), 'the host name stays out of the quote')
  const two = quote(nodeRecord({ suites: [suite(), suite({ name: 'fixture-site', tests: 50, pass: 49, fail: 1, exit: 1 })] }))
  assert.equal(two, 'agent-core 2582 of 2582; fixture-site failed - exit 1, 49 passed, 1 failed, 50 tests on a linux node, 16 cores, 2 min 10 s')
  assert.ok(!two.includes(HOST))
  assert.equal(quote(nodeRecord({ suites: [suite({ tests: null, pass: null, exit: null, timed_out: true })] })),
    'agent-core no result (timed out) on a linux node, 16 cores, 2 min 10 s')
  assert.equal(quote(macRecord()), 'agent-core 2582 of 2582 on Mac (no node yet), niced, 10 cores, 4 min 3 s')
  assert.equal(duration(42), '42 s')
  assert.equal(duration(120), '2 min')
  assert.equal(duration(130.4), '2 min 10 s')
})

test('quote: a suite that did not pass never quotes N of N - it says it failed, how it exited and its counts', () => {
  const cases = [
    [suite({ pass: 2581, fail: 1, exit: 1 }), 'agent-core failed - exit 1, 2581 passed, 1 failed, 2582 tests'],
    [suite({ fail: 0, exit: 1 }), 'agent-core failed - exit 1, 2582 passed, 0 failed, 2582 tests'],
    [suite({ exit: 7 }), 'agent-core failed - exit 7, 2582 passed, 0 failed, 2582 tests'],
    [suite({ fail: 1, exit: 0 }), 'agent-core failed - exit 0, 2582 passed, 1 failed, 2582 tests'],
    [suite({ exit: null, timed_out: true }), 'agent-core failed - exit none, timed out, 2582 passed, 0 failed, 2582 tests'],
  ]
  for (const [s, part] of cases) {
    const q = quote(nodeRecord({ suites: [s] }))
    assert.equal(q, `${part} on a linux node, 16 cores, 2 min 10 s`)
    assert.doesNotMatch(q, CLEAN_N_OF_N, part)
    assert.deepEqual(failedSuites(nodeRecord({ suites: [s] })), [part])
  }
  assert.match(quote(nodeRecord()), CLEAN_N_OF_N, 'a clean suite keeps its N of N')
  assert.deepEqual(failedSuites(nodeRecord()), [])
  assert.equal(quote(macRecord({ suites: [suite({ pass: 10, tests: 12, fail: 2, exit: 1 })] })),
    'agent-core failed - exit 1, 10 passed, 2 failed, 12 tests on Mac (no node yet), niced, 10 cores, 4 min 3 s')
})

test('progressLine: a passed suite reads P of T, one that did not pass its failed form - never N of N - and the wall', () => {
  assert.equal(progressLine(suite()), 'agent-core 2582 of 2582, 120.4 s')
  const lines = [
    [suite({ pass: 2581, fail: 1, exit: 1 }), 'agent-core failed - exit 1, 2581 passed, 1 failed, 2582 tests, 120.4 s'],
    [suite({ exit: 1 }), 'agent-core failed - exit 1, 2582 passed, 0 failed, 2582 tests, 120.4 s'],
    [suite({ exit: null, timed_out: true, wall_s: 900.1 }), 'agent-core failed - exit none, timed out, 2582 passed, 0 failed, 2582 tests, 900.1 s'],
    [suite({ tests: null, pass: null, fail: null, exit: null, timed_out: true, wall_s: 900.1 }), 'agent-core no result (timed out), 900.1 s'],
  ]
  for (const [s, line] of lines) {
    assert.equal(progressLine(s), line)
    assert.doesNotMatch(progressLine(s), CLEAN_N_OF_N, line)
  }
})

test('acceptRecord: a clean record for the head, tree and pack is accepted; one with a failed suite is not, naming it', () => {
  assert.deepEqual(accept(nodeRecord()), { ok: true, reasons: [], failed: [] })
  assert.deepEqual(acceptRecord({ record: macRecord(), expectSha: SHA, expectTree: TREE }), { ok: true, reasons: [], failed: [] })
  // provenance holds, results do not: refused as failed, reasons empty (the CLI exits 1)
  const failing = nodeRecord({ suites: [suite({ pass: 2581, fail: 1, exit: 1 })] })
  assert.deepEqual(accept(failing), { ok: false, reasons: [], failed: ['agent-core failed - exit 1, 2581 passed, 1 failed, 2582 tests'] })
  assert.deepEqual(accept(nodeRecord({ suites: [suite({ exit: 1 })] })).failed, ['agent-core failed - exit 1, 2582 passed, 0 failed, 2582 tests'])
  assert.deepEqual(accept(nodeRecord({ suites: [suite({ fail: 3, pass: 2579 })] })).failed, ['agent-core failed - exit 0, 2579 passed, 3 failed, 2582 tests'])
  assert.deepEqual(accept(nodeRecord({ suites: [suite({ tests: null, pass: null, fail: null, exit: 1 })] })).failed, ['agent-core no result (exit 1)'])
  assert.deepEqual(accept(nodeRecord({ suites: [suite({ tests: null, pass: null, exit: null, timed_out: true })] })).failed,
    ['agent-core no result (timed out)'])
  const macFailing = acceptRecord({ record: macRecord({ suites: [suite({ fail: 1, pass: 2581, exit: 1 })] }), expectSha: SHA, expectTree: TREE })
  assert.deepEqual(macFailing, { ok: false, reasons: [], failed: ['agent-core failed - exit 1, 2581 passed, 1 failed, 2582 tests'] })
  // two packed suites, one failed: only that one is named
  const twoPack = pack({ suites: [{ name: 'agent-core', files: ['_tests_/agent-core/a.test.mjs'] }, { name: 'fixture-site', files: ['_tests_/fixture-site/x.test.mjs'] }] })
  const twoRuns = nodeRecord({ suites: [suite(), suite({ name: 'fixture-site', tests: 50, pass: 49, fail: 1, exit: 1 })] })
  assert.deepEqual(accept(twoRuns, { pack: twoPack }), { ok: false, reasons: [], failed: ['fixture-site failed - exit 1, 49 passed, 1 failed, 50 tests'] })
  // provenance and a failure: both reported, the provenance reasons decide (the CLI exits 2)
  const both = accept(nodeRecord({ sha: 'f'.repeat(40), suites: [suite({ pass: 2581, fail: 1, exit: 1 })] }))
  assert.equal(both.ok, false)
  assert.match(both.reasons.join('; '), /the record is for fffffffff/)
  assert.deepEqual(both.failed, ['agent-core failed - exit 1, 2581 passed, 1 failed, 2582 tests'])
})

test('acceptRecord: each tamper is refused with its reason', () => {
  const cases = [
    ['another head', nodeRecord({ sha: 'f'.repeat(40) }), /the record is for fffffffff/],
    ['another tree', nodeRecord({ tree: 'e'.repeat(40) }), /the record tested tree eeeeeeeee/],
    ['another pack', nodeRecord({ pack_sha256: 'd'.repeat(64) }), /the record answers another pack/],
    ['no node block', nodeRecord({ node: undefined }), /the record has no node block/],
    ['a node block without its host', nodeRecord({ node: { ...nodeRecord().node, host: '' } }), /no node block \(missing host\)/],
    ['a node block for another tree', nodeRecord({ node: { ...nodeRecord().node, tree: 'c'.repeat(40) } }), /the node block names tree/],
    ['a node block without its node version', nodeRecord({ node: { ...nodeRecord().node, node_version: undefined } }), /no node block \(missing node_version\)/],
    ['a run on another node version', nodeRecord({ node: { ...nodeRecord().node, node_version: 'v20.0.0' } }), /the record ran node v20\.0\.0, the pack pins v24\.19\.0/],
    ['a packed suite with no run', nodeRecord({ suites: [] }), /lacks a run for 1 packed suite\(s\): agent-core/],
    ['a run of a suite not packed', nodeRecord({ suites: [suite(), suite({ name: 'extra-suite' })] }), /not hold: extra-suite/],
    ['no suite list', nodeRecord({ suites: undefined }), /no suite list/],
    ['another schema', nodeRecord({ schema: 'other' }), /is not cu-node-runner\/record@1/],
  ]
  for (const [what, record, reason] of cases) {
    const verdict = accept(record)
    assert.equal(verdict.ok, false, what)
    assert.match(verdict.reasons.join('; '), reason, what)
  }
  assert.match(accept(nodeRecord(), { pack: pack({ sha: 'b'.repeat(40) }) }).reasons.join('; '), /the pack is for bbbbbbbbb/)
  assert.match(accept(nodeRecord(), { pack: pack({ tree: 'a'.repeat(40) }) }).reasons.join('; '), /the pack holds tree aaaaaaaaa/)
  assert.match(accept(nodeRecord(), { pack: null }).reasons.join('; '), /accepted only with the pack/)
  assert.match(accept(nodeRecord(), { packSha256: '9'.repeat(64) }).reasons.join('; '), /answers another pack/)
  const noMac = acceptRecord({ record: macRecord({ mac: undefined }), expectSha: SHA, expectTree: TREE })
  assert.equal(noMac.ok, false)
  assert.match(noMac.reasons.join('; '), /no mac block/)
  assert.equal(acceptRecord({ record: null, expectSha: SHA, expectTree: TREE }).ok, false)
})

test('acceptRecord: CU-811 - a run whose tests were all skipped or todo is refused as an empty run; one passing test anywhere, or a failure, keeps the old verdict', () => {
  const noPass = 'the record passes 0 tests (every test skipped or todo): an empty run is not accepted'
  const macAccept = (record) => acceptRecord({ record, expectSha: SHA, expectTree: TREE })
  const skippedAll = suite({ tests: 3, pass: 0, skipped: 2, todo: 1 })
  assert.equal(suiteFailed(skippedAll), false)
  assert.deepEqual(accept(nodeRecord({ suites: [skippedAll] })), { ok: false, reasons: [noPass], failed: [] })
  assert.deepEqual(macAccept(macRecord({ suites: [skippedAll] })), { ok: false, reasons: [noPass], failed: [] })
  const twoPack = pack({ suites: [{ name: 'agent-core', files: ['_tests_/agent-core/a.test.mjs'] }, { name: 'fixture-site', files: ['_tests_/fixture-site/x.test.mjs'] }] })
  // the total counts: an all-skipped suite beside one that passed tests is accepted as before
  assert.deepEqual(accept(nodeRecord({ suites: [skippedAll, suite({ name: 'fixture-site', tests: 4, pass: 4 })] }), { pack: twoPack }), { ok: true, reasons: [], failed: [] })
  // a suite that failed with 0 passing is refused as failed (the CLI exits 1), not as an empty run
  const failedNone = suite({ tests: 2, pass: 0, fail: 2, exit: 1 })
  const verdict = accept(nodeRecord({ suites: [failedNone] }))
  assert.deepEqual([verdict.ok, verdict.reasons, verdict.failed.length], [false, [], 1])
})

test('acceptRecord: CU-811 - an empty run is refused (no suite, or 0 tests counted in all); a record that ran tests is still accepted', () => {
  const noSuite = 'the record runs no suite: an empty run is not accepted'
  const noTests = 'the record counts 0 tests: an empty run is not accepted'
  const macAccept = (record) => acceptRecord({ record, expectSha: SHA, expectTree: TREE })
  // no suite: a mac record (no pack names its suites) and a node record whose pack holds none either
  assert.deepEqual(macAccept(macRecord({ suites: [] })), { ok: false, reasons: [noSuite], failed: [] })
  assert.deepEqual(accept(nodeRecord({ suites: [] }), { pack: pack({ suites: [] }) }), { ok: false, reasons: [noSuite], failed: [] })
  assert.deepEqual(macAccept(macRecord({ suites: [null, 'agent-core'] })).reasons, [noSuite], 'entries that are not suites count for none')
  const packedNoRun = accept(nodeRecord({ suites: [] }))
  assert.ok(packedNoRun.reasons.includes(noSuite), 'beside the packed suite with no run')
  assert.match(packedNoRun.reasons.join('; '), /lacks a run for 1 packed suite\(s\): agent-core/)
  // 0 tests: a suite that printed its summary, exited 0 and counted nothing has not failed on its own, yet proves nothing
  const zero = suite({ tests: 0, pass: 0 })
  assert.equal(suiteFailed(zero), false)
  assert.deepEqual(accept(nodeRecord({ suites: [zero] })), { ok: false, reasons: [noTests], failed: [] })
  assert.deepEqual(macAccept(macRecord({ suites: [zero] })), { ok: false, reasons: [noTests], failed: [] })
  const twoPack = pack({ suites: [{ name: 'agent-core', files: ['_tests_/agent-core/a.test.mjs'] }, { name: 'fixture-site', files: ['_tests_/fixture-site/x.test.mjs'] }] })
  const zeroSite = suite({ name: 'fixture-site', tests: 0, pass: 0 })
  assert.deepEqual(accept(nodeRecord({ suites: [zero, zeroSite] }), { pack: twoPack }), { ok: false, reasons: [noTests], failed: [] })
  // a suite with no summary has failed already: refused as failed (the CLI exits 1), not as an empty run
  assert.deepEqual(accept(nodeRecord({ suites: [suite({ tests: null, pass: null, fail: null, exit: 1 })] })),
    { ok: false, reasons: [], failed: ['agent-core no result (exit 1)'] })
  // a record that ran tests is accepted as before: the total counts, so a suite of 0 beside one that ran tests passes
  assert.deepEqual(accept(nodeRecord()), { ok: true, reasons: [], failed: [] })
  assert.deepEqual(macAccept(macRecord()), { ok: true, reasons: [], failed: [] })
  assert.deepEqual(accept(nodeRecord({ suites: [suite({ tests: 1, pass: 1 })] })), { ok: true, reasons: [], failed: [] })
  const oneRan = nodeRecord({ suites: [zero, suite({ name: 'fixture-site', tests: 50, pass: 50 })] })
  assert.deepEqual(accept(oneRan, { pack: twoPack }), { ok: true, reasons: [], failed: [] })
})

test('scanTarEntries: git metadata, absolute paths, .. segments and local configuration are problems', () => {
  assert.deepEqual(scanTarEntries(['_tools_/', '_tools_/x.mjs', '.gitignore', '.gitattributes', 'a/b.env.mjs']), [])
  for (const [entry, reason] of [
    ['.git', /git metadata/], ['.git/config', /git metadata/], ['sub/.git/HEAD', /git metadata/], ['sub/.git', /git metadata/],
    ['/etc/passwd', /absolute path/], ['../escape', /'\.\.' segment/], ['a/../../b', /'\.\.' segment/],
    ['.env', /local configuration/], ['app/.env.local', /local configuration/], ['.npmrc', /local configuration/],
    ['x/.config/computer-use/config.json', /local configuration/], ['.ssh/known_hosts', /local configuration/],
  ]) {
    const problems = scanTarEntries([entry])
    assert.equal(problems.length >= 1, true, entry)
    assert.match(problems.join('; '), reason, entry)
  }
})

test('scanText: the home folder path is a problem; a missing or one-character home checks nothing', () => {
  const home = ['', 'h', 'example-user'].join('/')
  assert.equal(scanText(`{"path":"${home}/x"}`, home).length, 1)
  assert.deepEqual(scanText('{"sha":"abc"}', home), [])
  assert.deepEqual(scanText('anything /', '/'), [])
  assert.deepEqual(scanText('anything', ''), [])
  assert.deepEqual(scanText('anything', undefined), [])
})

test('scrubEnv: an allowlist - only PATH, HOME, LANG, LC_*, TZ, TMPDIR, TERM, CI, NO_COLOR, FORCE_COLOR and NODE_RUNNER_* pass; HOME, CU_HOME, TMPDIR under the root', () => {
  const root = ['', 'r', 'run-root'].join('/')
  // names and secret-shaped values built from fragments: credentials whatever their name, local config, runner steering
  const dropped = [
    ['GH_', 'TOK', 'EN'], ['MY_', 'API_', 'KEY'], ['AWS_', 'REGION'], ['SESSION_', 'COOK', 'IE'], ['DB_', 'PASS', 'WORD'],
    ['APP_', 'SEC', 'RET'], ['OPENAI_', 'BASE'], ['ANTHROPIC_', 'MODEL'], ['LINEAR_', 'TEAM'], ['GITHUB_', 'ACTOR'], ['SSH_', 'AUTH_SOCK'],
    ['SIGNING_', 'KEY'], ['OMP_NUM_', 'THREADS'], ['ARTILLERY_', 'CONTEXT'], ['NODE_', 'OPTIONS'], ['NODE_TEST_', 'CONTEXT'],
    ['CU_', 'CONFIG'], ['XDG_', 'CONFIG_HOME'], ['GIT_', 'DIR'], ['GIT_', 'INDEX_FILE'], ['NODE_', 'PATH'],
    ['SERVICE_', 'CREDEN', 'TIALS'], ['UPSTREAM_', 'AU', 'TH'], ['DATABASE_', 'URL'], ['REDIS_', 'URL'], ['USER'], ['SHELL'],
    ['NPM_CONFIG_', 'REGISTRY'], ['NODE_RUNNERX'], ['XLC_ALL'], ['MY_NODE_RUNNER_', 'JOBS'],
  ].map((parts) => parts.join(''))
  const secretShaped = ['scheme', '://', 'user', ':', 'fake', '@', 'db.example.invalid', '/app'].join('')
  const kept = {
    PATH: '/x/bin:/usr/bin:/bin', LANG: 'C', LC_ALL: 'C', LC_CTYPE: 'C', TZ: 'UTC', TERM: 'dumb', CI: '1', NO_COLOR: '1',
    FORCE_COLOR: '0', NODE_RUNNER_JOBS: '4', NODE_RUNNER_TIMEOUT_S: '900',
  }
  const env = { ...kept, HOME: '/elsewhere', CU_HOME: '/elsewhere/cu', TMPDIR: '/elsewhere/tmp' }
  for (const name of dropped) env[name] = secretShaped
  const out = scrubEnv(env, root)
  for (const name of dropped) assert.equal(Object.hasOwn(out, name), false, name)
  assert.ok(!Object.values(out).includes(secretShaped), 'no planted value reaches a suite')
  assert.deepEqual(out, { ...kept, HOME: `${root}/home`, CU_HOME: `${root}/cu-home`, TMPDIR: `${root}/tmp` })
  assert.equal(env.HOME, '/elsewhere', 'the given environment is not changed')
  assert.deepEqual([...ALLOWED_ENV].sort(), ['CI', 'FORCE_COLOR', 'HOME', 'LANG', 'NO_COLOR', 'PATH', 'TERM', 'TMPDIR', 'TZ'])
  assert.equal(envAllowed('LC_MESSAGES'), true)
  assert.equal(envAllowed('NODE_RUNNER_KEEP'), true)
  assert.equal(envAllowed('CU_HOME'), false, 'CU_HOME is set by the runner, never inherited')
  assert.throws(() => scrubEnv(env, 'relative'), /absolute root/)
})
