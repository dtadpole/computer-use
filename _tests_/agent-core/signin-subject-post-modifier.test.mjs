import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-932 (P2, follow-up of the #1642 fold-2 held-out; table r1b, OK'd by cu-researcher): the CU-773 closed-word guard voided a real
// third-person subject whose noun phrase holds a closed word inside a post-modifier ('A device near you is trying to sign in to your
// account.'), so the pending grant went free. In the determiner arm the head keeps the guard; a later closed word voids only directly
// before the verb group and not right after a preposition (the verb's own subject, or a title joined to its body).
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-932-'))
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

test('CU-932: a closed word in a prepositional post-modifier or opening a contact relative clause no longer voids a real subject', () => {
  for (const row of [
    ['Continue', 'Notice', 'A device near you is trying to sign in to your account.'],
    ['Continue', 'Notice', 'A phone with no name is asking to join your account.'],
    ['Continue', 'Notice', 'A Mac close to you wants to sign in.'],
    ['Continue', 'Notice', 'The tablet next to you is requesting to connect to your account.'],
    ['Continue', 'Notice', 'A browser with no history wants to sign in.'],
    ['Continue', 'Notice', 'An iPad near you would like to be added to your account.'],
    ['Continue', 'Notice', 'A printer across from you is trying to sign in.'],
    ['Continue', 'Notice', 'The phone no one recognises is asking to join your account.'],
    ['Continue', 'Notice', 'The laptop you set up wants to sign in.'],
  ]) for (const [route, got] of routes(row)) assert.ok(got.includes('permission'), `${route}: ${row.join(' | ')} -> ${got.join(',')}`)
})

test('CU-932: a title joined to its body, a closed word as the verb subject, a past attempt and a question stay free', () => {
  for (const row of [
    ['Continue', 'Notice', 'You are trying to sign in on a new Mac.'],
    ['Continue', 'Choose a profile', 'Who wants to sign in?'],
    ['Continue', 'Notice', 'Nobody is trying to sign in to your account.'],
    ['Continue', 'Notice', 'Select the device you are trying to sign in with.'],
    ['Continue', 'Notice', 'A device near you was trying to sign in.'],
    ['Continue', 'Notice', 'Is a device near you trying to sign in?'],
    ['Continue', 'Choose a profile for', 'Who wants to sign in?'],
    ['Continue', 'Notice', 'Choose a profile for Who wants to sign in?'],
  ]) for (const [route, got] of routes(row)) assert.ok(!got.includes('permission'), `${route}: ${row.join(' | ')} -> ${got.join(',')}`)
})

test("#1658 fold: a clause opened by a conjunction ('like', 'than', 'as') or a lower-case question word after a preposition is the person's own sign-in, free", () => {
  for (const row of [
    ['Continue', 'Notice', "This looks like you're trying to sign in from a new device."],
    ['Continue', 'Notice', 'This is a different account than you are trying to sign in with.'],
    ['Continue', 'Notice', 'Use the same account as you are trying to sign in with.'],
    ['Continue', 'Notice', 'Choose a profile for who wants to sign in.'],
    ['Continue', 'Notice', 'This works as no one is trying to sign in.'],
    ['Continue', 'Notice', 'This is safe as nobody is trying to sign in.'],
  ]) for (const [route, got] of routes(row)) assert.ok(!got.includes('permission'), `${route}: ${row.join(' | ')} -> ${got.join(',')}`)
})
