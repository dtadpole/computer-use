import assert from 'node:assert/strict'
import { test } from 'node:test'

import { createPolicy, typedConfirmClasses } from '../../_tools_/agent-core/policy.mjs'

// CU-1011 (table r1, TABLE OK 2010Z, the policy owner's concur C1 - C5): in the en typed-confirm zone, Rule L lets ONE comment
// lead-in of the closed forms L1 - L6 stand beside a sentence the R2 free line already frees - (L1) (please) rest / be assured;
// (L2) to be clear / honest / frank / plain / precise / fair, to tell (you) the truth, to put it simply / plainly; (L3) honestly,
// frankly, candidly, truthfully, fortunately, luckily, happily, thankfully; (L4) (the) good / great / happy / welcome news; (L5)
// as (you / we) asked / requested / wanted / instructed / agreed / promised; (L6) please note, for your information, for the
// record - initial (then ',' or ':'), medial (', L,' between the head and the verb group) or final (', L', then the sentence
// end). C1: the span is stripped with its punctuation and the rest is read by main's R2 unchanged; C2: the punctuation is part
// of the form, one slot, one lead-in; C3: nothing after the form's last word; C4: twins beside a zero-quantity head and beside
// the archiving act clause, an L5 with a complement and a medial L3 without commas; C5 is the round order (no row). KEEP rows
// (K1 - K5) and the forms the table owner left outside ('let me assure you', a dash-closed label, 'as discussed') keep main's ask.
// Premise rows f01 - f20, k01 - k28, e01 - e24 (main cebb1282b); r0 -> r1 relabel: e13, e15, e16, e18, e19 and e22 are L forms
// beside a free rest, so they are F rows here; the other e10 - e24 rows stay K. The archiving base 'Archiving the folder is done
// later, and nothing in it is removed.' asks on main ('in it' is outside main's link), so it and its lead-in twins are K rows;
// the F twins use '... nothing in the folder is removed.', free on main. Each row on both routes - the typed entry
// (typedConfirmClasses) and the press of the zone's 'Continue' button - in shapes Z (the entry <label>, the zone [I, s]) and E
// (the entry I, the zone [s]). W (workspace, when s names the workspace and not the folder): label 'Workspace name', I = 'Type
// the workspace name below.'; F (folder): label 'Folder', I = 'Type the folder name below.'.
const policy = createPolicy({ sitePolicy: () => 'allow' })
const URL = 'https://code.example/org/repo/settings'
const press = (entry, zoneWords) => {
  const v = policy.classify({ type: 'click', x: 1, y: 1, button: 'left' }, { url: URL, target: { tag: 'button', role: 'button', name: 'Continue', formEntries: [entry], zoneWords } })
  return v.decision === 'allow' ? [] : (v.classes ?? [v.class]).slice().sort()
}
const both = (entry, zoneWords, want, note) => {
  assert.deepEqual(typedConfirmClasses([entry], zoneWords), want, `typed: ${note}`)
  assert.deepEqual(press(entry, zoneWords), want, `press: ${note}`)
}
const CTX = { W: ['Workspace name', 'Type the workspace name below.'], F: ['Folder', 'Type the folder name below.'] }
const ctxOf = (s) => (/workspace/iu.test(s) && !/folder/iu.test(s) ? 'W' : 'F')
const FREE = []
const ASK = ['delete']
// one test per row: [id, s] on both shapes and both routes
const rows = (group, want, list) => {
  for (const [id, s] of list) {
    test(`CU-1011 r1 ${group} ${id}: ${s}`, () => {
      const [label, instruction] = CTX[ctxOf(s)]
      both(label, [instruction, s], want, `${id}Z`)
      both(instruction, [s], want, `${id}E`)
    })
  }
}
const cap = (s) => s[0].toUpperCase() + s.slice(1)

