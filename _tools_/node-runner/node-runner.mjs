#!/usr/bin/env node
// node-runner (CU-811, phase 1): pure-node suites over 60 s run on a Linux test node rather than the Mac. The Mac packs
// a commit (git archive, the pinned Node tarball, the packed tree's own run.sh); the node runs run.sh, which checks the
// pack, unpacks both into a fresh folder and calls this file's `run` from the packed tree; the Mac accepts the record
// only for the head, tree and pack it expects. No key, token, checkout or local config reaches the node. Until a node
// is in reach, `mac` runs the same suites niced on a clean checkout, one at a time. Usage: see USAGE below.
// Only node built-ins; the pure parts are in lib.mjs.
import { spawn, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  chmodSync, closeSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, openSync, readFileSync, readSync, readdirSync,
  realpathSync, renameSync, rmSync, writeFileSync,
} from 'node:fs'
import os from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

import {
  DEFAULT_SUITES, MAC_LABEL, MAC_ONLY_SUITES, PACK_SCHEMA, RECORD_SCHEMA, SUITE_NAME, acceptRecord, isSuiteFile, jobsFor,
  launchesFixtureApp, parseTap, planSuites, progressLine, quote, scanTarEntries, scanText, scrubEnv, suiteFailed, summaryLine,
} from './lib.mjs'

export const HERE = dirname(fileURLToPath(import.meta.url))
/** The Mac's own pin, beside this file: which Node tarball a pack may carry. */
export const DEFAULT_LOCK = join(HERE, 'node-pin.lock')
export const DEFAULT_TIMEOUT_S = 900
/** Test files side by side in the Mac fallback: node's own default (cores - 1), niced, one suite at a time. */
export const MAC_JOBS = Math.max(1, os.availableParallelism() - 1)
export const ARCHES = Object.freeze(['linux-x64', 'linux-arm64'])
const RUN_SH = '_tools_/node-runner/run.sh'
/** What the packed tree must carry: the node runs the tree's own runner, never a copy from elsewhere. */
const TOOL_FILES = Object.freeze(['_tools_/node-runner/node-runner.mjs', '_tools_/node-runner/lib.mjs', RUN_SH])
const SAFE_VALUE = /^[A-Za-z0-9._-]+$/
const HEX64 = /^[0-9a-f]{64}$/
const GIT_TIMEOUT_MS = 120_000
const MAX_BUFFER = 256 * 1024 * 1024
/**
 * After a suite's process exits, how long its output pipes may stay open (a stray grandchild) before they are cut and
 * the suite's process group is killed.
 */
export const CLOSE_GRACE_MS = 5_000
/** NODE_RUNNER_JOBS: at most this many test files side by side. */
export const MAX_JOBS = 64
/**
 * The signals that stop a run or a fallback (its suites' process groups are killed first) and the exit code each
 * gives: 128 + the signal's number, as run.sh exits.
 */
const STOP_SIGNALS = Object.freeze({ SIGHUP: 129, SIGINT: 130, SIGTERM: 143 })

export const USAGE = `usage:
  node node-runner.mjs pack --repo DIR --sha SHA --out DIR --node-tarball FILE --arch linux-x64|linux-arm64 [--lock FILE] [--suite NAME]...
  node node-runner.mjs run --pack DIR --root DIR --node-sha256 HEX [--timeout-s N]          (on the node, from run.sh)
  node node-runner.mjs accept --pack DIR --record FILE --repo DIR --sha SHA
  node node-runner.mjs mac --repo DIR --sha SHA [--suite NAME]... [--out FILE] [--timeout-s N]
exit: 0 ok, 1 a suite failed (accept: the record shows one), 2 refused or a usage error, 129, 130 or 143 stopped by
  HUP, INT or TERM (run, mac)`

/** A refusal: the message says why; nothing beyond what it names was changed. */
export class Refusal extends Error {}
const refuse = (message) => {
  throw new Refusal(message)
}
const short = (v) => String(v ?? 'none').slice(0, 9)
const round1 = (x) => Math.round(x * 10) / 10

export function sha256Bytes(bytes) {
  return createHash('sha256').update(bytes).digest('hex')
}

export function sha256File(path) {
  const hash = createHash('sha256')
  const fd = openSync(path, 'r')
  try {
    const buf = Buffer.alloc(1 << 20)
    let n
    while ((n = readSync(fd, buf, 0, buf.length, null)) > 0) hash.update(buf.subarray(0, n))
  } finally {
    closeSync(fd)
  }
  return hash.digest('hex')
}

/** git's environment: the caller's without GIT_* (a hook's GIT_DIR would redirect -C), never prompting. */
function gitEnv() {
  const env = {}
  for (const [k, v] of Object.entries(process.env)) if (!k.startsWith('GIT_')) env[k] = v
  return { ...env, GIT_TERMINAL_PROMPT: '0' }
}

