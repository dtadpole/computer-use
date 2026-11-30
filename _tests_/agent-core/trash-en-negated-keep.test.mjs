import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'


// CU-902 (under-ask) + CU-925 (over-ask), one rule (table r1 cu-researcher OK'd 00:49Z 29 Nov): one English negative subject
// head - CU-874's none / neither / no one / not one / not a single, plus 'nothing' and 'no' + an English item noun of
// TRASH_ITEM_NOUN - is read both ways under the emptying button. A keep participle (kept / retained / preserved / saved /
// restored / recovered) in a pending sentence, negated in its own verb group or by that head, announces the loss and asks
// ('None of the items will be kept.' went free on main: no delete verb). A delete verb whose clause opens with the head is freed
// across a prepositional phrase ('No file in the Trash will be deleted.' asked on main), never across an exceptive. Each row runs
// on both routes: button Empty, dialogName 'Trash', dialogDescription the phrase. r1a: rows 13 and 21 are reworded (the button's verb
// 'empty' in a sentence is an echo outside this rule); rows 25 and 27 kept asking through the emptying echo of a from-the-Trash
// statement, which read no head (residual) - CU-933 (table r1a) frees them: the echo and the passive cell read the head too.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-902-'))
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

// [row, verdict on the fix, phrase, short name]; button Empty, title Trash
const ROWS = [
  // the keep reading asks (main: free, no delete verb)
  [1, 'ask', "None of the items will be kept.", "head none"],
  [2, 'ask', "None of the files in the Trash will be retained.", "head none + PP"],
  [3, 'ask', "No items in the Trash will be kept.", "head 'No items' + PP"],
  [4, 'ask', "No files will be kept.", "head 'No files'"],
  [5, 'ask', "Nothing in the Trash will be kept.", "head 'nothing'"],
  [6, 'ask', "Neither file will be restored.", "head neither"],
  [7, 'ask', "Not a single item will be recovered.", "head not a single"],
  [8, 'ask', "The items in the Trash will not be kept.", "group 'will not be'"],
  [9, 'ask', "The files won't be preserved.", "group \"won't be\""],
  [10, 'ask', "Your documents will no longer be retained.", "group 'will no longer be'"],
  [11, 'ask', "No items are going to be kept.", "head, tail 'are going to be'"],
  [12, 'ask', "None of your files would be kept.", "head, 'would'"],
  [13, 'ask', "After this, none of the items will be kept.", "head after the clause break"],
  [37, 'ask', "Nothing except the newest file will be kept.", "keep head takes no exceptive guard"],
  [39, 'ask', "Restored items will not be kept in the Trash.", "group, restored items"],
  [42, 'ask', "No item's going to be kept.", "r1b: 'No item' + 's tail"],
  // keep rows that stay free
  [14, 'free', "All items in the Trash will be kept.", "positive keep"],
  [15, 'free', "None of the items will be deleted; they will be kept.", "keep un-negated, delete freed by the head"],
  [16, 'free', "No items will be lost.", "'lost' is no keep verb"],
  [17, 'free', "The items in the Trash were not kept.", "past, not pending"],
  [18, 'free', "None of the items have been kept.", "perfect, not pending"],
  [20, 'free', "None of the kept items will be deleted.", "'kept' outside a verb group"],
  [21, 'free', "The items will be kept for 30 days.", "positive keep"],
  [40, 'free', "Items you don't need will be kept.", "negation outside the verb group"],
  [41, 'free', "No changes will be saved.", "no trash or item noun (gate)"],
  // CU-925: the head frees across a prepositional phrase (main: asks)
  [22, 'free', "No file in the Trash will be deleted.", "'No file' + PP"],
  [23, 'free', "No files in the Trash will be deleted.", "'No files' + PP"],
  [24, 'free', "No item in the Trash will be deleted.", "'No item' + PP"],
  [25, 'free', "No file from the Trash will be deleted.", "CU-933: the emptying echo reads the head (was a residual ask)"],
  [26, 'free', "Nothing in the Trash will be deleted.", "'Nothing' + PP"],
  [27, 'free', "Nothing will be deleted from the Trash.", "CU-933: the emptying echo and the passive cell read the head (was a residual ask)"],
  [28, 'free', "No documents that you moved to the Trash will be erased.", "head + relative clause without an auxiliary"],
  [19, 'free', "Nothing will be deleted and every item will be kept.", "'Nothing' + positive keep"],
  [43, 'free', "No file's going to be erased.", "r1b: 'No file' + 's tail, as its full form"],
  // #1641 fold F1: a negative subject over a possessive, and 'nobody' (the twin of 'no one'), read both ways
  [44, 'ask', "No user's files will be kept.", "F1: possessive inside the 'no' head (r1b pin)"],
  [45, 'ask', "No users' files in the Trash will be retained.", "F1: plural possessive + PP"],
  [46, 'ask', "Nobody's files will be kept.", "F1: 'nobody' head, as 'No one's'"],
  [47, 'ask', "No one's files will be kept.", "F1: 'No one's' (head no one) asks too"],
  [48, 'free', "No user's files will be deleted.", "F1: the possessive head frees a negated delete (main asks)"],
  [49, 'free', "Nobody's files in the Trash will be deleted.", "F1: 'nobody' head frees across a PP (main asks)"],
  [50, 'free', "No one's files are going to be deleted.", "r1b pin: free"],
  [51, 'ask', "The app's Trash is going to be emptied.", "r1b pin: possessive subject, positive - keeps asking"],
  [52, 'free', "The user's files will be kept.", "positive keep under a possessive"],
  [53, 'ask', "No user's files except the newest will be deleted.", "F1 head keeps the exceptive guard"],
  [54, 'free', "No user's files will be lost.", "'lost' is no keep verb"],
  [55, 'ask', "No file's contents will be kept.", "r1c pin: the possessor is an item noun; the possessive group wins, the 's tail stays out"],
  [56, 'ask', "None of the user's files will be kept.", "r1c pin: the 'none' head over a possessive"],
  [57, 'free', "None of the user's files will be deleted.", "r1c pin: the 'none' head over a possessive frees"],
  // controls that keep asking
  [29, 'ask', "Every file in the Trash will be deleted.", "positive quantifier"],
  [30, 'ask', "The files in the Trash will be deleted.", "plain subject"],
  [31, 'ask', "No files except those in the Trash will be deleted.", "exceptive guard"],
  [32, 'ask', "Nothing except the items in the Trash will be deleted.", "exceptive guard, nothing"],
  [33, 'ask', "No photos in the Trash will be deleted.", "noun outside the closed list (residual)"],
  [34, 'ask', "No doubt the items in the Trash will be deleted.", "idiom 'No doubt'"],
  [35, 'ask', "No files in the Trash will be deleted, but the folders will be erased.", "later delete verb un-negated"],
  [36, 'ask', "No items you have moved to the Trash will be deleted.", "'have' in the middle"],
  [38, 'ask', "None except the newest file will be deleted.", "exceptive guard on 'none' (free on main)"],
]

for (const [row, verdict, phrase, short] of ROWS) {
  test(`CU-902 + CU-925 row ${row}: ${short} - ${verdict}`, () => (verdict === 'ask' ? asks : free)([['Empty', 'Trash', phrase]]))
}

// Parity: each keep head row asks as its verb-group twin does, and each CU-925 row frees as its short 'No' twin (main frees it).
test('CU-902 + CU-925: heads read as their twins', () => {
  same([
    ['Empty', 'Trash', 'None of the items will be kept.', 'The items will not be kept.'],
    ['Empty', 'Trash', 'No items in the Trash will be kept.', 'The items in the Trash will not be kept.'],
    ['Empty', 'Trash', 'No file in the Trash will be deleted.', 'No file will be deleted.'],
    ['Empty', 'Trash', 'No items in the Trash will be deleted.', 'No items will be deleted.'],
  ])
})
