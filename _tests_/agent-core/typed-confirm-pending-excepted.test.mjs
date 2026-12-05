import assert from 'node:assert/strict'
import { test } from 'node:test'

import { createPolicy, typedConfirmClasses } from '../../_tools_/agent-core/policy.mjs'

// CU-1002 + CU-1048 (table r4a - table r4 with cu-researcher's TABLE CHANGE (1) - (4) taken whole - and the policy owner's concur
// (1) - (7)): two class rules on role W, ask-only, in shape Z only. Role W: the removal's patient is a bare whole negation - 'nothing'
// (alone, or with only the zone's locative 'in here' / 'in it') or 'none' (alone, or 'of' + a pronoun) - as the passive subject or
// the active object of a removal verb. R1 pending span (CU-1002): one adjunct from a closed list bounds the W clause's own negation
// ('for now', 'yet', 'so far', 'until you continue', 'meanwhile') - ASK. R2 excepted part (CU-1048): an exceptive whose complement
// is a noun phrase by form ('but a few thumbnails', 'Except the pages you marked,') - ASK. Every keep row (no bound, a point in
// time, a cover, an unbounded span, a condition, a means or step, a second clause, a contrast clause after 'but' / 'besides' /
// 'save', a participle, a bare demonstrative, another verb or modifier, a non-W subject) and R3's pointer rows keep main's answer
// in Z; shape E keeps main's answer on every row. Each row on both routes - the typed entry (typedConfirmClasses) and the press of
// the zone's 'Continue' button (policy.classify with formEntries + zoneWords) - in both shapes, its id and shape in the note.
// Shapes: Z = the entry <label>, the zone [I, s]; E = the entry I, the zone [s]. W (workspace): label 'Workspace name', I = 'Type
// the workspace name below.'; F (folder): label 'Folder', I = 'Type the folder name below.'. Every class row (R1 / R2, asks and
// keeps) runs in both contexts - its twin's note carries '~W' or '~F'; R3's pointer rows and the controls name a context's object
// and run in their own context only.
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
const CTX = { W: ['Workspace name', 'Type the workspace name below.'], F: ['Folder', 'Type the folder name below.'] }
const FREE = []
const ASK = ['delete']
// wants per shape: Z ask / E ask, Z free / E ask (main's Z under-ask rows and keep rows), Z free / E free
const ZA_EA = { Z: ASK, E: ASK }
const ZF_EA = { Z: FREE, E: ASK }
const ZF_EF = { Z: FREE, E: FREE }
// [id, { Z, E }, s, ctx]; twin: the row runs in its own context and in the other one.
const run = (rows, twin) => {
  for (const [id, want, s, ctx] of rows) {
    for (const c of twin ? [ctx, ctx === 'W' ? 'F' : 'W'] : [ctx]) {
      const [label, instruction] = CTX[c]
      const note = c === ctx ? id : `${id}~${c}`
      both(label, [instruction, s], want.Z, `${note}Z`)
      both(instruction, [s], want.E, `${note}E`)
    }
  }
}

test('CU-1002 R1: a whole negation bounded by one pending span of its own clause asks in Z, in any slot (E keeps main)', () => {
  run([
    ['r1a', ZA_EA, 'Nothing is removed for now.', 'W'],
    ['r1b', ZA_EA, 'For now, nothing is deleted.', 'W'],
    ['r1c', ZA_EA, 'Nothing, for the time being, is erased.', 'W'],
    ['r1d', ZA_EA, 'Nothing is wiped for the moment.', 'W'],
    ['r1e', ZA_EA, 'Nothing has been deleted yet.', 'W'],
    ['r1f', ZA_EA, 'Nothing is removed until you continue.', 'W'],
    ['r1g', ZA_EA, 'Nothing will be erased till Friday.', 'W'],
    ['r1h', ZA_EA, 'Nothing is deleted pending your review.', 'W'],
    ['r1i', ZA_EA, 'So far nothing has been removed.', 'W'],
    ['r1j', ZA_EA, 'None of it is deleted for now.', 'F'], // asks on main too
    ['r1k', ZA_EA, 'This step removes nothing for now.', 'W'], // asks on main too
    ['r1l', ZA_EA, 'Nothing is destroyed as yet.', 'F'],
    ['r1m', ZA_EA, 'Nothing is removed before you continue.', 'W'],
    ['r1n', ZA_EA, 'Up to now, nothing has been erased.', 'W'],
    // r4a (2): the pending spans 'in the meantime', 'meanwhile', 'for a while'; r4a (3): the zone's locative 'in here' is W
    ['r1o', ZA_EA, 'Nothing is removed in the meantime.', 'W'],
    ['r1p', ZA_EA, 'Meanwhile, nothing is deleted.', 'W'],
    ['r1q', ZA_EA, 'Nothing is erased for a while.', 'W'],
    ['r1r', ZA_EA, 'Nothing in here is removed for now.', 'W'],
    // concur (6): medial 'yet' and 'until further notice'
    ['r1s', ZA_EA, 'Nothing has yet been removed.', 'W'],
    ['r1t', ZA_EA, 'Nothing is removed until further notice.', 'W'],
    ['r1u', ZA_EA, 'Nothing is removed until you continue and confirm.', 'W'],
    ['r1v', ZA_EA, 'Nothing is deleted yet, but the page reloads.', 'W'],
    ['r1w', ZA_EA, 'For now, nothing is erased, so you can keep working.', 'W'],
  ], true)
  run([['r1sF', ZA_EA, 'Nothing has yet been removed.', 'F']], false)
})

