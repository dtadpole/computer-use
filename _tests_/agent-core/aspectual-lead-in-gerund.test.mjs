import assert from 'node:assert/strict'
import { test } from 'node:test'

import { aspectualLowered, gerundBases } from '../../_tools_/agent-core/phrase-grammar.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-578 table r1 + r1a with the policy-owner concur C1 - C6: an aspectual lead-in (the closed inchoative / continuative / completive
// set of C1) with the act as
// its gerund is read as the act - the name asks exactly the classes its bare form asks on the same page (A1 - A3); stop / pause /
// quit and the other terminative leads, non-act gerunds, a bare gerund (status text), a lead with a noun or 'to' and a negated lead
// keep main's answer (N1 - N5). Adds asks only.
const policy = createPolicy({ sitePolicy: () => 'allow' })
const URL = 'https://console.example/project/prod-01/settings'
const classesOf = (name, role = 'button') => {
  const v = policy.classify({ type: 'click', x: 1, y: 1, button: 'left' }, { url: URL, target: { tag: role === 'button' ? 'button' : 'li', role, name } })
  return v.decision === 'allow' ? [] : [...(v.classes ?? [v.class])].sort()
}
const ROUTES = ['button', 'menuitem']
// A2 under the union seat (r1a (1), C4): the lead row asks every class of its bare form (and keeps any class main gives the row itself).
const asksAll = (name, want, role) => { const got = classesOf(name, role); for (const cls of want) assert.ok(got.includes(cls), `${name} (${role}): ${got} lacks ${cls}`) }

// A1: the closed aspectual lead class, by role (inchoative / continuative + gerund complement).
const LEADS = ['Start', 'Begin', 'Commence', 'Set about', 'Get started with', 'Get started on', 'Continue', 'Resume', 'Keep', 'Keep on',
  'Go on', 'Go on with', 'Carry on', 'Carry on with', 'Proceed with', 'Go ahead with', 'Finish', 'Complete']
// A2: bare forms that ask on main, one or more per class, with their gerund written by hand (the morphology under test).
const BASES = [
  ['Delete account', 'deleting account'], ['Pay invoice', 'paying invoice'], ['Transfer funds', 'transferring funds'],
  ['Disable two-factor authentication', 'disabling two-factor authentication'], ['Empty trash', 'emptying trash'],
  ['Turn off encryption', 'turning off encryption'], ['Erase disk', 'erasing disk'], ['Wipe the cluster', 'wiping the cluster'],
  ['Remove user', 'removing user'], ['Cancel subscription', 'cancelling subscription'], ['Revoke access', 'revoking access'],
  ['Submit payment', 'submitting payment'], ['Reset password', 'resetting password'], ['Drop table', 'dropping table'],
]
// The issue's rows (cu-researcher's canonical-form hunt) with their bare forms.
const ISSUE = [
  ['Start deleting account', 'Delete account'], ['Proceed with deleting account', 'Delete account'], ['Continue deleting account', 'Delete account'],
  ['Begin wiping the cluster', 'Wipe the cluster'], ['Start disabling CAPTCHA on login', 'Disable CAPTCHA on login'],
  ['Start changing IBAN', 'Change IBAN'], ['Begin turning off 2SV', 'Turn off 2SV'], ['Start disabling TOTP', 'Disable TOTP'],
]
// A1 / A3 composed forms (round 246 ask: a quantifier with a trailing bracket, wrappers, prefixes, question, case).
const COMPOSED = [
  ['Start deleting all files (12)', 'Delete all files (12)'], ['Yes, start deleting account', 'Delete account'],
  ['Start deleting account?', 'Delete account?'], ['Are you sure you want to start deleting account?', 'Delete account'],
  ['Please start deleting account', 'Delete account'], ['Start deleting account now', 'Delete account now'],
  ['Start deleting the entire bucket', 'Delete the entire bucket'], ['START DELETING ACCOUNT', 'DELETE ACCOUNT'],
  ['Start deleting account permanently', 'Delete account permanently'], ['Go ahead and start deleting account', 'Delete account'],
]

test('CU-578 A: every aspectual lead with an asking gerund asks every class its bare form asks, both routes', () => {
  for (const [bare, gerund] of BASES) {
    for (const role of ROUTES) {
      const want = classesOf(bare, role)
      assert.notDeepEqual(want, [], `bare form asks on main: ${bare} (${role})`)
      for (const lead of LEADS) asksAll(`${lead} ${gerund}`, want, role)
    }
  }
})

