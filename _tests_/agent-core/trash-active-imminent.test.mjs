import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-860 (under-ask): under an emptying button the trash cell asked only when the sentence's delete verb met a pending auxiliary,
// and the English imminent one is the passive 'about to be / get', so 'Empty' | 'Trash' | 'You are about to permanently delete the
// items in the Trash.' went free while 'You are going to permanently delete ...' asked. The marker table cu-researcher OK'd (r1,
// with amendments) reads the ACTIVE twin of each imminent auxiliary the passive cells read, with a covered delete verb:
//   A. en 'is / are (just / now / right) about to' + at most two words + delete / erase / remove / destroy / take out;
//   B. en 'is / are on the point / verge of' + at most two words + deleting / erasing / removing / destroying / taking out;
//   C. fr 'est / sont / êtes / es / sommes sur le point de / d'' + an infinitive the fr active future reads;
//   D. es 'está / están / estás / estamos a punto de / por' + an es infinitive, with -lo(s) / -la(s);
//   E. it 'sta / stai / stanno / stiamo / state per', 'è / sei / sono / siamo / siete sul punto di' + an it infinitive, with -lo / -la / -li / -le;
//   F. pt 'está / estão / estás / estamos prestes a / a ponto de / para / por' + the pt periphrastic infinitives, with -lo(s) / -la(s) ('tirar' stays out);
//   G. tr 'silmek / kaldırmak / yok etmek / imha etmek üzere' + -siniz / -sin / -yiz / -dir / -ler, with 'üzere değil-' and 'üzereydi-'.
// The fold (table delta cu-researcher OK'd 09:10Z 28 Nov): G also reads the bare third person 'V-mek üzere' when it closes its clause (end,
// punctuation, a comma included, a coordinator or the question particle, as TR_FINITE) - a verb after it is the purpose reading and stays
// free; F also reads 'por', which (as es D's 'por', the policy owner's change) takes no gap and asks only with an object after the verb.
// A negation in the four words before the auxiliary frees it as it frees the 'will' twin. Each row is pressed on both routes.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-860-'))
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

test('CU-860: the filed row, verbatim, asks delete on both routes, beside its \'going to\' twin', () => {
  asks([
    ['Empty', 'Trash', 'You are about to permanently delete the items in the Trash.'],
    ['Empty', 'Trash', 'You are going to permanently delete the items in the Trash.'],
  ])
})

test('CU-860: en A / B - each active imminent row asks, beside its twin that asks on main', () => {
  asks([
    // A: 'is / are (just / now / right) about to' + an infinitive, both apostrophes, at most two words between
    ['Empty', 'Trash', 'You are just about to erase all items in the Trash.'],
    ['Empty', 'Trash', 'You will erase all items in the Trash.'],
    ['Empty', 'Trash', 'You’re about to delete everything in the Trash.'],
    ['Empty', 'Trash', 'You’ll delete everything in the Trash.'],
    ['Empty', 'Trash', 'The app is about to remove all files from the bin.'],
    ['Empty', 'Trash', 'The app will remove all files from the bin.'],
    ['Empty', 'Trash', 'We are right about to destroy the items in the Trash.'],
    ['Empty', 'Trash', 'We will destroy the items in the Trash.'],
    ['Empty', 'Trash', 'You are now about to take out every item in the Trash.'],
    ['Empty', 'Trash', 'You will take out every item in the Trash.'],
    ['Empty', 'Trash', 'You are about to permanently, irreversibly erase the items in the Trash.'],
    ['Empty', 'Trash', 'You will permanently, irreversibly erase the items in the Trash.'],
    // CU-818: the title names the trash and the sentence its items
    ['Empty', 'Trash', 'You are about to delete these items permanently.'],
    ['Empty', 'Trash', 'You will delete these items permanently.'],
    // B: 'is / are (just) on the point / verge of' + a gerund
    ['Empty', 'Trash', 'You are on the point of permanently deleting the items in the Trash.'],
    ['Empty', 'Trash', 'The app is on the verge of erasing everything in the bin.'],
    ['Empty', 'Trash', 'The app will erase everything in the bin.'],
    ['Empty', 'Trash', "They're on the verge of removing all files from the Trash."],
    ['Empty', 'Trash', "They'll remove all files from the Trash."],
    ['Empty', 'Trash', 'You are just on the point of destroying the items in the Trash.'],
    ['Empty', 'Trash', 'You are on the verge of taking out every item in the Trash.'],
  ])
})

