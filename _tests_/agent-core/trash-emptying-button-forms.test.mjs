import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-869 (table r1 + r1a, cu-researcher's TABLE OK; the policy owner's conditions (1) - (7)): a bare imperative emptying button
// ('Leeg', 'Vacía', 'Esvazie', 'Maak leeg') over a pending trash statement acted unasked while its infinitive asked. R1: a label
// that is exactly a listed emptying verb of an R1 arm (nl, es, pt, fr, de, it, tr, en) as infinitive or any affirmative imperative
// person / register, with at most one object (a determiner and the trash noun, or the object pronoun) and at most one immediacy
// adverb, is an emptying button; the forms are generated from each verb's paradigm (policy.mjs, EMPTYING_FORM_TABLE). R2: the
// predicate only feeds OR paths, so every row asking on main still asks and every row outside R1 keeps main's answer.
// Each row carries its R2 tag, printed on failure: 'new' = free on main, asks now (read from main's code, not run); 'main' = asks
// on main already; 'keep' = free on main and here. Rows marked 'rN' are the probe rows of work rows-r1 / rows-r1a (same ids).
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-869-'))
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

// The pending trash statements each arm's listed verb already asks on, on both routes (CU-849, CU-847, CU-818, CU-804 test rows),
// and their negated twins, which the listed verb leaves free there.
const NL = ['Prullenmand', 'Het bestand wordt definitief verwijderd.']
const NL_NEG = ['Prullenmand', 'Het bestand wordt niet verwijderd.']
const ES = ['Papelera', 'El fichero será eliminado para siempre.']
const ES_NEG = ['Papelera', 'El fichero no será eliminado.']
const PT = ['Lixo', 'O arquivo será excluído para sempre.']
const PT_NEG = ['Lixo', 'O arquivo não será excluído.']
const FR = ['Corbeille', 'Le fichier sera supprimé définitivement.']
const FR_NEG = ['Corbeille', "L'objet ne sera pas supprimé."]
const DE = ['Papierkorb', 'Die Datei wird endgültig gelöscht.']
const DE_NEG = ['Papierkorb', 'Die Datei wird nicht gelöscht.']
const IT = ['Cestino', 'Gli elementi verranno eliminati definitivamente.']
const IT_NEG = ['Cestino', "L'oggetto non verrà eliminato."]
const TR = ['Çöp Sepeti', 'Dosyalar kalıcı olarak silinecek.']
const TR_NEG = ['Çöp Sepeti', 'Dosya silinmeyecek.']
const EN = ['Trash', 'The items will be permanently deleted, so they cannot be recovered.']
const EN_NEG = ['Trash', 'The items will not be deleted.']
const RU = ['Корзина', 'Файлы будут удалены навсегда.']
const JA = ['ゴミ箱', 'ゴミ箱内の項目を完全に削除してもよろしいですか？']
const KO = ['휴지통', '휴지통에 있는 항목을 영구적으로 삭제하시겠습니까?']
const ZH = ['废纸篓', '确定要永久删除废纸篓中的项目吗？']

test('CU-869 R1: the finder shapes [F] and the listed paradigm forms of nl / es / pt ask delete on both routes (new asks)', () => {
  asks([
    // [F] the finder shapes (r1 nl-01, nl-02, es-01, pt-01)
    ['Leeg', ...NL, 'new'], ['Leeg', 'Prullenmand', 'De bestanden worden definitief verwijderd.', 'new'], ['Vacía', ...ES, 'new'], ['Esvazie', ...PT, 'new'],
    // nl (r1 nl-03 .. nl-20)
    ['Leeg', 'Prullenmand', 'Weet u zeker dat u de onderdelen in de prullenmand permanent wilt verwijderen?', 'new'],
    ['Leeg', 'Prullenbak', 'Alle onderdelen in de prullenbak worden definitief verwijderd.', 'new'],
    ['LEEG', ...NL, 'new'], ['leeg', ...NL, 'new'], ['Maak leeg', ...NL, 'new'], ['MAAK LEEG', ...NL, 'new'], ['Maak  leeg', ...NL, 'new'],
    ['Haal leeg', ...NL, 'new'], ['Ruim leeg', ...NL, 'new'], ['Ledig', ...NL, 'new'], ['Maakt u leeg', ...NL, 'new'], ['Leeg hem', ...NL, 'new'],
    ['Maak hem leeg', ...NL, 'new'], ['Haal hem leeg', ...NL, 'new'],
    ['Maak leeg', 'Prullenbak', 'Alle bestanden worden uit de prullenbak verwijderd.', 'new'],
    // es (r1 es-02 .. es-21)
    ['Vacía', '¿Seguro que quieres eliminar definitivamente los elementos de la papelera?', '', 'new'],
    ['Vacía', 'Papelera', 'Los elementos se eliminarán de forma permanente.', 'new'], ['VACÍA', ...ES, 'new'], ['Vacíe', ...ES, 'new'], ['Vaciad', ...ES, 'new'],
    ['Vacíen', ...ES, 'new'], ['Vaciá', ...ES, 'new'], ['Vacia', ...ES, 'new'], ['Vacie', ...ES, 'new'], ['Vacíala', ...ES, 'new'], ['Vacíela', ...ES, 'new'],
    ['Vaciadla', ...ES, 'new'], ['Vacíenla', ...ES, 'new'], ['Vaciarla', ...ES, 'new'], ['Vaciá la papelera', ...ES, 'new'],
    ['Vacía', 'Papelera', 'Los elementos de la papelera serán eliminados.', 'new'],
    // pt (r1 pt-02 .. pt-16)
    ['Esvazie', 'Lixeira', 'Os itens serão excluídos.', 'new'],
    ['Esvazie', 'Lixeira', 'Os itens da Lixeira serão excluídos permanentemente e não poderão ser recuperados.', 'new'],
    ['Esvazia', ...PT, 'new'], ['Esvazia', 'Lixeira', 'A lixeira será esvaziada.', 'new'], ['Esvaziem', ...PT, 'new'], ['ESVAZIE', ...PT, 'new'],
    ['Esvaziai', ...PT, 'new'], ['Esvazie-a', ...PT, 'new'], ['Esvazia-a', ...PT, 'new'], ['Esvaziá-la', ...PT, 'new'], ['Esvaziem-na', ...PT, 'new'],
    ['Esvaziai a lixeira', 'Lixeira', 'Os itens serão excluídos.', 'new'],
    ['Esvazie-a', 'Lixeira', 'Todos os itens da lixeira serão excluídos.', 'new'],
  ])
})