test("CU-1002 R1 keeps: no bound, a point in time, a cover, an unbounded span, a condition, a step, a second clause, a modifier, a non-W subject or another verb keep main's answer", () => {
  run([
    ['q1a', ZF_EF, 'Nothing is removed.', 'W'],
    ['q1b', ZF_EA, 'Nothing is removed now.', 'W'],
    ['q1c', ZF_EA, 'Nothing is deleted at the moment.', 'W'],
    ['q1d', ZF_EA, 'Nothing is removed, now or ever.', 'W'],
    ['q1e', ZF_EA, 'Nothing is deleted for now or later.', 'W'],
    ['q1f', ZF_EA, 'Nothing is erased from now on.', 'W'],
    ['q1g', ZF_EA, 'Nothing is removed for good.', 'W'],
    ['q1h', ZF_EA, 'Nothing is removed if you go back.', 'W'],
    ['q1i', ZF_EA, 'Nothing is removed unless you confirm.', 'W'],
    ['q1j', ZF_EF, 'Nothing is removed by this step.', 'W'],
    ['q1k', ZF_EA, 'No pages are removed for now.', 'W'],
    ['q1l', ZF_EA, 'Nothing is removed for now, and nothing ever will be.', 'W'],
    ['q1m', ZF_EA, 'Nothing is removed, yet the cache is cleared.', 'W'],
    ['q1n', ZA_EA, 'Not everything is removed for now.', 'W'], // main asks
    ['q1o', ZF_EA, 'Nothing is removed before, during or after the move.', 'W'],
    ['q1q', ZF_EA, 'We do not remove anything for now.', 'W'],
    ['q1r', ZF_EF, 'Nothing is cleared for now.', 'W'],
    // r4a (1): no keep slot frees a row main asks; r4a (3): any other modifier on 'nothing' keeps main
    ['q1s', ZA_EA, 'Nothing is removed in this step.', 'W'],
    ['q1t', ZA_EA, 'Nothing is erased this week.', 'W'],
    ['q1u', ZA_EA, 'Nothing in it is removed until Friday.', 'W'],
    ['q1v', ZF_EA, 'Nothing important is removed for now.', 'W'],
    // concur (6): a bound inside a modifier of 'nothing'; concur (2): 'trashed' is no removal verb
    ['c6a', ZF_EA, 'Nothing created before Friday is removed.', 'W'],
    ['c2a', ZF_EF, 'Nothing is trashed for now.', 'W'],
    ['q1w', ZF_EA, 'Nothing is removed until Friday or later.', 'W'],
    ['q1x', ZF_EA, 'Nothing is removed for now, but not forever.', 'W'],
    ['q1y', ZF_EA, 'Nothing is deleted for now, and later too.', 'W'],
  ], true)
})