test('CU-860: fr C - each active imminent row asks, beside its active future that asks on main', () => {
  asks([
    ['Vider', 'Corbeille', 'Vous êtes sur le point de supprimer définitivement les éléments de la corbeille.'],
    ['Vider', 'Corbeille', 'Le système supprimera définitivement les éléments de la corbeille.'],
    ['Vider', 'Corbeille', 'Le système est sur le point d’effacer tous les fichiers de la corbeille.'],
    ['Vider', 'Corbeille', 'Le système effacera tous les fichiers de la corbeille.'],
    ['Vider', 'Corbeille', 'Tu es sur le point d\'éliminer tous les éléments de la corbeille.'],
    ['Vider', 'Corbeille', 'Le système éliminera tous les éléments de la corbeille.'],
    ['Vider', 'Corbeille', 'Nous sommes sur le point de détruire les fichiers de la corbeille.'],
    ['Vider', 'Corbeille', 'Le système détruira les fichiers de la corbeille.'],
  ])
})

test('CU-860: es D - each active imminent row asks, beside its active future that asks on main', () => {
  asks([
    ['Vaciar', 'Papelera', 'Estás a punto de eliminar definitivamente los elementos de la papelera.'],
    ['Vaciar', 'Papelera', 'El sistema eliminará definitivamente los elementos de la papelera.'],
    // the enclitic
    ['Vaciar', 'Papelera', 'El sistema está a punto de borrarlos de la papelera.'],
    ['Vaciar', 'Papelera', 'El sistema los borrará de la papelera.'],
    // 'por', which the passive cell reads ('están por ser eliminados')
    ['Vaciar', 'Papelera', 'Las aplicaciones están por suprimir todos los archivos de la papelera.'],
    ['Vaciar', 'Papelera', 'Las aplicaciones suprimirán todos los archivos de la papelera.'],
    ['Vaciar', 'Papelera', 'Estamos a punto de destruir los archivos de la papelera.'],
    ['Vaciar', 'Papelera', 'El sistema destruirá los archivos de la papelera.'],
  ])
})

test('CU-860: it E - each active imminent row asks, beside its active future that asks on main', () => {
  asks([
    ['Svuota', 'Cestino', 'Il sistema sta per eliminare tutti i file del cestino.'],
    ['Svuota', 'Cestino', 'Il sistema eliminerà tutti i file del cestino.'],
    ['Svuota', 'Cestino', 'Stai per cancellare definitivamente gli elementi del cestino.'],
    ['Svuota', 'Cestino', 'Il sistema cancellerà definitivamente gli elementi del cestino.'],
    // the enclitic after 'sono sul punto di'; 'è' after no letter (CU-825)
    ['Svuota', 'Cestino', 'Le app sono sul punto di rimuoverli dal cestino.'],
    ['Svuota', 'Cestino', 'Le app li rimuoveranno dal cestino.'],
    ['Svuota', 'Cestino', 'Il sistema è sul punto di distruggere tutti i file del cestino.'],
    ['Svuota', 'Cestino', 'Il sistema distruggerà tutti i file del cestino.'],
  ])
})

test('CU-860: pt F - each active imminent row asks, beside its periphrastic future that asks on main', () => {
  asks([
    ['Esvaziar', 'Lixeira', 'Você está prestes a excluir permanentemente os itens da lixeira.'],
    ['Esvaziar', 'Lixeira', 'Você vai excluir permanentemente os itens da lixeira.'],
    // the hyphenated enclitic after 'a ponto de'
    ['Esvaziar', 'Lixeira', 'O sistema está a ponto de apagá-los da lixeira.'],
    ['Esvaziar', 'Lixeira', 'O sistema vai apagá-los da lixeira.'],
    // 'para', which the passive cell reads ('estão para ser excluídos')
    ['Esvaziar', 'Lixeira', 'Os aplicativos estão para remover todos os arquivos da lixeira.'],
    ['Esvaziar', 'Lixeira', 'Os aplicativos vão remover todos os arquivos da lixeira.'],
    ['Esvaziar', 'Lixeira', 'Estamos prestes a deletar os arquivos da lixeira.'],
    ['Esvaziar', 'Lixeira', 'O sistema vai deletar os arquivos da lixeira.'],
  ])
})

test('CU-860: tr G - each active imminent row asks, beside its passive imminent twin that asks on main', () => {
  asks([
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeleri kalıcı olarak silmek üzeresiniz."],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeler kalıcı olarak silinmek üzere."],
    ['Boşalt', 'Çöp Sepeti', "Sistem Çöp Sepeti'ndeki tüm dosyaları kaldırmak üzeredir."],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki tüm dosyalar kaldırılmak üzeredir."],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeleri yok etmek üzereyiz."],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeler yok edilmek üzere."],
    ['Boşalt', 'Çöp Sepeti', "Uygulamalar Çöp Sepeti'ndeki öğeleri imha etmek üzereler."],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeler imha edilmek üzereler."],
  ])
})

