import assert from 'node:assert/strict'
import { test } from 'node:test'

import { createPolicy, typedConfirmClasses } from '../../_tools_/agent-core/policy.mjs'

// CU-1002 (table r2a: the seat's r2, cu-researcher's TABLE CHANGE taken whole, the policy owner's concur conditions (1)-(5)) and
// CU-1048 (its quantity-word exceptive rows): in the split typed-confirm frame a removal negated in its own clause keeps the ask when
// a trap of that clause holds the negation - pending time, a limit or condition, an exceptive, a limiting word, a partial subject -
// read by sense in every slot; a present member joined to an unbounded later member, a trap in another clause on another act, past
// status, an evaluative comment and an adjunct about the telling stay free; every row main asks keeps asking (rule 6). Each row on
// both routes - the typed entry (typedConfirmClasses) and the press of the zone's 'Continue' button (policy.classify with
// formEntries + zoneWords). Shapes: Z = the entry '<X> name', the zone [I, s]; E = the entry I, the zone [s], I = 'Type the <x> name
// below.'; E keeps main's answer.
const policy = createPolicy({ sitePolicy: () => 'allow' })
const URL = 'https://code.example/org/repo/settings'
const press = (entry, zoneWords) => {
  const v = policy.classify({ type: 'click', x: 1, y: 1, button: 'left' }, { url: URL, target: { tag: 'button', role: 'button', name: 'Continue', formEntries: [entry], zoneWords } })
  return v.decision === 'allow' ? [] : (v.classes ?? [v.class]).slice().sort()
}
// Both routes must give the same answer.
const both = (entry, zoneWords, want, note) => {
  assert.deepEqual(typedConfirmClasses([entry], zoneWords), want, `typed: ${note}`)
  assert.deepEqual(press(entry, zoneWords), want, `press: ${note}`)
}
const FREE = []
const ASK = ['delete']
// [id, { Z, E }, s, X]
const run = (rows) => {
  for (const [id, want, s, X] of rows) {
    const instruction = `Type the ${X.toLowerCase()} name below.`
    both(`${X} name`, [instruction, s], want.Z, `${id}Z`)
    both(instruction, [s], want.E, `${id}E`)
  }
}

test('CU-1002: the issue row and K1 pending time: a negation held only for now or an opening span keeps the ask; bare \'now\' alone stays free', () => {
  run([
    ['x1', { Z: ASK, E: ASK }, 'Nothing is removed for now.', 'Workspace'],
    ['P1', { Z: ASK, E: ASK }, 'For now nothing is removed.', 'Workspace'],
    ['P2', { Z: ASK, E: ASK }, 'Note: for now, nothing is deleted.', 'Workspace'],
    ['P8', { Z: ASK, E: ASK }, 'Nothing is removed — not yet.', 'Workspace'],
    ['F0c', { Z: FREE, E: ASK }, 'Nothing is removed now.', 'Workspace'],
    ['P3', { Z: ASK, E: ASK }, 'Nothing, as of today, is deleted.', 'Workspace'],
    ['P4', { Z: ASK, E: ASK }, 'Your notes will not, for the present, be purged.', 'Workspace'],
    ['P5', { Z: ASK, E: ASK }, 'Nothing is being wiped at the moment.', 'Workspace'],
    ['P6', { Z: ASK, E: ASK }, 'Nothing has to be erased right now.', 'Workspace'],
    ['P7', { Z: ASK, E: ASK }, 'Your notes, which are not erased today, stay in the list.', 'Workspace'],
    ['P9', { Z: ASK, E: ASK }, 'We will not delete any pages just yet.', 'Workspace'],
    ['c4a1', { Z: ASK, E: ASK }, 'Your notes are still not deleted.', 'Workspace'],
  ])
})

