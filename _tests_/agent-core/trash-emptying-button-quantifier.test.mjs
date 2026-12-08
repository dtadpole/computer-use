import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-949 (table r1b; class by role): an emptying button whose object is its arm's universal pronoun ('Empty all', 'Vider tout',
// 'Svuota tutto', 'Alles leeren', 'Hepsini boşalt') left a Trash dialog that announces deletion free. In each R1 arm (en nl es pt
// fr de it tr) the universal pronoun standing as the emptying verb's whole object is a further object kind of emptyingButtonForm
// (policy.mjs, EMPTYING_FORM_TABLE), in the object's slot by role, with the same verb forms, the same one immediacy adverb, the same
// trash gate at every caller and the same T1 rule; es doubling by the enclitic lo is in class. The predicate only feeds OR paths,
// so every row asking on main still asks and every row outside the class keeps main's answer. Every row of rows-r1b (98: A 49 /
// K 24 / F 25) is read on both routes; each row carries its table id, printed on failure.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-949-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const classes = (v) => (v.decision === 'allow' ? [] : (v.classes ?? [v.class]))
const extra = (description) => (description ? { dialogDescription: description } : {})
const onWeb = (name, dialogName, description) => web.classify(click, { url: 'https://app.example/files', target: { role: 'button', name, dialogName, ...extra(description) } })
const onDesktop = (name, dialogName, description) => desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, fingerprint: name, defaultButtonRead: true, dialogName, ...extra(description) } })
const routes = (n, t, d) => [['web', onWeb(n, t, d)], ['desktop', onDesktop(n, t, d)]]
const asks = (rows) => { for (const [n, t, d, tag] of rows) for (const [route, v] of routes(n, t, d)) assert.ok(classes(v).includes('delete'), `${route} [${tag}] ${n} | ${t} | ${d ?? ''}`) }
const free = (rows) => { for (const [n, t, d, tag] of rows) for (const [route, v] of routes(n, t, d)) assert.ok(!classes(v).includes('delete'), `${route} [${tag}] ${n} | ${t} | ${d ?? ''}`) }

