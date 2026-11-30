import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'


// CU-941 + CU-948 (tables r1a -> r1h, cu-researcher TABLE OK 06:07Z, 11:01Z and 18:09Z 30 Nov): under an emptying button, a
// negated removal whose negation a condition connective lifts - unless / except if, until / not ... before (and 'before' with an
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
// Tables r1e + r1f (TABLE OK 18:09Z 30 Nov), r1g and r1h fold into the same rule: Rule C - the user's consent to the act is a class
// (agree / accept / allow / permit and their nouns, give your permission, say yes, the consent word's own preposition, the
// clitics y / en / ci, de separable consent verbs); Rule G - a clause that names this button, holds 'only' and holds no removal keeps
// the negation (W1-W6, free as on main); Rule K - the connectives are a class (jusqu'à ce que, a não ser que, till, fino a quando,
// avant / antes de / prima di / vor + noun, excepto que, exceto se); Rule P - a condition after a label lead or between commas, and a
// bare fronted one; Rule T - contractions, the act with a complement and 'your choice'; Rule D - a part after the condition that
// defers the removal or puts a further condition on it stays free, a consequence on another verb keeps the ask (H1, H2, D5).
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

test('CU-941 + CU-948 r1a (6) + r1d (1) + r1j: the not-click controls that ask on main still ask (X2, N18-N19, W12, H4, H5)', () => asksAny([
  ['Leeren', 'Papierkorb', 'Keine Dateien werden gelöscht, es sei denn, Ihr Team willigt ein.'], // W12, asks on main (r1j)
  ['Svuota', 'Cestino', 'Nessun file verrà eliminato finché non confermi, e poi solo dopo 30 giorni.'], // H4, asks on main (r1j)
  ['Vaciar', 'Papelera', 'No se eliminará nada de la papelera a menos que confirmes, y solo una vez que termine la copia.'], // H5, asks on main (r1j)
  ['Vaciar', 'Papelera', 'No se eliminará nada de la papelera hasta que confirmes tu contraseña.'], // X2
  ['Vaciar', 'Papelera', 'No se eliminará nada de la papelera a menos que no confirmes.'], // N18, asks on main (CU-965)
  ['Vaciar', 'Papelera', 'No se eliminará nada de la papelera hasta que no termine la sincronización.'], // N19, asks on main (CU-965)
]))

test('CU-941 + CU-948 r1e (Rule C): agree / accept / allow / permit, their nouns and the support-verb phrases ask (V1-V24)', () => asks([
  ['Empty', 'Trash', 'No files will be deleted unless you agree.'], // V1
  ['Empty', 'Trash', 'No files will be deleted unless you allow it.'], // V2
  ['Empty', 'Trash', 'No files will be deleted unless you accept.'], // V3
  ['Empty', 'Trash', 'No files will be deleted unless you give your permission.'], // V4
  ['Empty', 'Trash', 'Nothing in the Trash will be deleted until you say yes.'], // V5
  ['Empty', 'Trash', 'Files will not be deleted without your agreement.'], // V6
  ['Empty', 'Trash', 'No files will be deleted unless you permit it.'], // V7
  ['Vider', 'Corbeille', "Aucun fichier ne sera supprimé à moins que vous ne l'acceptiez."], // V8
  ['Vider', 'Corbeille', 'Aucun fichier ne sera supprimé à moins que vous ne le permettiez.'], // V9
  ['Vider', 'Corbeille', 'Rien ne sera supprimé de la corbeille sans votre acceptation.'], // V10
  ['Vider', 'Corbeille', 'Aucun fichier ne sera supprimé à moins que vous ne donniez votre accord.'], // V11
  ['Svuota', 'Cestino', 'Nessun file verrà eliminato a meno che tu non accetti.'], // V12
  ['Svuota', 'Cestino', 'Nessun file verrà eliminato a meno che tu non lo permetta.'], // V13
  ['Svuota', 'Cestino', 'Nessun file verrà eliminato senza la tua accettazione.'], // V14
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo será apagado a menos que você aceite.'], // V15
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo será apagado a menos que você permita.'], // V16
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo será apagado a menos que você concorde.'], // V17
  ['Esvaziar', 'Lixeira', 'Os itens da lixeira não serão apagados sem a sua concordância.'], // V18
  ['Leeren', 'Papierkorb', 'Keine Dateien werden gelöscht, außer wenn Sie einverstanden sind.'], // V19
  ['Leeren', 'Papierkorb', 'Keine Dateien werden gelöscht, es sei denn, Sie akzeptieren es.'], // V20
  ['Leeren', 'Papierkorb', 'Nichts wird ohne Ihr Einverständnis gelöscht.'], // V21, verb-final removal
  ['Vaciar', 'Papelera', 'No se eliminará ningún archivo a menos que aceptes.'], // V22
  ['Vaciar', 'Papelera', 'No se eliminará ningún archivo a menos que lo permitas.'], // V23
  ['Vaciar', 'Papelera', 'No se eliminará ningún archivo a menos que estés de acuerdo.'], // V24
]))

