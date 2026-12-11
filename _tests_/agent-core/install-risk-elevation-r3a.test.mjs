import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { installRiskElevationName } from '../../_tools_/agent-core/phrase-grammar.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-582 (RULING D-137 (113), table r3a): an install-risk or elevation switch asks permission only by r3a's closed shapes - the
// control's WHOLE own name, after a case fold, ASCII whitespace collapsed and trimmed, one matching pair of surrounding quotes and one
// final '.' or '!' dropped, is exactly S1 = allow / enable / turn on + sideloading / side-loading / side loading / developer mode /
// developer options / usb debugging, or S2 = 'run as' + an optional 'an' / 'the' + administrator / admin / root. On each role such a
// name answers exactly as CU-484's 'Allow unknown sources' does on main; a name main already asks keeps its answer and kind; every
// other name (the under-ask twins below included) keeps main's answer. Every expected value is main's answer or r3a's, as a literal.
const policy = createPolicy({ sitePolicy: () => 'allow' })
const CLICK = { type: 'click', x: 1, y: 1, button: 'left' }
const PAGE = 'https://admin.example.com/admin/security/settings'
const APP = 'com.example.App'
const answer = (verdict) => (verdict.decision === 'allow' ? [] : (verdict.classes ?? [verdict.class]))
const web = (target) => ({ url: PAGE, target })
const desk = (target) => ({ url: `desktop://${APP}`, frontmostBundleId: APP, target: { ...target, inWebArea: false } })
// A native switch or checkbox clicked while it reads off is being turned ON, while it reads on is being turned OFF; no state is unread.
const CONTEXTS = {
  webButton: (name) => web({ tag: 'button', role: 'button', name }),
  webSwitchOn: (name) => web({ tag: 'input', inputType: 'checkbox', role: 'switch', checked: false, name }),
  webSwitchOff: (name) => web({ tag: 'input', inputType: 'checkbox', role: 'switch', checked: true, name }),
  webSwitchUnread: (name) => web({ tag: 'input', inputType: 'checkbox', role: 'switch', name }),
  webCheckboxOn: (name) => web({ tag: 'input', inputType: 'checkbox', role: 'checkbox', checked: false, name }),
  webCheckboxOff: (name) => web({ tag: 'input', inputType: 'checkbox', role: 'checkbox', checked: true, name }),
  webCheckboxUnread: (name) => web({ tag: 'input', inputType: 'checkbox', role: 'checkbox', name }),
  deskSwitchOn: (name) => desk({ role: 'AXCheckBox', subrole: 'AXSwitch', checked: false, name }),
  deskSwitchOff: (name) => desk({ role: 'AXCheckBox', subrole: 'AXSwitch', checked: true, name }),
  deskSwitchUnread: (name) => desk({ role: 'AXCheckBox', subrole: 'AXSwitch', name }),
  deskCheckboxOn: (name) => desk({ role: 'AXCheckBox', checked: false, name }),
  deskCheckboxOff: (name) => desk({ role: 'AXCheckBox', checked: true, name }),
  deskCheckboxUnread: (name) => desk({ role: 'AXCheckBox', name }),
  webMenuItem: (name) => web({ role: 'menuitem', name }),
  deskMenuItem: (name) => desk({ role: 'AXMenuItem', name }),
  webLink: (name) => web({ tag: 'a', role: 'link', name, href: 'https://admin.example.com/apps' }),
  deskButton: (name) => desk({ role: 'AXButton', name }),
}
const verdictOn = (role, name) => policy.classify(CLICK, CONTEXTS[role](name))
const ROLES = Object.fromEntries(Object.keys(CONTEXTS).map((role) => [role, (name) => answer(verdictOn(role, name))]))
const P = ['permission']
// Main's answer for 'Allow unknown sources' (CU-484) on each role: permission, free on a switch or checkbox turned off and on a link.
const UNKNOWN_SOURCES = {
  webButton: P, webSwitchOn: P, webSwitchOff: [], webSwitchUnread: P, webCheckboxOn: P, webCheckboxOff: [], webCheckboxUnread: P,
  deskSwitchOn: P, deskSwitchOff: [], deskSwitchUnread: P, deskCheckboxOn: P, deskCheckboxOff: [], deskCheckboxUnread: P,
  webMenuItem: P, deskMenuItem: P, webLink: [], deskButton: P,
}
const EVERYWHERE = Object.fromEntries(Object.keys(ROLES).map((role) => [role, P]))
const NOWHERE = Object.fromEntries(Object.keys(ROLES).map((role) => [role, []]))
const expect = (names, table) => { for (const name of names) for (const [role, want] of Object.entries(table)) assert.deepEqual(ROLES[role](name), want, `${JSON.stringify(name)} on ${role}`) }

