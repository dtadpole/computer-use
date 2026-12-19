import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { frameFor } from '../../_environments_/macos-desktop/coords.mjs'
import { REQUEST_FIELDS } from '../../_environments_/macos-desktop/helper-link.mjs'
import { planAction } from '../../_environments_/macos-desktop/input-plan.mjs'
import { BUNDLE_ID } from '../../_environments_/macos-desktop/launch.mjs'

/**
 * Static checks of the Swift helper's sources (moved here from the macos-desktop suite with the helper, D-026): the
 * APIs that can raise a TCC prompt or touch the pasteboard are absent, gated APIs live only where the grant check
 * guards them, and the protocol tables and the bundle id agree with the Node driver.
 */

const HELPER = fileURLToPath(new URL('../../_environments_/macos-desktop/helper/', import.meta.url))
const SOURCES = join(HELPER, 'Sources')
const files = Object.fromEntries(readdirSync(SOURCES).filter((name) => name.endsWith('.swift')).map((name) => [name, readFileSync(join(SOURCES, name), 'utf8')]))
/** Code without comments, so documentation may name the APIs it refuses to call. */
const code = Object.fromEntries(Object.entries(files).map(([name, text]) => [name, text.split('\n').map((line) => line.replace(/\/\/.*$/, '')).join('\n')]))
const where = (pattern) => Object.entries(code).filter(([, text]) => pattern.test(text)).map(([name]) => name).sort()

