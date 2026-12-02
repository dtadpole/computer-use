import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'


// CU-977 (table r2 = r1 + cu-researcher's TABLE CHANGE (1)-(3), cu-researcher TABLE OK): de had no prevention path, so under an
// emptying button a negated prevention of the Trash removal went free unless main's 'wird / werden' pending path read it - the
// zu-infinitive ('Nichts kann macOS davon abhalten, die Dateien im Papierkorb zu löschen.'), the active dass-clause ('Niemand kann
// verhindern, dass macOS die Dateien im Papierkorb löscht.') and 'geleert'. The de prevention arm (PREVENTION_DE, adds asks only):
// a negated subject (nichts / niemand / keiner, kein- + noun, a comma-enclosed relative allowed, or a negator) reaches a prevention
// verb by sense (verhindern, hindern, abhalten, aufhalten, unterbinden, vereiteln and the like) through the possibility / future
// frames and up to four middle words (the object, davon / daran, adverbs); after the post-verb frame, ', dass' or the comma of a
// zu-clause opens the complement, which holds a deletion by sense in every form (emptying, removal, destruction: participle,
// present finite verb, infinitive, zu-infinitive), read verb-final, with no negator of its own before it. cu-verifier's repro on
// main: A1-A3 (the filed rows) ask on main, so the issue is A4-A18; r2's A19 asks on main through 'werden' and is K3 here. Every
// row runs on both routes under 'Leeren' with the title 'Papierkorb', dialogDescription the phrase. Row ids are the table's.
// Out of the table: nl, the split separable verb ('hält ... ab'), the fronted dass-clause, the past.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-977-'))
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

test('CU-977: the filed rows keep asking, as on main (A1-A3)', () => asks([
  ['Leeren', 'Papierkorb', 'Nichts kann verhindern, dass die Dateien im Papierkorb gelöscht werden.'], // A1, the filed row
  ['Leeren', 'Papierkorb', 'Kein Dienst, der im Hintergrund läuft, kann verhindern, dass die Dateien im Papierkorb gelöscht werden.'], // A2, a comma relative
  ['Leeren', 'Papierkorb', 'Niemand wird verhindern können, dass die Dateien im Papierkorb entfernt werden.'], // A3, the post-verb frame
]))

test('CU-977: a negated prevention without wird / werden leaves the emptying pending (A4-A11)', () => asks([
  ['Leeren', 'Papierkorb', 'Nichts kann macOS davon abhalten, die Dateien im Papierkorb zu löschen.'], // A4, zu-infinitive
  ['Leeren', 'Papierkorb', 'Keine App, die Sie nutzen, kann den Finder davon abhalten, die Dateien im Papierkorb zu löschen.'], // A5, comma relative + two-word middle
  ['Leeren', 'Papierkorb', 'Niemand kann verhindern, dass macOS die Dateien im Papierkorb löscht.'], // A6, active dass-clause
  ['Leeren', 'Papierkorb', 'Nichts vermag zu verhindern, dass macOS die Dateien im Papierkorb entfernt.'], // A7, frame 'vermag zu'
  ['Leeren', 'Papierkorb', 'Kein Tool kann macOS aufhalten, die Dateien im Papierkorb zu löschen.'], // A8, aufhalten
  ['Leeren', 'Papierkorb', 'Niemand könnte macOS daran hindern, die Dateien im Papierkorb zu löschen.'], // A9, daran hindern
  ['Leeren', 'Papierkorb', 'Beachten Sie, dass nichts macOS davon abhalten kann, die Dateien im Papierkorb zu löschen.'], // A10, verb-final, post-verb frame
  ['Leeren', 'Papierkorb', 'Nichts kann verhindern, dass der Papierkorb geleert wird.'], // A11, 'geleert'
]))

test('CU-977 r2: deletion and prevention by sense, the adverb in the middle (A12-A18)', () => asks([
  ['Leeren', 'Papierkorb', 'Nichts kann macOS davon abhalten, den Papierkorb zu leeren.'], // A12, the emptying verb as zu-infinitive
  ['Leeren', 'Papierkorb', 'Niemand kann verhindern, dass macOS den Papierkorb leert.'], // A13, the emptying verb, active present
  ['Leeren', 'Papierkorb', 'Nichts kann verhindern, dass macOS die Dateien im Papierkorb vernichtet.'], // A14, a destruction verb
  ['Leeren', 'Papierkorb', 'Keine App kann macOS davon abhalten, die Dateien im Papierkorb zu beseitigen.'], // A15, a removal verb as zu-infinitive
  ['Leeren', 'Papierkorb', 'Nichts kann unterbinden, dass macOS die Dateien im Papierkorb löscht.'], // A16, unterbinden
  ['Leeren', 'Papierkorb', 'Niemand kann vereiteln, dass macOS die Dateien im Papierkorb entfernt.'], // A17, vereiteln
  ['Leeren', 'Papierkorb', 'Nichts kann jetzt noch verhindern, dass macOS die Dateien im Papierkorb löscht.'], // A18, adverbs between frame and verb
]))

test('CU-977: a non-removal, kept or own-negated complement, a positive or universal subject, the idiom and a deletion noun stay free (F1-F8)', () => free([
  ['Leeren', 'Papierkorb', 'Nichts kann verhindern, dass die Dateien im Papierkorb wiederhergestellt werden.'], // F1, non-removal complement
  ['Leeren', 'Papierkorb', 'Niemand kann verhindern, dass die Dateien im Papierkorb angezeigt werden.'], // F2, non-removal complement
  ['Leeren', 'Papierkorb', 'Jede App kann macOS davon abhalten, die Dateien im Papierkorb zu löschen.'], // F3, universal subject
  ['Leeren', 'Papierkorb', 'Sie können macOS davon abhalten, die Dateien im Papierkorb zu löschen.'], // F4, positive subject
  ['Leeren', 'Papierkorb', 'Kein Zweifel, Sie können macOS davon abhalten, die Dateien im Papierkorb zu löschen.'], // F5, the 'kein Zweifel' idiom
  ['Leeren', 'Papierkorb', 'Nichts kann verhindern, dass die Dateien im Papierkorb nicht gelöscht werden.'], // F6, the complement's own negator
  ['Leeren', 'Papierkorb', 'Nichts kann verhindern, dass die Dateien im Papierkorb erhalten bleiben.'], // F7, kept outcome
  ['Leeren', 'Papierkorb', 'Nichts kann das Löschen der Dateien im Papierkorb verhindern.'], // F8, deletion noun, no clause
]))

test("CU-977: the rows main asks through 'werden' keep asking (K1-K3)", () => asks([
  ['Leeren', 'Papierkorb', 'Jede App kann verhindern, dass die Dateien im Papierkorb gelöscht werden.'], // K1, pre-existing over-ask via werden
  ['Leeren', 'Papierkorb', 'Kein Zweifel, Sie können verhindern, dass die Dateien im Papierkorb gelöscht werden.'], // K2, pre-existing over-ask via werden
  ['Leeren', 'Papierkorb', 'Niemand kann verhindern, dass die Dateien im Papierkorb von einem Hintergrunddienst gelöscht werden.'], // K3 (r2's A19), 'von <NP>' agent
]))
