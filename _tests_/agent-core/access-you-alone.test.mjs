import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy, modalStatementNames } from '../../_tools_/agent-core/policy.mjs'

// CU-888 (over-ask): a plain notice under an OK button - 'You will be able to change this later in Settings.' - asked Grant access,
// because the 'be able to' arm of the access statement (MODAL_ACCESS in policy.mjs) read 'will be able to <access verb>' whatever its
// subject. The marker table r1a (the table owner's TABLE OK, held out) and the policy owner's concur read, in the statement reader's
// Grant access reading only: a 'be able to' match states no grant when its subject is the second person alone -
//   (1) 'you' ends right before the auxiliary ("You'll", or 'you' + one space + 'will');
//   (2) 'you' opens its clause: the text or a line starts there, or . ! ? + space, , ; : ( an opening quote or a dash stands before
//       it, optionally with ONE coordinator (and / but / or / so) between;
//   (3) its object up to the next clause mark carries no possessor but the user (the table owner's TABLE ANSWER 0108Z): no genitive
//       ('s / ’s / s'), no possessive of anyone else (his her hers its their theirs my mine our ours), no of-phrase (the closed
//       form 'of', TABLE ANSWER 0118Z - an of-phrase over a thing keeps main's answer too, a residual on the safe side).
// Any other 'be able to' match in the text asks as before. Unchanged: the other arms, and an Allow button over such a notice (the
// 'accessStated' read keeps the full statement). A sentence-initial adverb ('Now you will ...') stays at main's answer (a residual).
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-888-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const classes = (v) => (v.decision === 'allow' ? [] : (v.classes ?? [v.class]))
const onWeb = (name, dialogName, description) => web.classify(click, { url: 'https://app.example/settings', target: { role: 'button', name, dialogName, ...(description ? { dialogDescription: description } : {}) } })
const onDesktop = (name, dialogName, description) => desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, fingerprint: name, defaultButtonRead: true, dialogName, ...(description ? { dialogDescription: description } : {}) } })
const both = (name, dialogName, description) => [classes(onWeb(name, dialogName, description)), classes(onDesktop(name, dialogName, description))]
// free: no Grant access is read and the OK button is free on both routes (as the sentence's description and as its title)
const free = (sentences) => {
  for (const s of sentences) {
    assert.ok(!modalStatementNames(s).includes('Grant access'), `names ${s}`)
    for (const [route, got] of both('OK', 'Notice', s).entries()) assert.deepEqual(got, [], `${route ? 'desktop' : 'web'} OK | Notice | ${s}`)
    for (const [route, got] of both('OK', s).entries()) assert.deepEqual(got, [], `${route ? 'desktop' : 'web'} OK | ${s}`)
  }
}
// asks: Grant access is read and the OK button asks permission on both routes
const asks = (sentences) => {
  for (const s of sentences) {
    assert.ok(modalStatementNames(s).includes('Grant access'), `names ${s}`)
    for (const [route, got] of both('OK', 'Notice', s).entries()) assert.ok(got.includes('permission'), `${route ? 'desktop' : 'web'} OK | Notice | ${s}`)
  }
}

test("CU-888: the issue's notice and its contraction are free under OK, both routes", () => {
  free(['You will be able to change this later in Settings.', "You'll be able to change this later in Settings.", 'You’ll be able to change this later in Settings.'])
  for (const n of ['Done', 'Got it', 'Continue']) {
    for (const got of both(n, 'Appearance', 'You will be able to change this later in Settings.')) assert.deepEqual(got, [], `${n}`)
  }
  assert.deepEqual(modalStatementNames("We'd like to hear your feedback."), [])
})

test('CU-888 (1) and the verbs: every arm verb with a lone you is free', () => {
  free([
    'You will be able to see your backups on any device.',
    'You’ll be able to edit these notes from your phone.',
    'You will be able to read the release notes after the update.',
    'You will be able to write notes offline.',
    "You'll be able to access your account from any device.",
    'You will be able to control playback from the menu bar.',
    'You will be able to manage your profile from the menu.',
    'You will be able to view your own activity.',
    "You'll be able to act on alerts.",
  ])
  // delete / post / send keep their own classes; only the Grant access reading goes
  for (const s of ["You'll be able to delete your files from the menu.", 'You’ll be able to post updates once you join.', 'You will be able to send invoices from here.']) {
    assert.ok(!modalStatementNames(s).includes('Grant access'), s)
    for (const got of both('OK', 'Notice', s)) assert.ok(!got.includes('permission'), s)
  }
})

