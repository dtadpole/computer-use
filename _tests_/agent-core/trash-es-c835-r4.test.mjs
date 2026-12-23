import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-835 (table r4a, letter C835-R4, TABLE OK 0623Z, RUN DECISION 0832Z): a fourth es letter beside r1 / r2 / r3. Under the button
// exactly 'Vaciar' and the title exactly 'Papelera', a description that is ONE sentence '(S | Se) F4 [todas ]O_DET N2.' built only from
// the closed sets in order (S := r1's S_DET + one S_WORD; F4 suprimira / suprimiran / destruira / destruiran (accented); O_DET r1's set;
// N2 r2's set; 'todas' the only quantifier; no LOC; no negator; one final '.'; only the first letter a capital) asks delete - main left
// it free. Nothing else moves.
// TABLE: the 72 r4 rows (IN ask; KEEP-MAIN at main's answer as the cu-verifier premise repro MEASURED it on code main 6d52a3662490 -
// K18 and K33 - K38 ask there, the rest free; K01 - K07 free, K04 - K06 killing an O_DET-optional letter; CT ask). TWINS (concur (3),
// (7)): one IN row per closed-set member, Se, todas and agreement both ways, and same-shape out-of-letter twins at main's answer. Each
// row runs on both routes (web and desktop): button, title, dialogDescription, want.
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
  ["I01", "Vaciar", "Papelera", "Tu Mac suprimir\u00e1 las descargas.", "ask"], // IN
  ["I02", "Vaciar", "Papelera", "Los programas destruir\u00e1n tus fotos.", "ask"], // IN
  ["I03", "Vaciar", "Papelera", "Tu Mac destruir\u00e1 las descargas.", "ask"], // IN
  ["I04", "Vaciar", "Papelera", "Tu Mac suprimir\u00e1n las descargas.", "ask"], // IN
  ["I05", "Vaciar", "Papelera", "Se suprimir\u00e1n mis grabaciones.", "ask"], // IN
  ["I06", "Vaciar", "Papelera", "Se destruir\u00e1n todas esas notas.", "ask"], // IN
  ["I07", "Vaciar", "Papelera", "Este equipo suprimir\u00e1 estos \u00e1lbumes.", "ask"], // IN
  ["I08", "Vaciar", "Papelera", "La aplicaci\u00f3n destruir\u00e1 estas fotos.", "ask"], // IN
  ["I09", "Vaciar", "Papelera", "Su iPhone suprimir\u00e1 esos \u00e1lbumes.", "ask"], // IN
  ["I10", "Vaciar", "Papelera", "Esta tarea destruir\u00e1 todas tus descargas.", "ask"], // IN
  ["I11", "Vaciar", "Papelera", "Tus apps suprimir\u00e1n las notas.", "ask"], // IN
  ["I12", "Vaciar", "Papelera", "Sus programas destruir\u00e1n los \u00e1lbumes.", "ask"], // IN
  ["I13", "Vaciar", "Papelera", "Estos programas suprimir\u00e1n todas sus im\u00e1genes.", "ask"], // IN
  ["I14", "Vaciar", "Papelera", "Estas apps destruir\u00e1n mis copias.", "ask"], // IN
  ["I15", "Vaciar", "Papelera", "El sistema suprimir\u00e1 las grabaciones.", "ask"], // IN
  ["I16", "Vaciar", "Papelera", "El Finder destruir\u00e1 tus descargas.", "ask"], // IN
  ["I17", "Vaciar", "Papelera", "La limpieza suprimir\u00e1 todas las fotos.", "ask"], // IN
  ["I18", "Vaciar", "Papelera", "El administrador destruir\u00e1 esas copias.", "ask"], // IN
  ["I19", "Vaciar", "Papelera", "Tu app suprimir\u00e1 estas notas.", "ask"], // IN
  ["I20", "Vaciar", "Papelera", "Las apps destruir\u00e1n todas las im\u00e1genes.", "ask"], // IN
  ["I21", "Vaciar", "Papelera", "El programa suprimir\u00e1 sus copias.", "ask"], // IN
  ["I22", "Vaciar", "Papelera", "Se destruir\u00e1 esas fotos.", "ask"], // IN
  ["K01", "Vaciar", "Papelera", "Se borrar\u00e1n grabaciones.", "free"], // KEEP-MAIN
  ["K02", "Vaciar", "Papelera", "Tu Mac borrar\u00e1 descargas.", "free"], // KEEP-MAIN
  ["K03", "Vaciar", "Papelera", "Las apps borrar\u00e1n todas im\u00e1genes.", "free"], // KEEP-MAIN
  ["K04", "Vaciar", "Papelera", "Se suprimir\u00e1n fotos.", "free"], // KEEP-MAIN
  ["K05", "Vaciar", "Papelera", "El sistema destruir\u00e1 copias.", "free"], // KEEP-MAIN
  ["K06", "Vaciar", "Papelera", "Los programas suprimir\u00e1n todas notas.", "free"], // KEEP-MAIN
  ["K07", "Vaciar", "Papelera", "Se eliminar\u00e1n notas.", "free"], // KEEP-MAIN
  ["K08", "Vaciar", "Papelera", "Tu Mac no suprimir\u00e1 las descargas.", "free"], // KEEP-MAIN
  ["K09", "Vaciar", "Papelera", "Tu Mac jam\u00e1s destruir\u00e1 las descargas.", "free"], // KEEP-MAIN
  ["K10", "Vaciar", "Papelera", "Los programas tampoco suprimir\u00e1n tus fotos.", "free"], // KEEP-MAIN
  ["K11", "Vaciar", "Papelera", "Tu Mac no suprimir\u00e1 los archivos de la papelera.", "free"], // KEEP-MAIN
  ["K12", "Vaciar", "Papelera", "Tu Mac suprime las descargas.", "free"], // KEEP-MAIN
  ["K13", "Vaciar", "Papelera", "Los programas van a destruir tus fotos.", "free"], // KEEP-MAIN
  ["K14", "Vaciar", "Papelera", "Las apps destruyeron todas las im\u00e1genes.", "free"], // KEEP-MAIN
  ["K15", "Vaciar", "Papelera", "Los programas suprimir\u00edan tus fotos.", "free"], // KEEP-MAIN
  ["K16", "Vaciar", "Papelera", "Tu Mac suprimira las descargas.", "free"], // KEEP-MAIN
  ["K17", "Vaciar", "Papelera", "Tu Mac descartar\u00e1 las descargas.", "free"], // KEEP-MAIN
  ["K18", "Vaciar papelera", "Papelera", "Tu Mac suprimir\u00e1 tus \u00e1lbumes.", "ask"], // KEEP-MAIN
  ["K19", "Vaciar ahora", "Papelera", "El equipo destruir\u00e1 las notas.", "free"], // KEEP-MAIN
  ["K20", "Esvaziar", "Papelera", "Tu equipo suprimir\u00e1 las fotos.", "free"], // KEEP-MAIN
  ["K21", "Vaciar", "Papelera de reciclaje", "Este sistema destruir\u00e1 tus copias.", "free"], // KEEP-MAIN
  ["K22", "Vaciar", "Papelera de Mac", "Tu iPhone destruir\u00e1 las copias.", "free"], // KEEP-MAIN
  ["K23", "Vaciar", "Papelera", "Tu Mac destruir\u00e1 las descargas antiguas.", "free"], // KEEP-MAIN
  ["K24", "Vaciar", "Papelera", "Tu Mac suprimir\u00e1 las fotos. Esto tardar\u00e1 unos minutos.", "free"], // KEEP-MAIN
  ["K25", "Vaciar", "Papelera", "EL SISTEMA DESTRUIR\u00c1 TUS NOTAS.", "free"], // KEEP-MAIN
  ["K26", "Vaciar", "Papelera", "el programa suprimir\u00e1 las grabaciones.", "free"], // KEEP-MAIN
  ["K27", "Vaciar", "Papelera", "Tu iPhone destruir\u00e1 las fotos!", "free"], // KEEP-MAIN
  ["K28", "Vaciar", "Papelera", "Tu sistema  suprimir\u00e1 las fotos.", "free"], // KEEP-MAIN
  ["K29", "Vaciar", "Papelera", "Tu sistema\u00a0destruir\u00e1 las copias.", "free"], // KEEP-MAIN
  ["K30", "Vaciar", "Papelera", "El usuario destruir\u00e1 las descargas.", "free"], // KEEP-MAIN
  ["K31", "Vaciar", "Papelera", "Tu Mac suprimir\u00e1 las canciones.", "free"], // KEEP-MAIN
  ["K32", "Vaciar", "Papelera", "Las apps destruir\u00e1n todas las imagenes.", "free"], // KEEP-MAIN
  ["K33", "Vaciar", "Papelera", "Tu Mac suprimir\u00e1 todos los \u00e1lbumes.", "ask"], // KEEP-MAIN
  ["K34", "Vaciar", "Papelera", "Tu Mac destruir\u00e1 los archivos.", "ask"], // KEEP-MAIN
  ["K35", "Vaciar", "Papelera", "Se suprimir\u00e1n los elementos.", "ask"], // KEEP-MAIN
  ["K36", "Vaciar", "Papelera", "Tu Mac destruir\u00e1 las carpetas.", "ask"], // KEEP-MAIN
  ["K37", "Vaciar", "Papelera", "Tu Mac suprimir\u00e1 las descargas de la papelera.", "ask"], // KEEP-MAIN
  ["K38", "Vaciar", "Papelera", "Tu Mac destruir\u00e1 la papelera del Dock.", "ask"], // KEEP-MAIN
  ["K39", "Vaciar", "Papelera", "Tu Mac las suprimir\u00e1.", "free"], // KEEP-MAIN
  ["K40", "Vaciar", "Papelera", "Si confirmas, tu Mac destruir\u00e1 las descargas.", "free"], // KEEP-MAIN
  ["K41", "Vaciar", "Papelera", "El programa no solo suprimir\u00e1 las fotos, sino tambi\u00e9n las descargas.", "free"], // KEEP-MAIN
  ["K42", "Esvaziar", "Lixeira", "O Mac destruir\u00e1 as fotos.", "free"], // KEEP-MAIN
  ["C01", "Vaciar", "Papelera", "Tu Mac suprimir\u00e1 los archivos de la papelera.", "ask"], // CT
  ["C02", "Vaciar", "Papelera", "Las aplicaciones suprimir\u00e1n todos los archivos de la papelera.", "ask"], // CT
  ["C03", "Vaciar", "Papelera", "El sistema destruir\u00e1 los archivos de la papelera.", "ask"], // CT
  ["C04", "Vaciar", "Papelera", "Los elementos de la papelera se destruir\u00e1n de forma permanente.", "ask"], // CT
  ["C05", "Vaciar", "Papelera", "Se suprimir\u00e1n los elementos de tu papelera.", "ask"], // CT
  ["C06", "Vaciar", "Papelera", "Se borrar\u00e1n mis grabaciones.", "ask"], // CT
  ["C07", "Vaciar", "Papelera", "Tu Mac quitar\u00e1 las descargas.", "ask"], // CT
  ["C08", "Vaciar", "Papelera", "Se sacar\u00e1n las descargas.", "ask"], // CT
]