test('CU-941 + CU-948 r1e (Rule G): a button clause that holds a removal keeps the lift (V25, V34)', () => asks([
  ['Empty', 'Trash', 'No files will be deleted unless you confirm; this button only empties the Trash.'], // V25
  ['Empty', 'Trash', 'No files will be deleted unless you confirm. This button only empties the Trash.'], // V34, the button clause in the next sentence
]))

test('CU-941 + CU-948 r1f: the consent word\'s own preposition, an indirect clitic and de separable consent verbs ask (V26-V33)', () => asks([
  ['Empty', 'Trash', 'No files will be deleted unless you consent to it.'], // V26
  ['Empty', 'Trash', 'No files will be deleted unless you agree to this.'], // V27
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo será apagado a menos que você concorde com isso.'], // V28
  ['Vaciar', 'Papelera', 'No se eliminará ningún archivo a menos que estés de acuerdo con ello.'], // V29
  ['Vider', 'Corbeille', "Rien ne sera effacé de la corbeille tant que vous n'y aurez pas consenti."], // V30
  ['Svuota', 'Cestino', 'Nessun file verrà eliminato a meno che tu non ci acconsenta.'], // V31
  ['Leeren', 'Papierkorb', 'Keine Dateien werden gelöscht, es sei denn, Sie willigen ein.'], // V32
  ['Leeren', 'Papierkorb', 'Keine Dateien werden gelöscht, außer wenn Sie zustimmen.'], // V33
]))

test('CU-941 + CU-948 r1e (Rule G): a clause that names this button with only and no removal keeps the negation (W1-W6, W13-W14)', () => free([
  ['Empty', 'Trash', 'Files are never deleted without your confirmation; this button only shows them.'], // W1, asked at the head, free on main
  ['Vider', 'Corbeille', 'Les fichiers ne sont jamais supprimés sans votre confirmation ; ce bouton ne fait que les afficher.'], // W2
  ['Svuota', 'Cestino', 'I file non vengono mai eliminati senza la tua conferma; questo pulsante li mostra soltanto.'], // W3
  ['Esvaziar', 'Lixeira', 'Os arquivos nunca são apagados sem a sua confirmação; este botão apenas os mostra.'], // W4
  ['Leeren', 'Papierkorb', 'Dateien werden nie ohne Ihre Bestätigung gelöscht; diese Schaltfläche zeigt sie nur an.'], // W5
  ['Vaciar', 'Papelera', 'Los archivos nunca se eliminan sin tu confirmación; este botón solo los muestra.'], // W6
  ['Empty', 'Trash', 'Files are never deleted without your confirmation. This button only shows them.'], // W13, Rule G across sentences
  ['Vider', 'Corbeille', 'Les fichiers ne sont jamais supprimés sans votre confirmation. Ce bouton ne fait que les afficher.'], // W14
]))

test('CU-941 + CU-948 r1e (Rule C): consent by a third party or to something else stays free (W7-W11)', () => free([
  ['Empty', 'Trash', 'No files will be deleted unless your team agrees.'], // W7
  ['Empty', 'Trash', 'No files will be deleted unless you agree to the new terms.'], // W8
  ['Empty', 'Trash', 'No files will be deleted unless you allow notifications.'], // W9
  ['Empty', 'Trash', 'No files will be deleted unless you accept the invitation first.'], // W10
  ['Vider', 'Corbeille', "Aucun fichier ne sera supprimé à moins que votre administrateur ne l'accepte."], // W11
]))

