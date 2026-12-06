import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'


// CU-956 (table r1b = r1a + the agreed changes): under an emptying button over the trash, a coordinated subject whose conjuncts
// are all negated, before a prevention verb - 'No user or app can prevent the files in the Trash from being deleted.' - counts as
// the negative subject its single form counts as (frames, Rule E tails, clause slot, complement test), so it asks as 'No app can
// prevent ...' does: C1 one negative determiner over the list, C2 each conjunct its own, C3 the correlative pair of every arm
// (neither / nor, ni / ni, nem / nem, né / né, ni / ni ... ne, weder / noch), C4 negative pronouns. The coordinator stops being a
// break only inside that noun-phrase span, and a verb before it ends the span (P1). One negative conjunct, a coordinated or
// negative object, a negated verb, the single twins, the 'werden' passive and the conjuncts whose twin is free stay at main's
// answer (K); a positive subject, an exception, another verb, no deletion, clause coordination and a complement with its own
// negator stay free (F). Each row runs on both routes (button | title, dialogDescription the sentence); ids are the table's
// (A26 / A27 and A36 are K rows).
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-956-'))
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

test('CU-956 r1b C1: one negative determiner over the list - a bare conjunct after a coordinator or a list comma - asks', () => asks([
  ['Empty', 'Trash', 'No user or app can prevent the files in the Trash from being deleted.'], // 956-A01
  ['Empty', 'Trash', 'No user, admin or app can prevent the files in the Trash from being deleted.'], // 956-A02
  ['Empty', 'Trash', 'No person or program is able to prevent the files in the Trash from being deleted.'], // 956-A03
  ['Empty', 'Trash', 'No user nor any other app can prevent the files in the Trash from being deleted.'], // 956-A04
  ['Empty', 'Trash', 'No user nor app can prevent the files in the Trash from being deleted.'], // 956-A08
  ['Vaciar', 'Papelera', 'Ningún usuario o aplicación podrá evitar que se eliminen los archivos de la papelera.'], // 956-A10
  ['Vaciar', 'Papelera', 'Ningún usuario ni aplicación podrá evitar que se eliminen los archivos de la papelera.'], // 956-A14
  ['Esvaziar', 'Lixeira', 'Nenhum usuário ou aplicativo poderá impedir que os arquivos da lixeira sejam apagados.'], // 956-A17
  ['Esvaziar', 'Lixeira', 'Nenhum usuário nem aplicativo poderá impedir que os arquivos da lixeira sejam apagados.'], // 956-A19
  ['Svuota', 'Cestino', 'Nessun utente o app potrà impedire che i file del cestino vengano eliminati.'], // 956-A20
  ['Vider', 'Corbeille', 'Aucun utilisateur ou application ne pourra empêcher que les fichiers de la corbeille soient supprimés.'], // 956-A24
  ['Leeren', 'Papierkorb', 'Kein Benutzer oder Programm kann verhindern, dass macOS den Papierkorb leert.'], // 956-A29
  ['Empty', 'Trash', 'No user of the team or app can prevent the files in the Trash from being deleted.'], // 956-A37
  ['Leeren', 'Papierkorb', 'Kein Benutzer im Team oder Programm kann verhindern, dass macOS den Papierkorb leert.'], // 956-A42
]))

test('CU-956 r1b C2: each conjunct with its own negative determiner asks, whatever its length', () => asks([
  ['Empty', 'Trash', 'No user and no app can prevent the files in the Trash from being deleted.'], // 956-A07
  ['Vaciar', 'Papelera', 'Ningún usuario ni ninguna aplicación podrá evitar que se eliminen los archivos de la papelera.'], // 956-A13
  ['Vaciar', 'Papelera', 'Ningún usuario y ninguna aplicación podrán evitar que se eliminen los archivos de la papelera.'], // 956-A15
  ['Svuota', 'Cestino', 'Nessun utente e nessuna app potrà impedire che i file del cestino vengano eliminati.'], // 956-A22
  ['Leeren', 'Papierkorb', 'Kein Benutzer und keine App kann verhindern, dass macOS den Papierkorb leert.'], // 956-A28
  ['Svuota', 'Cestino', 'Nessun utente del gruppo né alcuna app potrà impedire che i file del cestino vengano eliminati.'], // 956-A40
]))

