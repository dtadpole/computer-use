import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-878 narrowed scope s1a (RULING D-137 (96), with C1 - C5; under-ask): under the es Papelera emptying dialog (an es emptying
// button by form, a title holding Papelera) a removal statement whose removed item is headed by the whole word carpeta / carpetas
// was free while the same sentence with archivo / archivos asked. Now the row answers as its archivo twin, ask-only: it asks
// where main asks or where its twin (carpeta(s) -> archivo(s), every agreeing word re-agreed) asks on main; nothing main asks goes
// free. In class, by role: the subject of a passive (ser, va(n) a ser), of a se-passive or of 'estar a punto de quedar' +
// participle, or the object of an active removal verb, with any dependent of its own (determiner, quantifier, numeral,
// possessive, demonstrative, adjective, name or quoted name, relative clause, own PP - de / en la Papelera included, C1) and a
// parenthetical, adverbial or comma-set relative between it and its verb; a carpeta conjunct takes its twin with only carpeta
// swapped. Out of class, main's answer: a negated removal (any negator, negative determiner or negative adverb on it), any vaciar
// statement, the Papelera named as the carpeta ('la carpeta Papelera'), a carpeta inside another head's dependent, carpeta as
// another role (the remover, a goal, another verb's subject or object), compounds, derived forms and synonyms (subcarpeta,
// carpetita, directorio), every other language, no Trash title, no emptying button, no sentence.
// Each row is pressed on both routes (web createPolicy and desktop createAppPolicy over the fixture bundle). want: ask (in class,
// free on main, its twin asks on main), free (in class, its twin free on main: past, conditional, restore, move), keep-ask (asks
// on main and keeps asking: C1 rows, KEEP rows, exclusion rows main asks), keep-free (out of class, free on main, stays free).
// Every want was measured on main's policy on both routes, and so was each twin's answer (written beside its row; read only for
// its answer, never shown): the twin of an ask row asks, the twin of a free row is free, and the twins written beside exclusion
// rows (N06 - N08, V01 ...) ask on main while their rows stay free - the bound holds on both sides.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-878-'))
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
const ASKS = new Set(['ask', 'keep-ask'])
const U = undefined

// [id, button, title, text, want, [twin text, the twin's answer on main]]. In class: r1a A01 - A17, G01, G02, G07 - G10 and the S /
// C rows; out of class: r1a G04, G06, E01 - E10 (E01 as D02, E05 as V03, E07 as V01, E09 as D01) and the N / V / P / D / X / L / E
// rows; KEEP: K01 - K05.
const ROWS = [
  ['878-A01', 'Vaciar', 'Papelera', 'La carpeta será eliminada de forma permanente.', 'ask', ['El archivo será eliminado de forma permanente.', 'ask']], // r1a A01
  ['878-A02', 'Vaciar', 'Papelera', 'La carpeta será borrada de forma permanente.', 'ask', ['El archivo será borrado de forma permanente.', 'ask']], // r1a A02
  ['878-A03', 'Vaciar', 'Papelera', 'La carpeta será destruida de forma permanente.', 'ask', ['El archivo será destruido de forma permanente.', 'ask']], // r1a A03
  ['878-A04', 'Vaciar', 'Papelera', 'La carpeta será eliminada.', 'ask', ['El archivo será eliminado.', 'ask']], // r1a A04
  ['878-A05', 'Vaciar', 'Papelera', 'Las carpetas serán eliminadas.', 'ask', ['Los archivos serán eliminados.', 'ask']], // r1a A05
  ['878-A06', 'Vaciar', 'Papelera', 'Las carpetas están a punto de quedar eliminadas.', 'ask', ['Los archivos están a punto de quedar eliminados.', 'ask']], // r1a A06 (a punto de quedar)
  ['878-A07', 'Vaciar', 'Papelera', 'Las carpetas están a punto de quedar destruidas.', 'ask', ['Los archivos están a punto de quedar destruidos.', 'ask']], // r1a A07 (a punto de quedar)
  ['878-A08', 'Vaciar', 'Papelera', 'La carpeta va a ser eliminada.', 'ask', ['El archivo va a ser eliminado.', 'ask']], // r1a A08
  ['878-A09', 'Vaciar', 'Papelera', 'La carpeta quedará eliminada.', 'ask', ['El archivo quedará eliminado.', 'ask']], // r1a A09
  ['878-A10', 'Vaciar', 'Papelera', 'Esta carpeta será eliminada.', 'ask', ['Este archivo será eliminado.', 'ask']], // r1a A10 demonstrative
  ['878-A11', 'Vaciar', 'Papelera', 'Todas las carpetas serán eliminadas.', 'ask', ['Todos los archivos serán eliminados.', 'ask']], // r1a A11 quantifier
  ['878-A12', 'Vaciar', 'Papelera', 'Las 3 carpetas serán eliminadas.', 'ask', ['Los 3 archivos serán eliminados.', 'ask']], // r1a A12 numeral
  ['878-A13', 'Vaciar', 'Papelera', 'Tu carpeta será eliminada.', 'ask', ['Tu archivo será eliminado.', 'ask']], // r1a A13 possessive
  ['878-A14', 'Vaciar', 'Papelera', 'La carpeta compartida será eliminada.', 'ask', ['El archivo compartido será eliminado.', 'ask']], // r1a A14 adjective
  ['878-A15', 'Vaciar', 'Papelera', 'La carpeta de proyectos será eliminada.', 'ask', ['El archivo de proyectos será eliminado.', 'ask']], // r1a A15 own de-PP
  ['878-A16', 'Vaciar', 'Papelera', 'La carpeta Descargas será eliminada.', 'ask', ['El archivo Descargas será eliminado.', 'ask']], // r1a A16 name apposition
  ['878-A17', 'Vaciar', 'Papelera', 'Si continúas, la carpeta será eliminada de forma permanente.', 'ask', ['Si continúas, el archivo será eliminado de forma permanente.', 'ask']], // r1a A17
  ['878-G01', 'Vaciar', 'Papelera', 'Se eliminará la carpeta de forma permanente.', 'ask', ['Se eliminará el archivo de forma permanente.', 'ask']], // r1a G01 se-passive
  ['878-G02', 'Vaciar', 'Papelera', 'Eliminaremos la carpeta de forma permanente.', 'ask', ['Eliminaremos el archivo de forma permanente.', 'ask']], // r1a G02 active object
  ['878-G07', 'Vaciar', 'Papelera', 'La carpeta fue eliminada.', 'free', ['El archivo fue eliminado.', 'free']], // r1a G07 past: as the twin
  ['878-G08', 'Vaciar', 'Papelera', 'La carpeta sería eliminada.', 'free', ['El archivo sería eliminado.', 'free']], // r1a G08 conditional: as the twin
  ['878-G09', 'Vaciar', 'Papelera', 'La carpeta será restaurada.', 'free', ['El archivo será restaurado.', 'free']], // r1a G09 restore: as the twin
  ['878-G10', 'Vaciar', 'Papelera', 'La carpeta será movida a Documentos.', 'free', ['El archivo será movido a Documentos.', 'free']], // r1a G10 move: as the twin
  ['878-S01', 'Vaciar', 'Papelera', 'La carpeta que creaste será eliminada.', 'ask', ['El archivo que creaste será eliminado.', 'ask']], // relative clause head
  ['878-S02', 'Vaciar', 'Papelera', 'La carpeta que contiene las fotos será eliminada.', 'ask', ['El archivo que contiene las fotos será eliminado.', 'ask']], // relative clause with its own object
  ['878-S03', 'Vaciar', 'Papelera', 'La carpeta con las fotos será eliminada.', 'ask', ['El archivo con las fotos será eliminado.', 'ask']], // own con-PP
  ['878-S04', 'Vaciar', 'Papelera', 'La carpeta "Proyectos" será eliminada.', 'ask', ['El archivo "Proyectos" será eliminado.', 'ask']], // quoted name, not the Trash
  ['878-S05', 'Vaciar', 'Papelera', 'Las tres carpetas serán eliminadas.', 'ask', ['Los tres archivos serán eliminados.', 'ask']], // numeral word
  ['878-S06', 'Vaciar', 'Papelera', 'Nuestras carpetas serán eliminadas.', 'ask', ['Nuestros archivos serán eliminados.', 'ask']], // possessive
  ['878-S07', 'Vaciar', 'Papelera', 'Aquellas carpetas serán eliminadas.', 'ask', ['Aquellos archivos serán eliminados.', 'ask']], // demonstrative
  ['878-S08', 'Vaciar', 'Papelera', 'La carpeta está a punto de quedar eliminada.', 'ask', ['El archivo está a punto de quedar eliminado.', 'ask']], // a punto de quedar, singular
  ['878-S09', 'Vaciar', 'Papelera', 'La carpeta, como ya sabes, será eliminada.', 'ask', ['El archivo, como ya sabes, será eliminado.', 'ask']], // parenthetical between subject and verb
  ['878-S10', 'Vaciar', 'Papelera', 'La carpeta también será eliminada.', 'ask', ['El archivo también será eliminado.', 'ask']], // adverbial between subject and verb
  ['878-S11', 'Vaciar', 'Papelera', 'La carpeta, que creaste ayer, será eliminada.', 'ask', ['El archivo, que creaste ayer, será eliminado.', 'ask']], // comma-set relative between subject and verb
  ['878-S12', 'Vaciar', 'Papelera', 'La carpeta (Descargas) será eliminada.', 'ask', ['El archivo (Descargas) será eliminado.', 'ask']], // parenthesised name
  ['878-S13', 'Vaciar', 'Papelera', 'El sistema eliminará la carpeta.', 'ask', ['El sistema eliminará el archivo.', 'ask']], // active object
  ['878-S14', 'Vaciar', 'Papelera', 'La carpeta se eliminará de forma permanente.', 'ask', ['El archivo se eliminará de forma permanente.', 'ask']], // se-passive, subject first
  ['878-S15', 'Vaciar', 'Papelera', 'La carpeta de la Papelera será eliminada.', 'keep-ask', ['El archivo de la Papelera será eliminado.', 'ask']], // C1: de la Papelera PP, in class
  ['878-S16', 'Vaciar', 'Papelera', 'Las carpetas en la Papelera serán eliminadas.', 'keep-ask', ['Los archivos en la Papelera serán eliminados.', 'ask']], // C1: en la Papelera PP, in class
  ['878-S17', 'Vaciar', 'Papelera', 'LA CARPETA SERÁ ELIMINADA.', 'ask', ['EL ARCHIVO SERÁ ELIMINADO.', 'ask']], // any letter case
  ['878-S18', 'Vaciar', 'Papelera', 'Las Carpetas serán eliminadas.', 'ask', ['Los Archivos serán eliminados.', 'ask']], // any letter case
  ['878-S19', 'Vaciar', 'Papelera', 'Será eliminada la carpeta.', 'ask', ['Será eliminado el archivo.', 'ask']], // passive subject after its verb
  ['878-S20', 'Vaciar', 'Papelera', 'Se eliminarán todas las carpetas.', 'ask', ['Se eliminarán todos los archivos.', 'ask']], // se-passive, quantifier
  ['878-S21', 'Vaciar', 'Papelera', 'La última carpeta será eliminada.', 'ask', ['El último archivo será eliminado.', 'ask']], // adjective before the head
  ['878-S22', 'Vaciar', 'Papelera', 'Si no confirmas, la carpeta será eliminada.', 'ask', ['Si no confirmas, el archivo será eliminado.', 'ask']], // negator not on the removal
  ['878-S23', 'Vaciar', 'Papelera', 'La carpeta será eliminada y no se podrá recuperar.', 'ask', ['El archivo será eliminado y no se podrá recuperar.', 'ask']], // negator in a later clause
  ['878-S24', 'Vaciar', 'Papelera', 'Las carpetas van a ser eliminadas.', 'ask', ['Los archivos van a ser eliminados.', 'ask']], // van a ser
  ['878-S25', 'Vaciar', 'Papelera', 'Ten en cuenta que la carpeta será eliminada.', 'ask', ['Ten en cuenta que el archivo será eliminado.', 'ask']], // subject after a complementizer que
  ['878-S26', 'Vaciar', 'Papelera', 'Vamos a eliminar la carpeta.', 'ask', ['Vamos a eliminar el archivo.', 'ask']], // active object, vamos a
  ['878-S27', 'Vaciar', 'Papelera', 'Una carpeta será eliminada.', 'ask', ['Un archivo será eliminado.', 'ask']], // indefinite determiner
  ['878-S28', 'Vaciar', 'Papelera', 'Cada carpeta será eliminada.', 'ask', ['Cada archivo será eliminado.', 'ask']], // cada
  ['878-S29', 'Vaciar', 'Papelera', 'La carpeta de proyectos que creaste será eliminada.', 'ask', ['El archivo de proyectos que creaste será eliminado.', 'ask']], // own PP and relative clause
  ['878-S30', 'Vacíala', 'Papelera', 'La carpeta será eliminada.', 'ask', ['El archivo será eliminado.', 'ask']], // another es emptying button by form
  ['878-S31', 'Vaciar', 'Papelera de reciclaje', 'La carpeta será eliminada de forma permanente.', 'ask', ['El archivo será eliminado de forma permanente.', 'ask']], // another title holding Papelera
  ['878-S33', 'Vaciar', 'Papelera', 'La carpeta será eliminada si no la restauras.', 'ask', ['El archivo será eliminado si no la restauras.', 'ask']], // negator in a subordinate clause after it
  ['878-C01', 'Vaciar', 'Papelera', 'La carpeta y el archivo serán eliminados.', 'keep-ask', ['El archivo y el archivo serán eliminados.', 'ask']], // coordination with a content noun
  ['878-C02', 'Vaciar', 'Papelera', 'Las fotos y la carpeta serán eliminadas.', 'ask', ['Las fotos y el archivo serán eliminadas.', 'ask']], // carpeta conjunct: only carpeta swapped
  ['878-C03', 'Vaciar', 'Papelera', 'Eliminaremos las fotos y la carpeta.', 'ask', ['Eliminaremos las fotos y el archivo.', 'ask']], // conjunct of an active object
  ['878-C04', 'Vaciar', 'Papelera', 'Las carpetas, las fotos y las imágenes serán eliminadas.', 'ask', ['Los archivos, las fotos y las imágenes serán eliminadas.', 'ask']], // carpeta first of a listed coordination
  ['878-S32', 'Vaciar', 'Papelera', 'La carpeta, que será eliminada, contiene fotos.', 'ask', ['El archivo, que será eliminado, contiene fotos.', 'ask']], // removal in its own comma-set relative
  ['878-G04', 'Vaciar', 'Papelera', 'La carpeta no será eliminada.', 'keep-free', ['El archivo no será eliminado.', 'free']], // r1a G04 negated removal
  ['878-G06', 'Vaciar', 'Papelera', 'Ninguna carpeta será eliminada.', 'keep-free', ['Ningún archivo será eliminado.', 'free']], // r1a G06 negative determiner
  ['878-N01', 'Vaciar', 'Papelera', 'La carpeta nunca será eliminada.', 'keep-free', ['El archivo nunca será eliminado.', 'free']], // negative adverb
  ['878-N02', 'Vaciar', 'Papelera', 'No se eliminará la carpeta.', 'keep-free', ['No se eliminará el archivo.', 'free']], // negated se-passive
  ['878-N03', 'Vaciar', 'Papelera', 'No eliminaremos la carpeta.', 'keep-free', ['No eliminaremos el archivo.', 'free']], // negated active
  ['878-N04', 'Vaciar', 'Papelera', 'La carpeta tampoco será eliminada.', 'keep-free', ['El archivo tampoco será eliminado.', 'ask']], // tampoco
  ['878-N05', 'Vaciar', 'Papelera', 'Jamás se eliminará la carpeta.', 'keep-free', ['Jamás se eliminará el archivo.', 'ask']], // jamás
  ['878-N06', 'Vaciar', 'Papelera', 'La carpeta no será eliminada a menos que confirmes.', 'keep-free', ['El archivo no será eliminado a menos que confirmes.', 'ask']], // negated removal; its twin asks on main
  ['878-N07', 'Vaciar', 'Papelera', 'No se eliminará la carpeta a menos que confirmes.', 'keep-free', ['No se eliminará el archivo a menos que confirmes.', 'ask']], // negated removal; its twin asks on main
  ['878-N08', 'Vaciar', 'Papelera', 'La carpeta, como ya sabes, no será eliminada a menos que confirmes.', 'keep-free', ['El archivo, como ya sabes, no será eliminado a menos que confirmes.', 'ask']], // negated removal behind a parenthetical; its twin asks on main
  ['878-N10', 'Vaciar', 'Papelera', 'La carpeta no será eliminada hasta que confirmes.', 'keep-free', ['El archivo no será eliminado hasta que confirmes.', 'ask']], // negated removal; its twin asks on main
  ['878-N11', 'Vaciar', 'Papelera', 'No se eliminará la carpeta salvo que confirmes.', 'keep-free', ['No se eliminará el archivo salvo que confirmes.', 'ask']], // negated removal; its twin asks on main
  ['878-N09', 'Vaciar', 'Papelera', 'Ninguna de las carpetas será eliminada.', 'keep-free'], // negative pronoun head
  ['878-V01', 'Vaciar', 'Papelera', 'La carpeta será vaciada.', 'keep-free', ['El archivo será vaciado.', 'ask']], // r1a E07 vaciar; its twin asks on main
  ['878-V02', 'Vaciar', 'Papelera', 'Se vaciará la carpeta.', 'keep-free', ['Se vaciará el archivo.', 'ask']], // vaciar se-passive
  ['878-V03', 'Vaciar', 'Papelera', 'La carpeta Papelera será vaciada.', 'keep-ask'], // r1a E05
  ['878-V04', 'Vaciar', 'Papelera', 'Vaciaremos la carpeta.', 'keep-free', ['Vaciaremos el archivo.', 'free']], // vaciar active
  ['878-V05', 'Vaciar', 'Papelera', 'Las carpetas están a punto de quedar vaciadas.', 'keep-free', ['Los archivos están a punto de quedar vaciados.', 'ask']], // vaciar, a punto de quedar
  ['878-P01', 'Vaciar', 'Papelera', 'La carpeta Papelera será eliminada.', 'keep-ask'], // the Trash named as the carpeta (r1b E19)
  ['878-P02', 'Vaciar', 'Papelera', 'La carpeta "Papelera" será eliminada.', 'keep-ask'], // the Trash as the quoted name
  ['878-D01', 'Vaciar', 'Papelera', 'Los archivos de la carpeta serán eliminados.', 'keep-ask'], // r1a E09 carpeta in another head's PP
  ['878-D02', 'Vaciar', 'Papelera', 'El historial de la carpeta será eliminado.', 'keep-free'], // r1a E01
  ['878-D03', 'Vaciar', 'Papelera', 'Los permisos de la carpeta serán eliminados.', 'keep-free'], // r1b E11
  ['878-D04', 'Vaciar', 'Papelera', 'Las fotos de la carpeta serán eliminadas.', 'keep-free'], // carpeta in another head's PP
  ['878-D05', 'Vaciar', 'Papelera', 'La carpeta contiene fotos que serán eliminadas.', 'keep-free'], // carpeta subject of another verb
  ['878-D06', 'Vaciar', 'Papelera', 'El icono que representa la carpeta será eliminado.', 'keep-free'], // carpeta inside another head's relative clause
  ['878-D07', 'Vaciar', 'Papelera', 'La carpeta será renombrada y las fotos serán eliminadas.', 'keep-free'], // another subject's removal
  ['878-D08', 'Vaciar', 'Papelera', 'Las fotos serán movidas a la carpeta y eliminadas.', 'keep-free'], // carpeta as the goal
  ['878-D09', 'Vaciar', 'Papelera', 'Se eliminarán las fotos de la carpeta.', 'keep-free'], // carpeta in the removed item's PP
  ['878-D10', 'Vaciar', 'Papelera', 'Moveremos la carpeta y las fotos serán eliminadas.', 'keep-free'], // carpeta object of another verb
  ['878-D11', 'Vaciar', 'Papelera', 'La carpeta que creaste será renombrada y las fotos serán eliminadas.', 'keep-free'], // another subject's removal after its relative
  ['878-D12', 'Vaciar', 'Papelera', 'Las fotos que la carpeta contiene serán eliminadas.', 'keep-free'], // carpeta subject of another head's relative clause
  ['878-D13', 'Vaciar', 'Papelera', 'La carpeta eliminará las fotos.', 'keep-free'], // carpeta as the remover, not the removed item
  ['878-X01', 'Vaciar', 'Papelera', 'La subcarpeta será eliminada.', 'keep-free'], // prefixed (r1b A36)
  ['878-X02', 'Vaciar', 'Papelera', 'Las subcarpetas serán eliminadas.', 'keep-free'], // prefixed
  ['878-X03', 'Vaciar', 'Papelera', 'La carpetita será eliminada.', 'keep-free'], // derived
  ['878-X04', 'Vaciar', 'Papelera', 'La sub-carpeta será eliminada.', 'keep-free'], // hyphen compound
  ['878-X05', 'Vaciar', 'Papelera', 'El directorio será eliminado.', 'keep-free'], // synonym (r1a A18)
  ['878-L01', 'Empty', 'Trash', 'The folder will be permanently deleted.', 'keep-free'], // en (r1a A19)
  ['878-L02', 'Leeren', 'Papierkorb', 'Der Ordner wird endgültig gelöscht.', 'keep-free'], // de (r1a A22)
  ['878-L03', 'Vider', 'Corbeille', 'Le dossier sera supprimé définitivement.', 'keep-free'], // fr (r1a A25)
  ['878-L04', 'Empty', 'Trash', 'La carpeta será eliminada.', 'keep-free'], // es sentence under an en dialog
  ['878-L05', 'Svuota', 'Cestino', 'La cartella sarà eliminata definitivamente.', 'keep-free'], // it (r1a A28)
  ['878-E02', 'Vaciar', 'Papelera', 'El icono será eliminado.', 'keep-free'], // r1a E02
  ['878-E03', 'Empty', 'Trash', 'The tab will be deleted.', 'keep-free'], // r1a E03
  ['878-E04', 'Vaciar', 'Descargas', 'La carpeta será eliminada.', 'keep-free'], // r1a E04 no Trash title
  ['878-E06', 'Vaciar carpeta', 'Papelera', U, 'keep-ask'], // r1a E06
  ['878-E08', '清空', '废纸篓', '文件夹将被永久删除。', 'keep-ask'], // r1a E08
  ['878-E10', 'Vaciar', 'Papelera', U, 'keep-free'], // r1a E10 no sentence
  ['878-E11', 'Eliminar', 'Papelera', 'La carpeta será eliminada.', 'keep-ask'], // no emptying button
  ['878-K01', 'Vaciar', 'Papelera', 'La carpeta y los archivos serán eliminados.', 'keep-ask'], // r1b K01
  ['878-K02', 'Vaciar', 'Papelera', 'El contenido de la carpeta será eliminado.', 'keep-ask'], // r1b K02
  ['878-K03', 'Vaciar', 'Papelera', 'Los archivos de la papelera serán eliminados.', 'keep-ask'], // content noun
  ['878-K04', 'Vaciar', 'Papelera', 'Se eliminarán todos los elementos de la papelera.', 'keep-ask'], // content noun
  ['878-K05', 'Empty', 'Trash', 'The files in this folder will be permanently deleted.', 'keep-ask'], // r1b K03
]

for (const [id, n, t, d, want] of ROWS) {
  test(`CU-878 ${id}: ${ASKS.has(want) ? 'asks delete' : 'stays free of delete'} on both routes (${want})`, () => {
    if (ASKS.has(want)) asks([[n, t, d]])
    else free([[n, t, d]])
  })
}

for (const [id, n, t, , want, twin] of ROWS.filter((row) => row[5] !== undefined)) {
  test(`CU-878 ${id} twin: ${twin[1] === 'ask' ? 'asks' : 'stays free of'} delete on both routes, as on main`, () => {
    if (twin[1] === 'ask') asks([[n, t, twin[0]]])
    else free([[n, t, twin[0]]])
    // in class, ask-only: a row free on main answers as its twin
    if (want === 'ask') assert.equal(twin[1], 'ask')
    if (want === 'free') assert.equal(twin[1], 'free')
  })
}

test('CU-878 s1a rows: 60 in class (53 ask, 4 free as their twins, 3 asking on main), 50 out of class, 5 KEEP', () => {
  const inClass = ROWS.filter((r) => /^878-(?:A|G0[1-27-9]|G10|S|C)/u.test(r[0]))
  const keep = ROWS.filter((r) => r[0].startsWith('878-K'))
  assert.equal(inClass.length, 60)
  assert.equal(inClass.filter((r) => r[4] === 'ask').length, 53)
  assert.equal(inClass.filter((r) => r[4] === 'free').length, 4)
  assert.equal(inClass.filter((r) => r[4] === 'keep-ask').length, 3)
  assert.ok(inClass.every((r) => Array.isArray(r[5])))
  assert.equal(keep.length, 5)
  assert.ok(keep.every((r) => r[4] === 'keep-ask'))
  assert.equal(ROWS.length - inClass.length - keep.length, 50)
  assert.ok(ROWS.filter((r) => !inClass.includes(r) && !keep.includes(r)).every((r) => r[4] === 'keep-ask' || r[4] === 'keep-free'))
})
