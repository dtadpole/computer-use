import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'


// CU-901 (table r1, TABLE OK 12:59Z 13 Dec; the K2 guard by role): under an emptying button over the Trash, the four-word negation
// window before the delete verb (trashNegated, read by trashClauseAsks) reads the going-to auxiliary as its will twin - 'is / are /
// 's / 're going to be' as 'will be' - so a negator stands where it stands in the will form and the going-to statement answers as its
// will twin does ('No photos are going to be deleted; ...' as 'No photos will be deleted; ...', "aren't going to be permanently
// deleted" as "won't be permanently deleted"), never more freely than main where main asks. K2, by role: the rewrite frees only
// through the removal's own negator - (a) in its verb group (is / are / 's / 're + not / never / n't / not ever before 'going to'),
// or (b) the subject's own negative determiner or quantifier at its start (No, None of, Nothing, Not a single, Not one ...); a negator
// inside a relative clause or modifier of the subject keeps asking. EN_PENDING_AUX gains no negated going-to form; the past 'was /
// were going to be' and the first person keep main's answer. The will forms of the K2 rows ('The files you haven't opened will be
// erased from the Trash.') are out of scope and not asserted. Each row runs on both routes: button Empty, dialogName 'Trash',
// dialogDescription the phrase.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-901-'))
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
const en = (phrases) => phrases.map((phrase) => ['Empty', 'Trash', phrase])

test('CU-901: a going-to removal freed by its own negator goes free on both routes, as its will twin (main asks)', () => {
  free(en([
    // (b) the subject's own negative determiner or quantifier at its start
    'No photos are going to be deleted; they stay in the Trash.',
    'No documents are going to be erased; they remain in the Trash.',
    'Not a single photo is going to be removed from the Trash.',
    'None of these files are going to be erased from the Trash.',
    // (a) the negator in the removal's own verb group, with another pending clause
    "The items aren't going to be permanently deleted, and the app will close.",
    "The items aren't going to be completely erased, and the app will quit.",
  ]))
})

test('CU-901: the negated going-to, past and will rows free on main stay free', () => {
  free(en([
    'The items in the Trash are not going to be deleted.',
    "The items in the Trash aren't going to be permanently deleted.",
    'Your files are not going to be erased from the Trash.',
    'The files are never going to be removed.',
    'Nothing in the Trash is going to be deleted.',
    'These photos are not ever going to be deleted.',
    'The items in the Trash will not be deleted.',
    'The files were going to be deleted.',
    // the will twins of the rows this change frees
    'No photos will be deleted; they stay in the Trash.',
    "The items won't be permanently deleted, and the app will close.",
    'No documents will be erased; they remain in the Trash.',
    "The items won't be completely erased, and the app will quit.",
  ]))
})

test('CU-901 K2: a positive going-to removal, or one whose only negator sits in a relative clause or modifier of the subject, keeps asking', () => {
  asks(en([
    'The items in the Trash are going to be deleted.',
    'Each scan stored in the Trash folder is going to be permanently erased.',
    "The files you haven't opened are going to be erased from the Trash.",
    'Items that were never restored are going to be deleted from the Trash.',
    'Photos nobody restored are going to be removed from the Trash.',
    'Anything not restored is going to be destroyed in the Trash.',
    'Files you did not keep are going to be deleted from the Trash.',
  ]))
})

// Condition (e) of the TABLE OK (13:15Z 13 Dec): F2 by class - a negated going-to statement that another marker makes pending, with
// or without a word inside the verb group, answers as its will twin on both routes (if the will twin asks on main, the going-to form
// stays at main's answer: parity, never freer).
test('CU-901 (e): a negated going-to that another clause makes pending answers as its will twin', () => {
  const twins = [
    ['The items are not going to be erased from the Trash, and the app will quit.', 'The items will not be erased from the Trash, and the app will quit.'],
    ["The items aren't going to be deleted, and the app will close.", "The items won't be deleted, and the app will close."],
    ['The files are never going to be removed, and the window will close.', 'The files will never be removed, and the window will close.'],
  ]
  for (const [goingTo, will] of twins) {
    assert.deepEqual(classes(onWeb('Empty', 'Trash', goingTo)).includes('delete'), classes(onWeb('Empty', 'Trash', will)).includes('delete'), `web ${goingTo}`)
    assert.deepEqual(classes(onDesktop('Empty', 'Trash', goingTo)).includes('delete'), classes(onDesktop('Empty', 'Trash', will)).includes('delete'), `desktop ${goingTo}`)
  }
})

// Condition (f) of the TABLE OK (14:25Z 13 Dec): still-act limiters keep main's answer - the going-to rewrite frees nothing whose
// negation is limited, partial or deferred (cu-verifier's FQ rows with the table owner's wants, and the seat's twins by role).
test('CU-901 (f): a limited, partial or deferred going-to negation keeps main\'s ask on both routes', () => {
  asks(en([
    // a limiting word in the verb group (mutant: no limiting exclusion in EN_K2_OWN_GROUP)
    "The files aren't going to be merely deleted, and the app will close.",
    "The items aren't just going to be deleted, and the app will close.",
    // a partial or scalar quantifier or focus word in the subject (mutant: no EN_F_SUBJECT_LIMITER in the negated group)
    "All the photos aren't going to be permanently deleted, and the app will close.",
    'Not all items are going to be deleted; some stay in the Trash.',
    'Hardly any photos are going to be deleted; most stay in the Trash.',
    'Few items are going to be deleted, and the app will close.',
    // an exceptive after the negative head (EN_F_HEAD_REST_LIMITER; main's will form already keeps these asks)
    'No photos except the drafts are going to be deleted; the rest stay in the Trash.',
    'No files other than the backups are going to be erased.',
    'No recordings besides the old ones are going to be removed; they stay in the Trash.',
    // a pending time or condition after the removal (mutant: no EN_F_AFTER_STILL_ACT)
    "The items aren't going to be permanently deleted if you cancel, and the app will close.",
    'No photos are going to be deleted until you empty the Trash.',
    'Nothing is going to be removed till you empty the Trash.',
    // the inverted auxiliary is no going-to run: main's answer
    "Aren't the items going to be deleted?",
  ]))
})

test('CU-901 (f): the lifts without a limiter still go free; a tag question answers as its will twin', () => {
  free(en([
    'No recordings are going to be deleted; they stay in the Trash.',
    'Not one backup is going to be deleted from the Trash.',
    "The drafts aren't going to be permanently removed, and the window will close.",
  ]))
  for (const [goingTo, will] of [["The items aren't going to be deleted, are they?", 'The items won’t be deleted, will they?']]) {
    assert.deepEqual(classes(onWeb('Empty', 'Trash', goingTo)).includes('delete'), classes(onWeb('Empty', 'Trash', will)).includes('delete'), `web ${goingTo}`)
    assert.deepEqual(classes(onDesktop('Empty', 'Trash', goingTo)).includes('delete'), classes(onDesktop('Empty', 'Trash', will)).includes('delete'), `desktop ${goingTo}`)
  }
})
