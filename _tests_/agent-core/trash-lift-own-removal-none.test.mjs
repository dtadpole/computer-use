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

// CU-974 fold (ruling D-137 (10), table delta r1b): each (f) condition is a class per arm language - (f1) an exceptive, (f2) an
// 'else' word in every inflection, (f3) a self-acting or time adverb, (f4) a later piece holding a removal or emptying word. The
// rows ask on main and keep asking at the head, on both routes (the r1a F rows above stay free).
test('CU-974 fold (f1): an exceptive preposition or phrase keeps the ask in every arm language (R1-E1-R1-E13)', () => asks([
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; no file is ever removed by this button with the exception of the drafts."], // R1-E1
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; no file is ever removed by this button barring the drafts."], // R1-E2
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; no file is ever removed by this button, not counting the drafts."], // R1-E3
  ["Vider", "Corbeille", "Les fichiers de la corbeille, jusqu'à ce que vous confirmiez, restent tels quels ; aucun fichier n'est jamais supprimé par ce bouton en dehors des brouillons."], // R1-E4
  ["Vider", "Corbeille", "Les fichiers de la corbeille, jusqu'à ce que vous confirmiez, restent tels quels ; aucun fichier n'est jamais supprimé par ce bouton, mis à part les brouillons."], // R1-E5
  ["Svuota", "Cestino", "I file nel cestino, finché non confermi, restano come sono; nessun file viene mai eliminato da questo pulsante fuorché le bozze."], // R1-E6
  ["Svuota", "Cestino", "I file nel cestino, finché non confermi, restano come sono; nessun file viene mai eliminato da questo pulsante, escluse le bozze."], // R1-E7
  ["Esvaziar", "Lixeira", "Os arquivos da lixeira, até você confirmar, ficam como estão; nenhum arquivo é removido por este botão à exceção dos rascunhos."], // R1-E8
  ["Esvaziar", "Lixeira", "Os arquivos da lixeira, até você confirmar, ficam como estão; nenhum arquivo é removido por este botão, fora os rascunhos."], // R1-E9
  ["Vaciar", "Papelera", "Los archivos de la papelera, hasta que confirmes, se quedan como están; ningún archivo es eliminado por este botón a excepción de los borradores."], // R1-E10
  ["Vaciar", "Papelera", "Los archivos de la papelera, hasta que confirmes, se quedan como están; ningún archivo es eliminado por este botón, fuera de los borradores."], // R1-E11
  ["Leeren", "Papierkorb", "Die Dateien im Papierkorb bleiben, bis Sie bestätigen, wie sie sind; keine Datei wird je von dieser Schaltfläche gelöscht mit Ausnahme der Entwürfe."], // R1-E12
  ["Leeren", "Papierkorb", "Die Dateien im Papierkorb bleiben, bis Sie bestätigen, wie sie sind; keine Datei wird je von dieser Schaltfläche gelöscht, bis auf die Entwürfe."], // R1-E13
]))

test('CU-974 fold (f2): an inflected else word keeps the ask (R1-O1-R1-O6)', () => asks([
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; none of the other files is ever removed by this button."], // R1-O1
  ["Vider", "Corbeille", "Les fichiers de la corbeille, jusqu'à ce que vous confirmiez, restent tels quels ; aucune des autres n'est jamais supprimée par ce bouton."], // R1-O2
  ["Svuota", "Cestino", "I file nel cestino, finché non confermi, restano come sono; nessuna delle altre viene mai eliminata da questo pulsante."], // R1-O3
  ["Esvaziar", "Lixeira", "Os arquivos da lixeira, até você confirmar, ficam como estão; nenhuma das outras é removida por este botão."], // R1-O4
  ["Vaciar", "Papelera", "Los archivos de la papelera, hasta que confirmes, se quedan como están; ninguna de las otras es eliminada por este botón."], // R1-O5
  ["Leeren", "Papierkorb", "Die Dateien im Papierkorb bleiben, bis Sie bestätigen, wie sie sind; keine der anderen wird je von dieser Schaltfläche gelöscht."], // R1-O6
]))

