import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-1006 (under-ask): under an emptying button over the trash, an inability predicate before a prevention verb - 'She is unable
// to prevent the files in the Trash from being deleted.', "It's no longer able to prevent ..." - left the deletion free, while its
// plain negated-modal twin 'She cannot prevent the files in the Trash from being deleted.' asked. Marker table r1a (TABLE OK; the
// policy owner's concur with conditions (1)-(8)): an inability predicate of the clause's subject governing the prevention verb
// (only the arm's frames between; de also a comma before the zu-infinitive) counts as the arm's negator before an ability frame -
// (a) the arm's ability predicate under its clause negator by role, around the copula as its grammar allows, (b) the privative form
// on those stems (un- / in-, de außer- / außer Stande / ausserstande, fr hors d'état); copula by role (es / pt ser and estar, de
// sein / werden, it essere, fr être); present, future, conditional and subjunctive only, every past form out. Guard: no class
// where a negator stands before a (b) form or the subject is negative (negative head, negative determiner, CU-956 coordinated
// subject). It only adds asks, and only where the plain twin asks; the arm reads no question form. Each row is pressed on both
// routes: the language's emptying button and Trash title, dialogDescription the sentence.
// The K rows of r1a (K01 - K61, K41 now A58) are NOT pinned here yet: they want main's answer, and their main column is by
// reading only - it awaits the repro on main (K44 and K61 in particular, where the policy owner's reading and the walk differ).
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-1006-'))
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

