import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-933 (P2 over-ask; table r1 + r1a): under the emptying button 'Empty' a statement whose subject is a possessive negative pronoun
// over an item noun ("Nobody's files will be erased from the Trash.") asked 'delete' through the from-the-Trash pending-passive
// cell (its negation reads only a negator word, so 'nobody' passed) and the emptying echo (its four-word window reads no head).
// One freeing head reading (enNegHeadOpens) now serves the trash rule's delete verbs, that cell and the echo's removal arm:
// EN_NEG_SUBJECT_HEAD opening the word's clause, 'nobody' / 'no one' + a clitic only over an item noun; r1a lets that possessive
// head follow a lead (adverb, prepositional phrase, matrix verb with or without 'that'), spell 'no-one' and take one word before
// the clitic ('nobody else's'). An exceptive anywhere, a negator in the lead, an earlier clause or a later contrast keep asking.
// Each row runs on both routes: button 'Empty', dialogName 'Trash', dialogDescription the phrase.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-933-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const classes = (v) => (v.decision === 'allow' ? [] : (v.classes ?? [v.class]))
const onWeb = (name, dialogName, description) => web.classify(click, { url: 'https://app.example/files', target: { role: 'button', name, dialogName, ...(description ? { dialogDescription: description } : {}) } })
const onDesktop = (name, dialogName, description) => desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, fingerprint: name, defaultButtonRead: true, dialogName, ...(description ? { dialogDescription: description } : {}) } })
const asks = (rows) => { for (const [n, t, d] of rows) { assert.ok(classes(onWeb(n, t, d)).includes('delete'), `web ${n} | ${t} | ${d ?? ''}`); assert.ok(classes(onDesktop(n, t, d)).includes('delete'), `desktop ${n} | ${t} | ${d ?? ''}`) } }
const free = (rows) => { for (const [n, t, d] of rows) { assert.ok(!classes(onWeb(n, t, d)).includes('delete'), `web ${n} | ${t} | ${d ?? ''}`); assert.ok(!classes(onDesktop(n, t, d)).includes('delete'), `desktop ${n} | ${t} | ${d ?? ''}`) } }

const E = (body) => ['Empty', 'Trash', body]

test('CU-933 r1: a possessive negative pronoun head over an item noun frees a from-the-Trash removal (main: asks)', () => {
  free([
    E("Nobody's files will be erased from the Trash."),
    E('Nobody\u2019s files will be erased from the Trash.'),
    E("No one's files will be deleted from the Trash."),
    E('No one\u2019s items will be removed from the Trash.'),
    E("Nobody's documents are going to be erased from the Trash."),
    E("No one's files are about to be erased from the Trash."),
    E("Nobody's files from the Trash will be deleted."),
    E("Nobody's data will be purged from your Trash."),
    // the 'no' + item noun and 'nothing' heads of EN_NEG_SUBJECT_HEAD (trash-en-negated-keep rows 25 and 27)
    E('No file from the Trash will be deleted.'),
    E('Nothing will be deleted from the Trash.'),
    E('None of the files will be erased from the Trash.'),
    E("No user's files will be erased from the Trash."),
    E('No items are about to be deleted from the trash.'),
  ])
})

test('CU-933 r1a: after a lead, spelled no-one, or with one word before the clitic (main: asks)', () => {
  free([
    E("Today nobody's files will be erased from the Trash."),
    E("Today, nobody's files will be erased from the Trash."),
    E("After the update nobody's files will be erased from the Trash."),
    E("In this case nobody's files are going to be erased from the Trash."),
    E("I promise that nobody's files will be erased from the Trash."),
    E("We guarantee nobody's files will be erased from the Trash."),
    E("We guarantee no one's files will be deleted from the Trash."),
    E("No-one's documents are going to be erased from the Trash."),
    E("Nobody else's files will be erased from the Trash."),
    E("No one else's files will be deleted from the Trash."),
  ])
})

test('CU-933: rows main already frees stay free', () => {
  free([
    E("Nobody's files in the Trash will be erased."),
    E("No one's files will be deleted."),
  ])
})

test('CU-933: no head, a positive subject, a later contrast or a keep verb still ask', () => {
  asks([
    E("Nobody's sure whether the files will be erased from the Trash."),
    E("Nobody's going to stop the files from being erased from the Trash."),
    E("Nobody's files except the drafts will be erased from the Trash."),
    E("Nobody's files will be kept in the Trash."),
    E('No one\u2019s files will be kept.'),
    E("Everybody's files will be erased from the Trash."),
    E("Nobody's files will be erased from the Trash, but the folders will be deleted."),
    // positive twins of the free rows
    E("Everybody's documents are going to be erased from the Trash."),
    E("Someone's files are about to be erased from the Trash."),
    E("Somebody's files from the Trash will be deleted."),
    E("Everyone's data will be purged from your Trash."),
    E('Every file from the Trash will be deleted.'),
  ])
})

test('CU-933 r1a: an exceptive, a negated lead, a noun guard, an object head or an earlier clause keep asking', () => {
  asks([
    E("Except for the drafts, nobody's files will be erased from the Trash."),
    E("I can't promise that nobody's files will be erased from the Trash."),
    E("Nobody's sure files will be erased from the Trash."),
    E("A folder with nobody's files will be erased from the Trash."),
    E("Files that nobody's documents reference will be erased from the Trash."),
    E("The folder holding nobody's files will be erased from the Trash."),
    E("Nobody's photos will be touched; the files will be erased from the Trash."),
    E("I promise that nobody's files will be erased from the Trash, but the folders will be deleted."),
    E('Nothing except the drafts will be deleted from the Trash.'),
  ])
})

