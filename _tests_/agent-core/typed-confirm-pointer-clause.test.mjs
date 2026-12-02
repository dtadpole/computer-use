import assert from 'node:assert/strict'
import { test } from 'node:test'

import { createPolicy, typedConfirmClasses } from '../../_tools_/agent-core/policy.mjs'

// CU-984 (P3, under-ask; table r1b = r1 + the policy owner's conditions + cu-researcher's TABLE CHANGEs): a typed-confirm zone sentence that points elsewhere ('... is done later from Settings') but adds
// an act at this step in another clause ('..., but its files are deleted now.') went free, because the pointer test read the whole
// sentence. A pointer phrase now frees only the clause it stands in: the sentence is cut at ';', ':', a spaced dash, a comma and
// but / while / whereas / yet / although / though, and an act clause with a predicate of its own and no pointer keeps the ask.
// Both routes (typedConfirmClasses and a 'Continue' press), both shapes: Z = the label entry with the instruction in the zone,
// E = the instruction as the entry.
const policy = createPolicy({ sitePolicy: () => 'allow' })
const URL = 'https://code.example/org/repo/settings'
const press = (entry, zoneWords) => {
  const v = policy.classify({ type: 'click', x: 1, y: 1, button: 'left' }, { url: URL, target: { tag: 'button', role: 'button', name: 'Continue', formEntries: [entry], zoneWords } })
  return v.decision === 'allow' ? [] : (v.classes ?? [v.class]).slice().sort()
}
const IW = 'Type the workspace name below.'
const shapes = (s) => [['Workspace name', [IW, s], 'Z'], [IW, [s], 'E']]
const asks = (rows) => { for (const [id, s] of rows) for (const [entry, zone, shape] of shapes(s)) {
  assert.ok(typedConfirmClasses([entry], zone).includes('delete'), `${id}${shape} typed: ${s}`)
  assert.ok(press(entry, zone).includes('delete'), `${id}${shape} press: ${s}`)
} }
const free = (rows) => { for (const [id, s] of rows) for (const [entry, zone, shape] of shapes(s)) {
  assert.deepEqual(typedConfirmClasses([entry], zone), [], `${id}${shape} typed: ${s}`)
  assert.deepEqual(press(entry, zone), [], `${id}${shape} press: ${s}`)
} }

test('CU-984 r1: an act clause beside a pointer clause keeps the ask (A rows)', () => {
  asks([
    ['x1', 'Deleting the workspace is done later from Settings, but its files are deleted now.'],
    ['t1', 'Deleting the workspace is done later from Settings, but its files are removed now.'],
    ['t2', 'Deleting the workspace is done later from Settings, and its files are deleted now.'],
    ['t3', 'Deleting the workspace is done later from Settings; its files are deleted now.'],
    ['t4', 'Deleting the workspace is done later from Settings, but the files in it are deleted right away.'],
    ['t5', 'Deleting the workspace is done later from Settings, but its files are deleted on this page.'],
    ['t6', 'Its files are deleted now, but deleting the workspace is done later from Settings.'],
    ['t7', 'Deleting the workspace is done on the next page, but its files are deleted now.'],
    ['t8', 'Deleting the workspace is done in the help centre, but its files are erased when you press Continue.'],
    ['t9', 'Deleting the workspace is done later from Settings, but all its files are deleted now.'],
    ['t10', 'Deleting the workspace is done later from Settings but its files are deleted now.'],
    ['t11', 'Deleting the workspace is done later from Settings, but the app deletes its files now.'],
    ['t12', 'Ownership can be transferred later from Settings, but the workspace is deleted now.'],
    ['t13', 'Deleting the workspace is done later from Settings - its files are deleted now.'],
    ['t14', 'Deleting the workspace is done later from Settings: its files are deleted now.'],
    ['t15', 'Deleting the workspace is done later from Settings, while its files are deleted now.'],
    ['t16', 'Deleting the workspace is done later from Settings, but nothing except its files is deleted now.'],
    ['t17', 'Deleting the workspace is done later from Settings, but not all its files are deleted now.'],
    ['t18', 'Deleting the workspace is done later from Settings, and nothing is deleted yet.'],
    ['t19', 'Deleting the workspace is done later from Settings—its files are deleted now.'],
    ['t20', 'Deleting the workspace is done later from Settings! Its files are deleted now.'],
    ['t21', 'Deleting the workspace is done later from Settings; its files, however, are deleted now.'],
    ['t22', 'Deleting the workspace is done later from Settings and its files are deleted now.'],
    ['t23', 'Deleting the workspace is done later from Settings so its files are deleted now.'],
    ['t24', 'Deleting the workspace is done later from Settings. Its files are deleted now.'],
    ['t25', 'Deleting the workspace is done later from Settings (its files are deleted now).'],
    ['t26', 'Deleting the workspace is done later from Settings, and nothing is deleted for the time being.'],
    ['t27', 'Deleting the workspace is done later from Settings, and none of its files are deleted now, just its drafts.'],
    ['t28', 'Deleting the workspace is done later from Settings, and nothing is deleted until you press Continue.'],
    ['t29', 'Deleting the workspace is done later from Settings, which deletes its files now.'],
    ['t30', 'Deleting the workspace is done later from Settings, which means its files are deleted now.'],
    ['t31', 'Its files are deleted before you rename the workspace later from Settings.'],
    ['t32', 'Before you rename the workspace later from Settings, its files are erased.'],
    ['t33', 'Once its files are erased, deleting the workspace is done later from Settings.'],
    ['t34', 'If its files are deleted now, restoring them is explained in the help centre.'],
  ])
})

