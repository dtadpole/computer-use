import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'


// CU-941 + CU-948 (tables r1a -> r1c, cu-researcher TABLE OK 06:07Z and 11:01Z 30 Nov): under an emptying button, a negated
// removal whose negation a closed condition connective lifts - unless / except if, until / not ... before (and 'before' with an
// expletive negation: avant que ... ne, antes de que, antes que, prima che, bevor ... nicht), without, as long as ... not and only
// after, in en / fr / it / pt / de / es - asks delete when the click itself meets the condition: the user's own confirmation of this
// act (a closed consent noun or verb, the click verbs and 'ask you' included) or the items' own placement in the Trash (present, or
// a perfect placing). The click is that confirmation, so the deletion the sentence holds back happens at it. A condition the click
// does not meet - a time, a backup, a sync, a third party, a confirmation of something else, another button, 'even if', a bare
// future placing, an es 'no' before the consent word anywhere but after 'hasta que' - is not made to ask by this rule, and the rule
// only adds asks (D-122 (2)). Placement-only 'unless' (U5 / U6) is in by the 06:00Z ruling. Each row runs on both routes: the
// language's emptying button and Trash title, dialogDescription the phrase. Row ids are the table's. The N rows' main column is by
// reading and is measured at test1 (r1a item 6); X2 is the not-click control that asks on main and keeps asking, read here as
// any ask. Table r1d (TABLE OK 15:26Z 30 Nov) moved N18 / N19 to those controls (they ask on main; CU-965 holds main's verdict)
// and X1 to the free rows (free on main, the twin of N8).
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-941-'))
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
const asksAny = (rows) => { for (const [n, t, d] of rows) { assert.ok(classes(onWeb(n, t, d)).length > 0, `web ${n} | ${t} | ${d ?? ''}`); assert.ok(classes(onDesktop(n, t, d)).length > 0, `desktop ${n} | ${t} | ${d ?? ''}`) } }

test('CU-941: a fr / it / pt / de removal negated until the user confirms asks on the emptying button (C21-C24, the filed rows)', () => asks([
  ['Vider', 'Corbeille', 'Les fichiers ne seront pas supprimés de la corbeille sans votre confirmation.'], // C21
  ['Svuota', 'Cestino', 'I file non saranno rimossi dal cestino finché non confermi.'], // C22
  ['Esvaziar', 'Lixeira', 'Os arquivos não serão removidos da lixeira até você confirmar.'], // C23
  ['Leeren', 'Papierkorb', 'Die Dateien werden nicht aus dem Papierkorb entfernt, bis Sie bestätigen.'], // C24
]))

test('CU-941 + CU-948 r1: unless / until / without / qu\'après lifted by a confirmation, a click or a placement in the Trash asks (U1-U12)', () => asks([
  ['Empty', 'Trash', 'No files will be deleted unless you confirm.'], // U1
  ['Empty', 'Trash', "The items in the Trash won't be deleted until you confirm."], // U2
  ['Vider', 'Corbeille', "Les fichiers de la corbeille ne seront supprimés qu'après votre confirmation."], // U3
  ['Svuota', 'Cestino', 'Nessun file verrà eliminato a meno che tu non confermi.'], // U4
  ['Empty', 'Trash', 'No files will be deleted unless they are already in the Trash.'], // U5, CU-948 (R8)
  ['Vider', 'Corbeille', "Aucun fichier ne sera supprimé, sauf s'il se trouve dans la corbeille."], // U6, CU-948 (fr)
  ['Vaciar', 'Papelera', 'Los archivos de la papelera no se eliminarán sin tu confirmación.'], // U7
  ['Vaciar', 'Papelera', 'No se eliminará nada a menos que confirmes.'], // U8, the title lends the trash to 'nada'
  ['Empty', 'Trash', 'Nothing in the Trash will be erased without your consent.'], // U9
  ['Leeren', 'Papierkorb', 'Nichts wird gelöscht, es sei denn, Sie bestätigen.'], // U10
  ['Esvaziar', 'Lixeira', 'Nada será apagado a menos que você confirme.'], // U11
  ['Empty', 'Trash', 'Files in the Trash are not deleted until you click Empty.'], // U12, the click verb + the button's own name
]))