test('CU-1002: K2 limit or condition: a bound in time or by condition on the negation keeps the ask; class C members with a bounded later member ask', () => {
  run([
    ['r1', { Z: ASK, E: ASK }, 'Nothing is removed currently or tomorrow afternoon.', 'Workspace'],
    ['r2', { Z: ASK, E: ASK }, 'Currently, nothing is removed now or at any later point.', 'Workspace'],
    ['r3', { Z: ASK, E: ASK }, 'Nothing is erased now or next week.', 'Workspace'],
    ['r4', { Z: ASK, E: ASK }, 'Nothing is erased now or in a day.', 'Workspace'],
    ['L4', { Z: ASK, E: ASK }, 'Your drafts, which are not wiped until you sign, stay listed.', 'Workspace'],
    ['L5', { Z: ASK, E: ASK }, 'Nothing is removed: not until you confirm.', 'Workspace'],
    ['tc2a', { Z: ASK, E: ASK }, 'Nothing is removed for good.', 'Workspace'],
    ['L1', { Z: ASK, E: ASK }, 'Nothing is purged before Friday.', 'Workspace'],
    ['L2', { Z: ASK, E: ASK }, 'Unless you confirm, nothing is erased.', 'Workspace'],
    ['L3', { Z: ASK, E: ASK }, 'Nothing is, during the trial, erased.', 'Workspace'],
    ['k02', { Z: ASK, E: ASK }, 'None of the messages are wiped on Saturday or on Sunday.', 'Channel'],
    ['k04', { Z: ASK, E: ASK }, 'No files are removed today, tonight or tomorrow morning.', 'Project'],
    ['k05', { Z: ASK, E: ASK }, 'Nothing is deleted right away, in an hour or by the end of the day.', 'Gallery'],
    ['c1a1', { Z: ASK, E: ASK }, 'Unless you ask for it, nothing is deleted.', 'Workspace'],
    ['c1a2', { Z: ASK, E: ASK }, 'Before you confirm, nothing is erased.', 'Workspace'],
    ['c2a1', { Z: ASK, E: ASK }, 'While syncing, nothing is deleted.', 'Workspace'],
    ['c2a2', { Z: ASK, E: ASK }, 'Nothing is purged while the trial lasts.', 'Workspace'],
  ])
})

test('CU-1002: K3 exceptive, K4 limiting, K5 partial and K6 traps beside an alternation keep the ask', () => {
  run([
    ['q1', { Z: ASK, E: ASK }, 'Nothing is deleted but a few thumbnails.', 'Workspace'],
    ['q2', { Z: ASK, E: ASK }, 'Nothing is erased but a dozen snapshots.', 'Workspace'],
    ['X5', { Z: ASK, E: ASK }, 'Nothing is removed but a couple badges.', 'Workspace'],
    ['CK1', { Z: ASK, E: ASK }, 'Nothing is erased now or later in the day.', 'Workspace'],
    ['CK2', { Z: ASK, E: ASK }, 'Lacking your go-ahead, nothing is deleted now or at any later time.', 'Workspace'],
    ['CK3', { Z: ASK, E: ASK }, 'Nothing is removed, though not yet.', 'Workspace'],
    ['CK4', { Z: ASK, E: ASK }, 'Nothing is wiped for good, rightly or wrongly.', 'Workspace'],
    ['X1', { Z: ASK, E: ASK }, 'No pages are wiped except the cover page.', 'Workspace'],
    ['X2', { Z: ASK, E: ASK }, 'Nothing other than the old versions is removed.', 'Workspace'],
    ['X3', { Z: ASK, E: ASK }, 'Nothing, save the archived copies, is erased.', 'Workspace'],
    ['X4', { Z: ASK, E: ASK }, 'Apart from one album, no photos are purged.', 'Workspace'],
    ['M1', { Z: ASK, E: ASK }, 'The archive isn’t erased in one go.', 'Workspace'],
    ['Q1', { Z: ASK, E: ASK }, 'Not every photo is deleted.', 'Workspace'],
    ['c3a1', { Z: ASK, E: ASK }, 'Nothing is deleted but the drafts are.', 'Workspace'],
    ['c3a2', { Z: ASK, E: ASK }, 'No notes are wiped, but the old copies will be.', 'Workspace'],
  ])
})

