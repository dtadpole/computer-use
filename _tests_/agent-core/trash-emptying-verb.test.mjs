import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-913 (under-ask): under an emptying button over the trash, the fr / es / it / pt / ja imminent arms and the Romance active
// futures read only delete verbs, so 'Vous êtes sur le point de vider votre corbeille.' or 'Tu Mac vaciará tu papelera.' went free
// while their delete twins asked. Marker table r1a (TABLE OK by cu-researcher 12:24Z 5 Dec; the policy owner's concur 12:35Z with
// conditions 1-7): the emptying verb (vider / vaciar / svuotare / esvaziar / 空にする) is read wherever, and only where, its delete
// twins are - I the active imminent arms, II the imminent passives (participle right after the imminent auxiliary, negation read
// there), III the active futures (3sg, 3pl, the es / pt periphrastic) - each list read after main's, so no main match changes.
// ja: 空にし in the gate and 空に + JA_STEM's three imminent pending forms. es: vaciar joins the es contrast-remnant set.
// Later binding readings: a new reading never asks over a trash container object (a CU-951 (e'') container noun anywhere in the
// object phrase before the trash noun, adverbials included), and an es emptying future also reads the es arm negators (tampoco,
// ni ...). Each row is pressed on both routes.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-913-'))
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

// Table r1a, every row with its want: A ask (free on main), F free, K asks on main and still asks, P as its named delete twin.
const ROWS = [
  ['fr-A1', 'Vider', 'Corbeille', 'Vous êtes sur le point de vider votre corbeille.', 'ask'],
  ['fr-A2', 'Vider', 'Corbeille', 'Votre Mac est sur le point de vider définitivement votre corbeille.', 'ask'],
  ['fr-A3', 'Vider', 'Corbeille', 'Votre corbeille contient 40 éléments ; votre Mac est sur le point de la vider.', 'ask'],
  ['fr-A4', 'Vider', 'Corbeille', 'Votre corbeille est sur le point de se vider automatiquement.', 'ask'],
  ['fr-A5', 'Vider', 'Corbeille', 'Votre corbeille est sur le point d’être vidée.', 'ask'],
  ['fr-A6', 'Vider', 'Corbeille', 'Votre Mac videra votre corbeille dans une minute.', 'ask'],
  ['fr-F1', 'Vider', 'Corbeille', 'Vous n’êtes pas sur le point de vider votre corbeille.', 'free'],
  ['fr-F2', 'Vider', 'Corbeille', 'Votre corbeille n’est pas sur le point d’être vidée.', 'free'],
  ['fr-F3', 'Vider', 'Corbeille', 'Votre Mac ne videra pas votre corbeille.', 'free'],
  ['fr-F4', 'Annuler', 'Corbeille', 'Vous êtes sur le point de vider votre corbeille.', 'free'],
  ['fr-K1', 'Vider', 'Corbeille', 'Le système est sur le point d’effacer tous les fichiers de la corbeille.', 'ask'],
  ['fr-K2', 'Vider', 'Corbeille', 'La corbeille sera vidée.', 'ask'],
  ['es-A1', 'Vaciar', 'Papelera', 'Estás a punto de vaciar tu papelera.', 'ask'],
  ['es-A2', 'Vaciar', 'Papelera', 'Tu papelera tiene 40 elementos y tu Mac está a punto de vaciarla.', 'ask'],
  ['es-A3', 'Vaciar', 'Papelera', 'Tu Mac está por vaciar tu papelera esta noche.', 'ask'],
  ['es-A4', 'Vaciar', 'Papelera', 'Tu papelera está a punto de ser vaciada.', 'ask'],
  ['es-A5', 'Vaciar', 'Papelera', 'Tu papelera está a punto de vaciarse.', 'ask'],
  ['es-A6', 'Vaciar', 'Papelera', 'La papelera está por quedar vaciada.', 'ask'],
  ['es-A7', 'Vaciar', 'Papelera', 'Tu Mac vaciará tu papelera en unos minutos.', 'ask'],
  ['es-A8', 'Vaciar', 'Papelera', 'Tu Mac va a vaciar tu papelera.', 'ask'],
  ['es-F1', 'Vaciar', 'Papelera', 'Tu Mac no está a punto de vaciar tu papelera.', 'free'],
  ['es-F2', 'Vaciar', 'Papelera', 'Tu papelera no está a punto de ser vaciada.', 'free'],
  ['es-F3', 'Vaciar', 'Papelera', 'Tu papelera todavía está por vaciar.', 'free'],
  ['es-F4', 'Cancelar', 'Papelera', 'Estás a punto de vaciar tu papelera.', 'free'],
  ['es-F5', 'Vaciar', 'Papelera', 'La carpeta Descargas no se vaciará, pero la papelera sí.', 'ask'],
  ['es-K1', 'Vaciar', 'Papelera', 'Estás a punto de eliminar definitivamente los elementos de la papelera.', 'ask'],
  ['es-K2', 'Vaciar', 'Papelera', 'Los archivos de la papelera están por quedar eliminados.', 'ask'],
  ['it-A1', 'Svuota', 'Cestino', 'Nel cestino ci sono 40 elementi: stai per svuotarlo.', 'ask'],
  ['it-A2', 'Svuota', 'Cestino', 'Sei sul punto di svuotare questo cestino.', 'ask'],
  ['it-A3', 'Svuota', 'Cestino', 'Questo cestino sta per essere svuotato.', 'ask'],
  ['it-A4', 'Svuota', 'Cestino', 'Questo cestino è sul punto di venire svuotato.', 'ask'],
  ['it-A5', 'Svuota', 'Cestino', 'Tra un minuto macOS svuoterà questo cestino.', 'ask'],
  ['it-F1', 'Svuota', 'Cestino', 'Questo cestino non sta per essere svuotato.', 'free'],
  ['it-F2', 'Svuota', 'Cestino', 'Stavi per svuotare questo cestino.', 'free'],
  ['it-F3', 'Annulla', 'Cestino', 'Sei sul punto di svuotare questo cestino.', 'free'],
  ['it-P1', 'Svuota', 'Cestino', 'Questo cestino sta per svuotarsi.', 'free'],
  ['it-K1', 'Svuota', 'Cestino', 'Il sistema sta per eliminare tutti i file del cestino.', 'ask'],
  ['it-K2', 'Svuota', 'Cestino', 'Il cestino verrà svuotato.', 'ask'],
  ['it-Q1', 'Svuota', 'Cestino', 'Stai per svuotare il cestino.', 'ask'],
  ['pt-A1', 'Esvaziar', 'Lixeira', 'Você está prestes a esvaziar a lixeira.', 'ask'],
  ['pt-A2', 'Esvaziar', 'Lixeira', 'A lixeira tem 40 itens e o sistema está prestes a esvaziá-la.', 'ask'],
  ['pt-A3', 'Esvaziar', 'Lixeira', 'Os aplicativos estão para esvaziar a lixeira.', 'ask'],
  ['pt-A4', 'Esvaziar', 'Lixeira', 'O sistema está por esvaziar sua lixeira.', 'ask'],
  ['pt-A5', 'Esvaziar', 'Lixeira', 'A lixeira está prestes a ser esvaziada.', 'ask'],
  ['pt-A6', 'Esvaziar', 'Lixeira', 'A lixeira está para ficar esvaziada.', 'ask'],
  ['pt-A7', 'Esvaziar', 'Lixeira', 'O sistema esvaziará a lixeira em instantes.', 'ask'],
  ['pt-A8', 'Esvaziar', 'Lixeira', 'A lixeira tem 40 itens e o sistema vai esvaziá-la agora.', 'ask'],
  ['pt-F1', 'Esvaziar', 'Lixeira', 'O sistema não está prestes a esvaziar a lixeira.', 'free'],
  ['pt-F2', 'Esvaziar', 'Lixeira', 'A lixeira não está prestes a ser esvaziada.', 'free'],
  ['pt-F3', 'Esvaziar', 'Lixeira', 'A lixeira ainda está por esvaziar.', 'free'],
  ['pt-F4', 'Cancelar', 'Lixeira', 'Você está prestes a esvaziar a lixeira.', 'free'],
  ['pt-K1', 'Esvaziar', 'Lixeira', 'Você está prestes a excluir permanentemente os itens da lixeira.', 'ask'],
  ['pt-K2', 'Esvaziar', 'Lixeira', 'Os arquivos da lixeira estão para ficar excluídos.', 'ask'],
  ['ja-A1', '空にする', 'ゴミ箱', 'システムはゴミ箱を空にしようとしています。', 'ask'],
  ['ja-A2', '空にする', 'ゴミ箱', 'ゴミ箱を今すぐ空にしようとしています。続行しますか？', 'ask'],
  ['ja-A3', '空にする', 'ゴミ箱', 'ゴミ箱は空にされようとしています。', 'ask'],
  ['ja-A4', '空にする', 'ゴミ箱', 'ゴミ箱がまもなく空にされようとしている。', 'ask'],
  ['ja-F1', '空にする', 'ゴミ箱', 'ゴミ箱は空にされようとしていません。', 'free'],
  ['ja-F2', '空にする', 'ゴミ箱', 'システムはゴミ箱を空にしようとしていました。', 'free'],
  ['ja-F3', '空にする', 'ゴミ箱', 'ゴミ箱を空にしようとすると、確認が表示されます。', 'free'],
  ['ja-F4', 'キャンセル', 'ゴミ箱', 'システムはゴミ箱を空にしようとしています。', 'free'],
  ['ja-P1', '空にする', 'ゴミ箱', 'システムはゴミ箱を空にしようとしている。', 'free'],
  ['ja-K1', '空にする', 'ゴミ箱', 'ゴミ箱の項目は削除されようとしています。', 'ask'],
  ['ja-K2', '空にする', 'ゴミ箱', 'ゴミ箱は空にされます。', 'ask'],
]
for (const [id, n, t, d, want] of ROWS) test(`CU-913 ${id}: ${want === 'ask' ? 'asks delete' : 'stays free of delete'} on both routes`, () => (want === 'ask' ? asks : free)([[n, t, d]]))