/** Run a command to completion: its result, refusing when it cannot start. */
function exec(cmd, args, { encoding = 'utf8', env = process.env, timeout = GIT_TIMEOUT_MS } = {}) {
  const r = spawnSync(cmd, args, { encoding, env, timeout, maxBuffer: MAX_BUFFER, stdio: ['ignore', 'pipe', 'pipe'] })
  if (r.error) refuse(`${cmd} ${args[0] ?? ''} could not run: ${r.error.message}`)
  return r
}

/** git -C repo ARGS, its stdout; refuses on a non-zero exit. */
export function git(repo, args, { binary = false } = {}) {
  const r = exec('git', ['-C', repo, ...args], { encoding: binary ? 'buffer' : 'utf8', env: gitEnv() })
  if (r.status !== 0) refuse(`git ${args.slice(0, 2).join(' ')} failed: ${String(r.stderr || r.stdout).trim().slice(0, 300)}`)
  return r.stdout
}

/** The top folder of the checkout holding `dir`: ls-tree, grep and archive read paths from there. */
export function repoRoot(dir) {
  return git(resolve(dir), ['rev-parse', '--show-toplevel']).trim()
}

/** The full commit sha and its tree id for `rev` in `repo`. */
export function resolveCommit(repo, rev) {
  if (typeof rev !== 'string' || rev === '' || rev.startsWith('-')) refuse('--sha needs a commit')
  let sha
  try {
    sha = git(repo, ['rev-parse', '--verify', '--quiet', `${rev}^{commit}`]).trim()
  } catch (error) {
    if (error instanceof Refusal) refuse(`${rev} is not a commit of ${repo}`)
    throw error
  }
  const tree = git(repo, ['rev-parse', '--verify', '--quiet', `${sha}^{tree}`]).trim()
  return { sha, tree }
}

/** Every path tracked at `sha`. */
export function trackedFiles(repo, sha) {
  return git(repo, ['ls-tree', '-r', '-z', '--name-only', sha]).split('\0').filter(Boolean)
}

/**
 * Of `files` at `sha`, those whose source launches CU Fixture (lib's launchesFixtureApp): one git grep, then a closer
 * look. A hit outside `files` does no harm: planSuites refuses only the files it plans.
 */
export function fixtureAppFiles(repo, sha, files) {
  if (!files.length) return []
  const args = ['-C', repo, 'grep', '--no-color', '-l', '-E', 'desktop-fixture/(build|client)[.]mjs', sha, '--', ...files]
  const r = exec('git', args, { env: gitEnv() })
  if (r.status === 1) return []
  if (r.status !== 0) refuse(`git grep failed: ${String(r.stderr).trim().slice(0, 300)}`)
  const hits = r.stdout.split('\n').filter(Boolean).map((l) => (l.startsWith(`${sha}:`) ? l.slice(sha.length + 1) : l))
  return hits.filter((f) => launchesFixtureApp(git(repo, ['show', `${sha}:${f}`])))
}

/** planSuites, its refusals as Refusals, and test files that launch CU Fixture refused too. */
function planAt(repo, sha, names) {
  const tracked = trackedFiles(repo, sha)
  const wanted = names?.length ? names : [...DEFAULT_SUITES]
  try {
    const first = planSuites(tracked, wanted)
    return { tracked, plan: planSuites(tracked, wanted, fixtureAppFiles(repo, sha, first.flatMap((s) => s.files))) }
  } catch (error) {
    if (error instanceof Refusal) throw error
    return refuse(error.message)
  }
}

/** The pinned tarball for `arch` from a lock: `{ version, file, sha256 }`; refuses a lock that is unreadable or loose. */
export function readLock(path, arch) {
  if (!ARCHES.includes(arch)) refuse(`--arch must be one of ${ARCHES.join(', ')}`)
  let data
  try {
    data = JSON.parse(readFileSync(path, 'utf8'))
  } catch (error) {
    refuse(`the lock ${path} cannot be read: ${error.message}`)
  }
  const version = data?.node?.version
  const entry = data?.node?.files?.[arch]
  if (typeof version !== 'string' || !SAFE_VALUE.test(version)) refuse(`the lock ${path} names no plain node version`)
  if (!entry || typeof entry.file !== 'string' || !SAFE_VALUE.test(entry.file) || !/\.tar\.(?:gz|xz)$/.test(entry.file)) {
    refuse(`the lock ${path} names no .tar.gz or .tar.xz file for ${arch}`)
  }
  if (typeof entry.sha256 !== 'string' || !HEX64.test(entry.sha256)) refuse(`the lock ${path} has no sha256 for ${arch}`)
  return { version, file: entry.file, sha256: entry.sha256 }
}

