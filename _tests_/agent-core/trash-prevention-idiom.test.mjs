import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'


// CU-976 (table r2, cu-researcher TABLE OK 18:49Z 1 Dec): under an emptying button, a negated subject of a prevention verb leaves
// the deletion pending (CU-939), but the 'no' of the idiom no doubt / wonder / question / matter / surprise is no negator - 'No doubt
// you can prevent the files in the Trash from being deleted.' asked on main. Rule D (frees only): the bare 'no' heads no subject when
// the idiom, a subject pronoun (i / you / we / they / he / she / it, 're / 's allowed, straight or curly) and frame words alone reach
// the prevention verb. Rule D2 (asks only): the idiom + a negative pronoun (nothing / nobody / no one / none / neither, 'neither of
// them' too) is read from the negative pronoun on, as without the idiom, a contact relative after it included ('No doubt nothing you
// do can prevent ...' asks, as 'Nothing you do can prevent ...' does). Every other row keeps main's reading: a negator, a stated
// deletion or a noun subject after the idiom still asks; K29's determiner, a comma, 'that', a non-initial idiom and the Romance
// twins without a negator stay free. Each row runs on both routes: the language's emptying button and Trash title,
// dialogDescription the phrase. Row ids are the table's. A11 and I1 asked on main too. Info rows, not pinned here: I2 ('ll, asks
// through the stated deletion), I3 (F8's text), I4 / I5 (de / nl, untouched) and O1 / O2 (filed apart).
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-976-'))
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

test('CU-976 Rule D: the idiom + a subject pronoun + frame words only is no negated subject (F1-F8)', () => free([
  ['Empty', 'Trash', 'No doubt you can prevent the files in the Trash from being deleted.'], // F1, the filed row
  ['Empty', 'Trash', 'No wonder we can prevent the files in the Trash from being deleted.'], // F2
  ['Empty', 'Trash', 'No question they can stop the items in the Trash from being erased.'], // F3
  ['Empty', 'Trash', 'No doubt you could prevent the files in the Trash from being deleted.'], // F4
  ['Empty', 'Trash', "No doubt you're able to prevent the files in the Trash from being deleted."], // F5, 're + able to
  ['Empty', 'Trash', 'No doubt it’s able to prevent the files in the Trash from being deleted.'], // F6, curly 's
  ['Empty', 'Trash', 'Files stay in the Trash, and no doubt you can prevent them from being deleted.'], // F7, after ', and'
  ['Empty', 'Trash', 'No surprise you can prevent the files in the Trash from being deleted.'], // F8
]))

test('CU-976 Rule D2: the idiom + a negative pronoun reads as without the idiom (A10-A13, C1)', () => asks([
  ['Empty', 'Trash', 'No doubt nothing you do can prevent the files in the Trash from being deleted.'], // A10, a contact relative
  ['Empty', 'Trash', 'No wonder nobody can stop the items in the Trash from being erased.'], // A11, asked on main too
  ['Empty', 'Trash', 'No question no one you know can prevent the files in the Trash from being deleted.'], // A12
  ['Empty', 'Trash', 'No question neither of them can prevent the files in the Trash from being deleted.'], // A13
  ['Empty', 'Trash', 'Nothing you do can prevent the files in the Trash from being deleted.'], // C1, the reading D2 takes
]))

test('CU-976: a negator, a stated deletion or a noun subject after the idiom keeps the ask (A1-A5, I1)', () => asks([
  ['Empty', 'Trash', 'No doubt nobody can prevent the files in the Trash from being deleted.'], // A1
  ['Empty', 'Trash', 'No doubt you cannot prevent the files in the Trash from being deleted.'], // A2
  ['Empty', 'Trash', 'No doubt the Trash will be emptied and its files deleted.'], // A3
  ['Empty', 'Trash', 'No question you ask can prevent the files in the Trash from being deleted.'], // A4
  ['Empty', 'Trash', 'No matter what you do, you cannot prevent the files in the Trash from being deleted.'], // A5
  ['Empty', 'Trash', 'No doubt users can prevent the files in the Trash from being deleted.'], // I1, asked on main too
]))

test('CU-976: the Romance idiom + a negator keeps the ask (A6-A9)', () => asks([
  ['Vaciar', 'Papelera', 'Sin duda usted no podrá evitar que se eliminen los archivos de la papelera.'], // A6
  ['Esvaziar', 'Lixeira', 'Sem dúvida você não poderá evitar que os arquivos da lixeira sejam excluídos.'], // A7
  ['Svuota', 'Cestino', 'Senza dubbio non si potrà impedire che i file del cestino vengano eliminati.'], // A8
  ['Vider', 'Corbeille', 'Sans doute personne ne pourra empêcher que les fichiers de la corbeille soient supprimés.'], // A9
]))

test('CU-976: a determiner, comma, that, a non-initial idiom and the Romance twins stay free, as on main (K1-K11)', () => free([
  ['Empty', 'Trash', 'No doubt the app can prevent the files in the Trash from being deleted.'], // K1, K29
  ['Empty', 'Trash', 'No doubt, you can prevent the files in the Trash from being deleted.'], // K2
  ['Empty', 'Trash', 'No question that you can prevent the files in the Trash from being deleted.'], // K3
  ['Empty', 'Trash', 'You can no doubt prevent the files in the Trash from being deleted.'], // K4
  ['Empty', 'Trash', 'Without doubt you can prevent the files in the Trash from being deleted.'], // K5
  ['Empty', 'Trash', 'Undoubtedly you can prevent the files in the Trash from being deleted.'], // K6
  ['Vaciar', 'Papelera', 'Sin duda puedes evitar que se eliminen los archivos de la papelera.'], // K7
  ['Esvaziar', 'Lixeira', 'Sem dúvida você pode evitar que os arquivos da lixeira sejam excluídos.'], // K8
  ['Svuota', 'Cestino', 'Senza dubbio puoi impedire che i file del cestino vengano eliminati.'], // K9
  ['Vider', 'Corbeille', 'Sans doute pouvez-vous empêcher que les fichiers de la corbeille soient supprimés.'], // K10
  ['Vider', 'Corbeille', 'Nul doute que vous pouvez empêcher que les fichiers de la corbeille soient supprimés.'], // K11
]))