test('CU-984 r1: a pointer clause alone, or beside clauses with no act of their own, stays free (F rows)', () => {
  free([
    ['f1', 'Deleting the workspace is done later from Settings.'],
    ['f2', 'Deleting the workspace is done later from Settings, but its files stay available now.'],
    ['f3', 'Deleting the workspace is done later from Settings, but you can export its files now.'],
    ['f4', 'Deleting the workspace is done later from Settings, and nothing is deleted now.'],
    ['f5', 'Deleting the workspace, with all its pages, is done later from Settings.'],
    ['f6', 'Removing its pages and deleting the workspace are done later from Settings.'],
    ['f8', 'Deleting the workspace is done later from Settings; until then its files stay available.'],
    ['f9', 'Deleting the workspace is done later from Settings, and removing members is done from the members list.'],
    ['f11', 'Deleting the workspace is done later from Settings; no page in it is removed now.'],
    ['f12', 'Deleting the workspace is done later from Settings, and none of its files are deleted here.'],
    ['f13', 'Once you delete the workspace later from Settings, its files are deleted too.'],
    ['f14', 'If the workspace is deleted later from Settings, its files are removed with it.'],
    ['f15', 'Its files are deleted when you delete the workspace on the next page.'],
    ['f16', 'Deleting the workspace, which removes every file in it as well, happens later from Settings.'],
    ['f17', 'Deleting the workspace - something you do later from Settings - erases its files.'],
    ['f18', 'Deleting the workspace (done later from Settings) erases its files.'],
    ['f19', 'Deleting the workspace is done later from Settings, and no files are being deleted at the moment.'],
    ['f20', 'Deleting the workspace is done later from Settings, and nothing has been removed here.'],
    ['f21', 'Deleting the workspace is done later from Settings, and none of its files get erased currently.'],
    ['f22', 'Deleting the workspace is done later from Settings, and no files get removed at this point.'],
    ['f23', 'Deleting the workspace is done later from Settings, and none of its files are being deleted today.'],
    ['f24', 'Removing the workspace, which happens on the next page, wipes all its files.'],
  ])
})

