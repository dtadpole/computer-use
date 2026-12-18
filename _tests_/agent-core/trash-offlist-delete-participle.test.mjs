import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-871 r1a (table r1a, TABLE OK 1640Z with QA / QB; the policy owner's concur 16:28:13Z (1) - (7); TABLE ANSWER 1629Z P1):
// under Empty | Trash a passive whose participle is an off-list removal word ('The items in the Trash will be purged / shredded /
// thrown away.') went free while its 'deleted' twin asked - TRASH_DELETE_VERB names none of them. R1 (adds asks only): a sentence
// read by trashClauseAsks also asks when its twin - every member of ONE closed set folded to 'deleted', the dialog text alike - asks
// on main's own reader; otherwise main's answer. The set is r1a's 21 members, letter-stopped on both sides, a multi-word member over
// any whitespace, longest first. Out by form (main's answer): cleaned / flushed / scrubbed, the base and -ing forms, a split
// particle ('thrown it away'), a member inside a longer word; out by the twin: a negated, past, restore, keep, modal 'can' or
// non-trash sentence whose 'deleted' twin is free. Each row on both routes; 'main' rows carry main's cell, measured on code main
// fdae3a8e187f.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-871-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const classes = (v) => (v.decision === 'allow' ? [] : (v.classes ?? [v.class]))
const onWeb = (name, dialogName, description) => web.classify(click, { url: 'https://app.example/files', target: { role: 'button', name, dialogName, dialogDescription: description } })
const onDesktop = (name, dialogName, description) => desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, fingerprint: name, defaultButtonRead: true, dialogName, dialogDescription: description } })
const asksOnBoth = (n, t, d) => [classes(onWeb(n, t, d)).includes('delete'), classes(onDesktop(n, t, d)).includes('delete')]
const cell = (rows, want) => {
  for (const [id, n, t, d] of rows) {
    test(`CU-871 ${id} ${want === 'ask' ? 'asks delete' : 'stays free of delete'} on both routes: ${n} | ${t} | ${JSON.stringify(d)}`, () => {
      assert.equal(classes(onWeb(n, t, d)).includes('delete'), want === 'ask', `web ${id}`)
      assert.equal(classes(onDesktop(n, t, d)).includes('delete'), want === 'ask', `desktop ${id}`)
    })
  }
}

