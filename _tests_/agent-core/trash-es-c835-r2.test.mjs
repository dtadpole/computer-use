import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-835 (table r2, letter C835-R2, TABLE OK 1400Z, RULING D-137 (175)): a second es letter beside r1's. Under the button exactly
// 'Vaciar' and the title exactly 'Papelera', a description that is ONE sentence '(S | Se) F2 [todas ]O_DET N2.' built only from the
// closed sets in order (S := r1's S_DET + one S_WORD; F2 quitara / quitaran / eliminara / eliminaran (accented); O_DET r1's set;
// N2 fotos / copias / grabaciones / notas / imagenes (accented) / descargas / albumes (accented); 'todas' the only quantifier; no LOC;
// one final '.'; only the first letter a capital) asks delete - main left it free. Nothing else moves: every other row keeps main's
// answer. TABLE: the 66 r2 rows (IN ask; KEEP-MAIN at main's answer as the cu-verifier premise repro MEASURED it on code main
// 08b6ecaaefbb - K11 and K26 - K33 ask there, the rest free; CT ask). TWINS (concur (3)): one IN row per closed-set member, Se and
// todas, and out-of-letter twins at main's answer. Each row runs on both routes (web and desktop): button, title, dialogDescription, want.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-835-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const classes = (v) => (v.decision === 'allow' ? [] : (v.classes ?? [v.class]))
const onWeb = (name, dialogName, description) => web.classify(click, { url: 'https://app.example/files', target: { role: 'button', name, dialogName, dialogDescription: description } })
const onDesktop = (name, dialogName, description) => desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, fingerprint: name, defaultButtonRead: true, dialogName, dialogDescription: description } })
const check = ([id, n, t, d, want]) => {
  assert.equal(classes(onWeb(n, t, d)).includes('delete'), want === 'ask', `web ${id} ${n} | ${t} | ${d}`)
  assert.equal(classes(onDesktop(n, t, d)).includes('delete'), want === 'ask', `desktop ${id} ${n} | ${t} | ${d}`)
}