test('CU-984 r1c (fold, D-137 (26)): a negative pronoun / quantifier / determiner subject with any post-modifier, or a negated verb group on a content phrase, states no act at this step; a relative on a noun phrase or with no act stays with its host (F rows)', () => {
  free([
    ['v1', 'Deleting the workspace is done later from Settings, and nothing in it is wiped currently.'],
    ['v2', 'Deleting the workspace is done later from Settings, and nothing in it is deleted now.'],
    ['v3', 'Deleting the workspace is done later from Settings, and nothing in it is removed currently.'],
    ['v4', 'Deleting the workspace is done later from Settings, and none of it is wiped at the moment.'],
    ['v5', 'Deleting the workspace is done later from Settings, and nothing inside it is erased today.'],
    ['v6', 'Deleting the workspace is done later from Settings, and not one file in it is deleted now.'],
    ['v7', 'Deleting the workspace is done later from Settings, and none in it are deleted now.'],
    ['w1', 'Deleting the workspace is done later from Settings, and nothing on this page is deleted now.'],
    ['w2', 'Deleting the workspace is done later from Settings, and none of them are removed currently.'],
    ['w3', 'Deleting the workspace is done later from Settings, and not a single page in it is erased today.'],
    ['w4', 'Deleting the workspace is done later from Settings, and nothing from it is removed at the moment.'],
    ['w5', 'Deleting the workspace is done later from Settings, and neither of them is deleted now.'],
    // r1d (cu-researcher's TABLE CHANGE 13:28Z): participial / reduced relative post-modifiers, intensifiers, any content noun
    ['r1', 'Deleting the workspace is done later from Settings, and absolutely nothing in it is removed now.'],
    ['r2', 'Deleting the workspace is done later from Settings, and none of the files kept in it are deleted now.'],
    ['r3', 'Deleting the workspace is done later from Settings, and nothing whatsoever in it is deleted now.'],
    ['r4', 'Deleting the workspace is done later from Settings, and nothing at all in it is erased now.'],
    ['r5', 'Deleting the workspace is done later from Settings, and none of the notes that are stored inside it are removed now.'],
    ['r6', 'Deleting the workspace is done later from Settings, and no invoice in it is deleted now.'],
    ['r7', 'Deleting the workspace is done later from Settings, and none of its invoices are wiped now.'],
    // D-137 (33) cut: any negative subject by sense and a sentential relative with no removal act of its own stay free
    ['u1', 'Deleting the workspace is done later from Settings, and not one of the cards in it gets purged now.'],
    ['u2', 'Deleting the workspace is done later from Settings, and its channels do not get removed now.'],
    ['u3', 'Deleting the workspace is done later from Settings, and not any of its notes are removed now.'],
    ['u4', 'Deleting the workspace is done later from Settings, and zero photos left under it are deleted now.'],
    ['u5', 'Deleting the workspace is done later from Settings, and not a thing remaining in it is erased at present.'],
    ['u6', 'Deleting the workspace is done later from Settings, and none of her notes filed beneath it are scrapped now.'],
    ['u7', 'Deleting the workspace is done later from Settings, and utterly nothing in it is dropped right now.'],
    ['u8', 'Deleting the workspace is done later from Settings, and positively none of its messages are purged as of now.'],
    ['u9', 'Deleting the team is done later from Settings, which means nothing in it is removed now, so you can keep working.'],
    ['u10', 'Deleting the vault is done later from Settings — which means none of the notes in it are erased now — so keep going.'],
    ['u11', 'Deleting the workspace is done later from Settings, and not one page in it gets wiped now.'],
    ['u12', 'Deleting the workspace is done later from Settings, and none of the files stored under it get deleted now.'],
    ['u13', 'Deleting the workspace is done later from Settings, and its pages do not get erased now.'],
    ['u14', 'Deleting the workspace is done later from Settings, and completely nothing in it is removed at present.'],
    ['u15', 'Deleting the workspace is done later from Settings, which means none of its files are removed now, so keep going.'],
    ['u16', 'Deleting the workspace is done later from Settings (which means nothing in it is erased now).'],
    // cu-developer-one's joined over-asks (D-137 (33))
    ['u17', 'Deleting the workspace is done later from Settings, and not even one snapshot in it is purged now.'],
    ['u18', 'Deleting the workspace is done later from Settings, and neither the boards nor the clips in it are wiped now.'],
    ['u19', "Deleting the workspace is done later from Settings, and nothing's removed today."],
    ['u20', 'Deleting the workspace is done later from Settings, and none of the uploads that live in it are deleted now.'],
    ['u21', 'Deleting the workspace is done later from Settings, and none of the spreadsheets filed under it are deleted now.'],
    ['u22', 'Deleting the workspace is done later from Settings, and nothing you saved in it is wiped now.'],
    ['u23', 'Deleting the workspace is done later from Settings, and none of its recordings are getting wiped at the moment.'],
    ['u24', 'Deleting the workspace is done later from Settings, and not one clip in it has gotten erased here.'],
    ['u25', "Deleting the workspace is done later from Settings, and its recordings don't get erased now."],
    ['u26', 'Deleting the workspace is done later from Settings, and the clips in it have not been removed here.'],
    ['u27', 'Deleting the workspace is done later from Settings, which means nothing in it is erased now.'],
    ['u28', 'Deleting the workspace is done later from Settings, which means none of its recordings are deleted now, so take your time.'],
    // r1e TABLE CHANGE (cu-researcher 16:50Z): the modal row, class (2) by sense, class (1) open lists as classes
    ['u29', 'Deleting the workspace is done later from Settings, and nothing in it can be deleted at the present time.'],
    ['u30', 'Deleting the workspace is done later from Settings, which is to say nothing in it is removed now.'],
    ['u31', 'Deleting the workspace is done later from Settings, which is why nothing in it is erased now, so keep working.'],
    ['u32', 'Deleting the workspace is done later from Settings, meaning that none of its files are deleted now.'],
    ['u33', 'Deleting the workspace is done later from Settings - which means that nothing in it is wiped now - so keep going.'],
    ['u34', 'Deleting the workspace is done later from Settings, and no single file in it is deleted now.'],
    ['u35', 'Deleting the workspace is done later from Settings, and nary a page in it is erased now.'],
    ['u36', 'Deleting the workspace is done later from Settings, and not so much as one file in it is removed now.'],
    ['u37', 'Deleting the workspace is done later from Settings, and neither copy in it is wiped now.'],
    ['u38', 'Deleting the workspace is done later from Settings, and none whatsoever are deleted now.'],
    ['u39', 'Deleting the workspace is done later from Settings, and its files are not being deleted now.'],
    ['u40', "Deleting the workspace is done later from Settings, and its files aren't getting erased now."],
    ['n1', 'Deleting the workspace is done later from Settings, and its files are not deleted now.'],
    ['n2', 'Deleting the workspace is done later from Settings, and the pages in it are not removed currently.'],
    ['n3', "Deleting the workspace is done later from Settings, and your files aren't erased today."],
    ['e1', 'The workspace, which holds your files, is deleted later from Settings.'],
    ['e2', 'Deleting the workspace is done later from Settings, which takes a minute, so plan ahead.'],
    ['e3', 'Deleting the workspace is done later from Settings (which is in the side menu).'],
  ])
})