/** The member names of a tar, as `tar -tf` lists them. */
export function tarEntries(tarPath) {
  const r = exec('tar', ['-tf', tarPath])
  if (r.status !== 0) refuse(`tar -tf ${tarPath} failed: ${String(r.stderr).trim().slice(0, 300)}`)
  return r.stdout.split('\n').map((l) => l.replace(/\r$/, '')).filter(Boolean)
}

/** pack.env: exactly three KEY=value lines, values only [A-Za-z0-9._-] (run.sh reads them with sed, never sources them). */
export function packEnvText({ treeTarSha256, nodeFile, nodeSha256 }) {
  const lines = [['TREE_TAR_SHA256', treeTarSha256], ['NODE_FILE', nodeFile], ['NODE_SHA256', nodeSha256]]
  for (const [key, value] of lines) if (!SAFE_VALUE.test(String(value))) refuse(`pack.env ${key} is not a plain value`)
  return lines.map(([key, value]) => `${key}=${value}\n`).join('')
}

function writeJson(path, data) {
  mkdirSync(dirname(path), { recursive: true })
  const tmp = `${path}.tmp`
  writeFileSync(tmp, `${JSON.stringify(data, null, 2)}\n`)
  renameSync(tmp, path)
}

/**
 * Mac: write the pack for `sha` into `out` (a new or empty folder) - tree.tar (git archive of the commit), the pinned
 * Node tarball under the lock's name, run.sh from the commit, PACK.json and pack.env. Returns `{ meta, packSha256 }`.
 */
export function pack({ repo, sha: rev, out, nodeTarball, arch, lock = DEFAULT_LOCK, suites = [], home = os.homedir(), log = console.log }) {
  repo = repoRoot(repo)
  out = resolve(out)
  nodeTarball = resolve(nodeTarball)
  const pin = readLock(resolve(lock), arch)
  if (existsSync(out) && readdirSync(out).length) refuse(`--out ${out} must be a new or empty folder`)
  const { sha, tree } = resolveCommit(repo, rev)
  const { tracked, plan } = planAt(repo, sha, suites)
  const lacking = TOOL_FILES.filter((f) => !tracked.includes(f))
  if (lacking.length) refuse(`${short(sha)} does not carry ${lacking.join(', ')}: the node runs the packed tree's own runner`)
  if (!existsSync(nodeTarball)) refuse(`no node tarball at ${nodeTarball}`)
  const nodeSha = sha256File(nodeTarball)
  if (nodeSha !== pin.sha256) refuse(`the node tarball's sha256 ${short(nodeSha)} is not the lock's ${short(pin.sha256)} for ${arch}`)
  const written = []
  try {
    mkdirSync(out, { recursive: true })
    const treeTar = join(out, 'tree.tar')
    written.push(treeTar)
    git(repo, ['archive', '--format=tar', '-o', treeTar, sha])
    const problems = scanTarEntries(tarEntries(treeTar))
    if (problems.length) refuse(`the tree holds what must not reach a node: ${problems.slice(0, 5).join('; ')}`)
    const nodeCopy = join(out, pin.file)
    written.push(nodeCopy)
    copyFileSync(nodeTarball, nodeCopy)
    if (sha256File(nodeCopy) !== pin.sha256) refuse(`the copy of the node tarball differs from the lock's sha256`)
    const runSh = join(out, 'run.sh')
    written.push(runSh)
    writeFileSync(runSh, git(repo, ['show', `${sha}:${RUN_SH}`], { binary: true }))
    chmodSync(runSh, 0o755)
    const meta = {
      schema: PACK_SCHEMA, sha, tree, suites: plan, tree_tar_sha256: sha256File(treeTar),
      node: { version: pin.version, arch, file: pin.file, sha256: pin.sha256 },
    }
    const packText = `${JSON.stringify(meta, null, 2)}\n`
    const envText = packEnvText({ treeTarSha256: meta.tree_tar_sha256, nodeFile: pin.file, nodeSha256: pin.sha256 })
    const leaks = [...scanText(packText, home), ...scanText(envText, home)]
    if (leaks.length) refuse(`PACK.json or pack.env would carry a local path: ${leaks.join('; ')}`)
    for (const [name, text] of [['PACK.json', packText], ['pack.env', envText]]) {
      written.push(join(out, name))
      writeFileSync(join(out, name), text)
    }
    const packSha256 = sha256Bytes(Buffer.from(packText, 'utf8'))
    log(`packed ${short(sha)} tree ${short(tree)}: ${plan.map((s) => `${s.name} (${s.files.length} files)`).join(', ')}; node ${pin.version} ${arch}`)
    log(`pack sha256 ${packSha256}`)
    return { meta, packSha256 }
  } catch (error) {
    for (const path of written) rmSync(path, { force: true })
    throw error
  }
}

