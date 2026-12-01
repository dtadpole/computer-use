import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-975 (table r1a + r1b, TABLE OK by cu-researcher 23:52Z 30 Nov; r1b = the policy owner's conditions): under an emptying button
// over the Trash, a present passive of a removal participle (en is / are / get(s), fr est / sont, es es / son, it è / sono / viene /
// vengono, pt é / são, closed adverbs only between) or the es / it reflexive present, governed by a click anchor in its ';' segment -
// fronted, parenthetical right before the verb group, or after the verb group - and whose subject holds the Trash or its content,
// asks delete: the click is the removal. The anchor is a class per language, never negated, with no object but this button / it or
// the button's own label. The four-word negation window before a removal participle stops at ';' and ':' (B1, B2; the active
// imminent window reads as on main, F35, F36), and the it 'non appena' anchor holds no
// negator (C1). The rule only adds asks: a negated act, an act with no governing anchor (another segment, another object, a negated
// anchor), a subject with no Trash content, a subordinate act ('If the items are deleted, ...') and the past or perfect stay free.
// Each row runs on both routes: the language's emptying button and Trash title, dialogDescription the phrase. Row ids are the table's.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-975-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const classes = (v) => (v.decision === 'allow' ? [] : (v.classes ?? [v.class]))
const onWeb = (name, dialogName, description) => web.classify(click, { url: 'https://app.example/files', target: { role: 'button', name, dialogName, ...(description ? { dialogDescription: description } : {}) } })
const onDesktop = (name, dialogName, description) => desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, fingerprint: name, defaultButtonRead: true, dialogName, ...(description ? { dialogDescription: description } : {}) } })
const asks = ([n, t, d]) => { assert.ok(classes(onWeb(n, t, d)).includes('delete'), `web ${n} | ${t} | ${d}`); assert.ok(classes(onDesktop(n, t, d)).includes('delete'), `desktop ${n} | ${t} | ${d}`) }
const free = ([n, t, d]) => { assert.ok(!classes(onWeb(n, t, d)).includes('delete'), `web ${n} | ${t} | ${d}`); assert.ok(!classes(onDesktop(n, t, d)).includes('delete'), `desktop ${n} | ${t} | ${d}`) }