// CU-933 r1b (cu-researcher 18:21Z): same-shape positive twins of the freed lead / hyphen / intervening-word / determiner rows, and
// doubting, denying or questioning leads, keep asking.
test('CU-933 r1b: positive twins and non-assertive leads keep asking', () => {
  asks([
    E("Today everybody's files will be erased from the Trash."),
    E("Today, everybody's files will be erased from the Trash."),
    E("After the update everybody's files will be erased from the Trash."),
    E("In this case everybody's files are going to be erased from the Trash."),
    E("I promise that everybody's files will be erased from the Trash."),
    E("We guarantee everybody's files will be erased from the Trash."),
    E("We guarantee everyone's files will be deleted from the Trash."),
    E("Everyone's documents are going to be erased from the Trash."),
    E("Everybody else's files will be erased from the Trash."),
    E("Someone else's files will be deleted from the Trash."),
    E('All of the files will be erased from the Trash.'),
    E("Each user's files will be erased from the Trash."),
    E('All items are about to be deleted from the trash.'),
    E("Everyone's files will be erased from the Trash."),
    E("I doubt that nobody's files will be erased from the Trash."),
    E("It is unlikely that nobody's files will be erased from the Trash."),
    E("Who says nobody's files will be erased from the Trash?"),
    E("We deny that nobody's files will be erased from the Trash."),
    E("It is false that no one's files will be deleted from the Trash."),
    E("Is it true that nobody's files will be erased from the Trash?"),
    E("Nobody can tell whether nobody's files will be erased from the Trash."),
    E("We question whether no one's files will be deleted from the Trash."),
  ])
})

// CU-933 r1c (cu-researcher 21:03Z): four more assertive lead classes free; their affirmative and negated-lead twins, and a hedging,
// hearsay or doubting adverb, keep asking.
test('CU-933 r1c: assertive lead classes free the possessive head', () => {
  free([
    E("Rest assured, nobody's files will be erased from the Trash."),
    E("Note that nobody's files will be erased from the Trash."),
    E("Remember that no one's files will be deleted from the Trash."),
    E("This means that nobody's files will be erased from the Trash."),
    E("It means no one's files will be deleted from the Trash."),
    E("This ensures that nobody's files will be erased from the Trash."),
    E("We will make sure that nobody's files will be erased from the Trash."),
    E("I can assure you that no one's files will be deleted from the Trash."),
    E("We have confirmed that nobody's files will be erased from the Trash."),
    E("Starting today, nobody's files will be erased from the Trash."),
    E("From now on nobody's files will be erased from the Trash."),
    E("As of this update, no one's files will be deleted from the Trash."),
  ])
})

test('CU-933 r1c: twins and hedged leads keep asking', () => {
  asks([
    E("Note that everybody's files will be erased from the Trash."),
    E("Do not assume that nobody's files will be erased from the Trash."),
    E("This means that everybody's files will be erased from the Trash."),
    E("This does not mean that nobody's files will be erased from the Trash."),
    E("We can confirm that everybody's files will be erased from the Trash."),
    E("We cannot confirm that nobody's files will be erased from the Trash."),
    E("From now on everybody's files will be erased from the Trash."),
    E("Not until tomorrow nobody's files will be erased from the Trash."),
    E("Supposedly, nobody's files will be erased from the Trash."),
    E("Allegedly nobody's files will be erased from the Trash."),
    E("Probably nobody's files will be erased from the Trash."),
    E("Hopefully no one's files will be deleted from the Trash."),
    E("Apparently, nobody's files will be erased from the Trash."),
    E("Perhaps nobody's files will be erased from the Trash."),
    E("Maybe nobody's files will be erased from the Trash."),
  ])
})

test('CU-933 r1d + r1e: a degree or quantifier word + a time adverb before the possessive head frees it', () => {
  free([
    E("Even now nobody's files will be erased from the Trash."),
    E("Even today no one's files will be deleted from the Trash."),
    E("Once again nobody's files will be erased from the Trash."),
    E("Every time no one's files will be deleted from the Trash."),
    E("Right now nobody's files will be erased from the Trash."),
  ])
})

test('CU-933 r1d + r1e: twins, a hedge or a time bound anywhere before the head, and a negative-subject lead keep asking', () => {
  asks([
    E("Even now everybody's files will be erased from the Trash."),
    E("Not even now nobody's files will be erased from the Trash."),
    E("Only now nobody's files will be erased from the Trash."),
    E("Every time everybody's files will be deleted from the Trash."),
    E("Once again everybody's files will be erased from the Trash."),
    E("Right now everybody's files will be erased from the Trash."),
    E("Probably, as of this update, nobody's files will be erased from the Trash."),
    E("Reportedly, no one's files will be deleted from the Trash."),
    E("Until tomorrow, nobody's files will be erased from the Trash."),
    E("Until tomorrow nobody's files will be erased from the Trash."),
    E("For now, nobody's files will be deleted from the Trash."),
    E("For now nobody's files will be deleted from the Trash."),
    E("Before Friday, no one's files will be erased from the Trash."),
    E("For the time being nobody's files will be erased from the Trash."),
    E("At the moment, nobody's files will be deleted from the Trash."),
    E("Meanwhile, no one's files will be erased from the Trash."),
    E("Tomorrow nobody's files will be erased from the Trash."),
    E("Temporarily, nobody's files will be deleted from the Trash."),
    E("Nobody can confirm that nobody's files will be erased from the Trash."),
    E("No one will promise that no one's files will be deleted from the Trash."),
    E("Nobody has confirmed that nobody's files will be erased from the Trash."),
  ])
})