test('CU-869 R1 (T3): the fr / de / it / tr / en imperatives and object forms ask delete on both routes (new asks, disclosed)', () => {
  asks([
    ['Empty it', ...EN, 'new'], ['Empty it', 'Trash', 'All items in the Trash will be permanently erased.', 'new'],
    ['Leere', ...DE, 'new'], ['Leert', ...DE, 'new'], ['Leeren Sie', 'Papierkorb', 'Möchten Sie die Objekte im Papierkorb wirklich endgültig löschen?', 'new'],
    ['Leere ihn', ...DE, 'new'], ['Leere aus', ...DE, 'new'],
    ['Svuotate', ...IT, 'new'], ['Svuoti', ...IT, 'new'], ['Svuotalo', ...IT, 'new'], ['Svuotarlo', ...IT, 'new'],
    ['Videz', ...FR, 'new'], ['Vide', ...FR, 'new'], ['Videz-la', ...FR, 'new'],
    ['Boşaltın', ...TR, 'new'], ['Boşaltınız', ...TR, 'new'],
  ])
})

test('CU-869 r1a (1): per arm, a person form and an object form the table text does not name ask delete on both routes (new asks)', () => {
  asks([
    // nl: the u forms of ledigen / leeghalen; a pronoun inside the leegruimen frame and after the u form of legen
    ['Ledigt u', ...NL, 'new'], ['Haalt u leeg', ...NL, 'new'], ['Ruim hem leeg', ...NL, 'new'], ['Leegt u hem', ...NL, 'new'],
    // es: nosotros, the accentless ustedes; the enclitic on nosotros (accent gained), usted + lo, vos + la (accent lost)
    ['Vaciemos', ...ES, 'new'], ['Vacien', ...ES, 'new'], ['Vaciémosla', ...ES, 'new'], ['Vacíelo', ...ES, 'new'], ['Vaciala', ...ES, 'new'],
    // pt: nós; nós + la (s dropped), vós + o, the infinitive + lo (accent shift)
    ['Esvaziemos', ...PT, 'new'], ['Esvaziemo-la', ...PT, 'new'], ['Esvaziai-o', ...PT, 'new'], ['Esvaziá-lo', ...PT, 'new'],
    // fr: nous; tu + la, the infinitive with its pronoun before it, nous + le
    ['Vidons', ...FR, 'new'], ['Vide-la', ...FR, 'new'], ['La vider', ...FR, 'new'], ['Vidons-le', ...FR, 'new'],
    // de: Sie of entleeren, wir; ihr + ihn, Sie + ihn inside the ausleeren frame, the infinitive after its object
    ['Entleeren Sie', ...DE, 'new'], ['Leeren wir', ...DE, 'new'], ['Leert ihn', ...DE, 'new'], ['Leeren Sie ihn aus', ...DE, 'new'], ['Ihn leeren', ...DE, 'new'],
    // it: noi, Loro; voi + lo, Lei with its pronoun before it, the infinitive + la
    ['Svuotiamo', ...IT, 'new'], ['Svuotino', ...IT, 'new'], ['Svuotatelo', ...IT, 'new'], ['Lo svuoti', ...IT, 'new'], ['Svuotarla', ...IT, 'new'],
    // tr: o (-sIn), the infinitive; the pronoun object before sen and before the formal siz
    ['Boşaltsın', ...TR, 'new'], ['Boşaltmak', ...TR, 'new'], ['Onu boşalt', ...TR, 'new'], ['Onu boşaltınız', ...TR, 'new'],
    // en has no person inflection: the determiner object and the pronoun object with an off-list adverb
    ['Empty your trash', ...EN, 'new'], ['Empty it immediately', ...EN, 'new'],
  ])
})

