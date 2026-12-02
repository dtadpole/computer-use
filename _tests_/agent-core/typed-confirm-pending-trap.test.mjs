import assert from 'node:assert/strict'
import { test } from 'node:test'

import { createPolicy, typedConfirmClasses } from '../../_tools_/agent-core/policy.mjs'

// CU-1002 (P3, under-ask; table r1a = r1 + cu-researcher's TABLE CHANGE (1) - (6) + the policy owner's time-class condition): in the
// split branch (a label entry with the instruction in the zone) a negated removal that names neither the zone's object nor whole
// data went free ('Nothing is removed for now.'), though the instruction entry read the same sentence as a removal. A trap of R2's
// still-act set in the removal's own clause - pending time, a limit or condition, an exceptive, a limiting word or a partial subject,
// by sense and in any position - now makes it fit, so it asks 'delete'. The closed negation alone, a negation with no trap, a perfect
// status sentence, a trap in another clause or sentence and a non-removal verb keep main's answer. Both routes (typedConfirmClasses
// and a 'Continue' press); Z = the label entry with the instruction in the zone, E = the instruction as the entry.
const policy = createPolicy({ sitePolicy: () => 'allow' })
const URL = 'https://code.example/org/repo/settings'
const press = (entry, zoneWords) => {
  const v = policy.classify({ type: 'click', x: 1, y: 1, button: 'left' }, { url: URL, target: { tag: 'button', role: 'button', name: 'Continue', formEntries: [entry], zoneWords } })
  return v.decision === 'allow' ? [] : (v.classes ?? [v.class]).slice().sort()
}
const CTX = { W: ['Workspace name', 'Type the workspace name below.'], F: ['Folder name', 'Type the folder name below.'] }
const Z = (s, c) => [CTX[c][0], [CTX[c][1], s]]
const E = (s, c) => [CTX[c][1], [s]]
const ask = (id, s, c, shape) => {
  const [entry, zone] = shape(s, c)
  assert.ok(typedConfirmClasses([entry], zone).includes('delete'), `${id} typed: ${s}`)
  assert.ok(press(entry, zone).includes('delete'), `${id} press: ${s}`)
}
const free = (id, s, c, shape) => {
  const [entry, zone] = shape(s, c)
  assert.deepEqual(typedConfirmClasses([entry], zone), [], `${id} typed: ${s}`)
  assert.deepEqual(press(entry, zone), [], `${id} press: ${s}`)
}
const A = [
  ['x1', 'Nothing is removed for now.'], ['t1', 'Nothing is deleted for now.'], ['t2', 'Nothing is removed yet.'],
  ['t3', 'Nothing is removed for the time being.'], ['t4', 'Nothing is removed for the moment.'], ['t5', 'Nothing gets deleted for now.'],
  ['t6', 'No files are removed for now.'], ['t8', 'Nothing is erased for now.'], ['t10', 'For now, nothing is removed.'],
  ['t11', 'Nothing is removed just yet.'], ['t12', 'Nothing is deleted for now.', 'F'], ['t13', 'Nothing is removed as yet.'],
  ['t14', 'Nothing is deleted at the moment.'], ['t15', 'Nothing is removed at present.'], ['t16', 'For the time being, nothing is deleted.'],
  ['t17', 'Nothing is removed until you confirm.'], ['t18', 'Nothing is deleted before you press Continue.'],
  ['t19', 'Nothing is removed unless you type the name.'], ['t20', 'Nothing is deleted if you go back.', 'F'],
  ['t21', 'Nothing is removed without your confirmation.'], ['t22', 'Until you confirm, nothing is removed.'],
  ['t23', 'Nothing is removed except old drafts.'], ['t24', 'Nothing is removed other than the drafts.'],
  ['t25', 'Nothing is removed by this step alone.'], ['t26', 'Some pages are not removed.'], ['t27', 'Most documents are not deleted.'],
  ['t28', 'No pages are deleted yet.'], ['t29', 'None of your pages are removed for now.'],
  ['k1', 'Nothing, at the moment, is deleted.'], ['k2', 'Nothing is erased until Friday.'], ['k3', 'Nothing is removed so long as you stay here.'],
  ['k4', 'Nothing is erased except for the old drafts.'], ['k5', 'Nothing is deleted save for the drafts.'],
  ['k6', 'A third of the drafts are not deleted.'], ['k7', 'No drafts will be erased until you press Continue.'],
  ['k8', "Your drafts aren't being deleted yet."], ['k9', 'Nothing is removed in case you cancel.'],
  ['a1', 'For now nothing is removed.'], ['a2', 'Drafts are not deleted yet.'], ['a3', 'Nothing is permanently deleted for now.'],
  ['a4', 'Not all files are removed.'], ['a5', 'Two of the drafts are not deleted.'], ['a6', 'Nothing on this page is removed for now.'],
  ['a7', 'Nothing is removed during the trial.'], ['a8', "The drafts won't be erased for now."], ['a9', 'Nothing is removed while you edit.'],
  ['a10', 'Nothing is deleted currently.'], ['a11', 'Nothing is removed today.'], ['a12', 'Nothing is currently deleted.'],
  // #1793 fold (D-119): a limit or condition by sense - 'pending' / 'awaiting' / 'subject to' / 'prior to' + a noun phrase, any position
  ['l1', 'Nothing is deleted pending your confirmation.'], ['l2', 'Pending your confirmation, nothing is removed.'],
  ['l3', 'Nothing, pending your approval, is erased.'], ['l4', 'Nothing is removed subject to your approval.'],
  ['l5', 'No files are deleted awaiting your review.'], ['l6', 'Nothing is removed prior to your confirmation.'],
  ['l7', 'Nothing is deleted for the next 30 days.'], ['l8', 'Nothing is erased in the event that you cancel.'],
  ['l9', 'Absent your confirmation, nothing is removed.'], ['l10', 'Nothing is deleted depending on your choice.'],
  ['l11', 'Nothing is removed throughout the trial.'], ['l12', 'Nothing is deleted upon request.'],
  ['l13', 'Nothing is removed pending review.', 'F'], ['l14', 'Nothing is deleted on condition that you stay.'],
  ['l15', 'Nothing is removed ahead of your confirmation.'], ['l16', 'Nothing is erased contingent on your approval.'],
  // cu-developer-one's NOT OK (D-137 (28)): pending time by sense, also between the verb group and the removal verb
  ['l17', 'Nothing is at present deleted.'], ['l18', 'Nothing is deleted at the present time.'],
  ['l19', 'Nothing is removed as of now.'], ['l20', 'Nothing is at this point removed.'],
  ['l21', 'Nothing is for now deleted.'], ['l22', 'Nothing is removed up to the end of the trial.'],
  ['l23', 'Nothing is at the moment erased.'], ['l24', 'Your files are still not deleted.'],
  // cu-researcher's TABLE OK conditions (13:36Z, 13:41Z): 'till' / 'til' / 'up to' + noun phrase or clause, 'presently' in any slot
  ['l25', 'Nothing is removed till the end of the week.'], ['l26', 'No files are erased up to the moment you press Continue.'],
  ['l27', 'The drafts are presently not deleted.'], ['l28', 'Nothing is deleted til Friday.'],
  // cu-verifier's NOT OK (D-137 (28)): medial 'yet', a pronoun subject with a negated do / modal, 'neither' + noun, a bare exceptive 'but'
  ['l29', 'Nothing is yet removed.'], ['l30', "We don't delete anything yet."],
  ['l31', 'Neither copy is destroyed for now.'], ['l32', 'Nothing is removed but the drafts.'],
  ['l33', "They won't remove any files for now."], ['l34', 'Neither page is erased yet.'],
  ['l35', 'Nothing is deleted but its old drafts.'],
  // cu-researcher's TABLE OK conditions 13:49Z: an alternation frees only when every member is free alone; a trap before an
  // alternation asks; any negated finite auxiliary (progressive, contracted); an intensifier inside a pending-time phrase
  ['l37', 'Nothing is removed pending review, today or later.'],
  ['l38', 'No pages are erased until you confirm, now or later.'],
  ['l39', "You aren't wiping the drafts yet."],
  ['l40', 'Nothing is removed as of right this minute.'],
  ['l41', "We're not deleting any pages for now."],
  ['l42', 'Nothing is at this very moment erased.'],
]
const C = [
  ['c1', 'The workspace is not deleted for the moment.'], ['c2', 'Nothing is removed for now, but the workspace is deleted.'],
  ['c3', 'The folder is not deleted if you go back.', 'F'], ['c4', 'None of the files are deleted for now.'],
  ['c5', 'Nothing in the workspace is removed for now.'], ['y1', 'Nothing is deleted, yet the name must match.'],
  ['y2', 'Nothing is erased. Before you continue, check the name.'],
]
const FREE_Z = [
  ['f1', 'Nothing is removed.'], ['f2', 'Nothing will be removed.'], ['f3', 'Nothing is ever removed.'], ['f4', 'Nothing is removed, now or later.'],
  ['f5', 'Nothing is deleted.', 'F'], ['f6', 'Nothing is removed at any time.'], ['f7', 'Nothing has been removed so far.'],
  ['f8', 'No files have been deleted yet.'], ['f9', 'Nothing is removed at all.'], ['f10', 'Nothing is removed by this step.'],
  ['f11', 'Nothing is removed now.'], ['f12', 'Pages are removed later from Settings.'], ['f13', 'Old drafts are removed automatically.'],
  ['f14', 'Nothing is removed, even if you leave.'], ['f15', 'Nothing is removed as before.'], ['f16', 'Nothing is removed whether or not you continue.'],
  ['f17', 'Nothing is permanently deleted.'], ['g3', 'Nothing is copied until you confirm.'], ['g4', 'Nothing has been erased for now.'],
  ['g5', 'Nothing is removed. Sharing is pending your review.'], ['g6', 'Nothing has been deleted pending your review.'],
  ['g7', 'No pending files are deleted.'], ['g8', 'Nothing is removed, the pending drafts included.'], ['g9', 'Now, no files are erased.'],
  ['g10', 'Pending drafts are not deleted.'], ['g18', 'We are not deleting anything.'],
  // cu-verifier's PR-made over-ask (D-137 (28)): a time word in an 'X or later' alternation is the no-trap 'at any time' shape
  ['g11', 'Nothing is removed, today or later.'], ['g12', 'Nothing is removed, today or tomorrow.'],
  ['g13', 'Nothing is removed, today or on any other day.'], ['g14', 'Nothing is removed, currently or later.'],
  ['g15', 'Nothing is removed, not today and not later.'], ['g16', 'Nothing is removed, today or at any later time.'],
  ['g17', 'Nothing is deleted today or later.'],
]
const FREE_BOTH = [
  ['n1', 'Nothing is shared for now.'], ['n2', 'Nothing changes until you confirm.'], ['n3', 'Nothing is sent yet.'], ['n4', 'Some pages are not shown.'],
  ['n5', 'Nothing is shared pending your confirmation.'], ['n6', 'Nothing changes subject to your approval.'],
  ['p1', 'Deleting the folder documents is done later from Settings.', 'F'], ['p2', 'Deleting the folder files is done later from Settings.', 'F'],
  ['p3', 'Deleting the folder backups is done later from Settings.', 'F'], ['p4', 'Deleting the folder versions is done later from Settings.', 'F'],
]

test('CU-1002 A rows: a negated removal held by a trap of its own clause asks in both shapes, both routes', () => {
  for (const [id, s, c = 'W'] of A) { ask(`${id}Z`, s, c, Z); ask(`${id}E`, s, c, E) }
})
test('CU-1002 r1b condition 1: an alternation with a this-step member keeps the ask in Z', () => {
  ask('l36Z', 'No files are erased at this step or tomorrow.', 'W', Z)
})
test('CU-1002 controls: rows main already asks keep asking in both shapes', () => {
  for (const [id, s, c = 'W'] of C) { ask(`${id}Z`, s, c, Z); ask(`${id}E`, s, c, E) }
})
test('CU-1002 free side: the closed negation alone, no trap, perfect status, other-clause traps and non-removal verbs stay free in Z', () => {
  for (const [id, s, c = 'W'] of FREE_Z) free(`${id}Z`, s, c, Z)
})
test('CU-1002 free side: non-removal verbs and the k989d-g pointer forms stay free in both shapes', () => {
  for (const [id, s, c = 'W'] of FREE_BOTH) { free(`${id}Z`, s, c, Z); free(`${id}E`, s, c, E) }
})