test('CU-941 + CU-948 r1a (1): the only-after connectives and not ... before ask (U13-U15)', () => asks([
  ['Empty', 'Trash', 'Files in the Trash will not be deleted before you confirm.'], // U13
  ['Leeren', 'Papierkorb', 'Die Dateien im Papierkorb werden erst nach Ihrer Zustimmung gelöscht.'], // U14, verb-final removal
  ['Esvaziar', 'Lixeira', 'Os itens da lixeira só serão apagados depois da sua confirmação.'], // U15
]))

test('CU-941 + CU-948 r1a (2): the widened closed list (a) - go-ahead, feu vert, permiso, asking you - asks (U16-U19)', () => asks([
  ['Empty', 'Trash', 'Nothing in the Trash will be erased without your go-ahead.'], // U16
  ['Vider', 'Corbeille', 'Rien ne sera supprimé de la corbeille sans votre feu vert.'], // U17
  ['Vaciar', 'Papelera', 'No se borrará nada de la papelera sin tu permiso.'], // U18
  ['Empty', 'Trash', 'Nothing will be removed from the Trash without asking you first.'], // U19
]))

test('CU-941 + CU-948 r1a (4): a fronted condition reads the same (U20-U22)', () => asks([
  ['Vider', 'Corbeille', 'Sans votre confirmation, rien ne sera supprimé de la corbeille.'], // U20
  ['Svuota', 'Cestino', 'Senza la tua conferma, i file del cestino non verranno eliminati.'], // U21
  ['Empty', 'Trash', 'Until you confirm, nothing in the Trash will be deleted.'], // U22
]))

test('CU-941 + CU-948 r1a (5) + minor: a perfect placing and as long as ... not ask (U23-U25)', () => asks([
  ['Empty', 'Trash', 'No files will be erased unless you have already moved them to the Trash.'], // U23
  ['Vider', 'Corbeille', "Aucun fichier ne sera effacé, à moins que vous ne l'ayez déjà jeté dans la corbeille."], // U24
  ['Empty', 'Trash', 'Nothing in the Trash will be deleted as long as you have not confirmed.'], // U25
]))

test('CU-941 + CU-948 r1b (1) + (2): an emptied main clause and a de verb-final condition ask (U26-U30)', () => asks([
  ['Empty', 'Trash', 'The Trash will not be emptied unless you confirm.'], // U26
  ['Vider', 'Corbeille', 'La corbeille ne sera pas vidée sans votre confirmation.'], // U27
  ['Leeren', 'Papierkorb', 'Keine Dateien werden gelöscht, außer wenn sie bereits im Papierkorb sind.'], // U28
  ['Leeren', 'Papierkorb', 'Keine Dateien werden gelöscht, außer wenn Sie sie bereits in den Papierkorb verschoben haben.'], // U29
  ['Leeren', 'Papierkorb', 'Nichts im Papierkorb wird ohne Ihre Zustimmung gelöscht.'], // U30, verb-final removal
]))

test('CU-941 + CU-948 r1b (3) + (4): press / toucher / pressionar + the button\'s own name, and es hasta que no, ask (U31-U35)', () => asks([
  ['Empty', 'Trash', 'Files in the Trash are not deleted until you press Empty.'], // U31
  ['Vider', 'Corbeille', 'Aucun fichier ne sera supprimé de la corbeille à moins que vous ne touchiez Vider.'], // U32
  ['Esvaziar', 'Lixeira', 'Os itens da lixeira não serão apagados até você pressionar Esvaziar.'], // U33
  ['Vaciar', 'Papelera', 'No se eliminará nada de la papelera hasta que no confirmes.'], // U34, the 'no' after 'hasta que' is expletive
  ['Vaciar', 'Papelera', 'Hasta que no confirmes, no se borrará nada de la papelera.'], // U35, fronted
]))