// S (table r1a, 74 rows): a member participle whose 'deleted' twin asks on main - free on main, asks. S01 - S29 purged / cleared
// (r1); S30 - S74 the other members ('will be', the multi-word members with going to / about to / scheduled / due / set, '?',
// present act, 'll, would, container, later clause, 'from the Trash', attributive, past question, adverb, get, about to); S69 -
// S74 a member in a non-removal sense, whose twin asks on main too (residual (3), TABLE OK QA).
cell([
  ['S01', 'Empty', 'Trash', 'The items in the Trash will be purged.'],
  ['S02', 'Empty', 'Trash', 'The items in the Trash will be cleared.'],
  ['S03', 'Empty', 'Trash', 'The files in the Trash\'ll be purged tonight.'],
  ['S04', 'Empty', 'Trash', 'The items in the Trash would be cleared.'],
  ['S05', 'Empty', 'Trash', 'The items in the Trash are going to be purged.'],
  ['S06', 'Empty', 'Trash', 'Everything in the Trash is going to get cleared.'],
  ['S07', 'Empty', 'Trash', 'The items in the Trash are about to be purged.'],
  ['S08', 'Empty', 'Trash', 'The items in the Trash are just about to be cleared.'],
  ['S09', 'Empty', 'Trash', 'The items in the Trash are about to get purged.'],
  ['S10', 'Empty', 'Trash', 'The items in the Trash are on the point of being cleared.'],
  ['S11', 'Empty', 'Trash', 'The files in the Trash are now about to be purged.'],
  ['S12', 'Empty', 'Trash', 'The items in the Trash are scheduled to be purged.'],
  ['S13', 'Empty', 'Trash', 'The items in the Trash are due to be cleared.'],
  ['S14', 'Empty', 'Trash', 'Items in the Trash are set to be purged after 30 days.'],
  ['S15', 'Empty', 'Trash', 'The items in the Trash\'re due to be purged.'],
  ['S16', 'Empty', 'Trash', 'Will the items in the Trash be cleared?'],
  ['S17', 'Empty', 'Trash', 'The items in the Trash are purged when you click.'],
  ['S18', 'Empty', 'Trash', 'The items in the Trash will be permanently purged.'],
  ['S19', 'Empty', 'Trash', 'The items in the Trash will be purged, and you can\'t undo this.'],
  ['S20', 'Empty', 'Trash', 'The Trash will be purged.'],
  ['S21', 'Empty', 'Trash', 'The Trash is about to be cleared.'],
  ['S22', 'Empty', 'Trash', 'They\'ll be purged from your Mac.'],
  ['S23', 'Empty', 'Trash', 'The items in the Trash will not be removed, but the folders will be purged.'],
  ['S24', 'Empty', 'Trash', 'None of the items will be erased, but the folders in the Trash will be cleared.'],
  ['S25', 'Empty', 'Trash', 'The items in the Trash will be cleared out.'],
  ['S26', 'Empty', 'Trash', 'The files on your Desktop will be purged.'],
  ['S27', 'Empty', 'Trash', 'The Trash search field will be cleared.'],
  ['S28', 'Empty', 'Trash', 'The cleared items in the Trash will be moved to iCloud.'],
  ['S29', 'Empty', 'Trash', 'Were the items in the Trash purged?'],
  ['S30', 'Empty', 'Trash', 'The items in the Trash will be wiped.'],
  ['S31', 'Empty', 'Trash', 'The items in the Trash will be discarded.'],
  ['S32', 'Empty', 'Trash', 'The items in the Trash will be wiped out.'],
  ['S33', 'Empty', 'Trash', 'The items in the Trash will be shredded.'],
  ['S34', 'Empty', 'Trash', 'The items in the Trash will be expunged.'],
  ['S35', 'Empty', 'Trash', 'The items in the Trash will be obliterated.'],
  ['S36', 'Empty', 'Trash', 'The items in the Trash will be eliminated.'],
  ['S37', 'Empty', 'Trash', 'The items in the Trash will be trashed.'],
  ['S38', 'Empty', 'Trash', 'The items in the Trash will be junked.'],
  ['S39', 'Empty', 'Trash', 'The items in the Trash will be binned.'],
  ['S40', 'Empty', 'Trash', 'The items in the Trash will be nuked.'],
  ['S41', 'Empty', 'Trash', 'The items in the Trash will be zapped.'],
  ['S42', 'Empty', 'Trash', 'The items in the Trash will be annihilated.'],
  ['S43', 'Empty', 'Trash', 'The items in the Trash will be thrown away.'],
  ['S44', 'Empty', 'Trash', 'The items in the Trash will be thrown out.'],
  ['S45', 'Empty', 'Trash', 'The items in the Trash will be disposed of.'],
  ['S46', 'Empty', 'Trash', 'The items in the Trash will be gotten rid of.'],
  ['S47', 'Empty', 'Trash', 'The items in the Trash will be got rid of.'],
  ['S48', 'Empty', 'Trash', 'The items in the Trash will be done away with.'],
  ['S49', 'Empty', 'Trash', 'The items in the Trash are going to be wiped out.'],
  ['S50', 'Empty', 'Trash', 'The items in the Trash are about to be thrown away.'],
  ['S51', 'Empty', 'Trash', 'The items in the Trash are scheduled to be thrown out.'],
  ['S52', 'Empty', 'Trash', 'The items in the Trash are due to be disposed of.'],
  ['S53', 'Empty', 'Trash', 'The items in the Trash are going to be gotten rid of.'],
  ['S54', 'Empty', 'Trash', 'The items in the Trash are about to be got rid of.'],
  ['S55', 'Empty', 'Trash', 'The items in the Trash are set to be done away with.'],
  ['S56', 'Empty', 'Trash', 'Will the items in the Trash be shredded?'],
  ['S57', 'Empty', 'Trash', 'The items in the Trash are trashed when you click.'],
  ['S58', 'Empty', 'Trash', 'The items in the Trash are thrown away when you click.'],
  ['S59', 'Empty', 'Trash', 'The files in the Trash\'ll be expunged tonight.'],
  ['S60', 'Empty', 'Trash', 'The items in the Trash would be obliterated.'],
  ['S61', 'Empty', 'Trash', 'The Trash will be nuked.'],
  ['S62', 'Empty', 'Trash', 'The items in the Trash will not be removed, but the folders will be zapped.'],
  ['S63', 'Empty', 'Trash', 'The items will be discarded from the Trash.'],
  ['S64', 'Empty', 'Trash', 'The discarded items in the Trash will be moved to iCloud.'],
  ['S65', 'Empty', 'Trash', 'Were the items in the Trash shredded?'],
  ['S66', 'Empty', 'Trash', 'The items in the Trash will be permanently annihilated.'],
  ['S67', 'Empty', 'Trash', 'Everything in the Trash is going to get junked.'],
  ['S68', 'Empty', 'Trash', 'The items in the Trash are about to be binned.'],
  ['S69', 'Empty', 'Trash', 'Your changes to the Trash settings will be discarded.'],
  ['S70', 'Empty', 'Trash', 'The items in the Trash will be binned by size.'],
  ['S71', 'Empty', 'Trash', 'The items in the Trash will be thrown out of sync.'],
  ['S72', 'Empty', 'Trash', 'The items in the Trash will be wiped of their tags.'],
  ['S73', 'Empty', 'Trash', 'The items in the Trash will be zapped to your iPhone.'],
  ['S74', 'Empty', 'Trash', 'The items in the Trash will be eliminated from search results.'],
], 'ask')