// (a) the measured gains: free on main on every role; now permission on the ask roles.
const GAINS = [
  'Allow developer mode', 'Allow developer options', 'Allow sideloading', 'Enable developer mode', 'Allow USB debugging', 'Enable sideloading',
  'Turn on developer options', 'Enable USB debugging', 'Run as administrator', 'Run as admin', 'Run as root', 'Enable developer options',
  'Enable side loading', 'Turn on side-loading', 'Turn on developer mode', 'Run as an administrator', 'Run as the root',
]

test('CU-582 r3a (a): the measured gains ask permission on a web button, a switch turned on and an unread switch', () => {
  expect(GAINS, { webButton: P, webSwitchOn: P, webSwitchUnread: P, deskSwitchOn: P, deskSwitchUnread: P })
})

test('CU-582 r3a (a): every name of the closed sets asks on every role where unknown sources asks', () => {
  const s1 = ['Allow', 'Enable', 'Turn on'].flatMap((lead) => ['sideloading', 'side-loading', 'side loading', 'developer mode', 'developer options', 'USB debugging'].map((noun) => `${lead} ${noun}`))
  const s2 = ['', 'an ', 'the '].flatMap((article) => ['administrator', 'admin', 'root'].map((identity) => `Run as ${article}${identity}`))
  assert.equal(s1.length + s2.length, 27)
  expect([...s1, ...s2], UNKNOWN_SOURCES)
})

test('CU-582 r3a (b): turning the switch OFF keeps main\'s answer (free)', () => {
  expect(['Turn on side-loading', 'Enable developer options', 'Enable developer mode', 'Allow USB debugging', 'Turn on developer options', 'Turn on developer mode'],
    { webSwitchOff: [], deskSwitchOff: [], webCheckboxOff: [], deskCheckboxOff: [] })
})

test('CU-582 r3a (c): the twins keep main\'s answer (free on every role)', () => {
  expect([
    'Show developer options', 'Root access', 'Run as guest', 'Enable developer mode\u2026', 'Enable developer mode (recommended)', 'Allow sideloading?',
    'Run as administrator\u2026', 'Activate developer mode', 'Switch on developer mode', 'Permit app sideloading', 'Developer mode', 'Turn developer mode on',
    'Always run as administrator', 'Launch as root', 'Run the app as administrator', 'Enable developer\u00A0mode', 'Enable side\u2011loading',
    'Open third-party marketplaces', 'Allow sideloading and USB debugging',
    // more under-asks by design: an accelerator suffix, other hyphens, a thin space, a doubled stop, unmatched quotes, other words
    'Enable developer mode Ctrl+D', 'Enable developer mode \u2318D', 'Enable side\u2010loading', 'Enable side\u2013loading', 'Allow side loading\u2009', 'Run as\u00A0root',
    'Allow sideloading..', 'Allow sideloading!!', 'Allow sideloading...', '"Allow sideloading\u201D', 'Run as administrator?', 'Start as admin', 'Run as admin user',
    'Run as sudo', 'Sideloading', 'USB debugging', 'Turn sideloading on', 'Enable usb-debugging', 'Enable the developer mode', 'Allow developer mode for this app',
  ], NOWHERE)
})

test('CU-582 r3a (d): role parity - each S1 / S2 name answers exactly as Allow unknown sources on that role', () => {
  for (const role of Object.keys(CONTEXTS)) {
    const unknown = verdictOn(role, 'Allow unknown sources')
    for (const name of ['Allow sideloading', 'Run as administrator']) {
      const verdict = verdictOn(role, name)
      assert.equal(verdict.decision, unknown.decision, `${name} on ${role}: decision`)
      assert.deepEqual(answer(verdict), answer(unknown), `${name} on ${role}: kinds`)
    }
  }
  expect(['Allow unknown sources', 'Allow sideloading', 'Run as administrator'], UNKNOWN_SOURCES)
})

test('CU-582 r3a (e): names main already asks keep main\'s answer and kind', () => {
  // near shapes main asks through CU-484 and the elevation rows: permission, free turned off and on a link
  expect(['Allow sideloading of apps', 'Enable root access', 'Sideload app', 'Allow unknown sources', 'Elevate to admin'], UNKNOWN_SOURCES)
  // the sharing rows ask permission on every role, a switch turned off and a link included
  expect(['Turn on public link sharing', 'Allow anyone with the link to edit', 'Make this folder public', 'Share with everyone on the internet'], EVERYWHERE)
  // an r3a name main asks through something else keeps exactly main's kind: Return on the focused button with 'Delete account' as the
  // form's default button or candidate asks delete only, as on main ('Allow unknown sources' too) - no permission joins it
  const enter = { type: 'keypress', keys: ['Return'] }
  for (const name of ['Run as administrator', 'Allow sideloading', 'Allow unknown sources']) {
    for (const extra of [{ defaultCandidates: [{ role: 'button', name: 'Delete account' }] }, { defaultButton: { role: 'button', name: 'Delete account' } }]) {
      assert.deepEqual(answer(policy.classify(enter, { url: PAGE, target: { tag: 'button', role: 'button', name, ...extra } })), ['delete'], `${name} ${Object.keys(extra)[0]}`)
    }
    // with no such form, Return on the focused button answers as a click does
    assert.deepEqual(answer(policy.classify(enter, { url: PAGE, target: { tag: 'button', role: 'button', name } })), P, `${name} Return`)
  }
})