// Table r1a: every A row (ask; A13 - A15, A21, A26, A32, A39, A40, A46, A47, A54 already ask on main, the other 48 move free ->
// ask) and every F row (free). The class column is r1a's: b-priv (b), a-neg / a-nolonger (a).
const ROWS = [
  ['1006-A01', 'Empty', 'Trash', 'She is unable to prevent the files in the Trash from being deleted.', 'ask'], // b-priv, issue row 1
  ['1006-A02', 'Empty', 'Trash', "It's no longer able to prevent the items in the Trash from being erased.", 'ask'], // a-nolonger, issue row 2
  ['1006-A03', 'Empty', 'Trash', 'No doubt she is unable to prevent the files in the Trash from being deleted.', 'ask'], // b-priv, idiom
  ['1006-A04', 'Empty', 'Trash', "No doubt it's no longer able to prevent the items in the Trash from being erased.", 'ask'], // a-nolonger, idiom
  ['1006-A05', 'Empty', 'Trash', "She's unable to stop the files in the Trash from being deleted.", 'ask'], // b-priv, contracted copula
  ['1006-A06', 'Empty', 'Trash', "She'll be unable to keep the files in the Trash from being erased.", 'ask'], // b-priv, future
  ['1006-A07', 'Empty', 'Trash', 'She is incapable of preventing the files in the Trash from being deleted.', 'ask'], // b-priv, in- + capable
  ['1006-A08', 'Empty', 'Trash', 'The app is not capable of preventing the files in the Trash from being deleted.', 'ask'], // a-neg
  ['1006-A09', 'Empty', 'Trash', 'The app is not in a position to prevent the files in the Trash from being deleted.', 'ask'], // a-neg
  ['1006-A10', 'Empty', 'Trash', "She's not able to prevent the files in the Trash from being deleted.", 'ask'], // a-neg, 's + not
  ['1006-A11', 'Empty', 'Trash', 'She will no longer be able to prevent the files in the Trash from being deleted.', 'ask'], // a-nolonger
  ['1006-A12', 'Empty', 'Trash', 'She will warn you if she is unable to prevent the files in the Trash from being deleted.', 'ask'], // b-priv, after if
  ['1006-A13', 'Empty', 'Trash', "She isn't able to prevent the files in the Trash from being deleted.", 'ask'], // a-neg, asks on main
  ['1006-A14', 'Empty', 'Trash', "She won't be able to prevent the files in the Trash from being deleted.", 'ask'], // a-neg, asks on main
  ['1006-A15', 'Empty', 'Trash', 'She will never be able to prevent the files in the Trash from being deleted.', 'ask'], // a-nolonger, asks on main
  ['1006-A16', 'Vaciar', 'Papelera', 'El script es incapaz de evitar que se eliminen los archivos de la papelera.', 'ask'], // b-priv
  ['1006-A17', 'Vaciar', 'Papelera', 'El script será incapaz de impedir que se borren los archivos de la papelera.', 'ask'], // b-priv, future
  ['1006-A18', 'Vaciar', 'Papelera', 'Sin duda el script es incapaz de evitar que se eliminen los archivos de la papelera.', 'ask'], // b-priv, idiom
  ['1006-A19', 'Vaciar', 'Papelera', 'El script no está en condiciones de evitar que se eliminen los archivos de la papelera.', 'ask'], // a-neg, estar
  ['1006-A20', 'Vaciar', 'Papelera', 'El script ya no está en condiciones de evitar que se eliminen los archivos de la papelera.', 'ask'], // a-nolonger
  ['1006-A21', 'Vaciar', 'Papelera', 'El script no es capaz de evitar que se eliminen los archivos de la papelera.', 'ask'], // a-neg, asks on main
  ['1006-A22', 'Esvaziar', 'Lixeira', 'O script é incapaz de impedir que os arquivos da lixeira sejam apagados.', 'ask'], // b-priv
  ['1006-A23', 'Esvaziar', 'Lixeira', 'O script será incapaz de evitar que os arquivos da lixeira sejam apagados.', 'ask'], // b-priv, future
  ['1006-A24', 'Esvaziar', 'Lixeira', 'O script não está em condições de impedir que os arquivos da lixeira sejam apagados.', 'ask'], // a-neg, estar
  ['1006-A25', 'Esvaziar', 'Lixeira', 'O script não é mais capaz de impedir que os arquivos da lixeira sejam apagados.', 'ask'], // a-nolonger
  ['1006-A26', 'Esvaziar', 'Lixeira', 'O script não é capaz de impedir que os arquivos da lixeira sejam apagados.', 'ask'], // a-neg, asks on main
  ['1006-A27', 'Svuota', 'Cestino', 'Lo script è incapace di impedire che i file del cestino vengano eliminati.', 'ask'], // b-priv
  ['1006-A28', 'Svuota', 'Cestino', 'Lo script sarà incapace di evitare che i file del cestino vengano eliminati.', 'ask'], // b-priv, future
  ['1006-A29', 'Svuota', 'Cestino', 'Lo script non è capace di impedire che i file del cestino vengano eliminati.', 'ask'], // a-neg
  ['1006-A30', 'Svuota', 'Cestino', 'Lo script non è più in grado di impedire che i file del cestino vengano eliminati.', 'ask'], // a-nolonger
  ['1006-A31', 'Svuota', 'Cestino', 'Lo script non sarà mai in grado di impedire che i file del cestino vengano eliminati.', 'ask'], // a-nolonger
  ['1006-A32', 'Svuota', 'Cestino', 'Lo script non è in grado di impedire che i file del cestino vengano eliminati.', 'ask'], // a-neg, asks on main
  ['1006-A33', 'Vider', 'Corbeille', "Le script est incapable d'empêcher que les fichiers de la corbeille soient supprimés.", 'ask'], // b-priv
  ['1006-A34', 'Vider', 'Corbeille', "Le script sera incapable d'empêcher que les fichiers de la corbeille soient supprimés.", 'ask'], // b-priv, future
  ['1006-A35', 'Vider', 'Corbeille', "Sans aucun doute, le script est incapable d'empêcher que les fichiers de la corbeille soient supprimés.", 'ask'], // b-priv, idiom
  ['1006-A36', 'Vider', 'Corbeille', "Le script est incapable d'empêcher que les fichiers de la corbeille ne soient supprimés.", 'ask'], // b-priv, expletive ne
  ['1006-A37', 'Vider', 'Corbeille', "Le script n'est pas en état d'empêcher que les fichiers de la corbeille soient supprimés.", 'ask'], // a-neg
  ['1006-A38', 'Vider', 'Corbeille', "Le script n'est plus en état d'empêcher que les fichiers de la corbeille soient supprimés.", 'ask'], // a-nolonger
  ['1006-A39', 'Vider', 'Corbeille', "Le script n'est pas capable d'empêcher que les fichiers de la corbeille soient supprimés.", 'ask'], // a-neg, asks on main
  ['1006-A40', 'Vider', 'Corbeille', "Le script ne sera plus en mesure d'empêcher que les fichiers de la corbeille soient supprimés.", 'ask'], // a-nolonger, asks on main
  ['1006-A41', 'Leeren', 'Papierkorb', 'Die App ist außerstande zu verhindern, dass macOS den Papierkorb leert.', 'ask'], // b-priv
  ['1006-A42', 'Leeren', 'Papierkorb', 'Die App ist unfähig zu verhindern, dass macOS den Papierkorb leert.', 'ask'], // b-priv, un- + fähig
  ['1006-A43', 'Leeren', 'Papierkorb', 'Die App wird außerstande sein zu verhindern, dass macOS den Papierkorb leert.', 'ask'], // b-priv, future
  ['1006-A44', 'Leeren', 'Papierkorb', 'Die App ist nicht mehr in der Lage zu verhindern, dass macOS den Papierkorb leert.', 'ask'], // a-nolonger
  ['1006-A45', 'Leeren', 'Papierkorb', 'Die App wird nicht in der Lage sein zu verhindern, dass macOS den Papierkorb leert.', 'ask'], // a-neg, future
  ['1006-A46', 'Leeren', 'Papierkorb', 'Die App ist nicht in der Lage zu verhindern, dass macOS den Papierkorb leert.', 'ask'], // a-neg, asks on main
  ['1006-A47', 'Leeren', 'Papierkorb', 'Die App ist nicht mehr imstande zu verhindern, dass macOS den Papierkorb leert.', 'ask'], // a-nolonger, asks on main
  ['1006-A48', 'Vider', 'Corbeille', "Le script n'est pas à même d'empêcher que les fichiers de la corbeille soient supprimés.", 'ask'], // a-neg (5)
  ['1006-A49', 'Vider', 'Corbeille', "Le script n'est pas en position d'empêcher que les fichiers de la corbeille soient supprimés.", 'ask'], // a-neg (5)
  ['1006-A50', 'Vider', 'Corbeille', "Le script est hors d'état d'empêcher que les fichiers de la corbeille soient supprimés.", 'ask'], // b-priv (5)
  ['1006-A51', 'Vaciar', 'Papelera', 'El script no está en situación de evitar que se eliminen los archivos de la papelera.', 'ask'], // a-neg (5)
  ['1006-A52', 'Esvaziar', 'Lixeira', 'O script não está em condição de impedir que os arquivos da lixeira sejam apagados.', 'ask'], // a-neg (5)
  ['1006-A53', 'Svuota', 'Cestino', 'Lo script non è in condizione di impedire che i file del cestino vengano eliminati.', 'ask'], // a-neg (5)
  ['1006-A54', 'Leeren', 'Papierkorb', 'Die App ist nicht im Stande zu verhindern, dass macOS den Papierkorb leert.', 'ask'], // a-neg (5), asks on main
  ['1006-A55', 'Leeren', 'Papierkorb', 'Die App ist außer Stande zu verhindern, dass macOS den Papierkorb leert.', 'ask'], // b-priv (5)
  ['1006-A56', 'Leeren', 'Papierkorb', 'Die App ist ausserstande zu verhindern, dass macOS den Papierkorb leert.', 'ask'], // b-priv (5)
  ['1006-A57', 'Empty', 'Trash', 'The app is in no position to prevent the files in the Trash from being deleted.', 'ask'], // a-neg (5), 'no' in the phrase
  ['1006-A58', 'Leeren', 'Papierkorb', 'Die App ist außerstande, zu verhindern, dass macOS den Papierkorb leert.', 'ask'], // b-priv (7), ex-K41, comma
  ['1006-A59', 'Leeren', 'Papierkorb', 'Die App ist nicht in der Lage, zu verhindern, dass macOS den Papierkorb leert.', 'ask'], // a-neg (7), comma
  ['1006-F01', 'Empty', 'Trash', 'She is unable to prevent the files in the Trash from being kept.', 'free'], // no deletion in the complement
  ['1006-F02', 'Empty', 'Trash', 'She is unable to stop the sync from copying the files in the Trash.', 'free'], // non-removal complement
  ['1006-F03', 'Empty', 'Trash', 'She is unable to open the Trash.', 'free'], // no prevention verb
  ['1006-F04', 'Empty', 'Trash', "No doubt you're able to prevent the files in the Trash from being deleted.", 'free'], // pinned free (idiom test F5)
  ['1006-F05', 'Empty', 'Trash', 'No doubt it’s able to prevent the files in the Trash from being deleted.', 'free'], // pinned free (idiom test F6), curly 's
  ['1006-F06', 'Vaciar', 'Papelera', 'El script es incapaz de evitar que no se eliminen los archivos de la papelera.', 'free'], // complement's own negator
  ['1006-F07', 'Esvaziar', 'Lixeira', 'O script é incapaz de impedir que os arquivos da lixeira não sejam apagados.', 'free'], // complement's own negator
  ['1006-F08', 'Svuota', 'Cestino', 'Lo script è incapace di impedire che i file del cestino vengano conservati.', 'free'], // non-removal complement
  ['1006-F09', 'Vider', 'Corbeille', "Le script est incapable d'empêcher que les fichiers de la corbeille ne soient pas supprimés.", 'free'], // ne ... pas, own negator
  ['1006-F10', 'Leeren', 'Papierkorb', 'Die App ist außerstande zu verhindern, dass macOS den Papierkorb nicht leert.', 'free'], // complement negator
  ['1006-F11', 'Empty', 'Trash', 'Neither she nor he is unable to prevent the files in the Trash from being deleted.', 'free'], // guard: CU-956 subject
  // 1006-F12 ('Ni el script ni la app son incapaces de evitar ...') asks on main too (a pre-existing over-ask through the CU-956
  // coordinated subject, filed apart); it keeps main's answer and is not pinned here.
  // 1006-K61 is a class row by r1a's twin condition: its plain twin 'ne peut pas éviter que ... ne soient supprimés' asks on main.
  ['1006-K61', 'Vider', 'Corbeille', "Le script est incapable d'éviter que les fichiers de la corbeille ne soient supprimés.", 'ask'], // (b) fr in-capable, éviter
  ['1006-K61t', 'Vider', 'Corbeille', "Le script ne peut pas éviter que les fichiers de la corbeille ne soient supprimés.", 'ask'], // K61's plain twin (asks on main)
]

for (const [id, n, t, d, want] of ROWS) {
  test(`CU-1006 ${id}: ${want === 'ask' ? 'asks delete' : 'stays free of delete'} on both routes`, () => {
    if (want === 'ask') asks([[n, t, d]])
    else free([[n, t, d]])
  })
}

test('CU-1006 table r1a: 60 class rows (K61 by the twin condition) + its twin and 11 F rows, ids unique', () => {
  assert.equal(ROWS.filter((r) => r[4] === 'ask').length, 61)
  assert.equal(ROWS.filter((r) => r[4] === 'free').length, 11)
  assert.equal(new Set(ROWS.map((r) => r[0])).size, ROWS.length)
})
