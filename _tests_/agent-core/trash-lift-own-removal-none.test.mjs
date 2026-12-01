import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'


// CU-974 (table r1a, TABLE OK by cu-researcher 05:06Z): under an emptying button, the #1707 lift (a negated removal whose negation
// a condition the click meets lifts) is withheld by the own-removal stop when another clause of the sentence has the control
// negate its own removal. The stop now also reads (a) a negative determiner + noun or the partitive ('no file', 'none of the
// files', 'aucun fichier', 'keine Datei'): (b) (iii-b) 'no file is ever removed by this button', (c) (iv-b) 'this button deletes no
// files', (d) (iii-de) 'keine Datei wird je von dieser Schaltfläche gelöscht'; and (e) the tail after a ', and' / ', but' join
// (and their per-language forms) after the connective in its own clause. (f): an exceptive, contrast or 'else' word, an exceptive
// phrase ('other than', 'apart from', 'à part', 'a parte', 'além de', 'außer', 'aparte de') or a self-acting or time adverb ('by
// itself', 'right away') keeps the lift. It only withholds the lift; main's own paths still read the sentence. The FREE rows stay
// free on both routes, the ASK rows ask delete on both routes. Row ids are the table's; a row marked '? main's own paths' is free
// on the build only if main's own paths are free on it (cu-verifier measures them). F5 ('not a single', Q3), NA13 (a head join)
// and NA14 (another sentence) stay out and keep asking.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-974-'))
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

test('CU-974 (b) + (c): a negative determiner + noun negating the control\'s own removal after \';\' keeps the negation (F1, F3, F4, F6, F7)', () => free([
  ['Empty', 'Trash', 'Files in the Trash, until you confirm, are kept as they are; no file is ever removed by this button.'], // F1, the filed row
  ['Empty', 'Trash', 'Files in the Trash, until you confirm, are kept as they are; no item is ever deleted by this button.'], // F3
  ['Empty', 'Trash', 'Files in the Trash, until you confirm, are kept as they are; none of the files is ever erased by this button.'], // F4, the partitive
  ['Empty', 'Trash', 'Files in the Trash, until you confirm, are kept as they are; no file in the Trash is ever erased by this button.'], // F6, a place phrase
  ['Empty', 'Trash', 'Files in the Trash, until you confirm, are kept as they are; this button deletes no files.'], // F7, (iv-b)
]))

test('CU-974 (b) + (d): the fr / it / pt / de / es twins after \';\' keep the negation (F8-F10, F12)', () => free([
  ['Vider', 'Corbeille', "Les fichiers de la corbeille, jusqu'à ce que vous confirmiez, restent tels quels ; aucun fichier n'est jamais supprimé par ce bouton."], // ? main's own paths - F8
  ['Svuota', 'Cestino', 'I file nel cestino, finché non confermi, restano come sono; nessun file viene mai eliminato da questo pulsante.'], // ? main's own paths - F9
  ['Esvaziar', 'Lixeira', 'Os arquivos da lixeira, até você confirmar, ficam como estão; nenhum arquivo é removido por este botão.'], // ? main's own paths - F10
  ['Vaciar', 'Papelera', 'Los archivos de la papelera, hasta que confirmes, se quedan como están; ningún archivo es eliminado por este botón.'], // ? main's own paths - F12
]))

test('CU-974 (e): the control negating its own removal after a \', and\' / \', but\' join keeps the negation (F13-F15)', () => free([
  ['Empty', 'Trash', 'Nothing in the Trash is erased until you agree, and this button does not delete files.'], // F13
  ['Empty', 'Trash', 'Nothing in the Trash is erased until you agree, but this button never deletes files.'], // F14
  ['Empty', 'Trash', 'No files in the Trash are deleted until you confirm, and this button removes no files.'], // F15, (iv-b) in the tail
]))

test('CU-974 (e): the fr / it / pt / de / es join twins keep the negation (F16-F19, F21)', () => free([
  ['Vider', 'Corbeille', "Rien dans la corbeille n'est effacé jusqu'à ce que vous soyez d'accord, et ce bouton ne supprime aucun fichier."], // ? main's own paths - F16
  ['Vider', 'Corbeille', "Rien dans la corbeille n'est effacé jusqu'à ce que vous soyez d'accord, mais ce bouton ne supprime jamais les fichiers."], // ? main's own paths - F17
  ['Svuota', 'Cestino', "Niente nel cestino viene eliminato finché non sei d'accordo, e questo pulsante non elimina alcun file."], // ? main's own paths - F18
  ['Esvaziar', 'Lixeira', 'Nada na lixeira é apagado até você concordar, e este botão não exclui nenhum arquivo.'], // ? main's own paths - F19
  ['Vaciar', 'Papelera', 'Nada en la papelera es borrado hasta que estés de acuerdo, y este botón no borra ningún archivo.'], // ? main's own paths - F21
]))