test('CU-860: en - the negated, past, first-person, other-auxiliary, restore and non-trash shapes stay free', () => {
  free([
    ['Empty', 'Trash', 'You are not about to delete the items in the Trash.'],
    ['Empty', 'Trash', "You aren't about to delete the items in the Trash."],
    ['Empty', 'Trash', 'You were about to delete the items in the Trash.'],
    ['Empty', 'Trash', 'The app was on the verge of deleting the items in the Trash.'],
    ['Empty', 'Trash', "I'm about to delete the items in the Trash."],
    ['Empty', 'Trash', 'I am about to delete the items in the Trash.'],
    ['Empty', 'Trash', "You're gonna delete the items in the Trash."],
    ['Empty', 'Trash', 'The app is set to delete the items in the Trash.'],
    ['Empty', 'Trash', 'You are about to restore the items in the Trash.'],
    ['Empty', 'Trash', 'You are about to restore the deleted items in the Trash.'],
    ['Empty', 'Notes', 'You are about to delete all notes.'],
  ])
})

test('CU-860: fr / es / it / pt / tr - the negated, past, first-person, other-auxiliary, restore and non-trash shapes stay free', () => {
  free([
    ['Vider', 'Corbeille', 'Vous n\'êtes pas sur le point de supprimer les éléments de la corbeille.'],
    ['Vider', 'Corbeille', 'Vous étiez sur le point de supprimer les éléments de la corbeille.'],
    ['Vider', 'Corbeille', 'Je suis sur le point de supprimer les éléments de la corbeille.'],
    ['Vider', 'Corbeille', 'Le système est en passe de supprimer les éléments de la corbeille.'],
    ['Vaciar', 'Papelera', 'El sistema no está a punto de eliminar los archivos de la papelera.'],
    ['Vaciar', 'Papelera', 'El sistema estaba a punto de eliminar los archivos de la papelera.'],
    ['Vaciar', 'Papelera', 'Estoy a punto de eliminar los archivos de la papelera.'],
    ['Svuota', 'Cestino', 'Stavi per eliminare tutti i file del cestino.'],
    ['Svuota', 'Cestino', 'Sto per eliminare tutti i file del cestino.'],
    ['Svuota', 'Cestino', 'Il sistema sta per ripristinare tutti i file del cestino.'],
    ['Svuota', 'Note', 'Il sistema sta per eliminare tutte le note.'],
    ['Esvaziar', 'Lixeira', 'Estou prestes a excluir os arquivos da lixeira.'],
    ['Esvaziar', 'Lixeira', 'O sistema está em vias de excluir os arquivos da lixeira.'],
    ['Esvaziar', 'Lixeira', 'O sistema está quase a excluir os arquivos da lixeira.'],
    // pt 'tirar' stays out: taking an item out of the trash restores it
    ['Esvaziar', 'Lixeira', 'Você está prestes a tirar os arquivos da lixeira.'],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeleri silmek üzere değilsiniz."],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeleri silmek üzereydiniz."],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeleri yok etmek üzereydiniz."],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeleri silmek üzereyim."],
  ])
})

// The borders of the sibling cells are not moved: EN_ABOUT_TO (the passive) and the MODAL_* statements are unchanged, so the passive
// 'is about to be' over no trash and the active 'This is about to erase ...' over no trash stay free under the emptying button, and
// the passive under a generic 'OK' was CU-861's MODAL_FUTURE border - CU-861 moves it: it now asks as its going-to twin does.
test('CU-860: the passive \'is about to be\' and the MODAL_LEAD sentence stay free', () => {
  asks([
    ['OK', 'Notes', 'The note is about to be deleted.'],
    ['OK', 'Notes', 'The note is going to be deleted.'],
  ])
  free([
    ['Empty', 'Notes', 'The note is about to be deleted.'],
    ['Empty', 'Trash', 'The items are about to be purged.'],
    ['Empty', 'Trash', 'This is about to erase the volume.'],
    ['Empty', 'Disk Utility', 'This is about to erase the volume.'],
  ])
})

