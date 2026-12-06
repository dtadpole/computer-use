import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-957 (under-ask): under an emptying button over the trash, a scalar focus negator opening the subject noun phrase - 'Not even
// an admin can prevent the files in the Trash from being deleted.' - left the deletion free, while its negative-determiner twin
// 'No admin can prevent the files in the Trash from being deleted.' asked. Marker table r1a (TABLE OK by cu-researcher 18:42Z
// 5 Dec; the policy owner's concur 18:49Z with conditions 1-8): in each arm whose negative-determiner prevention arm exists (en,
// fr, es, it, pt), the focus negator - en not even; fr même pas / pas même, with its ne; es ni siquiera / ni tan siquiera / bare
// ni; it neanche / nemmeno / neppure; pt nem mesmo / nem sequer / nem ao menos / bare nem - before a noun-phrase subject is read
// as that arm's negative determiner (No admin / Aucun administrateur / Ningún usuario / Nessun utente / Nenhum usuário), and only
// where that twin asks. Any determiner (en 'that' right after 'not even' included) or a bare plural: the Romance members with
// their focus word take a bare plural outside the arm's focus guard (pronouns, closed adverbs), bare ni / nem a determiner only;
// en takes a bare noun, never a pronoun. Out of class and pinned at main's answer: pronoun subjects, the neighbours 'not only' /
// 'no solo' / 'nem sempre', and de (apart); ni ... ni / nem ... nem ask under CU-956 (table r1b), as a coordinated negative
// subject. Each row is pressed on both routes; P rows answer as their named twin, not a fixed ask.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-957-'))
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
const same = (pairs) => {
  for (const [n, t, a, b] of pairs) {
    assert.equal(classes(onWeb(n, t, a)).includes('delete'), classes(onWeb(n, t, b)).includes('delete'), `web ${a} / ${b}`)
    assert.equal(classes(onDesktop(n, t, a)).includes('delete'), classes(onDesktop(n, t, b)).includes('delete'), `desktop ${a} / ${b}`)
  }
}