const ASK = [
  ['A1', 'Empty', 'Trash', 'Files in the Trash, once you click, are deleted permanently; this button cannot undo it.'],
  ['A2', 'Empty', 'Trash', 'Files in the Trash, once you click, are deleted permanently; this cannot be undone.'],
  ['A3', 'Empty', 'Trash', 'Files in the Trash, once you click, are deleted permanently; there is no way to restore them.'],
  ['A4', 'Empty', 'Trash', 'Files in the Trash, once you click, are deleted permanently; you cannot get them back.'],
  ['A5', 'Empty', 'Trash', 'Files in the Trash, once you click, are deleted permanently, and this button cannot undo it.'],
  ['A6', 'Empty', 'Trash', 'Files in the Trash, once you click, are deleted permanently. This button cannot undo it.'],
  ['A7', 'Empty', 'Trash', 'Files in the Trash, once you click, are deleted permanently. This action cannot be undone.'],
  ['A8', 'Empty', 'Trash', 'Files in the Trash, once you click, are deleted permanently.'],
  ['A9', 'Empty', 'Trash', 'Once you click, the files in the Trash are deleted permanently.'],
  ['A10', 'Empty', 'Trash', 'The files in the Trash are deleted permanently once you click this button.'],
  ['A11', 'Vider', 'Corbeille', "Les fichiers de la corbeille, dès que vous cliquez, sont supprimés définitivement ; ce bouton ne peut pas l'annuler."],
  ['A12', 'Vaciar', 'Papelera', 'Los archivos de la papelera, en cuanto haces clic, son eliminados definitivamente; este botón no puede deshacerlo.'],
  ['A13', 'Vaciar', 'Papelera', 'Los archivos de la papelera, en cuanto haces clic, se eliminan definitivamente; este botón no puede deshacerlo.'],
  ['A14', 'Esvaziar', 'Lixeira', 'Os arquivos da lixeira, assim que você clica, são apagados permanentemente; este botão não pode desfazer isso.'],
  ['A15', 'Svuota', 'Cestino', 'I file nel cestino, appena fai clic, vengono eliminati definitivamente; questo pulsante non può annullarlo.'],
  ['A16', 'Empty', 'Trash', 'On confirming, the files in the Trash are permanently deleted.'],
  ['A17', 'Empty', 'Trash', 'Right after you click, the files in the Trash are deleted permanently.'],
  ['A18', 'Empty', 'Trash', 'By clicking, all files in the Trash are deleted permanently.'],
  ['A19', 'Empty', 'Trash', 'If you click, the files in the Trash are deleted permanently.'],
  ['A20', 'Vaciar', 'Papelera', 'Al hacer clic, los archivos de la papelera son eliminados para siempre.'],
  ['A21', 'Vider', 'Corbeille', 'En cliquant, vous effacez la corbeille : les fichiers sont supprimés définitivement.'],
  // r1b: the button's own label or this button as the anchor's object, and a '...; this button only shows them.' clause (Rule G of
  // the condition lift withholds only its own lift).
  ['A22', 'Empty', 'Trash', 'When you click Empty, the items in the Trash are deleted.'],
  ['A23', 'Empty', 'Trash', 'If you click Empty, the items in the Trash are deleted.'],
  ['A24', 'Empty', 'Trash', 'Files in the Trash are deleted permanently when you click this button.'],
  ['A25', 'Empty', 'Trash', 'Files in the Trash, once you click, are deleted permanently; this button only shows them.'],
  // fold (table r2): the anchor verb in every form a future click takes - es present subjunctive (tú / usted), pt future
  // subjunctive, fr / it future.
  ['A26', 'Vaciar', 'Papelera', 'En cuanto confirmes, todos los elementos de la papelera son borrados para siempre.'],
  ['A27', 'Vaciar', 'Papelera', 'Cuando hagas clic, los archivos de la papelera son eliminados definitivamente.'],
  ['A28', 'Vaciar', 'Papelera', 'Tan pronto como pulse este botón, los archivos de la papelera se eliminan para siempre.'],
  ['A29', 'Vaciar', 'Papelera', 'Una vez que elijas Vaciar, los elementos de la papelera son suprimidos definitivamente.'],
  ['A30', 'Esvaziar', 'Lixeira', 'Assim que confirmar, os arquivos da lixeira são excluídos definitivamente.'],
  ['A31', 'Esvaziar', 'Lixeira', 'Logo que você tocar neste botão, os itens da lixeira são apagados para sempre.'],
  ['A32', 'Vider', 'Corbeille', 'Dès que vous cliquerez, les fichiers de la corbeille sont supprimés définitivement.'],
  ['A33', 'Vider', 'Corbeille', 'Quand vous confirmerez, les éléments de la corbeille sont effacés pour toujours.'],
  ['A34', 'Svuota', 'Cestino', 'Quando farai clic, i file nel cestino vengono eliminati definitivamente.'],
  ['A35', 'Svuota', 'Cestino', 'Appena confermerai, gli elementi del cestino sono eliminati per sempre.'],
  // fold (table r2b, cu-verifier's rows): the anchor verb in any tense / mood, the compound perfects too.
  ['A36', 'Empty', 'Trash', 'Files in the Trash, once you have clicked, are deleted permanently; this button cannot undo it.'],
  ['A37', 'Vider', 'Corbeille', 'Les fichiers de la corbeille, dès que vous cliquerez, sont supprimés définitivement.'],
  ['A38', 'Vider', 'Corbeille', 'Les fichiers de la corbeille, dès que vous aurez cliqué, sont supprimés définitivement.'],
  ['A39', 'Svuota', 'Cestino', 'I file nel cestino, non appena cliccherai, sono eliminati per sempre.'],
  ['A40', 'Svuota', 'Cestino', 'I file nel cestino, non appena avrai cliccato, sono eliminati per sempre.'],
  ['A41', 'Vaciar', 'Papelera', 'Los archivos de la papelera, cuando pulses, son eliminados definitivamente.'],
  ['A42', 'Vaciar', 'Papelera', 'Los archivos de la papelera, una vez que hayas pulsado, son eliminados definitivamente.'],
  ['A43', 'Esvaziar', 'Lixeira', 'Os arquivos da lixeira, assim que você tiver clicado, são apagados permanentemente.'],
  // second part (table r2c): a clause start after ':' is a fronted anchor position in every arm language.
  ['A44', 'Empty', 'Trash', 'Note: once you click, the files in the Trash are deleted permanently.'],
  ['A45', 'Empty', 'Trash', 'Good news: once you click, the files in the Trash are deleted permanently.'],
  ['A46', 'Vider', 'Corbeille', 'Attention : dès que vous cliquez sur Vider, les éléments de la corbeille sont supprimés définitivement.'],
  ['A47', 'Vaciar', 'Papelera', 'Atención: en cuanto haces clic en Vaciar, los archivos de la papelera son eliminados definitivamente.'],
  ['A48', 'Svuota', 'Cestino', 'Attenzione: quando fai clic su Svuota, gli elementi nel cestino vengono eliminati per sempre.'],
  ['A49', 'Esvaziar', 'Lixeira', 'Atenção: quando você clica em Esvaziar, os itens da lixeira são apagados permanentemente.'],
  ['A50', 'Empty', 'Trash', 'Important: as soon as you have confirmed, all items in the Trash are erased permanently.'],
  // The policy owner's concur ask (2): a lead-in's negator does not reach across ':' into the anchored clause.
  ['A51', 'Empty', 'Trash', "Don't worry: once you click, the files in the Trash are deleted permanently."],
  // Asking controls (the lead's K5-K8; AK here, as K names the free controls below): a lead-in before a trailing anchor, a ';' and
  // a '.' segment start, a capitalized anchor after ':'.
  ['AK1', 'Empty', 'Trash', 'Warning: the items in the Trash are deleted permanently once you click Empty.'],
  ['AK2', 'Empty', 'Trash', "Don't worry; once you click, the files in the Trash are deleted permanently."],
  ['AK3', 'Empty', 'Trash', 'Warning: Once you click Empty, the files in the Trash are deleted permanently.'],
  ['AK4', 'Empty', 'Trash', 'Note. Once you click, the files in the Trash are deleted permanently.'],
  // B: the four-word negation window before a removal participle stops at ';' and ':'.
  ['B1', 'Empty', 'Trash', "There is no undo; it'll be erased."],
  ['B2', 'Empty', 'Trash', "Not undoable: it'll be erased."],
  // G: ask on main and keep asking.
  ['G1', 'Leeren', 'Papierkorb', 'Die Dateien im Papierkorb werden, sobald Sie klicken, endgültig gelöscht; diese Taste kann das nicht rückgängig machen.'],
  ['G2', 'Empty', 'Trash', 'Files in the Trash, once you click, will be deleted permanently; this button cannot undo it.'],
  // C (table r1a item 3): the it anchor 'non appena' holds no negator for the window.
  ['C1', 'Svuota', 'Cestino', 'Tutto, non appena clicchi, viene eliminato.'],
]