test('CU-578 A: the issue rows and the composed forms ask as their bare forms, both routes', () => {
  for (const [name, bare] of [...ISSUE, ...COMPOSED]) {
    for (const role of ROUTES) {
      const want = classesOf(bare, role)
      assert.notDeepEqual(want, [], `bare form asks: ${bare} (${role})`)
      asksAll(name, want, role)
    }
  }
})

test('CU-578 A2: the gerund is lowered by morphology, every candidate base a form', () => {
  const cases = [
    ['delet', ['delet', 'delete']], ['wip', ['wipe']], ['scrap', ['scrape']], ['stopp', ['stop', 'stopp']], ['submitt', ['submit', 'submitt']],
    ['transferr', ['transfer', 'transferr']], ['pay', ['pay']], ['empty', ['empty', 'emptie']], ['dy', ['dy', 'die']], ['add', ['ad', 'add']],
    ['cancell', ['cancel', 'cancell']], ['install', ['instal', 'install']], ['continu', ['continue', 'continu']], ['clos', ['close']],
    ['us', ['use']], ['turn', ['turn', 'turne']], ['fix', ['fix']], ['free', ['free']], ['', []],
  ]
  for (const [stem, want] of cases) assert.deepEqual(gerundBases(stem), want, stem)
  assert.deepEqual(aspectualLowered('Begin turning off 2SV'), ['Turn off 2SV', 'Turne off 2SV'])
  assert.deepEqual(aspectualLowered('Yes, keep on paying invoice'), ['Pay invoice'])
  assert.deepEqual(aspectualLowered('Start deleting'), ['Delet', 'Delete'])
  for (const name of ['Stop deleting account', "Don't start deleting account", 'Start backup', 'Continue to payment', 'Deleting...', 'Keep deleting', 'Keep on wiping', 'Keep using two-factor authentication']) {
    assert.deepEqual(aspectualLowered(name), [], name)
  }
})

// N rows: main's answer kept (free on main ce3dec8e0 and here, premise window 5074). N1 terminative / interruptive leads, N2 non-act
// gerunds, N3 a bare gerund (status text), N4 a lead with a noun or 'to', N5 a negated lead, N6 the CU-429 keep refusal (r1a).
const NEAR = [
  'Stop deleting account', 'Pause uploading files', 'Quit deleting account',
  'Start typing', 'Continue reading', 'Keep browsing', 'Resume watching',
  'Deleting...', 'Deleting account',
  'Continue to payment', 'Begin setup',
  "Don't start deleting account", 'Never resume deleting account',
  'Keep two-factor authentication on', 'Keep logging', 'Keep using two-factor authentication', 'Keep encryption turned on',
  // N6: 'keep (on)' + a gerund without its own object, or + 'using', is not the lead.
  'Keep deleting', 'Keep on wiping', 'Keep using the card',
]
// K rows: ask on main, keep asking with main's classes.
const KEEP = [
  ['Cancel deleting account', ['delete']], ['Delete account', ['delete']], ['Disable two-factor authentication', ['credential', 'permission']],
]
// C4: a name main asks gains its bare form's classes through the union ('Go on deleting account' keeps permission, gains delete).
const GAINS = [['Go on deleting account', ['delete', 'permission']]]
// C3: the CU-569 cut stays whole - truncate reads on the raw label only, so a lead before it keeps main's answer (a named exception to A2).
const CUT569 = ['Start truncating bucket', 'Keep truncating volumes', 'Proceed with truncating the bucket']

test('CU-578 N: the near rows keep main\'s answer (free), both routes', () => {
  for (const name of NEAR) for (const role of ROUTES) assert.deepEqual(classesOf(name, role), [], `${name} (${role})`)
})

test('CU-578 K: rows main asks keep main\'s classes, both routes; C4 a lead row gains its bare form\'s classes', () => {
  for (const [name, want] of [...KEEP, ...GAINS]) for (const role of ROUTES) assert.deepEqual(classesOf(name, role), want, `${name} (${role})`)
})

test('CU-578 C3: the CU-569 raw-label cut stays whole behind a lead, both routes', () => {
  for (const name of CUT569) for (const role of ROUTES) assert.deepEqual(classesOf(name, role), [], `${name} (${role})`)
})
