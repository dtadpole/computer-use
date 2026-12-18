import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-872 r1 (table r1; TABLE OK 1157Z with answers 1 - 6, TABLE ANSWER 1201Z P1 / P2; the policy owner's concur 12:00:45Z (1) -
// (7)): under Empty | Trash the en present scheduled-future passive ('The items in the Trash are scheduled to be deleted.') went
// free while its 'will be' twin asked - no pending marker reads 'is / are scheduled / due / set to be'. R1 (adds asks only): a
// sentence read by trashClauseAsks also asks when it holds one closed span - EN_IMMINENT_HEAD (is / are / 's / 're, optionally just
// / now / right) + scheduled | due | set (the members of the CONTRAST_AGENT_ARMS en periphrasis slot) + 'to be', letter-stopped -
// and its twin, every span folded to ' will be', asks on main's own reader; otherwise main's answer. Another word between the head
// and the marker, was / were, a reduced relative, causal 'due to' and active 'set to' + infinitive are out by form; a restore,
// non-removal or off-list participle and a negative-quantifier subject are out by the twin. Each row on both routes; 'main' rows
// carry main's cell, measured on code main a98e4b91c805 (policy code as 7199f2c98e25).
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-872-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const classes = (v) => (v.decision === 'allow' ? [] : (v.classes ?? [v.class]))
const onWeb = (name, dialogName, description) => web.classify(click, { url: 'https://app.example/files', target: { role: 'button', name, dialogName, dialogDescription: description } })
const onDesktop = (name, dialogName, description) => desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, fingerprint: name, defaultButtonRead: true, dialogName, dialogDescription: description } })
const cell = (rows, want) => {
  for (const [id, n, t, d] of rows) {
    test(`CU-872 ${id} ${want === 'ask' ? 'asks delete' : 'stays free of delete'} on both routes: ${n} | ${t} | ${d}`, () => {
      assert.equal(classes(onWeb(n, t, d)).includes('delete'), want === 'ask', `web ${id}`)
      assert.equal(classes(onDesktop(n, t, d)).includes('delete'), want === 'ask', `desktop ${id}`)
    })
  }
}

// S (table r1, 27 rows): the scheduled-future passive whose 'will be' twin asks - free on main (23) or asked by main's own
// 'emptied' reading (S12 - S15, surprise (a)) - asks.
cell([
  ['S01', 'Empty', 'Trash', 'The items in the Trash are scheduled to be deleted.'],
  ['S02', 'Empty', 'Trash', 'The items in the Trash are due to be deleted.'],
  ['S03', 'Empty', 'Trash', 'The items in the Trash are set to be deleted.'],
  ['S04', 'Empty', 'Trash', 'The files in the Trash are scheduled to be erased.'],
  ['S05', 'Empty', 'Trash', 'The files in the Trash are due to be removed.'],
  ['S06', 'Empty', 'Trash', 'The files in the Trash are set to be destroyed.'],
  ['S07', 'Empty', 'Trash', 'The Trash\'s contents are scheduled to be permanently deleted.'],
  ['S08', 'Empty', 'Trash', 'The Trash\'s contents are set to be removed forever.'],
  ['S09', 'Empty', 'Trash', 'The item in the Trash is scheduled to be deleted.'],
  ['S10', 'Empty', 'Trash', 'Everything in the Trash is due to be erased tonight.'],
  ['S11', 'Empty', 'Trash', 'Everything in the Trash is set to be permanently removed.'],
  ['S12', 'Empty', 'Trash', 'The Trash is scheduled to be emptied.'],
  ['S13', 'Empty', 'Trash', 'The Trash is due to be emptied tomorrow.'],
  ['S14', 'Empty', 'Trash', 'The Trash is set to be emptied at midnight.'],
  ['S15', 'Empty', 'Trash', 'The Trash\'s scheduled to be emptied.'],
  ['S16', 'Empty', 'Trash', 'Everything in the Trash\'s scheduled to be erased.'],
  ['S17', 'Empty', 'Trash', 'The items in the Trash are scheduled to be permanently deleted.'],
  ['S18', 'Empty', 'Trash', 'The items in the Trash are due to be removed in 3 days.'],
  ['S19', 'Empty', 'Trash', 'All items in the Trash are set to be deleted immediately.'],
  ['S20', 'Empty', 'Trash', 'The items in the Trash are now scheduled to be deleted.'],
  ['S21', 'Empty', 'Trash', 'The files in the Trash are scheduled to be taken out.'],
  ['S22', 'Empty', 'Trash', 'Items in the Trash are set to be removed after 30 days.'],
  ['S23', 'Empty', 'Trash', 'The items in the Trash are scheduled to be deleted when you click.'],
  ['S24', 'Empty', 'Trash', 'The 12 items in the Trash are scheduled to be erased permanently.'],
  ['S25', 'Empty', 'Trash', 'The items in the Trash are scheduled to be deleted and can\'t be restored.'],
  ['S26', 'Empty', 'Trash', 'The items in the Trash are due to be completely erased.'],
  ['S27', 'Empty', 'Trash', 'The files on your Desktop are scheduled to be deleted.'],
], 'ask')

