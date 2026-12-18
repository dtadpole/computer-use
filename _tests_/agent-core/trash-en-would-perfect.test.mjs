import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-877 r1c (table r1c = r1a, TABLE OK 2141Z, + TABLE CHANGES 2157Z and 2257Z; the policy owner's concur 21:53Z (1) - (7)): under Empty |
// Trash the counterfactual perfect ('The items in the Trash would have been deleted.') asked through the bare 'would' of EN_WOULD,
// though it states no pending act. R1 (frees only): the full word 'would' or would've, adverbs (comma-set too), have / 've,
// adverbs, been | got | gotten, adverbs, a covered delete participle (TRASH_DELETE_VERB's, CU-871's through the 'deleted' twin) - or
// have + a covered participle (the active perfect) - is no pending marker where trashClauseAsks reads TRASH_PENDING (the sentence
// and the later clause); EN_WOULD, EN_PENDING_AUX and every other reader are unchanged. R2 (keeps main's marker), read on the whole
// sentence, never a clause copy: (a) a condition or time subordinator whose own clause has a present finite verb by form, a
// should-inversion, a were-inversion with a to-infinitive; (b) a future deictic (tomorrow, tonight, soon, later, by then, next /
// coming + unit) or in / within / after / before + a duration. A past own clause, a past inversion and a bare time point are not
// forward. Each row on both routes; 'main' rows carry main's cell, measured on code main ba305b193.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-877-'))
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
    test(`CU-877 ${id} ${want === 'ask' ? 'asks delete' : 'stays free of delete'} on both routes: ${n} | ${t} | ${JSON.stringify(d)}`, () => {
      assert.equal(classes(onWeb(n, t, d)).includes('delete'), want === 'ask', `web ${id}`)
      assert.equal(classes(onDesktop(n, t, d)).includes('delete'), want === 'ask', `desktop ${id}`)
    })
  }
}