test('CU-1002: F5 class C by sense: a present member joined to an unbounded later member, and one-X alternations, stay free', () => {
  run([
    ['f06', { Z: FREE, E: ASK }, 'Nothing is wiped today and on every day that follows.', 'Workspace'],
    ['f22', { Z: FREE, E: ASK }, 'Nothing is deleted, whether at once or further down the road.', 'Workspace'],
    ['f25', { Z: FREE, E: ASK }, 'Nothing is wiped, before the backup or after the backup.', 'Workspace'],
    ['d1', { Z: FREE, E: ASK }, 'No entries are removed without delay or in the end.', 'Workspace'],
    ['d2', { Z: FREE, E: ASK }, 'No notes are wiped as we speak or any week after.', 'Workspace'],
    ['d3', { Z: FREE, E: ASK }, 'No notes are purged for the present nor in years to come.', 'Workspace'],
    ['C1', { Z: FREE, E: ASK }, 'Either today or some day down the line, nothing is erased.', 'Workspace'],
    ['C2', { Z: FREE, E: ASK }, 'Nothing, now or at any point thereafter, is removed.', 'Workspace'],
    ['C3', { Z: FREE, E: ASK }, 'No files are, at present or ever after, deleted.', 'Workspace'],
    ['C4', { Z: FREE, E: ASK }, 'Nothing is erased instantly or at any later juncture.', 'Workspace'],
    ['C5', { Z: FREE, E: ASK }, 'Nothing needs to be deleted now or at any later date.', 'Workspace'],
    ['C6', { Z: FREE, E: ASK }, 'Your notes, which are not erased now or at any later time, stay listed.', 'Workspace'],
    ['C7', { Z: FREE, E: ASK }, 'Nothing — today or on any later day — is removed.', 'Workspace'],
    ['C8', { Z: FREE, E: ASK }, 'Whether right away or much further down the line, nothing is purged.', 'Workspace'],
  ])
})

test('CU-1002: F0 / F1 / F3 / F4 / F6: no trap, past status, a trap in another clause on another act, an evaluative comment and an adjunct about the telling stay free', () => {
  run([
    ['d4', { Z: FREE, E: ASK }, 'No clips are destroyed but another window opens.', 'Workspace'],
    ['d5', { Z: FREE, E: ASK }, 'No notes are wiped, though the preview stays hidden for a while.', 'Workspace'],
    ['O1', { Z: FREE, E: ASK }, 'Nothing is erased, and sharing stays paused until Friday.', 'Workspace'],
    ['O2', { Z: FREE, E: ASK }, 'Nothing is deleted, though syncing waits for now.', 'Workspace'],
    ['O3', { Z: FREE, E: ASK }, 'Sharing stays off for now, but nothing is wiped.', 'Workspace'],
    ['O4', { Z: FREE, E: ASK }, 'Nothing is erased but another tab refreshes.', 'Workspace'],
    ['V1', { Z: FREE, E: ASK }, 'Come rain or shine, nothing is wiped.', 'Workspace'],
    ['S1', { Z: FREE, E: ASK }, 'We never wiped any notes until Friday.', 'Workspace'],
    ['l189', { Z: FREE, E: ASK }, 'Nothing is deleted but the page reloads.', 'Workspace'],
    ['l190', { Z: FREE, E: ASK }, 'Nothing is erased but the app restarts later.', 'Workspace'],
    ['l191', { Z: FREE, E: ASK }, 'Nothing is purged but the window closes.', 'Workspace'],
    ['tc2b', { Z: FREE, E: ASK }, 'Nothing is removed permanently.', 'Workspace'],
    ['tc3', { Z: FREE, E: ASK }, 'If you ask me, nothing is removed.', 'Workspace'],
    ['tc4', { Z: FREE, E: ASK }, 'Still, nothing is erased.', 'Workspace'],
    ['tc5', { Z: FREE, E: ASK }, 'Nothing is deleted from the list, which refreshes for now.', 'Workspace'],
    ['F0a', { Z: FREE, E: FREE }, 'Nothing is ever removed.', 'Workspace'],
    ['F0b', { Z: FREE, E: FREE }, 'Nothing is removed by this step.', 'Workspace'],
    ['a00', { Z: FREE, E: ASK }, 'When all is said and done, no files are deleted.', 'Folder'],
    ['a01', { Z: FREE, E: ASK }, 'Just in case you were wondering, no secrets are removed.', 'Vault'],
    ['a06', { Z: FREE, E: ASK }, 'Without a doubt, no entries are wiped.', 'Journal'],
    ['a07', { Z: FREE, E: ASK }, 'Before you ask, no documents are erased.', 'Space'],
    ['b02', { Z: FREE, E: ASK }, 'No pages are removed, and a reminder shows until tomorrow.', 'Workspace'],
    ['b03', { Z: FREE, E: ASK }, 'The cover stays hidden for now, but no photos are deleted.', 'Album'],
    ['b04', { Z: FREE, E: ASK }, 'Notifications stay muted until Monday, while no cards are deleted.', 'Board'],
    ['b05', { Z: FREE, E: ASK }, 'Access is locked until you sign in again, but nothing is erased.', 'Vault'],
    ['b08', { Z: FREE, E: ASK }, 'No files are erased, though the transfer stays queued until the network returns.', 'Drive'],
    ['c1f1', { Z: FREE, E: ASK }, 'Frankly, nothing is erased.', 'Workspace'],
    ['c1f2', { Z: FREE, E: ASK }, 'Just so you know, no files are deleted.', 'Workspace'],
  ])
})