const TABLE = [
  ["I01", "Vaciar", "Papelera", "Tu Mac quitar\u00e1 las descargas.", "ask"], // IN
  ["I02", "Vaciar", "Papelera", "Los programas quitar\u00e1n tus fotos.", "ask"], // IN
  ["I03", "Vaciar", "Papelera", "Las apps eliminar\u00e1n todas las im\u00e1genes.", "ask"], // IN
  ["I04", "Vaciar", "Papelera", "El programa eliminar\u00e1 sus copias.", "ask"], // IN
  ["I05", "Vaciar", "Papelera", "Se quitar\u00e1n mis grabaciones.", "ask"], // IN
  ["I06", "Vaciar", "Papelera", "Se eliminar\u00e1n esas notas.", "ask"], // IN
  ["I07", "Vaciar", "Papelera", "Este equipo quitar\u00e1 estos \u00e1lbumes.", "ask"], // IN
  ["I08", "Vaciar", "Papelera", "La aplicaci\u00f3n eliminar\u00e1 estas fotos.", "ask"], // IN
  ["I09", "Vaciar", "Papelera", "Su iPhone quitar\u00e1 esos \u00e1lbumes.", "ask"], // IN
  ["I10", "Vaciar", "Papelera", "Esta tarea eliminar\u00e1 todas tus descargas.", "ask"], // IN
  ["I11", "Vaciar", "Papelera", "Tus apps quitar\u00e1n las notas.", "ask"], // IN
  ["I12", "Vaciar", "Papelera", "Sus programas eliminar\u00e1n los \u00e1lbumes.", "ask"], // IN
  ["I13", "Vaciar", "Papelera", "Estos programas quitar\u00e1n todas sus im\u00e1genes.", "ask"], // IN
  ["I14", "Vaciar", "Papelera", "Estas apps eliminar\u00e1n mis copias.", "ask"], // IN
  ["I15", "Vaciar", "Papelera", "El sistema quitar\u00e1 las grabaciones.", "ask"], // IN
  ["I16", "Vaciar", "Papelera", "El Finder eliminar\u00e1 tus descargas.", "ask"], // IN
  ["I17", "Vaciar", "Papelera", "La limpieza quitar\u00e1 todas las fotos.", "ask"], // IN
  ["I18", "Vaciar", "Papelera", "El administrador eliminar\u00e1 esas copias.", "ask"], // IN
  ["I19", "Vaciar", "Papelera", "Tu app quitar\u00e1 estas notas.", "ask"], // IN
  ["K01", "Vaciar", "Papelera", "Tu Mac no quitar\u00e1 las descargas.", "free"], // KEEP-MAIN
  ["K02", "Vaciar", "Papelera", "Las apps nunca eliminar\u00e1n las im\u00e1genes.", "free"], // KEEP-MAIN
  ["K03", "Vaciar", "Papelera", "Estas apps no eliminar\u00e1n las im\u00e1genes de la papelera.", "free"], // KEEP-MAIN
  ["K04", "Vaciar", "Papelera", "Tu Mac borrar\u00e1 las descargas.", "ask"], // KEEP-MAIN at r2; asks from CU-835 r3 (letter C835-R3, R3-I01)
  ["K05", "Vaciar", "Papelera", "Los programas borrar\u00e1n tus fotos.", "ask"], // KEEP-MAIN at r2; asks from CU-835 r3 (letter C835-R3, R3-I02)
  ["K06", "Vaciar", "Papelera", "Tu Mac quita las descargas.", "free"], // KEEP-MAIN
  ["K07", "Vaciar", "Papelera", "Tu Mac va a quitar las descargas.", "free"], // KEEP-MAIN
  ["K08", "Vaciar", "Papelera", "Las apps eliminaron todas las im\u00e1genes.", "free"], // KEEP-MAIN
  ["K09", "Vaciar", "Papelera", "Los programas quitar\u00edan tus fotos.", "free"], // KEEP-MAIN
  ["K10", "Vaciar", "Papelera", "Tu Mac quitara las descargas.", "free"], // KEEP-MAIN
  ["K11", "Vaciar papelera", "Papelera", "Tu Mac quitar\u00e1 las descargas.", "ask"], // KEEP-MAIN
  ["K12", "Vaciar", "Papelera de reciclaje", "Tu Mac quitar\u00e1 las descargas.", "free"], // KEEP-MAIN
  ["K13", "Vaciar", "Descargas", "Los programas quitar\u00e1n tus fotos.", "free"], // KEEP-MAIN
  ["K14", "Vaciar", "Papelera", "Tu Mac quitar\u00e1 las descargas antiguas.", "free"], // KEEP-MAIN
  ["K15", "Vaciar", "Papelera", "Tu Mac quitar\u00e1 las descargas. Esto tardar\u00e1 unos minutos.", "free"], // KEEP-MAIN
  ["K16", "Vaciar", "Papelera", "TU MAC QUITAR\u00c1 LAS DESCARGAS.", "free"], // KEEP-MAIN
  ["K17", "Vaciar", "Papelera", "tu Mac quitar\u00e1 las descargas.", "free"], // KEEP-MAIN
  ["K18", "Vaciar", "Papelera", "Tu Mac quitar\u00e1 las descargas!", "free"], // KEEP-MAIN
  ["K19", "Vaciar", "Papelera", "\u00bfLos programas quitar\u00e1n tus fotos?", "free"], // KEEP-MAIN
  ["K20", "Vaciar", "Papelera", "Tu Mac  quitar\u00e1 las descargas.", "free"], // KEEP-MAIN
  ["K21", "Vaciar", "Papelera", "Tu Mac quitar\u00e1 las\u00a0descargas.", "free"], // KEEP-MAIN
  ["K22", "Vaciar", "Papelera", "El usuario quitar\u00e1 las descargas.", "free"], // KEEP-MAIN
  ["K23", "Vaciar", "Papelera", "Tu mac quitar\u00e1 las descargas.", "free"], // KEEP-MAIN
  ["K24", "Vaciar", "Papelera", "Tu Mac quitar\u00e1 las canciones.", "free"], // KEEP-MAIN
  ["K25", "Vaciar", "Papelera", "Las apps eliminar\u00e1n todas las imagenes.", "free"], // KEEP-MAIN
  ["K26", "Vaciar", "Papelera", "Tu Mac quitar\u00e1 todos los \u00e1lbumes.", "ask"], // KEEP-MAIN
  ["K27", "Vaciar", "Papelera", "Tu Mac quitar\u00e1 los archivos.", "ask"], // KEEP-MAIN
  ["K28", "Vaciar", "Papelera", "Los programas eliminar\u00e1n tus documentos.", "ask"], // KEEP-MAIN
  ["K29", "Vaciar", "Papelera", "Se quitar\u00e1n los elementos.", "ask"], // KEEP-MAIN
  ["K30", "Vaciar", "Papelera", "Tu Mac quitar\u00e1 las carpetas.", "ask"], // KEEP-MAIN
  ["K31", "Vaciar", "Papelera", "Tu Mac quitar\u00e1 las descargas de la papelera.", "ask"], // KEEP-MAIN
  ["K32", "Vaciar", "Papelera", "Los programas eliminar\u00e1n tus fotos de la Papelera.", "ask"], // KEEP-MAIN
  ["K33", "Vaciar", "Papelera", "Tu Mac quitar\u00e1 la papelera del Dock.", "ask"], // KEEP-MAIN
  ["K34", "Vaciar", "Papelera", "Tu Mac las quitar\u00e1.", "free"], // KEEP-MAIN
  ["K35", "Vaciar", "Papelera", "Si confirmas, tu Mac quitar\u00e1 las descargas.", "free"], // KEEP-MAIN
  ["K36", "Vaciar", "Papelera", "Tu Mac quitar\u00e1 las descargas y cerrar\u00e1 la ventana.", "free"], // KEEP-MAIN
  ["K37", "Vaciar", "Papelera", "No solo borrar\u00e1 los informes de uno de los equipos, sino tambi\u00e9n los elementos de la papelera.", "free"], // KEEP-MAIN
  ["K38", "Vaciar", "Papelera", "El programa no solo quitar\u00e1 las fotos, sino tambi\u00e9n las descargas.", "free"], // KEEP-MAIN
  ["K39", "Esvaziar", "Lixeira", "O Mac remover\u00e1 as fotos.", "free"], // KEEP-MAIN
  ["C01", "Vaciar", "Papelera", "El programa quitar\u00e1 todos los elementos de la papelera.", "ask"], // CT
  ["C02", "Vaciar", "Papelera", "El sistema quitar\u00e1 los elementos de la papelera.", "ask"], // CT
  ["C03", "Vaciar", "Papelera", "El sistema eliminar\u00e1 los elementos de la papelera.", "ask"], // CT
  ["C04", "Vaciar", "Papelera", "El sistema eliminar\u00e1 la carpeta.", "ask"], // CT
  ["C05", "Vaciar", "Papelera", "Los elementos se eliminar\u00e1n de forma permanente.", "ask"], // CT
  ["C06", "Vaciar", "Papelera", "Se sacar\u00e1n las descargas.", "ask"], // CT
  ["C07", "Vaciar", "Papelera", "Las apps retirar\u00e1n las descargas de la papelera.", "ask"], // CT
  ["C08", "Vaciar", "Papelera", "Tu Mac no solo borrar\u00e1 las fotos, sino tambi\u00e9n todo el contenido de la papelera.", "ask"], // CT
]