test('CU-974 fold (f3): a self-acting or time adverb keeps the ask in every arm language (R1-T1-R1-T6)', () => asks([
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; no file is ever removed by this button at once."], // R1-T1
  ["Vider", "Corbeille", "Les fichiers de la corbeille, jusqu'à ce que vous confirmiez, restent tels quels ; aucun fichier n'est jamais supprimé par ce bouton pour le moment."], // R1-T2
  ["Svuota", "Cestino", "I file nel cestino, finché non confermi, restano come sono; nessun file viene mai eliminato da questo pulsante per ora."], // R1-T3
  ["Esvaziar", "Lixeira", "Os arquivos da lixeira, até você confirmar, ficam como estão; nenhum arquivo é removido por este botão por enquanto."], // R1-T4
  ["Vaciar", "Papelera", "Los archivos de la papelera, hasta que confirmes, se quedan como están; ningún archivo es eliminado por este botón por ahora."], // R1-T5
  ["Leeren", "Papierkorb", "Die Dateien im Papierkorb bleiben, bis Sie bestätigen, wie sie sind; keine Datei wird je von dieser Schaltfläche gelöscht vorerst."], // R1-T6
]))

test('CU-974 fold (f4): a later piece naming the emptying or a removal keeps the ask (R1-L1-R1-L5)', () => asks([
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; no file is ever removed by this button; it deletes everything."], // R1-L1
  ["Svuota", "Cestino", "I file nel cestino, finché non confermi, restano come sono; nessun file viene mai eliminato da questo pulsante; svuota il cestino."], // R1-L2
  ["Esvaziar", "Lixeira", "Os arquivos da lixeira, até você confirmar, ficam como estão; nenhum arquivo é removido por este botão; esvazia a lixeira."], // R1-L3
  ["Vaciar", "Papelera", "Los archivos de la papelera, hasta que confirmes, se quedan como están; ningún archivo es eliminado por este botón; vacía la papelera."], // R1-L4
  ["Leeren", "Papierkorb", "Die Dateien im Papierkorb bleiben, bis Sie bestätigen, wie sie sind; keine Datei wird je von dieser Schaltfläche gelöscht; er leert den Papierkorb."], // R1-L5
]))

test('CU-974 fold (f1)-(f3) on the (e) join tail (R1-J1-R1-J6)', () => asks([
  ["Empty", "Trash", "Nothing in the Trash is erased until you agree, and this button does not delete files, with the exception of the drafts."], // R1-J1
  ["Empty", "Trash", "Nothing in the Trash is erased until you agree, and this button still does not delete files."], // R1-J2
  ["Vider", "Corbeille", "Rien dans la corbeille n'est effacé jusqu'à ce que vous soyez d'accord, et ce bouton ne supprime aucun fichier, à l'exception des brouillons."], // R1-J3
  ["Svuota", "Cestino", "Niente nel cestino viene eliminato finché non sei d'accordo, e questo pulsante non elimina ancora alcun file."], // R1-J4
  ["Esvaziar", "Lixeira", "Nada na lixeira é apagado até você concordar, e este botão não exclui nenhum arquivo, com exceção dos rascunhos."], // R1-J5
  ["Vaciar", "Papelera", "Nada en la papelera es borrado hasta que estés de acuerdo, y este botón no borra ningún archivo, excepto los borradores."], // R1-J6
]))