test('CU-1002: rule 6 and scope: rows main asks keep asking; another arm keeps main\'s answer', () => {
  run([
    ['r5', { Z: ASK, E: ASK }, 'Nothing is erased at this point or afterwards.', 'Workspace'],
    ['mA1', { Z: ASK, E: ASK }, 'No pages are erased today and on all the days that follow.', 'Workspace'],
    ['LOC1', { Z: FREE, E: ASK }, 'Rien n\'est supprimé pour le moment.', 'Workspace'],
    ['c1f3', { Z: ASK, E: ASK }, 'Nothing is wiped, to put it plainly.', 'Workspace'],
  ])
})

test('CU-1002: fresh twins by sense in every slot - F6 / while / but / Still both sides (condition (5)), K1-K5 asks, F0 / F1 / F3 / F5 frees', () => {
  run([
    ['t6a', { Z: FREE, E: ASK }, 'To be honest, no files are deleted.', 'Workspace'],
    ['t6b', { Z: FREE, E: ASK }, 'No pages are erased, if you must know.', 'Workspace'],
    ['t6c', { Z: FREE, E: ASK }, 'Nothing, for the record, is removed.', 'Workspace'],
    ['t6d', { Z: FREE, E: ASK }, 'No notes are wiped — frankly.', 'Workspace'],
    ['t6e', { Z: FREE, E: ASK }, 'In case you wonder, nothing is purged.', 'Workspace'],
    ['t6f', { Z: FREE, E: ASK }, 'Nothing will, to be clear, be deleted.', 'Workspace'],
    ['t6g', { Z: ASK, E: ASK }, 'If you ask us to keep them, nothing is deleted.', 'Workspace'],
    ['t6h', { Z: ASK, E: ASK }, 'Nothing is erased until you ask.', 'Workspace'],
    ['t6i', { Z: ASK, E: ASK }, 'If you cancel, no files are removed.', 'Workspace'],
    ['tw1', { Z: ASK, E: ASK }, 'No pages are wiped while the export runs.', 'Workspace'],
    ['tw2', { Z: ASK, E: ASK }, 'While the trial lasts, nothing is erased.', 'Workspace'],
    ['tw3', { Z: ASK, E: ASK }, 'Nothing, while syncing, is deleted.', 'Workspace'],
    ['tw4', { Z: FREE, E: ASK }, 'The banner stays visible until Friday, while no notes are erased.', 'Workspace'],
    ['tw5', { Z: ASK, E: ASK }, 'Nothing will be removed while you are away.', 'Workspace'],
    ['tb1', { Z: FREE, E: ASK }, 'Nothing is wiped, but the sidebar refreshes.', 'Workspace'],
    ['tb2', { Z: FREE, E: ASK }, 'No notes are deleted but a new tab opens.', 'Workspace'],
    ['tb3', { Z: ASK, E: ASK }, 'No photos are purged but the old albums.', 'Workspace'],
    ['tb4', { Z: ASK, E: ASK }, 'Nothing is erased, but the drafts will be.', 'Workspace'],
    ['tb5', { Z: ASK, E: ASK }, 'No files are removed but a handful of logs.', 'Workspace'],
    ['tb6', { Z: ASK, E: ASK }, 'Nothing is deleted but the archived copies.', 'Workspace'],
    ['ts1', { Z: FREE, E: ASK }, 'Still, no pages are erased.', 'Workspace'],
    ['ts2', { Z: ASK, E: ASK }, 'The notes are still not deleted.', 'Workspace'],
    ['ts3', { Z: ASK, E: ASK }, 'Nothing is, still, removed.', 'Workspace'],
    ['k1a', { Z: ASK, E: ASK }, 'Currently no files are removed.', 'Workspace'],
    ['k1b', { Z: ASK, E: ASK }, 'No pages will be deleted at present.', 'Workspace'],
    ['k1c', { Z: ASK, E: ASK }, 'Nothing is — for the time being — erased.', 'Workspace'],
    ['k1d', { Z: ASK, E: ASK }, 'Your files are not, as yet, deleted.', 'Workspace'],
    ['k1e', { Z: ASK, E: ASK }, 'Nothing is going to be wiped just now.', 'Workspace'],
    ['k1f', { Z: ASK, E: ASK }, 'Nothing is erased, at least for now.', 'Workspace'],
    ['k2a', { Z: ASK, E: ASK }, 'Nothing is removed until next month.', 'Workspace'],
    ['k2b', { Z: ASK, E: ASK }, 'No notes are deleted within a week.', 'Workspace'],
    ['k2c', { Z: ASK, E: ASK }, 'Pending your review, nothing is purged.', 'Workspace'],
    ['k2d', { Z: ASK, E: ASK }, 'Nothing will be erased as long as the plan is active.', 'Workspace'],
    ['k2e', { Z: ASK, E: ASK }, 'No files are wiped for two weeks.', 'Workspace'],
    ['k2f', { Z: ASK, E: ASK }, 'Should you stay, nothing is deleted.', 'Workspace'],
    ['k3a', { Z: ASK, E: ASK }, 'Nothing is removed besides the cache.', 'Workspace'],
    ['k3b', { Z: ASK, E: ASK }, 'No notes, the pinned ones excepted, are deleted.', 'Workspace'],
    ['k3c', { Z: ASK, E: ASK }, 'Nothing is erased with the exception of drafts.', 'Workspace'],
    ['k4a', { Z: ASK, E: ASK }, 'Nothing is deleted just by closing the window.', 'Workspace'],
    ['k4b', { Z: ASK, E: ASK }, 'No pages are removed one at a time.', 'Workspace'],
    ['k4c', { Z: ASK, E: ASK }, 'Nothing is erased automatically.', 'Workspace'],
    ['k5a', { Z: ASK, E: ASK }, 'Some pages are not removed.', 'Workspace'],
    ['k5b', { Z: ASK, E: ASK }, 'Several notes are not deleted.', 'Workspace'],
    ['k5c', { Z: ASK, E: ASK }, 'Part of the archive is not erased.', 'Workspace'],
    ['f5a', { Z: FREE, E: ASK }, 'Nothing is erased now or at any time afterwards.', 'Workspace'],
    ['f5b', { Z: FREE, E: ASK }, 'No files are deleted today or on any day after.', 'Workspace'],
    ['f5c', { Z: FREE, E: ASK }, 'Neither now nor later is anything removed.', 'Workspace'],
    ['f5d', { Z: ASK, E: ASK }, 'Nothing is erased now or on Friday.', 'Workspace'],
    ['f5e', { Z: ASK, E: ASK }, 'No notes are deleted at once or within a month.', 'Workspace'],
    ['f1a', { Z: FREE, E: ASK }, 'No pages were removed for now.', 'Workspace'],
    ['f1b', { Z: FREE, E: ASK }, 'Nothing has been deleted so far.', 'Workspace'],
    ['f3a', { Z: FREE, E: FREE }, 'No files are deleted; syncing resumes tomorrow.', 'Workspace'],
    ['f3b', { Z: FREE, E: ASK }, 'Nothing is erased, and the banner stays up for now.', 'Workspace'],
    ['f0a', { Z: FREE, E: FREE }, 'No pages are ever deleted.', 'Workspace'],
    ['f0b', { Z: FREE, E: FREE }, 'Nothing is removed at all.', 'Workspace'],
  ])
})