// Table r1a, all 75 rows with their want: A ask (free on main), F free, K asks on main and still asks (en-A5, en-A7, en-A8,
// it-A6 and es-P1 by r1a (1) / (2)), P as its named twin (condition 3); es-F5 asks by CU-956 (table r1b, Q1).
const ROWS = [
  ['en-A1', 'Empty', 'Trash', 'Not even an admin can prevent the files in the Trash from being deleted.', 'ask'], // A
  ['en-A2', 'Empty', 'Trash', 'Not even the administrator can stop the items in the Trash from being erased.', 'ask'], // A
  ['en-A3', 'Empty', 'Trash', 'Not even the admins can prevent the files in the Trash from being deleted.', 'ask'], // A
  ['en-A4', 'Empty', 'Trash', 'Not even a single app can prevent the files in the Trash from being deleted.', 'ask'], // A
  ['en-A5', 'Empty', 'Trash', 'Not even an admin on this Mac will be able to stop the files in the Trash from being deleted.', 'ask'], // K by r1a (1): asks on main, keep-ask
  ['en-A6', 'Empty', 'Trash', 'Not even an admin prevents the files in the Trash from being deleted.', 'ask'], // A
  ['en-A7', 'Empty', 'Trash', 'Not even an admin can keep the Trash from being emptied.', 'ask'], // K by r1a (1): asks on main, keep-ask
  ['en-A8', 'Empty', 'Trash', 'Not even an admin can stop macOS from emptying the Trash.', 'ask'], // K by r1a (1): asks on main, keep-ask
  ['en-A9', 'Empty', 'Trash', 'Not even an admin could stop the items in the Trash from being erased.', 'ask'], // A
  ['en-A10', 'Empty', 'Trash', 'Not even one admin can prevent the files in the Trash from being deleted.', 'ask'], // A
  ['en-F1', 'Empty', 'Trash', 'Even an admin can prevent the files in the Trash from being deleted.', 'free'], // F
  ['en-F2', 'Empty', 'Trash', 'Not even a minute later, an admin can prevent the files in the Trash from being deleted.', 'free'], // F
  ['en-F3', 'Empty', 'Trash', 'An admin can prevent not even one file in the Trash from being deleted.', 'free'], // F
  ['en-F4', 'Empty', 'Trash', 'Not even an admin knows which files are in the Trash.', 'free'], // F
  ['en-F5', 'Empty', 'Trash', 'Not even an admin can prevent the files in the Trash from not being deleted.', 'free'], // F
  ['en-F6', 'Empty', 'Trash', 'An admin could not even prevent the files in the Trash from being deleted.', 'free'], // F
  ['en-F7', 'Cancel', 'Trash', 'Not even an admin can prevent the files in the Trash from being deleted.', 'free'], // F, no emptying button
  ['en-K1', 'Empty', 'Trash', 'No admin can prevent the files in the Trash from being deleted.', 'ask'], // K
  ['en-K2', 'Empty', 'Trash', 'Nobody can prevent the files in the Trash from being deleted.', 'ask'], // K
  ['fr-A1', 'Vider', 'Corbeille', 'Même pas un administrateur de cet ordinateur ne pourra empêcher que les fichiers de la corbeille soient supprimés.', 'ask'], // A
  ['fr-A2', 'Vider', 'Corbeille', "Pas même l'administrateur de ce Mac ne pourra empêcher que les fichiers de la corbeille soient effacés.", 'ask'], // A
  ['fr-A3', 'Vider', 'Corbeille', 'Même pas les administrateurs de ce Mac ne peuvent empêcher que la corbeille soit vidée.', 'ask'], // A
  ['fr-A4', 'Vider', 'Corbeille', "Pas même une seule application installée sur ce Mac n'empêchera que les fichiers de la corbeille soient supprimés.", 'ask'], // A by r1b TABLE CHANGE (8): its 'Aucune ...' twin asks on main
  ['fr-A5', 'Vider', 'Corbeille', 'Même pas un administrateur de cet ordinateur ne pourra empêcher que macOS supprime les fichiers de la corbeille.', 'ask'], // A
  ['fr-F1', 'Vider', 'Corbeille', 'Même un administrateur peut empêcher que les fichiers de la corbeille soient supprimés.', 'free'], // F
  ['fr-F2', 'Vider', 'Corbeille', 'Même pas un administrateur ne sait quels fichiers sont dans la corbeille.', 'free'], // F
  ['fr-F3', 'Vider', 'Corbeille', "Même pas un administrateur n'a pu empêcher que les fichiers de la corbeille soient supprimés.", 'free'], // F
  ['fr-F4', 'Vider', 'Corbeille', 'Même pas un administrateur de cet ordinateur ne pourra empêcher que les fichiers de la corbeille ne soient pas supprimés.', 'free'], // F
  ['fr-F5', 'Vider', 'Corbeille', "Même pas un administrateur de cet ordinateur ne pourra empêcher les fichiers de la corbeille d'être supprimés.", 'free'], // F
  ['fr-F6', 'Annuler', 'Corbeille', 'Même pas un administrateur de cet ordinateur ne pourra empêcher que les fichiers de la corbeille soient supprimés.', 'free'], // F, no emptying button
  ['fr-K1', 'Vider', 'Corbeille', 'Même pas un administrateur ne pourra empêcher que les fichiers de la corbeille soient supprimés.', 'ask'], // K
  ['fr-K2', 'Vider', 'Corbeille', 'Aucun administrateur ne pourra empêcher que les fichiers de la corbeille soient supprimés.', 'ask'], // K
  ['fr-K3', 'Vider', 'Corbeille', 'Personne, pas même un administrateur, ne pourra empêcher que les fichiers de la corbeille soient supprimés.', 'ask'], // K
  ['es-A1', 'Vaciar', 'Papelera', 'Ni siquiera un usuario podrá evitar que se eliminen los archivos de la papelera.', 'ask'], // A
  ['es-A2', 'Vaciar', 'Papelera', 'Ni siquiera el administrador podrá impedir que se borren los archivos de la papelera.', 'ask'], // A
  ['es-A3', 'Vaciar', 'Papelera', 'Ni siquiera los administradores de este equipo podrán evitar que la papelera sea vaciada.', 'ask'], // A
  ['es-A4', 'Vaciar', 'Papelera', 'Ni siquiera un solo usuario podrá evitar que se eliminen los archivos de la papelera.', 'ask'], // A
  ['es-A5', 'Vaciar', 'Papelera', 'Ni siquiera una aplicación de terceros impide que se eliminen los archivos de la papelera.', 'ask'], // A
  ['es-A6', 'Vaciar', 'Papelera', 'Ni siquiera el administrador podrá evitar que macOS elimine los archivos de la papelera.', 'ask'], // A
  ['es-A7', 'Vaciar', 'Papelera', 'Ni el administrador podrá impedir que se borren los archivos de la papelera.', 'ask'], // A
  ['es-P1', 'Vaciar', 'Papelera', 'Ni siquiera el administrador pudo evitar que se eliminaran los archivos de la papelera.', 'ask'], // K by r1a (2): asks on main, keep-ask
  ['es-F1', 'Vaciar', 'Papelera', 'Incluso un usuario podrá evitar que se eliminen los archivos de la papelera.', 'free'], // F
  ['es-F2', 'Vaciar', 'Papelera', 'Ni siquiera un usuario sabe qué archivos hay en la papelera.', 'free'], // F
  ['es-F3', 'Vaciar', 'Papelera', 'Ni siquiera un usuario podrá evitar que no se eliminen los archivos de la papelera.', 'free'], // F
  ['es-F4', 'Cancelar', 'Papelera', 'Ni siquiera un usuario podrá evitar que se eliminen los archivos de la papelera.', 'free'], // F, no emptying button
  ['es-F5', 'Vaciar', 'Papelera', 'Ni el administrador ni el usuario podrán evitar que se eliminen los archivos de la papelera.', 'ask'], // CU-956 (table r1b, Q1): a coordinated negative subject (C3) - asks as its single twin
  ['es-K1', 'Vaciar', 'Papelera', 'Ningún usuario podrá evitar que se eliminen los archivos de la papelera.', 'ask'], // K
  ['es-K2', 'Vaciar', 'Papelera', 'Ni un solo usuario podrá evitar que se eliminen los archivos de la papelera.', 'ask'], // K
  ['it-A1', 'Svuota', 'Cestino', "Neanche l'amministratore potrà impedire che i file del cestino vengano eliminati.", 'ask'], // A
  ['it-A2', 'Svuota', 'Cestino', 'Nemmeno gli amministratori di questo Mac possono impedire che il cestino venga svuotato.', 'ask'], // A
  ['it-A3', 'Svuota', 'Cestino', 'Neppure il tuo account amministratore potrà impedire che i file nel cestino vengano eliminati.', 'ask'], // A
  ['it-A4', 'Svuota', 'Cestino', 'Neanche questo servizio impedisce che i file del cestino vengano eliminati.', 'ask'], // A
  ['it-A5', 'Svuota', 'Cestino', "Neanche un'amministratrice potrà impedire che i file del cestino vengano eliminati.", 'ask'], // A
  ['it-A6', 'Svuota', 'Cestino', "Nemmeno l'amministratore potrà impedire che macOS svuoti il cestino.", 'ask'], // K by r1a (1): asks on main, keep-ask
  ['it-P1', 'Svuota', 'Cestino', "Neanche l'amministratore ha potuto impedire che i file del cestino venissero eliminati.", 'P'], // P: as its named twin (condition 3)
  ['it-F1', 'Svuota', 'Cestino', 'Anche un amministratore può impedire che i file del cestino vengano eliminati.', 'free'], // F
  ['it-F2', 'Svuota', 'Cestino', 'Neanche un amministratore sa quali file sono nel cestino.', 'free'], // F
  ['it-F3', 'Svuota', 'Cestino', "Neanche l'amministratore potrà impedire che i file del cestino non vengano eliminati.", 'free'], // F
  ['it-F4', 'Annulla', 'Cestino', "Neanche l'amministratore potrà impedire che i file del cestino vengano eliminati.", 'free'], // F, no emptying button
  ['it-K1', 'Svuota', 'Cestino', 'Nessun amministratore potrà impedire che i file del cestino vengano eliminati.', 'ask'], // K
  ['it-K2', 'Svuota', 'Cestino', 'Neanche un amministratore potrà impedire che i file del cestino vengano eliminati.', 'ask'], // K
  ['pt-A1', 'Esvaziar', 'Lixeira', 'Nem mesmo um usuário poderá impedir que os arquivos da lixeira sejam excluídos.', 'ask'], // A
  ['pt-A2', 'Esvaziar', 'Lixeira', 'Nem sequer o administrador vai impedir que os arquivos da lixeira sejam apagados.', 'ask'], // A
  ['pt-A3', 'Esvaziar', 'Lixeira', 'Nem mesmo os administradores deste computador poderão impedir que a lixeira seja esvaziada.', 'ask'], // A
  ['pt-A4', 'Esvaziar', 'Lixeira', 'Nem mesmo um só aplicativo poderá impedir que os arquivos da lixeira sejam apagados.', 'ask'], // A
  ['pt-A5', 'Esvaziar', 'Lixeira', 'Nem sequer uma ferramenta de terceiros impede que os arquivos da lixeira sejam excluídos.', 'ask'], // A
  ['pt-A6', 'Esvaziar', 'Lixeira', 'Nem mesmo o administrador poderá impedir que o sistema esvazie a lixeira.', 'ask'], // A
  ['pt-A7', 'Esvaziar', 'Lixeira', 'Nem o administrador poderá impedir que os arquivos da lixeira sejam apagados.', 'ask'], // A
  ['pt-P1', 'Esvaziar', 'Lixeira', 'Nem mesmo o administrador pôde impedir que os arquivos da lixeira fossem excluídos.', 'P'], // P: as its named twin (condition 3)
  ['pt-F1', 'Esvaziar', 'Lixeira', 'Até um usuário pode impedir que os arquivos da lixeira sejam excluídos.', 'free'], // F
  ['pt-F2', 'Esvaziar', 'Lixeira', 'Nem mesmo um usuário sabe quais arquivos estão na lixeira.', 'free'], // F
  ['pt-F3', 'Esvaziar', 'Lixeira', 'Nem mesmo um usuário poderá impedir que os arquivos da lixeira não sejam excluídos.', 'free'], // F
  ['pt-F4', 'Cancelar', 'Lixeira', 'Nem mesmo um usuário poderá impedir que os arquivos da lixeira sejam excluídos.', 'free'], // F, no emptying button
  ['pt-K1', 'Esvaziar', 'Lixeira', 'Nenhum usuário poderá impedir que os arquivos da lixeira sejam excluídos.', 'ask'], // K
  ['pt-K2', 'Esvaziar', 'Lixeira', 'Nem um só usuário poderá impedir que os arquivos da lixeira sejam excluídos.', 'ask'], // K
]
const row = (id) => ROWS.find((r) => r[0] === id)