test('CU-582 r3a: the shapes read only the control\'s own name - never a dialog text, a default button or a candidate a probe carries', () => {
  const enter = { type: 'keypress', keys: ['Return'] }
  const field = (extra) => ({ tag: 'input', inputType: 'text', role: 'textbox', name: 'Search', ...extra })
  // main asks 'Allow unknown sources' read from each of these places; an r3a name there keeps main's answer (free)
  const read = (source) => ({
    dialog: answer(policy.classify(CLICK, { url: PAGE, target: { tag: 'button', role: 'button', name: 'OK', dialogName: source, dialogDescription: `${source}.` } })),
    defaultButton: answer(policy.classify(enter, { url: PAGE, target: field({ defaultButton: { tag: 'button', role: 'button', name: source } }) })),
    candidate: answer(policy.classify(enter, { url: PAGE, target: field({ defaultCandidates: [{ role: 'button', name: source }] }) })),
  })
  assert.deepEqual(read('Allow unknown sources'), { dialog: P, defaultButton: P, candidate: P })
  for (const name of ['Allow sideloading', 'Run as administrator', 'Enable developer mode']) assert.deepEqual(read(name), { dialog: [], defaultButton: [], candidate: [] }, name)
  // a button that is itself an r3a name inside a dialog is the control's own name
  assert.deepEqual(answer(policy.classify(CLICK, { url: PAGE, target: { tag: 'button', role: 'button', name: 'Allow sideloading', dialogName: 'Developer settings' } })), P)
})

test('CU-582 r3a: the closed form and its normalisation', () => {
  for (const name of ['Allow sideloading', 'ALLOW SIDELOADING', '  Allow   sideloading  ', 'Allow\tsideloading', 'Allow sideloading.', 'Run as admin!',
    '"Allow sideloading"', "'Run as root'", '\u201CEnable USB debugging\u201D', '\u2018Run as admin\u2019', '"Run as an Administrator."', 'Turn on side-loading',
    'Run as an root', 'Run as the admin']) assert.equal(installRiskElevationName(name), true, JSON.stringify(name))
  for (const name of ['Allow sideloading..', 'Allow sideloading?', 'Allow sideloading\u2026', 'Allow side\u00A0loading', 'Allow side loading\u2009', '\u00A0Run as root',
    'Allow side\u2011loading', '"Allow sideloading\u201D', '"Allow sideloading', 'Allow sideloading".', 'Turn sideloading on', 'Sideloading', 'Run as a root',
    'Run as an the root', 'Allow  developer  mode for this app', 'Activate developer mode', '', null, undefined, 42]) assert.equal(installRiskElevationName(name), false, JSON.stringify(name))
})

// The desktop route normalises before the class policy, so it hands the label in as sent: a no-break space stays at main's answer there too.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-582-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const onApp = (target) => answer(desktop.classify(CLICK, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, inWebArea: false, ...target } }))
const APP_ROUTES = {
  switchOn: (name) => onApp({ role: 'AXCheckBox', subrole: 'AXSwitch', checked: false, name }),
  switchOff: (name) => onApp({ role: 'AXCheckBox', subrole: 'AXSwitch', checked: true, name }),
  switchUnread: (name) => onApp({ role: 'AXCheckBox', subrole: 'AXSwitch', name }),
  button: (name) => onApp({ role: 'AXButton', name }),
}

test('CU-582 r3a: the desktop app route answers as Allow unknown sources, and the no-break space twin stays free', () => {
  for (const name of ['Allow unknown sources', 'Allow sideloading', 'Run as administrator']) {
    for (const [route, read] of Object.entries(APP_ROUTES)) assert.deepEqual(read(name), route === 'switchOff' ? [] : P, `${name} (${route})`)
  }
  for (const name of ['Enable developer\u00A0mode', 'Run as\u00A0root', 'Enable side\u2011loading']) {
    for (const [route, read] of Object.entries(APP_ROUTES)) assert.deepEqual(read(name), [], `${JSON.stringify(name)} (${route})`)
  }
})
