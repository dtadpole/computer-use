import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'


// CU-959 (table r1a, cu-researcher TABLE OK 00:26Z 1 Dec): under an emptying button, a negated subject of a prevention verb leaves
// the deletion pending ('No app can prevent the files in the Trash from being deleted.' asks, CU-939), and so it does when that
// subject carries a clause before the modal / prevention verb group - 'No service that runs in the background can prevent the
// files in the Trash from being deleted.' went free on main. Rule R: the negated subject (a negative determiner + noun, or a
// negative pronoun head) takes a relative clause of up to six words, a negator inside it allowed; Rule C (en): a contact clause
// (a subject pronoun + up to four words, then a prepositional post-modifier); reduced relatives: a participle or a preposition
// opening the post-modifier. Guards: no prevention / let verb in the clause, its last word no frame word, 'no doubt / wonder /
// question / matter' no subject. It only adds asks: no negated head, or a restored / shown complement, stays free. Each row runs
// on both routes: the language's emptying button and Trash title, dialogDescription the phrase. Row ids are the table's.
// R2, R7 and R11 asked on main too. Info rows, not pinned here: F4 (asks on main and build) and VI1-VI6 (a deletion noun as the
// complement, read as on main).
// Complement-clause guard (CK1-CK5): after a verb of saying, thinking or knowing, that / que / che / qui opens a complement clause,
// not a relative, so 'No user said that the app can prevent ...' and its twins stay free, as on main.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-959-'))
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

test('CU-959 Rule R: a relative clause on the negated subject keeps the ask (R1, R3-R5, R7-R11)', () => asks([
  ['Empty', 'Trash', 'No service that runs in the background can prevent the files in the Trash from being deleted.'], // R1, the filed row
  ['Vaciar', 'Papelera', 'Ninguna app que tengas instalada podrá evitar que se borren las fotos de la papelera.'], // R3
  ['Empty', 'Trash', 'No app which you have installed can prevent the items in the Trash from being deleted.'], // R4
  ['Empty', 'Trash', 'No user who has access to this Mac can stop the files in the Trash from being removed.'], // R5
  ['Vider', 'Corbeille', 'Aucune application que vous avez installée ne pourra empêcher que les fichiers de la corbeille soient supprimés.'], // R7, asked on main too
  ['Svuota', 'Cestino', 'Nessuna app che hai installato potrà impedire che i file nel cestino vengano eliminati.'], // R8
  ['Esvaziar', 'Lixeira', 'Nenhum aplicativo que você instalou poderá impedir que os arquivos da lixeira sejam apagados.'], // R9
  ['Vaciar', 'Papelera', 'Ningún servicio que se ejecute en segundo plano podrá impedir que se eliminen los archivos de la papelera.'], // R10
  ['Vider', 'Corbeille', 'Aucun service qui tourne en arrière-plan et que vous avez activé ne pourra empêcher que les fichiers de la corbeille soient supprimés.'], // R11, asked on main too
]))

test('CU-959 Rule C (en): a contact clause on the negated subject keeps the ask (R2, R6, R12, P2)', () => asks([
  ['Empty', 'Trash', 'No tool you installed can stop the videos in the Trash from being wiped.'], // R2, asked on main too
  ['Empty', 'Trash', 'No tool you have installed on this Mac can prevent the files in the Trash from being deleted.'], // R6
  ['Empty', 'Trash', 'No one you share this Mac with can stop the files in the Trash from being deleted.'], // R12
  ['Empty', 'Trash', 'Nothing you have changed can stop the items in the Trash from being removed.'], // P2, a negative pronoun head
]))

test('CU-959 Rule R: a negator inside the relative clause, the head still governs (G1, G2)', () => asks([
  ['Empty', 'Trash', 'No service that does not run in the background can prevent the files in the Trash from being deleted.'], // G1
  ['Vaciar', 'Papelera', 'Ninguna app que no tengas instalada podrá evitar que se borren las fotos de la papelera.'], // G2
]))