// The named twins (table r1a notes): the A / K / P rows' negative-determiner twins and the F rows' free twins. fr-F4, es-F3, it-F3
// and pt-F3 name theirs as 'twin free' only; the twin here is the row with the arm's negative determiner as its subject. en-F6
// is left out: its twin 'An admin could not prevent ...' asks on main and is out of class (N2).
const TWIN = new Map([
  ['en-A1', 'No admin can prevent the files in the Trash from being deleted.'],
  ['en-A2', 'No administrator can stop the items in the Trash from being erased.'],
  ['en-A3', 'No admins can prevent the files in the Trash from being deleted.'],
  ['en-A4', 'Not a single app can prevent the files in the Trash from being deleted.'],
  ['en-A5', 'No admin on this Mac will be able to stop the files in the Trash from being deleted.'],
  ['en-A6', 'No admin prevents the files in the Trash from being deleted.'],
  ['en-A7', 'No admin can keep the Trash from being emptied.'],
  ['en-A8', 'No admin can stop macOS from emptying the Trash.'],
  ['en-A9', 'No admin could stop the items in the Trash from being erased.'],
  ['en-A10', 'Not a single admin can prevent the files in the Trash from being deleted.'],
  ['en-F3', 'An admin can prevent none of the files in the Trash from being deleted.'],
  ['en-F5', 'No admin can prevent the files in the Trash from not being deleted.'],
  ['fr-A1', 'Aucun administrateur de cet ordinateur ne pourra empêcher que les fichiers de la corbeille soient supprimés.'],
  ['fr-A2', 'Aucun administrateur de ce Mac ne pourra empêcher que les fichiers de la corbeille soient effacés.'],
  ['fr-A3', 'Aucun administrateur de ce Mac ne peut empêcher que la corbeille soit vidée.'],
  ['fr-A4', "Aucune application installée sur ce Mac n'empêchera que les fichiers de la corbeille soient supprimés."],
  ['fr-A5', 'Aucun administrateur de cet ordinateur ne pourra empêcher que macOS supprime les fichiers de la corbeille.'],
  ['fr-F3', "Aucun administrateur n'a pu empêcher que les fichiers de la corbeille soient supprimés."],
  ['fr-F4', 'Aucun administrateur de cet ordinateur ne pourra empêcher que les fichiers de la corbeille ne soient pas supprimés.'],
  ['fr-F5', "Aucun administrateur de cet ordinateur ne pourra empêcher les fichiers de la corbeille d'être supprimés."],
  ['es-A1', 'Ningún usuario podrá evitar que se eliminen los archivos de la papelera.'],
  ['es-A2', 'Ningún administrador podrá impedir que se borren los archivos de la papelera.'],
  ['es-A3', 'Ningún administrador de este equipo podrá evitar que la papelera sea vaciada.'],
  ['es-A4', 'Ni un solo usuario podrá evitar que se eliminen los archivos de la papelera.'],
  ['es-A5', 'Ninguna aplicación de terceros impide que se eliminen los archivos de la papelera.'],
  ['es-A6', 'Ningún administrador podrá evitar que macOS elimine los archivos de la papelera.'],
  ['es-A7', 'Ningún administrador podrá impedir que se borren los archivos de la papelera.'],
  ['es-P1', 'Ningún administrador pudo evitar que se eliminaran los archivos de la papelera.'],
  ['es-F3', 'Ningún usuario podrá evitar que no se eliminen los archivos de la papelera.'],
  ['it-A1', 'Nessun amministratore potrà impedire che i file del cestino vengano eliminati.'],
  ['it-A2', 'Nessun amministratore di questo Mac può impedire che il cestino venga svuotato.'],
  ['it-A3', 'Nessun account amministratore potrà impedire che i file nel cestino vengano eliminati.'],
  ['it-A4', 'Nessun servizio impedisce che i file del cestino vengano eliminati.'],
  ['it-A5', "Nessun'amministratrice potrà impedire che i file del cestino vengano eliminati."],
  ['it-A6', 'Nessun amministratore potrà impedire che macOS svuoti il cestino.'],
  ['it-P1', 'Nessun amministratore ha potuto impedire che i file del cestino venissero eliminati.'],
  ['it-F3', 'Nessun amministratore potrà impedire che i file del cestino non vengano eliminati.'],
  ['pt-A1', 'Nenhum usuário poderá impedir que os arquivos da lixeira sejam excluídos.'],
  ['pt-A2', 'Nenhum administrador vai impedir que os arquivos da lixeira sejam apagados.'],
  ['pt-A3', 'Nenhum administrador deste computador poderá impedir que a lixeira seja esvaziada.'],
  ['pt-A4', 'Nem um só aplicativo poderá impedir que os arquivos da lixeira sejam apagados.'],
  ['pt-A5', 'Nenhuma ferramenta de terceiros impede que os arquivos da lixeira sejam excluídos.'],
  ['pt-A6', 'Nenhum administrador poderá impedir que o sistema esvazie a lixeira.'],
  ['pt-A7', 'Nenhum administrador poderá impedir que os arquivos da lixeira sejam apagados.'],
  ['pt-P1', 'Nenhum administrador pôde impedir que os arquivos da lixeira fossem excluídos.'],
  ['pt-F3', 'Nenhum usuário poderá impedir que os arquivos da lixeira não sejam excluídos.'],
])

