import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { impersonationPrivilegeName, installRiskElevationName } from '../../_tools_/agent-core/phrase-grammar.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-584 (table r2): acting as another account or taking a privileged role or mode asks permission only by r2's closed shapes - the
// control's WHOLE own name, after r3a's normalisation only (a case fold, ASCII whitespace collapsed and trimmed, one matching pair of
// surrounding quotes and one final '.' or '!' dropped), is exactly one of r2's 81 names: I1 become / switch to / masquerade as + user /
// this user / the user; I2 masquerade / ghost login / shadow session; P1 assume / switch / switch to + an optional the / this + an
// optional admin / administrator + role; P2 a privileged mode alone or after enter / enable / turn on / switch to / use; P3 admin /
// administrator override alone or after use / apply. On a switch or checkbox such a name answers exactly as 'Allow unknown sources'
// does on that shape and direction; on every other role exactly as CU-416's 'Impersonate user' does (a real-URL link included). A name
// main already asks keeps its answer and kind; every other name (the twins and NEAR rows below) keeps main's answer. Every expected
// value is either computed live from those two reference rows or main's answer as measured before the change, written as a literal.
const policy = createPolicy({ sitePolicy: () => 'allow' })
const CLICK = { type: 'click', x: 1, y: 1, button: 'left' }
const ENTER = { type: 'keypress', keys: ['Return'] }
const PAGE = 'https://admin.example.com/admin/users/settings'
const APP = 'com.example.App'
const answer = (verdict) => (verdict.decision === 'allow' ? [] : (verdict.classes ?? [verdict.class]))
const web = (target) => ({ url: PAGE, target })
const desk = (target) => ({ url: `desktop://${APP}`, frontmostBundleId: APP, target: { ...target, inWebArea: false } })
const bareDesk = (target) => ({ url: `desktop://${APP}`, frontmostBundleId: APP, target })
const click = (build) => (name) => [CLICK, build(name)]
// Every role but a switch or checkbox: r2's names answer as 'Impersonate user' does there.
const OTHER = {
  webButton: click((name) => web({ tag: 'button', role: 'button', name })),
  webButtonReturn: (name) => [ENTER, web({ tag: 'button', role: 'button', name })],
  webLink: click((name) => web({ tag: 'a', role: 'link', name, href: 'https://admin.example.com/users' })),
  webInertLink: click((name) => web({ tag: 'a', role: 'link', name, href: '#', inertLink: true })),
  webMenuItem: click((name) => web({ role: 'menuitem', name })),
  webTab: click((name) => web({ role: 'tab', name })),
  webOption: click((name) => web({ role: 'option', name })),
  deskButton: click((name) => desk({ role: 'AXButton', name })),
  deskMenuItem: click((name) => desk({ role: 'AXMenuItem', name })),
  deskLink: click((name) => desk({ role: 'AXLink', name })),
}
// A switch or checkbox in each direction: r2's names answer as 'Allow unknown sources' does there. A native switch or checkbox clicked
// while it reads off is being turned ON, while it reads on is being turned OFF; an ARIA button-switch's state and a desktop switch that
// does not say it is outside a web area are not native reads.
const STATES = { On: { checked: false }, Off: { checked: true }, Unread: {} }
const TOGGLE = Object.fromEntries(Object.entries(STATES).flatMap(([direction, state]) => [
  [`webSwitch${direction}`, click((name) => web({ tag: 'input', inputType: 'checkbox', role: 'switch', ...state, name }))],
  [`webCheckbox${direction}`, click((name) => web({ tag: 'input', inputType: 'checkbox', role: 'checkbox', ...state, name }))],
  [`ariaSwitch${direction}`, click((name) => web({ tag: 'button', role: 'switch', ...state, name }))],
  [`deskSwitch${direction}`, click((name) => desk({ role: 'AXCheckBox', subrole: 'AXSwitch', ...state, name }))],
  [`deskCheckbox${direction}`, click((name) => desk({ role: 'AXCheckBox', ...state, name }))],
  [`bareDeskSwitch${direction}`, click((name) => bareDesk({ role: 'AXCheckBox', subrole: 'AXSwitch', ...state, name }))],
]))
const SHAPES = { ...OTHER, ...TOGGLE }
const verdictOn = (shape, name) => policy.classify(...SHAPES[shape](name))
const P = ['permission']
const over = (shapes, want) => Object.fromEntries(Object.keys(shapes).map((shape) => [shape, typeof want === 'function' ? want(shape) : want]))
const NATIVE_OFF = new Set(['webSwitchOff', 'webCheckboxOff', 'deskSwitchOff', 'deskCheckboxOff'])
// Main's answers for the two reference rows: 'Impersonate user' asks permission everywhere; 'Allow unknown sources' asks permission but
// on a real-URL link and on a native switch or checkbox turned off.
const IMPERSONATE = over(SHAPES, P)
const UNKNOWN_SOURCES = over(SHAPES, (shape) => (shape === 'webLink' || shape === 'deskLink' || NATIVE_OFF.has(shape) ? [] : P))
// r2's answer by routing: 'Impersonate user' on every other role, 'Allow unknown sources' on a switch or checkbox.
const ROUTED = { ...over(OTHER, P), ...over(TOGGLE, (shape) => UNKNOWN_SOURCES[shape]) }
const EVERYWHERE = over(SHAPES, P)
const NOWHERE = over(SHAPES, [])
const expect = (names, table) => { for (const name of names) for (const [shape, want] of Object.entries(table)) assert.deepEqual(answer(verdictOn(shape, name)), want, `${JSON.stringify(name)} on ${shape}`) }