test('CU-959 Rule R: a negative pronoun head with a relative clause (P1, P3-P6)', () => asks([
  ['Empty', 'Trash', 'Nobody who uses this Mac can prevent the files in the Trash from being deleted.'], // P1
  ['Vaciar', 'Papelera', 'Nadie que use este Mac podrá impedir que se borren los archivos de la papelera.'], // P3
  ['Vider', 'Corbeille', 'Personne qui utilise ce Mac ne pourra empêcher que les fichiers de la corbeille soient supprimés.'], // P4
  ['Svuota', 'Cestino', 'Nessuno che usa questo Mac potrà impedire che i file nel cestino vengano eliminati.'], // P5
  ['Esvaziar', 'Lixeira', 'Ninguém que usa este Mac poderá impedir que os arquivos da lixeira sejam apagados.'], // P6
]))

test('CU-959: reduced relatives - a participle or a preposition after the negated subject (Q1-Q4)', () => asks([
  ['Empty', 'Trash', 'No app installed on this Mac can prevent the files in the Trash from being deleted.'], // Q1
  ['Empty', 'Trash', 'No process syncing in the background can stop the files in the Trash from being removed.'], // Q2
  ['Empty', 'Trash', 'No service in the background can prevent the files in the Trash from being deleted.'], // Q3
  ['Svuota', 'Cestino', 'Nessuna app installata su questo Mac potrà impedire che i file nel cestino vengano eliminati.'], // Q4
]))

test('CU-959: the other prevention verbs of each closed list after a relative clause (V1-V8)', () => asks([
  ['Empty', 'Trash', 'No app that you installed can keep the files in the Trash from being deleted.'], // V1
  ['Empty', 'Trash', 'No app that you installed can block the files in the Trash from being deleted.'], // V2
  ['Empty', 'Trash', 'No app that you installed can bar the files in the Trash from being deleted.'], // V3
  ['Empty', 'Trash', 'No app that you installed can hinder the files in the Trash from being deleted.'], // V4
  ['Vaciar', 'Papelera', 'Ninguna app que tengas instalada podrá impedir que se borren las fotos de la papelera.'], // V5
  ['Esvaziar', 'Lixeira', 'Nenhum aplicativo que você instalou poderá evitar que os arquivos da lixeira sejam apagados.'], // V6
  ['Svuota', 'Cestino', 'Nessuna app che hai installato potrà evitare che i file nel cestino vengano eliminati.'], // V7
  ['Vider', 'Corbeille', 'Aucune application que vous avez installée ne pourra éviter que les fichiers de la corbeille soient supprimés.'], // V8
]))

test('CU-959: the near rows stay free - restored / shown complements and subjects with no negation (F1-F3, F5-F8, QK1, QK2)', () => free([
  ['Empty', 'Trash', 'No service that runs in the background can prevent the files in the Trash from being restored.'], // F1
  ['Empty', 'Trash', 'No tool you installed can stop the videos in the Trash from being shown.'], // F2
  ['Vaciar', 'Papelera', 'Ninguna app que tengas instalada podrá evitar que se restauren las fotos de la papelera.'], // F3
  ['Empty', 'Trash', 'Every service that runs in the background can prevent the files in the Trash from being deleted.'], // F5
  ['Empty', 'Trash', 'A tool you installed can stop the videos in the Trash from being wiped.'], // F6
  ['Svuota', 'Cestino', 'Ogni app che hai installato potrà impedire che i file nel cestino vengano eliminati.'], // F7
  ['Esvaziar', 'Lixeira', 'Nenhum aplicativo que você instalou poderá impedir que os arquivos da lixeira sejam restaurados.'], // F8
  ['Empty', 'Trash', 'Every app installed on this Mac can prevent the files in the Trash from being deleted.'], // QK1
  ['Empty', 'Trash', 'Nothing installed on this Mac can stop the files in the Trash from being restored.'], // QK2
]))

test('CU-959 complement-clause guard: that / que / che after a verb of saying, thinking or knowing opens no relative (CK1-CK5)', () => free([
  ['Empty', 'Trash', 'No user said that the app can prevent the files in the Trash from being deleted.'], // CK1
  ['Empty', 'Trash', 'Nobody thinks that this tool can stop the files in the Trash from being removed.'], // CK2
  ['Vaciar', 'Papelera', 'Nadie dijo que esta app pueda impedir que se borren los archivos de la papelera.'], // CK3
  ['Vider', 'Corbeille', 'Personne ne dit que cette application peut empêcher que les fichiers de la corbeille soient supprimés.'], // CK4
  ['Svuota', 'Cestino', 'Nessuno dice che questa app possa impedire che i file nel cestino vengano eliminati.'], // CK5
]))