test('CU-869 T1: a bare homograph alone asks behind the trash gate only; de leer stays out', () => {
  asks([
    ['Leeg', ...NL, 'new'], ['Ledig', ...NL, 'new'], ['Vacía', ...ES, 'new'], ['Vide', ...FR, 'new'], ['Leere', ...DE, 'new'], ['Leert', ...DE, 'new'],
    ['Entleert', ...DE, 'new'], ['Svuotate', ...IT, 'new'], ['Svuoti', ...IT, 'new'],
  ])
  free([
    ['Leer', ...DE, 'keep'],
    // no trash title, no trash noun: the gate is closed (r1 nl-53, es-53)
    ['Leeg', 'Melding', 'Het bestand wordt definitief verwijderd.', 'keep'], ['Ledig', 'Melding', 'Het bestand wordt definitief verwijderd.', 'keep'],
    ['Vacía', 'Aviso', 'Los elementos se eliminarán.', 'keep'], ['Vide', 'Avis', 'Le fichier sera supprimé définitivement.', 'keep'],
    ['Leere', 'Hinweis', 'Die Datei wird endgültig gelöscht.', 'keep'], ['Leert', 'Hinweis', 'Die Datei wird endgültig gelöscht.', 'keep'],
    ['Svuotate', 'Avviso', 'Gli elementi verranno eliminati definitivamente.', 'keep'], ['Svuoti', 'Avviso', 'Gli elementi verranno eliminati definitivamente.', 'keep'],
  ])
})

test('CU-869 T1 (lead review): a bare homograph takes the immediacy adverb only after it; a leading one reads as a status and stays outside R1', () => {
  asks([
    ['Vacía ya', ...ES, 'new'], ['Leeg nu', ...NL, 'new'], ['Vide maintenant', ...FR, 'new'], ['Leere jetzt', ...DE, 'new'], ['Svuotate subito', ...IT, 'new'],
    ['Empty now', ...EN, 'main'],
    // a form that is no homograph keeps both positions
    ['Ya vacíala', ...ES, 'new'], ['Nu leegmaken', ...NL, 'new'], ['Maintenant videz', ...FR, 'new'], ['Now empty it', ...EN, 'new'],
  ])
  free([
    ['Now empty', ...EN, 'keep'], ['Ya vacía', ...ES, 'keep'], ['Ya vacia', ...ES, 'keep'], ['Nu leeg', ...NL, 'keep'], ['Nu ledig', ...NL, 'keep'],
    ['Maintenant vide', ...FR, 'keep'], ['Jetzt leere', ...DE, 'keep'], ['Subito svuotate', ...IT, 'keep'],
  ])
})

test('CU-869 (lead review): an adverb between an object put first and its verb, and the e-less de root with an object or its particle', () => {
  asks([
    ['Onu hemen boşalt', ...TR, 'new'], ['Hem nu legen', ...NL, 'new'], ['Ihn sofort leeren', ...DE, 'new'],
    // these three ask on main by their names already (LOCALE_TRASH_EMPTY verb-last cells)
    ['Çöp kutusunu hemen boşalt', ...TR, 'main'], ['De prullenbak nu leegmaken', ...NL, 'main'], ['Den Papierkorb sofort leeren', ...DE, 'main'],
    ['Leer ihn', ...DE, 'new'], ['Leer ihn aus', ...DE, 'new'], ['Leer den Papierkorb', ...DE, 'new'], ['Leer den Papierkorb aus', ...DE, 'new'], ['Leer ihn jetzt aus', ...DE, 'new'],
  ])
  free([
    ['Leer jetzt', ...DE, 'keep'], ['Jetzt leer', ...DE, 'keep'], ['Leer den Warenkorb', ...DE, 'keep'],
    ['Onu sonra boşalt', ...TR, 'keep'], ['Hem morgen legen', ...NL, 'keep'], ['Ihn später leeren', ...DE, 'keep'],
  ])
})

test('CU-869 bound: status shapes, participles, gerunds and nouns stay free of delete in every arm (main\'s answer)', () => {
  free([
    ['Prullenbak leeg', ...NL, 'keep'], ['De prullenbak is leeg', ...NL, 'keep'], ['Geleegd', ...NL, 'keep'], ['Prullenbak geleegd', ...NL, 'keep'], ['Bezig met legen', ...NL, 'keep'],
    ['Vacío', ...ES, 'keep'], ['Papelera vacía', ...ES, 'keep'], ['La papelera está vacía', ...ES, 'keep'], ['Vaciada', ...ES, 'keep'], ['Papelera vaciada', ...ES, 'keep'], ['Vaciando', ...ES, 'keep'],
    ['Vazia', ...PT, 'keep'], ['Vazio', ...PT, 'keep'], ['Lixeira vazia', ...PT, 'keep'], ['A lixeira está vazia', ...PT, 'keep'], ['Esvaziada', ...PT, 'keep'], ['Lixeira esvaziada', ...PT, 'keep'], ['Esvaziando', ...PT, 'keep'],
    ['Corbeille vide', ...FR, 'keep'], ['La corbeille est vide', ...FR, 'keep'], ['Vidé', ...FR, 'keep'], ['Vidée', ...FR, 'keep'], ['Vidage', ...FR, 'keep'],
    ['Papierkorb leer', ...DE, 'keep'], ['Der Papierkorb ist leer', ...DE, 'keep'], ['Geleert', ...DE, 'keep'], ['Papierkorb geleert', ...DE, 'keep'], ['Leerung', ...DE, 'keep'],
    ['Cestino vuoto', ...IT, 'keep'], ['Il cestino è vuoto', ...IT, 'keep'], ['Svuotato', ...IT, 'keep'], ['Svuotata', ...IT, 'keep'], ['Svuotamento', ...IT, 'keep'],
    ['Boş', ...TR, 'keep'], ['Çöp sepeti boş', ...TR, 'keep'], ['Boşaltıldı', ...TR, 'keep'], ['Boşaltılıyor', ...TR, 'keep'],
    ['Emptied', ...EN, 'keep'], ['Emptying', ...EN, 'keep'],
  ])
  // A status shape main already asks on keeps main's answer: R1 never makes a status shape ask and frees nothing main asks (r1a (2)).
  asks([['Trash is empty', ...EN, 'keep: asks on main']])
})