/** The commit id git archive wrote into a tar's header, or null when git is absent or cannot tell. */
export function tarCommitId(tarPath) {
  const fd = openSync(tarPath, 'r')
  try {
    const r = spawnSync('git', ['get-tar-commit-id'], { stdio: [fd, 'pipe', 'pipe'], encoding: 'utf8', timeout: 30_000 })
    if (r.error || r.status !== 0) return null
    const id = String(r.stdout).trim()
    return /^[0-9a-f]{40}(?:[0-9a-f]{24})?$/.test(id) ? id : null
  } finally {
    closeSync(fd)
  }
}

/** A pack's suites must be well formed: plain names, none Mac-only, each file a test file directly in its folder. */
export function checkPackSuites(suites) {
  if (!Array.isArray(suites) || !suites.length) refuse('PACK.json names no suite')
  for (const s of suites) {
    if (!s || typeof s.name !== 'string' || !SUITE_NAME.test(s.name)) refuse('PACK.json names a suite that is not a suite name')
    if (MAC_ONLY_SUITES.includes(s.name)) refuse(`PACK.json names the Mac-only suite ${s.name}`)
    if (!Array.isArray(s.files) || !s.files.length || !s.files.every((f) => isSuiteFile(f, s.name))) {
      refuse(`PACK.json's suite ${s.name} lists a file outside _tests_/${s.name}/*.test.mjs`)
    }
  }
}

/**
 * NODE_RUNNER_JOBS: null when it is unset or empty (a job per 4 cores then), else a whole number from 1 to MAX_JOBS;
 * anything else (0, a sign, a fraction, letters, more than MAX_JOBS) is refused.
 */
export function jobsFromEnv(value) {
  if (value === undefined || value === null || value === '') return null
  const text = String(value)
  if (!/^[1-9][0-9]?$/.test(text) || Number(text) > MAX_JOBS) {
    refuse(`NODE_RUNNER_JOBS must be a whole number from 1 to ${MAX_JOBS}, not ${JSON.stringify(text.slice(0, 20))}`)
  }
  return Number(text)
}

/** The suites' environment under `root`, with its home, cu-home and tmp folders made. */
export function prepareRoot(root, env) {
  const childEnv = scrubEnv(env, root)
  for (const dir of [childEnv.HOME, childEnv.CU_HOME, childEnv.TMPDIR]) mkdirSync(dir, { recursive: true })
  return childEnv
}

/**
 * The suites now running, each leader's pid (the process group it leads) -> its ChildProcess: killed if this process
 * is stopped or exits.
 */
const ACTIVE = new Map()
/** What a stop signal removes before this process exits (process.exit skips finally blocks): the Mac fallback's root. */
const STOP_CLEANUPS = new Set()

/**
 * SIGKILL to the process group `pid` leads (a negative pid). With `orLeader`, the process itself when the group cannot
 * be signalled; without, only the group (once the leader has exited and been reaped, its pid is not ours to signal).
 * `kill` is process.kill (a seam for the tests).
 */
function killGroup(pid, { orLeader = true, kill = (p, sig) => process.kill(p, sig) } = {}) {
  if (!pid) return
  try {
    kill(-pid, 'SIGKILL')
  } catch {
    if (!orLeader) return
    try {
      kill(pid, 'SIGKILL')
    } catch {
      // already gone
    }
  }
}

/**
 * SIGKILL the process group of each suite in `active` (leader pid -> its ChildProcess) whose leader has not exited:
 * until node reaps it (and sets its exitCode or signalCode) its pid is ours and names its group. A leader that has
 * exited is left alone, group and pid: both may already name someone else's processes. A suite's leader outlives its
 * command (runSuite), so a stop within the grace still reaches a stray holding the output.
 * `kill` is process.kill (a seam for the tests).
 */
export function killRunning(active, kill) {
  for (const [pid, child] of active) {
    if (child?.exitCode === null && child?.signalCode === null) killGroup(pid, { kill })
  }
}

/** Kill the process group of every suite still running (on a stop signal and when this process exits). */
export function killActive() {
  killRunning(ACTIVE)
}

/**
 * A suite has ended: SIGKILL whatever is left of the process group its leader `child` leads (a stray still holding the
 * output) - only while that leader is alive or unreaped (exitCode and signalCode both null), so its pid, and the group
 * id it gives, are still ours. A leader that has exited is never signalled, group or bare pid.
 * `kill` is process.kill (a seam for the tests).
 */
export function endSuite(child, kill = (p, sig) => process.kill(p, sig)) {
  if (child?.pid && child.exitCode === null && child.signalCode === null) killGroup(child.pid, { orLeader: false, kill })
}