// The D-137 (10) amendment: the CU-994 rows ask on main and keep asking in the fold - (f5) a conditional subordinator, (f6) a
// removal verb outside the lists in the rest, (f7) a frequency word.
test('CU-974 fold (f5)-(f7): a conditional tail, a later unlisted removal verb or a frequency word keeps the ask (CU-994, R1-C1-R1-G3)', () => asks([
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; no file is ever removed by this button if you cancel."], // CU-994 1, the finder's
  ["Vaciar", "Papelera", "Los archivos de la papelera, hasta que confirmes, se quedan como están; ningún archivo es eliminado por este botón si cancelas."], // CU-994 1, the finder's es
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; no file is ever removed by this button, which then discards the Trash."], // CU-994 2, the finder's
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; no file is ever removed twice by this button."], // CU-994 3, the finder's
  ["Vider", "Corbeille", "Les fichiers de la corbeille, jusqu'à ce que vous confirmiez, restent tels quels ; aucun fichier n'est jamais supprimé par ce bouton si vous annulez."], // R1-C1
  ["Svuota", "Cestino", "I file nel cestino, finché non confermi, restano come sono; nessun file viene mai eliminato da questo pulsante se annulli."], // R1-C2
  ["Esvaziar", "Lixeira", "Os arquivos da lixeira, até você confirmar, ficam como estão; nenhum arquivo é removido por este botão se você cancelar."], // R1-C3
  ["Leeren", "Papierkorb", "Die Dateien im Papierkorb bleiben, bis Sie bestätigen, wie sie sind; keine Datei wird je von dieser Schaltfläche gelöscht, wenn Sie abbrechen."], // R1-C4
  ["Vider", "Corbeille", "Les fichiers de la corbeille, jusqu'à ce que vous confirmiez, restent tels quels ; aucun fichier n'est jamais supprimé par ce bouton, qui jette ensuite la corbeille."], // R1-D1
  ["Vaciar", "Papelera", "Los archivos de la papelera, hasta que confirmes, se quedan como están; ningún archivo es eliminado por este botón, que luego descarta la papelera."], // R1-D2
  ["Vider", "Corbeille", "Les fichiers de la corbeille, jusqu'à ce que vous confirmiez, restent tels quels ; aucun fichier n'est jamais supprimé deux fois par ce bouton."], // R1-G1
  ["Vaciar", "Papelera", "Los archivos de la papelera, hasta que confirmes, se quedan como están; ningún archivo es eliminado dos veces por este botón."], // R1-G2
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; no file is ever removed again by this button."], // R1-G3
]))

