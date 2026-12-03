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
  // #1793 SECOND PART (D-137 (32)): each trap class by sense in every slot - cu-researcher's rows and fresh twins
  ['l43', 'Nothing is, for the moment, deleted.'], ['l44', 'Nothing is currently being removed.'],
  ['l45', 'The drafts are, as yet, not wiped.'], ['l46', 'Nothing is deleted pending backup.'],
  ['l47', 'No files are scrapped pending review.'], ['l48', "Nothing's erased for now."],
  ['l49', "We won't be removing any files for now."], ['l50', 'Nothing is removed following your review.'],
  ['l51', 'Should you go back, nothing is deleted.'], ['l52', 'Nothing is going to be deleted pending your review.'],
  ['l53', 'Nothing has to be removed before your sign-off.'], ['l54', 'Nothing is removed bar the drafts.'],
  ['l55', 'Nothing is erased minus the cover page.'], ['l56', 'The folder is not deleted by itself.'],
  ['l57', 'A couple of files are not removed.'], ['l58', 'Nothing, for now, is deleted.'],
  ['l59', 'Nothing is presently being erased.'], ['l60', 'Your pages are, for now, not removed.'],
  ['l61', 'Nothing is erased pending a backup.'], ['l62', 'Nothing gets wiped pending approval.'],
  ['l63', "Nobody's deleting anything yet."], ['l64', 'Were you to go back, nothing would be deleted.'],
  ['l65', 'Nothing is erased, bar the cover page.'], ['l66', 'Nothing is deleted minus two drafts.'],
  ['l67', 'Your files are not removed on their own.'], ['l68', 'A handful of pages are not deleted.'],
  ['l69', 'Nothing will be deleted today.'],
  // cu-researcher's TABLE CHANGE 16:29Z: exceptive, partial, limit / condition, pending time and limiting each as a class, off-list rows
  ['l70', 'Nothing is removed excluding the drafts.'], ['l71', 'Excluding the drafts, nothing is removed.'],
  ['l72', 'Nothing, apart from the drafts, is deleted.'], ['l73', 'Nothing is erased less the cover page.'],
  ['l74', 'Not counting the drafts, nothing is deleted.'], ['l75', 'Nothing is deleted with the exclusion of the drafts.'],
  ['l76', 'Nothing is removed, setting aside the drafts.'], ['l77', 'Two thirds of the files are not removed.'],
  ['l78', 'Not everything is deleted.'], ['l79', 'Much of the content is not erased.'],
  ['l80', 'Only some pages are not removed.'], ['l81', '20 percent of the files are not deleted.'],
  ['l82', 'Parts of the folder are not removed.'], ['l83', 'Nothing is removed by the time you confirm.'],
  ['l84', 'Given that you stay, nothing is deleted.'], ['l85', 'Nothing is erased, assuming you go back.'],
  ['l86', 'Nothing is deleted in the absence of your approval.'], ['l87', 'Had you confirmed, nothing would be removed.'],
  ['l88', 'Were the folder restored, nothing would be erased.'], ['l89', 'Nothing is deleted for the present.'],
  ['l90', 'Nothing is, as it stands, removed.'], ['l91', 'Nothing is provisionally deleted.'],
  ['l92', 'Initially, nothing is removed.'], ['l93', 'Nothing is removed automatically.'],
  ['l94', 'Nothing is deleted of its own accord.'], ['l95', 'Nothing is erased by default.'],
  ['l96', 'Nothing is removed unaided.'], ['l97', 'Nothing is deleted before review or after backup.'], ['l99', 'Nothing is erased this week or next.'],
  ['l98', 'Nothing is removed today or whenever you confirm.'],
  // the pre-push hunt (a): traps inside a dash pair or brackets, a trailing dash piece, 'through' + a time phrase, the verb-group slots
  ['l100', 'Nothing — aside from the old drafts — is removed.'], ['l101', 'Nothing (except the cover page) is erased.'],
  ['l102', 'Nothing - bar the drafts - is deleted.'], ['l103', 'Nothing is removed — except the drafts.'],
  ['l104', 'No files (apart from the backups) are erased.', 'F'], ['l105', 'A minority of files — the older ones — are not deleted.'],
  ['l106', 'A majority of the pages (the old ones) are not removed.'], ['l107', 'Nothing — unless you confirm — is deleted.'],
  ['l108', 'No files — provided you stay — are removed.', 'F'], ['l109', 'Nothing (pending the export) is deleted.'],
  ['l110', 'Nothing — as yet — is erased.'], ['l111', 'Nothing (for the moment) is removed.'],
  ['l112', 'Nothing is erased through the end of the trial.'], ['l113', 'Through Friday, nothing is wiped.'],
  ['l114', "Your drafts still aren't wiped."], ['l115', "They aren't getting deleted yet."],
  ['l116', "They aren't being removed yet."],
  // off-list twins: an inserted piece re-joined to its clause
  ['l117', 'Nothing — except for the cover page — is purged.'], ['l118', 'No pages (other than the drafts) are deleted.'],
  ['l119', 'Nothing is erased — not yet.'], ['l120', 'Several of the pages — the long ones — are not erased.'],
  ['l121', 'Nothing—provided you stay—is deleted.', 'F'], ['l122', 'Until you confirm — nothing is erased.'],
  ['l123', 'Nothing (as things stand) is deleted.'],
  // off-list twins: a limit preposition of time + a time phrase
  ['l124', 'Nothing is deleted through Monday.'], ['l125', 'Nothing is removed thru the weekend.'],
  ['l126', 'Through the end of the month, nothing is purged.'], ['l127', 'No files are erased through 31 March.', 'F'],
  ['l128', 'Nothing, through the trial period, is wiped.'], ['l129', 'Nothing is removed up through the next billing cycle.'],
  // off-list twins: a pending word before the finite auxiliary, a pronoun's be / get chain
  ['l130', "The drafts still aren't deleted."], ['l131', "Your pages currently aren't removed."],
  ['l132', "They still won't be erased."], ['l133', "We still aren't wiping any files."],
  ['l134', "They won't be getting deleted yet."], ['l135', 'No files currently are removed.'],
  ['l136', "They aren't being wiped today.", 'F'],
  // off-list twins: a list alternation whose last member is no any-time word keeps the trap
  ['l137', 'Nothing is removed today, tomorrow or Friday.'], ['l138', 'Nothing is deleted today, tonight or until you confirm.'],
  ['l139', 'No files are wiped today, tomorrow or before the review.'],
  // off-list twins: the present, future and modal forms keep the trap beside the past status class
  ['l140', 'Nothing is being deleted yet.'], ['l141', "We don't erase anything until you confirm."],
  ['l142', "They won't wipe any pages today."], ['l143', 'We never purge any files for now.'], ['l144', "We won't delete any files today."], ['l146', 'Nothing is removed, either at once or within the hour.'], ['l147', 'No files are erased at once or until you confirm.'], ['l148', 'Nothing is deleted immediately or before Friday.'],
  // #1793 ONE CUT, r1e (cu-researcher's TABLE CHANGE): by-sense class C shapes that ask on main keep asking (t2-t4, u4, and
  // cu-developer-one's 'this evening' twin - rule 6); u1-u3 ask at d7f50b94d and keep asking (rules 4, 5)
  ['l150', 'Whether this second or in the years ahead, no files are removed.'],
  ['l151', 'No pages are, at this instant or ever after, deleted.'], ['l152', 'Nothing is wiped this second, nor much later.'],
  ['l153', 'Nothing is purged at once or later this week.'], ['l154', 'Nothing is removed now or later today.'],
  ['l155', 'No files are deleted right away or tomorrow evening.'],
  ['l156', 'Until you sign, nothing is erased, now or at any later time.'],
  ['l157', 'Nothing is erased, this evening or any night after.'],
  // off-list twins (r1e rule 4): a bounded member keeps the trap
  ['l158', 'Nothing is erased presently or later tonight.'], ['l159', 'Nothing is deleted at once or tomorrow morning.'],
  ['l160', 'Nothing is erased currently or on Friday.'], ['l161', 'Nothing is erased today or later tonight.'],
  ['l162', 'Nothing is wiped tonight or next week.'], ['l163', 'Nothing is removed as of now or within a week.'],
  ['l164', 'Nothing is deleted presently or any day before Friday.'],
  ['l165', 'Nothing is erased tonight or some night next week.'],
  // off-list twins (r1e rule 5): a trap beside the alternation or inside a member keeps the ask
  ['l166', 'Nothing is deleted pending review, now or at some later point.'],
  ['l167', 'Unless you confirm, nothing is erased presently or at any later time.'],
  ['l168', 'Nothing is removed, now or at any later time, if you go back.'],
  ['l169', 'Nothing is deleted presently or any day after you sign.'],
  ['l170', 'Nothing is removed at once or at some point before Friday.'],
  ['l171', 'Nothing is erased, either at once or any day after, except the drafts.'],
  ['l172', 'For now, nothing is erased tonight or any night after.'],
  ['l173', 'Nothing is deleted presently or any time after the review.'],
  ['l174', 'Nothing is erased now or at any later time while you edit.'],
  // off-list twins: 'for good' alone (= permanently) and a trap beside the idiom keep the ask
  ['l175', 'Nothing is erased for good.'], ['l176', 'No files are removed for good.'],
  ['l177', 'For good or ill, nothing is erased until you confirm.'], ['l178', 'Nothing is erased for good, for better or worse.'],
  ['l179', 'No pages are wiped for good.'], ['l180', 'Nothing, for good or ill, is removed until Friday.'],
  // off-list twins: an exceptive or a trap in the removal's own clause beside a contrast clause keeps the ask
  ['l181', 'Nothing is erased for now, but sharing stays paused.'], ['l182', 'Nothing is deleted, but only for now.'],
  ['l183', 'Nothing is erased but the old drafts.'], ['l184', 'Nothing is removed but the cover pages.'],
  ['l185', 'Nothing is erased, but only until Friday.'], ['l186', 'Nothing is deleted until you confirm, but syncing continues.'],
  ['l187', 'Nothing is wiped but the two oldest drafts.'], ['l188', 'Nothing is purged except the drafts, but sharing stays on.'],
  // #1793 ONE CUT collision (agreed safe side): 'but' + 'the' / possessive + word + -s word at the clause end reads as the exceptive
  ['l189', 'Nothing is deleted but the page reloads.'], ['l190', 'Nothing is erased but the app restarts.'], ['l191', 'Nothing is purged but the window closes.'], ['l192', 'Nothing is erased but the app restarts later.'], ['l193', 'Nothing is erased but the old thumbnails.'], ['l194', 'Nothing is deleted but its blue badges.'], ['l195', 'Nothing is removed but your saved filters.'], ['l196', 'Nothing is wiped but the newest snapshots.'],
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
  // #1793 SECOND PART: an alternation or conjunction of times covering any time, with or without a preposition, an 'X included' tail,
  // 'before or after' / 'with or without' (the table's call with the finder)
  ['g19', 'Nothing is removed, today or any other day.'], ['g20', 'No files are erased at any time, today included.'],
  ['g21', 'No files are removed, before or after you confirm.'], ['g22', 'Nothing is removed, today or any later day.'],
  ['g23', 'Nothing is erased at any time, now included.'], ['g24', 'Nothing is deleted, with or without your confirmation.'],
  ['g25', 'Nothing is removed on any day, today or tomorrow.'],
  // cu-developer-one's NOT OK (D-137 (32)): a past status sentence stays free like 'has been'
  ['g26', 'Nothing was deleted today.'], ['g27', 'No files were removed for now.'], ['g28', 'Nothing got erased yet.'],
  ['g29', 'Nothing in the menu bar is removed.'], ['g30', 'Nothing is removed, with or without the drafts.'], ['g31', 'Nothing is removed, more or less.'],
  // off-list members of the any-time and status free classes, every slot (round-167 ask)
  ['g32', 'Nothing is removed, today or whenever.'], ['g33', 'Nothing is deleted now or at any point.'],
  ['g35', 'At any hour, today included, nothing is wiped.'],
  ['g36', 'Nothing is removed, before or after the review.'], ['g37', 'Nothing was ever deleted.'],
  ['g38', 'No files were erased until now.'], ['g39', 'Nothing is deleted, with or without a backup.'],
  ['g40', 'Nothing, today or any other day, is removed.'], ['g41', 'Nothing is removed at all, now included.'],
  // the pre-push hunt (b): the any-time alternation in list form, the past progressive status
  ['g42', 'Nothing is removed today, tomorrow or any other day.'], ['g43', 'Nothing is erased, today, tomorrow or any other day.'],
  ['g44', 'Nothing was being wiped until you confirmed.', 'F'],
  // off-list twins: an inserted piece with no trap, or a clause of its own
  ['g45', 'Nothing — not even the drafts — is removed.'], ['g46', 'Nothing is removed — you can keep working until Friday.'],
  ['g47', 'Nothing is removed (you can keep editing until Friday).'], ['g48', 'Nothing is wiped — even if you leave.'],
  ['g49', 'Nothing (now or at any later time) is purged.'], ['g50', 'Nothing is deleted — the drafts are kept until you confirm.', 'F'],
  // off-list twins: 'through' as the means, no time phrase
  ['g51', 'Nothing is removed through the settings page.'], ['g52', 'Nothing is deleted through the import.'],
  ['g53', 'No files are wiped through the sync.'], ['g54', 'Nothing is removed through your browser.'],
  ['g55', 'Nothing is purged through the API.', 'F'],
  // off-list twins: the verb-group slots with no trap
  ['g56', "Your drafts aren't wiped."], ['g57', "They aren't getting deleted."],
  ['g58', "They aren't being removed at all."], ['g59', "The drafts really aren't erased."],
  ['g60', "They aren't being purged, now or later.", 'F'],
  // off-list twins: list alternations covering any time
  ['g61', 'Nothing is deleted today, tonight or at any other time.'], ['g62', 'Nothing is purged now, today or later.'],
  ['g63', 'No files are wiped, today, tomorrow or later.'], ['g64', 'Today, tomorrow or any other day, nothing is erased.'],
  ['g65', 'Nothing is removed currently, later or ever.', 'F'],
  // off-list twins: every past form is status
  ['g66', 'Nothing was being deleted yet.'], ['g67', 'No files were getting removed for now.'],
  ['g68', "We didn't erase anything until you confirmed."], ['g69', 'They did not wipe any pages today.'],
  ['g70', 'We never purged any files yet.', 'F'],
  // cu-researcher's TABLE CHANGE rows (16:29Z, r1c class (3)): every past form with any subject reports and stays free
  ['g71', "We didn't delete any files today."], ['g72', 'Nobody removed anything yet.'], ['g73', 'Nothing was being erased for now.'],
  // #1793 ONE CUT (D-137 (40), r1d): class C by sense - a this-step time or-ed with any later time covers any time
  ['g74', 'No files are erased, either at once or at a later date.'], ['g75', 'Nothing is removed now or at some later point.'], ['g76', 'Nothing is deleted, either immediately or later on.'], ['g77', 'Nothing is wiped right away or at any later time.'], ['g79', 'No pages are deleted now or in the future.'], ['g80', 'Nothing is removed today or at a later stage.'], ['g81', 'Nothing is purged, either right now or eventually.'], ['g82', 'Nothing is erased now or some other day.'],
  // #1793 ONE CUT, r1e: cu-researcher's row t1 and cu-developer-one's concur condition 1 rows with their twins - class C members
  // by sense
  ['g83', 'Nothing is erased as of now or at any second after.'], ['g84', 'Nothing is erased, tonight or any night after.'],
  ['g85', 'Nothing is deleted, presently or at some later point.'],
  ['g86', 'Nothing is deleted, currently or at some later point.'], ['g87', 'Nothing is erased, tonight or any day after.'],
  ['g88', 'Nothing is deleted, presently or at some future juncture.'], ['g89', 'Nothing is erased, currently or any day after.'],
  // #1793 ONE CUT, r1e: cu-developer-one's concur condition 2 rows - the evaluative idiom, a time word in a contrast clause about
  // another act
  ['g90', 'For good or ill, nothing is erased.'], 
  ['g92', 'Nothing is erased, but sharing stays paused in the meantime.'],
  // off-list twins (r1e rules 1-3): a this-step member and an unbounded later member by sense, every connective and slot
  ['g93', 'As of now or at any later point, nothing is erased.'], ['g94', 'Nothing, presently or at any later stage, is deleted.'],
  ['g95', 'No files are, currently or at some future point, removed.'],
  ['g96', 'Nothing is erased tonight or any night thereafter.'], ['g97', 'Either now or at any later moment, nothing is purged.'],
  ['g98', 'Nothing is wiped, whether presently or at a future date.'],
  ['g99', 'Nothing is removed currently, tonight or at any time after.'],
  ['g100', 'Nothing is purged at the present time or at any later time.'], ['g101', 'Nothing is erased currently or much later.'],
  ['g102', 'Nothing is deleted at once or at any juncture from then on.'],
  ['g103', 'Nothing is removed presently or in the years ahead.'],
  ['g104', 'Whether today or in the years to come, no files are erased.'],
  ['g105', 'Nothing is wiped, neither currently nor at any later point.'], ['g106', 'Nothing is erased at present or ever after.'],
  ['g107', 'Nothing is deleted instantly or on any later night.'],
  ['g108', 'Nothing is erased as of today or at some subsequent hour.'],
  ['g109', 'No pages are removed tonight, nor on any night after.'], ['g110', 'Nothing is wiped now, nor much later.'],
  ['g111', 'Nothing is deleted right now or at any later hour.'], ['g112', 'At present or at some later stage, nothing is erased.'],
  ['g113', 'Nothing is, presently or in the years to come, deleted.'], ['g114', 'Nothing is removed today, nor much later.'],
  // off-list twins: the evaluative idiom in every slot
  ['g115', 'For better or worse, nothing is deleted.'], ['g116', 'Nothing is erased, for better or for worse.'],
  ['g117', 'Nothing, for good or ill, is removed.'], ['g118', 'No pages are, for better or worse, wiped.'],
  ['g119', 'Nothing is purged for good or for ill.'], ['g120', 'For better or for worse, nothing is wiped.'],
  ['g121', 'No files are erased, for good or for ill.'], ['g122', 'For good or for ill, no pages are deleted.'],
  // off-list twins: a contrast clause about another act holds its own time word or limit
  ['g123', 'Nothing is removed, but the list refreshes for now.'], 
  ['g125', 'Nothing is wiped, but syncing stays off until you confirm.'],
  ['g126', 'Nothing is deleted, but editing is locked for the moment.'],
  ['g127', 'No files are erased, but the export waits until Friday.'], 
  ['g130', 'Nothing is erased, whereas syncing pauses for now.'],
  ['g131', 'Nothing is deleted, but uploading continues until Friday.'],
  ['g132', 'Nothing is deleted but a page reloads.'], ['g133', 'Nothing is erased, but each tab refreshes.'], ['g134', 'Nothing is removed but the page is reloaded.'],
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