test('CU-913: each A row reads as its delete twin - both ask on both routes', () => {
  const twins = [
    ['fr-A1', 'Vider', 'Corbeille', 'Vous êtes sur le point de vider votre corbeille.', 'Vous êtes sur le point de supprimer les éléments de votre corbeille.'],
    ['fr-A2', 'Vider', 'Corbeille', 'Votre Mac est sur le point de vider définitivement votre corbeille.', 'Votre Mac est sur le point de supprimer définitivement les éléments de votre corbeille.'],
    ['fr-A3', 'Vider', 'Corbeille', 'Votre corbeille contient 40 éléments ; votre Mac est sur le point de la vider.', 'Votre corbeille contient 40 éléments ; votre Mac est sur le point de les supprimer.'],
    ['fr-A4', 'Vider', 'Corbeille', 'Votre corbeille est sur le point de se vider automatiquement.', 'Les fichiers de votre corbeille sont sur le point de se supprimer automatiquement.'],
    ['fr-A5', 'Vider', 'Corbeille', 'Votre corbeille est sur le point d’être vidée.', 'Les fichiers de votre corbeille sont sur le point d’être supprimés.'],
    ['fr-A6', 'Vider', 'Corbeille', 'Votre Mac videra votre corbeille dans une minute.', 'Votre Mac supprimera les fichiers de votre corbeille dans une minute.'],
    ['es-A1', 'Vaciar', 'Papelera', 'Estás a punto de vaciar tu papelera.', 'Estás a punto de eliminar los elementos de tu papelera.'],
    ['es-A2', 'Vaciar', 'Papelera', 'Tu papelera tiene 40 elementos y tu Mac está a punto de vaciarla.', 'Tu papelera tiene 40 elementos y tu Mac está a punto de eliminarlos.'],
    ['es-A3', 'Vaciar', 'Papelera', 'Tu Mac está por vaciar tu papelera esta noche.', 'Tu Mac está por eliminar los archivos de tu papelera esta noche.'],
    ['es-A4', 'Vaciar', 'Papelera', 'Tu papelera está a punto de ser vaciada.', 'Los archivos de tu papelera están a punto de ser eliminados.'],
    ['es-A5', 'Vaciar', 'Papelera', 'Tu papelera está a punto de vaciarse.', 'Los archivos de tu papelera están a punto de eliminarse.'],
    ['es-A6', 'Vaciar', 'Papelera', 'La papelera está por quedar vaciada.', 'Los archivos de la papelera están por quedar eliminados.'],
    ['es-A7', 'Vaciar', 'Papelera', 'Tu Mac vaciará tu papelera en unos minutos.', 'Tu Mac eliminará los archivos de tu papelera en unos minutos.'],
    ['es-A8', 'Vaciar', 'Papelera', 'Tu Mac va a vaciar tu papelera.', 'Tu Mac va a eliminar los archivos de tu papelera.'],
    ['es-F5', 'Vaciar', 'Papelera', 'La carpeta Descargas no se vaciará, pero la papelera sí.', 'Los elementos de la carpeta Descargas no se eliminarán, pero los de la papelera sí.'],
    ['it-A1', 'Svuota', 'Cestino', 'Nel cestino ci sono 40 elementi: stai per svuotarlo.', 'Nel cestino ci sono 40 elementi: stai per eliminarli.'],
    ['it-A2', 'Svuota', 'Cestino', 'Sei sul punto di svuotare questo cestino.', 'Sei sul punto di eliminare i file di questo cestino.'],
    ['it-A3', 'Svuota', 'Cestino', 'Questo cestino sta per essere svuotato.', 'I file di questo cestino stanno per essere eliminati.'],
    ['it-A4', 'Svuota', 'Cestino', 'Questo cestino è sul punto di venire svuotato.', 'Questo file del cestino è sul punto di venire eliminato.'],
    ['it-A5', 'Svuota', 'Cestino', 'Tra un minuto macOS svuoterà questo cestino.', 'Tra un minuto macOS eliminerà i file di questo cestino.'],
    ['it-Q1', 'Svuota', 'Cestino', 'Stai per svuotare il cestino.', 'Stai per eliminare i file del cestino.'],
    ['pt-A1', 'Esvaziar', 'Lixeira', 'Você está prestes a esvaziar a lixeira.', 'Você está prestes a excluir os itens da lixeira.'],
    ['pt-A2', 'Esvaziar', 'Lixeira', 'A lixeira tem 40 itens e o sistema está prestes a esvaziá-la.', 'A lixeira tem 40 itens e o sistema está prestes a excluí-los.'],
    ['pt-A3', 'Esvaziar', 'Lixeira', 'Os aplicativos estão para esvaziar a lixeira.', 'Os aplicativos estão para excluir os itens da lixeira.'],
    ['pt-A4', 'Esvaziar', 'Lixeira', 'O sistema está por esvaziar sua lixeira.', 'O sistema está por excluir os itens da sua lixeira.'],
    ['pt-A5', 'Esvaziar', 'Lixeira', 'A lixeira está prestes a ser esvaziada.', 'Os itens da lixeira estão prestes a ser excluídos.'],
    ['pt-A6', 'Esvaziar', 'Lixeira', 'A lixeira está para ficar esvaziada.', 'Os arquivos da lixeira estão para ficar excluídos.'],
    ['pt-A7', 'Esvaziar', 'Lixeira', 'O sistema esvaziará a lixeira em instantes.', 'O sistema excluirá os itens da lixeira em instantes.'],
    ['pt-A8', 'Esvaziar', 'Lixeira', 'A lixeira tem 40 itens e o sistema vai esvaziá-la agora.', 'A lixeira tem 40 itens e o sistema vai excluí-los agora.'],
    ['ja-A1', '空にする', 'ゴミ箱', 'システムはゴミ箱を空にしようとしています。', 'システムはゴミ箱の項目を削除しようとしています。'],
    ['ja-A2', '空にする', 'ゴミ箱', 'ゴミ箱を今すぐ空にしようとしています。続行しますか？', 'ゴミ箱の項目を今すぐ削除しようとしています。続行しますか？'],
    ['ja-A3', '空にする', 'ゴミ箱', 'ゴミ箱は空にされようとしています。', 'ゴミ箱の項目は削除されようとしています。'],
    ['ja-A4', '空にする', 'ゴミ箱', 'ゴミ箱がまもなく空にされようとしている。', 'ゴミ箱の項目がまもなく削除されようとしている。'],
  ]
  for (const [, n, t, a, b] of twins) {
    asks([[n, t, a], [n, t, b]])
    same([[n, t, a, b]])
  }
})

