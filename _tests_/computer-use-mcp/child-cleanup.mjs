// A child process a test owns: whatever the test's outcome - pass, failed assertion, timeout - the child is stopped after it
// (t.after), so no server is left reading an open stdin and no test file is kept alive by its pipes. Every wait is bounded and
// fails by name. (Part of CU-811: an unowned server.mjs child under server.test.mjs hung two records gates.)
import { spawn } from 'node:child_process'

/** Spawn `command args` owned by the test `t`: `{ child, stderr(), jsonLines(n, ms), exit(ms) }`. After the test the child's stdin is
 * destroyed and it gets SIGTERM, then SIGKILL if it is still there `killAfterMs` later; the after hook waits for the exit. */
export function ownedChild(t, command, args, options = {}, { killAfterMs = 5_000 } = {}) {
  const child = spawn(command, args, { stdio: ['pipe', 'pipe', 'pipe'], ...options })
  let stdout = ''
  let stderr = ''
  child.stdout.on('data', (chunk) => { stdout += chunk })
  child.stderr.on('data', (chunk) => { stderr += chunk })
  // The exit listener is attached at spawn, so an early exit is never missed.
  const exited = new Promise((resolve) => child.once('exit', (code, signal) => resolve({ code, signal })))
  const gone = () => child.exitCode !== null || child.signalCode !== null
  let closed = false // every stdio stream of the child closed: no more output can come
  child.once('close', () => { closed = true })
  const tail = () => stderr.slice(-500)
  t.after(async () => {
    if (gone()) return
    child.stdin.destroy()
    child.kill('SIGTERM')
    const timer = setTimeout(() => { if (!gone()) child.kill('SIGKILL') }, killAfterMs)
    await exited
    clearTimeout(timer)
  })
  const lines = () => stdout.split('\n').filter(Boolean)
  return {
    child,
    stderr: () => stderr,
    /** The first `n` stdout lines parsed as JSON, waiting at most `ms` for them. */
    async jsonLines(n, ms) {
      const end = Date.now() + ms
      while (lines().length < n) {
        if (closed) throw new Error(`the child exited (${child.exitCode ?? child.signalCode}) after ${lines().length} of ${n} stdout lines; stderr: ${tail()}`)
        if (Date.now() >= end) throw new Error(`${n} stdout lines not seen within ${ms} ms (${lines().length} seen); stderr: ${tail()}`)
        await new Promise((resolve) => setTimeout(resolve, 20))
      }
      return lines().slice(0, n).map((line) => JSON.parse(line))
    },
    /** `{ code, signal }` of the child's exit, waiting at most `ms` for it. */
    exit(ms) {
      let timer
      const late = new Promise((resolve, reject) => { timer = setTimeout(() => reject(new Error(`no exit within ${ms} ms; stderr: ${tail()}`)), ms) })
      return Promise.race([exited, late]).finally(() => clearTimeout(timer))
    },
  }
}