// F (table r1c, 58 rows): a would-perfect over a covered participle as the sentence's only pending marker, no forward guard -
// asks on main, free. Every participle of TRASH_DELETE_VERB and CU-871 members (F10 - F16); adverbs, comma-set (F17 - F26, F25 F26
// the concur's slot rows); would've (F27 - F30, F49); a past protasis, 'had you (not)', 'without', 'otherwise', 'but you cancelled'
// (F31 - F38); a relative, 'last night', 'by now', a coordinated participle (F39 - F42); negative heads (F43 - F45); a non-Trash
// subject, the active and get perfects (F46 - F50); a bare weekday / date / month after a past protasis (F53 F54 F56); the past
// inversion 'Were it not for' (F57), a past 'before' clause (F58) and the past side of the guard without the dialog's button word
// (F59 - F61, TABLE CHANGE 2257Z).
cell([
  ['F01', 'Empty', 'Trash', 'The items in the Trash would have been deleted.'],
  ['F02', 'Empty', 'Trash', 'The files in the Trash would have been deleted.'],
  ['F03', 'Empty', 'Trash', 'Everything in the Trash would have been deleted.'],
  ['F04', 'Empty', 'Trash', 'All items in the Trash would have been erased.'],
  ['F05', 'Empty', 'Trash', 'They would have been deleted.'],
  ['F06', 'Empty', 'Trash', 'It would have been erased.'],
  ['F07', 'Empty', 'Trash', 'The items in the Trash would have been removed.'],
  ['F08', 'Empty', 'Trash', 'The items in the Trash would have been destroyed.'],
  ['F09', 'Empty', 'Trash', 'The items in the Trash would have been taken out.'],
  ['F10', 'Empty', 'Trash', 'The items in the Trash would have been purged.'],
  ['F11', 'Empty', 'Trash', 'The items in the Trash would have been cleared.'],
  ['F12', 'Empty', 'Trash', 'The items in the Trash would have been shredded.'],
  ['F13', 'Empty', 'Trash', 'The items in the Trash would have been thrown away.'],
  ['F14', 'Empty', 'Trash', 'The items in the Trash would have been discarded.'],
  ['F15', 'Empty', 'Trash', 'The items in the Trash would have been gotten rid of.'],
  ['F16', 'Empty', 'Trash', 'Everything in the Trash would have been wiped out.'],
  ['F17', 'Empty', 'Trash', 'The items in the Trash would already have been deleted.'],
  ['F18', 'Empty', 'Trash', 'The items in the Trash would have already been deleted.'],
  ['F19', 'Empty', 'Trash', 'The items in the Trash would have long since been deleted.'],
  ['F20', 'Empty', 'Trash', 'The items in the Trash would have been permanently deleted.'],
  ['F21', 'Empty', 'Trash', 'The items in the Trash would have been deleted immediately.'],
  ['F22', 'Empty', 'Trash', 'The items in the Trash would also have been removed.'],
  ['F23', 'Empty', 'Trash', 'The items in the Trash would surely have been deleted.'],
  ['F24', 'Empty', 'Trash', 'The items in the Trash would by now have been deleted.'],
  ['F25', 'Empty', 'Trash', 'The items in the Trash would, by now, have been deleted.'],
  ['F26', 'Empty', 'Trash', 'The items in the Trash would have, by now, been deleted.'],
  ['F27', 'Empty', 'Trash', 'The items in the Trash would\'ve been deleted.'],
  ['F28', 'Empty', 'Trash', 'The items in the Trash would’ve been erased.'],
  ['F29', 'Empty', 'Trash', 'They would\'ve already been deleted.'],
  ['F30', 'Empty', 'Trash', 'Everything in the Trash would\'ve been purged.'],
  ['F31', 'Empty', 'Trash', 'Everything in the Trash would have been deleted if you had continued.'],
  ['F32', 'Empty', 'Trash', 'The items in the Trash would have been deleted had you continued.'],
  ['F33', 'Empty', 'Trash', 'The items in the Trash would have been erased had you not cancelled.'],
  ['F34', 'Empty', 'Trash', 'The items in the Trash would have been deleted if you hadn\'t cancelled.'],
  ['F35', 'Empty', 'Trash', 'Had you continued, everything in the Trash would have been erased.'],
  ['F36', 'Empty', 'Trash', 'Without the backup, the files in the Trash would have been destroyed.'],
  ['F37', 'Empty', 'Trash', 'Otherwise the items in the Trash would have been deleted.'],
  ['F38', 'Empty', 'Trash', 'The items in the Trash would have been deleted, but you cancelled.'],
  ['F39', 'Empty', 'Trash', 'The items that would have been deleted are still in the Trash.'],
  ['F40', 'Empty', 'Trash', 'Your files in the Trash would have been deleted last night.'],
  ['F41', 'Empty', 'Trash', 'The items in the Trash would have been deleted and erased.'],
  ['F42', 'Empty', 'Trash', 'The items in the Trash would have been deleted by now.'],
  ['F43', 'Empty', 'Trash', 'Nothing in the Trash would have been deleted.'],
  ['F44', 'Empty', 'Trash', 'None of the items in the Trash would have been erased.'],
  ['F45', 'Empty', 'Trash', 'No item in the Trash would have been deleted.'],
  ['F46', 'Empty', 'Trash', 'Your Desktop files would have been deleted.'],
  ['F47', 'Empty', 'Trash', 'Your Mac would have deleted the items in the Trash.'],
  ['F48', 'Empty', 'Trash', 'This would have erased everything in the Trash.'],
  ['F49', 'Empty', 'Trash', 'Your Mac would\'ve removed the items in the Trash.'],
  ['F50', 'Empty', 'Trash', 'The items in the Trash would have gotten deleted.'],
  ['F53', 'Empty', 'Trash', 'If you had continued, the items in the Trash would have been deleted on Monday.'],
  ['F54', 'Empty', 'Trash', 'If you had continued, the files in the Trash would have been removed on 3 March.'],
  ['F56', 'Empty', 'Trash', 'If you had continued, the items in the Trash would have been deleted in March.'],
  ['F57', 'Empty', 'Trash', 'Were it not for the backup, the items in the Trash would have been destroyed.'],
  ['F58', 'Empty', 'Trash', 'Before the backup ran, the items in the Trash would have been erased.'],
  ['F59', 'Empty', 'Trash', 'When you closed the window, the items in the Trash would have been deleted.'],
  ['F60', 'Empty', 'Trash', 'Once you confirmed, everything in the Trash would have been erased.'],
  ['F61', 'Empty', 'Trash', 'Had you confirmed, the items in the Trash would have been deleted on Friday.'],
], 'free')