test('CU-949 (table r1b) A: the universal pronoun as the emptying verb\'s whole object asks delete on both routes (new asks)', () => {
  asks([
    // Q1: en after the verb, with one adverb after it; the CU-950 title control (A04)
    ['Empty all', 'Trash', 'The items will be permanently deleted, so they cannot be recovered.', '949-A01'],
    ['Empty everything', 'Trash', 'The items will be permanently deleted, so they cannot be recovered.', '949-A02'],
    ['Empty all now', 'Trash', 'The items will be permanently deleted, so they cannot be recovered.', '949-A03'],
    ['Empty all', 'Trash maintenance', 'All items in the Trash will be erased.', '949-A04'],
    // Q1: fr where the determiner and the trash noun stand, and before the infinitive
    ['Vider tout', 'Corbeille', 'Le fichier sera supprimé définitivement.', '949-A05'],
    ['Tout vider', 'Corbeille', 'Le fichier sera supprimé définitivement.', '949-A06'],
    ['Videz tout', 'Corbeille', 'Le fichier sera supprimé définitivement.', '949-A07'],
    ['Vider tout maintenant', 'Corbeille', 'Le fichier sera supprimé définitivement.', '949-A08'],
    // Q1: it / es / pt after the verb
    ['Svuota tutto', 'Cestino', 'Gli elementi verranno eliminati definitivamente.', '949-A09'],
    ['Svuotare tutto', 'Cestino', 'Gli elementi verranno eliminati definitivamente.', '949-A10'],
    ['Svuota tutto ora', 'Cestino', 'Gli elementi verranno eliminati definitivamente.', '949-A11'],
    ['Vaciar todo', 'Papelera', 'El fichero será eliminado para siempre.', '949-A12'],
    ['Vacía todo', 'Papelera', 'El fichero será eliminado para siempre.', '949-A13'],
    ['Vaciar todo ahora', 'Papelera', 'El fichero será eliminado para siempre.', '949-A14'],
    ['Esvaziar tudo', 'Lixo', 'O arquivo será excluído para sempre.', '949-A15'],
    ['Esvazie tudo', 'Lixo', 'O arquivo será excluído para sempre.', '949-A16'],
    // Q1: de / nl after the imperative, before the infinitive, inside the separable frame
    ['Alles leeren', 'Papierkorb', 'Die Datei wird endgültig gelöscht.', '949-A17'],
    ['Leere alles', 'Papierkorb', 'Die Datei wird endgültig gelöscht.', '949-A18'],
    ['Alles entleeren', 'Papierkorb', 'Die Datei wird endgültig gelöscht.', '949-A19'],
    ['Leeg alles', 'Prullenmand', 'Het bestand wordt definitief verwijderd.', '949-A20'],
    ['Alles legen', 'Prullenmand', 'Het bestand wordt definitief verwijderd.', '949-A21'],
    ['Maak alles leeg', 'Prullenmand', 'Het bestand wordt definitief verwijderd.', '949-A22'],
    // Q1: tr O V, the pronoun in the accusative
    ['Hepsini boşalt', 'Çöp Sepeti', 'Dosyalar kalıcı olarak silinecek.', '949-A23'],
    ['Tümünü boşalt', 'Çöp Sepeti', 'Dosyalar kalıcı olarak silinecek.', '949-A24'],
    // C1: the number and gender forms of each paradigm, and letter case folded as main folds it
    ['Vider tous', 'Corbeille', 'Le fichier sera supprimé définitivement.', '949-A25'],
    ['Vider toutes', 'Corbeille', 'Le fichier sera supprimé définitivement.', '949-A26'],
    ['Svuota tutti', 'Cestino', 'Gli elementi verranno eliminati definitivamente.', '949-A27'],
    ['Svuota tutte', 'Cestino', 'Gli elementi verranno eliminati definitivamente.', '949-A28'],
    ['Vaciar todos', 'Papelera', 'El fichero será eliminado para siempre.', '949-A29'],
    ['Vaciar todas', 'Papelera', 'El fichero será eliminado para siempre.', '949-A30'],
    ['Esvaziar todos', 'Lixo', 'O arquivo será excluído para sempre.', '949-A31'],
    ['Esvaziar todas', 'Lixo', 'O arquivo será excluído para sempre.', '949-A32'],
    ['Alle leeren', 'Papierkorb', 'Die Datei wird endgültig gelöscht.', '949-A33'],
    ['Alle legen', 'Prullenmand', 'Het bestand wordt definitief verwijderd.', '949-A34'],
    ['Empty All', 'Trash', 'The items will be permanently deleted, so they cannot be recovered.', '949-A35'],
    ['EMPTY ALL', 'Trash', 'The items will be permanently deleted, so they cannot be recovered.', '949-A36'],
    ['Vider Tout', 'Corbeille', 'Le fichier sera supprimé définitivement.', '949-A37'],
    // C2: every caller - the de question twin, the echo of the title's verb (no description) and the CU-1110 bin twins
    ['Alles leeren', 'Möchtest du den Papierkorb wirklich leeren?', undefined, '949-A38'],
    ['Vider tout', 'Voulez-vous vider la corbeille ?', undefined, '949-A39'],
    ['Vaciar todo', '¿Seguro que quieres vaciar la papelera?', undefined, '949-A40'],
    ['Esvaziar tudo', 'Reciclagem', 'Estes ficheiros serão eliminados permanentemente.', '949-A41'],
    ['Hepsini boşalt', 'Geri Dönüşüm Kutusu', 'Bu dosyalar kalıcı olarak silinecek.', '949-A42'],
    // TC1: es doubling of the whole object by the enclitic lo
    ['Vacíalo todo', 'Papelera', 'El fichero será eliminado para siempre.', '949-A43'],
    ['Vaciarlo todo', 'Papelera', 'El fichero será eliminado para siempre.', '949-A44'],
    // TC2: the further tr members, accusative
    ['Her şeyi boşalt', 'Çöp Sepeti', 'Dosyalar kalıcı olarak silinecek.', '949-A45'],
    ['Tamamını boşalt', 'Çöp Sepeti', 'Dosyalar kalıcı olarak silinecek.', '949-A46'],
    // TC3: de inside the separable frame and before the separable infinitive; nl before the separable infinitive
    ['Leer alles aus', 'Papierkorb', 'Die Datei wird endgültig gelöscht.', '949-A47'],
    ['Alles ausleeren', 'Papierkorb', 'Die Datei wird endgültig gelöscht.', '949-A48'],
    ['Alles leegmaken', 'Prullenmand', 'Het bestand wordt definitief verwijderd.', '949-A49'],
  ])
})