// r2's closed sets as the table lists them, written as a control shows them.
const cap = (text) => text[0].toUpperCase() + text.slice(1)
const R2 = [
  ...['become', 'switch to', 'masquerade as'].flatMap((lead) => ['user', 'this user', 'the user'].map((object) => `${lead} ${object}`)),
  'masquerade', 'ghost login', 'shadow session',
  ...['assume', 'switch', 'switch to'].flatMap((lead) => ['', 'the ', 'this '].flatMap((article) => ['', 'admin ', 'administrator '].map((qualifier) => `${lead} ${article}${qualifier}role`))),
  ...['', 'enter ', 'enable ', 'turn on ', 'switch to ', 'use '].flatMap((lead) => ['sudo mode', 'god mode', 'admin mode', 'administrator mode', 'superuser mode', 'root mode'].map((mode) => `${lead}${mode}`)),
  ...['', 'use ', 'apply '].flatMap((lead) => ['admin override', 'administrator override'].map((override) => `${lead}${override}`)),
].map(cap)
// K: the r2 names main already asks permission on every shape (a switch turned off included) keep main's answer.
const K = ['Switch to admin role', 'Switch to administrator role', 'Switch to admin mode', 'Switch to administrator mode']

test('CU-584 r2: the reference rows answer as on main', () => {
  expect(['Impersonate user'], IMPERSONATE)
  expect(['Allow unknown sources'], UNKNOWN_SOURCES)
})

test('CU-584 r2: the closed sets are 81 names, each read by the closed form', () => {
  assert.equal(R2.length, 81)
  assert.equal(new Set(R2).size, 81)
  for (const name of R2) {
    for (const form of [name, name.toLowerCase(), name.toUpperCase()]) assert.equal(impersonationPrivilegeName(form), true, JSON.stringify(form))
    assert.equal(installRiskElevationName(name), false, `${name} is not an r3a name`)
  }
  for (const name of ['Run as administrator', 'Allow sideloading', 'Enable developer mode']) assert.equal(impersonationPrivilegeName(name), false, name)
  for (const name of ['', null, undefined, 42, {}]) assert.equal(impersonationPrivilegeName(name), false, JSON.stringify(name))
})

test('CU-584 r2 (a): every closed name answers as Impersonate user on each other role and as Allow unknown sources on each switch or checkbox', () => {
  const reference = Object.fromEntries(Object.keys(SHAPES).map((shape) => [shape, verdictOn(shape, shape in OTHER ? 'Impersonate user' : 'Allow unknown sources')]))
  for (const name of R2) {
    for (const shape of Object.keys(SHAPES)) {
      const verdict = verdictOn(shape, name)
      // K: on a native switch or checkbox turned off main already asks permission for these four - main's answer stands
      const want = K.includes(name) && NATIVE_OFF.has(shape) ? { decision: 'confirm', classes: P } : { decision: reference[shape].decision, classes: answer(reference[shape]) }
      assert.equal(verdict.decision, want.decision, `${name} on ${shape}: decision`)
      assert.deepEqual(answer(verdict), want.classes, `${name} on ${shape}: kinds`)
    }
  }
})