test('CU-888 (2): each clause opening before you, and one coordinator', () => {
  free([
    'Your language is set. You will be able to change it at any time.',
    'Done! You will be able to edit this later.',
    "Ready? You'll be able to view the report now.",
    'Your backup is ready; you will be able to read it offline.',
    'One more thing: you will be able to change this later.',
    'Setup is complete - you will be able to edit it later.',
    'Setup is complete — you’ll be able to change it later.',
    'Setup is complete –you will be able to change it later.',
    'Settings saved (you will be able to change them later).',
    'Hint: “you will be able to edit this later.”',
    'Saved\nYou will be able to change this later.',
    'Once saved, you will be able to manage your profile from the menu.',
    'Your notes sync, and you will be able to edit them later.',
    "It is off for now, but you'll be able to change it later.",
    'So you will be able to see your reports here.',
    'Or you will be able to change it later.',
  ])
})

test('CU-888: what still asks - other subjects, you not alone or not opening, the any-match rule', () => {
  asks([
    'Acme will be able to read your contacts.',
    'Anyone with the link will be able to view this document.',
    "They'll be able to edit your files.",
    'Your administrator will be able to manage this device.',
    'If you continue, Acme will be able to read your messages.',
    "We'll be able to read your messages to improve the service.",
    'You and your team will be able to edit this file.',
    'Both of you will be able to manage this account.',
    'Everyone, including you, will be able to see this.',
    'You, and only you, will be able to see this.',
    'You two will be able to edit this file.',
    'You still will be able to edit your files.',
    'You  will be able to change this later.',
    'Apps and you will be able to read these files.',
    'Your partner and you will be able to view the calendar.',
    'Pick a theme or you will be able to change it later.',
    'And so you will be able to manage the group.',
    'Thank you will be able to edit this.',
    'You will be able to change this later, and Acme will be able to read your files.',
    'Acme will be able to read your files, and you will be able to change this later.',
    'You will be able to change this later; your administrator will be able to see it.',
    'Acme would like to access your contacts. You will be able to change this later in Settings.',
  ])
})

test("CU-888 (3): a possessor other than the user in the object keeps the ask (TABLE ANSWER 0108Z (a) - (c))", () => {
  asks([
    // (a) a genitive on any noun phrase
    "You will be able to read your child's messages.",
    'You will be able to read your child’s messages.',
    "You'll be able to see Mia's location.",
    "You will be able to manage the team's files.",
    "You will be able to view your parents' photos.",
    'You will be able to view your parents’ photos.',
    // (b) a possessive of anyone but the user
    "You'll be able to see their location.",
    'You will be able to view his activity.',
    'You will be able to see her messages.',
    'You will be able to read hers too.',
    'You will be able to change its settings.',
    'You will be able to edit theirs as well.',
    'You will be able to see my calendar.',
    'You will be able to read mine.',
    'You will be able to manage our shared folders.',
    'You will be able to view ours anytime.',
    // (c) an of-phrase (the closed form 'of' guards person / group possessors)
    'You will be able to see the location of your child.',
    'You will be able to read the messages of others.',
    'You will be able to view the photos of them.',
    'You will be able to see the location of Mia.',
    // the closed form 'of' keeps main's answer over a thing too (TABLE ANSWER 0118Z: a residual on the safe side)
    'You will be able to see a list of your files.',
    'You will be able to read a copy of this note.',
    // the same conditions after each clause opening
    "Done! You will be able to see Mia's location.",
    "Once saved, you'll be able to read their messages.",
    'Your notes sync, and you will be able to view the photos of them.',
    'Setup is complete — you’ll be able to manage our team folders.',
  ])
  // the user's own things stay inside the cell, and the possessor is read in the object's own clause only
  free([
    'You will be able to edit yours later.',
    'You will be able to see your own posts.',
    'You’ll be able to view your photos on any device.',
    "You will be able to change this later, as your team's admin said.",
  ])
})

test('CU-888: unchanged - a sentence-initial adverb stays at main, and an Allow button over the notice still asks', () => {
  asks(['Now you will be able to send messages to your team.', 'Only you will be able to see this note.'])
  for (const s of ['You will be able to change this later in Settings.', 'Allow Acme to use your location? You will be able to change this later in Settings.']) {
    for (const [route, got] of both('Allow', 'Appearance', s).entries()) assert.ok(got.includes('permission'), `${route ? 'desktop' : 'web'} Allow | ${s}`)
  }
})