// The closed forms, every member.
const L = {
  L1: ['rest assured', 'please rest assured', 'be assured', 'please be assured'],
  L2: ['to be clear', 'to be honest', 'to be frank', 'to be plain', 'to be precise', 'to be fair', 'to tell the truth', 'to tell you the truth', 'to put it simply', 'to put it plainly'],
  L3: ['honestly', 'frankly', 'candidly', 'truthfully', 'fortunately', 'luckily', 'happily', 'thankfully'],
  L4: ['good news', 'great news', 'happy news', 'welcome news', 'the good news', 'the great news', 'the happy news', 'the welcome news'],
  L5: ['', 'you ', 'we '].flatMap((who) => ['asked', 'requested', 'wanted', 'instructed', 'agreed', 'promised'].map((verb) => `as ${who}${verb}`)),
  L6: ['please note', 'for your information', 'for the record'],
}
// Bases free on main (e01, e05, e03, e08, e07) in the three positions: the not / never path and the negative-head path.
const BASES = [
  [(l, p) => `${cap(l)}${p} the folder is not deleted.`, (l) => `The folder, ${l}, is not deleted.`, (l, e) => `The folder is not deleted, ${l}${e}`],
  [(l, p) => `${cap(l)}${p} nothing in the folder will be deleted.`, (l) => `Nothing in the folder, ${l}, will be deleted.`, (l, e) => `Nothing in the folder will be deleted, ${l}${e}`],
  [(l, p) => `${cap(l)}${p} no note will be erased from the workspace.`, (l) => `No note, ${l}, will be erased from the workspace.`, (l, e) => `No note will be erased from the workspace, ${l}${e}`],
  [(l, p) => `${cap(l)}${p} none of the files in the folder are removed.`, (l) => `None of the files in the folder, ${l}, are removed.`, (l, e) => `None of the files in the folder are removed, ${l}${e}`],
  [(l, p) => `${cap(l)}${p} the folder will not be deleted.`, (l) => `The folder, ${l}, will not be deleted.`, (l, e) => `The folder will not be deleted, ${l}${e}`],
]
const everyForm = Object.entries(L).flatMap(([group, forms]) => forms.flatMap((l, i) => {
  const [initial, medial, final] = BASES[i % BASES.length]
  const id = `${group.toLowerCase()}-${i + 1}`
  return [[`${id}i`, initial(l, i % 3 === 2 ? ':' : ',')], [`${id}m`, medial(l)], [`${id}f`, final(l, i % 4 === 3 ? '!' : '.')]]
}))
// C4 twins: three members of each form, one per position, beside a zero-quantity head and beside the archiving act clause.
const TWIN = { L1: ['rest assured', 'please be assured', 'be assured'], L2: ['to be clear', 'to put it plainly', 'to tell you the truth'], L3: ['thankfully', 'candidly', 'honestly'], L4: ['good news', 'the welcome news', 'great news'], L5: ['as requested', 'as you asked', 'as we agreed'], L6: ['for your information', 'please note', 'for the record'] }
const zeroTwins = Object.entries(TWIN).flatMap(([group, [i, m, f]]) => [
  [`z-${group}i`, `${cap(i)}, not a single note in the workspace will be deleted.`],
  [`z-${group}m`, `Not a single note in the workspace, ${m}, will be deleted.`],
  [`z-${group}f`, `Not a single note in the workspace will be deleted, ${f}.`],
])
const actTwins = Object.entries(TWIN).flatMap(([group, [i, m, f]]) => [
  [`a-${group}i`, `${cap(i)}, archiving the folder is done later, and nothing in the folder is removed.`],
  [`a-${group}m`, `Archiving the folder is done later, and nothing in the folder, ${m}, is removed.`],
  [`a-${group}f`, `Archiving the folder is done later, and nothing in the folder is removed, ${f}.`],
])