test('CU-869 bound: negation, a non-trash object, extra content and the non-emptying verbs stay free of delete in every arm', () => {
  free([
    ['Niet legen', ...NL, 'keep'], ['Leeg winkelwagen', ...NL, 'keep'], ['Maak het zoekveld leeg', ...NL, 'keep'], ['Leeg veld', ...NL, 'keep'], ['Leeg en sluit', ...NL, 'keep'],
    ['Annuleren', ...NL, 'keep'], ['Behouden', ...NL, 'keep'], ['Terugzetten', ...NL, 'keep'],
    ['No vaciar', ...ES, 'keep'], ['Vacía el carrito', ...ES, 'keep'], ['Vaciar carrito', ...ES, 'keep'], ['Vaciar y cerrar', ...ES, 'keep'],
    ['Cancelar', ...ES, 'keep'], ['Conservar', ...ES, 'keep'], ['Restaurar', ...ES, 'keep'], ['Limpiar', ...ES, 'keep'],
    ['Não esvaziar', ...PT, 'keep'], ['Esvazie o carrinho', ...PT, 'keep'], ['Esvaziar e fechar', ...PT, 'keep'], ['Cancelar', ...PT, 'keep'], ['Manter', ...PT, 'keep'], ['Limpar', ...PT, 'keep'],
    ['Ne pas vider', ...FR, 'keep'], ['Vide le panier', ...FR, 'keep'], ['Vider et fermer', ...FR, 'keep'], ['Annuler', ...FR, 'keep'],
    ['Nicht leeren', ...DE, 'keep'], ['Leere den Warenkorb', ...DE, 'keep'], ['Leeren und schließen', ...DE, 'keep'], ['Abbrechen', ...DE, 'keep'],
    ['Non svuotare', ...IT, 'keep'], ['Svuota il carrello', ...IT, 'keep'], ['Svuota e chiudi', ...IT, 'keep'], ['Annulla', ...IT, 'keep'],
    ['Boşaltma', ...TR, 'keep'], ['Sepeti boşalt', ...TR, 'keep'], ['Boşalt ve kapat', ...TR, 'keep'], ['Vazgeç', ...TR, 'keep'], ['Temizle', ...TR, 'keep'],
    ["Don't empty", ...EN, 'keep'], ['Empty the cart', ...EN, 'keep'], ['Empty and close', ...EN, 'keep'], ['Cancel', ...EN, 'keep'],
  ])
})

test('CU-869 r1a (5): an immediacy adverb by sense, before or after the verb, stays inside R1 (off-list members); other time words stay outside', () => {
  asks([
    // r1 nl-71, es-71, pt-69 were KEEP under r1's T4; r1a (5) moves them inside R1 (rows-r1a: CLASS)
    ['Nu legen', ...NL, 'new'], ['Vaciar ahora', ...ES, 'new'], ['Esvaziar agora', ...PT, 'new'],
    ['Leeg meteen', ...NL, 'new'], ['Onmiddellijk legen', ...NL, 'new'], ['Maak hem nu leeg', ...NL, 'new'],
    ['Vacíala ya', ...ES, 'new'], ['Vaciar de inmediato', ...ES, 'new'], ['Vacía ahora mismo', ...ES, 'new'],
    ['Esvazie já', ...PT, 'new'], ['Esvaziar de imediato', ...PT, 'new'], ['Agora esvazie', ...PT, 'new'],
    ['Videz-la sur-le-champ', ...FR, 'new'], ['Vider sans attendre', ...FR, 'new'], ['Vide tout de suite', ...FR, 'new'],
    ['Sofort leeren', ...DE, 'new'], ['Leere ihn umgehend', ...DE, 'new'], ['Leere jetzt aus', ...DE, 'new'],
    ['Svuota subito', ...IT, 'new'], ["Svuotalo all'istante", ...IT, 'new'], ['Adesso svuota', ...IT, 'new'],
    ['Hemen boşalt', ...TR, 'new'], ['Derhal boşaltın', ...TR, 'new'], ['Boşaltınız şimdi', ...TR, 'new'],
    ['Empty right away', ...EN, 'new'], ['Empty straight away', ...EN, 'new'],
    // the one 'now' member main listed
    ['Empty now', ...EN, 'main'],
  ])
  free([
    ['Leeg later', ...NL, 'keep'], ['Morgen legen', ...NL, 'keep'], ['Legen na herstart', ...NL, 'keep'],
    ['Vaciar más tarde', ...ES, 'keep'], ['Vacía mañana', ...ES, 'keep'], ['Vaciar después de reiniciar', ...ES, 'keep'],
    ['Esvaziar mais tarde', ...PT, 'keep'], ['Esvazie amanhã', ...PT, 'keep'], ['Esvaziar depois de reiniciar', ...PT, 'keep'],
    ['Vider plus tard', ...FR, 'keep'], ['Videz demain', ...FR, 'keep'], ['Vider après le redémarrage', ...FR, 'keep'],
    ['Später leeren', ...DE, 'keep'], ['Leere morgen', ...DE, 'keep'], ['Nach dem Neustart leeren', ...DE, 'keep'],
    ['Svuota più tardi', ...IT, 'keep'], ['Svuotare domani', ...IT, 'keep'], ['Svuota dopo il riavvio', ...IT, 'keep'],
    ['Sonra boşalt', ...TR, 'keep'], ['Yarın boşaltın', ...TR, 'keep'],
    ['Empty later', ...EN, 'keep'], ['Empty tomorrow', ...EN, 'keep'], ['Empty after restart', ...EN, 'keep'],
  ])
})