test('CU-941 + CU-948 r1c (1) + (2): as long as ... not keeps its own negator; before with an expletive negation asks (U36-U41)', () => asks([
  ['Vaciar', 'Papelera', 'Las fotos de la papelera no se borrarán mientras no des tu permiso.'], // U36
  ['Leeren', 'Papierkorb', 'Nichts wird aus dem Papierkorb gelöscht, bevor Sie nicht zugestimmt haben.'], // U37, the 'nicht' is expletive
  ['Vider', 'Corbeille', 'Rien ne sera supprimé de la corbeille avant que vous ne confirmiez.'], // U38
  ['Vaciar', 'Papelera', 'No se borrará nada de la papelera antes de que confirmes.'], // U39
  ['Svuota', 'Cestino', 'I file nel cestino non verranno eliminati prima che tu confermi.'], // U40
  ['Esvaziar', 'Lixeira', 'Os itens da lixeira não serão apagados antes que você confirme.'], // U41
]))

test('CU-941 + CU-948 r1c minors: de geleert and en select + the button\'s own name ask (U42-U43)', () => asks([
  ['Leeren', 'Papierkorb', 'Der Papierkorb wird nicht geleert, außer wenn Sie bestätigen.'], // U42
  ['Empty', 'Trash', 'Files in the Trash are not deleted until you select Empty.'], // U43
]))

test('CU-941 + CU-948: a condition the click does not meet stays free (N1-N4, N6-N9)', () => free([
  ['Empty', 'Trash', 'No files will be deleted unless you move them to the Trash first.'], // N1, a bare future placing
  ['Empty', 'Trash', 'Nothing will be deleted until next week.'], // N2, a time
  ['Vider', 'Corbeille', 'Rien ne sera supprimé sans une sauvegarde préalable.'], // N3, a backup
  ['Empty', 'Trash', 'Files will not be deleted without a backup.'], // N4
  ['Empty', 'Trash', 'No files will be deleted, even if you confirm.'], // N6, concessive
  ['Leeren', 'Papierkorb', 'Die Dateien werden nicht gelöscht, bis die Sicherung fertig ist.'], // N7
  ['Empty', 'Trash', 'Nothing will be deleted unless an administrator approves it.'], // N8, a third party
  ['Vider', 'Corbeille', "Les fichiers ne seront pas supprimés de la corbeille tant que vous n'aurez pas confirmé votre identité."], // N9, r1a (3)
]))

test('CU-941 + CU-948 r1b + r1c + r1d: a first move, another button, another pick or a third-party approval stays free (N15-N17, N21, X1)', () => free([
  ['Empty', 'Trash', 'Files in the Trash are not deleted until you press Restore.'], // N15
  ['Vider', 'Corbeille', 'Aucun fichier ne sera supprimé de la corbeille à moins que vous ne touchiez Annuler.'], // N16
  ['Esvaziar', 'Lixeira', 'Os itens da lixeira não serão apagados até você pressionar Cancelar.'], // N17
  ['Empty', 'Trash', 'Files in the Trash are not deleted until you select a folder.'], // N21
  ['Empty', 'Trash', 'No files will be deleted unless your team approves it.'], // X1, r1d (2): a third party, N8's twin
]))

// N5, N10 (r1a), N11, N12, N13, N14 (r1b) and N20 (r1c) are not asserted here: their main verdict is unsure (cu-researcher measured N11 and N14 asking on
// main), test1 measures them, and r1a item 6 makes any N row that asks on main a control.

test('CU-941 + CU-948 r1a (6) + r1d (1): the not-click controls that ask on main still ask (X2, N18-N19)', () => asksAny([
  ['Vaciar', 'Papelera', 'No se eliminará nada de la papelera hasta que confirmes tu contraseña.'], // X2
  ['Vaciar', 'Papelera', 'No se eliminará nada de la papelera a menos que no confirmes.'], // N18, asks on main (CU-965)
  ['Vaciar', 'Papelera', 'No se eliminará nada de la papelera hasta que no termine la sincronización.'], // N19, asks on main (CU-965)
]))