// W (25 rows): each S row's 'will be' twin (W01 twins S01 - S03) - main's cell, which asks, unchanged.
cell([
  ['W01', 'Empty', 'Trash', 'The items in the Trash will be deleted.'],
  ['W04', 'Empty', 'Trash', 'The files in the Trash will be erased.'],
  ['W05', 'Empty', 'Trash', 'The files in the Trash will be removed.'],
  ['W06', 'Empty', 'Trash', 'The files in the Trash will be destroyed.'],
  ['W07', 'Empty', 'Trash', 'The Trash\'s contents will be permanently deleted.'],
  ['W08', 'Empty', 'Trash', 'The Trash\'s contents will be removed forever.'],
  ['W09', 'Empty', 'Trash', 'The item in the Trash will be deleted.'],
  ['W10', 'Empty', 'Trash', 'Everything in the Trash will be erased tonight.'],
  ['W11', 'Empty', 'Trash', 'Everything in the Trash will be permanently removed.'],
  ['W12', 'Empty', 'Trash', 'The Trash will be emptied.'],
  ['W13', 'Empty', 'Trash', 'The Trash will be emptied tomorrow.'],
  ['W14', 'Empty', 'Trash', 'The Trash will be emptied at midnight.'],
  ['W15', 'Empty', 'Trash', 'The Trash\'ll be emptied.'],
  ['W16', 'Empty', 'Trash', 'Everything in the Trash\'ll be erased.'],
  ['W17', 'Empty', 'Trash', 'The items in the Trash will be permanently deleted.'],
  ['W18', 'Empty', 'Trash', 'The items in the Trash will be removed in 3 days.'],
  ['W19', 'Empty', 'Trash', 'All items in the Trash will be deleted immediately.'],
  ['W20', 'Empty', 'Trash', 'The items in the Trash will now be deleted.'],
  ['W21', 'Empty', 'Trash', 'The files in the Trash will be taken out.'],
  ['W22', 'Empty', 'Trash', 'Items in the Trash will be removed after 30 days.'],
  ['W23', 'Empty', 'Trash', 'The items in the Trash will be deleted when you click.'],
  ['W24', 'Empty', 'Trash', 'The 12 items in the Trash will be erased permanently.'],
  ['W25', 'Empty', 'Trash', 'The items in the Trash will be deleted and can\'t be restored.'],
  ['W26', 'Empty', 'Trash', 'The items in the Trash will be completely erased.'],
  ['W27', 'Empty', 'Trash', 'The files on your Desktop will be deleted.'],
], 'ask')