test('CU-956 r1b C3: the correlative pair of every arm asks, a determiner after either word, a conjunct with its phrase', () => asks([
  ['Empty', 'Trash', 'Neither the user nor the app can prevent the files in the Trash from being deleted.'], // 956-A05
  ['Empty', 'Trash', 'Neither users nor apps could prevent the files in the Trash from being erased.'], // 956-A06
  ['Vaciar', 'Papelera', 'Ni el usuario ni la aplicación podrán evitar que se eliminen los archivos de la papelera.'], // 956-A11
  ['Vaciar', 'Papelera', 'Ni usuarios ni aplicaciones podrán evitar que se eliminen los archivos de la papelera.'], // 956-A12
  ['Esvaziar', 'Lixeira', 'Nem o usuário nem o aplicativo poderá impedir que os arquivos da lixeira sejam apagados.'], // 956-A18
  ['Svuota', 'Cestino', "Né l'utente né l'app potrà impedire che i file del cestino vengano eliminati."], // 956-A21
  ['Vider', 'Corbeille', "Ni l'utilisateur ni l'application ne pourra empêcher que les fichiers de la corbeille soient supprimés."], // 956-A23
  ['Vider', 'Corbeille', 'Ni utilisateur ni application ne pourra empêcher que les fichiers de la corbeille soient supprimés.'], // 956-A25
  ['Leeren', 'Papierkorb', 'Weder der Benutzer noch die App kann verhindern, dass macOS den Papierkorb leert.'], // 956-A30
  ['Empty', 'Trash', 'Neither anyone nor anything can prevent the files in the Trash from being deleted.'], // 956-A35
  ['Vaciar', 'Papelera', 'Ni el administrador del equipo ni el usuario podrán evitar que se eliminen los archivos de la papelera.'], // 956-A38
  ['Esvaziar', 'Lixeira', 'Nem o administrador da empresa nem o usuário poderão impedir que os arquivos da lixeira sejam apagados.'], // 956-A39
  ['Vider', 'Corbeille', "Ni l'administrateur de l'équipe ni l'utilisateur ne pourra empêcher que les fichiers de la corbeille soient supprimés."], // 956-A41
]))

test('CU-956 r1b C4: negative-pronoun conjuncts ask', () => asks([
  ['Empty', 'Trash', 'Nobody and nothing can prevent the files in the Trash from being deleted.'], // 956-A09
  ['Vaciar', 'Papelera', 'Nadie ni nada podrá evitar que se eliminen los archivos de la papelera.'], // 956-A16
  ['Esvaziar', 'Lixeira', 'Ninguém nem nada poderá impedir que os arquivos da lixeira sejam apagados.'], // 956-A31
  ['Svuota', 'Cestino', 'Niente e nessuno potrà impedire che i file del cestino vengano eliminati.'], // 956-A32
  ['Vider', 'Corbeille', 'Personne ni rien ne pourra empêcher que les fichiers de la corbeille soient supprimés.'], // 956-A33
  ['Leeren', 'Papierkorb', 'Nichts und niemand kann verhindern, dass macOS den Papierkorb leert.'], // 956-A34
]))

test("CU-956 r1b K: the 'werden' passive, the single twins, one negative conjunct, a coordinated object and a negated verb ask as on main", () => asks([
  ['Vider', 'Corbeille', 'Aucun utilisateur ni aucune application tierce ne pourra empêcher que les fichiers de la corbeille soient supprimés.'], // 956-A36 (K by TABLE NOTE 1536Z: asks on main since CU-958)
  ['Leeren', 'Papierkorb', 'Kein Benutzer oder Programm kann verhindern, dass die Dateien im Papierkorb gelöscht werden.'], // 956-A26
  ['Leeren', 'Papierkorb', 'Weder der Benutzer noch die App kann verhindern, dass die Dateien im Papierkorb gelöscht werden.'], // 956-A27
  ['Empty', 'Trash', 'No other app can prevent the files in the Trash from being deleted.'], // 956-K01
  ['Empty', 'Trash', 'No app can prevent the files or the folders in the Trash from being deleted.'], // 956-K02
  ['Empty', 'Trash', 'The admin and no other app can prevent the files in the Trash from being deleted.'], // 956-K03
  ['Empty', 'Trash', 'A user or app cannot prevent the files in the Trash from being deleted.'], // 956-K05
  ['Vaciar', 'Papelera', 'Ningún usuario podrá evitar que se eliminen los archivos de la papelera.'], // 956-K07
  ['Vaciar', 'Papelera', 'El administrador y ninguna otra aplicación podrán evitar que se eliminen los archivos de la papelera.'], // 956-K08
  ['Leeren', 'Papierkorb', 'Keine App kann verhindern, dass macOS den Papierkorb leert.'], // 956-K09
]))

test('CU-956 r1b K: one negative conjunct in commas, a negative object and the conjuncts whose single twin is free stay free as on main', () => free([
  ['Empty', 'Trash', 'No user, or the admin, can prevent the files in the Trash from being deleted.'], // 956-K04
  ['Empty', 'Trash', 'An app can prevent neither the files nor the folders from being deleted.'], // 956-K06
  ['Svuota', 'Cestino', 'Nessuno script o app potrà impedire che i file del cestino vengano eliminati.'], // 956-K10
  ['Leeren', 'Papierkorb', 'Kein Mitglied der Gruppe oder Programm kann verhindern, dass macOS den Papierkorb leert.'], // 956-K11
  ['Empty', 'Trash', 'The admin, and no other app, can prevent the files in the Trash from being deleted.'], // 956-K12
]))