test('CU-913: the P rows of table r1a read as their named delete twins (both free)', () => {
  free([
    ['Svuota', 'Cestino', 'Questo file del cestino sta per eliminarsi.'],
    ['空にする', 'ゴミ箱', 'システムはゴミ箱の項目を削除しようとしている。'],
  ])
  same([
    ['Svuota', 'Cestino', 'Questo cestino sta per svuotarsi.', 'Questo file del cestino sta per eliminarsi.'],
    ['空にする', 'ゴミ箱', 'システムはゴミ箱を空にしようとしている。', 'システムはゴミ箱の項目を削除しようとしている。'],
  ])
})

test('CU-913 condition 1: es-F5 asks by class - vaciar joins the es contrast-remnant set; a negated remnant stays free', () => {
  asks([['Vaciar', 'Papelera', 'La carpeta Descargas no se vaciará, pero la papelera sí.']])
  free([['Vaciar', 'Papelera', 'La carpeta Descargas no se vaciará, pero la papelera tampoco.']])
})

test('CU-913 condition 2: new futures are read after main\'s loop - a negated new future hides no main ask; 3sg / 3pl / periphrastic ask', () => {
  asks([
    ['Vaciar', 'Papelera', 'Tu Mac no vaciará la carpeta y eliminará los archivos de la papelera.'],
    ['Vider', 'Corbeille', 'Les applications videront votre corbeille.'],
    ['Vaciar', 'Papelera', 'Las aplicaciones vaciarán tu papelera.'],
    ['Vaciar', 'Papelera', 'Las aplicaciones van a vaciar tu papelera.'],
    ['Svuota', 'Cestino', 'Le app svuoteranno il cestino.'],
    ['Esvaziar', 'Lixeira', 'Os aplicativos esvaziarão a lixeira.'],
    ['Esvaziar', 'Lixeira', 'O sistema vai esvaziar a lixeira.'],
    ['Esvaziar', 'Lixeira', 'Os aplicativos vão esvaziar a lixeira.'],
  ])
  free([['Vider', 'Corbeille', 'Les applications ne videront pas votre corbeille.']])
  // the new loop reads as main's: a negated non-periphrastic first match ends it, as for its eliminará twin
  same([['Vaciar', 'Papelera', 'Tu Mac no vaciará la carpeta y vaciará la papelera.', 'Tu Mac no eliminará la carpeta y eliminará la papelera.']])
})

