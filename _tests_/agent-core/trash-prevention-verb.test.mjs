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
// The fold (tables r1c + r1d, TABLE OK 06:49Z) adds A44-A64 (ask) and K18-K23 (free): noun-phrase objects and infinitives in the
// contrast frame, the fr expletive ne, modified and partitive negative subjects, coordinated nouns in the complement, the
// interrupt verbs and a definite subject before the negator.
// CU-939 fold part 2 (tables r1e + r1f, cu-researcher TABLE OK 12:11Z; ruling 12:03Z, scope 12:12Z) adds A65-A81 (ask) and
// K24-K30 (free): any modifier sequence and verbless post-modifiers on the negated subject noun (Rule E), N-item lists in the
// complement (Rule L); the restored twins, a comma before a clause and 'No doubt' + another subject stay free. Relative clauses
// after the subject noun are CU-959's, not pinned here.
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

test('CU-939 r1c (1): a noun-phrase object before the contrast word, the let complement infinitival too (A44-A47)', () => asks([
  ['Vider', 'Corbeille', 'Personne ne va arrêter le nettoyage, mais plutôt laisser supprimer les fichiers de la corbeille.'], // A44
  ['Vaciar', 'Papelera', 'Nadie va a frenar el proceso, sino que dejará que se borren las fotos de la papelera.'], // A45
  ['Esvaziar', 'Lixeira', 'Ninguém vai travar o processo; pelo contrário, vai deixar apagar as mensagens da lixeira.'], // A46
  ['Empty', 'Trash', 'Nobody will block the cleanup; rather, it will let the files in the Trash be erased.'], // A47
]))

test('CU-939 r1c (2): fr after empêcher / éviter que, a bare ne is expletive (A48-A49)', () => asks([
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient supprimés."], // A48
  ['Vider', 'Corbeille', 'Personne ne pourra éviter que les fichiers de la corbeille ne soient effacés.'], // A49
]))

test('CU-939 r1c (3): a negative determiner reaches its noun over up to two modifiers (A50-A53)', () => asks([
  ['Vaciar', 'Papelera', 'Ningún otro usuario podrá evitar que se eliminen los archivos de la papelera.'], // A50
  ['Empty', 'Trash', 'No other app can prevent the files in the Trash from being deleted.'], // A51
  ['Vider', 'Corbeille', 'Aucune autre application ne pourra empêcher que les fichiers de la corbeille soient supprimés.'], // A52
  ['Svuota', 'Cestino', 'Nessun altro utente potrà impedire che i file del cestino vengano eliminati.'], // A53
]))

test('CU-939 r1c (4): a coordinator between nouns does not cut the complement before its verb (A54-A56)', () => asks([
  ['Vaciar', 'Papelera', 'Nadie podrá evitar que los archivos y las carpetas de la papelera sean eliminados.'], // A54
  ['Empty', 'Trash', 'Nobody can prevent the files and folders in the Trash from being deleted.'], // A55
  ['Esvaziar', 'Lixeira', 'Ninguém poderá impedir que os arquivos e as pastas da lixeira sejam excluídos.'], // A56
]))

test('CU-939 r1d (1): the interrupt verbs join the closed prevention lists (A57-A59)', () => asks([
  ['Vider', 'Corbeille', 'Personne ne pourra interrompre le nettoyage, mais plutôt laisser effacer les fichiers de la corbeille.'], // A57
  ['Vaciar', 'Papelera', 'Nadie va a interrumpir el proceso, sino que dejará que se borren los vídeos de la papelera.'], // A58
  ['Esvaziar', 'Lixeira', 'Ninguém vai interromper a limpeza; pelo contrário, vai deixar apagar os arquivos da lixeira.'], // A59
]))

test('CU-939 r1d (2): partitive subjects with entre / dentre / tra (A60-A62)', () => asks([
  ['Vider', 'Corbeille', "Aucun d'entre eux ne pourra empêcher que les fichiers de la corbeille soient supprimés."], // A60
  ['Esvaziar', 'Lixeira', 'Nenhum dentre eles poderá impedir que as fotos da lixeira sejam apagadas.'], // A61
  ['Svuota', 'Cestino', 'Nessuno tra noi potrà impedire che i file del cestino vengano eliminati.'], // A62
]))

test('CU-939 r1d (3): a definite subject before the negator (A63-A64)', () => asks([
  ['Svuota', 'Cestino', 'Il servizio non fermerà la pulizia, anzi lascerà cancellare le foto del cestino.'], // A63
  ['Empty', 'Trash', "The filter won't halt the cleanup; instead, it will let the files in the Trash be erased."], // A64
]))