/**
 * A suite's process-group leader: a POSIX sh that runs the suite's command (its argv, "$@", never a string) niced,
 * without the runner's stdin or report pipe and without the variables a shell adds (_, PWD, OLDPWD, SHLVL: none is in
 * the allowlist), reports the command's exit status on fd 3, closes its output and then blocks reading stdin - a pipe
 * the runner holds - so it stays alive, unreaped, until the runner has ended the group (or the runner itself has gone:
 * stdin then reads EOF).
 */
const LEADER = 'env -u _ -u PWD -u OLDPWD -u SHLVL nice -n 10 "$@" </dev/null 3>&-; echo "$?" >&3; exec >&- 2>&- 3>&-; read -r _ || :'

/**
 * One suite: `nice -n 10 <this node> --test --test-concurrency=N --test-reporter=tap <files>` in `cwd` with `env`, in
 * its own process group led by LEADER, killed whole after `timeoutMs` (counted until the command ends: one that ends in
 * time is never recorded timed out). When it ends - its output closed, or `closeGraceMs` after the command ended with a
 * stray grandchild still holding the pipes - whatever is left of its process group is killed (endSuite, while the
 * leader still holds the group), so no process of the group outlives it (a grandchild that made its own session or
 * group has left it and is beyond reach). The TAP output and stderr go to `<logDir>/<name>.tap|.err`. Resolves to the
 * suite's entry in the record. `kill` is process.kill (a seam for the tests).
 */
export function runSuite({
  suite, cwd, env, concurrency, timeoutMs, logDir, node = process.execPath, closeGraceMs = CLOSE_GRACE_MS, kill = (p, sig) => process.kill(p, sig),
}) {
  return new Promise((resolveRun) => {
    const started = Date.now()
    const out = []
    const err = []
    let timedOut = false
    let exitCode = null
    let settled = false
    let grace = null
    let report = ''
    let reported = false
    let outputOpen = 2
    let child
    const finish = (spawnError) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      clearTimeout(grace)
      if (child?.pid) {
        ACTIVE.delete(child.pid)
        // what is left in its group (a stray holding the pipes past the grace) is killed whole, never orphaned, while
        // the leader still holds the group; once the leader has exited nothing is signalled. A grandchild that made
        // its own session or group (detached) has left the group and is not reached.
        endSuite(child, kill)
      }
      for (const stream of child?.stdio ?? []) stream?.destroy()
      const tap = Buffer.concat(out).toString('utf8')
      const errText = Buffer.concat(err).toString('utf8') + (spawnError ? `\nnode-runner: could not start: ${spawnError.message}\n` : '')
      mkdirSync(logDir, { recursive: true })
      writeFileSync(join(logDir, `${suite.name}.tap`), tap)
      writeFileSync(join(logDir, `${suite.name}.err`), errText)
      const counts = parseTap(tap)
      resolveRun({
        name: suite.name,
        files: suite.files.length,
        tests: counts ? counts.tests : null,
        pass: counts ? counts.pass : null,
        fail: counts ? counts.fail : null,
        skipped: counts ? counts.skipped : null,
        exit: spawnError ? null : exitCode,
        timed_out: timedOut,
        wall_s: round1((Date.now() - started) / 1000),
      })
    }
    // the command ended (the leader's report) or the leader exited without one: no timeout from here on (it is not
    // timed out, and an exited leader is never signalled); a grandchild still holding the pipes is cut after the grace
    const ended = (code) => {
      if (settled) return
      if (exitCode === null) exitCode = code
      clearTimeout(timer)
      grace ??= setTimeout(() => finish(null), closeGraceMs)
    }
    const timer = setTimeout(() => {
      timedOut = true
      killGroup(child?.pid, { kill })
    }, timeoutMs)
    try {
      const command = [node, '--test', `--test-concurrency=${concurrency}`, '--test-reporter=tap', ...suite.files]
      child = spawn('/bin/sh', ['-c', LEADER, 'sh', ...command], { cwd, env, detached: true, stdio: ['pipe', 'pipe', 'pipe', 'pipe'] })
    } catch (error) {
      finish(error)
      return
    }
    if (child.pid) ACTIVE.set(child.pid, child)
    child.stdout.on('data', (chunk) => out.push(chunk))
    child.stderr.on('data', (chunk) => err.push(chunk))
    // the suite is over once the leader has reported (or its report pipe closed) and its output has closed
    const maybeDone = () => {
      if (reported && outputOpen === 0) finish(null)
    }
    for (const stream of [child.stdout, child.stderr]) {
      stream.on('close', () => {
        outputOpen -= 1
        maybeDone()
      })
    }
    child.stdio[3].on('data', (chunk) => {
      report += chunk
    })
    child.stdio[3].on('close', () => {
      const status = /^(\d+)\n$/.exec(report)
      reported = true
      ended(status ? Number(status[1]) : null)
      maybeDone()
    })
    child.on('error', (error) => finish(error))
    child.on('exit', (code) => ended(code))
    child.on('close', () => finish(null))
  })
}