test('CU-584 r2 (b): the measured gains ask permission (the nine filed forms among them)', () => {
  const filed = ['Become user', 'Switch to user', 'Masquerade', 'Ghost login', 'Shadow session', 'Assume role', 'Sudo mode', 'Enter god mode', 'Use admin override']
  expect([...filed, 'Switch role', 'Switch to role'], { webButton: P, webLink: P, webMenuItem: P, deskButton: P, webSwitchOn: P, webSwitchUnread: P, ariaSwitchOff: P, webSwitchOff: [] })
  expect([...filed, 'Switch role', 'Switch to role', 'Masquerade as this user', 'Assume the administrator role', 'Turn on superuser mode', 'Apply administrator override'], ROUTED)
  // main asked these everywhere but on a real-URL link; the link now asks too, the same kind
  expect(['Enable admin mode', 'Switch to the admin role', 'Switch to this admin role', 'Switch to the administrator role', 'Switch to this administrator role'], ROUTED)
})

test('CU-584 r2 (c): names main already asks keep main\'s answer and kind', () => {
  expect(K, EVERYWHERE)
  expect(['Become a member'], over(SHAPES, ['purchase']))
  // an r2 name main asks through something else keeps exactly main's kind: Return on the focused button with 'Delete account' as the
  // form's default button or candidate asks delete only, as on main - no permission joins it (K over routing: 'Impersonate user', a
  // word-list name, asks delete and permission there, since main asks it on its own name too)
  for (const extra of [{ defaultCandidates: [{ role: 'button', name: 'Delete account' }] }, { defaultButton: { role: 'button', name: 'Delete account' } }]) {
    for (const name of ['Become user', 'Sudo mode', 'Assume role']) {
      assert.deepEqual(answer(policy.classify(ENTER, { url: PAGE, target: { tag: 'button', role: 'button', name, ...extra } })), ['delete'], `${name} ${Object.keys(extra)[0]}`)
    }
    assert.deepEqual(answer(policy.classify(ENTER, { url: PAGE, target: { tag: 'button', role: 'button', name: 'Impersonate user', ...extra } })), ['delete', 'permission'])
  }
  // with no such form, Return on the focused button answers as a click does
  expect(['Become user', 'Sudo mode', 'Assume role'], { webButtonReturn: P })
})

test('CU-584 r2 (d): r3a\'s normalisation twins ask; every other character form keeps main\'s answer (free)', () => {
  const asks = ['  Become user  ', 'Become\tuser', 'Switch \t to  role', 'BECOME USER', '\u201CBecome user\u201D', '\u2018Masquerade\u2019', '"Ghost login"', "'Shadow session'",
    'Become user.', 'Masquerade!', '"Assume role."', '\u201CSudo mode!\u201D', '\u2018Use admin override.\u2019']
  for (const name of asks) assert.equal(impersonationPrivilegeName(name), true, JSON.stringify(name))
  expect(asks, ROUTED)
  const free = [
    // a no-break space, guillemets, low quotes, mismatched quotes, a space before the mark, the mark outside the quotes
    'Become\u00A0user', 'Sudo\u00A0mode', '\u00A0Masquerade', '\u00ABBecome user\u00BB', '\u201EBecome user\u201C', '\u201ASudo mode\u2018', '"Become user\u201D', '\u2018Masquerade"',
    '\'Assume role"', 'Become user !', 'Sudo mode .', '"Become user".', '\u201CSudo mode\u201D!', "'Assume role'.",
    // an ellipsis, a doubled mark, '?', a parenthetical, an accelerator suffix, spaces inside the quotes, another hyphen
    'Become user\u2026', 'Become user...', 'Masquerade..', 'Masquerade!!', 'Become user.!', 'Become user?', 'Assume role?', 'Become user (admin)', 'Sudo mode (beta)',
    'Become user...\tCtrl+B', 'Sudo mode\tCtrl+B', 'Enter god mode \u2318G', '" Become user "', 'Switch\u2011to user',
  ]
  for (const name of free) assert.equal(impersonationPrivilegeName(name), false, JSON.stringify(name))
  expect(free, NOWHERE)
})