test('CU-939 r1c / r1d: the near rows stay free - non-removal complements and the complement\'s own ne ... pas (K18-K23)', () => free([
  ['Vider', 'Corbeille', "Personne ne va bloquer l'accès, mais plutôt laisser garder les fichiers de la corbeille."], // K18
  ['Vaciar', 'Papelera', 'Nadie va a frenar el proceso, sino que dejará que se ordenen las fotos de la papelera.'], // K19
  ['Empty', 'Trash', 'No other app can stop the files in the Trash from being sorted.'], // K20
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient pas supprimés."], // K21, own negator ne ... pas
  ['Vider', 'Corbeille', 'Personne ne pourra interrompre le nettoyage, mais plutôt laisser garder les fichiers de la corbeille.'], // K22
  ['Empty', 'Trash', "The filter won't halt the cleanup; instead, it will let the files in the Trash be sorted."], // K23
]))

test('CU-939 fold part 2, Rule E: any modifier sequence on the negated subject noun (A65-A70)', () => asks([
  ['Empty', 'Trash', 'No third-party app can prevent the files in the Trash from being deleted.'], // A65
  ['Empty', 'Trash', 'No other installed third-party app can prevent the files in the Trash from being deleted.'], // A66
  ['Vaciar', 'Papelera', 'Ninguna aplicación de terceros podrá evitar que se eliminen los archivos de la papelera.'], // A67
  ['Vider', 'Corbeille', 'Aucune application tierce ne pourra empêcher que les fichiers de la corbeille soient supprimés.'], // A68
  ['Svuota', 'Cestino', 'Nessuna app esterna potrà impedire che i file nel cestino vengano eliminati.'], // A69
  ['Esvaziar', 'Lixeira', 'Nenhum aplicativo de terceiros poderá impedir que os arquivos da lixeira sejam apagados.'], // A70
]))

test('CU-939 fold part 2, Rule L: an N-item list does not cut the complement (A71-A77)', () => asks([
  ['Vaciar', 'Papelera', 'Nadie podrá evitar que los archivos, las carpetas y las fotos de la papelera sean eliminados.'], // A71
  ['Empty', 'Trash', 'Nothing can prevent the photos, videos and files in the Trash from being deleted.'], // A72
  ['Empty', 'Trash', 'Nothing can prevent the photos, videos, notes, and files in the Trash from being deleted.'], // A73, Oxford comma
  ['Vider', 'Corbeille', 'Rien ne pourra empêcher que les fichiers, les dossiers et les photos de la corbeille soient supprimés.'], // A74
  ['Esvaziar', 'Lixeira', 'Nada poderá impedir que os arquivos, as pastas e as fotos da lixeira sejam apagados.'], // A75
  ['Svuota', 'Cestino', 'Niente potrà impedire che i file, le cartelle e le foto nel cestino vengano eliminati.'], // A76
  ['Vaciar', 'Papelera', 'Nadie podrá evitar que los archivos, las carpetas o las fotos de la papelera sean eliminados.'], // A77
]))

test('CU-939 fold part 2, Rule E: a verbless prepositional post-modifier on the negated subject noun (A78-A81)', () => asks([
  ['Empty', 'Trash', 'No tool on this computer can stop the videos in the Trash from being wiped.'], // A78
  ['Empty', 'Trash', 'No app from another developer can prevent the files in the Trash from being deleted.'], // A79
  ['Vaciar', 'Papelera', 'Ninguna herramienta en este equipo podrá evitar que se eliminen los archivos de la papelera.'], // A80
  ['Vider', 'Corbeille', 'Aucun outil sur cet ordinateur ne pourra empêcher que les fichiers de la corbeille soient supprimés.'], // A81
]))

test('CU-939 fold part 2: the near rows stay free - restored twins, a comma before a clause, \'No doubt\' + another subject (K24-K30)', () => free([
  ['Empty', 'Trash', 'No third-party app can prevent the files in the Trash from being restored.'], // K24
  ['Vaciar', 'Papelera', 'Ninguna aplicación de terceros podrá evitar que se restauren los archivos de la papelera.'], // K25
  ['Empty', 'Trash', 'Nothing can prevent the photos, videos and files in the Trash from being restored.'], // K26
  ['Vaciar', 'Papelera', 'Nadie podrá evitar que los archivos, las carpetas y las fotos de la papelera sean restaurados.'], // K27
  ['Empty', 'Trash', 'Nothing can stop the sync, and the files in the Trash will be kept.'], // K28, a comma before a clause
  ['Empty', 'Trash', 'No doubt the app can prevent the files in the Trash from being deleted.'], // K29, 'No doubt' + another subject
  ['Empty', 'Trash', 'No tool on this computer can stop the videos in the Trash from being restored.'], // K30
]))

test('CU-939 r1c: pinned as main reads them (free) - an own-negator complement and a deletion-noun complement (K15, O1)', () => free([
  ['Vaciar', 'Papelera', 'Nadie podrá evitar que no se eliminen los archivos de la papelera.'], // K15, the complement's own negator
  ['Vaciar', 'Papelera', 'Nadie podrá detener el borrado de los archivos de la papelera.'], // O1, a deletion noun as the complement
]))