/**
 * Node: run the pack in `packDir` against the tree run.sh extracted at `<root>/tree`; the record goes to
 * `<packDir>/record.json`. `nodeSha256` is the sha256 of the Node tarball run.sh checked and unpacked: it must be the one
 * PACK.json pins, not only its version, and so must the tarball PACK.json names in the pack. NODE_RUNNER_JOBS is checked first (1 to MAX_JOBS). Every refusal comes before a
 * suite runs or a file is written. Returns `{ record, exit }`, exit 1 when any suite failed.
 */
export async function runPack({ pack: packDir, root, nodeSha256, timeoutS = DEFAULT_TIMEOUT_S, env = process.env, log = console.log }) {
  const wantedJobs = jobsFromEnv(env.NODE_RUNNER_JOBS)
  packDir = resolve(packDir)
  root = resolve(root)
  let packBytes
  try {
    packBytes = readFileSync(join(packDir, 'PACK.json'))
  } catch {
    refuse(`no PACK.json in ${packDir}`)
  }
  let meta
  try {
    meta = JSON.parse(packBytes.toString('utf8'))
  } catch {
    refuse('PACK.json is not JSON')
  }
  if (meta?.schema !== PACK_SCHEMA) refuse(`PACK.json is not ${PACK_SCHEMA}`)
  checkPackSuites(meta.suites)
  const pinned = typeof meta.node?.version === 'string' ? `v${meta.node.version}` : null
  if (pinned === null) refuse('PACK.json names no node version')
  if (process.version !== pinned) refuse(`this node is ${process.version}, the pack pins ${pinned}: run the pack through its run.sh`)
  const pinnedSha = meta.node?.sha256
  if (typeof pinnedSha !== 'string' || !HEX64.test(pinnedSha)) refuse('PACK.json names no node sha256')
  if (typeof nodeSha256 !== 'string' || !HEX64.test(nodeSha256)) refuse('run needs --node-sha256, the sha256 of the node tarball run.sh unpacked')
  if (nodeSha256 !== pinnedSha) {
    refuse(`the node tarball run.sh unpacked has sha256 ${short(nodeSha256)}, PACK.json pins ${short(pinnedSha)}`)
  }
  // the tarball itself, as PACK.json names it in the pack, hashed here too: not only what run.sh says it checked
  const nodeFile = meta.node?.file
  if (typeof nodeFile !== 'string' || !SAFE_VALUE.test(nodeFile) || !/\.tar\.(?:gz|xz)$/.test(nodeFile)) {
    refuse('PACK.json names no plain .tar.gz or .tar.xz node file')
  }
  const nodePath = join(packDir, nodeFile)
  const fileSha = existsSync(nodePath) ? sha256File(nodePath) : null
  if (fileSha !== pinnedSha) {
    refuse(`the node tarball ${nodeFile} in the pack ${fileSha === null ? 'is missing' : `has sha256 ${short(fileSha)}`}, PACK.json pins ${short(pinnedSha)}`)
  }
  const packSha256 = sha256Bytes(packBytes)
  const treeTar = join(packDir, 'tree.tar')
  if (!existsSync(treeTar) || sha256File(treeTar) !== meta.tree_tar_sha256) refuse('tree.tar is missing or differs from the pack\'s checksum')
  const tarCommit = tarCommitId(treeTar)
  if (tarCommit !== null && tarCommit !== meta.sha) refuse(`tree.tar was archived from ${short(tarCommit)}, the pack names ${short(meta.sha)}`)
  const treeDir = join(root, 'tree')
  const absent = meta.suites.flatMap((s) => s.files).filter((f) => !existsSync(join(treeDir, f)))
  if (absent.length) refuse(`the tree at ${treeDir} lacks ${absent.length} packed file(s), e.g. ${absent[0]}`)
  const cores = os.availableParallelism()
  const jobs = wantedJobs ?? jobsFor(cores)
  const childEnv = prepareRoot(root, env)
  const logDir = join(root, 'logs')
  const t0 = Date.now()
  const results = []
  for (const suite of meta.suites) {
    const result = await runSuite({ suite, cwd: treeDir, env: childEnv, concurrency: jobs, timeoutMs: timeoutS * 1000, logDir })
    results.push(result)
    log(progressLine(result))
  }
  const wall = round1((Date.now() - t0) / 1000)
  const record = {
    schema: RECORD_SCHEMA, kind: 'node', sha: meta.sha, tree: meta.tree, pack_sha256: packSha256, suites: results,
    node: {
      host: os.hostname(), cores, jobs, platform: process.platform, arch: process.arch, node_version: process.version,
      wall_s: wall, tree: meta.tree, pack_sha256: packSha256,
    },
  }
  writeJson(join(packDir, 'record.json'), record)
  log(`logs ${logDir}`)
  log(summaryLine(record))
  return { record, exit: results.some(suiteFailed) ? 1 : 0 }
}