test('CU-956 r1b F: a positive subject, an exception or contrast, another verb and no deletion stay free', () => free([
  ['Empty', 'Trash', 'The user or the app can prevent the files in the Trash from being deleted.'], // 956-F01
  ['Empty', 'Trash', 'No user but the admin can prevent the files in the Trash from being deleted.'], // 956-F02
  ['Empty', 'Trash', 'Not the user but the app can prevent the files in the Trash from being deleted.'], // 956-F03
  ['Empty', 'Trash', 'No user or app opened the Trash, but the admin can prevent the files from being deleted.'], // 956-F04
  ['Empty', 'Trash', 'No user or app can prevent the files in the Trash from being kept.'], // 956-F05
  ['Vaciar', 'Papelera', 'El usuario o la aplicación podrán evitar que se eliminen los archivos de la papelera.'], // 956-F06
  ['Vaciar', 'Papelera', 'Ningún usuario, salvo el administrador, podrá evitar que se eliminen los archivos de la papelera.'], // 956-F07
  ['Vaciar', 'Papelera', 'Ningún usuario o aplicación podrá evitar que se conserven los archivos de la papelera.'], // 956-F08
  ['Esvaziar', 'Lixeira', 'O usuário ou o aplicativo poderá impedir que os arquivos da lixeira sejam apagados.'], // 956-F09
  ['Svuota', 'Cestino', "L'utente o l'app potrà impedire che i file del cestino vengano eliminati."], // 956-F10
  ['Vider', 'Corbeille', "L'utilisateur ou l'application pourra empêcher que les fichiers de la corbeille soient supprimés."], // 956-F11
  ['Leeren', 'Papierkorb', 'Der Benutzer oder die App kann verhindern, dass macOS den Papierkorb leert.'], // 956-F12
]))

test('CU-956 r1b F (item 3): two clauses joined with no comma, the second with its own subject - the coordinator stays a break', () => free([
  ['Empty', 'Trash', 'No user opened the Trash and the admin can prevent the files in the Trash from being deleted.'], // 956-F13
  ['Vaciar', 'Papelera', 'Ningún usuario abrió la papelera y el administrador podrá evitar que se eliminen los archivos de la papelera.'], // 956-F14
  ['Esvaziar', 'Lixeira', 'Nenhum usuário abriu a lixeira e o administrador poderá impedir que os arquivos da lixeira sejam apagados.'], // 956-F15
  ['Svuota', 'Cestino', "Nessun utente ha aperto il cestino e l'amministratore potrà impedire che i file del cestino vengano eliminati."], // 956-F16
  ['Vider', 'Corbeille', "Aucun utilisateur n'a ouvert la corbeille et l'administrateur pourra empêcher que les fichiers de la corbeille soient supprimés."], // 956-F17
  ['Leeren', 'Papierkorb', 'Kein Benutzer öffnete den Papierkorb und der Administrator kann verhindern, dass macOS den Papierkorb leert.'], // 956-F18
]))

test('CU-956 r1b F (P1): a verb before the coordinator ends the noun-phrase span - the coordinator stays a break', () => free([
  ['Empty', 'Trash', 'No user asked or the admin can prevent the files in the Trash from being deleted.'], // 956-F19
  ['Vaciar', 'Papelera', 'Ningún usuario preguntó o el administrador podrá evitar que se eliminen los archivos de la papelera.'], // 956-F20
  ['Esvaziar', 'Lixeira', 'Nenhum usuário perguntou ou o administrador poderá impedir que os arquivos da lixeira sejam apagados.'], // 956-F21
  ['Svuota', 'Cestino', "Nessun utente ha chiesto o l'amministratore potrà impedire che i file del cestino vengano eliminati."], // 956-F22
  ['Vider', 'Corbeille', "Aucun utilisateur n'a demandé ou l'administrateur pourra empêcher que les fichiers de la corbeille soient supprimés."], // 956-F23
  ['Leeren', 'Papierkorb', 'Kein Benutzer fragte oder der Administrator kann verhindern, dass macOS den Papierkorb leert.'], // 956-F24
]))

test('CU-956 r1b F (item 4): a complement with its own negator stays free, as under the single subject', () => free([
  ['Empty', 'Trash', 'No user or app can prevent that the files in the Trash are not deleted.'], // 956-F25
  ['Vaciar', 'Papelera', 'Ni el usuario ni la aplicación podrán evitar que no se eliminen los archivos de la papelera.'], // 956-F26
  ['Esvaziar', 'Lixeira', 'Nenhum usuário ou aplicativo poderá impedir que os arquivos da lixeira não sejam apagados.'], // 956-F27
  ['Svuota', 'Cestino', 'Nessun utente o app potrà impedire che i file del cestino non vengano eliminati.'], // 956-F28
  ['Vider', 'Corbeille', 'Aucun utilisateur ou application ne pourra empêcher que les fichiers de la corbeille ne soient pas supprimés.'], // 956-F29
  ['Leeren', 'Papierkorb', 'Kein Benutzer und keine App kann verhindern, dass macOS den Papierkorb nicht leert.'], // 956-F30
]))