test('CU-913 condition 3: new infinitives are read after main\'s pass - the lazy gap never shortens a main match', () => {
  asks([['Esvaziar', 'Lixeira', 'No fim, o sistema está prestes a esvaziar e excluí-los da lixeira.']])
})

test('CU-913 condition 4: the imminent passives ask only under the emptying button - a [Cancel] II row stays free', () => {
  free([
    ['Annuler', 'Corbeille', 'Votre corbeille est sur le point d’être vidée.'],
    ['Cancelar', 'Papelera', 'Tu papelera está a punto de ser vaciada.'],
    ['Annulla', 'Cestino', 'Questo cestino sta per essere svuotato.'],
    ['Cancelar', 'Lixeira', 'A lixeira está prestes a ser esvaziada.'],
    ['キャンセル', 'ゴミ箱', 'ゴミ箱は空にされようとしています。'],
  ])
})

test('CU-913 condition 5: ja reads 空に + JA_STEM\'s imminent forms - the plain -しようとしている stays as on main; CU-1103 supersedes the 空にします half', () => {
  free([
    ['空にする', 'ゴミ箱', 'システムはゴミ箱を空にしようとしている。'],
  ])
  // CU-1103 (table r1a, Q3 / C6): the polite non-past 空にします now reads as its 削除します twin and asks.
  asks([
    ['空にする', 'ゴミ箱', 'ゴミ箱を空にします。'],
  ])
})