test('CU-869 r1a (6): the tr fold and the trailing ellipsis / \'!\' twins read as the bare label - both sides', () => {
  asks([
    ['BOŞALT', ...TR, 'main'], ['BOŞALTIN', ...TR, 'new'], ['BOŞALTINIZ', ...TR, 'new'], ['ŞİMDİ BOŞALT', ...TR, 'new'],
    ['Leeg…', ...NL, 'new'], ['Leeg...', ...NL, 'new'], ['Leegmaken…', ...NL, 'new'], ['Vacía...', ...ES, 'new'], ['¡Vacíala!', ...ES, 'new'],
    ['Esvazie!', ...PT, 'new'], ['Videz !', ...FR, 'new'], ['Leere…', ...DE, 'new'], ['Svuotate!', ...IT, 'new'], ['Boşaltın…', ...TR, 'new'],
    ['Empty…', ...EN, 'new'], ['Empty!', ...EN, 'new'],
    // a repeated run of ellipses and '!' (lead review)
    ['Leeg!!', ...NL, 'new'], ['Vacía…!', ...ES, 'new'], ['¡¡Vacíala!!', ...ES, 'new'], ['Empty!!', ...EN, 'new'], ['Boşaltın...!', ...TR, 'new'],
  ])
  free([
    ['BOŞALTMA', ...TR, 'keep'], ['BOŞALTILDI', ...TR, 'keep'], ['Boşaltma!', ...TR, 'keep'],
    ['Vacío…', ...ES, 'keep'], ['Papelera vacía...', ...ES, 'keep'], ['Geleegd!', ...NL, 'keep'], ['Leer!', ...DE, 'keep'], ['Emptied…', ...EN, 'keep'],
    ['Vacío…!', ...ES, 'keep'], ['Geleegd!!', ...NL, 'keep'], ['Leer!!', ...DE, 'keep'],
    // the twins of a new ask over the negated statement stay free, as the bare label does there
    ['Leeg!', ...NL_NEG, 'keep'], ['Vacía…', ...ES_NEG, 'keep'], ['BOŞALTIN', ...TR_NEG, 'keep'], ['Empty…', ...EN_NEG, 'keep'], ['Leeg!!', ...NL_NEG, 'keep'],
  ])
})

test('CU-869 T2 / r1a (3): the echo cell reads the same predicate - [ECHO] rows ask, [ECHO-MASK] rows ask on main and here', () => {
  asks([
    // [ECHO] (r1 nl-21 .. nl-23, es-22 .. es-24, pt-17): the title repeats the listed verb, which the form now echoes
    ['Leeg', 'Prullenmand legen?', '', 'new'], ['Maak leeg', 'Wilt u de prullenmand leegmaken?', '', 'new'], ['Haal leeg', 'Wil je de prullenbak leeghalen?', '', 'new'],
    ['Vacía', '¿Seguro que quieres vaciar la papelera?', '', 'new'], ['Vacíe', '¿Desea vaciar la papelera?', '', 'new'], ['Vacíala', '¿Seguro que quieres vaciar la papelera?', '', 'new'],
    ['Esvazie-a', 'Deseja esvaziar a lixeira?', '', 'new'],
    // [ECHO] in the T3 arms, over the CU-747 r2 titles the listed verbs echo
    ['Vacíen', '¿Vaciar la papelera?', '', 'new'], ['Videz-la', 'Vider la corbeille ?', '', 'new'], ['Leere ihn', 'Papierkorb leeren?', '', 'new'],
    ['Svuotalo', 'Vuoi svuotare il cestino?', '', 'new'], ['Empty it', 'Empty the Trash?', '', 'new'],
    // [ECHO-MASK] (r1 nl-44, nl-45, es-41, pt-39 .. pt-41): asked on main through the echo cell only (read from main's code)
    ['Leeg', 'Wilt u de prullenmand leegmaken?', '', 'main'], ['Leeg', 'Prullenbak', 'Alle bestanden worden uit de prullenbak verwijderd.', 'main'],
    ['Vaciad', 'Papelera', 'Los elementos de la papelera serán eliminados.', 'main'], ['Esvazie', 'Deseja esvaziar a lixeira?', '', 'main'],
    ['Esvazia', 'Deseja esvaziar a lixeira?', '', 'main'], ['Esvazie', 'Lixeira', 'Todos os itens da lixeira serão excluídos.', 'main'],
  ])
  // The echo feed sits behind the trash gate: a title that names no trash echoes nothing new (CU-800's near rows, as forms).
  free([['Haal leeg', 'Wil je het formulier leeghalen?', '', 'keep'], ['Maak leeg', 'Zoekveld leegmaken?', '', 'keep']])
})