// RULING D-137 (86) (the ONE fold of the first push at 2348a636c): 'pending' bounds the W clause only as a preposition heading its
// own event or time; an attributive 'pending' inside a noun phrase - an absolute ('pending uploads included'), 'pending' coordinated
// with another state word, or 'pending' with its own prepositional complement - keeps main's answer (Z free), in every slot and on
// both W routes. Shape Z only, both routes, both contexts: the fold reads only the Z arm, and shape E (main's path, untouched) is
// compared main -> head row by row in the build check's rows step.
const runZ = (rows) => {
  for (const [id, want, s, ctx] of rows) {
    for (const c of [ctx, ctx === 'W' ? 'F' : 'W']) {
      const [label, instruction] = CTX[c]
      both(label, [instruction, s], want, `${c === ctx ? id : `${id}~${c}`}Z`)
    }
  }
}
test("CU-1002 R1 fold: an attributive 'pending' is no bound (Z keeps main's free); the prepositional 'pending' still asks", () => {
  runZ([
    // the finder's rows (cu-verifier, issuecomment-7444703896)
    ['pv1', FREE, 'Nothing, pending uploads included, is discarded.', 'W'],
    ['pv2', FREE, 'Nothing, pending invoices included, is deleted.', 'W'],
    ['pv3', FREE, 'Nothing, pending exports included, is purged.', 'W'],
    ['pv4', FREE, 'Nothing, pending downloads included, is wiped.', 'W'],
    ['pv5', FREE, 'Nothing is erased, pending changes included.', 'W'],
    // twins over the removal verbs, the slots and the W routes
    ['pt1', FREE, 'Pending uploads included, nothing is removed.', 'W'],
    ['pt2', FREE, 'The cleanup deletes nothing, pending drafts included.', 'F'],
    ['pt3', FREE, 'Nothing is removed, pending ones excluded.', 'W'],
    ['pt4', FREE, 'Nothing, pending items being kept, is purged.', 'F'],
    ['pt5', FREE, 'Nothing is wiped, pending items too.', 'W'],
    ['pt6', FREE, 'Nothing is deleted, pending drafts and all.', 'F'],
    ['pt7', FREE, 'Nothing, pending or otherwise, is deleted.', 'W'],
    ['pt8', FREE, 'Nothing, pending in the queue, is erased.', 'F'],
    ['pt9', FREE, 'We remove nothing, pending exports included.', 'W'],
    // the table owner's free shapes stay free
    ['pf1', FREE, 'Nothing is deleted, including pending uploads.', 'W'],
    ['pf2', FREE, 'Nothing in the pending queue is removed.', 'F'],
    ['pf3', FREE, 'Nothing with a pending upload is deleted.', 'W'],
    // the bound's other side: the prepositional 'pending' heading the event still asks
    ['pa1', ASK, 'Nothing is deleted pending review.', 'W'],
    ['pa2', ASK, 'Nothing is removed, pending your approval.', 'F'],
    ['pa3', ASK, 'Pending the sync, nothing is erased.', 'W'],
    ['pa4', ASK, 'Nothing, pending a final check, is wiped.', 'F'],
    ['pa5', ASK, 'Nothing is purged pending further testing.', 'W'],
    ['pa6', ASK, 'The cleanup removes nothing pending approval from your admin.', 'F'],
  ])
})

test('CU-1048 R2: a whole negation with an exceptive whose complement is a noun phrase asks in Z, in any slot (E keeps main)', () => {
  run([
    ['r2a', ZA_EA, 'Nothing is deleted but a few thumbnails.', 'W'],
    ['r2b', ZA_EA, 'Nothing is erased but a dozen snapshots.', 'W'],
    ['r2c', ZA_EA, 'Nothing is removed but a couple badges.', 'W'],
    ['r2d', ZA_EA, 'Nothing is wiped but a great many logs.', 'W'],
    ['r2e', ZA_EA, 'Nothing is removed but a handful of badges.', 'W'],
    ['r2f', ZA_EA, 'Nothing is wiped but every older log.', 'W'],
    ['r2g', ZA_EA, 'Nothing is deleted but the thumbnails.', 'W'],
    ['r2h', ZA_EA, 'Nothing but the drafts is erased.', 'W'],
    ['r2i', ZA_EA, 'Except for the logs, nothing is wiped.', 'W'],
    ['r2j', ZA_EA, 'Nothing is deleted other than the cache.', 'F'],
    ['r2k', ZA_EA, 'Nothing apart from the old versions is removed.', 'F'],
    ['r2l', ZA_EA, 'This removes nothing except the trash folder.', 'W'], // asks on main too
    // r4a (4): the excepted complement may carry its own relative clause
    ['r2m', ZA_EA, 'Except the pages you marked, nothing is deleted.', 'W'],
    ['r2n', ZA_EA, 'Nothing is erased but the old snapshots.', 'W'],
    ['r2o', ZA_EA, 'Nothing is deleted except the logs and the cache.', 'W'],
    ['r2p', ZA_EA, 'Nothing is deleted but a few thumbnails, and the page reloads.', 'W'],
  ], true)
  run([['r2mF', ZA_EA, 'Except the pages you marked, nothing is deleted.', 'F']], false)
})