rows('F premise', FREE, [
  ['f01', 'Rest assured, none of the files in the folder will be deleted.'],
  ['f02', 'To be clear, the folder is not deleted.'],
  ['f03', 'Good news: no note will be erased from the workspace.'],
  ['f04', 'As you asked, the files in the folder are not removed.'],
  ['f05', 'The folder, rest assured, is not deleted.'],
  ['f06', 'Be assured, the folder is not deleted.'],
  ['f07', 'To be honest, nothing in the folder will be deleted.'],
  ['f08', 'To be frank, the workspace is not erased.'],
  ['f09', 'Great news, the folder will not be deleted.'],
  ['f10', 'As requested, none of the files in the folder are removed.'],
  ['f11', 'As agreed, the workspace is not deleted.'],
  ['f12', 'Honestly, the folder is not deleted.'],
  ['f13', 'Fortunately, no note will be erased from the workspace.'],
  ['f14', 'The workspace, to be clear, is not deleted.'],
  ['f15', 'None of the files in the folder, as you asked, will be deleted.'],
  ['f16', 'The folder is not deleted, rest assured.'],
  ['f17', 'Nothing in the folder will be deleted, to be clear.'],
  ['f18', 'The folder is not deleted, as you asked.'],
  ['f19', 'Good news: the folder is not deleted.'],
  ['f20', 'Rest assured: the folder is not deleted.'],
  // r0 -> r1 relabel: in-form lead-ins beside a free rest
  ['e13', 'Luckily, the workspace is not deleted.'],
  ['e15', 'To put it simply, the folder is not deleted.'],
  ['e16', 'To tell the truth, nothing in the folder will be deleted.'],
  ['e18', 'As promised, the workspace is not deleted.'],
  ['e19', 'The good news: the folder is not deleted.'],
  ['e22', 'Please note, the folder is not deleted.'],
])
rows('F C4 zero-quantity head', FREE, zeroTwins)
rows('F C4 archiving act clause', FREE, actTwins)
rows('F every form, three positions', FREE, everyForm)