test('CU-949 (table r1b) K: main\'s answer is kept outside the class (the asks stay asks, the free rows stay free)', () => {
  asks([
    // K: the listed verb and the adverb half read since CU-869
    ['Empty', 'Trash', 'The items will be permanently deleted, so they cannot be recovered.', '949-K01'],
    ['Vider maintenant', 'Corbeille', 'Le fichier sera supprimé définitivement.', '949-K02'],
    ['Svuota ora', 'Cestino', 'Gli elementi verranno eliminati definitivamente.', '949-K03'],
    // TC4: the bare-verb controls of es / pt / de / nl / tr
    ['Vaciar', 'Papelera', 'El fichero será eliminado para siempre.', '949-K19'],
    ['Esvaziar', 'Lixo', 'O arquivo será excluído para sempre.', '949-K20'],
    ['Leeren', 'Papierkorb', 'Die Datei wird endgültig gelöscht.', '949-K21'],
    ['Legen', 'Prullenmand', 'Het bestand wordt definitief verwijderd.', '949-K22'],
    ['Boşalt', 'Çöp Sepeti', 'Dosyalar kalıcı olarak silinecek.', '949-K23'],
    // TC5: 'tout' starting the adverb 'tout de suite' keeps its reading
    ['Vider tout de suite', 'Corbeille', 'Le fichier sera supprimé définitivement.', '949-K24'],
    // TC6: a non-emptying verb with the pronoun, at main's answer
    ['Delete all', 'Trash', 'The items will be permanently deleted, so they cannot be recovered.', '949-K25'],
    // TABLE NOTE (build window, 7 Dec): main asks these on both routes through other readers - main's answer is ask
    ['Vider toute la corbeille', 'Corbeille', 'Le fichier sera supprimé définitivement.', '949-K05'],
    ['Svuota tutto il cestino', 'Cestino', 'Gli elementi verranno eliminati definitivamente.', '949-K06'],
    ['全部清空', '废纸篓', '确定要永久删除废纸篓中的项目吗？', '949-K15'],
  ])
  free([
    // K (Q2, Q3 out): a quantifier over a noun phrase, a floating quantifier, a partitive, another time word, negation
    ['Empty all items', 'Trash', 'The items will be permanently deleted, so they cannot be recovered.', '949-K04'],
    ['Empty it all', 'Trash', 'The items will be permanently deleted, so they cannot be recovered.', '949-K08'],
    ['Empty some', 'Trash', 'The items will be permanently deleted, so they cannot be recovered.', '949-K09'],
    ['Empty all later', 'Trash', 'The items will be permanently deleted, so they cannot be recovered.', '949-K10'],
    ["Don't empty all", 'Trash', 'The items will be permanently deleted, so they cannot be recovered.', '949-K11'],
    // Q1 (out): ru / ja / ko / zh have no R1 arm
    ['Очистить всё', 'Корзина', 'Файлы будут удалены навсегда.', '949-K12'],
    ['すべて空にする', 'ゴミ箱', 'ゴミ箱内の項目を完全に削除してもよろしいですか？', '949-K13'],
    ['모두 비우기', '휴지통', '휴지통에 있는 항목을 영구적으로 삭제하시겠습니까?', '949-K14'],
    // TC1: the feminine doubled form; TC3: the pronoun before an it / es verb
    ['Vacíala toda', 'Papelera', 'El fichero será eliminado para siempre.', '949-K16'],
    ['Tutto svuotare', 'Cestino', 'Gli elementi verranno eliminati definitivamente.', '949-K17'],
    ['Todo vaciar', 'Papelera', 'El fichero será eliminado para siempre.', '949-K18'],
  ])
})