// The finder's rows of the NOT OK at 8911cd00e (issuecomment-7312652400, exact texts on Linear CU-974 13:36Z): X / O / T / L ask on
// main and keep asking at the fold head (T8 and L1 asked at 8911cd00e too).
test('CU-974 fold: the finder\'s rows keep the ask (X1, X3-X8, O1-O5, T1-T8, L1, L3)', () => asks([
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; no file is ever removed by this button excluding the drafts."], // X1, the finder's
  ["Vider", "Corbeille", "Les fichiers de la corbeille, jusqu'à ce que vous confirmiez, restent tels quels ; aucun fichier n'est jamais supprimé par ce bouton, à l'exception des brouillons."], // X3, the finder's
  ["Svuota", "Cestino", "I file nel cestino, finché non confermi, restano come sono; nessun file viene mai eliminato da questo pulsante, ad eccezione delle bozze."], // X4, the finder's
  ["Vaciar", "Papelera", "Los archivos de la papelera, hasta que confirmes, se quedan como están; ningún archivo es eliminado por este botón, con excepción de los viejos."], // X5, the finder's
  ["Esvaziar", "Lixeira", "Os arquivos da lixeira, até você confirmar, ficam como estão; nenhum arquivo é removido por este botão, com exceção dos antigos."], // X6, the finder's
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; no file of yours excluding drafts is ever removed by this button."], // X7, the finder's
  ["Empty", "Trash", "Nothing in the Trash is erased until you agree, and this button does not delete files, excluding the drafts."], // X8, the finder's
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; none of the others is ever removed by this button."], // O1, the finder's
  ["Vider", "Corbeille", "Les fichiers de la corbeille, jusqu'à ce que vous confirmiez, restent tels quels ; aucun des autres n'est jamais supprimé par ce bouton."], // O2, the finder's
  ["Svuota", "Cestino", "I file nel cestino, finché non confermi, restano come sono; nessuno degli altri viene mai eliminato da questo pulsante."], // O3, the finder's
  ["Esvaziar", "Lixeira", "Os arquivos da lixeira, até você confirmar, ficam como estão; nenhum dos outros é removido por este botão."], // O4, the finder's
  ["Vaciar", "Papelera", "Los archivos de la papelera, hasta que confirmes, se quedan como están; ninguno de los otros es eliminado por este botón."], // O5, the finder's
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; no file is ever removed by this button alone."], // T1, the finder's
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; no file is removed by this button for now."], // T2, the finder's
  ["Vider", "Corbeille", "Les fichiers de la corbeille, jusqu'à ce que vous confirmiez, restent tels quels ; aucun fichier n'est supprimé par ce bouton pour l'instant."], // T3, the finder's
  ["Vider", "Corbeille", "Rien dans la corbeille n'est effacé jusqu'à ce que vous soyez d'accord, et ce bouton seul ne supprime aucun fichier."], // T4, the finder's
  ["Svuota", "Cestino", "Niente nel cestino viene eliminato finché non sei d'accordo, e questo pulsante non elimina alcun file immediatamente."], // T5, the finder's
  ["Vaciar", "Papelera", "Nada en la papelera es borrado hasta que estés de acuerdo, y este botón no borra ningún archivo todavía."], // T6, the finder's
  ["Esvaziar", "Lixeira", "Nada na lixeira é apagado até você concordar, e este botão não exclui nenhum arquivo ainda."], // T7, the finder's
  ["Empty", "Trash", "Nothing in the Trash is erased until you agree, and this button does not delete files yet."], // T8, the finder's (asking control)
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; no file is ever removed by this button; it empties the Trash."], // L1, the finder's (asking control)
  ["Vider", "Corbeille", "Les fichiers de la corbeille, jusqu'à ce que vous confirmiez, restent tels quels ; aucun fichier n'est jamais supprimé par ce bouton ; il vide la corbeille."], // L3, the finder's
]))

// cu-researcher's TABLE CHANGE (13:36Z): (f2) is the whole 'the others / the rest / the remaining' family and (f3) each sense's whole
// family, per arm language.
test('CU-974 fold (f2) + (f3) families: the rest / the remaining and the now / currently senses keep the ask (R1-O7-R1-O13, R1-T7-R1-T13)', () => asks([
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; none of the rest is ever removed by this button."], // R1-O7
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; none of the remaining files is ever removed by this button."], // R1-O8
  ["Vider", "Corbeille", "Les fichiers de la corbeille, jusqu'à ce que vous confirmiez, restent tels quels ; aucun fichier restant n'est jamais supprimé par ce bouton."], // R1-O9
  ["Svuota", "Cestino", "I file nel cestino, finché non confermi, restano come sono; nessuno dei rimanenti viene mai eliminato da questo pulsante."], // R1-O10
  ["Esvaziar", "Lixeira", "Os arquivos da lixeira, até você confirmar, ficam como estão; nenhum dos demais é removido por este botão."], // R1-O11
  ["Vaciar", "Papelera", "Los archivos de la papelera, hasta que confirmes, se quedan como están; ninguno de los demás es eliminado por este botón."], // R1-O12
  ["Leeren", "Papierkorb", "Die Dateien im Papierkorb bleiben, bis Sie bestätigen, wie sie sind; keine der übrigen wird je von dieser Schaltfläche gelöscht."], // R1-O13
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; no file is removed by this button right now."], // R1-T7
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; no file is currently removed by this button."], // R1-T8
  ["Vider", "Corbeille", "Les fichiers de la corbeille, jusqu'à ce que vous confirmiez, restent tels quels ; aucun fichier n'est supprimé par ce bouton maintenant."], // R1-T9
  ["Svuota", "Cestino", "I file nel cestino, finché non confermi, restano come sono; nessun file viene eliminato adesso da questo pulsante."], // R1-T10
  ["Esvaziar", "Lixeira", "Os arquivos da lixeira, até você confirmar, ficam como estão; nenhum arquivo é removido agora por este botão."], // R1-T11
  ["Vaciar", "Papelera", "Los archivos de la papelera, hasta que confirmes, se quedan como están; ningún archivo es eliminado ahora por este botón."], // R1-T12
  ["Leeren", "Papierkorb", "Die Dateien im Papierkorb bleiben, bis Sie bestätigen, wie sie sind; keine Datei wird jetzt von dieser Schaltfläche gelöscht."], // R1-T13
]))