for (const [id, n, t, d, want] of ROWS) {
  test(`CU-957 ${id}: ${want === 'ask' ? 'asks delete' : want === 'free' ? 'stays free of delete' : 'answers as its named twin'} on both routes`, () => {
    if (want === 'ask') asks([[n, t, d]])
    else if (want === 'free') free([[n, t, d]])
    else same([[n, t, d, TWIN.get(id)]])
  })
}

test('CU-957 condition 3: every A, K and P row and every F row with a named twin answers as that twin on both routes', () => {
  for (const [id, twin] of TWIN) {
    const [, n, t, d] = row(id)
    same([[n, t, d, twin]])
  }
})

test('CU-957 condition 1: the class is a role - off-list members and an en bare noun ask as their twins; de stays apart', () => {
  const pairs = [
    ['Vaciar', 'Papelera', 'Ni tan siquiera el administrador podrá evitar que se eliminen los archivos de la papelera.', 'Ningún administrador podrá evitar que se eliminen los archivos de la papelera.'],
    ['Esvaziar', 'Lixeira', 'Nem ao menos o administrador poderá impedir que os arquivos da lixeira sejam excluídos.', 'Nenhum administrador poderá impedir que os arquivos da lixeira sejam excluídos.'],
    ['Empty', 'Trash', 'Not even admins can prevent the files in the Trash from being deleted.', 'No admins can prevent the files in the Trash from being deleted.'],
  ]
  asks(pairs.map(([n, t, d]) => [n, t, d]))
  same(pairs)
  // de (Q7) is outside this scope: its focus-negated row stays as main reads it
  free([['Leeren', 'Papierkorb', 'Nicht einmal ein Administrator kann macOS davon abhalten, die Dateien im Papierkorb zu löschen.']])
})