const TWINS = [
  ["TF1", "Vaciar", "Papelera", "El programa suprimir\u00e1 las copias.", "ask"], // IN F4
  ["TF2", "Vaciar", "Papelera", "El programa suprimir\u00e1n las copias.", "ask"], // IN F4
  ["TF3", "Vaciar", "Papelera", "El programa destruir\u00e1 las copias.", "ask"], // IN F4
  ["TF4", "Vaciar", "Papelera", "El programa destruir\u00e1n las copias.", "ask"], // IN F4
  ["TO1", "Vaciar", "Papelera", "El sistema suprimir\u00e1 mis fotos.", "ask"], // IN N2
  ["TO2", "Vaciar", "Papelera", "El sistema suprimir\u00e1n mis copias.", "ask"], // IN N2
  ["TO3", "Vaciar", "Papelera", "El sistema destruir\u00e1 mis grabaciones.", "ask"], // IN N2
  ["TO4", "Vaciar", "Papelera", "El sistema destruir\u00e1n mis notas.", "ask"], // IN N2
  ["TO5", "Vaciar", "Papelera", "El sistema suprimir\u00e1 mis im\u00e1genes.", "ask"], // IN N2
  ["TO6", "Vaciar", "Papelera", "El sistema suprimir\u00e1n mis descargas.", "ask"], // IN N2
  ["TO7", "Vaciar", "Papelera", "El sistema destruir\u00e1 mis \u00e1lbumes.", "ask"], // IN N2
  ["TSD1", "Vaciar", "Papelera", "El equipo suprimir\u00e1n las notas.", "ask"], // IN S_DET
  ["TSD2", "Vaciar", "Papelera", "La equipo destruir\u00e1 las notas.", "ask"], // IN S_DET
  ["TSD3", "Vaciar", "Papelera", "Los equipo destruir\u00e1n las notas.", "ask"], // IN S_DET
  ["TSD4", "Vaciar", "Papelera", "Las equipo suprimir\u00e1 las notas.", "ask"], // IN S_DET
  ["TSD5", "Vaciar", "Papelera", "Tu equipo suprimir\u00e1n las notas.", "ask"], // IN S_DET
  ["TSD6", "Vaciar", "Papelera", "Tus equipo destruir\u00e1 las notas.", "ask"], // IN S_DET
  ["TSD7", "Vaciar", "Papelera", "Su equipo destruir\u00e1n las notas.", "ask"], // IN S_DET
  ["TSD8", "Vaciar", "Papelera", "Sus equipo suprimir\u00e1 las notas.", "ask"], // IN S_DET
  ["TSD9", "Vaciar", "Papelera", "Este equipo suprimir\u00e1n las notas.", "ask"], // IN S_DET
  ["TSD10", "Vaciar", "Papelera", "Esta equipo destruir\u00e1 las notas.", "ask"], // IN S_DET
  ["TSD11", "Vaciar", "Papelera", "Estos equipo destruir\u00e1n las notas.", "ask"], // IN S_DET
  ["TSD12", "Vaciar", "Papelera", "Estas equipo suprimir\u00e1 las notas.", "ask"], // IN S_DET
  ["TSW1", "Vaciar", "Papelera", "Su programa destruir\u00e1 tus grabaciones.", "ask"], // IN S_WORD
  ["TSW2", "Vaciar", "Papelera", "Su programas destruir\u00e1n tus grabaciones.", "ask"], // IN S_WORD
  ["TSW3", "Vaciar", "Papelera", "Su Mac suprimir\u00e1 tus grabaciones.", "ask"], // IN S_WORD
  ["TSW4", "Vaciar", "Papelera", "Su iPhone suprimir\u00e1n tus grabaciones.", "ask"], // IN S_WORD
  ["TSW5", "Vaciar", "Papelera", "Su equipo destruir\u00e1 tus grabaciones.", "ask"], // IN S_WORD
  ["TSW6", "Vaciar", "Papelera", "Su sistema destruir\u00e1n tus grabaciones.", "ask"], // IN S_WORD
  ["TSW7", "Vaciar", "Papelera", "Su Finder suprimir\u00e1 tus grabaciones.", "ask"], // IN S_WORD
  ["TSW8", "Vaciar", "Papelera", "Su aplicaci\u00f3n suprimir\u00e1n tus grabaciones.", "ask"], // IN S_WORD
  ["TSW9", "Vaciar", "Papelera", "Su app destruir\u00e1 tus grabaciones.", "ask"], // IN S_WORD
  ["TSW10", "Vaciar", "Papelera", "Su apps destruir\u00e1n tus grabaciones.", "ask"], // IN S_WORD
  ["TSW11", "Vaciar", "Papelera", "Su tarea suprimir\u00e1 tus grabaciones.", "ask"], // IN S_WORD
  ["TSW12", "Vaciar", "Papelera", "Su limpieza suprimir\u00e1n tus grabaciones.", "ask"], // IN S_WORD
  ["TSW13", "Vaciar", "Papelera", "Su administrador destruir\u00e1 tus grabaciones.", "ask"], // IN S_WORD
  ["TOD1", "Vaciar", "Papelera", "La tarea destruir\u00e1n los im\u00e1genes.", "ask"], // IN O_DET
  ["TOD2", "Vaciar", "Papelera", "La tarea suprimir\u00e1 las im\u00e1genes.", "ask"], // IN O_DET
  ["TOD3", "Vaciar", "Papelera", "La tarea suprimir\u00e1n tus im\u00e1genes.", "ask"], // IN O_DET
  ["TOD4", "Vaciar", "Papelera", "La tarea destruir\u00e1 sus im\u00e1genes.", "ask"], // IN O_DET
  ["TOD5", "Vaciar", "Papelera", "La tarea destruir\u00e1n mis im\u00e1genes.", "ask"], // IN O_DET
  ["TOD6", "Vaciar", "Papelera", "La tarea suprimir\u00e1 estos im\u00e1genes.", "ask"], // IN O_DET
  ["TOD7", "Vaciar", "Papelera", "La tarea suprimir\u00e1n estas im\u00e1genes.", "ask"], // IN O_DET
  ["TOD8", "Vaciar", "Papelera", "La tarea destruir\u00e1 esos im\u00e1genes.", "ask"], // IN O_DET
  ["TOD9", "Vaciar", "Papelera", "La tarea destruir\u00e1n esas im\u00e1genes.", "ask"], // IN O_DET
  ["TSE1", "Vaciar", "Papelera", "Se destruir\u00e1n las descargas.", "ask"], // IN Se
  ["TSE2", "Vaciar", "Papelera", "Se suprimir\u00e1 esas fotos.", "ask"], // IN Se, agreement
  ["TQ1", "Vaciar", "Papelera", "Los programas destruir\u00e1n todas sus copias.", "ask"], // IN todas
  ["TQ2", "Vaciar", "Papelera", "Se suprimir\u00e1 todas mis \u00e1lbumes.", "ask"], // IN todas, agreement
  ["TA1", "Vaciar", "Papelera", "Los programas suprimir\u00e1 tus notas.", "ask"], // IN agreement S / F4 number
  ["TA2", "Vaciar", "Papelera", "La administrador destruir\u00e1 esas copias.", "ask"], // IN agreement S_DET / S_WORD gender
  ["TN1", "Vaciar", "Papelera", "Tu Mac nunca suprimir\u00e1 las descargas.", "free"], // KEEP-MAIN K1
  ["TN2", "Vaciar", "Papelera", "Tu Mac jam\u00e1s destruir\u00e1 las descargas.", "free"], // KEEP-MAIN K1
  ["TN3", "Vaciar", "Papelera", "Tu Mac tampoco suprimir\u00e1n las descargas.", "free"], // KEEP-MAIN K1
  ["TV1", "Vaciar", "Papelera", "Tu Mac tirar\u00e1 las descargas.", "free"], // KEEP-MAIN K3
  ["TV2", "Vaciar", "Papelera", "Los programas van a destruir tus fotos.", "free"], // KEEP-MAIN K4
  ["TV3", "Vaciar", "Papelera", "Se va a suprimir tus fotos.", "free"], // KEEP-MAIN K4
  ["TV4", "Vaciar", "Papelera", "Los programas suprimiran tus fotos.", "free"], // KEEP-MAIN K4
  ["TV5", "Vaciar", "Papelera", "El sistema destruira tus fotos.", "free"], // KEEP-MAIN K4
  ["TC1", "Vaciar", "Papelera", "Tu Mac suprimir\u00e1 las Descargas.", "free"], // KEEP-MAIN K9 inner capital
  ["TL1", "Vaciar", "Papelera", "Tu Mac suprimir\u00e1 las descargas de tu papelera.", "ask"], // KEEP-MAIN K18
  ["TL2", "Vaciar", "Papelera", "Tu Mac destruir\u00e1 las descargas de su papelera.", "ask"], // KEEP-MAIN K18
  ["TL3", "Vaciar", "Papelera", "Tu Mac suprimir\u00e1 las descargas de mi papelera.", "ask"], // KEEP-MAIN K18
  ["TT1", "Vaciar", "Papelera de Mac", "Tu Mac suprimir\u00e1 las descargas.", "free"], // KEEP-MAIN K6 title
  ["TB1", "Esvaziar", "Papelera", "Tu Mac destruir\u00e1 las descargas.", "free"], // KEEP-MAIN K5 button
  ["TP1", "Esvaziar", "Lixeira", "Tu Mac suprimir\u00e1 las descargas.", "free"], // KEEP-MAIN K5 / K6 pt dialog (the r4 OR reads only the Vaciar | Papelera branch)
]

test('CU-835 r4: the 72 table rows at their want on both routes', () => {
  assert.equal(TABLE.length, 72)
  for (const row of TABLE) check(row)
})

test('CU-835 r4: one IN row per closed-set member, Se, todas and agreement; the out-of-letter twins at main', () => {
  for (const row of TWINS) check(row)
})