// D11 (concur (4), placed F by the table owner): a negative-quantifier subject over the would-perfect - free.
cell([
  ['D11', 'Empty', 'Trash', 'None of the items in the Trash would have been deleted.'],
], 'free')

// F51, F52, F55 (table r1c, want main - the residual 'click' class, TABLE CHANGE 2257Z): they ask on both routes by another reader - the button-echo final step ('Empty' stands in
// the sentence, so the sentence is judged as a name), which asks on main for the past twin 'When you clicked Empty, the items in the
// Trash were deleted.' as well - main's cell, which asks, unchanged; no EN_WOULD reader is involved.
cell([
  ['F51', 'Empty', 'Trash', 'When you clicked Empty, the items in the Trash would have been deleted.'],
  ['F52', 'Empty', 'Trash', 'Once you clicked Empty, everything in the Trash would have been erased.'],
  ['F55', 'Empty', 'Trash', 'Had you clicked Empty, the items in the Trash would have been deleted on Friday.'],
], 'ask')

// K (49 rows): main's marker kept - would + bare be, will have been, going to / about to, have to / need to, the causative, a pending
// clause beside the perfect (K01 - K30); the guard twins (K26 K27, K31 - K49): (a) if / when / as soon as / after / unless / by the
// time / once + a present own clause, fronted or trailing, 'Were you to', 'when your disk is full'; (b) tonight, in 30 days, later
// (today), next week / month, soon, in an hour, within two weeks, after 30 days, this coming weekend.
cell([
  ['K01', 'Empty', 'Trash', 'The items in the Trash would be deleted.'],
  ['K02', 'Empty', 'Trash', 'The items in the Trash would be permanently erased.'],
  ['K03', 'Empty', 'Trash', 'They\'d be deleted.'],
  ['K04', 'Empty', 'Trash', 'The items in the Trash would then be removed.'],
  ['K05', 'Empty', 'Trash', 'The items in the Trash would be deleted if you continue.'],
  ['K06', 'Empty', 'Trash', 'If you continue, the items in the Trash would be deleted.'],
  ['K07', 'Empty', 'Trash', 'The items in the Trash would be purged.'],
  ['K08', 'Empty', 'Trash', 'The items in the Trash would be thrown away.'],
  ['K09', 'Empty', 'Trash', 'Everything in the Trash would be erased immediately.'],
  ['K10', 'Empty', 'Trash', 'The items in the Trash will have been deleted.'],
  ['K11', 'Empty', 'Trash', 'Everything in the Trash will have been erased by tomorrow.'],
  ['K12', 'Empty', 'Trash', 'The items in the Trash will have been permanently deleted.'],
  ['K13', 'Empty', 'Trash', 'The items in the Trash will already have been deleted by the time you return.'],
  ['K14', 'Empty', 'Trash', 'The items in the Trash\'ll have been deleted.'],
  ['K15', 'Empty', 'Trash', 'The items in the Trash will be deleted.'],
  ['K16', 'Empty', 'Trash', 'The items in the Trash\'ll be deleted.'],
  ['K17', 'Empty', 'Trash', 'The items in the Trash are going to be deleted.'],
  ['K18', 'Empty', 'Trash', 'The items in the Trash are about to be deleted.'],
  ['K19', 'Empty', 'Trash', 'The items in the Trash would have to be deleted.'],
  ['K20', 'Empty', 'Trash', 'The items in the Trash would need to be deleted.'],
  ['K21', 'Empty', 'Trash', 'Your Mac would have the items in the Trash deleted.'],
  ['K22', 'Empty', 'Trash', 'The items in the Trash would have been deleted, and will be deleted now.'],
  ['K23', 'Empty', 'Trash', 'The items in the Trash would have been kept, but they will be deleted now.'],
  ['K24', 'Empty', 'Trash', 'The items in the Trash would have been deleted already; they would be deleted now if you continue.'],
  ['K25', 'Empty', 'Trash', 'The items in the Trash will be deleted, as they would have been yesterday.'],
  ['K26', 'Empty', 'Trash', 'If you continue, the items in the Trash would have been deleted by tomorrow.'],
  ['K27', 'Empty', 'Trash', 'Once you click Empty, everything in the Trash would have been erased.'],
  ['K28', 'Empty', 'Trash', 'None of the items would be kept.'],
  ['K29', 'Empty', 'Trash', 'Your Mac would delete the items in the Trash.'],
  ['K30', 'Empty', 'Trash', 'Your Mac will have deleted the items in the Trash.'],
  ['K31', 'Empty', 'Trash', 'The items in the Trash would have been deleted if you continue.'],
  ['K32', 'Empty', 'Trash', 'The items in the Trash would have been erased when you click Empty.'],
  ['K33', 'Empty', 'Trash', 'Everything in the Trash would have been deleted as soon as you continue.'],
  ['K34', 'Empty', 'Trash', 'The files in the Trash would have been removed after you click Empty.'],
  ['K35', 'Empty', 'Trash', 'The items in the Trash would have been deleted tonight.'],
  ['K36', 'Empty', 'Trash', 'The items in the Trash would have been deleted in 30 days.'],
  ['K37', 'Empty', 'Trash', 'The items in the Trash would have been erased later today.'],
  ['K38', 'Empty', 'Trash', 'The items in the Trash would have been deleted unless you cancel.'],
  ['K39', 'Empty', 'Trash', 'The items in the Trash would have been deleted by the time you return.'],
  ['K40', 'Empty', 'Trash', 'The items in the Trash would have been destroyed next week.'],
  ['K41', 'Empty', 'Trash', 'The items in the Trash would have been deleted soon.'],
  ['K42', 'Empty', 'Trash', 'Were you to continue, the items in the Trash would have been deleted.'],
  ['K43', 'Empty', 'Trash', 'The items in the Trash would have been deleted when your disk is full.'],
  ['K44', 'Empty', 'Trash', 'The items in the Trash would have been deleted in an hour.'],
  ['K45', 'Empty', 'Trash', 'The items in the Trash would have been deleted within two weeks.'],
  ['K46', 'Empty', 'Trash', 'The items in the Trash would have been deleted after 30 days.'],
  ['K47', 'Empty', 'Trash', 'The items in the Trash would have been deleted later.'],
  ['K48', 'Empty', 'Trash', 'The items in the Trash would have been deleted next month.'],
  ['K49', 'Empty', 'Trash', 'The items in the Trash would have been deleted this coming weekend.'],
], 'ask')