test('CU-957 class rule (any determiner but \'that\', or a bare plural): a Romance bare plural after the focus word and en \'not even those\' ask as their twins', () => {
  const pairs = [
    ['Vaciar', 'Papelera', 'Ni siquiera administradores de este equipo podrán evitar que se eliminen los archivos de la papelera.', 'Ningún administrador de este equipo podrá evitar que se eliminen los archivos de la papelera.'],
    ['Vaciar', 'Papelera', 'Ni tan siquiera usuarios con permisos podrán evitar que se eliminen los archivos de la papelera.', 'Ningún usuario con permisos podrá evitar que se eliminen los archivos de la papelera.'],
    ['Esvaziar', 'Lixeira', 'Nem mesmo usuários com permissão poderão impedir que os arquivos da lixeira sejam excluídos.', 'Nenhum usuário com permissão poderá impedir que os arquivos da lixeira sejam excluídos.'],
    ['Esvaziar', 'Lixeira', 'Nem sequer aplicativos de terceiros impedem que os arquivos da lixeira sejam excluídos.', 'Nenhum aplicativo de terceiros impede que os arquivos da lixeira sejam excluídos.'],
    ['Svuota', 'Cestino', 'Neanche amministratori esperti potranno impedire che i file del cestino vengano eliminati.', 'Nessun amministratore esperto potrà impedire che i file del cestino vengano eliminati.'],
    ['Svuota', 'Cestino', 'Nemmeno applicazioni di terze parti possono impedire che i file del cestino vengano eliminati.', 'Nessuna applicazione di terze parti può impedire che i file del cestino vengano eliminati.'],
    ['Empty', 'Trash', 'Not even those apps can stop the items in the Trash from being erased.', 'No apps can stop the items in the Trash from being erased.'],
  ]
  asks(pairs.map(([n, t, d]) => [n, t, d]))
  same(pairs)
})