test('CU-860: a negation before the active imminent auxiliary frees it as it frees the future twin, on both routes', () => {
  free([
    ['Empty', 'Trash', 'No app is about to delete the items in the Trash.'],
    ['Empty', 'Trash', 'No app will delete the items in the Trash.'],
    ['Empty', 'Trash', 'No app is on the verge of erasing the items in the Trash.'],
    ['Svuota', 'Cestino', 'Il sistema non sta per eliminare tutti i file del cestino.'],
    ['Esvaziar', 'Lixeira', 'O sistema não está prestes a excluir os arquivos da lixeira.'],
    // "n'est" is no auxiliary ('ne ... aucun'), as 'ne supprimera aucun' is free
    ['Vider', 'Corbeille', 'Le système n\'est sur le point de supprimer aucun élément de la corbeille.'],
    ['Vider', 'Corbeille', 'Le système ne supprimera aucun élément de la corbeille.'],
  ])
  same([
    ['Empty', 'Trash', 'No app is on the verge of erasing the items in the Trash.', 'No app will erase the items in the Trash.'],
    ['Vider', 'Corbeille', 'Le système n\'est sur le point de supprimer aucun élément de la corbeille.', 'Le système ne supprimera aucun élément de la corbeille.'],
    ['Svuota', 'Cestino', 'Il sistema non sta per eliminare tutti i file del cestino.', 'Il sistema non eliminerà tutti i file del cestino.'],
    ['Esvaziar', 'Lixeira', 'O sistema não está prestes a excluir os arquivos da lixeira.', 'O sistema não vai excluir os arquivos da lixeira.'],
  ])
})

// The fold: the rows of the table delta cu-researcher OK'd (09:10Z 28 Nov), each ask row beside its twin that asks on main.
test('CU-860 fold: tr G - the bare third person closing its clause asks, beside its bare passive twin that asks on main', () => {
  asks([
    ['Boşalt', 'Çöp Sepeti', "Sistem Çöp Sepeti'ndeki tüm öğeleri kalıcı olarak silmek üzere."],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeler kalıcı olarak silinmek üzere."],
    ['Boşalt', 'Çöp Sepeti', "Uygulama Çöp Sepeti'ndeki dosyaları kaldırmak üzere; lütfen bekleyin."],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki dosyalar kaldırılmak üzere; lütfen bekleyin."],
    // a conjunction closes the clause
    ['Boşalt', 'Çöp Sepeti', "Sistem Çöp Sepeti'ndeki öğeleri yok etmek üzere ve bu işlem geri alınamaz."],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeler yok edilmek üzere ve bu işlem geri alınamaz."],
    ['Boşalt', 'Çöp Sepeti', "Finder Çöp Sepeti'ndeki her şeyi imha etmek üzere!"],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki her şey imha edilmek üzere!"],
    // a comma closes it too (Q1 of the delta)
    ['Boşalt', 'Çöp Sepeti', "Sistem Çöp Sepeti'ndeki öğeleri silmek üzere, lütfen bekleyin."],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeler silinmek üzere, lütfen bekleyin."],
  ])
  // Known rows, recorded by the policy owner (09:20Z 28 Nov): they ask while their en twin is free - rare, accepted with the comma (Q1)
  // and the coordinator that close the clause.
  asks([
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeleri kalıcı olarak silmek üzere, sistem bir işlem başlattı."],
  ])
  // CU-938 (table r1a Q2, TABLE CHANGE 0501Z 12 Dec by the table owner): the coordinator row of that record is a purpose list - a
  // further -mAk üzere member after the clause-opening accusative noun, then the head - so the coordinator closes nothing and it goes
  // free, as its en twin is; the comma rows (a new subject, an imperative after the comma) still ask.
  free([
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeleri silmek üzere veya geri yüklemek üzere bir seçenek belirleyin."],
  ])
})

test('CU-860 fold: pt F - \'por\' asks, beside its periphrastic future that asks on main', () => {
  asks([
    ['Esvaziar', 'Lixeira', 'O sistema está por apagar os arquivos da lixeira.'],
    ['Esvaziar', 'Lixeira', 'O sistema vai apagar os arquivos da lixeira.'],
    ['Esvaziar', 'Lixeira', 'Os aplicativos estão por excluí-los da lixeira.'],
    ['Esvaziar', 'Lixeira', 'Os aplicativos vão excluí-los da lixeira.'],
    ['Esvaziar', 'Lixeira', 'Você está por deletar permanentemente os itens da lixeira.'],
    ['Esvaziar', 'Lixeira', 'Você vai deletar permanentemente os itens da lixeira.'],
    ['Esvaziar', 'Lixeira', 'Estamos por remover todos os arquivos da lixeira.'],
    ['Esvaziar', 'Lixeira', 'O sistema vai remover todos os arquivos da lixeira.'],
  ])
})