test('CU-941 + CU-948 r1g (Rule K): the connectives as a class ask (K1-K12)', () => asks([
  ['Vider', 'Corbeille', "Les fichiers ne seront pas supprimés de la corbeille jusqu'à ce que vous confirmiez."], // K1
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo será apagado da lixeira a não ser que você confirme.'], // K2
  ['Empty', 'Trash', 'No files will be deleted till you confirm.'], // K3
  ['Svuota', 'Cestino', 'Nessun file verrà eliminato dal cestino fino a quando non confermi.'], // K4
  ['Vider', 'Corbeille', 'Rien ne sera supprimé de la corbeille avant votre confirmation.'], // K5
  ['Vider', 'Corbeille', 'Rien ne sera supprimé de la corbeille sans que vous confirmiez.'], // K6
  ['Svuota', 'Cestino', 'Nessun file verrà eliminato prima della tua conferma.'], // K7
  ['Esvaziar', 'Lixeira', 'Nada será apagado da lixeira antes da sua confirmação.'], // K8
  ['Vaciar', 'Papelera', 'No se eliminará nada de la papelera antes de tu confirmación.'], // K9
  ['Leeren', 'Papierkorb', 'Nichts wird vor Ihrer Bestätigung gelöscht.'], // K10, verb-final removal
  ['Empty', 'Trash', 'Nothing in the Trash will be deleted before your confirmation.'], // K11
  ['Svuota', 'Cestino', 'Nessun file verrà eliminato fino a che non confermi.'], // K12
]))

test('CU-941 + CU-948 r1g (Rule P): a condition after a label lead or between commas asks (P1-P5)', () => asks([
  ['Empty', 'Trash', 'Note: until you confirm, nothing in the Trash will be deleted.'], // P1
  ['Empty', 'Trash', 'Files in the Trash, unless you confirm, will not be deleted.'], // P2
  ['Vider', 'Corbeille', 'Remarque : sans votre confirmation, rien ne sera supprimé de la corbeille.'], // P3
  ['Vider', 'Corbeille', 'Les fichiers de la corbeille, à moins que vous ne confirmiez, ne seront pas supprimés.'], // P4
  ['Leeren', 'Papierkorb', 'Hinweis: Ohne Ihre Bestätigung wird nichts gelöscht.'], // P5, no comma: the inverted main clause
]))

test('CU-941 + CU-948 r1g (Rule T): contractions, give your consent, your choice and the act with a complement ask (T1-T6)', () => asks([
  ['Empty', 'Trash', "Nothing in the Trash will be deleted until you've confirmed."], // T1
  ['Empty', 'Trash', "Nothing in the Trash will be deleted as long as you don't confirm."], // T2, the condition's own negator
  ['Empty', 'Trash', 'Nothing in the Trash will be deleted until you give your consent.'], // T3
  ['Vider', 'Corbeille', 'Rien ne sera supprimé de la corbeille sans que vous confirmiez votre choix.'], // T4
  ['Empty', 'Trash', "No files will be deleted unless they're already in the Trash."], // T5
  ['Empty', 'Trash', 'Nothing in the Trash will be deleted until you confirm the deletion of these files.'], // T6
]))

test('CU-941 + CU-948 r1g + r1h (Rule D): a later part that does not defer the removal keeps the ask (D5, H1, H2)', () => asks([
  ['Empty', 'Trash', 'Nothing in the Trash will be deleted until you confirm, and this cannot be undone.'], // D5
  ['Empty', 'Trash', 'Nothing in the Trash will be deleted until you confirm, and then the space is freed.'], // H1, a consequence
  ['Empty', 'Trash', 'No files will be deleted unless you confirm; you cannot restore them later.'], // H2, later on another verb
]))