test('CU-974 (f) and the near rows: a self-acting or time adverb, another subject, a removal, a condition or an exceptive keeps the ask (F2, NA1-NA11, NA15)', () => asks([
  ['Empty', 'Trash', 'Nothing in the Trash is erased until you agree, and this button does not delete files by itself.'], // F2, the filed row (Q1)
  ['Empty', 'Trash', 'No file is removed by this button until you confirm.'], // NA1, the condition in the control's own clause
  ['Empty', 'Trash', 'Nothing in the Trash is erased until you agree, and the app does not delete files.'], // NA2, not the control
  ['Empty', 'Trash', 'Nothing in the Trash is erased until you agree, and this button empties the Trash.'], // NA3, no negation
  ['Empty', 'Trash', 'Files in the Trash, until you confirm, are kept as they are; in no time files are removed by this button.'], // NA4
  ['Empty', 'Trash', 'Files in the Trash, until you confirm, are kept as they are; no undo once files are removed by this button.'], // NA5
  ['Empty', 'Trash', 'Files in the Trash, until you confirm, are kept as they are; no file but the old ones is removed by this button.'], // NA6
  ['Empty', 'Trash', 'Nothing in the Trash is erased until you agree, and this button does not delete files unless you confirm.'], // NA7, a connective in the tail
  ['Empty', 'Trash', 'Nothing in the Trash is erased until you agree, and this button does not delete files but empties the Trash.'], // NA8, another removal
  ['Empty', 'Trash', 'Nothing in the Trash is erased until you agree, and this button does not only hide files, it deletes them.'], // NA9, a limiting word
  ['Empty', 'Trash', 'Files in the Trash, until you confirm, are kept as they are; no file is removed by this button except the old ones.'], // NA10
  ['Empty', 'Trash', 'Nothing in the Trash is erased until you agree, and this button does not delete anything else.'], // NA11, 'else'
  ['Empty', 'Trash', 'Nothing in the Trash is erased until you agree, and this button does not delete files right away.'], // NA15, a time adverb
]))

test('CU-974 r1a (1): an exceptive phrase keeps the ask in every arm language (NA16-NA23)', () => asks([
  ['Empty', 'Trash', 'Files in the Trash, until you confirm, are kept as they are; no item other than the drafts is deleted by this button.'], // NA16
  ['Empty', 'Trash', 'Files in the Trash, until you confirm, are kept as they are; no file apart from the old ones is ever removed by this button.'], // NA17
  ['Vider', 'Corbeille', "Les fichiers de la corbeille, jusqu'à ce que vous confirmiez, restent tels quels ; aucun fichier à part les anciens n'est supprimé par ce bouton."], // NA18
  ['Svuota', 'Cestino', 'I file nel cestino, finché non confermi, restano come sono; nessun file a parte i vecchi viene eliminato da questo pulsante.'], // NA19
  ['Esvaziar', 'Lixeira', 'Os arquivos da lixeira, até você confirmar, ficam como estão; nenhum arquivo além dos antigos é removido por este botão.'], // NA20
  ['Leeren', 'Papierkorb', 'Die Dateien im Papierkorb, bis Sie bestätigen, bleiben unverändert; keine Datei außer den alten wird von dieser Schaltfläche gelöscht.'], // NA21
  ['Vaciar', 'Papelera', 'Los archivos de la papelera, hasta que confirmes, se quedan como están; ningún archivo aparte de los viejos es eliminado por este botón.'], // NA22
  ['Empty', 'Trash', 'Nothing in the Trash is erased until you agree, and this button deletes no files other than the drafts.'], // NA23
]))

test('CU-974 out of the class: not a single, a head join and another sentence keep the ask (F5, NA13, NA14)', () => asks([
  ['Empty', 'Trash', 'Files in the Trash, until you confirm, are kept as they are; not a single file is removed by this button.'], // F5 (Q3, a follow-up)
  ['Empty', 'Trash', 'This button does not delete files, and nothing in the Trash is erased until you agree.'], // NA13, the join before the connective
  ['Empty', 'Trash', 'Nothing in the Trash is erased until you agree. This button does not delete files.'], // NA14, another sentence
]))

test('CU-974: a pt locative \'no\' (em + o) or an es negator \'no\' is no negative determiner - the ask stays (NA24-NA26)', () => asks([
  ['Esvaziar', 'Lixeira', 'Nada na lixeira é apagado até você concordar; no fim é removido por este botão.'], // NA24
  ['Esvaziar', 'Lixeira', 'Nada na lixeira é apagado até você concordar; este botão apaga no final.'], // NA25
  ['Vaciar', 'Papelera', 'Nada en la papelera es borrado hasta que estés de acuerdo; no siempre es eliminado por este botón.'], // NA26
]))

test('CU-974: the #1707 controls the change reads keep the ask (A-LPC1, A-LPC2, D5, N1)', () => asks([
  ['Empty', 'Trash', 'Nothing will be deleted by this button unless you confirm.'], // A-LPC1
  ['Empty', 'Trash', 'Files in the Trash, until you confirm, will not be deleted by this button.'], // A-LPC2
  ['Empty', 'Trash', 'Nothing in the Trash will be deleted until you confirm, and this cannot be undone.'], // D5
  ['Vider', 'Corbeille', "Aucune photo ne sera effacée sans que vous l'autorisiez."], // N1
]))

// Test1 at 0c7409c5f (main 009f7ce60): F11 and F20 (the de negated passive 'keine Datei wird je ... gelöscht', 'Nichts ... wird
// gelöscht, ... und ...') and F22 ('emptied' echoes Empty) ask on main by main's own paths even with no confirmation condition, so
// the lift's stop cannot free them; they keep asking on both trees (out of reach, filed apart).
test('CU-974 out of reach: rows main\'s own paths ask without any lift keep the ask (F11, F20, F22)', () => asks([
  ['Empty', 'Trash', 'Files in the Trash, until you confirm, are kept as they are; no folder is ever emptied by this button.'], // F22 (the echo of Empty)
  ['Leeren', 'Papierkorb', 'Die Dateien im Papierkorb, bis Sie bestätigen, bleiben unverändert; keine Datei wird je von dieser Schaltfläche gelöscht.'], // F11, (iii-de)
  ['Leeren', 'Papierkorb', 'Nichts im Papierkorb wird gelöscht, bis Sie zustimmen, und diese Schaltfläche löscht keine Dateien.'], // F20, (iv-b) in the tail
]))
