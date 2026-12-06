// node-runner's pure parts (CU-811, phase 1): which suites may leave the Mac, the job count, the suite plan, reading
// node --test's TAP summary, the summary line and the redacted quote, accepting a record, the pack's hygiene scans and
// the children's environment. node-runner.mjs does the side effects (git, tar, child processes, files). Nothing here
// runs at import.
import { join } from 'node:path'

export const PACK_SCHEMA = 'cu-node-runner/pack@1'
export const RECORD_SCHEMA = 'cu-node-runner/record@1'
/** What a Mac fallback record and its quote call the host: never its name. */
export const MAC_LABEL = 'Mac (no node yet)'

/**
 * Suites that need macOS, a browser, CUHelper or CU Fixture (a macOS app): they stay on the Mac, in its window.
 * macos-helper and desktop-suite start CUHelper and CU Fixture (the nightly's locked suites); desktop-fixture,
 * desktop-checks and live-view hold files that launch CU Fixture; macos-desktop runs lsof and codesign; chrome-browser
 * is the browser environment's suite.
 */
export const MAC_ONLY_SUITES = Object.freeze([
  'macos-desktop', 'macos-helper', 'desktop-fixture', 'desktop-suite', 'desktop-checks', 'chrome-browser', 'live-view',
])
/** What a pack holds when no --suite is named. */
export const DEFAULT_SUITES = Object.freeze(['agent-core'])

/**
 * A test file that imports desktop-fixture's build or client module builds or launches CU Fixture (the nightly's CU-304
 * rule, by import statement, never by a mention in a string or comment): Mac-only whatever its suite.
 */