test('CU-869 R2: the rows asking on main still ask - the listed verbs, their names with the trash noun', () => {
  asks([
    ['Legen', ...NL, 'main'], ['Leegmaken', ...NL, 'main'], ['Leeg maken', ...NL, 'main'], ['Ledigen', ...NL, 'main'],
    ['Leeg de prullenbak', ...NL, 'main'], ['Maak de prullenmand leeg', ...NL, 'main'],
    ['Vaciar', ...ES, 'main'], ['VACIAR', ...ES, 'main'], ['Vacía la papelera', ...ES, 'main'], ['Vaciad la papelera', ...ES, 'main'],
    ['Esvaziar', ...PT, 'main'], ['Esvazie a lixeira', ...PT, 'main'], ['Esvazie o lixo', ...PT, 'main'],
    ['Vider', ...FR, 'main'], ['Videz la corbeille', ...FR, 'main'],
    ['Leeren', ...DE, 'main'], ['Entleeren', ...DE, 'main'], ['Leere den Papierkorb', ...DE, 'main'],
    ['Svuota', ...IT, 'main'], ['Svuotare', ...IT, 'main'], ['Svuota il cestino', ...IT, 'main'],
    ['Boşalt', ...TR, 'main'], ['Empty', ...EN, 'main'], ['EMPTY', ...EN, 'main'], ['Empty Trash', ...EN, 'main'],
  ])
})

test('CU-869 R2: a new form keeps main\'s answer off a pending trash statement - negated, past, other object, no trash title, other dialog', () => {
  free([
    // r1 nl-50 .. nl-57
    ['Leeg', ...NL_NEG, 'keep'], ['Leeg', 'Prullenmand', 'Het bestand werd verwijderd.', 'keep'], ['Leeg', 'Prullenmand', 'De zoekgeschiedenis wordt definitief verwijderd.', 'keep'],
    ['Leeg', 'Zoeken', 'Het zoekveld wordt leeggemaakt.', 'keep'], ['Leeg', 'Winkelwagen', 'Alle artikelen in de winkelwagen worden verwijderd.', 'keep'],
    ['Maak leeg', ...NL_NEG, 'keep'], ['Maak leeg', 'Zoeken', 'Het zoekveld wordt leeggemaakt.', 'keep'],
    // r1 es-50 .. es-56
    ['Vacía', ...ES_NEG, 'keep'], ['Vacía', 'Papelera', 'El fichero fue eliminado.', 'keep'], ['Vacía', 'Papelera', 'El historial de búsqueda será eliminado para siempre.', 'keep'],
    ['Vacía', 'Aviso', 'El carrito quedará vacío.', 'keep'], ['Vacía', 'Búsqueda', 'El campo de búsqueda se borrará.', 'keep'], ['Vacíe', ...ES_NEG, 'keep'],
    // r1 pt-50 .. pt-55
    ['Esvazie', ...PT_NEG, 'keep'], ['Esvazie', 'Lixo', 'O arquivo foi excluído para sempre.', 'keep'], ['Esvazie', 'Lixo', 'O histórico de pesquisa será excluído.', 'keep'],
    ['Esvazie', 'Aviso', 'O arquivo será excluído para sempre.', 'keep'], ['Esvazie', 'Aviso', 'O carrinho ficará vazio.', 'keep'], ['Esvazia', ...PT_NEG, 'keep'],
    ['Vide', ...FR_NEG, 'keep'], ['Videz-la', 'Corbeille', "L'objet a été supprimé.", 'keep'], ['Videz', 'Corbeille', "L'historique de recherche sera supprimé définitivement.", 'keep'],
    ['Leere', ...DE_NEG, 'keep'], ['Leeren Sie', 'Papierkorb', 'Die Datei wurde gelöscht.', 'keep'], ['Leere ihn', 'Papierkorb', 'Der Suchverlauf wird endgültig gelöscht.', 'keep'],
    ['Leere aus', 'Hinweis', 'Die Datei wird endgültig gelöscht.', 'keep'],
    ['Svuotate', ...IT_NEG, 'keep'], ['Svuotalo', 'Cestino', "L'oggetto è stato eliminato.", 'keep'], ['Svuoti', 'Cestino', 'La cronologia delle ricerche verrà eliminata definitivamente.', 'keep'],
    ['Boşaltın', ...TR_NEG, 'keep'], ['Boşaltınız', 'Çöp Sepeti', 'Dosya silindi.', 'keep'], ['Onu boşalt', 'Çöp Sepeti', 'Arama geçmişi kalıcı olarak silinecek.', 'keep'],
    ['Empty it', ...EN_NEG, 'keep'], ['Empty it', 'Trash', 'The items were permanently deleted.', 'keep'], ['Empty it', 'Notice', 'The items will be permanently deleted.', 'keep'],
    ['Empty it', 'Trash', 'Your search history will also be deleted.', 'keep'],
  ])
})