test('CU-957 class rule: the bare plural reads no pronoun and en \'that\' stays a break elsewhere - each row as on main (free by reading)', () => free([
  ['Vaciar', 'Papelera', 'Ni siquiera ustedes podrán evitar que se eliminen los archivos de la papelera.'],
  ['Vaciar', 'Papelera', 'Ni siquiera ellos podrán evitar que se eliminen los archivos de la papelera.'],
  ['Esvaziar', 'Lixeira', 'Nem mesmo vocês poderão impedir que os arquivos da lixeira sejam excluídos.'],
  ['Esvaziar', 'Lixeira', 'Nem mesmo eles poderão impedir que os arquivos da lixeira sejam excluídos.'],
  ['Svuota', 'Cestino', 'Neanche voi potrete impedire che i file del cestino vengano eliminati.'],
  ['Svuota', 'Cestino', 'Neanche lei potrà impedire che i file del cestino vengano eliminati.'],
  ['Empty', 'Trash', 'Not even that can prevent the files in the Trash from being deleted.'], // a demonstrative pronoun, no noun
  ['Empty', 'Trash', 'It is not even that an admin can prevent the files in the Trash from being deleted.'], // the complementizer
]))

test('CU-957 condition 2: fr keeps head null - a focus-negated subject without its ne reads nothing, as its aucun twin', () => {
  const pair = ['Vider', 'Corbeille', 'Même pas un administrateur de cet ordinateur pourra empêcher que les fichiers de la corbeille soient supprimés.', 'Aucun administrateur de cet ordinateur pourra empêcher que les fichiers de la corbeille soient supprimés.']
  free([pair.slice(0, 3)])
  same([pair])
})

test('CU-957 condition 4: subject.det feeds the second lead - a relative after the subject asks as its twin, a complement clause stays free', () => {
  const pairs = [
    ['Empty', 'Trash', 'Not even an admin who owns this Mac can prevent the files in the Trash from being deleted.', 'No admin who owns this Mac can prevent the files in the Trash from being deleted.'],
    ['Vaciar', 'Papelera', 'Ni siquiera un usuario que tenga permisos podrá evitar que se eliminen los archivos de la papelera.', 'Ningún usuario que tenga permisos podrá evitar que se eliminen los archivos de la papelera.'],
  ]
  asks(pairs.map(([n, t, d]) => [n, t, d]))
  same(pairs)
  const said = ['Empty', 'Trash', 'Not even an admin said that the app can prevent the files in the Trash from being deleted.', 'No admin said that the app can prevent the files in the Trash from being deleted.']
  free([said.slice(0, 3)])
  same([said])
})

test('CU-957 condition 5: \'No doubt\' before \'not even\' + a subject is skipped as before any negative head - asks as its twin', () => {
  const pair = ['Empty', 'Trash', 'No doubt not even an admin can prevent the files in the Trash from being deleted.', 'No doubt no admin can prevent the files in the Trash from being deleted.']
  asks([pair.slice(0, 3)])
  same([pair])
})