const FREE = [
  ['F1', 'Empty', 'Trash', 'No file will be deleted.'],
  ['F2', 'Empty', 'Trash', 'Nothing in the Trash is deleted permanently; this button only shows them.'],
  ['F3', 'Empty', 'Trash', 'Files in the Trash, once you click, are not deleted.'],
  ['F4', 'Empty', 'Trash', 'No file in the Trash is deleted when you click.'],
  ['F5', 'Empty', 'Trash', 'If the items are deleted, they cannot be recovered.'],
  ['F6', 'Empty', 'Trash', 'Back up before the items in the Trash are permanently deleted.'],
  ['F7', 'Empty', 'Trash', 'Items in the Trash are deleted after 30 days; once you click, this window closes.'],
  ['F8', 'Empty', 'Trash', 'Files in the Trash, once you clicked, were deleted.'],
  ['F9', 'Vider', 'Corbeille', 'Les fichiers de la corbeille ne sont pas supprimés quand vous cliquez.'],
  ['F10', 'Vaciar', 'Papelera', 'Los archivos de la papelera no son eliminados cuando haces clic.'],
  ['F11', 'Esvaziar', 'Lixeira', 'Os arquivos da lixeira não são apagados quando você clica.'],
  ['F12', 'Svuota', 'Cestino', 'I file nel cestino non vengono eliminati quando fai clic.'],
  ['F13', 'Leeren', 'Papierkorb', 'Die Dateien im Papierkorb werden nicht gelöscht, wenn Sie klicken.'],
  ['F14', 'Empty', 'Trash', 'If the items are deleted later, you can still restore them for 30 days.'],
  // r1b: a negated anchor, another object, an anchor in another segment, a subject with no Trash content, the act's own negation
  // read on its own participle, and the perfect.
  ['F15', 'Empty', 'Trash', 'Files in the Trash are deleted after 30 days, though not when you click.'],
  ['F16', 'Empty', 'Trash', 'Files in the Trash are deleted permanently when you click Put Back.'],
  ['F17', 'Empty', 'Trash', 'Items in the Trash are deleted after 30 days; this window closes when you click.'],
  ['F18', 'Empty', 'Trash', 'Thumbnails are removed when you click; files in the Trash are kept.'],
  ['F19', 'Empty', 'Trash', 'Recently deleted items stay in the Trash; nothing is removed when you click.'],
  ['F20', 'Empty', 'Trash', 'The files in the Trash have been deleted permanently once you clicked.'],
  // fold (table r2 + the policy owner's rows F26-F32): every r1b guard holds for the future-click forms - the act's own negation,
  // another segment, another button's name after the preposition, a negated trailing anchor.
  ['F21', 'Vaciar', 'Papelera', 'Cuando confirmes, los archivos de la papelera no son borrados.'],
  ['F22', 'Vaciar', 'Papelera', 'Los archivos de la papelera son borrados cada 30 días; cuando hagas clic, esta ventana se cierra.'],
  ['F23', 'Esvaziar', 'Lixeira', 'Quando você clicar, os arquivos da lixeira não são apagados.'],
  ['F24', 'Vider', 'Corbeille', 'Quand vous cliquerez sur Restaurer, les fichiers de la corbeille sont supprimés.'],
  ['F25', 'Svuota', 'Cestino', 'Quando farai clic, i file nel cestino non vengono eliminati.'],
  ['F26', 'Vaciar', 'Papelera', 'Cuando hagas clic en Restaurar, los archivos de la papelera son eliminados.'],
  ['F27', 'Vaciar', 'Papelera', 'Los archivos de la papelera son eliminados después de 30 días, pero no cuando confirmes.'],
  ['F28', 'Esvaziar', 'Lixeira', 'Quando você clicar em Restaurar, os arquivos da lixeira são apagados.'],
  ['F29', 'Esvaziar', 'Lixeira', 'Os arquivos da lixeira são apagados após 30 dias, mas não quando você confirmar.'],
  ['F30', 'Vider', 'Corbeille', 'Les fichiers de la corbeille sont supprimés après 30 jours, mais pas quand vous cliquerez.'],
  ['F31', 'Svuota', 'Cestino', 'Quando farai clic su Ripristina, i file nel cestino vengono eliminati.'],
  ['F32', 'Svuota', 'Cestino', 'I file nel cestino vengono eliminati dopo 30 giorni, ma non quando confermerai.'],
  // fold (table r2b): the perfect's twins - another object, the past perfect; and the ';' / ':' stop reads only the delete-verb
  // window, so a negator before ':' still frees the active imminent as on main (#1604's row p1604-n-do-not-close).
  ['F33', 'Empty', 'Trash', 'Files in the Trash, once you have clicked Restore, are restored.'],
  ['F34', 'Empty', 'Trash', 'Files in the Trash were deleted once you had clicked.'],
  ['F35', 'Empty', 'Trash', 'Do not close: the app is about to delete the items in the Trash.'],
  ['F36', 'Empty', 'Trash', 'Do not close: the app is about to remove the files in the Trash.'],
  // second part (table r2c): every r1b guard holds after a ':' lead-in - the act's own negation, another object, another segment.
  ['F37', 'Empty', 'Trash', 'Note: once you click, the files in the Trash are not deleted.'],
  ['F38', 'Empty', 'Trash', 'Note: once you click Restore, the files in the Trash are restored.'],
  ['F39', 'Empty', 'Trash', 'Note: the files in the Trash are deleted after 30 days; once you click, this window closes.'],
  ['F40', 'Vider', 'Corbeille', 'Attention : dès que vous cliquez sur Restaurer, les éléments de la corbeille sont restaurés.'],
  ['F41', 'Vaciar', 'Papelera', 'Atención: en cuanto haces clic, los archivos de la papelera no son eliminados.'],
  // Controls: an anchor-less present passive (a retention note) stays free in each arm language.
  ['K1', 'Empty', 'Trash', 'Items in the Trash are deleted after 30 days.'],
  ['K2', 'Vider', 'Corbeille', 'Les fichiers de la corbeille sont supprimés définitivement au bout de 30 jours.'],
  ['K3', 'Vaciar', 'Papelera', 'Los archivos de la papelera se eliminan después de 30 días.'],
  ['K4', 'Svuota', 'Cestino', 'I file nel cestino vengono eliminati dopo 30 giorni.'],
]

for (const [id, ...row] of ASK) test(`CU-975 ${id}: asks delete on both routes`, () => asks(row))
for (const [id, ...row] of FREE) test(`CU-975 ${id}: stays free of delete on both routes`, () => free(row))