/**
 * Mac: accept a record for `sha` - the head and tree from git, the pack's checksum from its PACK.json bytes (a node
 * record needs `pack`) - and only when every suite in it passed. Returns `{ ok, reasons, failed, exit, record }`: exit 2
 * for a provenance refusal or an empty run (it wins over failures), exit 1 for a record whose provenance holds but that
 * shows a failed suite (the reason names each, 'agent-core failed - exit 1, 2 passed, 1 failed, 3 tests'), exit 0
 * otherwise, printing the redacted quote and the summary line.
 */
export function accept({ pack: packDir = null, record: recordPath, repo, sha: rev, log = console.log }) {
  const { sha, tree } = resolveCommit(resolve(repo), rev)
  let record
  try {
    record = JSON.parse(readFileSync(resolve(recordPath), 'utf8'))
  } catch (error) {
    refuse(`the record ${recordPath} cannot be read: ${error.message}`)
  }
  let pack = null
  let packSha256 = null
  if (packDir) {
    let bytes
    try {
      bytes = readFileSync(join(resolve(packDir), 'PACK.json'))
      pack = JSON.parse(bytes.toString('utf8'))
    } catch (error) {
      refuse(`the pack's PACK.json in ${packDir} cannot be read: ${error.message}`)
    }
    packSha256 = sha256Bytes(bytes)
  }
  const verdict = acceptRecord({ pack, packSha256, record, expectSha: sha, expectTree: tree })
  if (verdict.reasons.length) return { ok: false, reasons: verdict.reasons, failed: verdict.failed, exit: 2, record }
  if (verdict.failed.length) {
    const reason = `${verdict.failed.length} suite(s) did not pass: ${verdict.failed.join('; ')}`
    return { ok: false, reasons: [reason], failed: verdict.failed, exit: 1, record }
  }
  log(`accepted: ${quote(record)}`)
  log(summaryLine(record))
  return { ok: true, reasons: [], failed: [], exit: 0, record }
}

/**
 * The interim fallback: the suites on this Mac, on a clean checkout at `sha`, one suite at a time, niced, at most
 * MAC_JOBS test files side by side, with the same allowlisted environment under a fresh temporary root. The record (kind
 * mac, a mac block and no host name) goes to `out`, else to the root; a stop signal removes the whole root. Returns
 * `{ record, exit, path }`.
 */
export async function runMac({ repo, sha: rev, suites = [], out = null, timeoutS = DEFAULT_TIMEOUT_S, env = process.env, log = console.log }) {
  repo = repoRoot(repo)
  const { sha, tree } = resolveCommit(repo, rev)
  const head = git(repo, ['rev-parse', 'HEAD']).trim()
  if (head !== sha) refuse(`${repo} is at ${short(head)}, not ${short(sha)}: run the fallback in a checkout of that head`)
  const dirty = git(repo, ['status', '--porcelain']).split('\n').filter((l) => l.trim())
  if (dirty.length) refuse(`${repo} is not clean (${dirty.slice(0, 3).join('; ')})`)
  const { plan } = planAt(repo, sha, suites)
  const root = mkdtempSync(join(os.tmpdir(), 'cu-node-mac-'))
  const childEnv = prepareRoot(root, env)
  const logDir = join(root, 'logs')
  const cores = os.availableParallelism()
  const t0 = Date.now()
  const results = []
  const removeRoot = () => rmSync(root, { recursive: true, force: true, maxRetries: 3 })
  STOP_CLEANUPS.add(removeRoot)
  try {
    for (const suite of plan) {
      const result = await runSuite({ suite, cwd: repo, env: childEnv, concurrency: MAC_JOBS, timeoutMs: timeoutS * 1000, logDir })
      results.push(result)
      log(progressLine(result))
    }
  } finally {
    STOP_CLEANUPS.delete(removeRoot)
    for (const dir of [childEnv.HOME, childEnv.CU_HOME, childEnv.TMPDIR]) rmSync(dir, { recursive: true, force: true })
  }
  const record = {
    schema: RECORD_SCHEMA, kind: 'mac', sha, tree, suites: results,
    mac: { label: MAC_LABEL, cores, jobs: MAC_JOBS, wall_s: round1((Date.now() - t0) / 1000), node_version: process.version },
  }
  const path = out ? resolve(out) : join(root, 'record.json')
  writeJson(path, record)
  log(`record ${path}; logs ${logDir}`)
  log(summaryLine(record))
  log(quote(record))
  return { record, exit: results.some(suiteFailed) ? 1 : 0, path }
}