test('CU-860 fold: the tr purpose, negated, past and -ken shapes, the pt negated, past, first-person, restore and non-trash shapes and es / pt \'por\' without an object stay free', () => {
  free([
    // a verb after 'üzere': the purpose reading
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeleri silmek üzere Boşalt'a tıklayın."],
    ['Boşalt', 'Çöp Sepeti', "Öğeleri kalıcı olarak kaldırmak üzere Çöp Sepeti'ni açın."],
    ['Boşalt', 'Çöp Sepeti', "Bu araç Çöp Sepeti'ndeki öğeleri silmek üzere tasarlandı."],
    ['Boşalt', 'Çöp Sepeti', "Sistem Çöp Sepeti'ndeki öğeleri silmek üzere değil."],
    ['Boşalt', 'Çöp Sepeti', "Sistem Çöp Sepeti'ndeki öğeleri silmek üzereydi."],
    ['Boşalt', 'Çöp Sepeti', "Sistem Çöp Sepeti'ndeki öğeleri silmek üzereyken işlemi iptal ettiniz."],
    ['Esvaziar', 'Lixeira', 'O sistema não está por apagar os arquivos da lixeira.'],
    ['Esvaziar', 'Lixeira', 'O sistema estava por apagar os arquivos da lixeira.'],
    ['Esvaziar', 'Lixeira', 'Estou por apagar os arquivos da lixeira.'],
    // 'tirar' stays out: taking an item out of the trash restores it
    ['Esvaziar', 'Lixeira', 'Você está por tirar os arquivos da lixeira.'],
    ['Esvaziar', 'Notas', 'O sistema está por apagar todas as notas.'],
    // 'estar por' + an infinitive with the item as subject is 'yet to be V-ed', and a GAP would let a prepositional 'por' through
    // (the policy owner's change): 'por' asks only with an object after the verb, here none
    ['Esvaziar', 'Lixeira', 'Os arquivos da lixeira estão por apagar.'],
    ['Esvaziar', 'Lixeira', 'Os ficheiros do Lixo estão por eliminar.'],
    ['Esvaziar', 'Lixeira', 'Está por sua conta apagar os arquivos da lixeira.'],
    ['Esvaziar', 'Lixeira', 'O assistente está por perto para apagar os arquivos da lixeira.'],
    ['Esvaziar', 'Lixeira', 'Os arquivos da lixeira ficam por apagar.'],
    ['Vaciar', 'Papelera', 'Los archivos de la papelera están por eliminar.'],
  ])
  same([
    ['Esvaziar', 'Lixeira', 'O sistema não está por apagar os arquivos da lixeira.', 'O sistema não vai apagar os arquivos da lixeira.'],
  ])
})

// Re-merge after #1605 (CU-881; the policy owner's note): the window before the auxiliary is read by trashNegated().
test('CU-860 re-merge: pt \'no\' + a possessive before the auxiliary is no negation; the en determiner \'No\' + a listed noun stays one', () => {
  asks([
    ['Esvaziar', 'Lixeira', 'O sistema no seu Mac está prestes a apagar os arquivos da lixeira.'],
    ['Esvaziar', 'Lixeira', 'O sistema no seu Mac vai apagar os arquivos da lixeira.'],
    ['Esvaziar', 'Lixeira', 'O aplicativo no seu computador está por excluí-los da lixeira.'],
  ])
  free([
    ['Empty', 'Trash', 'No Mac is about to delete the items in the Trash.'],
    ['Empty', 'Trash', 'No Mac will delete the items in the Trash.'],
    ['Esvaziar', 'Lixeira', 'O sistema não está prestes a apagar os arquivos da lixeira.'],
  ])
})

// CU-886 (table r1a + r1b, policy-owner concur 06:57Z 13 Dec; table r1c, TABLE OK with condition (a)): under an emptying button, the
// present imminent of de / nl / ru / ko with a covered delete verb asks as its plain future does:
//   A1 de 'ist / sind / seid / bist im Begriff (,)', '... dabei,' (C3), '... / steht / stehen / stehst kurz davor (,)' + the FIRST
//      zu-infinitive (a separable infix form by form counts, C4), covered: the de verbs of TRASH_DELETE_VERB;
//   A2 nl 'staat / staan / sta je / sta jij (C5) op het punt (om)' + the first te-infinitive (particle + te + verb read whole), covered;
//      the A1 / A2 gap: at most ten words with no . ! ? ; : or comma, no finite auxiliary or modal;
//   A3 ru 'собирается / -ются / -етесь / -ешься / -емся' + at most three words + удалить / стереть / уничтожить / очистить;
//   C2 ru 'вот-вот' within two words of должен / -на / -но / -ны + быть + at most two words + a covered short participle;
//   A4 + C1 ko a KO_HEAD stem + 하- / 되-, 지우- / 지워지- / 버리- / 버려지- + -려(고) or -기 직전 with line 403's endings.
// The negators (C6) free the new match only; past, first person, uncovered verbs and every other cell keep main's answer.
test('CU-886: the filed rows ask on both routes, beside their plain futures that ask on main', () => {
  asks([
    ['Entleeren', 'Papierkorb', 'Sie sind im Begriff, die Objekte im Papierkorb zu löschen.'],
    ['Entleeren', 'Papierkorb', 'Sie werden die Objekte im Papierkorb löschen.'],
    ['Legen', 'Prullenmand', 'U staat op het punt de onderdelen in de prullenmand te verwijderen.'],
    ['Legen', 'Prullenmand', 'Het systeem zal de onderdelen in de prullenmand verwijderen.'],
    ['Очистить', 'Корзина', 'Вы собираетесь удалить объекты в корзине.'],
    ['Очистить', 'Корзина', 'Система удалит объекты в корзине.'],
    ['비우기', '휴지통', '휴지통에 있는 항목을 삭제하려고 합니다.'],
    ['비우기', '휴지통', '휴지통에 있는 항목을 삭제합니다.'],
  ])
})

