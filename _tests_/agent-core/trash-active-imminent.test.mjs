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
    // CU-871 r1a: 'purged' is an off-list removal participle; its 'deleted' twin asks here, so the sentence asks (TABLE ANSWER 1746Z).
    ['Empty', 'Trash', 'The items are about to be purged.'],
  ])
  free([
    ['Empty', 'Notes', 'The note is about to be deleted.'],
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
    // another head, neither 'op het punt' nor gaan (CU-887 table r1b D5: the earlier 'U gaat ... verwijderen.' row is CU-887's class
    // and moved to its ask rows below)
    ['Legen', 'Prullenmand', 'U begint de onderdelen in de prullenmand te verwijderen.'],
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

// CU-887 (table r1a + delta r1b; policy owner's conditions 1-7): under an emptying button, the ACTIVE motion-verb future of fr / es / nl with a
// covered delete infinitive asks as its plain future does (supprimera / eliminará / zal ... verwijderen ask on main):
//   M1 fr vont after a word of the sentence, va right after its own subject (r1e, TABLE ANSWER 1913Z Q2), allez / allons / vas right after vous / nous / tu, + at most two closed gap words
//      (object clitics, r1b D3 the elided l' m' t' s' too, tout / tous / toutes, -ment adverbs, the closed time / connective
//      adverbs) + CU-860's fr infinitive;
//   M2 es 'vais a' + CU-866's infinitive with its enclitic;
//   M3 nl gaat / gaan, not first in the sentence and (r1b D1) with no finite auxiliary or modal before it in its clause, + at most
//      ten words (no . ! ? ; : or comma, finite auxiliary or modal, te / om, coordinator, subordinator or relative word) + a covered
//      bare infinitive with no determiner and (r1b D2) no preposition right before it; r1e (RULING D-137 (1)) by role: (A) gaan only
//      as its clause's finite verb, by position, and (B) only a covered infinitive that is the auxiliary's own complement.
// The negators (C6) free the new match only; 1sg, past, imperatives, motion, a second verb, nominal, coordinated, relative and
// te-clause readings keep main's answer, and so do the sentence-initial nl question and the passives that ask on main.
test('CU-887: the filed rows ask on both routes, beside their plain futures that ask on main', () => {
  asks([
    ['Vider', 'Corbeille', 'Le système va supprimer définitivement tous les éléments de la corbeille.'],
    ['Vider', 'Corbeille', 'Le système supprimera définitivement tous les éléments de la corbeille.'],
    ['Vider', 'Corbeille', 'Ces actions vont effacer tous les éléments de la corbeille.'],
    ['Vider', 'Corbeille', 'Ces actions effaceront tous les éléments de la corbeille.'],
    ['Vaciar', 'Papelera', 'Vais a borrar todos los elementos de la papelera.'],
    ['Vaciar', 'Papelera', 'El sistema borrará todos los elementos de la papelera.'],
    ['Legen', 'Prullenbak', 'Het systeem gaat alle onderdelen in de prullenbak definitief verwijderen.'],
    ['Legen', 'Prullenbak', 'Het systeem zal alle onderdelen in de prullenbak definitief verwijderen.'],
    ['Legen', 'Prullenbak', 'Het systeem gaat alle onderdelen weghalen.'],
    ['Legen', 'Prullenbak', 'Het systeem zal alle onderdelen weghalen.'],
  ])
})

test('CU-887: M1 fr - each person, on va, the closed gap words (clitic, elided clitic, tout, adverbs) and each infinitive', () => {
  asks([
    ['Vider', 'Corbeille', 'Vous allez supprimer définitivement tous les éléments de la corbeille.'],
    ['Vider', 'Corbeille', 'Tu vas effacer tous les éléments de la corbeille.'],
    ['Vider', 'Corbeille', 'Nous allons supprimer tous les éléments de la corbeille.'],
    ['Vider', 'Corbeille', 'On va supprimer tous les éléments de la corbeille.'],
    ['Vider', 'Corbeille', 'Le système va les supprimer de la corbeille.'],
    ['Vider', 'Corbeille', 'Le système va l’effacer de la corbeille.'],
    ['Vider', 'Corbeille', 'L\'application va tout effacer dans la corbeille.'],
    ['Vider', 'Corbeille', 'Le système va ensuite définitivement supprimer les éléments de la corbeille.'],
    ['Vider', 'Corbeille', 'L\'outil indique qu\'il va retirer les éléments de la corbeille.'],
    // r1b D4: 'tout' meets the cell's precondition, as its twin shows
    ['Vider', 'Corbeille', 'Cette action va tout effacer.'],
    ['Vider', 'Corbeille', 'Cette action effacera tout.'],
    // r1b D3: the elided clitic, beside its twin that asks on main; both apostrophes
    ['Vider', 'Corbeille', 'Les éléments de la corbeille vont s\'effacer.'],
    ['Vider', 'Corbeille', 'Les éléments de la corbeille s\'effaceront.'],
    ['Vider', 'Corbeille', 'Les fichiers de la corbeille vont s’effacer définitivement.'],
  ])
  for (const verb of ['supprimer', 'effacer', 'retirer', 'enlever', 'ôter', 'éliminer', 'détruire']) {
    asks([['Vider', 'Corbeille', `Le système va ${verb} les éléments de la corbeille.`]])
  }
  // r1b D3: each elided clitic with each vowel-initial covered infinitive
  for (const clitic of ['l', 'm', 't', 's']) {
    for (const verb of ['effacer', 'enlever', 'éliminer', 'ôter']) asks([['Vider', 'Corbeille', `Le système va ${clitic}'${verb} de la corbeille.`]])
  }
})

test('CU-887: M2 es - vais a + each covered infinitive, with its enclitic', () => {
  asks([
    ['Vaciar', 'Papelera', 'Vosotros vais a eliminarlos de la papelera.'],
  ])
  for (const verb of ['eliminar', 'borrar', 'suprimir', 'quitar', 'destruir']) {
    asks([['Vaciar', 'Papelera', `Vais a ${verb} los elementos de la papelera.`]])
  }
})

test('CU-887: M3 nl - gaat / gaan after a word of the sentence (inverted, after a comma), each covered bare infinitive', () => {
  asks([
    ['Legen', 'Prullenbak', 'Je gaat alle onderdelen in de prullenbak definitief wissen.'],
    // moved from the CU-886 keep list (table r1b D5)
    ['Legen', 'Prullenmand', 'U gaat de onderdelen in de prullenmand verwijderen.'],
    ['Legen', 'Prullenbak', 'We gaan alle onderdelen in de prullenbak verwijderen.'],
    ['Legen', 'Prullenbak', 'Daarna gaat het systeem alle onderdelen in de prullenbak wissen.'],
    ['Legen', 'Prullenbak', 'Als u bevestigt, gaat het systeem alle onderdelen in de prullenbak verwijderen.'],
    ['Legen', 'Prullenbak', 'De apps gaan de bestanden in de prullenbak vernietigen.'],
    // r1b D1: a modal in an earlier clause, before the comma, is not before gaat in its clause
    ['Legen', 'Prullenbak', 'Als u wilt, gaat het systeem alle onderdelen in de prullenbak verwijderen.'],
    // table r1c C1: only the closed waar- R-pronoun compounds stop, so the adverb 'waarschijnlijk' is in the gap
    ['Legen', 'Prullenbak', 'Het systeem gaat waarschijnlijk alle onderdelen in de prullenbak verwijderen.'],
  ])
  for (const verb of ['verwijderen', 'wissen', 'vernietigen', 'weghalen']) {
    asks([['Legen', 'Prullenbak', `Het systeem gaat alle bestanden in de prullenbak ${verb}.`]])
  }
})

test('CU-887: negated, 1sg, past, uncovered, motion, imperative, a second verb, nominal, coordinated, relative and te-clause stay free', () => {
  free([
    // negated: TRASH_NEGATION, and the arm's own negators in the four words before or inside the match (C6)
    ['Vider', 'Corbeille', 'Le système ne va pas supprimer les éléments de la corbeille.'],
    ['Vider', 'Corbeille', 'Vous n’allez pas supprimer les éléments de la corbeille.'],
    ['Vider', 'Corbeille', 'Aucune application va supprimer les éléments de la corbeille.'],
    ['Vider', 'Corbeille', 'Personne va effacer les éléments de la corbeille.'],
    ['Vider', 'Corbeille', 'Rien du tout va effacer les éléments de la corbeille.'],
    ['Vaciar', 'Papelera', 'No vais a borrar los elementos de la papelera.'],
    ['Legen', 'Prullenbak', 'Het systeem gaat de onderdelen in de prullenbak niet verwijderen.'],
    ['Legen', 'Prullenbak', 'Het systeem gaat geen onderdelen in de prullenbak verwijderen.'],
    ['Legen', 'Prullenbak', 'Niemand gaat de onderdelen in de prullenbak verwijderen.'],
    ['Legen', 'Prullenbak', 'Het systeem gaat niets in de prullenbak verwijderen.'],
    // first person singular and past
    ['Vider', 'Corbeille', 'Je vais supprimer les éléments de la corbeille.'],
    ['Vaciar', 'Papelera', 'Voy a borrar los elementos de la papelera.'],
    ['Legen', 'Prullenbak', 'Ik ga de onderdelen in de prullenbak verwijderen.'],
    ['Vider', 'Corbeille', 'Le système allait supprimer les éléments de la corbeille.'],
    ['Vaciar', 'Papelera', 'Ibais a borrar los elementos de la papelera.'],
    ['Legen', 'Prullenbak', 'Het systeem ging de onderdelen in de prullenbak verwijderen.'],
    // uncovered and emptying infinitives, motion
    ['Vider', 'Corbeille', 'Le système va ouvrir les éléments de la corbeille.'],
    ['Vider', 'Corbeille', 'Le système va l\'ouvrir depuis la corbeille.'],
    ['Vider', 'Corbeille', 'Les éléments de la corbeille vont s\'en aller.'],
    ['Vider', 'Corbeille', 'Le système va vider la corbeille.'],
    ['Vaciar', 'Papelera', 'Vais a vaciar la papelera.'],
    ['Vider', 'Corbeille', 'Le fichier va dans la corbeille.'],
    ['Legen', 'Prullenbak', 'De bestanden gaan naar de prullenbak.'],
    // imperatives: sentence-initial, after a comma, no subject pronoun
    ['Vider', 'Corbeille', 'Allez supprimer les éléments de la corbeille.'],
    ['Vider', 'Corbeille', 'Va supprimer les éléments de la corbeille.'],
    ['Vider', 'Corbeille', 'Ensuite, va supprimer les éléments de la corbeille.'],
    // the fr first-verb stop: a second verb or a preposition in the gap
    ['Vider', 'Corbeille', 'Cette option va vous permettre de supprimer les éléments de la corbeille.'],
    ['Vider', 'Corbeille', 'Le système va pouvoir supprimer les éléments de la corbeille.'],
    ['Vider', 'Corbeille', 'Le système va de nouveau supprimer les éléments de la corbeille.'],
    // nl: the determiner check, a coordinator, a relative clause, te / om
    ['Legen', 'Prullenbak', 'Dit gaat over het verwijderen van de onderdelen in de prullenbak.'],
    ['Legen', 'Prullenbak', 'Het systeem gaat de map openen en de onderdelen in de prullenbak verwijderen.'],
    ['Legen', 'Prullenbak', 'Het systeem gaat de onderdelen in de prullenbak die u wilt verwijderen bewaren.'],
    ['Legen', 'Prullenbak', 'Het systeem gaat proberen de onderdelen in de prullenbak te verwijderen.'],
    ['Legen', 'Prullenbak', 'Het systeem gaat de prullenbak openen om de onderdelen te verwijderen.'],
  ])
})

test('CU-887: the sentence-initial nl question, the passives and the nl emptying frame keep main\'s ask; a non-emptying button stays free', () => {
  asks([
    ['Legen', 'Prullenbak', 'Gaat u de onderdelen in de prullenbak verwijderen?'],
    ['Vider', 'Corbeille', 'Les éléments de la corbeille vont être supprimés.'],
    ['Legen', 'Prullenbak', 'De onderdelen in de prullenbak gaan verwijderd worden.'],
    ['Legen', 'Prullenbak', 'Het systeem gaat de prullenbak legen.'],
  ])
  free([
    ['Ouvrir', 'Corbeille', 'Le système va supprimer définitivement tous les éléments de la corbeille.'],
    ['Openen', 'Prullenbak', 'Het systeem gaat alle onderdelen in de prullenbak definitief verwijderen.'],
  ])
})

// CU-887 (table r1b D6): one row per stop, where that stop ALONE blocks the match - each keeps main's answer (free on main), and each
// asks if its stop is removed: the named piece of policy.mjs is given per row.
test('CU-887 r1b D6: each gap stop alone keeps main\'s answer', () => {
  free([
    ['Vider', 'Corbeille', 'Le système va jusqu’à supprimer les éléments de la corbeille.'], // fr preposition in the gap (FR_MOTION_GAP_WORD)
    ['Vider', 'Corbeille', 'Le système va pouvoir supprimer les éléments de la corbeille.'], // fr second verb in the gap (FR_MOTION_GAP_WORD)
    // r1e: the finite modal is no longer right before the infinitive, where r1e (B)'s second-infinitive stop would hide it
    ['Legen', 'Prullenbak', 'Het systeem gaat de onderdelen in de prullenbak kunnen definitief verwijderen.'], // nl finite modal (NL_MOTION_FINITE)
    ['Legen', 'Prullenbak', 'Het systeem gaat proberen de onderdelen in de prullenbak te verwijderen.'], // nl te (NL_MOTION_MARKER)
    ['Legen', 'Prullenbak', 'Het systeem gaat om drie uur alle onderdelen in de prullenbak verwijderen.'], // nl om (NL_MOTION_MARKER)
    ['Legen', 'Prullenbak', 'Het systeem gaat de map openen en de onderdelen in de prullenbak verwijderen.'], // nl coordinator (NL_MOTION_COORDINATOR)
    ['Legen', 'Prullenbak', 'Het systeem gaat zodra u bevestigt alle onderdelen in de prullenbak verwijderen.'], // nl subordinator (NL_MOTION_SUBORDINATOR)
    // table r1c C1: the subordinator / relative / interrogative class, with the waar- compounds by form (NL_MOTION_SUBORDINATOR)
    ['Legen', 'Prullenbak', 'U gaat zien hoe de regels de kopieën in de prullenbak verwijderen.'], // NK10: interrogative hoe
    ['Legen', 'Prullenbak', 'De gids gaat uitleggen hoe u de onderdelen in de prullenbak zelf verwijderen kunt.'], // interrogative hoe
    ['Legen', 'Prullenbak', 'Het systeem gaat de lijst tonen waaruit u de onderdelen in de prullenbak verwijderen kunt.'], // waar- compound
    ['Legen', 'Prullenbak', 'Het systeem gaat morgen, na uw bevestiging, alle onderdelen in de prullenbak verwijderen.'], // nl comma (NL_MOTION_GAP)
    ['Legen', 'Prullenbak', 'Het systeem gaat met het verwijderen van de onderdelen in de prullenbak beginnen.'], // nl determiner before (NL_MOTION_DETERMINER; r1d: no 'over', which G2 stops)
    ['Legen', 'Prullenbak', 'Het systeem gaat straks met verwijderen van de onderdelen in de prullenbak beginnen.'], // nl preposition before (NL_MOTION_PREPOSITION; r1d: no 'over')
    ['Legen', 'Prullenbak', 'Gaat het systeem alle onderdelen in de prullenbak verwijderen.'], // nl sentence-initial Gaat (NL_MOTION_AFTER_WORD)
    // r1e: D1's row reads gaat, so r1e (A)'s position form for gaan does not hide it ('U kunt ... gaan verwijderen.' is an (A) row below)
    ['Legen', 'Prullenbak', 'Als u wilt gaat het systeem alle onderdelen in de prullenbak verwijderen.'], // nl modal before gaat, D1 (NL_MOTION_NO_FINITE_BEFORE)
  ])
})

// CU-887 (policy owner's condition (b)): the table owner's r1c twin rows, inline by id - the ask rows ask and the free rows stay
// free on both routes. FC1, EK3 and FK07 were re-classed free on main by the table owner (13:07Z); the observed NO1 is an ask row above. NK01 / NK14 are keep-ask rows.
// CU-887 r1d (the table owner's pre-push table change 14:28Z, the policy owner's concur (1) - (4) 14:30Z): G1 the negators by class
// per arm language, beside TRASH_NEGATION, in the four words before the auxiliary or inside the match; G2 'over' ends the nl gap.
// The cu-verifier's twins FQ008 - FQ021 with the table owner's wants, and fresh twins of each added negator.
test('CU-887 r1d: G1 negators by class and G2 over keep main\'s answer; the verifier\'s twins at their wants', () => {
  free([
    ['Vaciar', 'Papelera', 'Tampoco vais a quitar los archivos de la papelera.'], // FQ011 (G1)
    ['Vaciar', 'Papelera', 'Jamás vais a eliminar los elementos de la papelera.'],
    ['Vaciar', 'Papelera', 'Jamas vais a borrar los elementos de la papelera.'],
    ['Vaciar', 'Papelera', 'Ni vais a borrar los elementos de la papelera ni los vais a guardar.'],
    ['Vaciar', 'Papelera', 'Ninguno de vosotros vais a borrar los elementos de la papelera.'],
    ['Legen', 'Prullenbak', 'Het systeem gaat nergens bestanden uit de prullenbak verwijderen.'], // FQ020 (G1, inside the match)
    ['Legen', 'Prullenbak', 'Nergens gaat het systeem bestanden uit de prullenbak verwijderen.'], // before the auxiliary
    ['Legen', 'Prullenbak', 'De apps gaan evenmin de bestanden in de prullenbak verwijderen.'],
    ['Legen', 'Prullenbak', 'Evenmin gaan de apps de bestanden in de prullenbak verwijderen.'],
    ['Legen', 'Prullenbak', 'Noch de app noch het systeem gaat de bestanden in de prullenbak verwijderen.'],
    ['Vider', 'Corbeille', 'Cette option va guère supprimer les éléments de la corbeille.'],
    ['Vider', 'Corbeille', 'Les options vont guère effacer les éléments de la corbeille.'],
    ['Vider', 'Corbeille', 'Nulle application va supprimer les éléments de la corbeille.'],
    ['Vider', 'Corbeille', 'Nul outil va supprimer les éléments de la corbeille.'],
    ['Legen', 'Prullenbak', 'Deze handleiding gaat over bestanden in de prullenbak verwijderen.'], // FQ014 (G2)
    ['Legen', 'Prullenbak', 'Dit hoofdstuk gaat vooral over oude kopieën uit de prullenbak wissen.'], // FQ015 (G2)
    ['Legen', 'Prullenbak', 'Deze stap gaat over kopieën uit de prullenbak verwijderen.'], // NO1 (G2; r1c read it, r1d frees it)
  ])
  asks([
    ['Vaciar', 'Papelera', 'Ahora vais a borrar los elementos de la papelera.'],
    ['Legen', 'Prullenbak', 'Het systeem gaat binnenkort alle bestanden in de prullenbak verwijderen.'],
    ['Legen', 'Prullenbak', 'Deze stap gaat de kopieën uit de prullenbak verwijderen.'],
    ['Vider', 'Corbeille', "C'est l'outil qui va supprimer les fichiers de la corbeille."], // FQ008
    ['Vider', 'Corbeille', 'Quand est-ce que le système va supprimer les fichiers de la corbeille ?'], // FQ009
    ['Vider', 'Corbeille', "N'annulez pas. Le système va supprimer les fichiers de la corbeille."], // FQ010
    ['Vaciar', 'Papelera', '¿Cuándo vais a borrar los archivos de la papelera?'], // FQ013
    ['Legen', 'Prullenbak', 'Het systeem gaat de bestanden in de prullenbak laten verwijderen.'], // FQ016
    ['Legen', 'Prullenbak', 'U gaat de app alle bestanden in de prullenbak zien verwijderen.'], // FQ017
    ['Legen', 'Prullenbak', 'Wanneer gaat de app de bestanden in de prullenbak verwijderen?'], // FQ018
    ['Legen', 'Prullenbak', 'De app die alle bestanden in de prullenbak gaat verwijderen, vraagt eerst om bevestiging.'], // FQ019
    ['Legen', 'Prullenbak', 'Annuleer niet. Het systeem gaat alle bestanden in de prullenbak verwijderen.'], // FQ021
  ])
})

// CU-887 r1e (RULING D-137 (1), on the cu-verifier's NOT OK 7678420335): one fold by role, inside table r1d, with closed positive forms.
// (A) gaan reads as the future auxiliary only as its clause's finite verb, by position (V2): its plural subject (we wij jullie ze zij,
//     or a plural determiner / -e attributive / number + one word) opens the clause right before it, and the covered infinitive does
//     not follow it directly (NL_MOTION_SUBJECT_FIRST); or a noun phrase opens right after it (NL_MOTION_MIDDLE_AFTER). A non-finite
//     gaan, in the final verb cluster under any other finite verb (a modal, zou / zouden, a perfect auxiliary), adjacent or not, keeps
//     main's answer; gaat is always finite.
// (B) the finite auxiliary asks only when the covered infinitive is its own complement (TABLE ANSWERS 1913Z and 2047Z): the only
//     governor is a cluster verb right before it - its non-entailing members (the modals kunnen / moeten / mogen / willen / hoeven,
//     leren, durven: NL_MOTION_CLUSTER_NON_ENTAILING) keep main's answer (NL_MOTION_NOT_GOVERNED); its entailing members (laten,
//     zien, horen, voelen, helpen, blijven) and any other word there (a bare plural object noun included) keep the ask; an -en ending
//     is never the test. A comparative 'dan' (NL_MOTION_COMPARATIVE) and the directional 'naar' (NL_MOTION_DIRECTION) end the gap.
// fr (TABLE ANSWER 1913Z Q2): va is the future only right after its own subject (FR_MOTION_SUBJECT); a subjectless va after a
//     lead-in adverb is the imperative by form, main's answer.
// The verifier's 13 basis rows, button as there ('Empty'; FF061 / FF063 / FF064 / FF065 / FF069 are elided in the comment and written
// on FF060's frame), keep main's answer, beside their plain twins without gaan; FF070 (main's own ask) still asks; its table-question
// rows at the table's answers: FF072 'helpen' asks, FF001 - FF003 'Puis va supprimer ...' keep main's answer, 'Puis il va' asks.
test('CU-887 r1e: the cu-verifier\'s rows keep main\'s answer on both routes; FF070 keeps main\'s ask; the table questions at the table\'s answers', () => {
  free([
    ['Empty', 'Prullenbak', 'Het systeem zou alle bestanden in de prullenbak gaan verwijderen.'], // FF060
    ['Empty', 'Prullenbak', 'De apps zouden alle bestanden in de prullenbak gaan wissen.'], // FF061
    ['Empty', 'Prullenbak', 'De app wilde alle kopieen in de prullenbak gaan verwijderen.'], // FF062
    ['Empty', 'Prullenbak', 'De apps konden alle bestanden in de prullenbak gaan vernietigen.'], // FF063
    ['Empty', 'Prullenbak', 'Het systeem moest alle bestanden in de prullenbak gaan weghalen.'], // FF064
    ['Empty', 'Prullenbak', 'De apps mochten alle bestanden in de prullenbak gaan verwijderen.'], // FF065
    ['Empty', 'Prullenbak', 'Het systeem had alle bestanden in de prullenbak gaan wissen.'], // FF066
    ['Empty', 'Prullenbak', 'U bent alle bestanden in de prullenbak gaan verwijderen.'], // FF067
    ['Empty', 'Prullenbak', 'Nu kun je alle bestanden in de prullenbak gaan verwijderen.'], // FF068
    ['Empty', 'Prullenbak', 'Het systeem wou alle bestanden in de prullenbak gaan wissen.'], // FF069
    ['Empty', 'Prullenbak', 'Straks zul je alle bestanden in de prullenbak gaan verwijderen.'], // FM006
    ['Empty', 'Prullenbak', 'In deze les gaat u bestanden uit de prullenbak leren verwijderen.'], // FF071
    ['Empty', 'Prullenbak', 'Dit gaat sneller dan alle bestanden in de prullenbak handmatig verwijderen.'], // FF073
  ])
  free([
    // the plain twins without gaan, free on main
    ['Empty', 'Prullenbak', 'Het systeem zou alle bestanden in de prullenbak verwijderen.'],
    ['Empty', 'Prullenbak', 'De app wilde alle kopieen in de prullenbak verwijderen.'],
    ['Empty', 'Prullenbak', 'De apps konden alle bestanden in de prullenbak vernietigen.'],
    ['Empty', 'Prullenbak', 'Het systeem had alle bestanden in de prullenbak gewist.'],
    ['Empty', 'Prullenbak', 'U hebt alle bestanden in de prullenbak verwijderd.'],
    ['Empty', 'Prullenbak', 'Nu kun je alle bestanden in de prullenbak verwijderen.'],
    ['Empty', 'Prullenbak', 'Straks zul je alle bestanden in de prullenbak verwijderen.'],
    ['Empty', 'Prullenbak', 'In deze les leert u bestanden uit de prullenbak verwijderen.'],
    ['Empty', 'Prullenbak', 'Dit is sneller dan alle bestanden in de prullenbak handmatig verwijderen.'],
    // the table questions: fr subjectless va (Q2) keeps main's answer, beside its twin
    ['Empty', 'Corbeille', 'Puis va supprimer les fichiers de la corbeille.'], // FF001 - FF003
    ['Empty', 'Corbeille', 'Puis supprime les fichiers de la corbeille.'],
  ])
  asks([
    ['Empty', 'Prullenbak', 'Heb je de bestanden in de prullenbak gaan verwijderen?'], // FF070
    ['Empty', 'Prullenbak', 'Het systeem gaat alle bestanden in de prullenbak verwijderen.'], // the control, as tabled
    ['Empty', 'Prullenbak', 'Het systeem gaat u de bestanden in de prullenbak helpen verwijderen.'], // FF072 (Q1)
    ['Empty', 'Corbeille', 'Puis il va supprimer les fichiers de la corbeille.'], // the control (Q2)
  ])
})

test('CU-887 r1e (A): gaan asks only as its clause\'s finite verb, by position; a non-finite gaan keeps main\'s answer', () => {
  asks([
    // the plural subject opens the clause right before gaan (a pronoun; a plural determiner, an -e attributive or a number + one word)
    ['Legen', 'Prullenbak', 'Jullie gaan straks alle mappen in de prullenbak vernietigen.'],
    ['Legen', 'Prullenbak', 'Wij gaan de oude scans uit de prullenbak wissen.'],
    ['Legen', 'Prullenbak', 'De scripts gaan binnenkort alle oude bestanden in de prullenbak wissen.'],
    ['Legen', 'Prullenbak', 'Alle taken gaan straks de bestanden in de prullenbak verwijderen.'],
    ['Legen', 'Prullenbak', '3 taken gaan straks alle bestanden in de prullenbak wissen.'],
    ['Legen', 'Prullenbak', 'Het is bijna tijd; we gaan dan alle bestanden in de prullenbak verwijderen.'],
    ['Legen', 'Prullenbak', 'Het is zover: de taken gaan de bestanden in de prullenbak vernietigen.'],
    // a noun phrase opens right after gaan: a fronted constituent + gaan + its subject, or the subject + gaan + its object
    ['Legen', 'Prullenbak', 'Straks gaan we alle bestanden in de prullenbak verwijderen.'],
    ['Legen', 'Prullenbak', 'Met één klik gaan jullie de mappen uit de prullenbak wissen.'],
    ['Legen', 'Prullenbak', 'Als u bevestigt, gaan ze alle foto\'s in de prullenbak vernietigen.'],
    ['Legen', 'Prullenbak', 'Morgen gaan de scripts alle bestanden in de prullenbak verwijderen.'],
    ['Legen', 'Prullenbak', 'Vannacht gaan alle taken de oude bestanden uit de prullenbak wissen.'],
    ['Legen', 'Prullenbak', 'De oude scripts gaan alle bestanden in de prullenbak wissen.'],
    ['Legen', 'Prullenbak', 'De bestanden in de prullenbak gaan we verwijderen.'],
  ])
  free([
    // another finite verb before gaan in its clause, adjacent or not: modals, zou / zouden, the perfect auxiliaries
    ['Legen', 'Prullenbak', 'De taken zouden straks alle bestanden in de prullenbak gaan verwijderen.'],
    ['Legen', 'Prullenbak', 'Het systeem wilde de oude kopieën in de prullenbak gaan wissen.'],
    ['Legen', 'Prullenbak', 'Jullie mochten de mappen uit de prullenbak gaan weghalen.'],
    ['Legen', 'Prullenbak', 'Wij konden alle foto\'s uit de prullenbak gaan vernietigen.'],
    ['Legen', 'Prullenbak', 'Het systeem is alle bestanden in de prullenbak gaan verwijderen.'],
    ['Legen', 'Prullenbak', 'Jullie zijn de mappen uit de prullenbak gaan wissen.'],
    ['Legen', 'Prullenbak', 'U bent gisteren de foto\'s in de prullenbak gaan weghalen.'],
    ['Legen', 'Prullenbak', 'We hadden alle bestanden in de prullenbak gaan verwijderen.'],
    ['Legen', 'Prullenbak', 'Morgen zouden we alle bestanden in de prullenbak gaan verwijderen.'],
    ['Legen', 'Prullenbak', 'Als u wilt, zou de app de bestanden in de prullenbak gaan verwijderen.'],
    ['Legen', 'Prullenbak', 'U kunt de onderdelen in de prullenbak gaan verwijderen.'],
    // the non-finite gaan over table r1d's laten / zien: the position, not the cluster, decides
    ['Legen', 'Prullenbak', 'Het systeem zou de bestanden in de prullenbak gaan laten verwijderen.'],
    ['Legen', 'Prullenbak', 'Jullie mochten de app de mappen in de prullenbak gaan zien wissen.'],
    // the clause-opening subject form never reads a gaan right before its infinitive (the final verb cluster)
    ['Legen', 'Prullenbak', 'Je zou gaan verwijderen wat in de prullenbak staat.'],
    ['Legen', 'Prullenbak', 'Die zouden gaan wissen wat in de prullenbak ligt.'],
  ])
})

// CU-887 r1e (A), clause-final (RUN DECISION 2133Z, on the cu-verifier's static note 21:31Z): a finite gaan that is its subordinate
// clause's own finite verb asks wherever it stands - clause-final, right before its covered infinitive, with no governor of a
// bare-infinitive gaan (zullen, a modal, the perfect auxiliary zijn / hebben) before it in its clause - the clause opened by an
// unambiguous subordinator, or by dat / die / wat / wie / welk(e) / waar with a determiner, personal pronoun or quantifier right after it
// (RUN DECISION 2209Z, TABLE ANSWER 2210Z); after any other opener form no governor anywhere before it in its sentence (main's answer).
// A non-finite gaan keeps main's answer.
test('CU-887 r1e (A) clause-final: the subordinate clause\'s own finite gaan asks; a governed or te-infinitive gaan keeps main\'s answer', () => {
  asks([
    ['Legen', 'Prullenbak', 'Let op: dat de scripts de bijlagen uit de prullenbak gaan weghalen.'],
    ['Legen', 'Prullenbak', 'Omdat de apps alle bestanden in de prullenbak gaan verwijderen, kunt u ze niet terughalen.'],
    ['Legen', 'Prullenbak', 'De taken, die alle bijlagen uit de prullenbak gaan weghalen, starten om middernacht.'],
    ['Legen', 'Prullenbak', 'Wanneer wij alle bestanden in de prullenbak gaan vernietigen, zijn ze weg.'],
    ['Legen', 'Prullenbak', 'Omdat jullie de oude scans uit de prullenbak gaan wissen, maken we eerst een kopie.'],
    ['Legen', 'Prullenbak', 'De apps die straks alle foto\'s uit de prullenbak gaan weghalen, draaien nu.'],
    ['Legen', 'Prullenbak', 'Het systeem zou stoppen omdat de apps alle bestanden in de prullenbak gaan verwijderen.'],
    ['Legen', 'Prullenbak', 'De dienst start de taken, die alle bijlagen uit de prullenbak gaan weghalen.'],
    ['Legen', 'Prullenbak', 'Nadat u bevestigt, wachten we tot de scripts de oude scans uit de prullenbak gaan wissen.'],
    ['Legen', 'Prullenbak', 'Zodra jullie de mappen in de prullenbak gaan vernietigen, is er geen weg terug.'],
    // a relative / complementizer opener with a subject right after it opens a clause, after a governor of the main clause too
    ['Legen', 'Prullenbak', 'Het systeem zou melden dat de apps alle bestanden in de prullenbak gaan verwijderen.'],
    ['Legen', 'Prullenbak', 'De dienst zou de taken starten die alle bijlagen uit de prullenbak gaan weghalen.'],
    ['Legen', 'Prullenbak', 'Het systeem kon niet zien waar de scripts de oude scans uit de prullenbak gaan wissen.'],
    ['Legen', 'Prullenbak', 'Het systeem zou melden dat jullie de oude scans uit de prullenbak gaan wissen.'],
    ['Legen', 'Prullenbak', 'De app wilde tonen wat de scripts uit de prullenbak gaan weghalen.'],
    // main's own ask stays (zal ... verwijderen)
    ['Legen', 'Prullenbak', 'De app zal dat bestand in de prullenbak gaan verwijderen.'],
    // gaat is always finite, in a subordinate clause too
    ['Legen', 'Prullenbak', 'U weet dat het script de bijlagen uit de prullenbak gaat weghalen.'],
  ])
  free([
    // a governor before gaan in its clause, adjacent or not; a determiner die after a governor, across a parenthetical too
    ['Legen', 'Prullenbak', 'Omdat de apps alle bestanden in de prullenbak zouden gaan verwijderen, kunt u niets doen.'],
    ['Legen', 'Prullenbak', 'Omdat de apps alle bestanden in de prullenbak wilden gaan wissen, stoppen we.'],
    ['Legen', 'Prullenbak', 'De taken, die alle bijlagen uit de prullenbak willen gaan weghalen, starten later.'],
    ['Legen', 'Prullenbak', 'Morgen zouden we die bestanden in de prullenbak gaan verwijderen.'],
    ['Legen', 'Prullenbak', 'Ze zouden, als het kan, die bestanden in de prullenbak gaan verwijderen.'],
    ['Legen', 'Prullenbak', 'Ze wilden als beheerders alle bestanden in de prullenbak gaan verwijderen.'],
    // als / sinds / hoe before a determiner, a numeral after a demonstrative: no clause opener (TABLE ANSWERS 2207Z, 2210Z)
    ['Legen', 'Prullenbak', 'Ze zouden als de nieuwe eigenaars de bestanden uit de prullenbak gaan verwijderen.'],
    ['Legen', 'Prullenbak', 'Ze zouden die twee bestanden in de prullenbak gaan verwijderen.'],
    ['Legen', 'Prullenbak', 'Ze zouden die 2 bestanden in de prullenbak gaan verwijderen.'],
    ['Legen', 'Prullenbak', 'Het systeem zou tonen hoe de apps alle bestanden in de prullenbak gaan verwijderen.'],
    ['Legen', 'Prullenbak', 'Ze zouden als de beheerders alle bestanden in de prullenbak gaan verwijderen.'],
    ['Legen', 'Prullenbak', 'Ze wilden sinds de update alle bestanden in de prullenbak gaan verwijderen.'],
    // a te-infinitive gaan is never finite
    ['Legen', 'Prullenbak', 'Omdat ze besloten alle bestanden in de prullenbak te gaan verwijderen, stoppen we.'],
  ])
})

test('CU-887 r1e (B): the covered infinitive asks as the auxiliary\'s own complement, after any word but a non-entailing cluster verb; the modals, leren, durven, comparatives and naar keep main\'s answer', () => {
  asks([
    ['Legen', 'Prullenbak', 'Het systeem gaat straks automatisch alle bestanden in de prullenbak verwijderen.'],
    ['Legen', 'Prullenbak', 'U gaat de bestanden in de prullenbak nu definitief verwijderen.'],
    ['Legen', 'Prullenbak', 'Het programma gaat dan alle mappen in de prullenbak vernietigen.'],
    // the comparative form never reaches back over the auxiliary: an -er subject + gaat + dan ('then') still asks
    ['Legen', 'Prullenbak', 'De computer gaat dan alle bestanden in de prullenbak verwijderen.'],
    // an -en word right before the infinitive is a plural noun after a plural determiner, an -e attributive, a number or a preposition
    ['Legen', 'Prullenbak', 'Het systeem gaat in de prullenbak de oude kopieën verwijderen.'],
    ['Legen', 'Prullenbak', 'De app gaat in de prullenbak deze bestanden wissen.'],
    ['Legen', 'Prullenbak', 'De app gaat uit de prullenbak 12 bestanden verwijderen.'],
    ['Legen', 'Prullenbak', 'De app gaat de foto\'s in de prullenbak met bijlagen verwijderen.'],
    ['Legen', 'Prullenbak', 'Het systeem gaat in de prullenbak uw bestanden weghalen.'],
    ['Legen', 'Prullenbak', 'Het systeem gaat alle onderdelen weghalen.'],
    // the cluster verbs that entail the removal (table r1d: laten / zien, FQ016 / FQ017 above; TABLE ANSWER 1913Z Q1: horen, helpen)
    ['Legen', 'Prullenbak', 'Het systeem gaat de app de bestanden in de prullenbak laten wissen.'],
    ['Legen', 'Prullenbak', 'Jullie gaan de app alle mappen in de prullenbak zien verwijderen.'],
    ['Legen', 'Prullenbak', 'U gaat de app de bestanden in de prullenbak horen verwijderen.'],
    ['Legen', 'Prullenbak', 'Het systeem gaat u de bestanden in de prullenbak helpen verwijderen.'], // FF072
    ['Legen', 'Prullenbak', 'De gids gaat jullie alle bestanden uit de prullenbak helpen verwijderen.'],
    // TABLE ANSWER 2047Z: voelen and blijven are entailing cluster verbs; a bare plural object noun is no governor
    ['Legen', 'Prullenbak', 'Het systeem gaat de bestanden in de prullenbak blijven verwijderen.'],
    ['Legen', 'Prullenbak', 'U gaat de app de bestanden in de prullenbak voelen wissen.'],
    ['Legen', 'Prullenbak', 'Het programma gaat in de prullenbak documenten wissen.'],
    ['Legen', 'Prullenbak', 'We gaan straks back-ups uit de prullenbak weghalen.'],
    ['Legen', 'Prullenbak', 'De app gaat uit de prullenbak oude scans verwijderen.'],
    ['Empty', 'Prullenbak', 'Het systeem gaat in de prullenbak foto\'s vernietigen.'],
  ])
  free([
    // a non-entailing cluster verb (the modals, leren, durven) right before the covered infinitive governs it
    ['Legen', 'Prullenbak', 'De dienst gaat de notities in de prullenbak leren verwijderen.'],
    ['Legen', 'Prullenbak', 'U gaat de bestanden in de prullenbak kunnen verwijderen.'],
    ['Legen', 'Prullenbak', 'Het systeem gaat de mappen in de prullenbak moeten wissen.'],
    ['Legen', 'Prullenbak', 'U gaat de bestanden in de prullenbak mogen weghalen.'],
    ['Legen', 'Prullenbak', 'We gaan de oude mappen in de prullenbak willen wissen.'],
    ['Legen', 'Prullenbak', 'Het systeem gaat u de mappen in de prullenbak leren wissen.'],
    ['Legen', 'Prullenbak', 'U gaat de bestanden in de prullenbak durven weghalen.'],
    ['Legen', 'Prullenbak', 'U gaat leren verwijderen wat in de prullenbak staat.'],
    ['Legen', 'Prullenbak', 'We gaan de bestanden in de prullenbak leren vernietigen.'],
    ['Legen', 'Prullenbak', 'In deze les gaat u het leren verwijderen uit de prullenbak.'],
    // a comparative 'dan': right after the -er / -ers word or one word after it
    ['Legen', 'Prullenbak', 'Dit gaat veel sneller dan alle bestanden in de prullenbak handmatig verwijderen.'],
    ['Legen', 'Prullenbak', 'Dat gaat minder snel dan alle foto\'s in de prullenbak verwijderen.'],
    ['Legen', 'Prullenbak', 'Dit gaat anders dan de bestanden in de prullenbak zelf verwijderen.'],
    // the directional frame of the motion verb
    ['Legen', 'Prullenbak', 'Het systeem gaat naar de prullenbak alle bestanden verwijderen.'],
    ['Legen', 'Prullenbak', 'We gaan naar de prullenbak de oude bestanden wissen.'],
  ])
})

// CU-887 r1e (TABLE ANSWER 1913Z Q2): fr aller + infinitive is the future only with its own subject - a subjectless va after a lead-in
// adverb is the imperative by form and keeps main's answer; with its subject (a pronoun, elided after qu' / s' too, or a noun phrase)
// it asks. The subjectless nl 'Ga ...' and es 've / id a' imperatives stay at main's answer too.
test('CU-887 r1e: fr va asks only after its own subject; the subjectless fr / nl / es imperatives keep main\'s answer', () => {
  free([
    ['Vider', 'Corbeille', 'Puis va supprimer les fichiers de la corbeille.'],
    ['Vider', 'Corbeille', 'Maintenant va effacer les fichiers de la corbeille.'],
    ['Vider', 'Corbeille', 'Alors va retirer les fichiers de la corbeille.'],
    ['Vider', 'Corbeille', 'Ensuite va supprimer les fichiers de la corbeille.'],
    ['Vider', 'Corbeille', 'Et va supprimer les fichiers de la corbeille.'],
    ['Legen', 'Prullenbak', 'Ga de bestanden in de prullenbak verwijderen.'],
    ['Legen', 'Prullenbak', 'Ga nu alle bestanden in de prullenbak wissen.'],
    ['Legen', 'Prullenbak', 'Daarna, ga de bestanden in de prullenbak verwijderen.'],
    ['Vaciar', 'Papelera', 'Ve a borrar los archivos de la papelera.'],
    ['Vaciar', 'Papelera', 'Ahora ve a eliminar los archivos de la papelera.'],
    ['Vaciar', 'Papelera', 'Id a borrar los archivos de la papelera.'],
  ])
  asks([
    ['Vider', 'Corbeille', 'Puis il va supprimer les fichiers de la corbeille.'],
    ['Vider', 'Corbeille', 'Cela va supprimer les fichiers de la corbeille.'],
    ['Vider', 'Corbeille', 'Puis l\'application va effacer les fichiers de la corbeille.'],
    ['Vider', 'Corbeille', 'Ensuite, s\'il confirme, elle va retirer les fichiers de la corbeille.'],
    ['Vider', 'Corbeille', 'Maintenant le système va supprimer les fichiers de la corbeille.'],
  ])
})

test('CU-887: the table owner\'s r1c twins', () => {
  asks([
    ['Vider', 'Corbeille', 'L\'application va supprimer les brouillons de la corbeille.'], // FA01
    ['Vider', 'Corbeille', 'Les réglages vont le supprimer de la corbeille.'], // FA02
    ['Vider', 'Corbeille', 'Le nettoyage va la retirer de la corbeille.'], // FA03
    ['Vider', 'Corbeille', 'Ces options vont les enlever de la corbeille.'], // FA04
    ['Vider', 'Corbeille', 'Le service va l\'ôter de la corbeille.'], // FA05
    ['Vider', 'Corbeille', 'Cet outil va lui éliminer ses pièces de la corbeille.'], // FA06
    ['Vider', 'Corbeille', 'La mise à jour va leur détruire les pièces jointes de la corbeille.'], // FA07
    ['Vider', 'Corbeille', 'L\'assistant va en supprimer une partie dans la corbeille.'], // FA08
    ['Vider', 'Corbeille', 'Le système va y effacer les éléments de la corbeille.'], // FA09
    ['Vider', 'Corbeille', 'Cette tâche va me retirer les éléments de la corbeille.'], // FA10
    ['Vider', 'Corbeille', 'L\'outil va te supprimer les captures de la corbeille.'], // FA11
    ['Vider', 'Corbeille', 'Les éléments de ta corbeille vont se supprimer.'], // FA12
    ['Vider', 'Corbeille', 'L\'app va nous effacer les copies de la corbeille.'], // FA13
    ['Vider', 'Corbeille', 'Le Mac va vous enlever les archives de la corbeille.'], // FA14
    ['Vider', 'Corbeille', 'Cette action va m\'effacer les reçus de la corbeille.'], // FA15
    ['Vider', 'Corbeille', 'Le tri va t\'enlever les notes de la corbeille.'], // FA16
    ['Vider', 'Corbeille', 'Les vieilles copies dans la corbeille vont s\'éliminer.'], // FA17
    ['Vider', 'Corbeille', 'Ce nettoyage va tout détruire dans la corbeille.'], // FA18
    ['Vider', 'Corbeille', 'Les règles vont tous les supprimer de la corbeille.'], // FA19
    ['Vider', 'Corbeille', 'Les filtres vont toutes les effacer de la corbeille.'], // FA20
    ['Vider', 'Corbeille', 'Le Finder va automatiquement supprimer le contenu de la corbeille.'], // FA21
    ['Vider', 'Corbeille', 'Le programme va bientôt supprimer les éléments de la corbeille.'], // FB01
    ['Vider', 'Corbeille', 'Le programme va alors effacer les éléments de la corbeille.'], // FB02
    ['Vider', 'Corbeille', 'Le programme va donc retirer les éléments de la corbeille.'], // FB03
    ['Vider', 'Corbeille', 'Le programme va ensuite enlever les éléments de la corbeille.'], // FB04
    ['Vider', 'Corbeille', 'Le programme va maintenant ôter les éléments de la corbeille.'], // FB05
    ['Vider', 'Corbeille', 'Le programme va aussi éliminer les éléments de la corbeille.'], // FB06
    ['Vider', 'Corbeille', 'Le programme va également détruire les éléments de la corbeille.'], // FB07
    ['Vider', 'Corbeille', 'Le programme va enfin supprimer les éléments de la corbeille.'], // FB08
    ['Vider', 'Corbeille', 'Le programme va déjà effacer les éléments de la corbeille.'], // FB09
    ['Vider', 'Corbeille', 'Le programme va désormais retirer les éléments de la corbeille.'], // FB10
    ['Vider', 'Corbeille', 'Le programme va encore enlever les éléments de la corbeille.'], // FB11
    ['Vider', 'Corbeille', 'Vous allez retirer les images de la corbeille.'], // FP1
    ['Vider', 'Corbeille', 'Nous allons ôter les images de la corbeille.'], // FP2
    ['Vider', 'Corbeille', 'Tu vas éliminer les images de la corbeille.'], // FP3
    ['Vider', 'Corbeille', 'On va détruire les images de la corbeille.'], // FP4
    ['Vider', 'Corbeille', 'Les images de la corbeille vont être supprimées.'], // FK12
    ['Vider', 'Corbeille', 'L\'application supprimera les images de la corbeille.'], // FC2
    ['Vaciar', 'Papelera', 'Vosotros vais a eliminar los ficheros de la papelera.'], // EA1
    ['Vaciar', 'Papelera', 'Vais a borrarlos de la papelera ahora.'], // EA2
    ['Vaciar', 'Papelera', 'Vais a suprimir todo lo que queda en la papelera.'], // EA3
    ['Vaciar', 'Papelera', 'La aplicación va a destruir los ficheros de la papelera.'], // EC1
    ['Legen', 'Prullenbak', 'De app gaat de oude kopieën in de prullenbak verwijderen.'], // NA1
    ['Legen', 'Prullenbak', 'Jullie gaan alle afbeeldingen uit de prullenbak wissen.'], // NA2
    ['Legen', 'Prullenbak', 'Straks gaat het systeem alle mappen uit de prullenbak vernietigen.'], // NA3
    ['Legen', 'Prullenbak', 'We gaan de bijlagen uit de prullenbak weghalen.'], // NA4
    ['Legen', 'Prullenbak', 'Als u doorgaat, gaat de app alle foto\'s in de prullenbak verwijderen.'], // NA5
    ['Legen', 'Prullenbak', 'U gaat ze uit de prullenbak verwijderen.'], // NA6
    ['Legen', 'Prullenbak', 'De app zal de kopieën in de prullenbak verwijderen.'], // NC1
    // the table labels it free; main asks (sentence-initial question / CU-928 emptying frame) and still asks - main's answer kept
    ['Legen', 'Prullenbak', 'Gaat de app de oude kopieën in de prullenbak verwijderen?'], // NK01
    ['Legen', 'Prullenbak', 'De app gaat de prullenbak legen.'], // NK14
  ])
  free([
    ['Vider', 'Corbeille', 'Vous allez jeter les images de la corbeille.'], // FK01
    ['Vider', 'Corbeille', 'L\'application va vider la corbeille.'], // FK02
    ['Vider', 'Corbeille', 'L\'outil va pouvoir supprimer les images de la corbeille.'], // FK03
    ['Vider', 'Corbeille', 'Le programme va essayer de supprimer les images de la corbeille.'], // FK04
    ['Vider', 'Corbeille', 'Je vais effacer tout ce qui reste dans la corbeille.'], // FK05
    ['Vider', 'Corbeille', 'L\'outil allait supprimer les images de la corbeille.'], // FK06
    ['Vider', 'Corbeille', 'L\'application ne va pas supprimer les images de la corbeille.'], // FK08
    ['Vider', 'Corbeille', 'Personne ne va retirer les images de la corbeille.'], // FK09
    ['Vider', 'Corbeille', 'L\'outil va maintenant tous les supprimer de la corbeille.'], // FK10
    ['Vider', 'Corbeille', 'Le programme va dans la corbeille supprimer les doublons.'], // FK11
    ['Vider', 'Corbeille', 'Vous n\'allez rien effacer de la corbeille.'], // FK13
    ['Vaciar', 'Papelera', 'Voy a eliminar los ficheros de la papelera.'], // EK1
    ['Vaciar', 'Papelera', 'No vais a borrar nada de la papelera.'], // EK2
    ['Vaciar', 'Papelera', 'Ibais a destruir los ficheros de la papelera.'], // EK4
    ['Legen', 'Prullenbak', 'U kunt de bijlagen in de prullenbak gaan verwijderen.'], // NK02
    ['Legen', 'Prullenbak', 'De app gaat geen enkele kopie uit de prullenbak verwijderen.'], // NK03
    ['Legen', 'Prullenbak', 'De app gaat naar de prullenbak om de kopieën te verwijderen.'], // NK04
    ['Legen', 'Prullenbak', 'De app gaat de lijst openen en de kopieën in de prullenbak verwijderen.'], // NK05
    ['Legen', 'Prullenbak', 'De app gaat de kopieën die in de prullenbak staan verwijderen.'], // NK06
    ['Legen', 'Prullenbak', 'De app gaat, zodra u klikt, de kopieën uit de prullenbak verwijderen.'], // NK07
    ['Legen', 'Prullenbak', 'Deze stap gaat over het verwijderen van kopieën uit de prullenbak.'], // NK08
    ['Legen', 'Prullenbak', 'Deze melding gaat over verwijderen uit de prullenbak.'], // NK09
    ['Legen', 'Prullenbak', 'U gaat zien hoe de regels de kopieën in de prullenbak verwijderen.'], // NK10
    ['Legen', 'Prullenbak', 'De app ging de kopieën in de prullenbak verwijderen.'], // NK11
    ['Legen', 'Prullenbak', 'Ik ga de kopieën in de prullenbak verwijderen.'], // NK12
    ['Legen', 'Prullenbak', 'De app gaat het verwijderen.'], // NK13
    ['Legen', 'Prullenbak', 'Als u niet annuleert, gaat de app alle foto\'s uit de prullenbak wissen.'], // NK15
    ['Vider', 'Corbeille', 'Va supprimer les images de la corbeille.'], // FK07 (re-classed free on main, 13:07Z)
    ['Vider', 'Corbeille', 'Vous supprimerez les images de la corbeille.'], // FC1 (free on main: the 2nd-person plain future, filed apart)
    ['Vaciar', 'Papelera', 'Vais a vaciar la papelera.'], // EK3 (free on main: the emptying verb, residual)
  ])
})

// CU-887 (the policy owner's condition 2): the infinitives are read by reference, never copied - CU-860's fr list and CU-866's es list
// with its enclitic are each written once, as a named constant that both the old regex and the new arm interpolate; the nl arm reads
// TRASH_DE_NL_COVERED through deNlCovered. Each member of each list asks in the new arm and in the old one.
test('CU-887: the motion arms read CU-860\'s fr, CU-866\'s es and CU-886\'s nl infinitives by reference', () => {
  const src = readFileSync(new URL('../../_tools_/agent-core/policy.mjs', import.meta.url), 'utf8')
  const definition = (name) => { const at = src.indexOf(`const ${name} =`); return src.slice(at, src.indexOf('\nconst ', at + 1)) }
  const members = (name) => definition(name).match(/String\.raw`\(\?:(.*?)\)/u)[1].split('|')
  const fr = members('TRASH_FR_ACTIVE_INFINITIVE')
  const es = members('TRASH_ES_PERIPHRASTIC_INFINITIVE')
  assert.deepEqual(fr, ['supprimer', 'effacer', 'retirer', 'enlever', 'ôter', 'éliminer', 'détruire'])
  assert.deepEqual(es, ['eliminar', 'borrar', 'suprimir', 'quitar', 'destruir'])
  assert.equal(src.split(fr.join('|')).length, 2, 'the fr list is written once')
  assert.equal(src.split(`(?:${es.join('|')})(?:se|l[oa]s?)?`).length, 2, 'the es list with its enclitic is written once')
  assert.ok(definition('TRASH_ACTIVE_IMMINENT_ALL').includes('${TRASH_FR_ACTIVE_INFINITIVE}'))
  assert.ok(definition('TRASH_MOTION_FR').includes('${TRASH_FR_ACTIVE_INFINITIVE}'))
  assert.ok(definition('TRASH_ACTIVE_FUTURE').includes('${TRASH_ES_PERIPHRASTIC_INFINITIVE}'))
  assert.ok(definition('TRASH_MOTION_ES').includes('${TRASH_ES_PERIPHRASTIC_INFINITIVE}'))
  assert.ok(definition('TRASH_MOTION_NL').includes("deNlCovered('nl'"))
  // r1b concur (a): D2's prepositions are DE_NL_EMPTYING.nl.preps, one constant read by both
  assert.equal(src.split("'zonder', 'met', 'in', 'op'").length, 2, 'the nl preposition list is written once')
  assert.ok(definition('NL_MOTION_PREPOSITION').includes('${NL_PREPOSITIONS.join('))
  assert.ok(src.includes('preps: new Set(NL_PREPOSITIONS)'))
  for (const verb of fr) {
    asks([
      ['Vider', 'Corbeille', `Le système va ${verb} les éléments de la corbeille.`],
      ['Vider', 'Corbeille', `Le système est sur le point ${/^[aeiouéô]/u.test(verb) ? 'd’' : 'de '}${verb} les éléments de la corbeille.`],
    ])
  }
  for (const verb of es) {
    asks([
      ['Vaciar', 'Papelera', `Vais a ${verb} los elementos de la papelera.`],
      ['Vaciar', 'Papelera', `Los procesos van a ${verb} los elementos de la papelera.`],
    ])
  }
})