export const FIXTURE_APP_IMPORT = /^\s*(?:import\b[^'"\n]*|\}\s*)from\s+['"][^'"\n]*desktop-fixture\/(?:build|client)\.mjs['"]|\bimport\(\s*['"][^'"\n]*desktop-fixture\/(?:build|client)\.mjs['"]/m

/** Does this test file's source build or launch CU Fixture? */
export function launchesFixtureApp(source) {
  return FIXTURE_APP_IMPORT.test(String(source))
}

/** Test files side by side on a host: one per 4 cores, at least 1, at most 24 (the test node's rule). */
export function jobsFor(cores) {
  const n = Math.floor(Number(cores) / 4)
  if (!Number.isFinite(n)) return 1
  return Math.min(24, Math.max(1, n))
}

export const SUITE_NAME = /^[a-z0-9][a-z0-9-]*$/
const TEST_SUFFIX = '.test.mjs'

/** Is `path` a test file directly in `_tests_/<name>/` (`_tests_/<name>/<base>.test.mjs`, no deeper folder)? */
export function isSuiteFile(path, name) {
  const prefix = `_tests_/${name}/`
  if (typeof path !== 'string' || !path.startsWith(prefix)) return false
  const base = path.slice(prefix.length)
  return !base.includes('/') && base.endsWith(TEST_SUFFIX) && base.length > TEST_SUFFIX.length
}

/**
 * The suites to run, `[{ name, files }]`: per named suite the tracked `_tests_/<name>/*.test.mjs`, sorted. Throws on a
 * name that is no suite, an unknown or empty suite, a Mac-only suite, or a suite holding any of `macOnlyFiles` (test
 * files that launch CU Fixture). A name given twice counts once.
 */
export function planSuites(trackedFiles, names, macOnlyFiles = []) {
  const wanted = [...new Set(names ?? [])]
  if (!wanted.length) throw new Error('no suite named')
  const tracked = [...(trackedFiles ?? [])]
  const macOnly = new Set(macOnlyFiles)
  return wanted.map((name) => {
    if (typeof name !== 'string' || !SUITE_NAME.test(name)) throw new Error(`${JSON.stringify(name)} is not a suite name`)
    if (MAC_ONLY_SUITES.includes(name)) {
      throw new Error(`suite ${name} is Mac-only (it needs macOS, a browser, CUHelper or CU Fixture): it stays on the Mac`)
    }
    const prefix = `_tests_/${name}/`
    if (!tracked.some((f) => f.startsWith(prefix))) throw new Error(`unknown suite ${name}: no tracked file under ${prefix}`)
    const files = tracked.filter((f) => isSuiteFile(f, name)).sort()
    if (!files.length) throw new Error(`suite ${name} is empty: no ${prefix}*${TEST_SUFFIX}`)
    const launching = files.filter((f) => macOnly.has(f))
    if (launching.length) {
      throw new Error(`suite ${name} holds ${launching.length} Mac-only file(s) that launch CU Fixture: ${launching.slice(0, 3).join(', ')}`)
    }
    return { name, files }
  })
}

const TAP_KEYS = Object.freeze(['tests', 'pass', 'fail', 'skipped', 'todo', 'cancelled'])
const TAP_SUMMARY = /^# (tests|pass|fail|skipped|todo|cancelled) (\d+)[ \t]*\r?$/gm

/**
 * node --test's closing counts from its TAP reporter, `{ tests, pass, fail, skipped, todo, cancelled }`; the last
 * occurrence of each line counts (the summary closes the output). null when there is no `# tests N` line.
 */
export function parseTap(text) {
  const found = {}
  for (const m of String(text ?? '').matchAll(TAP_SUMMARY)) found[m[1]] = Number(m[2])
  if (found.tests === undefined) return null
  return Object.fromEntries(TAP_KEYS.map((k) => [k, found[k] ?? 0]))
}

/** A suite run failed: it timed out, exited non-zero, printed no summary, or counted a failure. */
export function suiteFailed(s) {
  if (!s || typeof s !== 'object') return true
  return s.timed_out === true || s.exit !== 0 || typeof s.tests !== 'number' || (Number(s.fail) || 0) > 0
}

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
const present = (v) => v !== undefined && v !== null && v !== ''
const suitesOf = (record) => (Array.isArray(record?.suites) ? record.suites.filter(isObject) : [])
const whole = (v) => (Number.isFinite(Number(v)) && v !== null && v !== '' ? Math.round(Number(v)) : '?')
const short = (v) => String(v ?? 'none').slice(0, 9)

/** The one line a run, a fallback or an accept prints: 'node-runner: host H cores C jobs J suites N failed F wall W s'. */
export function summaryLine(record) {
  const mac = record?.kind === 'mac'
  const block = (mac ? record?.mac : record?.node) ?? {}
  const host = mac ? 'mac' : (present(block.host) ? String(block.host) : '?')
  const suites = suitesOf(record)
  return `node-runner: host ${host} cores ${whole(block.cores)} jobs ${whole(block.jobs)} suites ${suites.length} ` +
    `failed ${suites.filter(suiteFailed).length} wall ${whole(block.wall_s)} s`
}

/** 130 -> '2 min 10 s', 120 -> '2 min', 42 -> '42 s'. */
export function duration(seconds) {
  const s = Math.max(0, Math.round(Number(seconds) || 0))
  if (s < 60) return `${s} s`
  const m = Math.floor(s / 60)
  const r = s % 60
  return r ? `${m} min ${r} s` : `${m} min`
}

/**
 * One suite in a quote. A suite that passed reads 'agent-core 2582 of 2582'; one that did not (suiteFailed: a failure, a
 * non-zero exit, a timeout) never quotes 'N of N' or any 'P of T' - it says it failed, how it exited and its counts:
 * 'agent-core failed - exit 1, 2581 passed, 1 failed, 2582 tests' (exit none when a signal ended it, then
 * ', timed out' after the exit when it timed out). A suite with no TAP summary reads 'agent-core no result (exit 1)'
 * or '(timed out)'.
 */
function suitePart(s) {
  const name = SUITE_NAME.test(String(s.name)) ? s.name : 'suite'
  if (typeof s.tests !== 'number') return `${name} no result (${s.timed_out ? 'timed out' : `exit ${s.exit}`})`
  if (!suiteFailed(s)) return `${name} ${whole(s.pass)} of ${s.tests}`
  const exit = s.exit === null || s.exit === undefined ? 'none' : whole(s.exit)
  return `${name} failed - exit ${exit}${s.timed_out ? ', timed out' : ''}, ${whole(s.pass)} passed, ${whole(s.fail)} failed, ${whole(s.tests)} tests`
}

/** The suites of `record` that did not pass (suiteFailed), each as its quote part: 'agent-core failed - exit 1, 2 passed, 1 failed, 3 tests'. */
export function failedSuites(record) {
  return suitesOf(record).filter(suiteFailed).map(suitePart)
}

/**
 * The line run and mac print as each suite ends: its quote part and wall - 'agent-core 2582 of 2582, 130.2 s' when it
 * passed, 'agent-core failed - exit 1, 2581 passed, 1 failed, 2582 tests, 130.2 s' or 'agent-core no result (timed
 * out), 900.1 s' when not (never 'N of N' for a suite that did not pass).
 */
export function progressLine(s) {
  const wall = Number.isFinite(Number(s?.wall_s)) && s?.wall_s !== null ? Number(s.wall_s) : '?'
  return `${suitePart(s ?? {})}, ${wall} s`
}

/**
 * The quote a PR body and a record may carry, redacted: never the host's name. A node run reads
 * 'agent-core 2582 of 2582 on a linux node, 16 cores, 2 min 10 s'; a Mac fallback
 * 'agent-core 2582 of 2582 on Mac (no node yet), niced, 10 cores, 4 min 3 s'. Suites are joined by '; '; a suite that
 * did not pass reads 'fixture-site failed - exit 1, 49 passed, 1 failed, 50 tests'.
 */
export function quote(record) {
  const parts = suitesOf(record).map(suitePart).join('; ') || 'no suite'
  if (record?.kind === 'mac') {
    const mac = record.mac ?? {}
    return `${parts} on ${MAC_LABEL}, niced, ${whole(mac.cores)} cores, ${duration(mac.wall_s)}`
  }
  const node = record?.node ?? {}
  const platform = typeof node.platform === 'string' && /^[a-z0-9]{1,16}$/.test(node.platform) ? node.platform : 'test'
  return `${parts} on a ${platform} node, ${whole(node.cores)} cores, ${duration(node.wall_s)}`
}

const NODE_FIELDS = Object.freeze(['host', 'cores', 'jobs', 'wall_s', 'tree', 'pack_sha256', 'node_version'])
const MAC_FIELDS = Object.freeze(['label', 'cores', 'wall_s'])

/**
 * Accept a record for `expectSha` (and its tree `expectTree`), both computed by the caller: `{ ok, reasons, failed }`.
 * `reasons` are its provenance refusals: a record or pack for another head or tree; a node record without its pack,
 * answering another pack (`packSha256`, the sha256 of the PACK.json bytes), without its node block or run on a node other
 * than the pack's pinned version; a mac record without its mac block; a packed suite with no run, a run of a suite not
 * packed; an empty run (no suite, 0 tests counted in all, or 0 passing in all - every test skipped or todo). `failed` are the suites that did not pass (failedSuites:
 * a failure, a non-zero exit, no summary, a timeout). `ok` only when both are empty: a record with a failed suite is not
 * accepted either (the CLI exits 1 for it, 2 for a provenance refusal). The record is as good as the host that wrote it.
 */
export function acceptRecord({ pack = null, packSha256 = null, record, expectSha, expectTree } = {}) {
  if (!isObject(record)) return { ok: false, reasons: ['no record'], failed: [] }
  if (!present(expectSha) || !present(expectTree)) return { ok: false, reasons: ['no head or tree to accept the record for'], failed: [] }
  const reasons = []
  const kind = record.kind
  if (record.schema !== RECORD_SCHEMA) reasons.push(`the record is not ${RECORD_SCHEMA}`)
  if (kind !== 'node' && kind !== 'mac') reasons.push(`the record's kind ${JSON.stringify(kind ?? null)} is neither node nor mac`)
  if (record.sha !== expectSha) reasons.push(`the record is for ${short(record.sha)}, the head is ${short(expectSha)}`)
  if (record.tree !== expectTree) reasons.push(`the record tested tree ${short(record.tree)}, the head's is ${short(expectTree)}`)
  const hasPack = pack !== null && pack !== undefined
  if (hasPack) {
    if (!isObject(pack) || pack.schema !== PACK_SCHEMA) {
      reasons.push(`the pack is not ${PACK_SCHEMA}`)
    } else {
      if (pack.sha !== expectSha) reasons.push(`the pack is for ${short(pack.sha)}, the head is ${short(expectSha)}`)
      if (pack.tree !== expectTree) reasons.push(`the pack holds tree ${short(pack.tree)}, the head's is ${short(expectTree)}`)
    }
  } else if (kind === 'node') {
    reasons.push('a node record is accepted only with the pack it answers')
  }
  if (kind === 'node') {
    if (!present(packSha256) || record.pack_sha256 !== packSha256) {
      reasons.push(`the record answers another pack (${short(record.pack_sha256)}, this one is ${short(packSha256)})`)
    }
    const node = record.node
    const missing = isObject(node) ? NODE_FIELDS.filter((k) => !present(node[k])) : [...NODE_FIELDS]
    if (missing.length) {
      reasons.push(`the record has no node block (missing ${missing.join(', ')}): it did not come from node-runner run`)
    } else {
      if (node.tree !== expectTree) reasons.push(`the node block names tree ${short(node.tree)}, the head's is ${short(expectTree)}`)
      if (node.pack_sha256 !== packSha256) reasons.push(`the node block answers another pack (${short(node.pack_sha256)})`)
      if (isObject(pack) && node.node_version !== `v${pack.node?.version}`) {
        reasons.push(`the record ran node ${String(node.node_version).slice(0, 40)}, the pack pins v${String(pack.node?.version).slice(0, 40)}`)
      }
    }
  }
  if (kind === 'mac') {
    const mac = record.mac
    const missing = isObject(mac) ? MAC_FIELDS.filter((k) => !present(mac[k])) : [...MAC_FIELDS]
    if (missing.length) reasons.push(`the record has no mac block (missing ${missing.join(', ')}): it did not come from node-runner mac`)
  }
  // an empty run proves nothing: no suite, or suites that all printed a summary counting 0 tests in all (a suite with
  // no summary has failed already, below), or suites that all passed on their own terms with 0 tests passing in all -
  // every test skipped or todo (a suite with a failure has failed already, below)
  const suites = suitesOf(record)
  if (!Array.isArray(record.suites)) {
    reasons.push('the record has no suite list')
  } else if (!suites.length) {
    reasons.push('the record runs no suite: an empty run is not accepted')
  } else if (suites.every((s) => typeof s.tests === 'number') && suites.reduce((n, s) => n + s.tests, 0) === 0) {
    reasons.push('the record counts 0 tests: an empty run is not accepted')
  } else if (suites.every((s) => !suiteFailed(s) && typeof s.pass === 'number') && suites.reduce((n, s) => n + s.pass, 0) === 0) {
    reasons.push('the record passes 0 tests (every test skipped or todo): an empty run is not accepted')
  }
  if (isObject(pack)) {
    if (!Array.isArray(pack.suites)) {
      reasons.push('the pack has no suite list')
    } else {
      const ran = suites.map((s) => s.name)
      const packed = pack.suites.filter(isObject).map((s) => s.name)
      const lacking = packed.filter((n) => !ran.includes(n))
      const extra = ran.filter((n) => !packed.includes(n))
      if (lacking.length) reasons.push(`the record lacks a run for ${lacking.length} packed suite(s): ${lacking.join(', ')}`)
      if (extra.length) reasons.push(`the record runs ${extra.length} suite(s) the pack does not hold: ${extra.join(', ')}`)
    }
  }
  const failed = failedSuites(record)
  return { ok: reasons.length === 0 && failed.length === 0, reasons, failed }
}

/** Basenames that are local configuration or credentials, never part of a packed tree. */
const LOCAL_CONFIG_NAMES = Object.freeze([/^\.env(?:\..+)?$/, /^\.npmrc$/, /^\.netrc$/, /^\.git-credentials$/])

/**
 * Problems in a tar's member names (as `tar -tf` lists them): git metadata (a `.git` segment), an absolute path, a
 * `..` segment, and local configuration (`.env`, `.env.*`, `.npmrc`, `.netrc`, `.git-credentials`, anything under a
 * `.ssh` folder, a `config.json` under a `.config` folder). `.gitignore` and `.gitattributes` are fine.
 */
export function scanTarEntries(names) {
  const problems = []
  for (const raw of names ?? []) {
    const name = String(raw)
    if (name === '') continue
    if (name.startsWith('/')) {
      problems.push(`${name}: an absolute path`)
      continue
    }
    const parts = name.split('/').filter((p) => p !== '' && p !== '.')
    if (parts.includes('..')) problems.push(`${name}: a '..' segment`)
    if (parts.includes('.git')) problems.push(`${name}: git metadata`)
    const base = parts.at(-1) ?? ''
    const config = parts.indexOf('.config')
    if (LOCAL_CONFIG_NAMES.some((re) => re.test(base)) || parts.includes('.ssh') ||
        (config !== -1 && config < parts.length - 1 && base === 'config.json')) {
      problems.push(`${name}: local configuration`)
    }
  }
  return problems
}

/** Problems when `text` holds `homeDir` (checked only for a string longer than one character). */
export function scanText(text, homeDir) {
  if (typeof homeDir !== 'string' || homeDir.length <= 1) return []
  return String(text ?? '').includes(homeDir) ? ['the text holds the home folder path'] : []
}

/**
 * The only variables a suite inherits - an allowlist, not a credential denylist: the search path, the locale, the time
 * zone, the terminal and colour switches, CI, and the runner's own NODE_RUNNER_* settings (HOME and TMPDIR are then set
 * under the root). Everything else stays behind whatever its name: tokens, keys, passwords, connection strings, cookies,
 * CU_* and XDG_* local configuration, GIT_* (a hook's GIT_DIR would aim a suite's git at the caller's checkout),
 * NODE_OPTIONS and NODE_PATH (they change every child node), NODE_TEST_CONTEXT (it turns a suite's node --test into a
 * silent child run), OMP_NUM_THREADS and ARTILLERY_CONTEXT (the test node's rules).
 */
export const ALLOWED_ENV = Object.freeze(['PATH', 'HOME', 'LANG', 'TZ', 'TMPDIR', 'TERM', 'CI', 'NO_COLOR', 'FORCE_COLOR'])
/** The allowed families: LC_* (the locale) and NODE_RUNNER_* (the runner's settings). */
export const ALLOWED_ENV_PREFIX = /^(?:LC_|NODE_RUNNER_)/

/** May a suite inherit the variable `name`? */
export function envAllowed(name) {
  return typeof name === 'string' && (ALLOWED_ENV.includes(name) || ALLOWED_ENV_PREFIX.test(name))
}

/**
 * The suites' environment: only the allowed variables of `env` (envAllowed), with HOME, CU_HOME and TMPDIR set under
 * `root` (an absolute path) and PATH as given.
 */
export function scrubEnv(env, root) {
  if (typeof root !== 'string' || !root.startsWith('/')) throw new Error('scrubEnv needs an absolute root')
  const out = {}
  for (const [k, v] of Object.entries(env ?? {})) {
    if (v === undefined || v === null || !envAllowed(k)) continue
    out[k] = String(v)
  }
  out.HOME = join(root, 'home')
  out.CU_HOME = join(root, 'cu-home')
  out.TMPDIR = join(root, 'tmp')
  return out
}
