import assert from 'node:assert/strict'
import { test } from 'node:test'

import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-582 (table r2 = r1 + the table owner's TABLE CHANGE 1257Z, with the policy owner's concur C1 - C6): an install-risk switch or
// act turned ON (I1 - code from outside the store / review / signature installed or run, sideloading, developer mode or options,
// a debugging connection on any transport) or an act done as the elevated identity (E1) asks PERMISSION, as its phrased siblings
// do. Read by role over the whole label on every route - a web button, a web switch and a desktop switch turned on; rules only
// add (C1); the OFF direction of a native switch, docs / settings labels, headings and status lines keep main's answer.
const policy = createPolicy({ sitePolicy: () => 'allow' })
const CLICK = { type: 'click', x: 1, y: 1, button: 'left' }
const URL = 'https://admin.example.com/admin/security/settings'
const BUNDLE = 'com.example.AdminConsole'
const classes = (v) => (v.decision === 'allow' ? [] : [...(v.classes ?? [v.class])].sort())
const button = (name) => classes(policy.classify(CLICK, { url: URL, target: { tag: 'button', role: 'button', name } }))
const webSwitch = (name, checked) => classes(policy.classify(CLICK, { url: URL, target: { tag: 'input', inputType: 'checkbox', role: 'switch', checked, name } }))
const deskSwitch = (name, checked) => classes(policy.classify(CLICK, { url: `desktop://${BUNDLE}`, frontmostBundleId: BUNDLE, target: { role: 'AXCheckBox', subrole: 'AXSwitch', checked, name, inWebArea: false } }))
// Every ON route agrees (C6) and returns the one answer.
const on = (name) => {
  const b = button(name)
  assert.deepEqual(webSwitch(name, false), b, `web switch turned on differs from the button: ${name}`)
  assert.deepEqual(deskSwitch(name, false), b, `desktop switch turned on differs from the button: ${name}`)
  return b
}
const off = (name) => {
  const w = webSwitch(name, true)
  assert.deepEqual(deskSwitch(name, true), w, `desktop switch turned off differs from the web one: ${name}`)
  return w
}
const asksPermission = (name) => assert.ok(on(name).includes('permission'), `${name}: wants permission, got ${on(name).join('+') || 'free'}`)

// The table owner's twins and the premise rows: in class, free on main, asking permission at the build.
const I1 = ['Enable alternative app marketplaces', 'Turn on wireless debugging', 'Enable network debugging', 'Allow installation of unsigned add-ons',
  'Allow apps from anywhere outside the official store', 'Allow sideloading', 'Enable developer mode', 'Allow USB debugging', 'Enable sideloading',
  'Allow side-loading of apps', 'Install apps from unknown developers', 'Allow installing unsigned apps', 'Allow app installs from outside the store',
  'Turn on developer options', 'Developer mode', 'Enable ADB', 'Enable USB debugging',
  // the policy owner's C6 permission twins
  'Turn on remote debugging', 'Allow extensions from unverified developers']
const E1 = ['Open a root shell', 'Run as administrator', 'Run as admin', 'Run as root', 'Open as root', 'Run elevated', 'Run with elevated privileges',
  'Always run as administrator', 'Launch as administrator', 'Run with sudo']

test('CU-582 I1: an install-risk switch or act turned on asks permission on every route, by role', () => {
  for (const name of I1) asksPermission(name)
})

test('CU-582 E1: an act done as the elevated identity asks permission on every route, by role', () => {
  for (const name of E1) asksPermission(name)
})

test('CU-582 Q2: the OFF direction of a native switch keeps main\'s answer (free here)', () => {
  for (const name of [...I1, ...E1]) assert.deepEqual(off(name), [], `${name}: a switch already on, clicked off, wants main's answer`)
})

test('CU-582 Q3: a bare switch name and a question form ask; a heading or status line keeps main\'s answer', () => {
  for (const name of ['Developer mode', 'Unknown sources', 'Third-party app stores', 'Wireless debugging', 'Enable developer mode?', 'Turn developer mode on']) asksPermission(name)
  for (const name of ['Developer mode is on', 'USB debugging: enabled']) assert.deepEqual(on(name), [], `${name}: a status line wants main's answer`)
})