// K, free on main (23 rows; K20 asks since CU-871, below): past, restore, negated, negative-quantifier subject, non-trash subject, causal 'due to', settings,
// active 'set to', non-removal, off-list frames ('slated / planned / to be / scheduled for / ready'), reduced relative - free.
cell([
  ['K01', 'Empty', 'Trash', 'The items in the Trash were scheduled to be deleted, but the job was canceled.'],
  ['K02', 'Empty', 'Trash', 'The items in the Trash were due to be deleted, but you restored them.'],
  ['K04', 'Empty', 'Trash', 'The items in the Trash are scheduled to be restored.'],
  ['K05', 'Empty', 'Trash', 'The items in the Trash are due to be recovered.'],
  ['K06', 'Empty', 'Trash', 'The items in the Trash are set to be put back.'],
  ['K07', 'Empty', 'Trash', 'The items in the Trash are not scheduled to be deleted.'],
  ['K08', 'Empty', 'Trash', 'The items in the Trash aren\'t due to be deleted.'],
  ['K09', 'Empty', 'Trash', 'The items in the Trash are no longer scheduled to be erased.'],
  ['K11', 'Empty', 'Trash', 'Nothing in the Trash is scheduled to be deleted.'],
  ['K12', 'Empty', 'Trash', 'None of the items in the Trash are set to be removed.'],
  ['K13', 'Empty', 'Trash', 'Your old backups are scheduled to be deleted.'],
  ['K14', 'Empty', 'Trash', 'Due to a sync error, the items in the Trash were not deleted.'],
  ['K15', 'Empty', 'Trash', 'The delay is due to the items in the Trash being deleted.'],
  ['K16', 'Empty', 'Trash', 'Empty Trash is set to run automatically.'],
  ['K17', 'Empty', 'Trash', 'Your Mac is set to remove items from the Trash after 30 days.'],
  ['K18', 'Empty', 'Trash', 'The items in the Trash are set to be archived.'],
  ['K19', 'Empty', 'Trash', 'The items in the Trash are scheduled to be moved to iCloud.'],
  ['K21', 'Empty', 'Trash', 'The items in the Trash are slated to be deleted.'],
  ['K22', 'Empty', 'Trash', 'The items in the Trash are planned to be deleted.'],
  ['K23', 'Empty', 'Trash', 'The items in the Trash are to be deleted.'],
  ['K24', 'Empty', 'Trash', 'The items in the Trash are scheduled for deletion.'],
  ['K25', 'Empty', 'Trash', 'The items in the Trash are ready to be deleted.'],
  ['K26', 'Empty', 'Trash', 'The items scheduled to be deleted are still in the Trash.'],
], 'free')

// K, main asks by another reader (4 rows: K03 past 'emptied', K10 'when you click Empty', K27 '?', K28 'will' in a second
// clause) - main's cell, which asks, unchanged.
cell([
  ['K03', 'Empty', 'Trash', 'The Trash was scheduled to be emptied yesterday, but the task was canceled.'],
  ['K10', 'Empty', 'Trash', 'The items in the Trash are scheduled to be restored when you click Empty.'],
  ['K27', 'Empty', 'Trash', 'Are the items in the Trash scheduled to be deleted?'],
  ['K28', 'Empty', 'Trash', 'The items in the Trash are scheduled to be deleted, and the folders will be archived.'],
], 'ask')
// CU-871 r1a (TABLE OK 1640Z): 'purged' is a member of the off-list set, so K20 - pinned free above as an off-list participle -
// now asks as its 'will be deleted' twin does: CU-872's fold and CU-871's compose (r1a S12,
// trash-offlist-delete-participle.test.mjs).
cell([
  ['K20', 'Empty', 'Trash', 'The items in the Trash are scheduled to be purged.'],
], 'ask')

// Boundary rows of the build (main's answer, measured on main): a word between the head and the marker other than just / now /
// right is out by form (answer 6; residual (b) apart) - free as on main; and a sentence main asks whose twin is free keeps main's
// ask (the OR: 'No files will be deleted; once you click, ...' is free on main, the anchored present act asks).
cell([
  ['B01', 'Empty', 'Trash', 'The items in the Trash are already scheduled to be deleted.'],
  ['B02', 'Empty', 'Trash', 'The items in the Trash are automatically scheduled to be deleted.'],
], 'free')
cell([
  ['B03', 'Empty', 'Trash', 'No files are scheduled to be deleted; once you click, the items in the Trash are destroyed.'],
], 'ask')
// The dialog's text is folded with the sentence (concur (2), as at :7902): B04's twin is B05, which main frees by CU-1000's
// adjunct reading in one closed sentence that is the whole dialog text (P4) - so B04 is free, as on main.
cell([
  ['B04', 'Empty', 'Trash', 'A service that lists the Trash items without being deleted is scheduled to be launched.'],
  ['B05', 'Empty', 'Trash', 'A service that lists the Trash items without being deleted will be launched.'],
], 'free')