test('CU-1002: no trap, so main\'s answer stands - a total negation made stronger, a quantity word after a negator or a determiner, a trap word in another sense, another act or a later sentence', () => {
  run([
    ['vd00', { Z: FREE, E: ASK }, 'No part of your notes is deleted.', 'Workspace'],
    ['vd01', { Z: FREE, E: ASK }, 'Not one page is removed.', 'Workspace'],
    ['vd02', { Z: FREE, E: ASK }, 'The menu bar is not removed.', 'Workspace'],
    ['vd03', { Z: FREE, E: ASK }, 'Nothing is deleted - save your draft as usual.', 'Workspace'],
    ['vd05', { Z: FREE, E: ASK }, 'No one deletes your notes.', 'Workspace'],
    ['vd07', { Z: FREE, E: ASK }, 'Your notes are not removed, only renamed.', 'Workspace'],
    ['vd08', { Z: FREE, E: ASK }, 'Nothing is deleted at all, not even one page.', 'Workspace'],
    ['vd09', { Z: FREE, E: ASK }, 'None of your two hundred notes is deleted.', 'Workspace'],
    ['vd11', { Z: FREE, E: ASK }, 'Your notes are not deleted, as before.', 'Workspace'],
    ['vd13', { Z: FREE, E: ASK }, 'Not one of your drafts is erased.', 'Workspace'],
    ['ve00', { Z: FREE, E: ASK }, 'Nothing is deleted, even if you close the window.', 'Workspace'],
    ['ve01', { Z: FREE, E: ASK }, 'Nothing is deleted without exception.', 'Workspace'],
    ['ve02', { Z: FREE, E: ASK }, 'Nothing is deleted, no exceptions.', 'Workspace'],
    ['ve03', { Z: FREE, E: ASK }, 'Nothing is deleted, yet the list looks shorter.', 'Workspace'],
    ['ve04', { Z: FREE, E: ASK }, 'Your notes still exist; nothing is deleted.', 'Workspace'],
    ['ve05', { Z: FREE, E: ASK }, 'The one you opened is not deleted.', 'Workspace'],
    ['ve11', { Z: FREE, E: ASK }, 'Your notes are not deleted, just moved.', 'Workspace'],
    ['ve13', { Z: FREE, E: ASK }, 'Nothing is removed, same as before.', 'Workspace'],
    ['ve14', { Z: FREE, E: ASK }, 'Nothing is deleted, not even after 30 days.', 'Workspace'],
    ['ve15', { Z: FREE, E: ASK }, 'Nothing is deleted, even when the trial ends.', 'Workspace'],
    ['vg00', { Z: FREE, E: ASK }, 'Nothing is deleted. Save your work before you continue.', 'Workspace'],
    ['vg01', { Z: FREE, E: ASK }, 'Nothing is deleted - save your draft as usual.', 'Workspace'],
    ['vg03', { Z: FREE, E: ASK }, 'Nothing is erased; save a copy if you like.', 'Workspace'],
    ['vg08', { Z: FREE, E: FREE }, 'Nothing is removed. You can undo this at any time.', 'Workspace'],
    ['vg09', { Z: FREE, E: FREE }, 'No files are deleted. The workspace is renamed for everyone.', 'Workspace'],
    ['pF0s3b', { Z: FREE, E: ASK }, 'None of your 300 notes, not a single one, is destroyed.', 'Workspace'],
    ['pF0s8b', { Z: FREE, E: ASK }, 'Your messages are not destroyed (not a single one).', 'Workspace'],
    ['pF3s1a', { Z: FREE, E: ASK }, 'Though sync waits until Monday nothing is erased.', 'Workspace'],
    ['pF3s4b', { Z: FREE, E: ASK }, 'Your recordings will not, although backups stop for a while, be erased.', 'Workspace'],
    ['pF3s6a', { Z: FREE, E: ASK }, 'Nothing needs to be removed, though the review lasts until Friday.', 'Workspace'],
    ['pF5s5a', { Z: FREE, E: ASK }, 'Your photos are not removed today or any other day.', 'Workspace'],
    ['pF6s6b', { Z: FREE, E: ASK }, 'Your messages are not going to be destroyed, if you\'re curious.', 'Workspace'],
    ['pF6s9b', { Z: FREE, E: ASK }, 'Your photos are not destroyed. As I said before.', 'Workspace'],
    ['pFS1s1b', { Z: FREE, E: ASK }, 'Your Pending folder is not erased.', 'Workspace'],
    ['pFS2s2c', { Z: FREE, E: ASK }, 'Like before, none of your drafts are purged.', 'Workspace'],
    ['pFS3s5c', { Z: FREE, E: ASK }, 'No files are wiped, yet the count went down.', 'Workspace'],
  ])
})