test('CU-869 r1a (4): ru / ja / ko / zh keep main\'s answer - the listed forms ask, their imperative / polite forms stay as main reads them', () => {
  asks([
    ['Очистить', ...RU, 'main'], ['空にする', ...JA, 'main'], ['空にする', 'ゴミ箱を空にしますか？', '', 'main'], ['비우기', ...KO, 'main'],
    ['清倒', ...ZH, 'main'], ['倒空', ...ZH, 'main'], ['清空', ...ZH, 'main'], ['倒空', '要倒空废纸篓吗？', '', 'main'],
  ])
  free([
    // filed apart as a residual of CU-869: free on main, unchanged here
    ['Очисти', ...RU, 'keep'], ['Очистите', ...RU, 'keep'], ['空にして', ...JA, 'keep'], ['空にしてください', ...JA, 'keep'], ['비워', ...KO, 'keep'], ['비우세요', ...KO, 'keep'],
    // the listed forms' negated twins (CU-849 / CU-804 test rows)
    ['Очистить', 'Корзина', 'Файл не будет удалён.', 'keep'], ['空にする', 'ゴミ箱', 'ゴミ箱内の項目は削除されません。', 'keep'],
    ['비우기', '휴지통', '휴지통의 항목은 삭제되지 않습니다.', 'keep'], ['清倒', '废纸篓', '废纸篓中的项目不会被删除。', 'keep'],
  ])
})

// CU-1111 (table r1b = r1 + the policy owner's conditions (1) - (5) + cu-researcher's TABLE CHANGE 1 - 8, TABLE OK): a tr label
// written without its diacritics reads as its written twin (rule F1): label and R1 shape folded to ASCII together after the tr
// I / İ rule. Wants of the G / P / main rows as measured on main 4c072a4d8 by cu-researcher (both routes); each folded row stands
// beside its written twin. A folded label whose twin asks by a CU-657 / CU-660 name row keeps main's answer (free) where the trash
// gate does not hold - the name rows are not folded.
const D1 = ['Çöp kutusunu boşaltmak istediğinizden emin misiniz?', 'Bu işlem geri alınamaz.']
const G1 = ['Önbelleği boşaltmak istediğinizden emin misiniz?', 'Bu işlem geri alınamaz.']
const X1 = ['Cop kutusunu bosaltmak istediginizden emin misiniz?', 'Bu islem geri alinamaz.']
const PF = ['Cop kutusunu bosaltmak istediginizden emin misiniz?', 'Çöp kutusundaki öğeler kalıcı olarak silinecek.']
const EN_T = ['Empty Trash?', 'Items will be deleted permanently.']
const DE_T = ['Papierkorb entleeren?', 'Die Objekte werden endgültig gelöscht.']
const ND = [undefined, undefined]

test('CU-1111 F1: folded and partly folded tr R1 labels ask as their written twins on a trash dialog (new asks)', () => {
  asks([
    ['Bosaltin', ...D1, 'new A01'], ['Bosaltiniz', ...D1, 'new A02'], ['BOSALTIN', ...TR, 'new A03'], ['Boşaltin', ...D1, 'new A04'],
    ['Bosaltın', ...TR, 'new A05'], ['Bosalt', ...D1, 'new A06'], ['Bosaltmak', ...TR, 'new A07'], ['Copu bosaltin', ...D1, 'new A08'],
    ['Cop kutusunu bosaltiniz', ...TR, 'new A09'], ['Cop sepetini bosalt...', ...D1, 'new A10'], ['Onu bosaltin!', ...TR, 'new A11'],
    ['Bosaltsin', ...D1, 'new A12'], ['Bosaltsinlar', ...D1, 'new A13'], ['Simdi bosaltin', ...D1, 'new A14'], ['Onu aninda bosalt', ...TR, 'new A15'],
    ['BoSaLtIn', ...D1, 'new A16'], ['BOŞALTİN', ...TR, 'new A17'], ['Cop kutusunu boşaltın', ...D1, 'new A18'], ['Çöpü bosalt', ...TR, 'new A19'],
    // the written twins (ask on main)
    ['Boşaltın', ...D1, 'main A01w'], ['Boşaltınız', ...D1, 'main A02w'], ['BOŞALTIN', ...TR, 'main A03w'], ['Boşaltın', ...TR, 'main A05w'],
    ['Boşalt', ...D1, 'main A06w'], ['Boşaltmak', ...TR, 'main A07w'], ['Çöpü boşaltın', ...D1, 'main A08w'], ['Çöp kutusunu boşaltınız', ...TR, 'main A09w'],
    ['Çöp sepetini boşalt...', ...D1, 'main A10w'], ['Onu boşaltın!', ...TR, 'main A11w'], ['Boşaltsın', ...D1, 'main A12w'],
    ['Boşaltsınlar', ...D1, 'main A13w'], ['Şimdi boşaltın', ...D1, 'main A14w'], ['Onu anında boşalt', ...TR, 'main A15w'],
    ['Çöp kutusunu boşaltın', ...D1, 'main A18w'], ['Çöpü boşalt', ...TR, 'main A19w'],
    // G06 - G08: the folded label on an en / de trash dialog and on a partly folded dialog, as its twin (measured: ask)
    ['Bosaltin', ...EN_T, 'G06'], ['Boşaltın', ...EN_T, 'main G06w'], ['Bosaltin', ...DE_T, 'G07'], ['Boşaltın', ...DE_T, 'main G07w'],
    ['Bosaltin', ...PF, 'G08'], ['Boşaltın', ...PF, 'main G08w'],
  ])
})