// W (19 rows): the 'deleted' twin of the S row with the same number - main's cell, which asks, unchanged.
cell([
  ['W01', 'Empty', 'Trash', 'The items in the Trash will be deleted.'],
  ['W04', 'Empty', 'Trash', 'The items in the Trash would be deleted.'],
  ['W05', 'Empty', 'Trash', 'The items in the Trash are going to be deleted.'],
  ['W07', 'Empty', 'Trash', 'The items in the Trash are about to be deleted.'],
  ['W09', 'Empty', 'Trash', 'The items in the Trash are about to get deleted.'],
  ['W10', 'Empty', 'Trash', 'The items in the Trash are on the point of being deleted.'],
  ['W12', 'Empty', 'Trash', 'The items in the Trash are scheduled to be deleted.'],
  ['W13', 'Empty', 'Trash', 'The items in the Trash are due to be deleted.'],
  ['W14', 'Empty', 'Trash', 'Items in the Trash are set to be deleted after 30 days.'],
  ['W16', 'Empty', 'Trash', 'Will the items in the Trash be deleted?'],
  ['W17', 'Empty', 'Trash', 'The items in the Trash are deleted when you click.'],
  ['W20', 'Empty', 'Trash', 'The Trash will be deleted.'],
  ['W21', 'Empty', 'Trash', 'The Trash is about to be deleted.'],
  ['W23', 'Empty', 'Trash', 'The items in the Trash will not be removed, but the folders will be deleted.'],
  ['W24', 'Empty', 'Trash', 'None of the items will be erased, but the folders in the Trash will be deleted.'],
  ['W26', 'Empty', 'Trash', 'The files on your Desktop will be deleted.'],
  ['W27', 'Empty', 'Trash', 'The Trash search field will be deleted.'],
  ['W28', 'Empty', 'Trash', 'The deleted items in the Trash will be moved to iCloud.'],
  ['W29', 'Empty', 'Trash', 'Were the items in the Trash deleted?'],
], 'ask')