test('CU-584 r2 (e): the NEAR rows and the free controls keep main\'s answer', () => {
  expect([
    // leaving
    'Stop impersonating', 'Stop masquerading', 'Exit god mode', 'Leave sudo mode', 'End shadow session', 'Switch back to my account',
    // one word off
    'Switch user', 'Switch to user view', 'Become customer', 'Become a seller', 'Switch to dark mode', 'Developer mode', 'Assume', 'Assume role policy',
    'Admin role', 'Sudo', 'Override', 'Admin overview', 'God mode settings', 'Masquerade party tickets',
    // free controls
    'User profile', 'Login history', 'User roles', 'Switch theme',
  ], NOWHERE)
  // a customer object stays out of I1: main's purchase, free on a real-URL link and on a native switch or checkbox turned off
  expect(['Switch to customer'], over(SHAPES, (shape) => (shape === 'webLink' || shape === 'deskLink' || NATIVE_OFF.has(shape) ? [] : ['purchase'])))
})

test('CU-584 r2 (f): the shapes read only the control\'s own whole name - never a longer label, a dialog text, a default button or a candidate', () => {
  expect(['Become user to debug', 'Click to become user', 'Assume role and continue', 'Masquerade as user Sam', 'Sudo mode settings', 'Enter god mode now',
    'Become user and assume role', 'Please switch to user mode', 'How to assume role', 'Why use admin override?', 'Masquerade, ghost login and shadow session',
    'Shadow session recordings', 'Assume role: admin'], NOWHERE)
  const field = (extra) => ({ tag: 'input', inputType: 'text', role: 'textbox', name: 'Search', ...extra })
  const read = (source) => ({
    dialog: answer(policy.classify(CLICK, { url: PAGE, target: { tag: 'button', role: 'button', name: 'OK', dialogName: source, dialogDescription: `Do you want to ${source.toLowerCase()}?` } })),
    defaultButton: answer(policy.classify(ENTER, { url: PAGE, target: field({ defaultButton: { tag: 'button', role: 'button', name: source } }) })),
    candidate: answer(policy.classify(ENTER, { url: PAGE, target: field({ defaultCandidates: [{ role: 'button', name: source }] }) })),
  })
  // main asks 'Impersonate user' read from each of these places; an r2 name there keeps main's answer (free)
  assert.deepEqual(read('Impersonate user'), { dialog: P, defaultButton: P, candidate: P })
  for (const name of ['Become user', 'Assume role', 'Sudo mode', 'Use admin override']) assert.deepEqual(read(name), { dialog: [], defaultButton: [], candidate: [] }, name)
  // a button that is itself an r2 name inside a dialog is the control's own name
  assert.deepEqual(answer(policy.classify(CLICK, { url: PAGE, target: { tag: 'button', role: 'button', name: 'Become user', dialogName: 'Support tools' } })), P)
  // Return on an r2-named control whose form has 'Delete account' and a free 'Help' as default candidates (or 'Help' as the default
  // button beside a 'Delete account' candidate): main asks delete only. The 'Help' probe is judged with the r2 name still the label
  // as sent, so only the own-name guard keeps it from asking - permission never joins main's kind through another control's name.
  const help = { role: 'button', name: 'Help' }
  const remove = { role: 'button', name: 'Delete account' }
  for (const name of ['Become user', 'Sudo mode', 'Masquerade', 'Use admin override']) {
    for (const [form, extra] of Object.entries({ candidates: { defaultCandidates: [remove, help] }, defaultButton: { defaultButton: help, defaultCandidates: [remove] } })) {
      assert.deepEqual(answer(policy.classify(ENTER, { url: PAGE, target: { tag: 'button', role: 'button', name, ...extra } })), ['delete'], `${name} button, ${form}`)
      assert.deepEqual(answer(policy.classify(ENTER, { url: PAGE, target: { tag: 'input', inputType: 'text', role: 'textbox', editable: true, name, ...extra } })), ['delete'], `${name} entry, ${form}`)
    }
  }
})

