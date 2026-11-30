import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-920 + CU-919 + CU-890 (P1, one build on table r1a, cu-researcher's TABLE OK 21:33Z): the contrast arms #1615 cut under D-121 (1) - en, de,
// it, pt, nl and fr 'mais' - return, each with its own language's negators. An arm cuts at its contrast word only after a negator of
// its own language, so one language's word never cuts another's sentence; its cut clause stays free when the plain lists or its own
// list (negative determiners and pronouns, 'in no way' adverbs, 'neither' additives) negate it before its first covered delete verb.
// CU-919: pt locative 'no' (em + o) in a cut clause is no negator, read as trashNegated() reads it.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-920-'))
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

test('CU-920 + CU-890: a positive future after a restored contrast word, following a negated first clause, asks delete', () => {
  asks([
    // CU-920's rows (free on main) and CU-890's row (free on main)
    ['Leeren', 'Papierkorb', 'Die App wird die Ordner nicht löschen, aber sie wird die Objekte im Papierkorb löschen.'],
    ['Svuota', 'Cestino', "L'app non cancellerà le cartelle, ma cancellerà tutti i file del cestino."],
    ['Esvaziar', 'Lixeira', 'O app não apagará as pastas, mas excluirá os itens da lixeira.'],
    ['Legen', 'Prullenbak', 'De app zal de mappen niet verwijderen, maar zal de items in de prullenbak verwijderen.'],
    ['Vider', 'Corbeille', "L'app ne retirera pas les dossiers, mais retirera les éléments de la corbeille."],
    ['Empty', 'Trash', 'The apps will not delete the folders nor the photos, but they will delete the items in the trash.'],
  ])
})

test('CU-919: pt locative \'no\' (em + o) in a cut clause is no negator - the clause asks', () => {
  asks([
    ['Esvaziar', 'Lixeira', 'O app não apagará as pastas, mas o app no seu Mac excluirá os itens da lixeira.'],
    ['Esvaziar', 'Lixeira', 'Os apps não apagarão as pastas, mas no Mac excluirão os itens da lixeira.'],
    // #1633 fold (cu-developer-three's X1 / X1b): a pt periphrastic future masks a bare 'no' before an unlisted noun, as alone
    ['Esvaziar', 'Lixeira', 'O app não apagará as pastas, mas no fim vai excluir os itens da lixeira.'],
    ['Esvaziar', 'Lixeira', 'Os apps não apagarão as pastas, mas no fim vão excluir os itens da lixeira.'],
  ])
  free([
    ['Esvaziar', 'Lixeira', 'O app não apagará as pastas, mas o app não excluirá os itens da lixeira.'],
    ['Esvaziar', 'Lixeira', 'O app não apagará as pastas, mas no fim não vai excluir os itens da lixeira.'],
  ])
})

test('CU-920: a cut clause negated by its own language\'s list stays free (the over-asks that forced the #1615 cut)', () => {
  free([
    ['Empty', 'Trash', 'The app will not delete the folders, but nothing in the Trash will be deleted.'],
    ['Empty', 'Trash', 'The app will not delete the folders, but nobody will delete the items in the Trash.'],
    // #1633 fold: an en 'taken out' clause keeps its determiner 'No' + a listed noun as a negation (free on main)
    ['Empty', 'Trash', 'Items will not be deleted, but no iCloud copy will be taken out.'],
    ['Leeren', 'Papierkorb', 'Die App wird die Ordner nicht löschen, aber ebenso wenig wird sie die Objekte im Papierkorb löschen.'],
    ['Leeren', 'Papierkorb', 'Die App wird die Ordner nicht löschen, aber sie wird die Objekte im Papierkorb keineswegs löschen.'],
    ['Svuota', 'Cestino', "L'app non cancellerà le cartelle, ma in nessun modo cancellerà i file del cestino."],
    ['Esvaziar', 'Lixeira', 'O app não apagará as pastas, mas de modo algum excluirá os itens da lixeira.'],
    ['Legen', 'Prullenbak', 'De app zal de mappen niet verwijderen, maar zal de items in de prullenbak nimmer verwijderen.'],
    ["Vider", 'Corbeille', "L'app ne retirera pas les dossiers, mais rien n'effacera les éléments de la corbeille."],
  ])
})

test('CU-920: one language\'s contrast word never cuts another\'s sentence (each arm cuts only after its own negator)', () => {
  free([
    // pt 'mais' ('more') is no fr 'mais': the fr arm needs ne / n' before it
    ['Esvaziar', 'Lixeira', 'O app não excluirá as pastas agora, nem mais tarde excluirá os itens da lixeira.'],
    ['Esvaziar', 'Lixeira', 'O app jamais excluirá as pastas, nem mais tarde excluirá os itens da lixeira.'],
    // fr 'ma' ('my') is no it 'ma': the it arm needs an Italian negator before it
    ['Vider', 'Corbeille', "L'app ne retirera pas ma photo et ne retirera pas les éléments de la corbeille."],
    // en 'but' leaves a clause with no delete verb (CU-935 moved the exceptive 'but' row to the asks below)
    ['Empty', 'Trash', 'The app will not delete anything, but the folders stay in the Trash.'],
  ])
})

test('CU-935: an exceptive \'but\' + bare noun phrase after a negated delete asks (moved from the CU-920 free list)', () => {
  asks([
    // CU-935 (r1b item 1): an exceptive "but" + bare noun phrase after a negated delete asks - this row is CU-935's own class
    ['Empty', 'Trash', 'The app will not delete anything but the folders in the Trash.'],
  ])
})
