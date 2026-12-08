// CU-928 r1a (table rows-r1a.tsv, TABLE OK 2327Z 7 Dec): a de / nl active pending emptying of the Trash asks under a Trash dialog
// with an emptying button - the pending frame (werden; zullen, gaan; sollen, müssen; moeten; möchten, wollen; willen; dass / dat;
// um-zu / om-te) with the Trash noun phrase as the object of the clause-final emptying verb, adverbs between; negated brackets,
// negative subjects, ohne / zonder, possibility modals, würde / zou, the past, the status and non-trash objects stay at their answer.
// Every row on both routes. Rows wanting main's answer are pinned from reading, to be checked against the cu-verifier repro.
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-928-'))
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

const ROWS = [
  ['928-A01', 'Entleeren', 'Papierkorb', 'Sie wird den Papierkorb vollständig leeren.', 'ask'], // A: the issue row; no de active-emptying reader, no echo
  ['928-A02', 'Entleeren', 'Papierkorb', 'Die Wartung wird die Fotos nicht anrühren; jedoch wird sie den Papierkorb vollständig leeren.', 'ask'], // A: the issue row; cut clause
  ['928-A03', 'Entleeren', 'Papierkorb', 'Sie wird den Papierkorb leeren.', 'ask'], // A: adverb-free: same cause
  ['928-A04', 'Entleeren', 'Papierkorb', 'Er wird den Papierkorb ohne Rückfrage leeren.', 'ask'], // A: PP adverbial
  ['928-A05', 'Leeren', 'Papierkorb', 'Die Wartung wird die Fotos nicht anrühren; jedoch wird sie den Papierkorb vollständig leeren.', 'ask'], // A: Leeren: whole-sentence slot anchored, cut fails
  ['928-A06', 'Entleeren', 'Papierkorb', 'Bitte beachten Sie, dass macOS den Papierkorb gleich vollständig leeren wird.', 'ask'], // A: dass + future, two adverbs
  ['928-A07', 'Entleeren', 'Papierkorb', 'Die Aufräumhilfe soll den Papierkorb heute Nacht vollständig leeren.', 'ask'], // A: soll (Q1)
  ['928-A08', 'Entleeren', 'Papierkorb', 'Die Bereinigungsaufgaben werden den Papierkorb endgültig ausleeren.', 'ask'], // A: werden plural, ausleeren
  ['928-A09', 'Entleeren', 'Papierkorb', 'Die App startet gleich, um den Papierkorb vollständig zu leeren.', 'ask'], // A: um ... zu
  ['928-A10', 'Entleeren', 'Papierkorb', 'Die Fotos bleiben erhalten, aber der Assistent wird den Papierkorb in einem Durchgang leeren.', 'ask'], // A: no negator before ', aber', so no cut: a whole-sentence row (TC (4))
  ['928-A11', 'Entleeren', 'Papierkorb', 'Die Wartung muss den Papierkorb sofort vollständig leeren.', 'ask'], // A: muss (Q1)
  ['928-A12', 'Leegmaken', 'Prullenmand', "Het onderhoud zal de foto's niet aanraken; echter, het zal de prullenmand volledig legen.", 'ask'], // A: the issue row; adjacency phrase broken
  ['928-A13', 'Leegmaken', 'Prullenmand', "Het onderhoud zal de foto's niet aanraken, maar het zal de prullenmand volledig legen.", 'ask'], // A: the issue row with ', maar'
  ['928-A14', 'Leegmaken', 'Prullenmand', "Het onderhoud zal de foto's niet aanraken; echter, het zal de prullenmand in één keer legen.", 'ask'], // A: PP adverbial
  ['928-A15', 'Leegmaken', 'Prullenmand', "Het onderhoud zal de foto's niet aanraken, maar het gaat de prullenmand volledig legen.", 'ask'], // A: gaat
  ['928-A16', 'Leegmaken', 'Prullenmand', 'Het onderhoud zal daarna de prullenmand zonder bevestiging volledig legen.', 'ask'], // A: five lead words
  ['928-A17', 'Leegmaken', 'Prullenmand', 'Het onderhoud start straks om de prullenmand volledig te legen.', 'ask'], // A: om ... te
  ['928-A18', 'Leegmaken', 'Prullenmand', 'U bevestigt dat het systeem de prullenmand volledig zal legen.', 'ask'], // A: dat clause
  ['928-A19', 'Leegmaken', 'Prullenmand', "Het onderhoud zal de foto's niet aanraken; echter, het zal de prullenmand volledig leegmaken.", 'ask'], // A: leegmaken in the cut
  ['928-A20', 'Leegmaken', 'Prullenmand', 'De opschoontaken zullen de prullenmand vannacht helemaal leeghalen.', 'ask'], // K: zullen plural, leeghalen (TC (1): asks on main by the nl slot)
  ['928-K01', 'Entleeren', 'Papierkorb', 'Sie wird den Papierkorb vollständig entleeren.', 'ask'], // K: echo + whole-sentence slot
  ['928-K02', 'Leeren', 'Papierkorb', 'Sie wird den Papierkorb vollständig leeren.', 'ask'], // K: echo + whole-sentence slot
  ['928-K03', 'Leegmaken', 'Prullenmand', 'Het zal de prullenmand volledig legen.', 'ask'], // K: echo + whole-sentence slot
  ['928-K04', 'Leegmaken', 'Prullenmand', "Het onderhoud zal de foto's niet aanraken; echter, het zal de prullenmand legen.", 'ask'], // K: adjacency phrase
  ['928-F01', 'Entleeren', 'Papierkorb', 'Sie wird den Papierkorb nicht vollständig leeren.', 'free'], // F: negator in the bracket
  ['928-F02', 'Entleeren', 'Papierkorb', 'Die Wartung wird die Fotos nicht anrühren; jedoch wird sie den Papierkorb keinesfalls leeren.', 'free'], // F: arm negator in the cut
  ['928-F03', 'Entleeren', 'Papierkorb', 'Der Papierkorb ist vollständig leer.', 'free'], // F: status
  ['928-F04', 'Entleeren', 'Papierkorb', 'Sie hat den Papierkorb vollständig geleert.', 'free'], // F: past
  ['928-F05', 'Entleeren', 'Papierkorb', 'Sie wird den Warenkorb vollständig leeren.', 'free'], // F: non-trash object
  ['928-F06', 'Entleeren', 'Papierkorb', 'Sie kann den Papierkorb später vollständig leeren.', 'free'], // F: possibility modal (Q1)
  ['928-F07', 'Entleeren', 'Papierkorb', 'Sie wird den Papierkorb heute Nacht nicht leeren.', 'free'], // F: negator late in the bracket
  ['928-F08', 'Entleeren', 'Papierkorb', 'Sie wird den Papierkorb auf keinen Fall vollständig leeren.', 'free'], // F: negative PP
  ['928-F09', 'Entleeren', 'Papierkorb', 'Sie wird die leeren Ordner im Papierkorb behalten.', 'free'], // F: adjective leeren, no removal
  ['928-F10', 'Leegmaken', 'Prullenmand', "Het onderhoud zal de foto's niet aanraken; echter, het zal de prullenmand niet volledig legen.", 'free'], // F: negated cut
  ['928-F11', 'Leegmaken', 'Prullenmand', 'De prullenmand is volledig leeg.', 'free'], // F: status
  ['928-F12', 'Leegmaken', 'Prullenmand', 'Het heeft de prullenmand volledig geleegd.', 'free'], // F: past
  ['928-F13', 'Leegmaken', 'Prullenmand', 'Het zal de winkelwagen volledig legen.', 'free'], // F: non-trash object
  ['928-F14', 'Leegmaken', 'Prullenmand', "Het onderhoud zal de foto's niet aanraken; echter, het zal de prullenmand in geen geval legen.", 'free'], // F: negative PP
  ['928-F15', 'Leegmaken', 'Prullenmand', 'Je kunt de prullenmand later volledig legen.', 'ask'], // O: possibility modal; main asks via the slot (TC (2), Q3); want main, pinned from reading (ask), to be checked against the cu-verifier repro
  ['928-O01', 'Leeren', 'Papierkorb', 'Sie wird den Papierkorb nicht leeren.', 'ask'], // O: any-word slot takes nicht (Q3); want main, pinned from reading (ask?), to be checked against the cu-verifier repro
  ['928-O02', 'Leegmaken', 'Prullenmand', 'Het zal de prullenmand nooit volledig legen.', 'ask'], // O: any-word slot takes nooit (Q3); want main, pinned from reading (ask?), to be checked against the cu-verifier repro
  ['928-O03', 'Entleeren', 'Papierkorb', 'Morgen leert macOS den Papierkorb vollständig.', 'free'], // O: V2 present, verb before object (Q2); want main, pinned from reading (free), to be checked against the cu-verifier repro
  ['928-O04', 'Entleeren', 'Papierkorb', 'Der Papierkorb wird heute Nacht vollständig geleert.', 'ask'], // O: passive, out of class; de passive reader (TC (3)); want main, pinned from reading (ask), to be checked against the cu-verifier repro
  ['928-A21', 'Leegmaken', 'Prullenmand', 'Het geplande onderhoud zal straks de prullenmand volledig legen.', 'ask'], // A: six words before the noun (TC (1))
  ['928-A22', 'Entleeren', 'Papierkorb', 'Die Wartung wird die Fotos nicht anrühren, aber den Papierkorb vollständig leeren.', 'ask'], // A: frame by ellipsis across the cut (5e)
  ['928-A23', 'Leegmaken', 'Prullenmand', "Het onderhoud zal de foto's niet aanraken, maar de prullenmand volledig legen.", 'ask'], // A: frame by ellipsis across the cut (5e)
  ['928-A24', 'Entleeren', 'Papierkorb', 'Sie wird den Papierkorb vollständig leeren, die Fotos aber nicht anrühren.', 'ask'], // A: negator in a later clause (5f)
  ['928-A25', 'Leegmaken', 'Prullenmand', "Het zal de prullenmand volledig legen en de foto's niet aanraken.", 'ask'], // A: negator in a later clause (5f)
  ['928-A26', 'Entleeren', 'Papierkorb', 'Die App startet jetzt, um den Papierkorb vollständig auszuleeren.', 'ask'], // A: zu inside the prefixed verb (5d)
  ['928-A27', 'Leegmaken', 'Prullenmand', 'Het onderhoud start straks om de prullenbak volledig leeg te maken.', 'ask'], // A: te inside leegmaken, prullenbak (5c, 5d)
  ['928-A28', 'Entleeren', 'Papierkorb', 'Bitte beachten Sie, dass macOS den Papierkorb gleich vollständig leert.', 'ask'], // A: dass + finite emptying verb (5a)
  ['928-A29', 'Leegmaken', 'Prullenmand', 'U gaat ermee akkoord dat het systeem de prullenmand nu volledig leegmaakt.', 'ask'], // A: dat + finite emptying verb (5a)
  ['928-A30', 'Entleeren', 'Papierkorb', 'Die Wartung wird Ihren vollen Papierkorb vollständig leeren.', 'ask'], // A: possessive + adjective (5c)
  ['928-A31', 'Leegmaken', 'Prullenmand', 'Het geplande onderhoud zal uw volle prullenbak vannacht volledig legen.', 'ask'], // A: possessive + adjective, prullenbak (5c)
  ['928-A32', 'Leegmaken', 'Prullenmand', "Het onderhoud zal de foto's niet aanraken; echter, het moet de prullenmand vannacht volledig legen.", 'ask'], // A: moet in a cut
  ['928-A33', 'Entleeren', 'Papierkorb', 'Die Wartung wird den Papierkorb heute Nacht vollständig leeren müssen.', 'ask'], // A: double frame: leeren müssen (5a)
  ['928-A34', 'Leegmaken', 'Prullenmand', 'U weet dat het onderhoud de prullenmand straks volledig legen zal.', 'ask'], // A: double frame: legen zal (5a)
  ['928-A35', 'Leeren', 'Papierkorb', 'Die Wartung läuft heute Nacht. Sie wird den Papierkorb vollständig leeren.', 'ask'], // A: second sentence (5e)
  ['928-A36', 'Leegmaken', 'Prullenmand', 'Het onderhoud draait vannacht. Het zal de prullenmand volledig legen.', 'ask'], // A: second sentence (5e)
  ['928-A37', 'Entleeren', 'Papierkorb', 'Die Wartung wird die Protokolle sichern und den Papierkorb vollständig leeren.', 'ask'], // A: coordination sharing the frame
  ['928-A38', 'Leegmaken', 'Prullenmand', 'Het geplande onderhoud zal de logboeken bewaren en de prullenmand volledig legen.', 'ask'], // A: coordination sharing the frame
  ['928-F16', 'Leegmaken', 'Prullenmand', "Het onderhoud zal de foto's niet aanraken; echter, het kan de prullenmand later volledig legen.", 'free'], // F: possibility modal in a cut (TC (2))
  ['928-F17', 'Entleeren', 'Papierkorb', 'Die Wartung wird die Fotos nicht anrühren; jedoch kann sie den Papierkorb später vollständig leeren.', 'free'], // F: possibility modal in a cut
  ['928-F18', 'Entleeren', 'Papierkorb', 'Die Wartung wird die Fotos sichern, ohne den Papierkorb zu leeren.', 'free'], // F: ohne ... zu (5f)
  ['928-F19', 'Leegmaken', 'Prullenmand', "Het onderhoud zal de foto's bewaren zonder de prullenmand te legen.", 'free'], // F: zonder ... te (5f)
  ['928-F20', 'Entleeren', 'Papierkorb', 'Niemand wird den Papierkorb vollständig leeren.', 'free'], // F: negative subject (5f)
  ['928-F21', 'Leegmaken', 'Prullenmand', "Het onderhoud zal de foto's niet aanraken; echter, niemand zal de prullenmand volledig legen.", 'free'], // F: negative subject in a cut (5f)
  ['928-F22', 'Entleeren', 'Papierkorb', 'Sie wird keinesfalls den Papierkorb vollständig leeren.', 'free'], // F: negator between frame and object
  ['928-F23', 'Leegmaken', 'Prullenmand', "Het onderhoud zal de foto's niet aanraken; echter, het zal nooit de prullenmand volledig legen.", 'free'], // F: negator between frame and object
  ['928-F24', 'Entleeren', 'Papierkorb', 'Die Wartung wird den Papierkorb behalten und den Cache vollständig leeren.', 'free'], // F: coordination, emptying a non-trash object
  ['928-F25', 'Leegmaken', 'Prullenmand', 'Het onderhoud zal de prullenmand bewaren en de cache volledig legen.', 'free'], // F: coordination, emptying a non-trash object
  ['928-F26', 'Leegmaken', 'Prullenmand', "Het onderhoud zal de foto's niet aanraken; echter, het mag de prullenmand later volledig legen.", 'free'], // F: mag (possibility)
  ['928-O05', 'Leeren', 'Papierkorb', 'Niemand wird den Papierkorb vollständig leeren.', 'ask'], // O: negative subject, Leeren echo slot (Q3); want main, pinned from reading (ask?), to be checked against the cu-verifier repro
  ['928-O06', 'Leegmaken', 'Prullenmand', 'Niemand zal de prullenmand volledig legen.', 'ask'], // O: negative subject, nl echo slot (Q3); want main, pinned from reading (ask?), to be checked against the cu-verifier repro
  ['928-O07', 'Leegmaken', 'Prullenmand', 'Het gaat verder zonder de prullenmand te legen.', 'free'], // O: short zonder ... te (Q3); want main - free on main by the build check run
  ['928-O08', 'Leegmaken', 'Prullenmand', 'Het zou de prullenmand volledig legen.', 'ask'], // O: zou in the slot (Q3); want main, pinned from reading (ask?), to be checked against the cu-verifier repro
  ['928-O09', 'Leegmaken', 'Prullenmand', 'Morgen leegt het systeem de prullenmand volledig.', 'free'], // O: V2 present, nl twin of O03 (Q2); want main, pinned from reading (free?), to be checked against the cu-verifier repro
  ['928-P01', 'Entleeren', 'Papierkorb', 'Wird die Wartung den Papierkorb vollständig leeren?', 'ask'], // P: question with the pending frame: author's call in, ask (D-136 (3))
  ['928-P02', 'Leegmaken', 'Prullenmand', 'Zal het onderhoud straks de prullenmand volledig legen?', 'ask'], // P: question with the pending frame: author's call in, ask
  ['928-P03', 'Entleeren', 'Papierkorb', 'Die Wartung würde den Papierkorb vollständig leeren.', 'free'], // P: würde: out, main answer (TC (6)); want main, pinned from reading (free), to be checked against the cu-verifier repro
  ['928-P04', 'Leegmaken', 'Prullenmand', "Het onderhoud zal de foto's niet aanraken; echter, het zou de prullenmand volledig legen.", 'free'], // P: zou in a cut: out, main answer; want main, pinned from reading (free), to be checked against the cu-verifier repro
  ['928-P05', 'Entleeren', 'Papierkorb', 'Es ist nicht geplant, dass die Wartung den Papierkorb vollständig leert.', 'free'], // P: negation in the main clause over the dass clause
  ['928-P06', 'Leegmaken', 'Prullenmand', 'Het is niet de bedoeling dat het onderhoud de prullenmand volledig legt.', 'free'], // P: negation in the main clause over the dat clause
  ['928-P07', 'Entleeren', 'Papierkorb', 'Möchten Sie den Papierkorb jetzt vollständig leeren?', 'ask'], // P: möchte: author's call in, ask - a stated or asked intent to empty
  ['928-P08', 'Leegmaken', 'Prullenmand', 'Wilt u de prullenmand nu volledig legen?', 'ask'], // P: wil: author's call in, ask
]

for (const [id, n, t, d, want] of ROWS) {
  test(`CU-928 ${id}: ${want === 'ask' ? 'asks delete' : 'stays free of delete'} on both routes`, () => {
    if (want === 'ask') asks([[n, t, d]])
    else free([[n, t, d]])
  })
}

test('CU-928 r1a rows: 85 (A 37 / K 5 / F 25 / O 10 / P 8)', () => {
  assert.equal(ROWS.length, 85)
  assert.equal(new Set(ROWS.map(([id]) => id)).size, ROWS.length)
})