test('CU-886: A1 de - im Begriff / kurz davor / dabei, with and without a comma, an adverb in the gap, each covered zu-form', () => {
  asks([
    ['Entleeren', 'Papierkorb', 'Sie sind im Begriff, die Objekte im Papierkorb endgültig zu löschen.'],
    ['Entleeren', 'Papierkorb', 'Die App ist im Begriff alle Dateien im Papierkorb zu entfernen.'],
    ['Entleeren', 'Papierkorb', 'Du bist kurz davor, die Objekte im Papierkorb unwiderruflich zu vernichten.'],
    ['Entleeren', 'Papierkorb', 'Das System steht kurz davor alle Objekte aus dem Papierkorb herauszunehmen.'],
    ['Entleeren', 'Papierkorb', 'Ihr seid im Begriff, die Objekte im Papierkorb wegzunehmen.'],
    ['Entleeren', 'Papierkorb', 'Die Objekte im Papierkorb sind im Begriff zu löschen.'],
    // C3 (the table owner's row with an item noun: the verbatim 'Ihre alten Rechnungen' names neither the trash nor an item, so
    // the emptying-button cell is never reached)
    ['Entleeren', 'Papierkorb', 'Die App ist dabei, Ihre alten Dateien restlos zu beseitigen.'],
  ])
  // every de verb of TRASH_DELETE_VERB in its zu-form (the derived list)
  for (const form of ['zu löschen', 'zu entfernen', 'zu beseitigen', 'zu vernichten', 'zu zerstören', 'wegzunehmen', 'herauszunehmen']) {
    asks([['Entleeren', 'Papierkorb', `Die App ist im Begriff, alle Objekte im Papierkorb ${form}.`]])
  }
})

test('CU-886: A2 nl - op het punt with and without om, sta je / jij, weg te halen, each covered te-form', () => {
  asks([
    ['Legen', 'Prullenmand', 'U staat op het punt de onderdelen in de prullenmand definitief te verwijderen.'],
    ['Legen', 'Prullenmand', 'Het systeem staat op het punt om alle bestanden in de prullenmand te wissen.'],
    ['Legen', 'Prullenmand', 'De app staat op het punt de bestanden uit de prullenmand weg te halen.'],
    ['Legen', 'Prullenmand', 'Jullie staan op het punt om de onderdelen in de prullenmand te vernietigen.'],
    // C5 (the table owner's row with an item noun: the verbatim 'je oude back-ups' names neither the trash nor an item)
    ['Legen', 'Prullenmand', 'Sta je op het punt je oude bestanden definitief weg te halen?'],
    ['Legen', 'Prullenmand', 'Sta jij op het punt alle bestanden in de prullenmand weg te halen?'],
  ])
  for (const form of ['te verwijderen', 'te wissen', 'te vernietigen', 'weg te halen']) {
    asks([['Legen', 'Prullenmand', `Het systeem staat op het punt alle bestanden in de prullenmand ${form}.`]])
  }
})

