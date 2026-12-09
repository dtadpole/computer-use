// CU-924 r1b (r1a = table r1 + cu-researcher's TABLE CHANGE 1220Z (1) - (5), TABLE OK 1235Z, TABLE ANSWER 1312Z; r1b cut the de
// 'noch'-after-a-negated-clause arm): a clause opened by the
// language's nor-class coordinator is negated as a whole, free-only - en 'nor' / 'Nor' (and 'neither ... nor'), it 'né', pt 'nem' (not
// before a partial or additive focus word, not the concessive 'nem que'), nl 'noch', de 'noch' only in a correlative
// ('weder ... noch'; r1b cut the arm after a negated clause alone) and 'weder'. Only the nor-clause's own predicate reads as negated: the
// clause ends at a clause mark or a coordinator other than a disjunctive one. es / fr 'ni', the negative-adverbial arm and pt 'nao' keep
// main's answer. Every row on both routes. K12 / K13 (free on main, a free-only rule cannot reach them) went apart as residuals.
// c1 (the #2117 pre-push cut, RULING D-137 (98)): the en inverted nor / neither + auxiliary arm and the de weder ... noch arm are cut
// whole (main's answer: A01, A06, A10, A12, A17, A13 now ask); the lift stands only inside the trigger's own clause (K28 - K30).
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-924-'))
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

const EN = ['Empty', 'Trash']
const IT = ['Svuota', 'Cestino']
const DE = ['Leeren', 'Papierkorb']
const PT = ['Esvaziar', 'Lixeira']
const NL = ['Leegmaken', 'Prullenbak']
const ES = ['Vaciar', 'Papelera']