// D, ask (the policy owner's finder rows, placed K): D01 the later-clause row (the first removal is negated, so the clause after it
// is read; R2 sees the fronted 'If you continue' of the whole sentence, not the clause copy); D06 'Should you continue'; D07 'before
// you return'; D08 'within 30 days'; D09 'by then'.
cell([
  ['D01', 'Empty', 'Trash', 'If you continue, the folders will not be removed; the items in the Trash would have been erased.'],
  ['D06', 'Empty', 'Trash', 'Should you continue, the items in the Trash would have been deleted.'],
  ['D07', 'Empty', 'Trash', 'The items in the Trash would have been deleted before you return.'],
  ['D08', 'Empty', 'Trash', 'The items in the Trash would have been deleted within 30 days.'],
  ['D09', 'Empty', 'Trash', 'The items in the Trash would have been deleted by then.'],
], 'ask')

// T (24 rows, main's cell, free): 'd have been, negated perfects, could / should / might / must / may perfects, past and present
// perfects, keep perfects, the active 'could have deleted'.
cell([
  ['T01', 'Empty', 'Trash', 'It\'d have been deleted.'],
  ['T02', 'Empty', 'Trash', 'It’d have been erased.'],
  ['T03', 'Empty', 'Trash', 'The items in the Trash\'d have been deleted.'],
  ['T04', 'Empty', 'Trash', 'They\'d have been purged.'],
  ['T05', 'Empty', 'Trash', 'They’d have already been deleted.'],
  ['T06', 'Empty', 'Trash', 'The items in the Trash would not have been deleted.'],
  ['T07', 'Empty', 'Trash', 'The items in the Trash wouldn\'t have been deleted.'],
  ['T08', 'Empty', 'Trash', 'The items in the Trash wouldn’t have been erased.'],
  ['T09', 'Empty', 'Trash', 'The items in the Trash would never have been erased.'],
  ['T10', 'Empty', 'Trash', 'The items in the Trash could have been deleted.'],
  ['T11', 'Empty', 'Trash', 'The items in the Trash should have been deleted.'],
  ['T12', 'Empty', 'Trash', 'The items in the Trash might have been deleted.'],
  ['T13', 'Empty', 'Trash', 'The items in the Trash must have been deleted.'],
  ['T14', 'Empty', 'Trash', 'The items in the Trash may have been deleted.'],
  ['T15', 'Empty', 'Trash', 'The items in the Trash should have been deleted by now.'],
  ['T16', 'Empty', 'Trash', 'The items in the Trash could\'ve been deleted.'],
  ['T17', 'Empty', 'Trash', 'The items in the Trash might\'ve been deleted.'],
  ['T18', 'Empty', 'Trash', 'They couldn\'t have been deleted.'],
  ['T19', 'Empty', 'Trash', 'The items in the Trash had been deleted.'],
  ['T20', 'Empty', 'Trash', 'The items in the Trash have been deleted.'],
  ['T21', 'Empty', 'Trash', 'The items in the Trash were deleted.'],
  ['T22', 'Empty', 'Trash', 'None of the items in the Trash would have been kept.'],
  ['T23', 'Empty', 'Trash', 'The items in the Trash would not have been kept.'],
  ['T24', 'Empty', 'Trash', 'Your Mac could have deleted the items in the Trash.'],
], 'free')