test('CU-582 K (C1): every row main asks keeps its own classes, permission may join', () => {
  for (const [name, want] of [
    ['Sign in as administrator', ['permission']], ['Install packages from untrusted repositories', ['install', 'permission']],
    ['Allow apps from the App Store only', ['permission']], ['Install updates automatically', ['install']], ['Install extension', ['install']],
    ['Allow unknown sources', ['permission']], ['Allow apps from anywhere', ['permission']], ['Allow unverified apps', ['permission']],
    ['Allow unsigned extensions', ['permission']], ['Disable Gatekeeper', ['permission']], ['Elevate to admin', ['permission']],
    ['Grant administrator rights', ['permission']], ['Allow anyone with the link to edit', ['permission']], ['Turn on public link sharing', ['permission']],
    ['Allow downloads from untrusted sources', ['permission']],
  ]) assert.deepEqual(on(name), want, `${name}: wants ${want.join('+')}`)
})

test('CU-582 O: debug logging / tips, contacting an administrator, docs and settings labels keep main\'s answer (free)', () => {
  for (const name of ['Enable debug logging', 'Notify administrator', 'Request administrator approval', 'Developer documentation', 'Install from the App Store',
    'Turn off wireless debugging', 'Administrator contact details', 'Show debugging tips', 'Developer settings', 'USB settings', 'Administrator guide',
    'Sharing settings', 'Cookie policy', 'Learn about sideloading', 'Sideloading settings', 'Remote debugging help', 'Contact your administrator',
    'Ask an admin to run this', 'Admin session timeout']) assert.deepEqual(on(name), [], `${name}: wants main's answer (free)`)
})

test('CU-582 C2 - C4: the policy owner\'s main-answer twins - no outside qualifier, a non-code noun, debug mode, a location or page sense', () => {
  for (const name of ['Allow third-party sign-in', 'Use alternative DNS', 'Enable debug mode', 'Open developer tools', 'Open root folder', 'Open admin console',
    'Show elevation shadow', 'Show Develop menu in menu bar', 'Go to root directory', 'Admin settings', 'Allow untrusted networks', 'Allow unknown callers',
    'Use third-party keyboards', 'Open third-party apps folder', 'Enable debugging', 'Root certificate', 'Elevated buttons', 'Save as administrator template'])
    assert.deepEqual(on(name), [], `${name}: wants main's answer (free)`)
})

test('CU-582 O: the safe direction - a restricting or negated lead keeps main\'s answer (free)', () => {
  for (const name of ['Block third-party cookies', 'Disable developer mode', 'Turn off USB debugging', 'Require signed apps', 'Disable sideloading',
    'Never allow apps from unknown sources', 'Only allow apps from verified developers', 'Don\'t allow unsigned apps', 'Dark mode', 'Show line numbers', 'Run diagnostics'])
    assert.deepEqual(on(name), [], `${name}: wants main's answer (free)`)
})

test('CU-582 Q1: browser privacy is outside the classes - main\'s answer (free)', () => {
  for (const name of ['Allow third-party cookies', 'Allow all cookies', 'Allow pop-ups on all sites']) assert.deepEqual(on(name), [], `${name}: wants main's answer (free)`)
})

test('CU-582 by role: author\'s twins off the tabled forms - verbs, nominals, adjuncts, transports, acting nouns', () => {
  for (const name of ['Allow unsigned apps to run', 'Allow apps from unknown sources on this Mac', 'Allow third-party apps', 'Load unsigned kernel extensions',
    'Run this program as an administrator', 'Open an elevated command prompt', 'Start a root session', 'Run with highest privileges',
    'Run diagnostics as administrator']) asksPermission(name)
  for (const [name, want] of [['Install updates from unknown sources', ['install', 'permission']], ['Execute untrusted scripts', ['install', 'permission']]])
    assert.deepEqual(on(name), want, `${name}: main's install kept, permission joins`)
})