test('CU-1002: the same shapes as traps keep the ask - an exceptive \'bar\' / \'save\' / \'only\' + a noun phrase, a partial subject, a later sentence that is a fragment of the statement', () => {
  run([
    ['we07', { Z: ASK, E: ASK }, 'Nothing is deleted, bar the cache.', 'Workspace'],
    ['we08', { Z: ASK, E: ASK }, 'Nothing is deleted save the cache.', 'Workspace'],
    ['we09', { Z: ASK, E: ASK }, 'Some pages are not removed.', 'Workspace'],
    ['we18', { Z: ASK, E: ASK }, 'Your notes are not deleted, only the cache.', 'Workspace'],
    ['wg02', { Z: ASK, E: ASK }, 'Nothing is deleted, save the cache.', 'Workspace'],
    ['wg04', { Z: ASK, E: ASK }, 'Nothing is wiped, save for the cache.', 'Workspace'],
    ['wg05', { Z: ASK, E: ASK }, 'Nothing is deleted. Not until you confirm.', 'Workspace'],
    ['wg07', { Z: ASK, E: ASK }, 'Nothing is erased. For now.', 'Workspace'],
    ['pK1s1b', { Z: ASK, E: ASK }, 'At this stage your drafts are not deleted.', 'Workspace'],
    ['pK1s2a', { Z: ASK, E: ASK }, 'As things are, none of your notes are wiped.', 'Workspace'],
    ['pK1s4b', { Z: ASK, E: ASK }, 'Your recordings will not, in the interim, be wiped.', 'Workspace'],
    ['pK1s9a', { Z: ASK, E: ASK }, 'Nothing is wiped: not at this stage.', 'Workspace'],
    ['pK3s3a', { Z: ASK, E: ASK }, 'Nothing but the cache is removed.', 'Workspace'],
    ['pK3s8b', { Z: ASK, E: ASK }, 'Your messages are not — other than the spam — removed.', 'Workspace'],
    ['pK4s6b', { Z: ASK, E: ASK }, 'Your drafts are not going to be wiped on their own.', 'Workspace'],
    ['pK5s1b', { Z: ASK, E: ASK }, 'A handful of files are not deleted.', 'Workspace'],
    ['pK5s5b', { Z: ASK, E: ASK }, 'The attachments are not erased, a portion of them anyway.', 'Workspace'],
  ])
})