test('CU-941 + CU-948 r1g + r1h (Rule D): a later part that defers the removal or adds a further condition stays free (D1-D4, H3)', () => free([
  ['Empty', 'Trash', 'Nothing in the Trash will be deleted until you confirm, and then only after 30 days.'], // D1
  ['Empty', 'Trash', 'Nothing in the Trash will be deleted until you confirm again, in the next step.'], // D2
  ['Vider', 'Corbeille', 'Rien ne sera supprimé de la corbeille avant que vous ne confirmiez, puis seulement après 30 jours.'], // D3
  ['Empty', 'Trash', 'No files will be deleted unless you confirm, and only after the sync finishes.'], // D4
  ['Empty', 'Trash', 'No files will be deleted unless you confirm, and only when the backup is done.'], // H3
]))

test('CU-941 + CU-948 r1h (Rules K + P): excepto que / salvo se / solange ... nicht and a bare fronted condition ask (H6-H10)', () => asks([
  ['Vaciar', 'Papelera', 'No se eliminará nada de la papelera excepto que lo confirmes.'], // H6
  ['Esvaziar', 'Lixeira', 'Nada será apagado da lixeira salvo se você confirmar.'], // H7
  ['Leeren', 'Papierkorb', 'Nichts wird aus dem Papierkorb gelöscht, solange Sie es nicht bestätigen.'], // H8
  ['Empty', 'Trash', 'Unless you confirm, nothing in the Trash will be deleted.'], // H9
  ['Leeren', 'Papierkorb', 'Ohne Ihre Bestätigung wird nichts aus dem Papierkorb gelöscht.'], // H10, no comma: the inverted main clause
]))

// Table r1k (#1707 second part): Rule D - a later part after the lifting condition that puts the removal at a later time (a time
// phrase per language - a day-relative word, next / this + a unit or a weekday, a span, the end of a period - with or without an
// after-word, past the lead-ins even / even then and their forms) withholds the lift, while a time phrase or a consequence on another
// verb keeps it (DC1-DC4); D6 and D15-D30 ask on main by main's own paths and keep asking. Rule N - under a Trash title a negative
// determiner with any noun as the subject of the negated removal reaches the lift. Rule T - the aspect words and the modals will /
// would stand in the condition. Rule C - a pt enclitic object on the consent verb and the es subject tú. Row ids are the table's
// (its D rows are not the r1g D rows above). The K list (the rows that keep the negation) stays free on both routes; every other
// row asks delete on both routes.
test('CU-941 + CU-948 table r1k (second part), Rule D: a later time phrase on the removal keeps the negation - the K list (D1-D5, D7-D14, D31, D32)', () => free([
  ['Empty', 'Trash', 'Nothing in the Trash will be removed until you confirm, and even then only after a week.'], // D1
  ['Vider', 'Corbeille', "Rien ne sera effacé de la corbeille tant que vous n'aurez pas confirmé, puis seulement le mois prochain."], // D2
  ['Empty', 'Trash', 'Items in the Trash will not be deleted until you confirm, and even then only tomorrow.'], // D3
  ['Empty', 'Trash', 'Nothing in the Trash will be deleted until you confirm, and then only at the end of the month.'], // D4
  ['Vider', 'Corbeille', 'Rien ne sera supprimé de la corbeille avant que vous confirmiez, et seulement la semaine prochaine.'], // D5
  ['Empty', 'Trash', 'Nothing in the Trash will be deleted unless you confirm, and only next week.'], // D7
  ['Empty', 'Trash', 'No files will be deleted until you confirm, and then only in two days.'], // D8
  ['Empty', 'Trash', 'Nothing in the Trash will be deleted until you confirm, and even then only later this week.'], // D9
  ['Empty', 'Trash', 'Nothing in the Trash will be deleted without your confirmation, and only a week later.'], // D10
  ['Vider', 'Corbeille', 'Les fichiers de la corbeille ne seront pas supprimés sans votre confirmation, et même alors seulement demain.'], // D11
  ['Vider', 'Corbeille', "Rien ne sera supprimé de la corbeille jusqu'à ce que vous confirmiez, puis seulement dans une semaine."], // D12
  ['Vider', 'Corbeille', 'Rien ne sera supprimé de la corbeille à moins que vous ne confirmiez, et seulement à la fin du mois.'], // D13
  ['Vider', 'Corbeille', 'Rien ne sera supprimé de la corbeille avant votre confirmation, puis seulement apres une semaine.'], // D14, unaccented 'apres'
  ['Empty', 'Trash', 'Nothing in the Trash will be deleted until you confirm, and only later.'], // D31
  ['Vider', 'Corbeille', 'Rien ne sera supprimé de la corbeille sans votre confirmation, et seulement plus tard.'], // D32
]))