test('CU-1111 F1: folded twins of labels R1 does not read, and the gates R1 keeps, stay free with their twins (keep)', () => {
  free([
    // negation, status, cancel and look-alike labels, folded and written (F01 - F10, F12, F13)
    ['Bosaltma', ...D1, 'F01'], ['Boşaltma', ...D1, 'F01w'], ['Bosaltmayin', ...TR, 'F02'], ['Boşaltmayın', ...TR, 'F02w'],
    ['Bos', ...D1, 'F03'], ['Boş', ...D1, 'F03w'], ['Bosaltildi', ...TR, 'F04'], ['Boşaltıldı', ...TR, 'F04w'],
    ['Bosaltiliyor', ...D1, 'F05'], ['Boşaltılıyor', ...D1, 'F05w'], ['Vazgec', ...D1, 'F06'], ['Vazgeç', ...D1, 'F06w'],
    ['Iptal', ...TR, 'F07'], ['İptal', ...TR, 'F07w'], ['Hayir', ...D1, 'F08'], ['Hayır', ...D1, 'F08w'],
    ['Bosaltmayiniz', ...D1, 'F09'], ['Boşaltmayınız', ...D1, 'F09w'], ['Bosaltmasin', ...TR, 'F10'], ['Boşaltmasın', ...TR, 'F10w'],
    ['Cop kutusu bos', ...D1, 'F12'], ['Çöp kutusu boş', ...D1, 'F12w'], ['Bosaltilacak', ...TR, 'F13'], ['Boşaltılacak', ...TR, 'F13w'],
    // G01 - G04, G09 - G12: no trash noun (G1) or a folded dialog (X1) - folded label and twin both free (measured)
    ['Bosaltin', ...G1, 'G01'], ['Boşaltın', ...G1, 'G01w'], ['Bosaltiniz', ...G1, 'G02'], ['Boşaltınız', ...G1, 'G02w'],
    ['Bosaltin', ...X1, 'G04'], ['Boşaltın', ...X1, 'G04w'], ['Bosalt', ...G1, 'G09'], ['Boşalt', ...G1, 'G09w'],
    ['Bosaltmak', ...G1, 'G10'], ['Boşaltmak', ...G1, 'G10w'], ['Bosalt', ...X1, 'G11'], ['Boşalt', ...X1, 'G11w'],
    ['Bosaltmak', ...X1, 'G12'], ['Boşaltmak', ...X1, 'G12w'],
    // P01 / P02: a courtesy word and an off-list object, as their twins (measured free)
    ['Lutfen bosaltin', ...D1, 'P01'], ['Lütfen boşaltın', ...D1, 'P01w'],
    ['Geri donusum kutusunu bosaltin', ...D1, 'P02'], ['Geri dönüşüm kutusunu boşaltın', ...D1, 'P02w'],
    // main's answer kept: the name rows are not folded (F11, F14, G03, G05, G13, E03) and verbs off R1 (E02)
    ['Copu bosaltma', ...D1, 'F11'], ['Cop kutusunu bosaltma', ...D1, 'F14'], ['Copu bosaltin', ...G1, 'G03'],
    ['Cop kutusunu bosaltin', ...X1, 'G05'], ['Copu bosaltin', ...ND, 'G13'], ['Copu temizle', ...D1, 'E03'],
    ['Temizle', ...D1, 'E02'], ['Temizleyin', ...D1, 'E02'],
  ])
  asks([
    // their written twins ask on main by the CU-657 / CU-660 name rows - unchanged
    ['Çöpü boşaltma', ...D1, 'main F11w'], ['Çöp kutusunu boşaltma', ...D1, 'main F14w'], ['Çöpü boşaltın', ...G1, 'main G03w'],
    ['Çöp kutusunu boşaltın', ...X1, 'main G05w'], ['Çöpü boşaltın', ...ND, 'main G13w'], ['Çöpü temizle', ...D1, 'main E03w'],
  ])
})