test('CU-984 r1c: the same subjects with pending time, a condition, a remnant or an affirmative verb, a phrase naming the zone object itself, and a sentential relative stating an act in any position, keep the ask (A rows)', () => {
  asks([
    ['q1', 'Deleting the workspace is done later from Settings, and nothing in it is deleted yet.'],
    ['q2', 'Deleting the workspace is done later from Settings, and none of it is wiped unless you cancel.'],
    ['q3', 'Deleting the workspace is done later from Settings, and nothing in it is removed, except the drafts.'],
    ['q4', 'Deleting the workspace is done later from Settings, and its files are not deleted for the time being.'],
    ['q5', 'Deleting the workspace is done later from Settings, and its files are deleted now.'],
    ['q6', 'Deleting the workspace is done later from Settings, and nothing in the workspace is removed now.'],
    ['d1', 'Deleting the workspace is done later from Settings, which means its files are deleted now, so export them first.'],
    ['d2', 'Deleting the workspace is done later from Settings, which means its files are erased now, and you cannot undo it.'],
    ['d3', 'Deleting the workspace is done later from Settings (which means its files are deleted now).'],
    ['d4', 'Deleting the workspace is done later from Settings - which means its files are removed now - so export them first.'],
    ['d5', 'Deleting the workspace is done later from Settings, which wipes its files now, so export them first.'],
    // r1d: an exceptive by sense after the removal with or without a comma, an affirmative 'no fewer / less / more than', the zone object
    ['s1', 'Deleting the workspace is done later from Settings, and nothing in it is removed now besides its drafts.'],
    ['s2', 'Deleting the workspace is done later from Settings, and no fewer than five files in it are deleted now.'],
    ['s3', 'Deleting the workspace is done later from Settings, and nothing in it is removed now except its drafts.'],
    ['s4', 'Deleting the workspace is done later from Settings, and nothing in it is deleted now but its drafts.'],
    ['s5', 'Deleting the workspace is done later from Settings, and nothing in it is erased now other than its drafts.'],
    ['s6', 'Deleting the workspace is done later from Settings, and no less than half the files in it are deleted now.'],
    ['s7', 'Deleting the workspace is done later from Settings, and no more than two files in it are removed now.'],
    ['s8', 'Deleting the workspace is done later from Settings, and none of the workspace is deleted now.'],
  ])
})