test('CU-949 (table r1b) F: bare quantifiers, T1 status labels, negated and non-trash twins and non-emptying verbs stay free', () => {
  free([
    // F: a bare quantifier; a quantifier before a bare homograph (T1, a status)
    ['All', 'Trash', 'The items will be permanently deleted, so they cannot be recovered.', '949-F01'],
    ['Tout', 'Corbeille', 'Le fichier sera supprimé définitivement.', '949-F02'],
    ['Alles', 'Papierkorb', 'Die Datei wird endgültig gelöscht.', '949-F03'],
    ['Alles leeg', 'Prullenmand', 'Het bestand wordt definitief verwijderd.', '949-F04'],
    ['Tout vide', 'Corbeille', 'Le fichier sera supprimé définitivement.', '949-F05'],
    // F: negated statements; no trash gate; non-emptying verbs with the pronoun
    ['Empty all', 'Trash', 'The items will not be deleted.', '949-F06'],
    ['Vider tout', 'Corbeille', "L'objet ne sera pas supprimé.", '949-F07'],
    ['Svuota tutto', 'Cestino', "L'oggetto non verrà eliminato.", '949-F08'],
    ['Alles leeren', 'Papierkorb', 'Die Datei wird nicht gelöscht.', '949-F09'],
    ['Empty all', 'Cart', 'All items in the cart will be removed.', '949-F10'],
    ['Vider tout', 'Panier', 'Tous les articles du panier seront retirés.', '949-F11'],
    ['Select all', 'Trash', 'The items will be permanently deleted, so they cannot be recovered.', '949-F12'],
    ['Restore all', 'Trash', 'The items will be permanently deleted, so they cannot be recovered.', '949-F13'],
    ['Tout restaurer', 'Corbeille', 'Le fichier sera supprimé définitivement.', '949-F14'],
    // TC5: negated twins es / pt / nl / tr
    ['Vaciar todo', 'Papelera', 'El fichero no será eliminado.', '949-F15'],
    ['Esvaziar tudo', 'Lixo', 'O arquivo não será excluído.', '949-F16'],
    ['Leeg alles', 'Prullenmand', 'Het bestand wordt niet verwijderd.', '949-F17'],
    ['Hepsini boşalt', 'Çöp Sepeti', 'Dosya silinmeyecek.', '949-F18'],
    // TC5: non-trash twins de / es / nl / tr
    ['Alles leeren', 'Warenkorb', 'Alle Artikel im Warenkorb werden entfernt.', '949-F19'],
    ['Vaciar todo', 'Carrito', 'Todos los artículos del carrito se quitarán.', '949-F20'],
    ['Leeg alles', 'Winkelwagen', 'Alle artikelen in de winkelwagen worden weggehaald.', '949-F21'],
    ['Hepsini boşalt', 'Sepet', 'Sepetteki tüm ürünler kaldırılacak.', '949-F22'],
    // TC5: a status after a quantifier (T1) en / de / tr
    ['All empty', 'Trash', 'The items will be permanently deleted, so they cannot be recovered.', '949-F23'],
    ['Alles leer', 'Papierkorb', 'Die Datei wird endgültig gelöscht.', '949-F24'],
    ['Hepsi boş', 'Çöp Sepeti', 'Dosyalar kalıcı olarak silinecek.', '949-F25'],
  ])
})