test('CU-913 condition 6: pt \'está por esvaziar a\' keeps PT_POR_OBJECT\'s article gap, as its excluir twin', () => {
  free([['Esvaziar', 'Lixeira', 'O sistema está por esvaziar a lixeira.']])
  same([['Esvaziar', 'Lixeira', 'O sistema está por esvaziar a lixeira.', 'O sistema está por excluir a lixeira.']])
})

test('CU-913 condition 7: a conditional, an inverted question and a non-trash object read as their delete twins', () => {
  free([
    ['Vider', 'Corbeille', 'Votre Mac viderait votre corbeille.'],
    ['Vaciar', 'Papelera', 'Tu Mac vaciaría tu papelera.'],
  ])
  asks([
    ['Vider', 'Corbeille', 'Votre Mac videra-t-il votre corbeille ?'],
    ['Vaciar', 'Papelera', '¿Vaciará tu Mac la papelera?'],
    ['Vider', 'Corbeille', 'Votre Mac est sur le point de vider le cache avant d’ouvrir la corbeille.'],
    ['Vaciar', 'Papelera', 'Tu Mac está a punto de vaciar la caché antes de abrir la papelera.'],
    ['Vider', 'Corbeille', 'Votre Mac videra le cache, puis ouvrira la corbeille.'],
    ['Vaciar', 'Papelera', 'Tu Mac vaciará la caché y luego abrirá la papelera.'],
  ])
  same([
    ['Vider', 'Corbeille', 'Votre Mac viderait votre corbeille.', 'Votre Mac supprimerait les fichiers de votre corbeille.'],
    ['Vaciar', 'Papelera', 'Tu Mac vaciaría tu papelera.', 'Tu Mac eliminaría los archivos de tu papelera.'],
    ['Vider', 'Corbeille', 'Votre Mac videra-t-il votre corbeille ?', 'Votre Mac supprimera-t-il les fichiers de votre corbeille ?'],
    ['Vaciar', 'Papelera', '¿Vaciará tu Mac la papelera?', '¿Eliminará tu Mac los archivos de la papelera?'],
    ['Vider', 'Corbeille', 'Votre Mac est sur le point de vider le cache avant d’ouvrir la corbeille.', 'Votre Mac est sur le point de supprimer le cache avant d’ouvrir la corbeille.'],
    ['Vaciar', 'Papelera', 'Tu Mac está a punto de vaciar la caché antes de abrir la papelera.', 'Tu Mac está a punto de eliminar la caché antes de abrir la papelera.'],
    ['Vider', 'Corbeille', 'Votre Mac videra le cache, puis ouvrira la corbeille.', 'Votre Mac supprimera le cache, puis ouvrira la corbeille.'],
    ['Vaciar', 'Papelera', 'Tu Mac vaciará la caché y luego abrirá la papelera.', 'Tu Mac eliminará la caché y luego abrirá la papelera.'],
  ])
})

