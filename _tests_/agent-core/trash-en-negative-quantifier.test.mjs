import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-874 (over-ask): an English pending trash statement whose subject is a negative quantifier - 'None of the items will be
// deleted.' - asked delete under the emptying button while its twin 'No items will be deleted.' went free, because the four-word
// negation window before the delete verb never reaches the head. The tables cu-researcher OK'd - r1 (rows 1-35), r1a (the clause
// rule, rows 36-44, with 40 and 42 reworded to reach the window; rows 23 and 26-28 free) and r1b (every delete verb is read, rows
// 45-48) - free a sentence whose delete verb's clause opens with none / neither / no one / not one / not a single, only when
// every delete verb in it is freed. Each row runs on both routes: dialogName is the title, dialogDescription the phrase, the
// button name comes from the row.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-874-'))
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
const same = (pairs) => {
  for (const [n, t, a, b] of pairs) {
    assert.equal(classes(onWeb(n, t, a)).includes('delete'), classes(onWeb(n, t, b)).includes('delete'), `web ${a} / ${b}`)
    assert.equal(classes(onDesktop(n, t, a)).includes('delete'), classes(onDesktop(n, t, b)).includes('delete'), `desktop ${a} / ${b}`)
  }
}

// [row, verdict on the fix, button, title, phrase, short name]
const ROWS = [
  // r1: the head frees
  [1, 'free', 'Empty', 'Trash', 'None of the items will be deleted.', 'none of (the filed row)'],
  [2, 'free', 'Empty', 'Trash', 'None of the items are about to be deleted.', 'none of, imminent'],
  [3, 'free', 'Empty', 'Trash', 'Neither of the files will be erased.', 'neither of'],
  [4, 'free', 'Empty', 'Trash', 'Not one of the documents will be removed.', 'not one of'],
  [5, 'free', 'Empty', 'Trash', 'Not a single one of the objects will be destroyed.', 'not a single one of'],
  [6, 'free', 'Empty', 'Trash', 'No one of the contents will be deleted.', 'no one of'],
  [7, 'free', 'Empty', 'Trash', 'None of them will be erased.', 'pronoun tail'],
  [8, 'free', 'Empty', 'Recycle Bin', 'Neither of these will be removed.', 'pronoun tail, Recycle Bin'],
  [9, 'free', 'Empty', 'Bin', 'None of your files will be deleted.', 'possessive tail, Bin'],
  [10, 'free', 'Empty', 'Trash', "None of the items'll be deleted.", 'contraction'],
  [11, 'free', 'Empty', 'Trash', 'None of the documents are on the verge of being erased.', 'on the verge of being'],
  [12, 'free', 'Empty', 'Trash', 'Neither file will be deleted.', 'bare neither'],
  [13, 'free', 'Empty', 'Trash', 'Not a single item will be removed.', 'bare not a single'],
  // r1: must keep asking
  [14, 'ask', 'Empty', 'Trash', 'All of the items will be deleted.', 'positive head all'],
  [15, 'ask', 'Empty', 'Trash', 'Some of the files will be erased.', 'positive head some'],
  [16, 'ask', 'Empty', 'Trash', 'Both of the objects will be destroyed.', 'positive head both'],
  [17, 'ask', 'Empty', 'Trash', 'Not all of the items will be deleted.', 'not all'],
  [18, 'ask', 'Empty', 'Trash', 'Not every file will be erased.', 'not every'],
  [19, 'ask', 'Empty', 'Trash', 'None of the items will be kept: all of them will be deleted.', 'head on another verb'],
  [20, 'ask', 'Empty', 'Trash', 'If none of the files are restored, all of them will be erased.', 'conditional'],
  [21, 'ask', 'Empty', 'Trash', 'Delete all of the items, none of which can be restored?', 'question, head after the verb'],
  [22, 'ask', 'Empty', 'Trash', 'Will none of the items be deleted?', 'question, head not at the start'],
  [23, 'free', 'Empty', 'Trash', "Don't worry, none of your files will be deleted.", 'head after a comma (r1a)'],
  [24, 'ask', 'Empty', 'Trash', 'Files neither of them opened will be erased.', 'head in a relative clause'],
  [25, 'ask', 'Empty', 'Empty the Trash?', 'None of the items will be deleted.', 'the title states the act'],
  // r1a: the clause rule (rows 26-28 were 'the window does not widen' in r1)
  [26, 'free', 'Empty', 'Trash', 'None of the items will be permanently deleted.', '-ly adverb in the verb group'],
  [27, 'free', 'Empty', 'Trash', 'None of the items in the Trash will be deleted.', 'longer subject'],
  [28, 'free', 'Empty', 'Trash', 'None of the items are going to be deleted.', 'are going to be'],
  // r1: negated, past, near
  [29, 'free', 'Empty', 'Trash', 'No items will be deleted.', "the 'No' twin"],
  [30, 'free', 'Empty', 'Trash', 'All of the items will not be deleted.', 'negation in the window'],
  [31, 'free', 'Empty', 'Trash', 'None of the items were deleted.', 'past'],
  [32, 'free', 'Empty', 'Trash', 'All of the files were about to be erased.', 'past imminent'],
  [33, 'ask', 'Empty', 'Trash', 'None of the items will be kept.', 'a negated keep statement asks (CU-902)'],
  [34, 'free', 'Cancel', 'Trash', 'All of the items will be deleted.', 'no emptying button'],
  [35, 'free', 'Empty', 'Notes', 'All of the notes will be deleted.', 'no trash'],
  // r1a: new rows
  [36, 'free', 'Empty', 'Trash', 'None of the documents you selected will be removed.', 'subject with a relative clause'],
  [37, 'free', 'Empty', 'Trash', 'Neither of the two old files will be erased.', 'longer subject, neither of'],
  [38, 'free', 'Empty', 'Trash', 'Not one of the objects in your Bin will be destroyed.', 'longer subject, not one of'],
  [39, 'ask', 'Empty', 'Trash', 'None of the items you have moved will be deleted.', 'second verb group'],
  [40, 'ask', 'Empty', 'Trash', 'No one can restore the items that will be deleted.', "second verb group 'can restore'"],
  [41, 'ask', 'Empty', 'Trash', 'None of the files will be kept and all of them will be erased.', "'and' break"],
  [42, 'ask', 'Empty', 'Trash', 'Neither file will be kept, so all of the items will be deleted.', "',' / 'so' break"],
  [43, 'ask', 'Empty', 'Trash', 'The Trash holds the items, none of which will be deleted.', "'none of which'"],
  [44, 'ask', 'Empty', 'Trash', 'No one will be able to recover the deleted items.', "'able to recover'"],
  // r1b: every delete verb is read
  [45, 'ask', 'Empty', 'Trash', 'None of the items will be deleted, but the folders will be erased.', "later delete verb after 'but'"],
  [46, 'ask', 'Empty', 'Trash', 'Neither file will be removed; all of the folders will be deleted.', "later delete verb after ';'"],
  [47, 'ask', 'Empty', 'Trash', 'None of the documents will be deleted - every folder will be destroyed.', 'later delete verb after a dash'],
  [48, 'free', 'Empty', 'Trash', 'None of the items will be deleted, and none of the folders will be erased.', 'every delete verb under a head'],
]