test('no prompting, pasteboard or legacy capture API appears in the helper code, except the owner\'s --request-grants', () => {
  const forbidden = [
    /CGRequestPostEventAccess/, /CGRequestListenEventAccess/, /IOHIDRequestAccess/,
    /UIPasteboard/, /CGWindowListCreateImage/, /CGDisplayCreateImage/, /CGDisplayStream/,
    /kCGWindowName/, /kCGWindowOwnerName/, /NSAppleScript/, /Process\(\)/, /SecKeychain/, /SecItemCopyMatching/,
  ]
  for (const pattern of forbidden) assert.deepEqual(where(pattern), [], String(pattern))
  // CU-151: the pasteboard appears as its change count - a number, never content (D-031, D-056) - and, since CU-377
  // (cu-coordinator 21:45Z, helper 0.2.65), once as its type names, which go straight into PasteboardTypes.hasFile so
  // only a Bool leaves (a file URL type present or not: no path, no content, D-060). No content or write API anywhere.
  const pasteboardUses = Object.entries(code).flatMap(([name, text]) => [...text.matchAll(/NSPasteboard[\w.]*/g)].map((match) => `${name}: ${match[0]}`))
  assert.deepEqual(pasteboardUses, ['SystemCapabilities.swift: NSPasteboard.general.changeCount', 'SystemCapabilities.swift: NSPasteboard.general.types'], 'only the change count and the type names')
  for (const pattern of [/\.string\(forType/, /\.data\(forType/, /propertyList\(forType/, /readObjects\(/, /pasteboardItems/, /clearContents\(/,
    /setString\(/, /setData\(/, /writeObjects\(/, /declareTypes\(/]) {
    assert.deepEqual(where(pattern), [], `no pasteboard content or write API: ${pattern}`)
  }
  const typeReads = Object.entries(code).flatMap(([name, text]) => text.split('\n').filter((line) => /\.types\b/.test(line)).map((line) => `${name}: ${line.trim()}`))
  assert.deepEqual(typeReads, ['SystemCapabilities.swift: func pasteboardHasFile() -> Bool? { PasteboardTypes.hasFile(NSPasteboard.general.types?.map { $0.rawValue }) }'],
    'the type names are read in one place, and only a Bool (PasteboardTypes.hasFile) leaves it')
  // The two prompts the owner asked for (2026-11-05) live in RequestGrants.swift alone, reached only from main.swift's
  // --request-grants case - never from serving, the self-test or the dry run.
  for (const pattern of [/CGRequestScreenCaptureAccess\(\)/, /AXIsProcessTrustedWithOptions\(/, /kAXTrustedCheckOptionPrompt/]) {
    assert.deepEqual(where(pattern), ['RequestGrants.swift'], String(pattern))
  }
  assert.deepEqual(where(/GrantRequest\.run\(/), ['main.swift'])
  // WindowServer's owner list (2026-11-05): owners only, in one place; names never read (forbidden above).
  assert.deepEqual(where(/CGWindowListCopyWindowInfo/), ['SystemCapabilities.swift'])
  assert.match(code['main.swift'], /case \.requestGrants:\n  exit\(GrantRequest\.run\(/, 'only the --request-grants command reaches it, and it exits')
  assert.doesNotMatch(code['RequestGrants.swift'], /SCShareableContent|SCScreenshotManager|CGEvent|tapCreate|CGPreflightListenEventAccess\(\) *\{/, 'it captures nothing, posts nothing, installs no tap')
})

test('grants are read only through the prompt-free preflights', () => {
  assert.deepEqual(where(/CGPreflightScreenCaptureAccess\(\)/), ['Policy.swift', 'SystemCapabilities.swift'])
  assert.deepEqual(where(/CGPreflightPostEventAccess\(\)/), ['Policy.swift', 'SystemCapabilities.swift'])
  assert.deepEqual(where(/AXIsProcessTrusted\(\)/), ['LocalInput.swift', 'Policy.swift', 'SystemCapabilities.swift'])
  assert.match(code['LocalInput.swift'], /let active = AXIsProcessTrusted\(\)\n    guard active \|\| CGPreflightListenEventAccess\(\) else \{ return false \}[\s\S]*CGEvent\.tapCreate/, 'the tap only when a grant already allows it')
  assert.deepEqual(where(/CGEvent\.tapCreate/), ['LocalInput.swift'])
  assert.match(code['LocalInput.swift'], /options: active \? \.defaultTap : \.listenOnly/, 'active pass-through with Accessibility, else listen-only')
  assert.match(code['LocalInput.swift'], /return Unmanaged\.passUnretained\(event\)\n\}/, 'the callback hands every event back unchanged')
})

test('capture and input APIs live only in the live capabilities, behind the dispatcher\'s grant check', () => {
  assert.deepEqual(where(/SCShareableContent|SCScreenshotManager|SCContentFilter/), ['SystemCapabilities.swift'])
  assert.deepEqual(where(/\.post\(tap:|postToPid/), ['SystemCapabilities.swift'])
  assert.deepEqual(where(/AXUIElementCopyElementAtPosition/), ['Accessibility.swift'])
  assert.match(code['SystemCapabilities.swift'], /guard CGPreflightScreenCaptureAccess\(\) else/, 'capture re-checks its grant')
  assert.match(code['SystemCapabilities.swift'], /guard CGPreflightPostEventAccess\(\)/, 'posting re-checks its grant')
  assert.match(code['Events.swift'], /CGEventSource\(stateID: \.privateState\)/, 'a private event source')
  assert.match(code['Events.swift'], /setIntegerValueField\(\.eventSourceUserData, value: HelperIdentity\.eventTag\)/, 'every event tagged')
  assert.match(code['Policy.swift'], /static let eventTag: Int64 = 0x4355_5345/, 'the tag is CUSE (input-and-targets.md)')
  assert.match(code['SystemCapabilities.swift'], /SCContentFilter\(display: scDisplay, including: included\)/, 'a window-scoped filter, rebuilt per capture (0.4.6)')
  assert.match(code['SystemCapabilities.swift'], /CaptureScope\.approves\(sckBundleId: window\.owningApplication\?\.bundleIdentifier, appKitBundleId: owners\[window\.windowID\]\.flatMap \{ Accessibility\.bundleId\(pid: \$0\) \}/, 'each window owner checked by WindowServer pid through AppKit too')
  assert.doesNotMatch(code['SystemCapabilities.swift'], /including: apps|applicationName|kCGWindowOwnerName/, 'never an app-level or name match')
  // CU-240: the gate reads the one grant it needs (re-read only after an earlier true) and refuses before the switch.
  assert.match(code['Dispatcher.swift'], /if let grant = request\.grant, let check = request\.grantCheck \{\n\s+let outcome = checkGrant\(check\)\n\s+if !outcome\.granted \{\n\s+return refuse\(/, 'the grant check precedes every call')
  assert.match(code['Dispatcher.swift'], /let outcome = GrantRecheck\.check\(seenTrue: seen, read: \{ capabilities\.grant\(name\) \}/, 'a gate re-reads only through GrantRecheck')
})

test('the boundary of D-029 is wired: peer check, one instance, indicator, the connect window', () => {
  // CU-303: a start that cannot hold a grant (dry run, simulated ungranted) reads no TCC; a live start settles them.
  assert.match(code['main.swift'], /let grantsAtStart = GrantRecheck\.atStart\(mayHoldGrants: options\.mayHoldGrants, read: \{ Grants\.preflight\(\) \}, sleep: \{ Thread\.sleep\(forTimeInterval: \$0\) \}\)\nlet boundary = options\.boundaryApplies\(grantsAtStart: grantsAtStart\)/)
  assert.match(code['Policy.swift'], /static func atStart\(mayHoldGrants: Bool, read: \(\) -> Grants, sleep: \(TimeInterval\) -> Void\) -> Grants \{\n    mayHoldGrants \? settled\(read: read, sleep: sleep\) : \.none\n  \}/, 'only a start that may hold grants reads them')
  assert.doesNotMatch(code['main.swift'], /^(?!.*GrantRecheck\.atStart\().*Grants\.preflight\(\)/m, 'main.swift reads TCC only through atStart')
  assert.match(code['main.swift'], /if options\.lockPath != nil && grantsAtStart\.any \{\n  link\.shutdown\(\)\n  fail\(/, 'a granted helper always takes the shared lock')
  assert.match(code['main.swift'], /let forcedUngranted = options\.simulateUngranted \|\| \(options\.mayHoldGrants && !boundary\)/, 'no grant at the start, none for the run')
  assert.match(code['main.swift'], /if boundary && !SingleInstance\.acquire\(at: options\.lockPath \?\? SingleInstance\.lockPath\)/)
  // CU-837: the options-only lock (--enforce-boundary), then the connect, then the grant read, then the lock for any
  // other boundary run, then the peer check - a launch with no client asks TCC nothing, and a second enforced helper
  // still exits 4 before it connects.
  const main = code['main.swift']
  const order = ['SingleInstance.acquire(', 'SocketLink.connect(path: path, timeout: 10)', 'GrantRecheck.atStart(',
    'if boundary && !lockedBeforeConnect && !SingleInstance.acquire(', 'PeerCheck.peer(']
  for (const text of order) assert.notEqual(main.indexOf(text), -1, text)
  for (let i = 1; i < order.length; i += 1) assert.ok(main.indexOf(order[i - 1]) < main.indexOf(order[i]), `${order[i - 1]} comes before ${order[i]}`)
  assert.match(main, /let boundary = options\.boundaryCertain\n  if boundary && !SingleInstance\.acquire\(/, 'the lock before the connect is decided from the options alone')
  assert.match(code['Arguments.swift'], /var boundaryCertain: Bool \{ mayHoldGrants && enforceBoundary \}/, 'only --enforce-boundary settles the boundary before the grant read')
  assert.match(main, /if boundary && !lockedBeforeConnect && !SingleInstance\.acquire\(at: options\.lockPath \?\? SingleInstance\.lockPath\) \{\n  link\.shutdown\(\)\n  fail\("another helper is running/, 'a granted run takes the lock after its grant read and shuts its link down when refused')
  assert.match(main, /case \.bare:\n\s*note\("bare launch: no command and no client - exiting"\)\n  exit\(0\)/, 'a bare launch exits 0')
  assert.ok(main.indexOf('case .bare:') < main.indexOf('SystemCapabilities()'), 'a bare launch exits before anything live is made or read')
  assert.match(code['main.swift'], /if boundary \{ Indicator\.show\(\) \}\n\nlink\.send\(dispatcher\.hello/, 'the indicator is up before the hello')
  assert.match(code['main.swift'], /DispatchSource\.makeSignalSource/, 'a quit releases held input')
  assert.match(code['main.swift'], /PeerCheck\.refusal\(peer/)
  // CU-299: the compiled ~/computer-use roots are gone; only a configured checkout's entry points are served.
  assert.doesNotMatch(code['PeerCheck.swift'], /static let layouts|func checkoutRoot|func projectRoot|func isAllowedEntry/, 'no compiled checkout root remains (CU-299)')
  assert.match(code['PeerCheck.swift'], /guard configured else \{ return "the peer's script is not an allowed entry point" \}/, 'only a configured checkout admits a peer (CU-299)')
  assert.match(code['main.swift'], /"none - every peer is refused"/, 'the start line says when no checkout is configured')
  assert.match(code['PeerCheck.swift'], /guard trustedForConfig\(path, ownUid: ownUid\), trustedForConfig\(\(path as NSString\)\.deletingLastPathComponent, ownUid: ownUid\) else \{\n      return \(\[\], /, 'the config and its folder are this user\'s alone before any entry is read (CU-299)')
  assert.match(code['main.swift'], /Indicator\.show\(\)/)
  assert.match(code['main.swift'], /SocketLink\.connect\(path: path, timeout: 10\)/)
  assert.match(code['main.swift'], /cap\.schedule\(deadline: \.now\(\) \+ options\.maxRunSeconds\)/, 'the wall-time cap')
  assert.match(code['Arguments.swift'], /var mayHoldGrants: Bool \{ !dryRun && !simulateUngranted \}/)
})

test('every peer entry point in Swift exists, and the boundary stand-in only waits for the hello and says bye (design 0.3.5)', () => {
  const list = /static let entryPoints = \[([\s\S]*?)\]/.exec(code['PeerCheck.swift'])
  assert.notEqual(list, null)
  const entries = [...list[1].matchAll(/"([^"]+)"/g)].map((m) => m[1])
  assert.deepEqual(entries, ['_tools_/agent-core/cli.mjs', '_tools_/computer-use-mcp/server.mjs', '_evaluators_/desktop-suite/run.mjs', '_verifiers_/desktop-helper-boundary/stand-in-driver.mjs'])
  const project = fileURLToPath(new URL('../../', import.meta.url))
  for (const entry of entries) assert.ok(existsSync(join(project, entry)), `${entry} exists`)
  const standIn = readFileSync(join(project, '_verifiers_/desktop-helper-boundary/stand-in-driver.mjs'), 'utf8')
  const sends = [...standIn.matchAll(/socket\.write\(([^\n]*)\)/g)].map((m) => m[1])
  assert.equal(sends.length, 1, 'the stand-in writes to the helper once')
  assert.match(sends[0], /type: 'bye'/, 'and that write is bye')
  for (const request of ['capture', 'input', 'scope', 'hitTest', 'focused', 'screenText', 'watch', 'pauseOnLocalInput', 'simulateLocalInput']) {
    assert.doesNotMatch(standIn, new RegExp(`type: ['"]${request}['"]`), `the stand-in never sends ${request}`)
  }
})

test('the unified log carries reason codes, pids and exit codes only - never the token, a title, text or an event', () => {
  const lines = [...files['main.swift'].matchAll(/\b(?:note|endRun)\(("[^\n]*)\)/g)].map((m) => m[1])
  assert.ok(lines.length >= 10, `start, peer decision and every end are logged (${lines.length})`)
  for (const line of lines) assert.doesNotMatch(line, /token|title|text|event|png|path/i, line)
  assert.deepEqual(Object.keys(code).filter((file) => /Logger\(|os_log|NSLog\(/.test(code[file])), ['main.swift'], 'one place logs')
})

test('the bundle id is the same in Swift, build.sh and launch.mjs', () => {
  assert.equal(BUNDLE_ID, 'com.reflection.cu-helper')
  assert.match(files['Policy.swift'], new RegExp(`static let bundleId = "${BUNDLE_ID.replace(/\./g, '\\.')}"`))
  assert.match(readFileSync(join(HELPER, 'build.sh'), 'utf8'), new RegExp(`^BUNDLE_ID="${BUNDLE_ID.replace(/\./g, '\\.')}"`, 'm'))
})

/** Parse a Swift `[String: Set<String>]` literal such as `"scope": ["bundleIds"],` from one static table. */
function swiftTable(name) {
  const block = new RegExp(`static let ${name}: \\[String: Set<String>\\] = \\[([\\s\\S]*?)\\n  \\]`).exec(files['Protocol.swift'])
  assert.notEqual(block, null, name)
  const table = {}
  for (const match of block[1].matchAll(/"(\w+)": \[([^\]]*)\]/g)) table[match[1]] = [...match[2].matchAll(/"(\w+)"/g)].map((m) => m[1]).sort()
  return table
}

test('the Swift request table is the driver\'s, request for request and field for field, seams included', () => {
  const swift = swiftTable('fields')
  const node = Object.fromEntries(Object.entries(REQUEST_FIELDS).map(([type, fields]) => [type, [...fields].sort()]))
  assert.deepEqual(swift, node)
})

test('every event the planner emits has exactly the fields the Swift helper requires for its kind', () => {
  const swift = swiftTable('eventFields')
  const frame = frameFor({ originPt: { x: 0, y: 0 }, sizePt: { width: 800, height: 600 }, scale: 1 }, 1)
  const actions = [
    { type: 'click', x: 1, y: 1, button: 'back', keys: ['SHIFT'] }, { type: 'double_click', x: 1, y: 1 }, { type: 'triple_click', x: 1, y: 1 },
    { type: 'move', x: 1, y: 1 }, { type: 'drag', path: [{ x: 1, y: 1, holdMs: 500 }, { x: 90, y: 9 }] }, { type: 'scroll', x: 1, y: 1, scroll_x: 3, scroll_y: -3 },
    { type: 'keypress', keys: ['META', 'A'] }, { type: 'type', text: 'a\tb\nc' },
  ]
  const seen = new Set()
  for (const action of actions) {
    for (const event of planAction(action, frame).input) {
      seen.add(event.kind)
      assert.deepEqual(Object.keys(event).sort(), swift[event.kind], `${action.type} ${event.kind}`)
    }
  }
  assert.deepEqual([...seen].sort(), Object.keys(swift).sort(), 'the planner uses every kind the helper knows (a drag\'s dwell is the hold step, CU-64)')
})

test('the live capture and the dry run include the menu bar only on the display that holds its strip (CU-51)', () => {
  const live = readFileSync(join(HELPER, 'Sources', 'SystemCapabilities.swift'), 'utf8')
  const dry = readFileSync(join(HELPER, 'Sources', 'DryRun.swift'), 'utf8')
  assert.match(live, /approvedMenuBar\(scope: request\.scope\)\.flatMap \{ MenuBarPlan\.include\(strip: \$0\.strip, display: bounds\)/, 'the live capture no longer gates the menu bar on its display')
  assert.match(live, /filter\.includeMenuBar = menuBar != nil/, 'the menu bar is included apart from the gated plan')
  assert.match(dry, /MenuBarPlan\.include\(strip: strip, display: request\.display\.bounds\)/, 'the dry run no longer models the gate')
})

test('the live capture is configured by CaptureConfig, which scales the source to the requested pixels (CU-74)', () => {
  const live = readFileSync(join(HELPER, 'Sources', 'SystemCapabilities.swift'), 'utf8')
  assert.match(live, /let config = CaptureConfig\.make\(area: request\.area, displayBounds: bounds, widthPx: request\.widthPx, heightPx: request\.heightPx\)/, 'the capture builds its configuration elsewhere')
  assert.match(live, /config\.scalesToFit = true/, 'ScreenCaptureKit would draw native pixels into a larger buffer (CU-74)')
  assert.equal((live.match(/SCStreamConfiguration\(\)/g) ?? []).length, 1, 'a second configuration bypasses CaptureConfig')
})

// CU-180: only the hit test lifts a point's element to its control; Q-D12's desktop reading, the owner and pid checks
// and the text-entry scan keep the raw element (cu-verifier: a lifted role must not change how a Finder drag is read).
test('only hitTest reads the lifted action target; desktop(at:) and the pid checks read the raw element', () => {
  const source = readFileSync(join(SOURCES, 'SystemCapabilities.swift'), 'utf8')
  const lifted = [...source.matchAll(/Accessibility\.actionTarget\(at:/g)].length
  assert.equal(lifted, 1, 'one reader of the lifted target')
  const hitTest = source.slice(source.indexOf('func hitTest('), source.indexOf('func focused('))
  assert.match(hitTest, /Accessibility\.actionTarget\(at: point\)/)
  const desktop = source.slice(source.indexOf('func desktop(at point'), source.indexOf('func hitTest('))
  assert.match(desktop, /Accessibility\.element\(at: point\)/)
  assert.doesNotMatch(desktop, /actionTarget/)
})

test('CU-329: the AXManualAccessibility write is read first and restored at bye, at every other end and on the watchdog path', () => {
  const caps = readFileSync(join(SOURCES, 'SystemCapabilities.swift'), 'utf8')
  const expose = caps.slice(caps.indexOf('private func exposeTree('), caps.indexOf('private var timeoutsLimited'))
  assert.match(expose, /let prior = Accessibility\.manualAccessibility\(pid: pid\)\n    ManualAccessibilityRestore\.recordRead\(prior\)\n    if ManualAccessibilityRestore\.shouldWrite\(prior: prior\) \{\n      Accessibility\.setManualAccessibility\(pid: pid\)\n      ManualAccessibilityRestore\.remember\(pid\)/, 'read, then write and remember')
  const access = readFileSync(join(SOURCES, 'Accessibility.swift'), 'utf8')
  assert.match(access, /if error == \.noValue \|\| error == \.attributeUnsupported \{ return \.unset \}\n    guard error == \.success, let value else \{ return \.unreadable \}/, 'no value / unsupported mean unset; any other error is a failed read')
  const main = readFileSync(join(SOURCES, 'main.swift'), 'utf8')
  assert.match(main, /link\.shutdown\(\)\n    restoreManualAccessibility\(\)\n    exit\(0\)/, 'bye restores before exit')
  assert.match(main, /dispatcher\.shutdown\(\)\n  restoreManualAccessibility\(\)\n  exit\(0\)/, 'every other end restores before exit')
  assert.match(main, /StoppedMarker\.write\(reason: why[^\n]*\n    restoreManualAccessibility\(\)/, 'the watchdog path restores too')
  assert.match(main, /Accessibility\.setManualAccessibility\(pid: \$0, on: false\)/, 'the restore writes false')
})

test('CU-322: describe() reports inWebArea from the one ancestor walk the panel marker reads, null when it cannot finish', () => {
  const source = readFileSync(join(SOURCES, 'Accessibility.swift'), 'utf8')
  const describe = source.slice(source.indexOf('static func describe('), source.indexOf('static func describe(') + 6000)
  assert.match(describe, /let walk = ancestorWalk\(of: element\)/, 'one walk per described element')
  assert.match(describe, /shape\["inWebArea"\] = WebArea\.contains\(path: walk\.path\.map \{ \$0\.role \}, ending: walk\.ending\)\.map \{ \.bool\(\$0\) \} \?\? \.null/, 'true, false or null')
  const policy = readFileSync(join(SOURCES, 'Policy.swift'), 'utf8')
  assert.match(policy, /if role == Self\.role \{ return true \}\n      if role == "AXWindow" \|\| role == "AXApplication" \{ return false \}/, 'a web area before the window; nothing above it')
  assert.match(policy, /return ending == \.top \? false : nil/, 'an unfinished walk is unknown, never false')
})

test("CU-194: windowOrigin is read from the element's AXWindow's AXPosition, never the element's own frame", () => {
  const source = readFileSync(join(SOURCES, 'Accessibility.swift'), 'utf8')
  const fn = source.slice(source.indexOf('static func windowOrigin(of element'), source.indexOf('static func labelText('))
  assert.match(fn, /elementAttribute\(element, "AXWindow"\)/, 'the AXWindow of the element')
  assert.match(fn, /attribute\(window, "AXPosition"\)/, "that window's AXPosition")
  assert.doesNotMatch(fn, /frame\(element\)|attribute\(element, "AXPosition"\)/, "never the element's own position")
  const start = source.indexOf('static func describe(')
  const describe = source.slice(start, source.indexOf('\n  static func ', start + 1))
  assert.match(describe, /"windowOrigin": windowOrigin\(of: element\)/, 'describe() carries it for the element it describes')
})

test("CU-209: the caption rule and the selection request share one entry test - an entry role counts only when its value is settable", () => {
  const ax = readFileSync(join(SOURCES, 'Accessibility.swift'), 'utf8')
  const caption = ax.slice(ax.indexOf('static func caption('), ax.indexOf('\n  static func ', ax.indexOf('static func caption(') + 1))
  assert.match(caption, /AXUIElementIsAttributeSettable\(element, "AXValue"/)
  assert.match(caption, /Caption\.isEntry\(role: role, settable: canSet\)/)
  const system = readFileSync(join(SOURCES, 'SystemCapabilities.swift'), 'utf8')
  const selection = system.slice(system.indexOf('func selectionSource('), system.indexOf('func sheetPresent('))
  assert.match(selection, /AXUIElementIsAttributeSettable\(element, "AXValue"/)
  assert.match(selection, /Caption\.isEntry\(role: role, settable: canSet\)/)
})

test('every end but bye arms the end watchdog before anything that can wait on a lock (CU-227)', () => {
  const main = code['main.swift']
  const body = main.slice(main.indexOf('func endRun('), main.indexOf('\n}\n', main.indexOf('func endRun(')))
  const arm = body.indexOf('EndWatchdog.arm(')
  assert.ok(arm > 0, 'endRun arms EndWatchdog')
  for (const waits of ['dispatcher.abort()', 'endLock.lock()', 'dispatcher.shutdown()']) {
    assert.ok(body.indexOf(waits) > arm, `the watchdog is armed before ${waits}`)
  }
  assert.match(body, /_exit\(EndWatchdog\.exitCode\)/, 'the watchdog exits with _exit, which runs no atexit handler and takes no lock of ours')
})

test('CU-341 (CU-203): the confirm prompt cannot take a Return - never key or main, no key equivalent on either button', () => {
  const prompt = readFileSync(join(SOURCES, 'ConfirmPrompt.swift'), 'utf8')
  const panel = prompt.slice(prompt.indexOf('private final class PromptPanel'), prompt.indexOf('final class PressButton'))
  assert.match(panel, /override var canBecomeKey: Bool \{ false \}/, 'the panel never becomes key, so a Return typed elsewhere never reaches it')
  assert.match(panel, /override var canBecomeMain: Bool \{ false \}/)
  assert.match(prompt, /for button in \[cancel, confirm\] \{ button\.keyEquivalent = ""/, 'neither Cancel nor Confirm answers Return or Escape')
  const press = prompt.slice(prompt.indexOf('final class PressButton'))
  assert.match(press, /override func performKeyEquivalent\(with event: NSEvent\) -> Bool \{ false \}/, 'a key equivalent never presses a prompt button')
  assert.doesNotMatch(prompt, /keyEquivalent = "\\r"|makeKeyAndOrderFront|NSApp\.activate/, 'nothing makes the prompt key or the helper active')
})

test('CU-349: describe() reports an entry\'s placeholder from AXPlaceholderValue and never reads its AXValue for it', () => {
  const access = readFileSync(join(SOURCES, 'Accessibility.swift'), 'utf8')
  const key = access.split('\n').find((l) => l.includes('"placeholder":'))
  assert.ok(key, 'describe() has a placeholder key')
  // CU-361 (helper 0.2.64): the value is computed once into a local, which the nearbyLabel guard reads too.
  assert.match(key, /"placeholder": \.optionalString\(placeholderValue\),/)
  const line = access.split('\n').find((l) => l.includes('let placeholderValue ='))
  assert.ok(line, 'describe() computes the placeholder into a local')
  assert.match(line, /Placeholder\.applies\(role: role\) \? Placeholder\.pick\(role: role, raw: string\(element, "AXPlaceholderValue"\)\) : nil/)
  for (const l of [key, line]) assert.doesNotMatch(l, /AXValue"/, 'the placeholder is never the field\'s value')
})

test('CU-361: describe() reports a nearby label only for an unnamed entry, from its window\'s static texts, never the entry\'s own value', () => {
  const access = readFileSync(join(SOURCES, 'Accessibility.swift'), 'utf8')
  const line = access.split('\n').find((l) => l.includes('"nearbyLabel":'))
  assert.ok(line, 'describe() has a nearbyLabel key')
  assert.match(line, /Placeholder\.applies\(role: role\) && title == nil && captionValue == nil && placeholderValue == nil \? nearbyLabel\(element\) : nil/,
    'only an entry with no title, caption or placeholder asks for one')
  assert.doesNotMatch(line, /AXValue"/, 'the key\'s line never reads the entry\'s own value')
  assert.match(access, /"caption": \.optionalString\(captionValue\),/, 'the guard reads the same caption describe() reports')
  const start = access.indexOf('private static func nearbyLabel(_ element: AXUIElement) -> String? {')
  assert.ok(start > 0, 'the nearbyLabel helper exists')
  const helper = access.slice(start, access.indexOf('\n  }\n', start))
  assert.match(helper, /guard let box = frame\(element\), let window = elementAttribute\(element, "AXWindow"\)/)
  assert.match(helper, /descendants\(of: window, limit: 400\)/)
  assert.match(helper, /\.filter \{ string\(\$0, "AXRole"\) == "AXStaticText" \}/, 'only static texts are candidates')
  assert.match(helper, /string\(label, "AXValue"\)/, 'a candidate\'s words are the static text\'s AXValue')
  assert.doesNotMatch(helper, /string\(element, "AXValue"\)|attribute\(element, "AXValue"\)/, 'the entry\'s own value is never read')
  assert.match(helper, /NearbyLabel\.pick\(box: box, candidates: candidates\)/)
})

test('CU-507: describe() gives a button inside a sheet or dialog window its dialog words, from a bounded walk and the dialog\'s static texts only', () => {
  const access = readFileSync(join(SOURCES, 'Accessibility.swift'), 'utf8')
  assert.match(access, /if DialogText\.applies\(role: role\), let words = dialogWords\(of: element\) \{/, 'buttons only, through the walk')
  assert.match(access, /shape\["dialogName"\] = \.string\(name\)/)
  assert.match(access, /shape\["dialogDescription"\] = \.string\(description\)/)
  const start = access.indexOf('private static func dialogWords(of element: AXUIElement)')
  assert.ok(start > 0, 'the dialogWords helper exists')
  const helper = access.slice(start, access.indexOf('\n  }\n', start))
  assert.match(helper, /for _ in 0\.\.<DialogText\.maxDepth \{/, 'a bounded ancestor walk')
  assert.match(helper, /DialogText\.isContainer\(role: role, subrole: string\(parent, "AXSubrole"\)\)/)
  assert.match(helper, /DialogText\.walk\(parent, limit: DialogText\.maxTexts, children: children, role: \{ string\(\$0, "AXRole"\) \}\)\n\s*\.filter \{ string\(\$0, "AXRole"\) == "AXStaticText" \}/, 'only the dialog\'s static texts, from the control-skipping walk')
  assert.doesNotMatch(helper, /string\(element, "AXValue"\)|attribute\(element, "AXValue"\)/, 'the button\'s own value is never read')
  const policy = readFileSync(join(SOURCES, 'Policy.swift'), 'utf8')
  assert.match(policy, /static let maxLength = 300\n  static let maxDepth = 12\n  static let maxTexts = 60/)
  // 0.2.71 (cu-developer-two's #737 note): the walk never descends into a control, so a button's own label is no dialog word.
  assert.match(policy, /if !controlRoles\.contains\(role\(next\) \?\? ""\) \{ queue \+= children\(next\) \}/, 'the walk skips control subtrees')
  assert.match(policy, /role == "AXSheet" \|\| \(role == "AXWindow" && containerSubroles\.contains\(subrole \?\? ""\)\)/)
})

test('CU-588: describe() gives a button its form entries from a bounded walk that never reads an entry\'s value', () => {
  const access = files['Accessibility.swift']
  assert.match(access, /if DialogText\.applies\(role: role\), let entries = formEntries\(of: element\) \{ shape\["formEntries"\] = \.array\(entries\.map \{ \.string\(\$0\) \}\) \}/,
    'only a button asks for its form entries')
  const start = access.indexOf('private static func formEntries(of element: AXUIElement)')
  assert.ok(start > 0, 'the formEntries helper exists')
  const helper = access.slice(start, access.indexOf('\n  }\n', start))
  assert.match(helper, /for _ in 0\.\.<DialogText\.maxDepth \{/, 'a bounded ancestor walk to the sheet or dialog')
  assert.match(helper, /DialogText\.walk\(container, limit: FormEntries\.maxScan, children: children, role: \{ string\(\$0, "AXRole"\) \}\)/, 'a bounded walk that skips control subtrees')
  assert.match(helper, /\.prefix\(FormEntries\.maxEntries\)/)
  // cu-researcher's #895 note: a sheet or dialog lends as a whole; in a window only the button's own form - its nearest
  // group, the window only for a flat panel - lends.
  assert.match(helper, /if let dialog \{\n\s*entries = scan\(dialog\)/, 'a sheet or dialog keeps its whole scope')
  assert.match(helper, /guard let index = FormEntries\.scope\(chain\.map \{ string\(\$0, "AXRole"\) \}\) else \{ return nil \}\n\s*entries = scan\(chain\[index\]\)/, 'a window lends only the button\'s own group')
  const policySrc = readFileSync(join(SOURCES, 'Policy.swift'), 'utf8')
  assert.match(policySrc, /static let groupRoles: Set<String> = \["AXGroup", "AXScrollArea", "AXSplitGroup", "AXTabGroup", "AXToolbar", "AXLayoutArea"\]/)
  assert.match(helper, /\[titled, string\(entry, "AXDescription"\), string\(entry, "AXPlaceholderValue"\), string\(entry, "AXHelp"\)\]/, 'label, description, placeholder, help')
  assert.doesNotMatch(helper, /string\(entry, "AXValue"\)|attribute\(entry, "AXValue"\)/, 'an entry\'s own value is never read')
  const policy = readFileSync(join(SOURCES, 'Policy.swift'), 'utf8')
  assert.match(policy, /enum FormEntries \{\n  static let maxTexts = 3\n  static let maxLength = 80\n  static let maxScan = 120\n  static let maxEntries = 12/)
})

test('CU-409: describe() reports a formContext only for a button, from a bounded scan that never reads an entry\'s value', () => {
  const access = files['Accessibility.swift']
  assert.match(access, /if role == "AXButton", !FormContext\.windowButtonSubroles\.contains\(subrole \?\? ""\), let form = formContext\(of: element\) \{ shape\["formContext"\] = form \}/,
    'only an AXButton (not a window button) asks for its form')
  const start = access.indexOf('private static func scanForm(')
  assert.ok(start > 0, 'the scan exists')
  const scan = access.slice(start, access.indexOf('\n  }\n', start))
  assert.match(scan, /guard seen < FormContext\.maxScan, Date\(\) < deadline else \{ container\.truncated = true; return \}/, 'bounded in elements and time, and a cut-short scan is marked')
  assert.match(access, /let deadline = Date\(\)\.addingTimeInterval\(FormContext\.budgetSeconds\)/, 'one budget for the whole walk')
  assert.match(files['Policy.swift'], /static let budgetSeconds = 0\.08/)
  assert.match(scan, /if next\.depth < 4/, 'at most 4 deep')
  assert.match(scan, /\["AXDescription", "AXPlaceholderValue", "AXTitle", "AXHelp"\]\.map \{ string\(next\.element, \$0\) \}/, 'an entry gives its label words')
  const entry = scan.slice(scan.indexOf('if role == "AXTextField"'), scan.indexOf('continue', scan.indexOf('if role == "AXTextField"')))
  assert.doesNotMatch(entry, /AXValue/, 'never a text entry\'s value')
  assert.match(scan, /if role == "AXComboBox" \{ container\.selected\.append\(comboText\(next\.element\)\); continue \}/, 'F1: a combo box only through comboText')
  const combo = access.slice(access.indexOf('private static func comboText('), access.indexOf('\n  }\n', access.indexOf('private static func comboText(')))
  assert.match(combo, /return FormContext\.comboText\(value: value, editable: editable, items: items\)/, 'an editable combo gives its value only when it equals an item')
  const walk = access.slice(access.indexOf('static func formContext(of element: AXUIElement) -> JSON? {'))
  assert.match(walk.slice(0, 1200), /containers\.count < FormContext\.maxLevels/, 'at most FormContext.maxLevels ancestors')
  assert.match(files['Policy.swift'], /static let maxLevels = 3\n  static let maxScan = 60\n  static let maxOptions = 3\n  static let maxOptionLength = 24/)
})

test('CU-412: Return candidates come only from a web area whose window reads a positive none, through bounded scans of enabled buttons', () => {
  const caps = files['SystemCapabilities.swift']
  assert.match(caps, /guard DefaultCandidates\.looks\(defaultTitle: read\.button\.object\?\["title"\]\?\.string, defaultRead: read\.read\), Accessibility\.inWebArea\(element\) else \{ return read \}\n        return webCandidates\(of: element, scope: scope, beside: read\.button\)/,
    'a named default, a failed read or a focus outside a web page keeps today\'s answer')
  const access = files['Accessibility.swift']
  const scan = access.slice(access.indexOf('private static func submitButtons('), access.indexOf('\n  }\n', access.indexOf('private static func submitButtons(')))
  assert.match(scan, /guard seen < FormContext\.maxScan, Date\(\) < deadline else \{ return \(buttons, true\) \}/, 'bounded; cut short is truncated')
  assert.match(scan, /\(attribute\(next\.element, "AXEnabled"\) as\? NSNumber\)\?\.boolValue == false/, 'a disabled button is no candidate')
  assert.match(files['Dispatcher.swift'], /if defaultButton\.more \{ reply\["defaultCandidatesMore"\] = \.bool\(true\) \}/)
})

test('CU-418 (b): a toggle state is read from AXValue only behind the toggle-role check', () => {
  const access = files['Accessibility.swift']
  assert.match(access, /if ToggleState\.reads\(role: role\), let checked = ToggleState\.checked\(role: role, value: \(attribute\(element, "AXValue"\) as\? NSNumber\)\?\.intValue\) \{/,
    'the role check comes before the AXValue read')
  assert.match(files['Policy.swift'], /static let roles: Set<String> = \["AXCheckBox", "AXRadioButton"\]/)
})

test('CU-448: describe() reports dialHref as a boolean only, from DialRow\'s bounded walk over roles, parents, children and link URLs', () => {
  const access = code['Accessibility.swift']
  const sets = access.match(/shape\["dialHref"\] = [^\n]*/g) ?? []
  assert.deepEqual(sets, ['shape["dialHref"] = .bool(true)'], 'the one write of the key, true only - never the URL, scheme or number (D-107)')
  const call = access.match(/DialRow\.dialHref\([\s\S]*?\) \{/)?.[0] ?? ''
  assert.match(call, /parent: \{ elementAttribute\(\$0, "AXParent"\) \}, children: \{ children\(\$0\) \}/)
  assert.match(call, /role: \{ string\(\$0, "AXRole"\) \}, url: \{ urlString\(\$0\) \}/)
  assert.deepEqual([...call.matchAll(/"(AX\w+)"/g)].map((m) => m[1]), ['AXParent', 'AXRole'], 'no other attribute is read for it')
  const dial = code['Policy.swift'].match(/enum DialRow \{[\s\S]*?\n\}\n/)?.[0] ?? ''
  assert.ok(dial !== '', 'DialRow is in Policy.swift')
  assert.doesNotMatch(dial, /attribute\(|AXUIElement|\.string\(/, 'DialRow is pure: it reads only through the closures it is given and returns a Bool')
  assert.match(dial, /static let maxUp = 3\n  static let maxDepth = 3\n  static let maxElements = 20\n/)
  assert.match(dial, /static let schemes: Set<String> = \["tel", "sip", "sips", "callto", "facetime", "facetime-audio"\]/)
  const literal = readFileSync(fileURLToPath(new URL('../../_environments_/chrome-browser/page-scripts.mjs', import.meta.url)), 'utf8').match(/const DIAL_HREF = \/(.+)\/(\w*)\n/)
  assert.ok(literal, 'the chrome driver names DIAL_HREF')
  const driver = new RegExp(literal[1], literal[2])
  const helper = ['tel', 'sip', 'sips', 'callto', 'facetime', 'facetime-audio']
  assert.deepEqual(helper.filter((scheme) => !driver.test(`${scheme}:x`) || !driver.test(`${scheme.toUpperCase()}:x`)), [], 'every helper scheme dials in the chrome driver, in any case')
  assert.deepEqual(['telnet', 'facetimes', 'sms', 'mailto', 'facetime-video', 'callt'].filter((scheme) => driver.test(`${scheme}:x`)), [], 'and its near misses do not')
})