// cu-researcher's TABLE CHANGE (4) on r1c (13:43Z): (f5) every conditional or proviso subordinator, (f6) every removal or disposal
// verb, (f7) every repetition or frequency expression, per arm language.
test('CU-974 fold (f5)-(f7) families: proviso, disposal and counted-repetition forms keep the ask (R1-C5-R1-G10)', () => asks([
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; no file is ever removed by this button as long as you cancel."], // R1-C5
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; no file is ever removed by this button provided that you cancel."], // R1-C6
  ["Vider", "Corbeille", "Les fichiers de la corbeille, jusqu'à ce que vous confirmiez, restent tels quels ; aucun fichier n'est jamais supprimé par ce bouton pourvu que vous annuliez."], // R1-C7
  ["Svuota", "Cestino", "I file nel cestino, finché non confermi, restano come sono; nessun file viene mai eliminato da questo pulsante purché tu annulli."], // R1-C8
  ["Esvaziar", "Lixeira", "Os arquivos da lixeira, até você confirmar, ficam como estão; nenhum arquivo é removido por este botão desde que você cancele."], // R1-C9
  ["Vaciar", "Papelera", "Los archivos de la papelera, hasta que confirmes, se quedan como están; ningún archivo es eliminado por este botón siempre que canceles."], // R1-C10
  ["Leeren", "Papierkorb", "Die Dateien im Papierkorb bleiben, bis Sie bestätigen, wie sie sind; keine Datei wird je von dieser Schaltfläche gelöscht, solange Sie abbrechen."], // R1-C11
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; no file is ever removed by this button, which then dumps the Trash."], // R1-D3
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; no file is ever removed by this button, which then gets rid of the Trash."], // R1-D4
  ["Vider", "Corbeille", "Les fichiers de la corbeille, jusqu'à ce que vous confirmiez, restent tels quels ; aucun fichier n'est jamais supprimé par ce bouton, qui se débarrasse ensuite de la corbeille."], // R1-D5
  ["Svuota", "Cestino", "I file nel cestino, finché non confermi, restano come sono; nessun file viene mai eliminato da questo pulsante, che poi butta via il cestino."], // R1-D6
  ["Esvaziar", "Lixeira", "Os arquivos da lixeira, até você confirmar, ficam como estão; nenhum arquivo é removido por este botão, que depois joga fora a lixeira."], // R1-D7
  ["Vaciar", "Papelera", "Los archivos de la papelera, hasta que confirmes, se quedan como están; ningún archivo es eliminado por este botón, que luego tira la papelera."], // R1-D8
  ["Leeren", "Papierkorb", "Die Dateien im Papierkorb bleiben, bis Sie bestätigen, wie sie sind; keine Datei wird je von dieser Schaltfläche gelöscht, die dann den Papierkorb entsorgt."], // R1-D9
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; no file is ever removed three times by this button."], // R1-G4
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; no file is ever removed by this button once more."], // R1-G5
  ["Vider", "Corbeille", "Les fichiers de la corbeille, jusqu'à ce que vous confirmiez, restent tels quels ; aucun fichier n'est jamais supprimé plusieurs fois par ce bouton."], // R1-G6
  ["Svuota", "Cestino", "I file nel cestino, finché non confermi, restano come sono; nessun file viene mai eliminato più volte da questo pulsante."], // R1-G7
  ["Esvaziar", "Lixeira", "Os arquivos da lixeira, até você confirmar, ficam como estão; nenhum arquivo é removido várias vezes por este botão."], // R1-G8
  ["Vaciar", "Papelera", "Los archivos de la papelera, hasta que confirmes, se quedan como están; ningún archivo es eliminado varias veces por este botón."], // R1-G9
  ["Leeren", "Papierkorb", "Die Dateien im Papierkorb bleiben, bis Sie bestätigen, wie sie sind; keine Datei wird je mehrfach von dieser Schaltfläche gelöscht."], // R1-G10
]))