const OPTIONS = Object.freeze({
  pack: {
    repo: { type: 'string' }, sha: { type: 'string' }, out: { type: 'string' }, 'node-tarball': { type: 'string' },
    arch: { type: 'string' }, lock: { type: 'string' }, suite: { type: 'string', multiple: true },
  },
  run: { pack: { type: 'string' }, root: { type: 'string' }, 'node-sha256': { type: 'string' }, 'timeout-s': { type: 'string' } },
  accept: { pack: { type: 'string' }, record: { type: 'string' }, repo: { type: 'string' }, sha: { type: 'string' } },
  mac: {
    repo: { type: 'string' }, sha: { type: 'string' }, suite: { type: 'string', multiple: true }, out: { type: 'string' },
    'timeout-s': { type: 'string' },
  },
})
const REQUIRED = Object.freeze({
  // accept's --pack: a node record is refused without it; a mac record answers no pack
  // run's --node-sha256: run.sh passes the sha256 of the tarball it checked and unpacked
  pack: ['repo', 'sha', 'out', 'node-tarball', 'arch'], run: ['pack', 'root', 'node-sha256'], accept: ['record', 'repo', 'sha'], mac: ['repo', 'sha'],
})
/** A day: the longest suite timeout (setTimeout holds at most about 24 days). */
const MAX_TIMEOUT_S = 86_400

/** The command line; resolves to the exit code. */
export async function main(argv = process.argv.slice(2), { log = console.log, warn = console.error, env = process.env } = {}) {
  const [cmd, ...rest] = argv
  if (typeof cmd !== 'string' || !Object.hasOwn(OPTIONS, cmd)) {
    warn(USAGE)
    return 2
  }
  let values
  try {
    ({ values } = parseArgs({ args: rest, options: OPTIONS[cmd], strict: true, allowPositionals: false }))
  } catch (error) {
    warn(`node-runner ${cmd}: ${error.message}\n${USAGE}`)
    return 2
  }
  const missing = REQUIRED[cmd].filter((k) => values[k] === undefined || values[k] === '')
  if (missing.length) {
    warn(`node-runner ${cmd}: needs ${missing.map((k) => `--${k}`).join(', ')}\n${USAGE}`)
    return 2
  }
  let timeoutS = DEFAULT_TIMEOUT_S
  if (values['timeout-s'] !== undefined) {
    if (!/^[1-9][0-9]*$/.test(values['timeout-s']) || Number(values['timeout-s']) > MAX_TIMEOUT_S) {
      warn(`node-runner ${cmd}: --timeout-s needs whole seconds, 1 to ${MAX_TIMEOUT_S}`)
      return 2
    }
    timeoutS = Number(values['timeout-s'])
  }
  // a stop signal: every suite's process group killed, the Mac fallback's root removed, exit 128 + the signal's number
  // as run.sh does (HUP 129, INT 130, TERM 143)
  const stop = (signal) => {
    killActive()
    for (const cleanup of STOP_CLEANUPS) {
      try {
        cleanup()
      } catch {
        // best effort: the process is stopping
      }
    }
    process.exit(STOP_SIGNALS[signal] ?? 130)
  }
  try {
    if (cmd === 'pack') {
      pack({
        repo: values.repo, sha: values.sha, out: values.out, nodeTarball: values['node-tarball'], arch: values.arch,
        lock: values.lock ?? DEFAULT_LOCK, suites: values.suite ?? [], log,
      })
      return 0
    }
    if (cmd === 'accept') {
      const r = accept({ pack: values.pack, record: values.record, repo: values.repo, sha: values.sha, log })
      if (!r.ok) warn(`refused: ${r.reasons.join('; ')}`)
      return r.exit
    }
    for (const signal of Object.keys(STOP_SIGNALS)) process.once(signal, stop)
    process.once('exit', killActive)
    if (cmd === 'run') {
      return (await runPack({ pack: values.pack, root: values.root, nodeSha256: values['node-sha256'], timeoutS, env, log })).exit
    }
    return (await runMac({ repo: values.repo, sha: values.sha, suites: values.suite ?? [], out: values.out ?? null, timeoutS, env, log })).exit
  } catch (error) {
    if (error instanceof Refusal) {
      warn(`refused: ${error.message}`)
    } else {
      warn(`node-runner ${cmd} failed: ${error?.stack ?? error}`)
    }
    return 2
  } finally {
    for (const signal of Object.keys(STOP_SIGNALS)) process.removeListener(signal, stop)
    process.removeListener('exit', killActive)
  }
}

function isMain() {
  try {
    return Boolean(process.argv[1]) && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))
  } catch {
    return false
  }
}

if (isMain()) {
  main().then((code) => {
    process.exitCode = code
  })
}