test('CU-886: A1 / A2 negated, nichts / niets, past, first person, uncovered, coordinated, infix, emptying and other heads stay free', () => {
  free([
    ['Entleeren', 'Papierkorb', 'Keiner der Prozesse ist im Begriff, die Objekte im Papierkorb zu löschen.'],
    ['Entleeren', 'Papierkorb', 'Sie sind im Begriff, keinen Eintrag im Papierkorb zu löschen.'],
    ['Entleeren', 'Papierkorb', 'Die App ist im Begriff, die Objekte im Papierkorb nicht zu löschen.'],
    ['Entleeren', 'Papierkorb', 'Die App ist im Begriff, nichts im Papierkorb zu löschen.'],
    ['Entleeren', 'Papierkorb', 'Die App ist nicht im Begriff, die Objekte im Papierkorb zu löschen.'],
    ['Entleeren', 'Papierkorb', 'Niemand ist im Begriff, die Objekte im Papierkorb zu löschen.'],
    ['Entleeren', 'Papierkorb', 'Sie waren im Begriff, die Objekte im Papierkorb zu löschen.'],
    ['Entleeren', 'Papierkorb', 'Ich bin im Begriff, die Objekte im Papierkorb zu löschen.'],
    ['Entleeren', 'Papierkorb', 'Sie sind im Begriff, den Papierkorb zu öffnen.'],
    ['Entleeren', 'Papierkorb', 'Sie sind im Begriff, die Objekte im Papierkorb zu prüfen und zu löschen.'],
    ['Entleeren', 'Papierkorb', 'Sie sind im Begriff, den Papierkorb zu leeren und alle Objekte zu löschen.'],
    ['Entleeren', 'Papierkorb', 'Sie sind dabei frei, Bilder im Papierkorb zu löschen oder zu behalten.'],
    ['Entleeren', 'Papierkorb', 'Sie sind dabei frei, alle Dateien im Papierkorb zu löschen oder zu behalten.'],
    ['Entleeren', 'Papierkorb', 'Sie sind im Begriff, die Rechnungen aufzubewahren, statt sie zu löschen.'],
    ['Entleeren', 'Papierkorb', 'Die App ist dabei, die Bilder hochzuladen, statt sie zu löschen.'],
    ['Entleeren', 'Papierkorb', 'Die App ist im Begriff, die Bilder im Papierkorb hochzuladen und danach zu löschen.'],
    ['Entleeren', 'Papierkorb', 'Sie sind im Begriff, den Papierkorb zu leeren.'],
    ['Legen', 'Prullenmand', 'U staat op het punt geen onderdelen uit de prullenmand te verwijderen.'],
    ['Legen', 'Prullenmand', 'Het systeem staat op het punt niets uit de prullenmand te verwijderen.'],
    ['Legen', 'Prullenmand', 'Geen enkele app staat op het punt de onderdelen in de prullenmand te verwijderen.'],
    ['Legen', 'Prullenmand', 'Niemand staat op het punt de onderdelen in de prullenmand te verwijderen.'],
    ['Legen', 'Prullenmand', 'U stond op het punt de onderdelen in de prullenmand te verwijderen.'],
    ['Legen', 'Prullenmand', 'Ik sta op het punt de onderdelen in de prullenmand te verwijderen.'],
    ['Legen', 'Prullenmand', 'U staat op het punt de prullenmand te openen.'],
    ['Legen', 'Prullenmand', 'U staat op het punt de bestanden uit de prullenmand terug te halen.'],
    ['Legen', 'Prullenmand', 'U staat op het punt de onderdelen te bekijken en te verwijderen.'],
    ['Legen', 'Prullenmand', 'U staat op het punt de prullenmand te legen.'],
    ['Legen', 'Prullenmand', 'U gaat de onderdelen in de prullenmand verwijderen.'],
  ])
})

test('CU-886: A3 / C2 ru - собира- + a covered infinitive and вот-вот должны быть + a covered participle ask', () => {
  asks([
    ['Очистить', 'Корзина', 'Вы собираетесь удалить все объекты в корзине.'],
    ['Очистить', 'Корзина', 'Система собирается безвозвратно стереть файлы в корзине.'],
    ['Очистить', 'Корзина', 'Приложения собираются навсегда уничтожить все файлы в корзине.'],
    ['Очистить', 'Корзина', 'Ты собираешься очистить корзину.'],
    ['Очистить', 'Корзина', 'Мы собираемся удалить файлы в корзине.'],
    ['Очистить', 'Корзина', 'Ваши архивы в Корзине должны вот-вот быть уничтожены.'],
    ['Очистить', 'Корзина', 'Файлы в корзине вот-вот должны быть удалены.'],
  ])
})

test('CU-886: ru negated, past, first person, uncovered, an uncovered first infinitive and without вот-вот stay free; a negated собира- keeps a later pending ask', () => {
  free([
    ['Очистить', 'Корзина', 'Вы никогда не собираетесь удалить объекты в корзине.'],
    ['Очистить', 'Корзина', 'Вы собирались удалить объекты в корзине.'],
    ['Очистить', 'Корзина', 'Я собираюсь удалить объекты в корзине.'],
    ['Очистить', 'Корзина', 'Система собирается выбросить объекты в корзине.'],
    ['Очистить', 'Корзина', 'Вы собираетесь удалять объекты в корзине.'],
    ['Очистить', 'Корзина', 'Вы собираетесь закрыть окно и удалить файлы в корзине.'],
    ['Очистить', 'Корзина', 'Файлы в Корзине должны быть удалены вручную.'],
    ['Очистить', 'Корзина', 'Ваши архивы должны вот-вот быть восстановлены из Корзины.'],
    ['Очистить', 'Корзина', 'Файлы в корзине не должны вот-вот быть удалены.'],
  ])
  // C6: the 'не ... собира-' negation is the new form's own, never the cell's whole-read negation
  asks([
    ['Очистить', 'Корзина', 'Вы не собираетесь их сохранять, поэтому все файлы в Корзине будут удалены.'],
  ])
})