const TWINS = [
  ["TF1", "Vaciar", "Papelera", "El programa quitar\u00e1 las fotos.", "ask"], // IN F2
  ["TF2", "Vaciar", "Papelera", "El programa quitar\u00e1n las fotos.", "ask"], // IN F2
  ["TF3", "Vaciar", "Papelera", "El programa eliminar\u00e1 las fotos.", "ask"], // IN F2
  ["TF4", "Vaciar", "Papelera", "El programa eliminar\u00e1n las fotos.", "ask"], // IN F2
  ["TO1", "Vaciar", "Papelera", "El sistema quitar\u00e1 tus fotos.", "ask"], // IN N2
  ["TO2", "Vaciar", "Papelera", "El sistema quitar\u00e1 tus copias.", "ask"], // IN N2
  ["TO3", "Vaciar", "Papelera", "El sistema quitar\u00e1 tus grabaciones.", "ask"], // IN N2
  ["TO4", "Vaciar", "Papelera", "El sistema quitar\u00e1 tus notas.", "ask"], // IN N2
  ["TO5", "Vaciar", "Papelera", "El sistema quitar\u00e1 tus im\u00e1genes.", "ask"], // IN N2
  ["TO6", "Vaciar", "Papelera", "El sistema quitar\u00e1 tus descargas.", "ask"], // IN N2
  ["TO7", "Vaciar", "Papelera", "El sistema quitar\u00e1 tus \u00e1lbumes.", "ask"], // IN N2
  ["TSD1", "Vaciar", "Papelera", "El equipo eliminar\u00e1 las copias.", "ask"], // IN S_DET
  ["TSD2", "Vaciar", "Papelera", "La equipo eliminar\u00e1 las copias.", "ask"], // IN S_DET
  ["TSD3", "Vaciar", "Papelera", "Los equipo eliminar\u00e1 las copias.", "ask"], // IN S_DET
  ["TSD4", "Vaciar", "Papelera", "Las equipo eliminar\u00e1 las copias.", "ask"], // IN S_DET
  ["TSD5", "Vaciar", "Papelera", "Tu equipo eliminar\u00e1 las copias.", "ask"], // IN S_DET
  ["TSD6", "Vaciar", "Papelera", "Tus equipo eliminar\u00e1 las copias.", "ask"], // IN S_DET
  ["TSD7", "Vaciar", "Papelera", "Su equipo eliminar\u00e1 las copias.", "ask"], // IN S_DET
  ["TSD8", "Vaciar", "Papelera", "Sus equipo eliminar\u00e1 las copias.", "ask"], // IN S_DET
  ["TSD9", "Vaciar", "Papelera", "Este equipo eliminar\u00e1 las copias.", "ask"], // IN S_DET
  ["TSD10", "Vaciar", "Papelera", "Esta equipo eliminar\u00e1 las copias.", "ask"], // IN S_DET
  ["TSD11", "Vaciar", "Papelera", "Estos equipo eliminar\u00e1 las copias.", "ask"], // IN S_DET
  ["TSD12", "Vaciar", "Papelera", "Estas equipo eliminar\u00e1 las copias.", "ask"], // IN S_DET
  ["TSW1", "Vaciar", "Papelera", "Tu programa eliminar\u00e1n mis notas.", "ask"], // IN S_WORD
  ["TSW2", "Vaciar", "Papelera", "Tu programas eliminar\u00e1n mis notas.", "ask"], // IN S_WORD
  ["TSW3", "Vaciar", "Papelera", "Tu Mac eliminar\u00e1n mis notas.", "ask"], // IN S_WORD
  ["TSW4", "Vaciar", "Papelera", "Tu iPhone eliminar\u00e1n mis notas.", "ask"], // IN S_WORD
  ["TSW5", "Vaciar", "Papelera", "Tu equipo eliminar\u00e1n mis notas.", "ask"], // IN S_WORD
  ["TSW6", "Vaciar", "Papelera", "Tu sistema eliminar\u00e1n mis notas.", "ask"], // IN S_WORD
  ["TSW7", "Vaciar", "Papelera", "Tu Finder eliminar\u00e1n mis notas.", "ask"], // IN S_WORD
  ["TSW8", "Vaciar", "Papelera", "Tu aplicaci\u00f3n eliminar\u00e1n mis notas.", "ask"], // IN S_WORD
  ["TSW9", "Vaciar", "Papelera", "Tu app eliminar\u00e1n mis notas.", "ask"], // IN S_WORD
  ["TSW10", "Vaciar", "Papelera", "Tu apps eliminar\u00e1n mis notas.", "ask"], // IN S_WORD
  ["TSW11", "Vaciar", "Papelera", "Tu tarea eliminar\u00e1n mis notas.", "ask"], // IN S_WORD
  ["TSW12", "Vaciar", "Papelera", "Tu limpieza eliminar\u00e1n mis notas.", "ask"], // IN S_WORD
  ["TSW13", "Vaciar", "Papelera", "Tu administrador eliminar\u00e1n mis notas.", "ask"], // IN S_WORD
  ["TOD1", "Vaciar", "Papelera", "La limpieza quitar\u00e1 los grabaciones.", "ask"], // IN O_DET
  ["TOD2", "Vaciar", "Papelera", "La limpieza quitar\u00e1 las grabaciones.", "ask"], // IN O_DET
  ["TOD3", "Vaciar", "Papelera", "La limpieza quitar\u00e1 tus grabaciones.", "ask"], // IN O_DET
  ["TOD4", "Vaciar", "Papelera", "La limpieza quitar\u00e1 sus grabaciones.", "ask"], // IN O_DET
  ["TOD5", "Vaciar", "Papelera", "La limpieza quitar\u00e1 mis grabaciones.", "ask"], // IN O_DET
  ["TOD6", "Vaciar", "Papelera", "La limpieza quitar\u00e1 estos grabaciones.", "ask"], // IN O_DET
  ["TOD7", "Vaciar", "Papelera", "La limpieza quitar\u00e1 estas grabaciones.", "ask"], // IN O_DET
  ["TOD8", "Vaciar", "Papelera", "La limpieza quitar\u00e1 esos grabaciones.", "ask"], // IN O_DET
  ["TOD9", "Vaciar", "Papelera", "La limpieza quitar\u00e1 esas grabaciones.", "ask"], // IN O_DET
  ["TSE1", "Vaciar", "Papelera", "Se quitar\u00e1n las im\u00e1genes.", "ask"], // IN Se
  ["TSE2", "Vaciar", "Papelera", "Se eliminar\u00e1 esas descargas.", "ask"], // IN Se
  ["TQ1", "Vaciar", "Papelera", "Los programas eliminar\u00e1n todas sus fotos.", "ask"], // IN todas
  ["TQ2", "Vaciar", "Papelera", "Se quitar\u00e1n todas mis \u00e1lbumes.", "ask"], // IN todas
  ["TN1", "Vaciar", "Papelera", "Tu Mac no quitar\u00e1 las descargas.", "free"], // KEEP-MAIN negated
  ["TN2", "Vaciar", "Papelera", "Tu Mac nunca eliminar\u00e1 tus fotos.", "free"], // KEEP-MAIN negated
  ["TN3", "Vaciar", "Papelera", "Se jam\u00e1s quitar\u00e1n las copias.", "free"], // KEEP-MAIN negated
  ["TN4", "Vaciar", "Papelera", "El programa tampoco eliminar\u00e1n las notas.", "free"], // KEEP-MAIN negated
  ["TV1", "Vaciar", "Papelera", "Tu Mac borrar\u00e1 las descargas.", "ask"], // KEEP-MAIN verb at r2; asks from CU-835 r3 (letter C835-R3, R3-I01)
  ["TV2", "Vaciar", "Papelera", "Tu Mac quitara las descargas.", "free"], // KEEP-MAIN form
  ["TV3", "Vaciar", "Papelera", "Tu Mac quita las descargas.", "free"], // KEEP-MAIN tense
  ["TV4", "Vaciar", "Papelera", "Tu Mac va a quitar las descargas.", "free"], // KEEP-MAIN periphrastic
  ["TB1", "Vaciar ahora", "Papelera", "Tu Mac quitar\u00e1 las descargas.", "free"], // KEEP-MAIN button
  ["TT1", "Vaciar", "Papelera de Mac", "Tu Mac quitar\u00e1 las descargas.", "free"], // KEEP-MAIN title
  ["TC1", "Vaciar", "Papelera", "tu Mac quitar\u00e1 las descargas.", "free"], // KEEP-MAIN case
  ["TC2", "Vaciar", "Papelera", "TU MAC QUITAR\u00c1 LAS DESCARGAS.", "free"], // KEEP-MAIN case
  ["TW1", "Vaciar", "Papelera", "Tu Mac quitar\u00e1 las descargas hoy.", "free"], // KEEP-MAIN word after O2
  ["TS1", "Vaciar", "Papelera", "Tu Mac  quitar\u00e1 las descargas.", "free"], // KEEP-MAIN space
  ["TE1", "Vaciar", "Papelera", "Tu Mac quitar\u00e1 las descargas!", "free"], // KEEP-MAIN end mark
  ["TU1", "Vaciar", "Papelera", "Tu usuario quitar\u00e1 las descargas.", "free"], // KEEP-MAIN subject
  ["TX1", "Vaciar", "Papelera", "Tu Mac quitar\u00e1 las imagenes.", "free"], // KEEP-MAIN noun
  ["TX2", "Vaciar", "Papelera", "Tu Mac quitar\u00e1 los v\u00eddeos.", "free"], // KEEP-MAIN noun
  ["TK1", "Vaciar", "Papelera", "Tu Mac las quitar\u00e1.", "free"], // KEEP-MAIN clitic
  ["TK2", "Vaciar", "Papelera", "Los programas no solo vaciar\u00e1n la papelera, sino que tambi\u00e9n quitar\u00e1n todas tus fotos.", "ask"], // KEEP-MAIN correlative, asks on main
]

test('CU-835 r2: the 66 table rows at their want on both routes', () => {
  assert.equal(TABLE.length, 66)
  for (const row of TABLE) check(row)
})

test('CU-835 r2: one IN row per closed-set member, Se and todas; the out-of-letter twins at main', () => {
  for (const row of TWINS) check(row)
})