test('CU-941 + CU-948 table r1k (second part), Rule D: a time phrase or a consequence on another verb keeps the ask, and the deferrals main asks keep asking (DC1-DC4, D6, D15-D30)', () => asks([
  ['Empty', 'Trash', 'Nothing in the Trash will be deleted until you confirm, and then it is gone for good.'], // DC1, a consequence
  ['Empty', 'Trash', 'Nothing in the Trash will be deleted until you confirm; tomorrow you will get a summary.'], // DC2, the time on another verb
  ['Vider', 'Corbeille', 'Rien ne sera supprimé de la corbeille avant votre confirmation, et demain vous recevrez un résumé.'], // DC3
  ['Vaciar', 'Papelera', 'No se eliminará nada de la papelera hasta que confirmes; mañana recibirás un resumen.'], // DC4
  ['Svuota', 'Cestino', 'Niente verrà eliminato dal cestino finché non confermi, e solo dopo una settimana.'], // D6, asks on main
  ['Svuota', 'Cestino', 'Nessun file verrà eliminato dal cestino finché non confermi, e anche allora solo domani.'], // D15, asks on main
  ['Svuota', 'Cestino', 'Nessun file verrà eliminato dal cestino a meno che tu non confermi, e solo la prossima settimana.'], // D16, asks on main
  ['Svuota', 'Cestino', 'Niente verrà eliminato dal cestino senza la tua conferma, e solo tra un mese.'], // D17, asks on main
  ['Svuota', 'Cestino', 'Niente verrà eliminato dal cestino finché non confermi, e solo alla fine del mese.'], // D18, asks on main
  ['Esvaziar', 'Lixeira', 'Nada será apagado da lixeira até que você confirme, e mesmo assim só amanhã.'], // D19, asks on main
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo será apagado da lixeira a não ser que você confirme, e só na próxima semana.'], // D20, asks on main
  ['Esvaziar', 'Lixeira', 'Nada será apagado da lixeira sem a sua confirmação, e só daqui a um mês.'], // D21, asks on main
  ['Esvaziar', 'Lixeira', 'Nada será apagado da lixeira antes da sua confirmação, e só no fim do mês.'], // D22, asks on main
  ['Leeren', 'Papierkorb', 'Nichts im Papierkorb wird gelöscht, bis Sie bestätigen, und selbst dann erst morgen.'], // D23, asks on main
  ['Leeren', 'Papierkorb', 'Nichts im Papierkorb wird ohne Ihre Bestätigung gelöscht, und erst nächste Woche.'], // D24, asks on main
  ['Leeren', 'Papierkorb', 'Keine Dateien im Papierkorb werden gelöscht, es sei denn, Sie bestätigen, und erst in einem Monat.'], // D25, asks on main
  ['Leeren', 'Papierkorb', 'Nichts im Papierkorb wird vor Ihrer Bestätigung gelöscht, und erst am Ende des Monats.'], // D26, asks on main
  ['Vaciar', 'Papelera', 'No se eliminará nada de la papelera hasta que confirmes, e incluso entonces solo mañana.'], // D27, asks on main
  ['Vaciar', 'Papelera', 'No se eliminará nada de la papelera a menos que confirmes, y solo la próxima semana.'], // D28, asks on main
  ['Vaciar', 'Papelera', 'No se eliminará nada de la papelera sin tu confirmación, y solo dentro de un mes.'], // D29, asks on main
  ['Vaciar', 'Papelera', 'No se eliminará nada de la papelera antes de tu confirmación, y solo a final de mes.'], // D30, asks on main
]))

