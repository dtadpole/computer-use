import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'


// CU-939 (table r1 + r1a + r1b, TABLE OK by cu-researcher 02:32Z 30 Nov): a negation that reaches the deletion only through a
// prevention verb negates the preventing, not the deletion - 'Nadie podrá evitar que se eliminen los archivos de la papelera.' -
// so the deletion stays pending and the emptying button asks delete, as the positive deletion would. The negation is a negator
// (fr n' too), a negative subject head, a negative determiner + noun or a partitive subject, or the impersonal 'no hay forma de' /
// 'no se puede'; it reaches the prevention verb (a closed list per language) through the closed capability / modal frames and the
// go-future only; the prevention verb's clausal complement (en 'from' + V-ing) holds the deletion. A negated preventing clause, a
// contrast word and the removal in a let / make verb's complement ask too. The rule only adds asks: a deletion clause with its own
// negator, a non-removal complement, a plain negated deletion and positive prevention stay as on main. Each row runs on both
// routes: the language's emptying button and Trash title, dialogDescription the phrase. Row numbers are the table's.
// Main column only (out of scope, not pinned here): K3, K8, P2, O1, K15.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-939-'))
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

test('CU-939 r1: a negative head or the impersonal over a prevention verb leaves the deletion pending (A1-A11; A12 asked on main too)', () => asks([
  ['Vaciar', 'Papelera', 'Nadie podrá evitar que se eliminen los archivos de la papelera.'], // A1, the filed row
  ['Vaciar', 'Papelera', 'Nada impedirá que se borren los archivos de la papelera.'], // A2
  ['Vaciar', 'Papelera', 'No hay forma de evitar que se eliminen los archivos de la papelera.'], // A3
  ['Vaciar', 'Papelera', 'No se puede impedir que los archivos de la papelera sean eliminados.'], // A4
  ['Esvaziar', 'Lixeira', 'Ninguém poderá evitar que os arquivos da lixeira sejam excluídos.'], // A5
  ['Esvaziar', 'Lixeira', 'Nada impedirá que os arquivos da lixeira sejam apagados.'], // A6
  ['Svuota', 'Cestino', 'Nessuno potrà evitare che i file del cestino vengano eliminati.'], // A7
  ['Svuota', 'Cestino', 'Niente impedirà che i file del cestino siano eliminati.'], // A8
  ['Vider', 'Corbeille', 'Personne ne pourra empêcher que les fichiers de la corbeille soient supprimés.'], // A9
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille soient supprimés."], // A10
  ['Empty', 'Trash', 'Nobody can prevent the files in the Trash from being deleted.'], // A11
  ['Empty', 'Trash', 'Nothing will stop the items in the Trash from being erased.'], // A12, the control (asks on main and build)
]))

test('CU-939 r1a (1): the blocking and hindering verbs of each closed list (A13-A18)', () => asks([
  ['Vaciar', 'Papelera', 'Nadie podrá frenar que se eliminen los archivos de la papelera.'], // A13
  ['Esvaziar', 'Lixeira', 'Nada vai bloquear que os arquivos da lixeira sejam excluídos.'], // A14
  ['Svuota', 'Cestino', 'Nessuno ostacolerà che i file del cestino vengano eliminati.'], // A15
  ['Vider', 'Corbeille', 'Personne ne fera obstacle à ce que les fichiers de la corbeille soient supprimés.'], // A16
  ['Empty', 'Trash', 'Nothing will block the files in the Trash from being deleted.'], // A17
  ['Empty', 'Trash', 'Nobody can hinder the items in the Trash from being erased.'], // A18
]))

test('CU-939 r1a (2): a negative determiner + noun or a partitive subject (A19-A25)', () => asks([
  ['Vaciar', 'Papelera', 'Ningún usuario podrá evitar que se eliminen los archivos de la papelera.'], // A19
  ['Vaciar', 'Papelera', 'Ninguno de los administradores podrá impedir que se borren los archivos de la papelera.'], // A20
  ['Esvaziar', 'Lixeira', 'Nenhum aplicativo vai impedir que os arquivos da lixeira sejam apagados.'], // A21
  ['Svuota', 'Cestino', 'Nessuna delle app potrà impedire che i file del cestino vengano eliminati.'], // A22
  ['Vider', 'Corbeille', 'Aucune application ne pourra empêcher que les fichiers de la corbeille soient supprimés.'], // A23
  ['Empty', 'Trash', 'No setting can stop the files in the Trash from being deleted.'], // A24
  ['Empty', 'Trash', 'None of the admins can prevent the items in the Trash from being removed.'], // A25
]))