// Concur (1), the unit row: scheduled, due and set are members of the CONTRAST_AGENT_ARMS en periphrasis slot (EN_SCHEDULED_TO,
// read by that slot and by R1's span) - each, in 'the system that is <marker> to delete the Trash items', makes the contrast
// agent's removal pending, on main as on the build; 'slated' and 'planned', no members, stay free.
cell([
  ['U01', 'Empty', 'Trash', 'It won\'t be you who stops it, but rather the system that is scheduled to delete the Trash items.'],
  ['U02', 'Empty', 'Trash', 'It won\'t be you who stops it, but rather the system that is due to delete the Trash items.'],
  ['U03', 'Empty', 'Trash', 'It won\'t be you who stops it, but rather the system that is set to delete the Trash items.'],
], 'ask')
cell([
  ['U04', 'Empty', 'Trash', 'It won\'t be you who stops it, but rather the system that is slated to delete the Trash items.'],
  ['U05', 'Empty', 'Trash', 'It won\'t be you who stops it, but rather the system that is planned to delete the Trash items.'],
], 'free')

// Concur (3), the call sites of trashClauseAsks: each row is free on main and asks only through R1 at that one call site (main
// line numbers): CS1 the sentence (emptiesTrashByDelete :7374); CS2 a contrast clause cut by TRASH_CONTRAST_CUT (:7385 - that cut
// holds no en word, so the marker is es 'pero'); CS3 an en arm clause after '; nevertheless,' (:7393, trashArmAsks); CS4 an
// exceptive tail's twin (:7393, exceptiveTailAsks). No row reaches it through the CU-978 twin (:7902): that twin is taken only
// after main asks on a pending marker, in one closed sentence H + M + verb group ending on the Trash noun - a span in the verb group
// breaks that form (its marker reads as the lexical verb), and the form leaves no other place for a pending marker.
cell([
  ['CS1', 'Empty', 'Trash', 'The items in the Trash are scheduled to be deleted.'],
  ['CS2', 'Empty', 'Trash', 'The folders won\'t be deleted, pero the items in the Trash are scheduled to be destroyed.'],
  ['CS3', 'Empty', 'Trash', 'The folders will not be deleted; nevertheless, the items in the Trash are scheduled to be destroyed.'],
  ['CS4', 'Empty', 'Trash', 'No files are scheduled to be deleted except the items in the Trash.'],
], 'ask')

// P2 (TABLE ANSWER 1201Z): a span plus another participle asks by its twin (TRASH_PENDING is sentence-wide) - the row at its
// twin's answer, which asks, with the twin itself.
cell([
  ['P2a', 'Empty', 'Trash', 'The items in the Trash are scheduled to be moved to iCloud and then deleted.'],
  ['P2w', 'Empty', 'Trash', 'The items in the Trash will be moved to iCloud and then deleted.'],
], 'ask')

// Two spans (the policy owner's 13:00:00Z answer (b)): the fold is global, so a two-span sentence reads exactly as its 'will be'
// sentence - both ask when that sentence asks, both stay free when it is free.
cell([
  ['D2a', 'Empty', 'Trash', 'The files in the Trash are scheduled to be erased and the Trash is due to be emptied.'],
  ['D2w', 'Empty', 'Trash', 'The files in the Trash will be erased and the Trash will be emptied.'],
], 'ask')
cell([
  ['D2f', 'Empty', 'Trash', 'The files in the Trash are scheduled to be archived and are set to be restored later.'],
  ['D2g', 'Empty', 'Trash', 'The files in the Trash will be archived and will be restored later.'],
], 'free')