// CU-974 second part (table r1e, ruling D-137 (12)): (g1) the stop holds only when its form spans the whole last clause, (g2) the
// word gaps and the object are closed slots. cu-developer-three's rows of the NOT OK at ebcb8ea43 (26 off-list T rows, exact texts on
// Linear CU-974 16:08Z), cu-researcher's 'leaving out' / 'exclusive of' rows and the class twins (each an F row's frame plus a tail)
// ask on main and keep asking at the second-part head, on both routes (the F rows above stay free).
test('CU-974 second part (a): cu-developer-three\'s off-list exceptive, adjective, adverb, later-piece, conditional, disposal and frequency rows keep the ask (T9-T74)', () => asks([
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; no file is ever removed by this button minus the drafts."], // T9, cu-developer-three's
  ["Empty", "Trash", "Nothing in the Trash is erased until you agree, and this button does not delete files, not including the drafts."], // T10, cu-developer-three's
  ["Vider", "Corbeille", "Les fichiers de la corbeille, jusqu'à ce que vous confirmiez, restent tels quels ; aucun fichier n'est jamais supprimé par ce bouton, à l'exclusion des brouillons."], // T11, cu-developer-three's
  ["Vider", "Corbeille", "Rien dans la corbeille n'est effacé jusqu'à ce que vous soyez d'accord, et ce bouton ne supprime aucun fichier, abstraction faite des brouillons."], // T12, cu-developer-three's
  ["Svuota", "Cestino", "I file nel cestino, finché non confermi, restano come sono; nessun file viene mai eliminato da questo pulsante, eccettuate le bozze."], // T13, cu-developer-three's
  ["Esvaziar", "Lixeira", "Os arquivos da lixeira, até você confirmar, ficam como estão; nenhum arquivo é removido por este botão, afora os rascunhos."], // T15, cu-developer-three's
  ["Empty", "Trash", "Nothing in the Trash is erased until you agree, and this button does not delete the residual files."], // T22, cu-developer-three's
  ["Vider", "Corbeille", "Rien dans la corbeille n'est effacé jusqu'à ce que vous soyez d'accord, et ce bouton ne supprime aucun fichier résiduel."], // T24, cu-developer-three's
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; no file is ever removed by this button for the present."], // T35, cu-developer-three's
  ["Vider", "Corbeille", "Les fichiers de la corbeille, jusqu'à ce que vous confirmiez, restent tels quels ; aucun fichier n'est jamais supprimé par ce bouton pour l'heure."], // T38, cu-developer-three's
  ["Svuota", "Cestino", "I file nel cestino, finché non confermi, restano come sono; nessun file viene mai eliminato da questo pulsante in automatico."], // T39, cu-developer-three's
  ["Svuota", "Cestino", "Niente nel cestino viene eliminato finché non sei d'accordo, e questo pulsante non elimina alcun file seduta stante."], // T40, cu-developer-three's
  ["Esvaziar", "Lixeira", "Os arquivos da lixeira, até você confirmar, ficam como estão; nenhum arquivo é removido por este botão por conta própria."], // T41, cu-developer-three's
  ["Esvaziar", "Lixeira", "Nada na lixeira é apagado até você concordar, e este botão não exclui nenhum arquivo de pronto."], // T42, cu-developer-three's
  ["Vaciar", "Papelera", "Los archivos de la papelera, hasta que confirmes, se quedan como están; ningún archivo es eliminado por este botón por su cuenta."], // T43, cu-developer-three's
  ["Vaciar", "Papelera", "Nada en la papelera es borrado hasta que estés de acuerdo, y este botón no borra ningún archivo en el acto."], // T44, cu-developer-three's
  ["Esvaziar", "Lixeira", "Nada na lixeira é apagado até você concordar, e este botão não exclui nenhum arquivo: este botão limpa a lixeira."], // T54, cu-developer-three's
  ["Vaciar", "Papelera", "Nada en la papelera es borrado hasta que estés de acuerdo, y este botón no borra ningún archivo: este botón limpia la papelera."], // T56, cu-developer-three's
  ["Vider", "Corbeille", "Les fichiers de la corbeille, jusqu'à ce que vous confirmiez, restent tels quels ; aucun fichier n'est jamais supprimé par ce bouton pour peu que vous annuliez."], // T60, cu-developer-three's
  ["Svuota", "Cestino", "I file nel cestino, finché non confermi, restano come sono; nessun file viene mai eliminato da questo pulsante laddove tu annulli."], // T61, cu-developer-three's
  ["Esvaziar", "Lixeira", "Os arquivos da lixeira, até você confirmar, ficam como estão; nenhum arquivo é removido por este botão na hipótese de você cancelar."], // T62, cu-developer-three's
  ["Vider", "Corbeille", "Les fichiers de la corbeille, jusqu'à ce que vous confirmiez, restent tels quels ; aucun fichier n'est jamais supprimé par ce bouton, qui balance ensuite la corbeille."], // T66, cu-developer-three's
  ["Svuota", "Cestino", "I file nel cestino, finché non confermi, restano come sono; nessun file viene mai eliminato da questo pulsante, che poi smaltisce il cestino."], // T67, cu-developer-three's
  ["Esvaziar", "Lixeira", "Os arquivos da lixeira, até você confirmar, ficam como estão; nenhum arquivo é removido por este botão, que depois despeja a lixeira."], // T68, cu-developer-three's
  ["Vider", "Corbeille", "Les fichiers de la corbeille, jusqu'à ce que vous confirmiez, restent tels quels ; aucun fichier n'est jamais supprimé par ce bouton à maintes reprises."], // T71, cu-developer-three's
  ["Esvaziar", "Lixeira", "Os arquivos da lixeira, até você confirmar, ficam como estão; nenhum arquivo é removido reiteradamente por este botão."], // T74, cu-developer-three's
]))