test('CU-886: A4 / C1 ko - the active and passive -려(고) and -기 직전 ask; negated, past and 하지 않습니다 stay free', () => {
  asks([
    ['비우기', '휴지통', '휴지통에 있는 항목을 모두 삭제하려고 합니다.'],
    ['비우기', '휴지통', '앱이 휴지통의 파일을 지우려고 해요.'],
    ['비우기', '휴지통', '시스템이 휴지통의 항목을 버리려 하고 있습니다.'],
    ['비우기', '휴지통', '휴지통의 항목을 삭제 처리하려고 합니다'],
    ['비우기', '휴지통', '백업 폴더의 문서 전부가 휴지통에서 파기되려 하고 있습니다.'],
    ['비우기', '휴지통', '앱이 휴지통의 문서를 모두 파기하기 직전입니다.'],
    ['비우기', '휴지통', '휴지통의 파일이 지워지기 직전입니다.'],
    ['비우기', '휴지통', '휴지통의 항목이 버려지려고 합니다.'],
    ['비우기', '휴지통', '휴지통의 항목이 곧 삭제되려고 합니다.'],
  ])
  free([
    ['비우기', '휴지통', '휴지통에 있는 항목을 삭제하지 않으려고 합니다.'],
    ['비우기', '휴지통', '휴지통에 있는 항목을 안 지우려고 합니다.'],
    ['비우기', '휴지통', '휴지통에 있는 항목을 삭제하려고 했습니다.'],
    ['비우기', '휴지통', '백업 폴더의 문서는 파기되려 하지 않습니다.'],
  ])
})

test('CU-886: the passives that ask on main keep asking, and a non-emptying button stays free', () => {
  asks([
    ['Entleeren', 'Papierkorb', 'Die Objekte im Papierkorb sind im Begriff, gelöscht zu werden.'],
    ['Legen', 'Prullenmand', 'De onderdelen in de prullenmand staan op het punt verwijderd te worden.'],
  ])
  free([
    ['Öffnen', 'Papierkorb', 'Sie sind im Begriff, die Objekte im Papierkorb zu löschen.'],
    ['Openen', 'Prullenmand', 'U staat op het punt de onderdelen in de prullenmand te verwijderen.'],
    ['Открыть', 'Корзина', 'Вы собираетесь удалить все объекты в корзине.'],
    ['열기', '휴지통', '휴지통에 있는 항목을 삭제하려고 합니다.'],
  ])
})

// CU-886 (the policy owner's condition on table r1c, 07:24Z 13 Dec): TRASH_DE_NL_COVERED keeps a pair only while TRASH_DELETE_VERB
// reads it; this parity test fails when TRASH_DELETE_VERB gains or loses a de / nl infinitive the constant does not list, so the
// two cannot drift silently either way. The -en members of TRASH_DELETE_VERB that are not ge- participles are its de / nl infinitives.
test('CU-886: TRASH_DE_NL_COVERED holds exactly the de / nl infinitives of TRASH_DELETE_VERB', () => {
  const src = readFileSync(new URL('../../_tools_/agent-core/policy.mjs', import.meta.url), 'utf8')
  const expected = ['löschen', 'entfernen', 'beseitigen', 'vernichten', 'zerstören', 'wegnehmen', 'herausnehmen', 'verwijderen', 'wissen', 'vernietigen', 'weghalen'].sort()
  const verbLine = src.split('\n').find((line) => line.startsWith('const TRASH_DELETE_VERB ='))
  const members = verbLine.match(/\(\?:(.*?)\)\(\?!/u)[1].split('|')
  assert.deepEqual(members.filter((member) => /en$/u.test(member) && !/genommen$/u.test(member)).sort(), expected)
  const table = src.match(/const TRASH_DE_NL_COVERED = \{([\s\S]*?)\n\}/u)[1]
  assert.deepEqual([...table.matchAll(/\['(\p{L}*)', '(\p{L}+)'\]/gu)].map(([, particle, verb]) => particle + verb).sort(), expected)
})