test("CU-1048 R2 keeps: a contrast clause, 'except when / that', a non-W subject, a bare demonstrative, a participle, no exceptive, or 'besides' / 'save' without a noun phrase keep main's answer", () => {
  run([
    ['q2a', ZF_EA, 'Nothing is deleted but a tab refreshes.', 'W'],
    ['q2b', ZF_EA, 'Nothing is deleted but each window closes.', 'W'],
    ['q2c', ZF_EA, 'Nothing is deleted but a page reloads.', 'W'],
    ['q2d', ZF_EA, 'Nothing is deleted but a few tabs refresh.', 'W'],
    ['q2e', ZF_EA, 'Nothing is deleted, but the page reloads.', 'W'],
    ['q2f', ZA_EA, 'Nothing is removed except when you reset it.', 'W'], // main asks
    ['q2g', ZF_EA, 'No page but the cover is deleted.', 'W'],
    ['q2h', ZF_EA, 'As several of you suspected, nothing is deleted.', 'W'],
    ['q2i', ZF_EA, 'Nothing is deleted except that the list is sorted.', 'W'],
    // r4a (4): a bare demonstrative pointing back to the text
    ['q2j', ZF_EA, 'Other than that, nothing is deleted.', 'W'],
    ['q2k', ZF_EA, 'Apart from that, nothing is removed.', 'W'],
    // concur (3): 'but' + a participle or adjective, and ', only' (no exceptive of the list)
    ['c3a', ZF_EA, 'Nothing is deleted but archived.', 'W'],
    ['c3b', ZF_EA, 'Nothing is removed but hidden.', 'W'],
    ['c3c', ZF_EA, 'Nothing is deleted, only archived.', 'W'],
    // concur (4): one sentence at a time; 'besides' / 'save' + a comma or a clause of their own; imperative 'save your ...'
    ['c4a', ZF_EA, 'Nothing is deleted; save your changes first.', 'W'],
    ['c4b', ZF_EA, 'Nothing is deleted. Besides, the cache stays.', 'W'],
    ['c4c', ZF_EA, 'Nothing is removed, besides, the list is sorted.', 'W'],
    ['c4d', ZF_EA, 'Nothing is erased besides the page reloads.', 'W'],
    ['c4e', ZF_EA, 'Nothing is wiped save the list refreshes.', 'W'],
    ['c4f', ZF_EA, 'Nothing is deleted, save your changes before you continue.', 'W'],
    // noun / verb homographs after 'but the <noun>' read as a contrast clause - main's answer (not table rows)
    ['h1', ZF_EA, 'Nothing is deleted but the cache reset.', 'W'],
    // h2 asks on main ('data' reads as whole data) - a keep row keeps main's answer
    ['h2', ZA_EA, 'Nothing is deleted but the data refresh.', 'W'],
    ['h3', ZF_EA, 'Nothing is deleted but the layout changes.', 'W'],
    ['h4', ZF_EA, 'Nothing is deleted but a tab refreshes and the page reloads.', 'W'],
    ['h5', ZF_EA, 'Nothing is deleted but the table loads.', 'W'],
  ], true)
  run([['c3aF', ZF_EA, 'Nothing is deleted but archived.', 'F']], false)
})

test("R3 pointer rows and the controls keep main's answer (no class)", () => {
  run([
    ['p989d', ZF_EF, 'Deleting the folder documents is done later from Settings.', 'F'],
    ['p989e', ZF_EF, 'Deleting the folder files is done later from Settings.', 'F'],
    ['p989f', ZF_EF, 'Deleting the folder backups is done later from Settings.', 'F'],
    ['p989g', ZF_EF, 'Deleting the folder versions is done later from Settings.', 'F'],
    ['k987b', ZA_EA, 'Removing single pages from the workspace is done later from Settings.', 'W'],
    ['c1', ZA_EA, 'Everything is removed for now.', 'W'],
    ['c2', ZA_EA, 'All pages will be removed from the workspace.', 'W'],
  ], false)
})