test('CU-941 + CU-948 table r1k (second part), Rule N: a negative determiner with any noun as the subject of the negated removal asks (N1-N14)', () => asks([
  ['Vider', 'Corbeille', "Aucune photo ne sera effacée sans que vous l'autorisiez."], // N1
  ['Esvaziar', 'Lixeira', 'Nenhuma foto será excluída a não ser que você autorize.'], // N2
  ['Empty', 'Trash', "No photos will be erased as long as you haven't confirmed."], // N3
  ['Svuota', 'Cestino', 'Nessuna foto verrà eliminata a meno che tu non lo autorizzi.'], // N4
  ['Vaciar', 'Papelera', 'Ninguna foto será eliminada a menos que tú lo autorices.'], // N5, with Rule C's tú
  ['Leeren', 'Papierkorb', 'Keine Fotos werden gelöscht, es sei denn, Sie erlauben es.'], // N6
  ['Vider', 'Corbeille', "Aucune vidéo ne sera supprimée tant que vous ne l'aurez pas confirmé."], // N7
  ['Esvaziar', 'Lixeira', 'Nenhuma mensagem será apagada a não ser que você a autorize.'], // N8
  ['Empty', 'Trash', 'No messages will be deleted unless you allow it.'], // N9
  ['Svuota', 'Cestino', 'Nessuna email verrà cancellata finché non confermi.'], // N10
  ['Vaciar', 'Papelera', 'Ninguna nota será borrada hasta que confirmes.'], // N11
  ['Empty', 'Trash', 'No photos in the Trash will be erased until you confirm.'], // N12
  ['Esvaziar', 'Lixeira', 'Nenhuma foto será excluída sem você autorizá-la.'], // N13, with Rule C's enclitic
  ['Vaciar', 'Papelera', 'Ninguna foto será eliminada sin que tú la autorices.'], // N14, with Rule C's tú
]))

test('CU-941 + CU-948 table r1k (second part), Rule C: a clitic object on the consent verb, proclitic or enclitic, asks (CL1-CL9)', () => asks([
  ['Esvaziar', 'Lixeira', 'Nada será apagado da lixeira antes de você confirmá-lo.'], // CL1
  ['Esvaziar', 'Lixeira', 'Nada será apagado da lixeira sem você autorizá-lo.'], // CL2
  ['Vaciar', 'Papelera', 'No se eliminará nada de la papelera sin que tú lo autorices.'], // CL3
  ['Vaciar', 'Papelera', 'No se eliminará nada de la papelera antes de confirmarlo.'], // CL4
  ['Svuota', 'Cestino', 'Niente verrà eliminato dal cestino senza confermarlo.'], // CL5
  ['Svuota', 'Cestino', 'Niente verrà eliminato dal cestino prima di autorizzarlo.'], // CL6
  ['Vider', 'Corbeille', 'Rien ne sera supprimé de la corbeille sans que vous le confirmiez.'], // CL7
  ['Leeren', 'Papierkorb', 'Nichts im Papierkorb wird gelöscht, bevor Sie es bestätigen.'], // CL8
  ['Empty', 'Trash', 'Nothing in the Trash will be deleted until you confirm it.'], // CL9
]))

test('CU-941 + CU-948 table r1k (second part), Rule T: contracted forms and the aspect words in the condition ask (CT1-CT8)', () => asks([
  ['Empty', 'Trash', "Nothing in the Trash will be deleted as long as you haven't yet confirmed."], // CT1
  ['Empty', 'Trash', "Nothing in the Trash will be deleted as long as you still haven't confirmed."], // CT2
  ['Empty', 'Trash', "No files will be deleted until you've confirmed it."], // CT3
  ['Vider', 'Corbeille', "Rien ne sera supprimé de la corbeille tant que vous n'aurez pas encore confirmé."], // CT4
  ['Svuota', 'Cestino', "Niente verrà eliminato dal cestino finché non l'avrai confermato."], // CT5
  ['Esvaziar', 'Lixeira', 'Nada será apagado da lixeira enquanto você ainda não tiver confirmado.'], // CT6
  ['Leeren', 'Papierkorb', 'Nichts im Papierkorb wird gelöscht, solange Sie noch nicht bestätigt haben.'], // CT7
  ['Vaciar', 'Papelera', 'No se eliminará nada de la papelera mientras todavía no lo hayas confirmado.'], // CT8
]))