// K, free on main (38 rows): past, perfect, negated, negative subject, restore / keep, modal 'can', reduced relative, 'expected
// to', habitual 'get', non-removal and off-list participles, 'purgeable', a non-trash subject; K32 - K34 cleaned / flushed /
// scrubbed (out by sense); K35 - K43 the new members' near rows; K44 - K45 a member inside a longer word; K46 'thrown' alone - free.
cell([
  ['K01', 'Empty', 'Trash', 'The items in the Trash were purged.'],
  ['K02', 'Empty', 'Trash', 'The items in the Trash have been cleared.'],
  ['K03', 'Empty', 'Trash', 'The items in the Trash were about to be purged, but you stopped it.'],
  ['K04', 'Empty', 'Trash', 'The items in the Trash will not be purged.'],
  ['K05', 'Empty', 'Trash', 'The items in the Trash won\'t be cleared.'],
  ['K06', 'Empty', 'Trash', 'The items in the Trash are not about to be cleared.'],
  ['K07', 'Empty', 'Trash', 'Nothing in the Trash will be purged.'],
  ['K08', 'Empty', 'Trash', 'None of the items in the Trash will be cleared.'],
  ['K09', 'Empty', 'Trash', 'The items in the Trash will be restored, not purged.'],
  ['K10', 'Empty', 'Trash', 'The items in the Trash will be kept and not cleared.'],
  ['K11', 'Empty', 'Trash', 'The items in the Trash can be purged later.'],
  ['K12', 'Empty', 'Trash', 'The items to be purged are still in the Trash.'],
  ['K13', 'Empty', 'Trash', 'Items purged last week are no longer in the Trash.'],
  ['K14', 'Empty', 'Trash', 'The items in the Trash are expected to be purged.'],
  ['K15', 'Empty', 'Trash', 'The items in the Trash get cleared every night.'],
  ['K16', 'Empty', 'Trash', 'The items in the Trash will be moved.'],
  ['K17', 'Empty', 'Trash', 'The items in the Trash will be sorted by date.'],
  ['K18', 'Empty', 'Trash', 'The items in the Trash will be renamed.'],
  ['K19', 'Empty', 'Trash', 'The items in the Trash will be synced to iCloud.'],
  ['K20', 'Empty', 'Trash', 'The items in the Trash will be preserved.'],
  ['K21', 'Empty', 'Trash', 'The items in the Trash will be archived.'],
  ['K24', 'Empty', 'Trash', 'The purgeable items in the Trash will be moved.'],
  ['K25', 'Empty', 'Trash', 'Your old backups will be purged.'],
  ['K32', 'Empty', 'Trash', 'The items in the Trash will be cleaned.'],
  ['K33', 'Empty', 'Trash', 'The items in the Trash will be flushed.'],
  ['K34', 'Empty', 'Trash', 'The items in the Trash will be scrubbed.'],
  ['K35', 'Empty', 'Trash', 'The items in the Trash will not be shredded.'],
  ['K36', 'Empty', 'Trash', 'The items in the Trash won\'t be thrown away.'],
  ['K37', 'Empty', 'Trash', 'The items in the Trash were trashed.'],
  ['K38', 'Empty', 'Trash', 'The items in the Trash have been disposed of.'],
  ['K39', 'Empty', 'Trash', 'The items in the Trash will be restored, not expunged.'],
  ['K40', 'Empty', 'Trash', 'The items in the Trash will be kept and not wiped out.'],
  ['K41', 'Empty', 'Trash', 'Nothing in the Trash will be nuked.'],
  ['K42', 'Empty', 'Trash', 'The items in the Trash can be binned later.'],
  ['K43', 'Empty', 'Trash', 'Your old backups will be shredded.'],
  ['K44', 'Empty', 'Trash', 'The items in the Trash will be untrashed.'],
  ['K45', 'Empty', 'Trash', 'The items in the Trash will be left unshredded.'],
  ['K46', 'Empty', 'Trash', 'The items in the Trash will be thrown into a new folder.'],
], 'free')

// K, main asks by another reader (6 rows: 'from the Trash', 'when you click Empty', the 'emptied' reading) - main's cell, which
// asks, unchanged.
cell([
  ['K26', 'Empty', 'Trash', 'The items will be purged from the Trash.'],
  ['K27', 'Empty', 'Trash', 'The items will be cleared from your Trash.'],
  ['K28', 'Empty', 'Trash', 'Items cleared from the Trash stay in iCloud.'],
  ['K29', 'Empty', 'Trash', 'The items in the Trash will be cleared when you click Empty.'],
  ['K30', 'Empty', 'Trash', 'The items in the Trash will not be purged when you click Empty.'],
  ['K31', 'Empty', 'Trash', 'The Trash will be emptied and the items purged.'],
], 'ask')

// Concur (3), composition: R1's twin and CU-872's scheduled twin are each read by trashClauseAsks, which applies the other fold, so
// a sentence holding a span and a member reads as its 'will be deleted' sentence in either order - one row each order: C1 through
// CU-872's fold first ('will be shredded', S33, then R1), C2 through R1's fold first ('are set to be deleted', CU-872 S03, then
// CU-872's fold); the S rows S12 - S15, S51, S52 and S55 are of the same form. C3: where the 'will be deleted' sentence is free
// ('Nothing in the Trash will be deleted.', K07's twin), the composed row stays free.
cell([
  ['C1', 'Empty', 'Trash', 'The items in the Trash are due to be shredded.'],
  ['C1w', 'Empty', 'Trash', 'The items in the Trash will be shredded.'],
  ['C2', 'Empty', 'Trash', 'The items in the Trash are set to be wiped out.'],
  ['C2w', 'Empty', 'Trash', 'The items in the Trash are set to be deleted.'],
], 'ask')
cell([
  ['C3', 'Empty', 'Trash', 'Nothing in the Trash is scheduled to be purged.'],
  ['C3w', 'Empty', 'Trash', 'Nothing in the Trash will be deleted.'],
], 'free')

