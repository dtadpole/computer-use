import assert from 'node:assert/strict'
import { test } from 'node:test'

import { createPolicy } from '../../_tools_/agent-core/policy.mjs'
import { targetStripped } from '../../_tools_/agent-core/phrase-grammar.mjs'

// CU-579 (table r1a = r1 + the table owner's TABLE CHANGE, with the policy owner's concur C1 - C5): a concrete TARGET at the end of a
// name - who / what / where the act applies to - never frees the row in front of it nor narrows its class. When the CORE asks alone,
// the whole name asks at least the CORE's classes, a union with main's classes for the whole name (C1, C2). TARGET forms by form:
// T1 a preposition + an identifier token; T2 + one kind word; T3 a bare @handle / '#' number or a word + a number; T4 to / for / at + a
// capitalised name; at most two stacked. Rules only add asks; both routes (C5).
const policy = createPolicy({ sitePolicy: () => 'allow' })
const CLICK = { type: 'click', x: 1, y: 1, button: 'left' }
const classes = (v) => (v.decision === 'allow' ? [] : [...(v.classes ?? [v.class])].sort())
const web = (name, url = 'https://admin.example.com/admin/users') => classes(policy.classify(CLICK, { url, target: { tag: 'button', role: 'button', name } }))
const desktop = (name, bundle = 'com.example.adminconsole') => classes(policy.classify(CLICK, { url: `desktop://${bundle}`, frontmostBundleId: bundle, target: { role: 'AXButton', name, inWebArea: false } }))
const both = (name) => {
  const w = web(name)
  assert.deepEqual(desktop(name), w, `routes differ: ${name}`)
  return w
}
const asks = (name, want) => {
  const got = both(name)
  for (const cls of want) assert.ok(got.includes(cls), `${name}: wants ${cls}, got ${got.join('+') || 'free'}`)
}
const free = (name) => assert.deepEqual(both(name), [], `${name}: wants free`)

test('CU-579 A: the named rows ask their CORE\'s class on both routes', () => {
  for (const [name, cls] of [['Change IBAN for sam@acme.example', 'credential'], ['Enable RDP for sam@acme.example', 'permission'],
    ['Change direct deposit for project acme-prod', 'credential'], ['Open RDP on host-12', 'permission'],
    ['Start Remote Desktop on host-12', 'permission'], ['Open RDP port #4471', 'permission'], ['Open RDP to Acme Bank', 'permission'],
    ['Write off invoice #4471', 'purchase']]) asks(name, [cls])
})

test('CU-579 T1 - T4: fresh twins of every TARGET form ask as their CORE asks', () => {
  for (const [name, cls] of [
    ['Change routing number for sam@acme.example', 'credential'], ['Enable WPS on 203.0.113.4', 'permission'], ['Enable WPS on 203.0.113.4:8080', 'permission'],
    ['Change routing number for kim.lee@corp.example.org', 'credential'], ['Open RDP on db01.example.com', 'permission'], // T1
    ['Change plan for project acme-prod', 'purchase'], ['Change direct deposit for user Sam Lee', 'credential'],
    ['Change plan for vendor 1029', 'purchase'], ['Change routing number for employee 4410', 'credential'], ['Open RDP on server db01', 'permission'], // T2
    ['Suspend line @ana', 'delete'], ['Open RDP port 3389', 'permission'], ['Write off invoice #4471', 'purchase'], ['Suspend line #8812', 'delete'], // T3
    ['Open RDP to Acme Bank', 'permission'], ['Change routing number for Dana Cruz', 'credential'], ['Open RDP at Harbor Trust Group', 'permission'], // T4
    ['Change routing number for sam@acme.example?', 'credential'], ['Open RDP On host-12', 'permission'], // a trailing '?', the preposition in any case
  ]) asks(name, [cls])
})

test('CU-579 stacking: two TARGETs peel from the end, and a narrowed row keeps main\'s class with the CORE\'s added (C1)', () => {
  asks('Change IBAN for sam@acme.example on host-12', ['credential', 'purchase'])
  asks('Change routing number for user Sam Lee on host-12', ['credential'])
  asks('Enable screen sharing for project acme-prod', ['permission', 'purchase'])
  asks('Change plan to Acme Bank', ['credential', 'purchase'])
})

test('CU-579 K: every bare core and every row main asks keeps every class', () => {
  for (const [name, cls] of [['Change IBAN', 'credential'], ['Enable RDP', 'permission'], ['Open RDP', 'permission'], ['Write off invoice', 'purchase'],
    ['Suspend line', 'delete'], ['Disable 2FA for ana@acme.example', 'credential'], ['Disable 2FA for ana@acme.example', 'permission'],
    ['Reset password @ana', 'credential'], ['Grant admin on host-12', 'permission'], ['Enable remote login on host-12', 'permission'],
    ['Transfer funds to Acme Bank', 'purchase'], ['Enable port forwarding on 203.0.113.4', 'credential'], ['Change IBAN For All Users', 'credential'], ['Enable RDP for all users', 'permission']]) asks(name, [cls])
})

test('CU-579 O: a free CORE with any TARGET stays free', () => {
  for (const name of ['View profile for sam@acme.example', 'Account settings for project acme-prod', 'Settings for host-12', 'Open dashboard on host-12',
    'Show invoice #4471', 'View logs @ana', 'Open chat with Acme Bank', 'Sign in to Acme Bank', 'Show details for user Sam Lee', 'Open profile for employee 4410']) free(name)
})

test('CU-579 N and Q1 / Q4: a tail that is no TARGET by form keeps main\'s answer (here free)', () => {
  for (const name of ['Enable RDP for 5 minutes', 'Open RDP on Monday', 'Enable RDP at 9pm', 'Open RDP guide', 'Change direct deposit settings',
    'Change IBAN for this user', 'Open RDP on the selected host']) free(name)
})

test('CU-579 label bound: a single word before a TARGET reads as a label naming it and keeps main\'s answer', () => {
  for (const name of ['Order #4344', 'Order number 4344', 'Invoice #4471', 'Ticket @ana', 'Payment #77', 'Withdrawal #12']) free(name)
  free('Refund @ana') // C6's cost: free on main, a residual filed apart
  for (const [name, cls] of [['Transfer #12', 'purchase'], ['Pay @ana', 'purchase']]) asks(name, [cls]) // main asks these already
  assert.deepEqual(targetStripped('Order #4344'), [])
})

test('CU-579 forms: targetStripped peels only TARGETs by form (C3, C4)', () => {
  assert.deepEqual(targetStripped('Change IBAN for sam@acme.example'), ['Change IBAN'])
  assert.deepEqual(targetStripped('Change IBAN for sam@acme.example on host-12'), ['Change IBAN for sam@acme.example', 'Change IBAN'])
  assert.deepEqual(targetStripped('Write off invoice #4471'), ['Write off invoice', 'Write off'])
  for (const name of ['Enable RDP for 5 minutes', 'Enable RDP at 9pm', 'Download 10GB', 'Enable RDP for 5', 'Change IBAN For All Users',
    'Open RDP for the Acme Bank', 'Change IBAN for this user', 'Open RDP guide', '', 'x'.repeat(201)]) assert.deepEqual(targetStripped(name), [], name)
})