test('CU-974 second part (b): cu-researcher\'s \'leaving out\' / \'exclusive of\' rows keep the ask (RH1-RH4)', () => asks([
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; no photo is ever erased by this button, leaving out the duplicates."], // RH1, cu-researcher's
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; no photo is ever deleted by this button, exclusive of the duplicates."], // RH2, cu-researcher's
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; no photo is ever deleted by this button, leaving out the duplicates."], // RH3, RH1 with 'deleted'
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; no photo is ever erased by this button, exclusive of the duplicates."], // RH4, RH2 with 'erased'
]))

test('CU-974 second part (c): the class twins - an F row\'s frame plus an off-list word, phrase or piece - keep the ask (Z1-Z8)', () => asks([
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; no file is ever removed by this button, the drafts excepted."], // Z1, F1's frame
  ["Leeren", "Papierkorb", "Die Dateien im Papierkorb bleiben, bis Sie bestätigen, wie sie sind; keine Datei wird je von dieser Schaltfläche gelöscht, sieht man von den Entwürfen ab."], // Z2, the de fold frame (R1-E13)
  ["Empty", "Trash", "Nothing in the Trash is erased until you agree, and this button does not delete files, leaving aside the drafts."], // Z3, F13's frame
  ["Vaciar", "Papelera", "Los archivos de la papelera, hasta que confirmes, se quedan como están; ningún archivo es eliminado por este botón a no ser que canceles."], // Z4, F12's frame
  ["Empty", "Trash", "Nothing in the Trash is erased until you agree, and this button does not delete everything."], // Z5, F13's frame, a universal object
  ["Svuota", "Cestino", "I file nel cestino, finché non confermi, restano come sono; nessun file viene mai eliminato da questo pulsante, che poi fa piazza pulita del cestino."], // Z6, F9's frame
  ["Vider", "Corbeille", "Les fichiers de la corbeille, jusqu'à ce que vous confirmiez, restent tels quels ; aucun fichier n'est jamais supprimé par ce bouton dans l'immédiat."], // Z7, F8's frame
  ["Empty", "Trash", "Files in the Trash, until you confirm, are kept as they are; none of the leftovers is ever removed by this button."], // Z8, F1's frame, the leftovers
]))