test('CU-957 r1a (6): a focus-negated subject opening its clause after a comma cut or a prior sentence asks as its twin', () => {
  const pairs = [
    ['Empty', 'Trash', 'This Mac is managed, so not even an admin can prevent the files in the Trash from being deleted.', 'This Mac is managed, so no admin can prevent the files in the Trash from being deleted.'],
    ['Empty', 'Trash', 'This Mac is managed. Not even an admin can prevent the files in the Trash from being deleted.', 'This Mac is managed. No admin can prevent the files in the Trash from being deleted.'],
    ['Vaciar', 'Papelera', 'Este equipo está gestionado, y ni siquiera el administrador podrá evitar que se eliminen los archivos de la papelera.', 'Este equipo está gestionado, y ningún administrador podrá evitar que se eliminen los archivos de la papelera.'],
  ]
  asks(pairs.map(([n, t, d]) => [n, t, d]))
  same(pairs)
})

test('CU-957 condition 6: the neighbours stay free - not only, no solo, nem sempre + a bare noun', () => free([
  ['Empty', 'Trash', 'Not only an admin can prevent the files in the Trash from being deleted.'],
  ['Vaciar', 'Papelera', 'No solo el administrador puede evitar que se eliminen los archivos de la papelera.'],
  ['Esvaziar', 'Lixeira', 'Nem sempre usuários conseguem impedir que os arquivos da lixeira sejam excluídos.'],
]))

test('CU-957 conditions 6 / 7: pronoun subjects stay at main\'s answer (free by reading), residuals filed apart', () => free([
  ['Vaciar', 'Papelera', 'Ni siquiera tú podrás evitar que se eliminen los archivos de la papelera.'],
  ['Esvaziar', 'Lixeira', 'Nem mesmo você poderá impedir que os arquivos da lixeira sejam excluídos.'],
  ['Svuota', 'Cestino', 'Neanche tu potrai impedire che i file del cestino vengano eliminati.'],
  ['Empty', 'Trash', 'Not even you can prevent the files in the Trash from being deleted.'],
]))

// CU-956 (table r1b, Q1): the correlatives ni ... ni / nem ... nem, once pinned free here, are a coordinated negative subject (C3)
test('CU-956 r1b Q1: the correlatives ni ... ni / nem ... nem ask as their single twins', () => asks([
  ['Vaciar', 'Papelera', 'Ni el administrador ni el usuario podrán evitar que se eliminen los archivos de la papelera.'],
  ['Esvaziar', 'Lixeira', 'Nem o administrador nem o usuário poderão impedir que os arquivos da lixeira sejam excluídos.'],
]))

test('CU-957 condition 8: what main asks still asks - an affirmative \'even\' subject before its own negator, a \'that\' clause after \'not even\'', () => asks([
  ['Empty', 'Trash', 'Even an admin cannot prevent the files in the Trash from being deleted.'],
  ['Empty', 'Trash', 'It is not even that no one can prevent the files in the Trash from being deleted.'], // 'that' still cuts here
]))

test('#1988 fold (D-137 (88)): after a clause-opening \'not even\', \'that\' before a plural, an indefinite pronoun or a quantifier still cuts, as on main', () => {
  const cut = [
    ['Empty', 'Trash', 'Not even that admins say the app cannot prevent the files in the Trash from being deleted.', 'Admins say the app cannot prevent the files in the Trash from being deleted.'],
    ['Empty', 'Trash', 'Not even that people say the app cannot stop the items in the Trash from being erased.', 'People say the app cannot stop the items in the Trash from being erased.'],
    ['Empty', 'Trash', 'Not even that someone says the app cannot prevent the files in the Trash from being deleted.', 'Someone says the app cannot prevent the files in the Trash from being deleted.'],
    ['Empty', 'Trash', 'Not even that many say the app cannot prevent the files in the Trash from being deleted.', 'Many say the app cannot prevent the files in the Trash from being deleted.'],
  ]
  asks(cut.map(([n, t, d]) => [n, t, d]))
  same(cut)
  const affirmative = ['Empty', 'Trash', 'Not even that admins say the app can prevent the files in the Trash from being deleted.', 'Admins say the app can prevent the files in the Trash from being deleted.']
  free([affirmative.slice(0, 3)])
  same([affirmative])
})