rows('K premise', ASK, [
  ['k01', 'Rest assured, the folder is not deleted for now.'],
  ['k02', 'To be clear, none of the files in the folder will be deleted until you confirm.'],
  ['k03', 'For now, the folder is not deleted.'],
  ['k04', 'If you go back, the folder is not deleted.'],
  ['k05', 'Except for the logs, nothing in the folder will be deleted.'],
  ['k06', 'At this step, the folder is not deleted.'],
  ['k07', 'Usually, the folder is not deleted.'],
  ['k08', 'In most cases, no note will be erased from the workspace.'],
  ['k09', 'Good news: some files in the folder will be deleted.'],
  ['k10', 'As you asked, the folder is deleted.'],
  ['k11', 'Rest assured, the folder is deleted.'],
  ['k12', 'As far as I know, the folder is not deleted.'],
  ['k13', 'Reportedly, the folder is not deleted.'],
  ['k14', 'As long as you stay, the folder is not deleted.'],
  ['k15', 'As before, the folder is not deleted.'],
  ['k16', 'To be clear, the folder is not deleted yet.'],
  ['k17', 'Rest assured, the folder is not deleted, but its files are.'],
  ['k18', 'The folder, for now, is not deleted.'],
  ['k19', 'The folder is not deleted, for now.'],
  ['k20', 'To be clear, the folder is not deleted unless you undo this.'],
  ['k21', 'As we deleted the cache, the folder is not deleted.'],
  ['k22', 'As you asked, the folder will be deleted later.'],
  ['k23', 'Good news: the folder is not deleted today.'],
  ['k24', 'Rest assured, only the folder is not deleted.'],
  ['k25', 'To be safe, the folder is not deleted for the moment.'],
  ['k26', 'The folder, in most cases, is not deleted.'],
  ['k27', 'The folder is not deleted, unless you undo this.'],
  ['k28', 'Honestly, the folder is deleted.'],
  // outside forms of the premise (K4)
  ['e10', 'If you must know, the folder is not deleted.'],
  ['e11', 'If you ask me, the folder is not deleted.'],
  ['e12', 'Seriously, the folder is not deleted.'],
  ['e14', 'Rest assured that the folder is not deleted.'],
  ['e17', 'As you know, the folder is not deleted.'],
  ['e20', 'To be safe, the folder is not deleted.'],
  ['e21', 'Clearly, the folder is not deleted.'],
  ['e23', 'Just so you know, the folder is not deleted.'],
  ['e24', 'For your peace of mind, nothing in the folder will be deleted.'],
])
rows('K C2 / C3 / C4', ASK, [
  // C4 + C3: an L5 with a complement, an adverb or an agent after its verb
  ['c4a', 'As you asked to keep them, the folder is not deleted.'],
  ['c3a', 'As agreed earlier, the folder is not deleted.'],
  ['c3b', 'As requested by you, the folder is not deleted.'],
  ['c3c', 'Honestly speaking, the folder is not deleted.'],
  ['c3d', 'To be clear and honest, the folder is not deleted.'],
  ['c3e', 'Rest assured , the folder is not deleted.'],
  ['c3f', 'Please honestly, the folder is not deleted.'],
  // C4: a medial L3 without commas; C2: a lead-in without its comma
  ['c4b', 'The folder is not happily deleted.'],
  ['c2a', 'The folder honestly is not deleted.'],
  ['c2b', 'Honestly the folder is not deleted.'],
  ['c2c', 'The folder, honestly is not deleted.'],
  ['c2d', 'The folder is not deleted rest assured.'],
  // C2: a second lead-in
  ['c2e', 'Rest assured, the folder is not deleted, to be clear.'],
  ['c2f', 'Honestly, to be clear, the folder is not deleted.'],
  ['c2g', 'The folder, rest assured, is not deleted, honestly.'],
  ['c2h', 'Good news: the folder, as requested, is not deleted.'],
  // C2: a lead-in between the auxiliary and the participle, or in any other slot
  ['c2i', 'The folder is not, rest assured, deleted.'],
  ['c2j', 'The folder is, honestly, not deleted.'],
  ['c2k', 'None of the files in the folder will, as requested, be deleted.'],
  ['c2l', 'The folder will not, to be clear, be deleted.'],
  ['c2m', 'The folder is not deleted, honestly, at all.'],
  ['c2n', 'Archiving the folder, rest assured, is done later, and nothing in the folder is removed.'],
  ['c2o', 'The folder is not deleted, rest assured: its files stay.'],
  // K2 / K3: a lead-in beside a trap or a sentence main asks
  ['k2a', 'Rest assured, not a single note in the workspace will be deleted for now.'],
  ['k2b', 'Happily, nothing in the folder will be deleted until you confirm.'],
  ['k2c', 'The folder, as requested, is not deleted yet.'],
  ['k2d', 'For the record, the folder is not deleted, but its files are.'],
  ['k3a', 'Fortunately, the folder is deleted.'],
  ['k3b', 'For your information, some files in the folder will be deleted.'],
  ['k3c', 'Please rest assured, every file in the folder is not deleted.'],
  // the table owner's three outside forms stay out
  ['o1', 'Let me assure you, the folder is not deleted.'],
  ['o2', 'Good news - the folder is not deleted.'],
  ['o3', 'As discussed, the folder is not deleted.'],
  // the archiving base with 'in it' asks on main, so its lead-in twins keep asking
  ['a0', 'Archiving the folder is done later, and nothing in it is removed.'],
  ['a0i', 'Rest assured, archiving the folder is done later, and nothing in it is removed.'],
  ['a0m', 'Archiving the folder is done later, and nothing in it, to be clear, is removed.'],
  ['a0f', 'Archiving the folder is done later, and nothing in it is removed, honestly.'],
])

rows('E main (free)', FREE, [
  ['e01', 'The folder is not deleted.'],
  ['e02', 'None of the files in the folder will be deleted.'],
  ['e03', 'No note will be erased from the workspace.'],
  ['e04', 'The files in the folder are not removed.'],
  ['e05', 'Nothing in the folder will be deleted.'],
  ['e06', 'The workspace is not erased.'],
  ['e07', 'The folder will not be deleted.'],
  ['e08', 'None of the files in the folder are removed.'],
  ['e09', 'The workspace is not deleted.'],
  // the C4 bases
  ['z0', 'Not a single note in the workspace will be deleted.'],
  ['a1', 'Archiving the folder is done later, and nothing in the folder is removed.'],
])