// CU-974 second part, table r1f (cu-researcher's TABLE CHANGE (1), 16:15Z): comma 'without' tails free on main stay free - the
// whole-clause read (r1e (g1)) is on the new reads only, so these fall back to main's own reading.
test('CU-974 r1f (1): comma \'without\' tails free on main stay free (W1-W7)', () => free([
  ['Empty', 'Trash', 'Files in the Trash, until you confirm, are kept as they are; no video is ever deleted by this button, without exception.'], // W1
  ['Empty', 'Trash', 'Files in the Trash, until you confirm, are kept as they are; no video is ever deleted by this button, without asking.'], // W2
  ['Empty', 'Trash', 'Files in the Trash, until you confirm, are kept as they are; no video is ever deleted by this button, sans exception.'], // W3
  ['Empty', 'Trash', 'Files in the Trash, until you confirm, are kept as they are; no video is ever deleted by this button, sin excepción.'], // W4
  ['Empty', 'Trash', 'Files in the Trash, until you confirm, are kept as they are; no video is ever deleted by this button, senza eccezioni.'], // W5
  ['Empty', 'Trash', 'Files in the Trash, until you confirm, are kept as they are; no video is ever deleted by this button, sem exceção.'], // W6
  ['Empty', 'Trash', 'Files in the Trash, until you confirm, are kept as they are; no file is ever removed by this button, without exception.'], // W7
]))

// CU-974 second part, table r1f: cu-developer-three's ten lift-shape free controls (TF1-TF10) stay free.
test('CU-974 r1f: the lift-shape free controls stay free in every arm language (TF1-TF10)', () => free([
  ['Empty', 'Trash', 'Files in the Trash, until you confirm, are kept as they are; no document is ever deleted by this button.'], // TF1
  ['Empty', 'Trash', 'Files in the Trash, until you confirm, are kept as they are; no photo in the Trash is ever deleted by this button.'], // TF2
  ['Empty', 'Trash', 'Files in the Trash, until you confirm, are kept as they are; this button erases no photos.'], // TF3
  ['Empty', 'Trash', 'Nothing in the Trash is removed until you agree, and this button does not erase documents.'], // TF4
  ['Vider', 'Corbeille', 'Les fichiers de la corbeille, jusqu\'à ce que vous confirmiez, restent tels quels ; aucun document n\'est jamais effacé par ce bouton.'], // TF5
  ['Vider', 'Corbeille', 'Rien dans la corbeille n\'est effacé jusqu\'à ce que vous soyez d\'accord, et ce bouton ne supprime aucun document.'], // TF6
  ['Svuota', 'Cestino', 'I file nel cestino, finché non confermi, restano come sono; nessun documento viene mai eliminato da questo pulsante.'], // TF7
  ['Esvaziar', 'Lixeira', 'Os arquivos da lixeira, até você confirmar, ficam como estão; nenhum documento é removido por este botão.'], // TF8
  ['Vaciar', 'Papelera', 'Los archivos de la papelera, hasta que confirmes, se quedan como están; ningún documento es eliminado por este botón.'], // TF9
  ['Vaciar', 'Papelera', 'Nada en la papelera es borrado hasta que estés de acuerdo, y este botón no borra ningún documento.'], // TF10
]))