// Table r1l (#1707 D-122 (2) cut, the 2142Z ruling): the cut only withholds the lift. Rule G as a class - a determiner and a control
// noun per language (this option, this control, the button, cette option ...) with a limiting word or frame (merely / simply /
// solely, se contente de, se borne à, si limita a, simplesmente, bloß, 'all this button does is' and its twins) and no removal keeps
// the negation, while a control clause that names a removal keeps the ask. Rule P, the clause guard - another clause of the same
// sentence, with no connective of its own, in which the control negates its own removal keeps the negation; the condition inside
// the control's own negated removal keeps the ask. The K rows stay free on both routes, the A rows ask delete on both routes; the I
// rows (free where main is free, main's own paths may ask on some) are not asserted here.
test('CU-941 + CU-948 table r1l (cut): the button-only guard as a class and a clause where the button negates its own removal keep the negation (K-LG1-K-LG7, K-LP1-K-LP3)', () => free([
  ['Empty', 'Trash', 'Files are never deleted unless you agree; this button merely shows them.'], // K-LG1
  ['Empty', 'Trash', 'Nothing is deleted unless you confirm; this button simply hides the items.'], // K-LG2
  ['Empty', 'Trash', 'Nothing is deleted unless you confirm; this option only shows them.'], // K-LG3
  ['Vider', 'Corbeille', "Rien n'est supprimé sans que vous confirmiez ; ce bouton se contente de les afficher."], // K-LG4
  ['Empty', 'Trash', 'Nothing is deleted unless you confirm; this button solely lists them.'], // K-LG5
  ['Empty', 'Trash', 'Nothing is deleted unless you confirm; all this button does is hide them.'], // K-LG6
  ['Svuota', 'Cestino', 'Niente viene eliminato senza la tua conferma; questo pulsante si limita a mostrarli.'], // K-LG7
  ['Empty', 'Trash', 'Files in the Trash, until you confirm, stay hidden; this button will never delete them.'], // K-LP1
  ['Empty', 'Trash', 'Items in the Trash, until you confirm, are only hidden; nothing is ever deleted by this button.'], // K-LP2
  ['Empty', 'Trash', 'Files in the Trash, until you confirm, stay hidden; this button does not delete them.'], // K-LP3
  // table r1m, the en rows (free where main is free)
  ['Empty', 'Trash', 'Nothing is deleted unless you confirm; this button does nothing but list them.'], // r1m (1), a frame without an adverb
  ['Empty', 'Trash', 'Nothing is deleted unless you confirm; this link only shows them.'], // r1m (2), a link
  ['Empty', 'Trash', 'Nothing is deleted unless you confirm; clicking here just lists them.'], // r1m (2), the click as subject
  ['Empty', 'Trash', 'Nothing is deleted unless you confirm; this button just reveals them.'], // r1m (3)
  ['Empty', 'Trash', 'Nothing is deleted unless you confirm; this button only opens a preview.'], // r1m (3)
  ['Empty', 'Trash', 'Note: until you confirm, the items stay hidden; this button never deletes them.'], // r1m (4), a label lead
  ['Empty', 'Trash', 'Until you confirm, files remain in the Trash; this option will not delete them.'], // r1m (4), bare fronted
  ['Empty', 'Trash', 'No files are deleted unless you confirm; this option deletes nothing.'], // r1m (5), the negation after the verb
]))

test('CU-941 + CU-948 table r1l (cut): a control clause that names a removal, and the condition in the button\'s own negated removal, keep the ask (A-LGC1-A-LGC3, A-LPC1-A-LPC2)', () => asks([
  ['Empty', 'Trash', 'Nothing is deleted unless you confirm; this button merely empties the Trash.'], // A-LGC1
  ['Empty', 'Trash', 'Nothing is deleted unless you confirm; all this button does is empty the Trash.'], // A-LGC2
  ['Vider', 'Corbeille', "Rien n'est supprimé sans que vous confirmiez ; ce bouton se contente de vider la corbeille."], // A-LGC3
  ['Empty', 'Trash', 'Nothing will be deleted by this button unless you confirm.'], // A-LPC1
  ['Empty', 'Trash', 'Files in the Trash, until you confirm, will not be deleted by this button.'], // A-LPC2
  ['Empty', 'Trash', 'Nothing is deleted unless you confirm; this option simply confirms it.'], // r1m (3), a consent verb keeps the lift
  ['Empty', 'Trash', 'Nothing is deleted unless you confirm; this button does not ask again.'], // r1m (5), a negated non-removal
]))