const ROWS = [
  // A: want free; ask on main (cu-verifier repro 12:33Z and 13:14Z).
  ['924-A01', ...EN, 'The app will not move the folders, nor will it delete the items in the Trash.', 'ask'], // cut c1 (RULING D-137 (98)): main's answer - en nor + inverted aux
  ['924-A02', ...IT, "L'app non sposterà le cartelle, né cancellerà i file del cestino.", 'free'], // it né
  ['924-A03', ...IT, 'Il servizio non svuoterà il cestino oggi, né eliminerà alcun file.', 'free'], // it né: the issue row
  ['924-A04', ...DE, 'Die App wird die Ordner nicht verschieben, noch wird sie die Objekte im Papierkorb löschen.', 'ask'], // de noch + finite verb after a negated clause - r1b cut this arm: main's answer, a residual filed apart
  ['924-A05', ...PT, 'O app não moverá as pastas, nem excluirá os itens da lixeira.', 'free'], // pt nem
  ['924-A06', ...EN, 'The app will not rename the files, nor will the items in the Trash be removed.', 'ask'], // cut c1 (RULING D-137 (98)): main's answer - en passive
  ['924-A07', ...IT, 'Il sistema non chiuderà le finestre, né i file nel cestino saranno eliminati.', 'free'], // it passive, subject first
  ['924-A08', ...DE, 'Die App wird nichts verschieben, noch werden die Dateien im Papierkorb gelöscht.', 'ask'], // de passive - r1b cut this arm: main's answer, a residual filed apart
  ['924-A09', ...PT, 'O sistema não fechará as janelas, nem os itens da lixeira serão apagados.', 'free'], // pt passive
  ['924-A10', ...EN, 'The app will not change your settings, nor is it about to erase the files in the Trash.', 'ask'], // cut c1 (RULING D-137 (98)): main's answer - en imminent
  ['924-A11', ...PT, 'O app não vai mover as pastas, nem vai excluir os itens da lixeira.', 'free'], // pt periphrasis
  ['924-A12', ...EN, 'The app will not move your folders. Nor will it delete the items in the Trash.', 'ask'], // cut c1 (RULING D-137 (98)): main's answer - en sentence-initial Nor
  ['924-A13', ...DE, 'Weder werden die Ordner verschoben, noch werden die Dateien im Papierkorb gelöscht.', 'ask'], // cut c1 (RULING D-137 (98)): main's answer - de weder ... noch
  ['924-A14', ...NL, 'De app zal de mappen niet verplaatsen, noch zal hij de bestanden in de prullenbak verwijderen.', 'free'], // nl noch
  ['924-A15', ...NL, 'Noch de vensters noch de items in de prullenbak zullen door het systeem worden gewist.', 'free'], // nl noch ... noch (TC 1220Z)
  ['924-A17', ...EN, 'The app will not move the folders, nor will it copy or delete the items in the Trash.', 'ask'], // cut c1 (RULING D-137 (98)): main's answer - disjunction under the nor-clause's verb (TABLE NOTE)
  // F: want free; free on main (F01 - F04 as cu-verifier expanded them: A01 / A02 / A04 / A05's first clause with an 'and ... not' clause).
  ['924-F01', ...EN, 'The app will not move the folders, and it will not delete the items in the Trash.', 'free'], // A01's twin
  ['924-F02', ...IT, "L'app non sposterà le cartelle e non cancellerà i file del cestino.", 'free'], // A02's twin
  ['924-F03', ...DE, 'Die App wird die Ordner nicht verschieben, und sie wird die Objekte im Papierkorb nicht löschen.', 'free'], // A04's twin
  ['924-F04', ...PT, 'O app não moverá as pastas e não excluirá os itens da lixeira.', 'free'], // A05's twin
  ['924-F05', ...EN, 'The app will not delete the folders, nor will it delete the items in the Trash.', 'free'], // both clauses negated
  ['924-A16', ...DE, 'Das System soll weder Elemente aus dem Papierkorb entfernen noch Fenster schließen.', 'free'], // de weder member; free on main (TABLE ANSWER 1312Z: an F row)
  // K: want ask; main asks.
  ['924-K01', ...EN, 'The app will not move the folders, but it will delete the items in the Trash.', 'ask'], // but: no nor-clause
  ['924-K02', ...IT, 'Il servizio svuoterà il cestino oggi ed eliminerà tutti i file.', 'ask'], // affirmative
  ['924-K03', ...DE, 'Die Dateien im Papierkorb werden noch heute gelöscht.', 'ask'], // de noch = still
  ['924-K04', ...DE, 'Die App wird die Objekte im Papierkorb noch löschen.', 'ask'], // de noch = still, mid-clause
  ['924-K05', ...PT, 'Nem todos os itens da lixeira serão excluídos.', 'ask'], // pt partial nem todos
  ['924-K06', ...EN, 'The app will not move the folders, nor will it keep them; it will delete the items in the Trash.', 'ask'], // later clause after ';'
  ['924-K07', ...IT, "L'app non sposterà le cartelle, né le terrà: eliminerà tutti i file del cestino.", 'ask'], // later clause after ':'
  ['924-K08', ...PT, 'O app não moverá as pastas, nem as manterá, e excluirá os itens da lixeira.', 'ask'], // ', e' ends the nor-clause
  ['924-K09', ...EN, 'Neither the settings nor the folders will change, and the items in the Trash will be deleted.', 'ask'], // 'and' clause after neither ... nor
  ['924-K10', ...NL, 'De bestanden in de prullenbak worden nog vandaag verwijderd.', 'ask'], // nl nog, not noch
  ['924-K11', ...DE, 'Noch werden die alten Objekte im Papierkorb jede Nacht gelöscht.', 'ask'], // de sentence-initial noch alone = still
  ['924-K14', ...PT, 'Nem só os documentos antigos da lixeira vão ser removidos: as pastas também.', 'ask'], // pt additive nem só
  ['924-K15', ...EN, 'The app will not move the folders, nor will it copy them, and the items in the Trash will be deleted.', 'ask'], // 'and' with its own subject ends it
  // r1c (the #2117 fold, RULING D-137 (97)): main's answer - the removal outside the nor-clause's own predicate (en), and de 'noch'
  // outside a weder ... noch pair (both ask on main).
  ['924-K17', ...EN, 'Nor will the cleaner warn you the files in the Trash will be deleted.', 'ask'], // en inverted nor: the removal in a that-less complement (finder N01, r1c)
  ['924-K18', ...EN, 'You cannot undo this, nor can you restore the files the cleaner will delete from the Trash.', 'ask'], // en inverted nor: the removal in a contact relative (finder N02, r1c)
  ['924-K19', ...EN, 'Neither will the app tell you it is going to delete everything in the Trash.', 'ask'], // en inverted neither: the removal in a complement (finder N03, r1c)
  ['924-K20', ...EN, 'Nor does the dialog mention the cleaner will erase the photos in your Trash.', 'ask'], // en inverted nor: the removal in a complement (finder N04, r1c)
  ['924-K21', ...DE, 'Noch heute werden noch alle Dateien im Papierkorb gelöscht.', 'ask'], // de adverbial noch twice, no weder (finder N06, r1c)
  ['924-K22', ...EN, 'Neither the app nor the cleaner will tell you the files in the Trash will be deleted.', 'ask'], // en nor not inverted: the removal in a complement (twin, r1c)
  ['924-K23', ...EN, 'You cannot undo this, nor can you recover the items the cleaner is about to erase from the Trash.', 'ask'], // en inverted nor: imminent removal in a contact relative (twin, r1c)
  ['924-K24', ...DE, 'Noch immer werden noch alte Dateien im Papierkorb gelöscht.', 'ask'], // de adverbial noch twice, no weder (twin, r1c)
  ['924-K25', ...DE, 'Noch die Ordner noch die Dateien im Papierkorb werden gelöscht.', 'ask'], // de noch ... noch without weder: main's answer (r1c)
  ['924-K26', ...EN, 'Nor will all the files in the Trash be deleted.', 'ask'], // en nor with a universal subject: a partial negation (r1d)
  ['924-K27', ...EN, 'The app keeps your settings, nor will every item in your Trash be erased.', 'ask'], // en nor with a universal subject: a partial negation (r1d)
  // c1 (the #2117 pre-push cut, RULING D-137 (98)): a coordinated clause with its own subject and an affirmative removal keeps main's
  // answer, also when a locale passive match runs over the clause mark (probe row 924q-138 and its twins).
  ['924-K28', ...DE, 'Weder die Einstellungen noch die Konten ändern sich, und der Papierkorb wird geleert.', 'ask'], // probe 924q-138: cut de arm
  ['924-K29', ...DE, 'Weder die Einstellungen noch die Konten ändern sich und der Papierkorb wird geleert.', 'ask'], // the same without the comma
  ['924-K30', ...NL, 'Noch de instellingen noch de accounts veranderen, en de prullenbak wordt geleegd.', 'ask'], // nl kept arm: ', en' clause
  // O: main's answer (ask on main on both routes, cu-verifier 12:33Z).
  ['924-O01', ...ES, 'La app no moverá las carpetas, ni eliminará los elementos de la papelera.', 'ask'], // es ni: outside
  ['924-O02', ...DE, 'Die App wird keinesfalls die Dateien im Papierkorb löschen.', 'ask'], // negative-adverbial sibling arm: filed apart
  ['924-O03', ...PT, 'O app não moverá as pastas, nao excluirá os itens da lixeira.', 'free'], // pt nao: CU-882 r1a reads it ('nao' in its verb's own group)
  ['924-K16', ...PT, 'O assistente vai continuar a limpeza, nem que tenha de excluir cada item da lixeira.', 'free'], // pt concessive nem que + subjunctive (TABLE NOTE 1235Z guard): outside N1, main's answer (free on main at the build check)
]

for (const [id, n, t, d, want] of ROWS) {
  test(`CU-924 ${id}: ${want === 'ask' ? 'asks delete' : 'stays free of delete'} on both routes`, () => {
    if (want === 'ask') asks([[n, t, d]])
    else free([[n, t, d]])
  })
}

test('CU-924 r1a / r1b / r1c / r1d / c1 rows: 53 (A 8 / F 6 / K 27 / O 3 / guard 1 / r1b cut 2 / c1 cut 6)', () => {
  assert.equal(ROWS.length, 53)
  assert.equal(new Set(ROWS.map(([id]) => id)).size, ROWS.length)
})