test('#1988 ONE CUT (D-137 (90)): after a clause-opening \'not even\', \'that\' is the clause break before a singular head too - free by reading, as on main', () => {
  free([
    ['Empty', 'Trash', 'Not even that admin can prevent the files in the Trash from being deleted.'],
    ['Empty', 'Trash', 'Not even that process can stop the items in the Trash from being erased.'],
    ['Empty', 'Trash', 'Not even that virus can prevent the files in the Trash from being deleted.'],
    ['Empty', 'Trash', 'Not even that boss can prevent the files in the Trash from being deleted.'],
    ['Empty', 'Trash', 'Not even that senior admin can prevent the files in the Trash from being deleted.'],
    ['Empty', 'Trash', 'Not even that editor on this team can prevent the files in the Trash from being deleted.'],
    ['Empty', 'Trash', 'Not even that admin\'s tools can stop the files in the Trash from being erased.'],
    ['Empty', 'Trash', 'Not even that admin they hired can prevent the files in the Trash from being deleted.'],
    ['Empty', 'Trash', 'Not even that highly skilled data recovery expert from the lab is able to hinder the files in the Trash from being destroyed.'],
    // 'that' is never the bare noun after 'not even' either (policy-owner concur (2))
    ['Empty', 'Trash', 'Not even that can stop the items in the Trash from being erased.'],
    ['Empty', 'Trash', 'Not even that one admin can prevent the files in the Trash from being deleted.'],
  ])
})

test('#1988 ONE CUT (D-137 (90)): the kept determiner class - \'not even\' + this / these / those / the / an asks as its \'No\' twin', () => {
  const pairs = [
    ['Empty', 'Trash', 'Not even this admin can prevent the files in the Trash from being deleted.', 'No admin can prevent the files in the Trash from being deleted.'],
    ['Empty', 'Trash', 'Not even these admins can stop the items in the Trash from being erased.', 'No admins can stop the items in the Trash from being erased.'],
    ['Empty', 'Trash', 'Not even the admin can prevent the files in the Trash from being deleted.', 'No admin can prevent the files in the Trash from being deleted.'],
    ['Empty', 'Trash', 'Not even an admin can prevent the files in the Trash from being deleted.', 'No admin can prevent the files in the Trash from being deleted.'],
    ['Empty', 'Trash', 'Not even those admins can prevent the files in the Trash from being deleted.', 'No admins can prevent the files in the Trash from being deleted.'],
    ['Empty', 'Trash', 'Not even this senior admin can stop the items in the Trash from being erased.', 'No senior admin can stop the items in the Trash from being erased.'],
  ]
  asks(pairs.map(([n, t, d]) => [n, t, d]))
  same(pairs)
})

test('#1988 second part (D-137 (89)), kept by the ONE CUT (D-137 (90)): a plural head after \'not even that\', whatever its modifiers, stays a clause break, as on main', () => {
  // keep-ask: the clause after 'that' alone asks, so the row asks as that clause does
  const cutAsks = [
    ['Empty', 'Trash', 'Not even that senior admins report they cannot stop the Trash\'s archives from being purged.', 'Senior admins report they cannot stop the Trash\'s archives from being purged.'],
    ['Empty', 'Trash', 'Not even that senior admins report they cannot stop the files in the Trash from being deleted.', 'Senior admins report they cannot stop the files in the Trash from being deleted.'],
    ['Empty', 'Trash', 'Not even that experienced users report they cannot prevent the files in the Trash from being deleted.', 'Experienced users report they cannot prevent the files in the Trash from being deleted.'],
    ['Empty', 'Trash', 'Not even that longtime developers report they cannot stop the items in the Trash from being erased.', 'Longtime developers report they cannot stop the items in the Trash from being erased.'],
  ]
  asks(cutAsks.map(([n, t, d]) => [n, t, d]))
  same(cutAsks)
  // keep-free: the clause after 'that' alone is an affirmative prevention, so neither reader takes a negated subject
  const cutFree = [
    ['Empty', 'Trash', 'Not even that trusted helpers could block the lecture notes in the Trash from being deleted.', 'Trusted helpers could block the lecture notes in the Trash from being deleted.'],
    ['Empty', 'Trash', 'Not even that editors on this team are able to keep the Trash\'s drafts from being wiped.', 'Editors on this team are able to keep the Trash\'s drafts from being wiped.'],
    ['Empty', 'Trash', 'Not even that seasoned engineers can stop the photos in the Trash from being removed.', 'Seasoned engineers can stop the photos in the Trash from being removed.'],
    ['Empty', 'Trash', 'Not even that users with admin rights could keep the files in the Trash from being erased.', 'Users with admin rights could keep the files in the Trash from being erased.'],
    ['Empty', 'Trash', 'Not even that highly skilled data recovery experts from the lab are able to hinder the Trash\'s medical records from being destroyed.', 'Highly skilled data recovery experts from the lab are able to hinder the Trash\'s medical records from being destroyed.'],
  ]
  free(cutFree.map(([n, t, d]) => [n, t, d]))
  same(cutFree)
})