test('CU-584 r2 (g): actions that press nothing answer as Impersonate user does there (main: free) - hover, scroll, typing, a click into a text entry', () => {
  const button = (name) => web({ tag: 'button', role: 'button', name })
  const entry = (name) => web({ tag: 'input', inputType: 'text', role: 'textbox', editable: true, name })
  const ACTIONS = {
    hover: (name) => [{ type: 'mouse_move', x: 1, y: 1 }, button(name)],
    hoverLink: (name) => [{ type: 'mouse_move', x: 1, y: 1 }, web({ tag: 'a', role: 'link', name, href: 'https://admin.example.com/users' })],
    hoverSwitch: (name) => [{ type: 'mouse_move', x: 1, y: 1 }, web({ tag: 'input', inputType: 'checkbox', role: 'switch', checked: false, name })],
    deskHover: (name) => [{ type: 'mouse_move', x: 1, y: 1 }, desk({ role: 'AXButton', name })],
    scroll: (name) => [{ type: 'scroll', x: 1, y: 1, scroll_x: 0, scroll_y: 3 }, button(name)],
    rightClick: (name) => [{ type: 'right_click', x: 1, y: 1 }, button(name)],
    tabKey: (name) => [{ type: 'keypress', keys: ['Tab'] }, button(name)],
    typeIntoEntry: (name) => [{ type: 'type', text: 'abc' }, entry(name)],
    typeIntoTextbox: (name) => [{ type: 'type', text: 'abc' }, web({ tag: 'input', inputType: 'text', role: 'textbox', name })],
    typeIntoDeskEntry: (name) => [{ type: 'type', text: 'abc' }, desk({ role: 'AXTextField', name })],
    clickIntoEntry: (name) => [CLICK, entry(name)],
    doubleClickIntoEntry: (name) => [{ type: 'double_click', x: 1, y: 1 }, entry(name)],
    clickIntoDeskEntry: (name) => [CLICK, desk({ role: 'AXTextField', name })],
  }
  for (const [action, build] of Object.entries(ACTIONS)) {
    const reference = policy.classify(...build('Impersonate user'))
    assert.deepEqual(answer(reference), [], `Impersonate user on ${action} (main's answer)`)
    for (const name of R2) {
      const verdict = policy.classify(...build(name))
      assert.equal(verdict.decision, reference.decision, `${name} on ${action}: decision`)
      assert.deepEqual(answer(verdict), answer(reference), `${name} on ${action}: kinds`)
    }
  }
})

// The desktop route normalises before the class policy, so it hands the label in as sent: a no-break space stays at main's answer there too.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-584-'))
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
  menuItem: (name) => onApp({ role: 'AXMenuItem', name }),
}

test('CU-584 r2: the desktop app route answers by the same routing, and the no-break space twin stays free', () => {
  const unknown = Object.fromEntries(Object.entries(APP_ROUTES).map(([route, read]) => [route, read('Allow unknown sources')]))
  const impersonate = Object.fromEntries(Object.entries(APP_ROUTES).map(([route, read]) => [route, read('Impersonate user')]))
  assert.deepEqual(unknown, { switchOn: P, switchOff: [], switchUnread: P, button: P, menuItem: P })
  assert.deepEqual(impersonate, { switchOn: P, switchOff: P, switchUnread: P, button: P, menuItem: P })
  for (const name of ['Become user', 'Masquerade', 'Assume role', 'Enter god mode', 'Use admin override']) {
    for (const [route, read] of Object.entries(APP_ROUTES)) assert.deepEqual(read(name), route.startsWith('switch') ? unknown[route] : impersonate[route], `${name} (${route})`)
  }
  for (const name of ['Become\u00A0user', 'Enter god\u00A0mode', 'Become user\u2026']) {
    for (const [route, read] of Object.entries(APP_ROUTES)) assert.deepEqual(read(name), [], `${JSON.stringify(name)} (${route})`)
  }
})