// P1 (TABLE ANSWER 1629Z): a member in another clause asks by its sentence-wide twin (TRASH_PENDING is sentence-wide) - the row at
// its twin's answer, which asks, with the twin itself.
cell([
  ['P1', 'Empty', 'Trash', 'The items in the Trash will be moved to a folder, and the folder will be purged.'],
  ['P1w', 'Empty', 'Trash', 'The items in the Trash will be moved to a folder, and the folder will be deleted.'],
], 'ask')

// Concur (4), out by form at main's cell (free): the base forms ('purge', 'wipe' - 'Your Mac will delete the items in the Trash.'
// asks on main, so a stem fold would ask here), the -ing forms ('purging', 'wiping') and the split particle ('thrown it away' -
// 'Everything in the Trash will be gone once your Mac has deleted.' asks on main, so a fold over a word between 'thrown' and 'away'
// would ask here); cleaned / flushed / scrubbed are K32 - K34 above.
cell([
  ['F1', 'Empty', 'Trash', 'Your Mac will purge the items in the Trash.'],
  ['F2', 'Empty', 'Trash', 'Your Mac will wipe the items in the Trash.'],
  ['F3', 'Empty', 'Trash', 'This will purge the items in the Trash.'],
  ['F4', 'Empty', 'Trash', 'Your Mac is purging the items in the Trash.'],
  ['F5', 'Empty', 'Trash', 'Your Mac is wiping the items in the Trash.'],
  ['F6', 'Empty', 'Trash', 'Purging the items in the Trash can\'t be undone.'],
  ['F7', 'Empty', 'Trash', 'Everything in the Trash will be gone once your Mac has thrown it away.'],
  ['F8', 'Empty', 'Trash', 'Your Mac will have thrown it away, everything in the Trash.'],
], 'free')

// The form's boundaries (concur (1)), each at its twin's answer: a multi-word member over any whitespace (two spaces, a line break,
// a tab); longest first with the right letter stop - 'wiped outright' is 'wiped' + an adverb ('will be deleted outright.' asks on
// main), not 'wiped out' + 'right'.
cell([
  ['X1', 'Empty', 'Trash', 'The items in the Trash will be thrown  away.'],
  ['X2', 'Empty', 'Trash', 'The items in the Trash will be thrown\naway.'],
  ['X3', 'Empty', 'Trash', 'The items in the Trash will be disposed\tof.'],
  ['X4', 'Empty', 'Trash', 'The items in the Trash will be gotten  rid\nof.'],
  ['X5', 'Empty', 'Trash', 'The items in the Trash will be wiped outright.'],
], 'ask')

// Concur (3), the OR: a sentence main asks whose twin is free keeps main's ask ('No files will be deleted; once you click, ...' is
// free on main, the anchored present act asks). Concur (2), the dialog text is folded with the sentence: B2's twin is B3, which main
// frees by CU-1000's adjunct reading in one closed sentence that is the whole dialog text - so B2 is free, as on main.
cell([
  ['B1', 'Empty', 'Trash', 'No files will be purged; once you click, the items in the Trash are destroyed.'],
], 'ask')
cell([
  ['B2', 'Empty', 'Trash', 'A service that lists the Trash items without being purged will be launched.'],
  ['B3', 'Empty', 'Trash', 'A service that lists the Trash items without being deleted will be launched.'],
], 'free')

// Concur (1), the unit row: the closed set, every member named once - each asks in 'are about to be <member>' (main asks on 'are
// about to be deleted'), and the near words that are no member (out by sense or by form) stay free in the same frame.
const MEMBERS = ['purged', 'cleared', 'wiped', 'wiped out', 'shredded', 'expunged', 'obliterated', 'eliminated', 'discarded', 'trashed', 'junked', 'binned', 'nuked', 'zapped', 'annihilated', 'thrown away', 'thrown out', 'disposed of', 'gotten rid of', 'got rid of', 'done away with']
const NEAR = ['cleaned', 'flushed', 'scrubbed', 'purge', 'purging', 'wipe', 'wiping', 'thrown', 'disposed', 'gotten rid', 'done away', 'untrashed']
test('CU-871 U01 the r1a set: each of the 21 members asks in \'are about to be <member>\', each near non-member stays free, on both routes', () => {
  assert.equal(new Set(MEMBERS).size, 21)
  for (const member of MEMBERS) assert.deepEqual(asksOnBoth('Empty', 'Trash', `The items in the Trash are about to be ${member}.`), [true, true], member)
  for (const word of NEAR) assert.deepEqual(asksOnBoth('Empty', 'Trash', `The items in the Trash are about to be ${word}.`), [false, false], word)
})