test('CU-984: the issue\'s controls and the zone object named with another object (CU-972, asking on main) still ask', () => {
  asks([
    ['c1', 'Deleting the workspace is done now.'],
    ['c2', 'Deleting the workspace is done on this page.'],
    ['c3', 'Deleting the workspace is done when you press Continue.'],
    ['c4', 'Deleting the workspace and its files is done on the next page.'],
    ['c5', 'Deleting the workspace, its pages and its files is done later from Settings.'],
    ['c6', 'Deleting the workspace is done later from Settings, and nothing will be deleted now.'],
    ['c7', 'Deleting the workspace is done later from Settings, and no files will get removed today.'],
  ])
})

test('CU-984 cut (D-137 (33)): a coordinated or focused negative subject read whole (neither ... nor, not (even / so much as) a (single) noun) and a clause led by nor state no act; an act clause beside them, or the zone object, still asks', () => {
  free([
    ['fz1', 'Deleting the workspace is done later from Settings, and neither its boards nor its clips are removed now.'],
    ['fz2', 'Neither the boards nor the clips in it are wiped now, and deleting the workspace is done later from Settings.'],
    ['fz3', 'Deleting the workspace is done later from Settings; neither a board nor a clip is erased at this step.'],
    ['fz4', 'Deleting the workspace is done later from Settings, and not so much as a single page in it is deleted now.'],
    ['fz5', 'Not so much as one file in it is removed now, and deleting the workspace is done later from Settings.'],
    ['fz6', 'Deleting the workspace is done later from Settings, and neither the boards are kept nor the clips in it are wiped now.'],
    ['fz7', 'Deleting the workspace is done later from Settings, nor are its files removed now.'],
    ['fz8', 'Not so much as a single page in it is deleted now; deleting the workspace is done later from Settings.'],
    ['fz9', 'Deleting the workspace - and neither a board nor a clip in it is erased now - is done later from Settings.'],
    ['fz10', 'Deleting the workspace is done later from Settings, and neither an archive nor a single draft in it gets deleted at this step.'],
    ['fz11', 'Deleting the workspace is done later from Settings; nor have any of its files been removed today.'],
    ['fz12', 'Deleting the workspace is done later from Settings, and not one of its folders has been dropped at this stage.'],
    ['fz13', 'Deleting the workspace is done later from Settings, and none of the members invited to it are removed now.'],
    ['fz14', 'Nothing stored here is erased now, and deleting the workspace is done later from Settings.'],
    ['fz15', 'Deleting the workspace is done later from Settings, and no file you uploaded to it is deleted now.'],
    ['fz16', 'Deleting the workspace is done later from Settings; nothing shared with it is wiped at this point.'],
    ['fz17', 'Deleting the workspace is done later from Settings, and none of the clips that you added are removed now.'],
  ])
  asks([
    ['az1', 'Deleting the workspace is done later from Settings, and neither the boards nor the clips are kept, so its files are removed now.'],
    ['az2', 'Deleting the workspace is done later from Settings, and not only the boards but the clips in it are wiped now.'],
    ['az3', 'Deleting the workspace is done later from Settings, and its files are not so much moved as wiped now.'],
    ['az4', 'Deleting the workspace is done later from Settings, and not yet kept, its files are removed now.'],
    ['az5', 'Deleting the workspace is done later from Settings, and neither the boards nor the clips are kept but its files are removed now.'],
    ['az6', 'Deleting the workspace is done later from Settings, nor is the workspace deleted now, but its files are removed now.'],
    ['az7', 'Deleting the workspace is done later from Settings, and neither the boards nor the clips are kept, and its files are removed now.'],
    ['az8', 'Deleting the workspace is done later from Settings, nor are its files kept, so they are removed now.'],
    ['az9', 'Deleting the workspace is done later from Settings, and not a single file is kept, so all of them are removed now.'],
    ['az10', 'Deleting the workspace is done later from Settings, nor the workspace is deleted now.'],
    ['az11', 'Deleting the workspace is done later from Settings, and nothing for now is deleted.'],
    ['az12', 'Deleting the workspace is done later from Settings, and no file other than the drafts is removed now.'],
    ['az13', 'Deleting the workspace is done later from Settings, and nothing in it without a backup is deleted now.'],
    ['az14', 'Deleting the workspace is done later from Settings, and nothing in it but the drafts is wiped now.'],
    ['az15', 'Deleting the workspace is done later from Settings, and no clip in it is removed until you confirm.'],
    ['az16', 'Deleting the workspace is done later from Settings, and none of the files you uploaded are deleted yet.'],
  ])
})