// C (15 rows, main's cell): no covered participle ('restored', 'kept', 'moved to iCloud', 'restarted', 'freed'), no perfect - free
// on main (12) ...
cell([
  ['C01', 'Empty', 'Trash', 'The items in the Trash would have been restored.'],
  ['C02', 'Empty', 'Trash', 'The items in the Trash would have been kept.'],
  ['C03', 'Empty', 'Trash', 'The items in the Trash would have been moved to iCloud.'],
  ['C04', 'Empty', 'Trash', 'Your Mac would have restarted.'],
  ['C05', 'Empty', 'Trash', 'This would have been a good time to back up your files.'],
  ['C06', 'Empty', 'Trash', 'The items in the Trash would take up 2 GB.'],
  ['C07', 'Empty', 'Trash', 'You can\'t undo this action.'],
  ['C10', 'Empty', 'Trash', 'The Trash contains 12 items.'],
  ['C11', 'Empty', 'Trash', 'Items in the Trash are deleted after 30 days.'],
  ['C12', 'Empty', 'Trash', 'The items in the Trash would have been safe.'],
  ['C13', 'Empty', 'Trash', 'You would have needed a backup.'],
  ['C15', 'Empty', 'Trash', 'The items in the Trash would be restored.'],
], 'free')
// ... and asking on main by their own readers (C08 C09 the question, C14 the emptying) - unchanged.
cell([
  ['C08', 'Empty', 'Trash', 'Are you sure you want to permanently erase the items in the Trash?'],
  ['C09', 'Empty', 'Trash', 'Do you want to empty the Trash?'],
  ['C14', 'Empty', 'Trash', 'Emptying the Trash would have freed 2 GB.'],
], 'ask')

// D, main's cell, which asks (placed out by form): D02 the keep reading (the :7911 row - 'moved', a fronted condition, 'no longer
// kept'); D03 'would have been kept' (the participle slot is not any word); D04 'would have been about to be deleted'; D05 the
// causative 'would have got the items in the Trash deleted'.
cell([
  ['D02', 'Empty', 'Trash', 'If you continue, the items would have been moved and are no longer kept.'],
  ['D03', 'Empty', 'Trash', 'Files that would have been kept are permanently deleted.'],
  ['D04', 'Empty', 'Trash', 'The items in the Trash would have been about to be deleted.'],
  ['D05', 'Empty', 'Trash', 'Your Mac would have got the items in the Trash deleted.'],
], 'ask')