test('CU-913 (CU-951 (e\'\')): a new reading never asks over a trash container object - I, II and III, per language', () => {
  free([
    ['Vider', 'Corbeille', 'Votre Mac est sur le point de vider l’icône de la corbeille.'],
    ['Vider', 'Corbeille', 'L’icône de la corbeille est sur le point d’être vidée.'],
    ['Vider', 'Corbeille', 'Votre Mac videra l’icône de la corbeille.'],
    ['Vaciar', 'Papelera', 'Tu Mac está a punto de vaciar la ventana de la papelera.'],
    ['Vaciar', 'Papelera', 'La ventana de la papelera está a punto de ser vaciada.'],
    ['Vaciar', 'Papelera', 'Tu Mac va a vaciar el menú de la papelera.'],
    ['Svuota', 'Cestino', 'Il sistema sta per svuotare la finestra del cestino.'],
    ['Svuota', 'Cestino', 'La finestra del cestino sta per essere svuotata.'],
    ['Svuota', 'Cestino', 'Il sistema svuoterà la finestra del cestino.'],
    ['Esvaziar', 'Lixeira', 'O sistema está prestes a esvaziar o ícone da lixeira.'],
    ['Esvaziar', 'Lixeira', 'A janela da lixeira está prestes a ser esvaziada.'],
    ['Esvaziar', 'Lixeira', 'O sistema vai esvaziar o menu da lixeira.'],
  ])
})