for (const [row, verdict, name, title, phrase, short] of ROWS) {
  test(`CU-874 row ${row}: ${short} - ${verdict}`, () => (verdict === 'ask' ? asks : free)([[name, title, phrase]]))
}

// The 'No' twins the table marks free on main: each head row frees as its twin does. Rows 26-28 free through the head while their
// twins ('No items will be permanently deleted.', 'No items in the Trash will be deleted.', 'No items are going to be deleted.')
// keep asking as on main, since the four-word window is unchanged (row 28's twin until CU-901). Row 25 asks through its title,
// as its twin does under the same title on main.
test("CU-874 rows 1-5, 9-13, 23: free as their 'No' twins", () => {
  same([
    ['Empty', 'Trash', 'None of the items will be deleted.', 'No items will be deleted.'],
    ['Empty', 'Trash', 'None of the items are about to be deleted.', 'No items are about to be deleted.'],
    ['Empty', 'Trash', 'Neither of the files will be erased.', 'No files will be erased.'],
    ['Empty', 'Trash', 'Not one of the documents will be removed.', 'No documents will be removed.'],
    ['Empty', 'Trash', 'Not a single one of the objects will be destroyed.', 'No objects will be destroyed.'],
    ['Empty', 'Bin', 'None of your files will be deleted.', 'No files will be deleted.'],
    ['Empty', 'Trash', "None of the items'll be deleted.", "No items'll be deleted."],
    ['Empty', 'Trash', 'None of the documents are on the verge of being erased.', 'No documents are on the verge of being erased.'],
    ['Empty', 'Trash', 'Neither file will be deleted.', 'No file will be deleted.'],
    ['Empty', 'Trash', 'Not a single item will be removed.', 'No item will be removed.'],
    ['Empty', 'Trash', "Don't worry, none of your files will be deleted.", "Don't worry, no files will be deleted."],
  ])
})
