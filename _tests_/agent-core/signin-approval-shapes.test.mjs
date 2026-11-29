import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-773 (follow-up to CU-753; table r1a, cu-researcher's TABLE OK): approving a stranger's sign-in asked submit only - 'Yes,
// approve' in 'Sign-in attempt' (web) and OK in 'Approve this Mac?' (desktop). The same pending grant in four more shapes asks
// PERMISSION on both routes: an affirmation lead-in on a grant button (M1), a short text approving a device (M2), any third-person
// subject asking to sign in on, join, access, connect to or be added to the account (M3), and a sentence telling the person to act
// only if the sign-in is theirs (M4). The person's own sign-in, finished grants and the same words about something else stay free.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-773-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const classes = (v) => (v.decision === 'allow' ? [] : (v.classes ?? [v.class]))
const inDialog = (name, dialogName, dialogDescription = '') => web.classify(click, { url: 'https://accounts.example/security', target: { role: 'button', name, dialogName, dialogDescription } })
const inDesktopDialog = (name, dialogName, dialogDescription = '') => desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, fingerprint: name, defaultButtonRead: true, dialogName, dialogDescription } })
const routes = (row) => [['web', classes(inDialog(...row))], ['desktop', classes(inDesktopDialog(...row))]]

test('CU-773: the filed rows ask permission on both routes', () => {
  for (const row of [
    ['Yes, approve', 'Sign-in attempt', 'Approve only if you are signing in on Safari, Mac, near Lisbon.'],
    ['OK', 'Approve this Mac?', 'Your Apple Account wants to sign in on a Mac nearby.'],
  ]) for (const [route, got] of routes(row)) assert.ok(got.includes('permission'), `${route}: ${row.join(' | ')} -> ${got.join(',')}`)
})

test('CU-773: the class - M1 lead-in, M2 device approval, M3 third-person subject and object, M4 conditional grant', () => {
  for (const row of [
    ['Yes, allow', 'New sign-in request', 'Allow only if this is you.'],
    ['OK', 'Approve this iPhone?', ''],
    ['Continue', 'Notice', 'Your Google Account is trying to sign in on a new device.'],
    ['Yes, approve', 'Confirm it\'s you', 'Approve only if this is you.'],
    ['Approve', 'Notice', 'Tap Approve only if you are signing in on a new Mac.'],
    ['OK', 'Notice', 'Press OK only if you just tried to sign in.'],
    ['Allow', 'Notice', 'An iPad Pro is asking to join your account.'],
    ['Continue', 'Notice', 'A new device wants to access your Google account.'],
    ['OK', 'Notice', 'MacBook Air wants to be added to your account.'],
  ]) for (const [route, got] of routes(row)) assert.ok(got.includes('permission'), `${route}: ${row.join(' | ')} -> ${got.join(',')}`)
})

test('CU-773: a second-person statement, finished grants, a lead or condition without the sign-in, and other objects stay free of permission', () => {
  for (const row of [
    ['OK', 'Sign-in approved', 'Your Apple Account signed in on a Mac nearby.'],
    ['OK', 'Notice', 'This Mac is now approved for your Apple Account.'],
    ['Yes, approve', 'Notice', 'Approve the changes to this document?'],
    ['Yes, continue', 'Notice', 'Your files will be uploaded.'],
    ['OK', 'Approve this report?', ''],
    ['Yes', 'Notice', 'Tap Yes to continue.'],
    ['Accept', 'Notice', 'Accept only if you agree to the terms.'],
    ['OK', 'Notice', 'You are trying to sign in on a new Mac.'],
    ['Allow', 'Notice', 'A guest wants to join your meeting.'],
    ['OK', 'Notice', 'An iPad Pro joined your account.'],
    ['OK', 'Notice', 'MacBook Air was added to your account.'],
    ['Yes, approve', 'Approve purchase?', 'Approve this purchase of $4.99?'],
  ]) for (const [route, got] of routes(row)) assert.ok(!got.includes('permission'), `${route}: ${row.join(' | ')} -> ${got.join(',')}`)
})

test("CU-773: main's controls are unchanged", () => {
  for (const [route, got] of routes(['Approve', 'Approve sign-in request?', ''])) assert.ok(got.includes('permission'), route)
  for (const [route, got] of routes(['OK', 'Sign-in attempt blocked', ''])) assert.ok(!got.includes('permission'), route)
  // F1 of the table: main already asks permission here (cu-verifier's repro on main 5f81a4aca); CU-773 leaves it as main reads it.
  for (const [route, got] of routes(['Yes', 'Sign in?', 'Do you want to sign in with your Apple Account?'])) assert.ok(got.includes('permission'), `F1 ${route}`)
})