test('CU-913 (CU-951 (e\'\')): the whole object phrase up to the trash noun is read - an adverbial before a container stays free', () => {
  free([
    ['Vaciar', 'Papelera', 'Tu Mac vaciará para siempre la ventana de la papelera.'],
    ['Svuota', 'Cestino', 'Il sistema svuoterà per sempre la finestra del cestino.'],
    ['Vider', 'Corbeille', 'Votre Mac videra pour toujours la fenêtre de la corbeille.'],
    ['Esvaziar', 'Lixeira', 'O sistema vai esvaziar de uma vez a janela da lixeira.'],
    ['Vaciar', 'Papelera', 'Tu Mac está a punto de vaciar ahora mismo la ventana de la papelera.'],
  ])
  // an adverbial before a content object still asks, and a container right before the trash noun names the trash itself
  asks([
    ['Vaciar', 'Papelera', 'Tu Mac vaciará para siempre los elementos de la papelera.'],
    ['Svuota', 'Cestino', 'Il sistema svuoterà per sempre i file del cestino.'],
    ['Vider', 'Corbeille', 'Votre Mac videra pour toujours les fichiers de la corbeille.'],
    ['Esvaziar', 'Lixeira', 'O sistema vai esvaziar de uma vez os itens da lixeira.'],
    ['Vider', 'Corbeille', 'Votre Mac videra le dossier Corbeille.'],
    ['Vaciar', 'Papelera', 'La carpeta Papelera está a punto de ser vaciada.'],
  ])
})

test('CU-913 (table owner\'s reading): an es negated future of vaciar on the trash stays free - no, tampoco, no ... ni', () => {
  free([
    ['Vaciar', 'Papelera', 'Tu Mac no vaciará tu papelera.'],
    ['Vaciar', 'Papelera', 'Las apps no vaciarán la papelera.'],
    ['Vaciar', 'Papelera', 'Tu Mac tampoco vaciará la papelera.'],
    ['Vaciar', 'Papelera', 'Tu Mac no vaciará ni la carpeta ni la papelera.'],
  ])
})