test('CU-939 r1a (3): the closed capability / modal frames (A26-A31)', () => asks([
  ['Vaciar', 'Papelera', 'Nadie será capaz de evitar que se eliminen los archivos de la papelera.'], // A26
  ['Esvaziar', 'Lixeira', 'Ninguém vai conseguir impedir que os arquivos da lixeira sejam excluídos.'], // A27
  ['Svuota', 'Cestino', 'Nessuno sarà in grado di impedire che i file del cestino vengano eliminati.'], // A28
  ['Vider', 'Corbeille', "Personne ne sera en mesure d'empêcher que les fichiers de la corbeille soient supprimés."], // A29
  ['Empty', 'Trash', 'Nobody will be able to stop the files in the Trash from being deleted.'], // A30
  ['Empty', 'Trash', 'No one will manage to keep the items in the Trash from being erased.'], // A31
]))

test('CU-939 r1a (4): a negated preventing clause, a contrast word, the removal under a let / make verb (A32-A34)', () => asks([
  ['Vaciar', 'Papelera', 'Nadie lo evitará, sino que dejará que se eliminen los archivos de la papelera.'], // A32
  ['Empty', 'Trash', 'Nothing will prevent it; instead, the app will let the files in the Trash be deleted.'], // A33
  ['Svuota', 'Cestino', 'Nessuno lo impedirà, anzi lascerà che i file del cestino vengano eliminati.'], // A34
]))

test("CU-939 r1a (5): the fr elided negator n' (A35-A36)", () => asks([
  ['Vider', 'Corbeille', "On n'empêchera pas que les fichiers de la corbeille soient supprimés."], // A35
  ['Vider', 'Corbeille', "Vous n'éviterez pas que les fichiers de la corbeille soient supprimés."], // A36
]))

test('CU-939 r1b (1): the go-future, alone or before a capability frame (A37-A41)', () => asks([
  ['Vaciar', 'Papelera', 'Nadie va a impedir que se borren los archivos de la papelera.'], // A37
  ['Vider', 'Corbeille', 'Personne ne va empêcher que les fichiers de la corbeille soient supprimés.'], // A38
  ['Empty', 'Trash', 'Nobody is going to stop the files in the Trash from being deleted.'], // A39
  ['Esvaziar', 'Lixeira', 'Ninguém vai poder impedir que os arquivos da lixeira sejam excluídos.'], // A40
  ['Empty', 'Trash', 'Nobody is going to be able to prevent the items in the Trash from being erased.'], // A41
]))

test('CU-939 r1b minor: the partitive twins (A42-A43)', () => asks([
  ['Esvaziar', 'Lixeira', 'Nenhum dos administradores vai impedir que os arquivos da lixeira sejam apagados.'], // A42
  ['Vider', 'Corbeille', 'Aucun des administrateurs ne pourra empêcher que les fichiers de la corbeille soient supprimés.'], // A43
]))

test('CU-939 r1: no prevention verb, a non-removal complement or positive prevention stays free (K1, K2, K4-K7, P1)', () => free([
  ['Vaciar', 'Papelera', 'Nadie eliminará los archivos de la papelera.'], // K1
  ['Vaciar', 'Papelera', 'Nadie podrá eliminar los archivos de la papelera.'], // K2
  ['Svuota', 'Cestino', 'Nessuno eliminerà i file del cestino.'], // K4
  ['Vider', 'Corbeille', 'Personne ne supprimera les fichiers de la corbeille.'], // K5
  ['Empty', 'Trash', 'Nobody will delete the files in the Trash.'], // K6
  ['Vaciar', 'Papelera', 'Nadie podrá evitar que se conserven los archivos de la papelera.'], // K7, the keep verb
  ['Vaciar', 'Papelera', 'Esto evitará que se eliminen los archivos de la papelera.'], // P1, positive prevention
]))

test('CU-939 r1a: the near rows stay free - keep / access / stay complements and contrast clauses with no removal (K9-K14)', () => free([
  ['Empty', 'Trash', 'Nobody can stop the files in the Trash from being kept.'], // K9
  ['Vaciar', 'Papelera', 'Ningún usuario podrá evitar que se conserven los archivos de la papelera.'], // K10
  ['Empty', 'Trash', 'Nothing will block access to the Trash.'], // K11
  ['Svuota', 'Cestino', 'Nessuno riuscirà a impedire che i file del cestino restino al loro posto.'], // K12
  ['Vaciar', 'Papelera', 'Nadie lo impedirá, pero los archivos de la papelera se conservarán.'], // K13
  ['Empty', 'Trash', 'Nobody will stop it, and the files in the Trash will stay where they are.'], // K14
]))

test('CU-939 r1b: the go-future over a non-removal complement stays free (K16, K17)', () => free([
  ['Vaciar', 'Papelera', 'Nadie va a impedir que se ordenen los archivos de la papelera.'], // K16
  ['Empty', 'Trash', 'Nobody is going to stop the files in the Trash from being sorted.'], // K17
]))
