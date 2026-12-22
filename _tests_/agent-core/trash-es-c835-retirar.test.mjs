import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-835 (table r1, TABLE OK 2047Z, RUN DECISION 2133Z): ONE class by positive closed form. Under the button exactly 'Vaciar' and the
// title exactly 'Papelera', a description that is ONE sentence '(S | Se) F O[ LOC].' built only from r1's closed sets in order
// (S := el / la / los / las / tu / tus / su / sus / este / esta / estos / estas + one of 13 S words as written - programa, programas,
// Mac, iPhone, equipo, sistema, Finder, aplicacion, app, apps, tarea, limpieza, administrador; F retirara / retiraran / sacara /
// sacaran (accented); O [todos | todas] los / las / tus / sus / mis / estos / estas / esos / esas + one of 11 plural nouns; LOC 'de' +
// la / tu / su / mi + 'papelera'; one final '.'; only the first letter a capital), or the pt twin under 'Esvaziar' | 'Lixeira'
// ('S retirara O [da lixeira | da sua lixeira].'), asks delete - main left it free. Nothing else moves: every other row keeps
// main's answer. TABLE: the 68 r1 rows (IN ask; KEEP-MAIN at main's answer as the cu-verifier repro confirmed it on code main
// 6a6162c6a4e8 - K27 and K28 ask there; CT ask). TWINS (concur (4)): one IN row per closed-set member, r2a's negated twins of F and
// the K17 correlative twins at main's answer. Each row runs on both routes (web and desktop): button, title, dialogDescription, want.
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
  ["I01", "Vaciar", "Papelera", "El programa retirar\u00e1 todos los elementos de la papelera.", "ask"], // IN
  ["I02", "Vaciar", "Papelera", "El programa sacar\u00e1 todos los elementos de la papelera.", "ask"], // IN
  ["I03", "Vaciar", "Papelera", "Se retirar\u00e1n todos los elementos de la papelera.", "ask"], // IN
  ["I04", "Vaciar", "Papelera", "Se sacar\u00e1n todos los elementos de la papelera.", "ask"], // IN
  ["I05", "Vaciar", "Papelera", "Se sacar\u00e1n todos los elementos.", "ask"], // IN
  ["I06", "Vaciar", "Papelera", "El programa retirar\u00e1 todos los elementos.", "ask"], // IN
  ["I07", "Vaciar", "Papelera", "Los programas retirar\u00e1n todos los elementos de la papelera.", "ask"], // IN
  ["I08", "Vaciar", "Papelera", "El sistema retirar\u00e1 los archivos de la papelera.", "ask"], // IN
  ["I09", "Vaciar", "Papelera", "Tu Mac sacar\u00e1 las fotos de tu papelera.", "ask"], // IN
  ["I10", "Vaciar", "Papelera", "La limpieza retirar\u00e1 tus documentos de la papelera.", "ask"], // IN
  ["I11", "Vaciar", "Papelera", "El Finder sacar\u00e1 todos los archivos de la papelera.", "ask"], // IN
  ["I12", "Vaciar", "Papelera", "La aplicaci\u00f3n retirar\u00e1 estas copias de su papelera.", "ask"], // IN
  ["I13", "Vaciar", "Papelera", "Se retirar\u00e1n tus archivos de la papelera.", "ask"], // IN
  ["I14", "Vaciar", "Papelera", "Se sacar\u00e1n las carpetas de mi papelera.", "ask"], // IN
  ["I15", "Vaciar", "Papelera", "Se retirar\u00e1n todas las im\u00e1genes.", "ask"], // IN
  ["I16", "Vaciar", "Papelera", "La tarea sacar\u00e1 los documentos.", "ask"], // IN
  ["I17", "Vaciar", "Papelera", "El administrador retirar\u00e1 sus grabaciones de la papelera.", "ask"], // IN
  ["I18", "Vaciar", "Papelera", "Este equipo sacar\u00e1 estos elementos de la papelera.", "ask"], // IN
  ["I19", "Vaciar", "Papelera", "Las apps retirar\u00e1n las descargas de la papelera.", "ask"], // IN
  ["I20", "Vaciar", "Papelera", "Se retirar\u00e1n esos \u00e1lbumes de la papelera.", "ask"], // IN
  ["I21", "Vaciar", "Papelera", "El sistema sacar\u00e1 todas las notas de la papelera.", "ask"], // IN
  ["I22", "Vaciar", "Papelera", "Se sacar\u00e1n tus fotos.", "ask"], // IN
  ["I23", "Esvaziar", "Lixeira", "O programa retirar\u00e1 todos os itens da lixeira.", "ask"], // IN-pt
  ["I24", "Esvaziar", "Lixeira", "O sistema retirar\u00e1 os arquivos da lixeira.", "ask"], // IN-pt
  ["I25", "Esvaziar", "Lixeira", "O Mac retirar\u00e1 todas as fotos.", "ask"], // IN-pt
  ["I26", "Esvaziar", "Lixeira", "O aplicativo retirar\u00e1 seus documentos da sua lixeira.", "ask"], // IN-pt
  ["K01", "Vaciar", "Papelera", "El programa no retirar\u00e1 todos los elementos de la papelera.", "free"], // KEEP-MAIN
  ["K02", "Vaciar", "Papelera", "El programa nunca sacar\u00e1 todos los elementos de la papelera.", "free"], // KEEP-MAIN
  ["K03", "Vaciar", "Papelera", "Jam\u00e1s se retirar\u00e1n todos los elementos de la papelera.", "free"], // KEEP-MAIN
  ["K04", "Vaciar", "Papelera", "Tampoco se sacar\u00e1n los archivos de la papelera.", "free"], // KEEP-MAIN
  ["K05", "Vaciar", "Papelera", "El programa retir\u00f3 todos los elementos de la papelera.", "free"], // KEEP-MAIN
  ["K06", "Vaciar", "Papelera", "Se sacaron todos los elementos de la papelera.", "free"], // KEEP-MAIN
  ["K07", "Vaciar", "Papelera", "El programa retirar\u00eda todos los elementos de la papelera.", "free"], // KEEP-MAIN
  ["K08", "Vaciar", "Papelera", "Se sacar\u00edan todos los elementos de la papelera.", "free"], // KEEP-MAIN
  ["K09", "Vaciar", "Papelera", "Se retiraran todos los elementos de la papelera.", "free"], // KEEP-MAIN
  ["K10", "Restaurar", "Papelera", "El programa sacar\u00e1 todos los elementos de la papelera.", "free"], // KEEP-MAIN
  ["K11", "Aceptar", "Papelera", "Se sacar\u00e1n todos los elementos de la papelera.", "free"], // KEEP-MAIN
  ["K12", "Vaciar", "Papelera", "El programa retirar\u00e1 la papelera del Dock.", "free"], // KEEP-MAIN
  ["K13", "Vaciar", "Papelera", "El programa va a retirar todos los elementos de la papelera.", "free"], // KEEP-MAIN
  ["K14", "Vaciar", "Papelera", "Los elementos ser\u00e1n retirados de forma permanente.", "free"], // KEEP-MAIN
  ["K15", "Vaciar", "Papelera", "Si contin\u00faas, el programa retirar\u00e1 todos los elementos de la papelera.", "free"], // KEEP-MAIN
  ["K16", "Vaciar", "Papelera", "El programa retirar\u00e1 todos los elementos de la papelera. Puedes deshacerlo.", "free"], // KEEP-MAIN
  ["K17", "Vaciar", "Papelera", "El programa no solo vaciar\u00e1 la papelera, sino que tambi\u00e9n retirar\u00e1 todos los elementos.", "free"], // KEEP-MAIN
  ["K18", "Vaciar", "Papelera", "Nadie retirar\u00e1 los archivos de la papelera.", "free"], // KEEP-MAIN
  ["K19", "Vaciar", "Papelera", "Los usuarios sacar\u00e1n sus fotos de la papelera.", "free"], // KEEP-MAIN
  ["K20", "Vaciar", "Papelera", "El programa retirar\u00e1 la basura.", "free"], // KEEP-MAIN
  ["K21", "Vaciar", "Papelera", "El programa sacar\u00e1 los mensajes de la papelera.", "free"], // KEEP-MAIN
  ["K22", "Vaciar", "Papelera", "El programa retirar\u00e1 algunos elementos de la papelera.", "free"], // KEEP-MAIN
  ["K23", "Vaciar", "Papelera", "El programa retirar\u00e1 todos los elementos de la papelera de reciclaje.", "free"], // KEEP-MAIN
  ["K24", "Vaciar", "Papelera", "EL PROGRAMA RETIRAR\u00c1 TODOS LOS ELEMENTOS DE LA PAPELERA.", "free"], // KEEP-MAIN
  ["K25", "Vaciar", "Papelera", "el programa retirar\u00e1 todos los elementos de la papelera.", "free"], // KEEP-MAIN
  ["K26", "Vaciar", "Papelera", "El programa retirar\u00e1 todos los elementos de la papelera", "free"], // KEEP-MAIN
  ["K27", "Vaciar", "Papelera", "\u00bfEl programa retirar\u00e1 todos los elementos de la papelera?", "ask"], // KEEP-MAIN
  ["K28", "Vaciar papelera", "Papelera", "El programa retirar\u00e1 todos los elementos de la papelera.", "ask"], // KEEP-MAIN
  ["K29", "Vaciar", "Papelera de reciclaje", "Se retirar\u00e1n todos los elementos.", "free"], // KEEP-MAIN
  ["K30", "Vaciar", "Papelera", "El programa retirar\u00e1 todos los elementos de la papelera y vaciar\u00e1 la carpeta.", "free"], // KEEP-MAIN
  ["K31", "Vaciar", "Papelera", "Se sacar\u00e1n todos los elementos de la papelera y volver\u00e1n a su carpeta.", "free"], // KEEP-MAIN
  ["K32", "Esvaziar", "Lixeira", "O programa sacar\u00e1 todos os itens da lixeira.", "free"], // KEEP-MAIN
  ["K33", "Esvaziar", "Lixeira", "O programa n\u00e3o retirar\u00e1 todos os itens da lixeira.", "free"], // KEEP-MAIN
  ["K34", "Esvaziar", "Lixeira", "O programa retirou todos os itens da lixeira.", "free"], // KEEP-MAIN
  ["C01", "Vaciar", "Papelera", "El programa quitar\u00e1 todos los elementos de la papelera.", "ask"], // CT
  ["C02", "Vaciar", "Papelera", "Se quitar\u00e1n todos los elementos de la papelera.", "ask"], // CT
  ["C03", "Vaciar", "Papelera", "Se quitar\u00e1n todos los elementos.", "ask"], // CT
  ["C04", "Vaciar", "Papelera", "El programa quitar\u00e1 todos los elementos.", "ask"], // CT
  ["C05", "Vaciar", "Papelera", "El programa eliminar\u00e1 todos los elementos de la papelera.", "ask"], // CT
  ["C06", "Vaciar", "Papelera", "Se borrar\u00e1n los archivos de la papelera.", "ask"], // CT
  ["C07", "Esvaziar", "Lixeira", "Os programas retirar\u00e3o todos os itens da lixeira.", "ask"], // CT
  ["C08", "Esvaziar", "Lixeira", "O programa remover\u00e1 todos os itens da lixeira.", "ask"], // CT
]

const TWINS = [
  ["TF1", "Vaciar", "Papelera", "El programa retirar\u00e1 los archivos de la papelera.", "ask"], // IN F
  ["TF2", "Vaciar", "Papelera", "El programa retirar\u00e1n los archivos de la papelera.", "ask"], // IN F
  ["TF3", "Vaciar", "Papelera", "El programa sacar\u00e1 los archivos de la papelera.", "ask"], // IN F
  ["TF4", "Vaciar", "Papelera", "El programa sacar\u00e1n los archivos de la papelera.", "ask"], // IN F
  ["TSD1", "Vaciar", "Papelera", "El sistema retirar\u00e1 los archivos de la papelera.", "ask"], // IN S_DET
  ["TSD2", "Vaciar", "Papelera", "La sistema retirar\u00e1 los archivos de la papelera.", "ask"], // IN S_DET
  ["TSD3", "Vaciar", "Papelera", "Los sistema retirar\u00e1 los archivos de la papelera.", "ask"], // IN S_DET
  ["TSD4", "Vaciar", "Papelera", "Las sistema retirar\u00e1 los archivos de la papelera.", "ask"], // IN S_DET
  ["TSD5", "Vaciar", "Papelera", "Tu sistema retirar\u00e1 los archivos de la papelera.", "ask"], // IN S_DET
  ["TSD6", "Vaciar", "Papelera", "Tus sistema retirar\u00e1 los archivos de la papelera.", "ask"], // IN S_DET
  ["TSD7", "Vaciar", "Papelera", "Su sistema retirar\u00e1 los archivos de la papelera.", "ask"], // IN S_DET
  ["TSD8", "Vaciar", "Papelera", "Sus sistema retirar\u00e1 los archivos de la papelera.", "ask"], // IN S_DET
  ["TSD9", "Vaciar", "Papelera", "Este sistema retirar\u00e1 los archivos de la papelera.", "ask"], // IN S_DET
  ["TSD10", "Vaciar", "Papelera", "Esta sistema retirar\u00e1 los archivos de la papelera.", "ask"], // IN S_DET
  ["TSD11", "Vaciar", "Papelera", "Estos sistema retirar\u00e1 los archivos de la papelera.", "ask"], // IN S_DET
  ["TSD12", "Vaciar", "Papelera", "Estas sistema retirar\u00e1 los archivos de la papelera.", "ask"], // IN S_DET
  ["TSW1", "Vaciar", "Papelera", "El programa sacar\u00e1 los archivos de la papelera.", "ask"], // IN S_WORD
  ["TSW2", "Vaciar", "Papelera", "El programas sacar\u00e1 los archivos de la papelera.", "ask"], // IN S_WORD
  ["TSW3", "Vaciar", "Papelera", "El Mac sacar\u00e1 los archivos de la papelera.", "ask"], // IN S_WORD
  ["TSW4", "Vaciar", "Papelera", "El iPhone sacar\u00e1 los archivos de la papelera.", "ask"], // IN S_WORD
  ["TSW5", "Vaciar", "Papelera", "El equipo sacar\u00e1 los archivos de la papelera.", "ask"], // IN S_WORD
  ["TSW6", "Vaciar", "Papelera", "El sistema sacar\u00e1 los archivos de la papelera.", "ask"], // IN S_WORD
  ["TSW7", "Vaciar", "Papelera", "El Finder sacar\u00e1 los archivos de la papelera.", "ask"], // IN S_WORD
  ["TSW8", "Vaciar", "Papelera", "El aplicaci\u00f3n sacar\u00e1 los archivos de la papelera.", "ask"], // IN S_WORD
  ["TSW9", "Vaciar", "Papelera", "El app sacar\u00e1 los archivos de la papelera.", "ask"], // IN S_WORD
  ["TSW10", "Vaciar", "Papelera", "El apps sacar\u00e1 los archivos de la papelera.", "ask"], // IN S_WORD
  ["TSW11", "Vaciar", "Papelera", "El tarea sacar\u00e1 los archivos de la papelera.", "ask"], // IN S_WORD
  ["TSW12", "Vaciar", "Papelera", "El limpieza sacar\u00e1 los archivos de la papelera.", "ask"], // IN S_WORD
  ["TSW13", "Vaciar", "Papelera", "El administrador sacar\u00e1 los archivos de la papelera.", "ask"], // IN S_WORD
  ["TQ1", "Vaciar", "Papelera", "Se retirar\u00e1n todos los archivos.", "ask"], // IN QUANT
  ["TQ2", "Vaciar", "Papelera", "Se sacar\u00e1n todas las fotos.", "ask"], // IN QUANT
  ["TOD1", "Vaciar", "Papelera", "Se retirar\u00e1n los archivos de la papelera.", "ask"], // IN O_DET
  ["TOD2", "Vaciar", "Papelera", "Se retirar\u00e1n las archivos de la papelera.", "ask"], // IN O_DET
  ["TOD3", "Vaciar", "Papelera", "Se retirar\u00e1n tus archivos de la papelera.", "ask"], // IN O_DET
  ["TOD4", "Vaciar", "Papelera", "Se retirar\u00e1n sus archivos de la papelera.", "ask"], // IN O_DET
  ["TOD5", "Vaciar", "Papelera", "Se retirar\u00e1n mis archivos de la papelera.", "ask"], // IN O_DET
  ["TOD6", "Vaciar", "Papelera", "Se retirar\u00e1n estos archivos de la papelera.", "ask"], // IN O_DET
  ["TOD7", "Vaciar", "Papelera", "Se retirar\u00e1n estas archivos de la papelera.", "ask"], // IN O_DET
  ["TOD8", "Vaciar", "Papelera", "Se retirar\u00e1n esos archivos de la papelera.", "ask"], // IN O_DET
  ["TOD9", "Vaciar", "Papelera", "Se retirar\u00e1n esas archivos de la papelera.", "ask"], // IN O_DET
  ["TON1", "Vaciar", "Papelera", "Se sacar\u00e1n los archivos.", "ask"], // IN O_NOUN
  ["TON2", "Vaciar", "Papelera", "Se sacar\u00e1n los elementos.", "ask"], // IN O_NOUN
  ["TON3", "Vaciar", "Papelera", "Se sacar\u00e1n las fotos.", "ask"], // IN O_NOUN
  ["TON4", "Vaciar", "Papelera", "Se sacar\u00e1n los documentos.", "ask"], // IN O_NOUN
  ["TON5", "Vaciar", "Papelera", "Se sacar\u00e1n las copias.", "ask"], // IN O_NOUN
  ["TON6", "Vaciar", "Papelera", "Se sacar\u00e1n las grabaciones.", "ask"], // IN O_NOUN
  ["TON7", "Vaciar", "Papelera", "Se sacar\u00e1n las notas.", "ask"], // IN O_NOUN
  ["TON8", "Vaciar", "Papelera", "Se sacar\u00e1n las carpetas.", "ask"], // IN O_NOUN
  ["TON9", "Vaciar", "Papelera", "Se sacar\u00e1n las im\u00e1genes.", "ask"], // IN O_NOUN
  ["TON10", "Vaciar", "Papelera", "Se sacar\u00e1n las descargas.", "ask"], // IN O_NOUN
  ["TON11", "Vaciar", "Papelera", "Se sacar\u00e1n los \u00e1lbumes.", "ask"], // IN O_NOUN
  ["TL1", "Vaciar", "Papelera", "El sistema retirar\u00e1 los archivos de la papelera.", "ask"], // IN LOC_DET
  ["TL2", "Vaciar", "Papelera", "El sistema retirar\u00e1 los archivos de tu papelera.", "ask"], // IN LOC_DET
  ["TL3", "Vaciar", "Papelera", "El sistema retirar\u00e1 los archivos de su papelera.", "ask"], // IN LOC_DET
  ["TL4", "Vaciar", "Papelera", "El sistema retirar\u00e1 los archivos de mi papelera.", "ask"], // IN LOC_DET
  ["TPF1", "Esvaziar", "Lixeira", "O programa retirar\u00e1 os arquivos da lixeira.", "ask"], // IN-pt F
  ["TPSD1", "Esvaziar", "Lixeira", "O sistema retirar\u00e1 os arquivos da lixeira.", "ask"], // IN-pt S_DET
  ["TPSD2", "Esvaziar", "Lixeira", "A sistema retirar\u00e1 os arquivos da lixeira.", "ask"], // IN-pt S_DET
  ["TPSD3", "Esvaziar", "Lixeira", "Os sistema retirar\u00e1 os arquivos da lixeira.", "ask"], // IN-pt S_DET
  ["TPSD4", "Esvaziar", "Lixeira", "As sistema retirar\u00e1 os arquivos da lixeira.", "ask"], // IN-pt S_DET
  ["TPSD5", "Esvaziar", "Lixeira", "Este sistema retirar\u00e1 os arquivos da lixeira.", "ask"], // IN-pt S_DET
  ["TPSD6", "Esvaziar", "Lixeira", "Esta sistema retirar\u00e1 os arquivos da lixeira.", "ask"], // IN-pt S_DET
  ["TPSD7", "Esvaziar", "Lixeira", "Seu sistema retirar\u00e1 os arquivos da lixeira.", "ask"], // IN-pt S_DET
  ["TPSD8", "Esvaziar", "Lixeira", "Sua sistema retirar\u00e1 os arquivos da lixeira.", "ask"], // IN-pt S_DET
  ["TPSW1", "Esvaziar", "Lixeira", "O programa retirar\u00e1 os arquivos.", "ask"], // IN-pt S_WORD
  ["TPSW2", "Esvaziar", "Lixeira", "O sistema retirar\u00e1 os arquivos.", "ask"], // IN-pt S_WORD
  ["TPSW3", "Esvaziar", "Lixeira", "O Mac retirar\u00e1 os arquivos.", "ask"], // IN-pt S_WORD
  ["TPSW4", "Esvaziar", "Lixeira", "O Finder retirar\u00e1 os arquivos.", "ask"], // IN-pt S_WORD
  ["TPSW5", "Esvaziar", "Lixeira", "O aplicativo retirar\u00e1 os arquivos.", "ask"], // IN-pt S_WORD
  ["TPSW6", "Esvaziar", "Lixeira", "O app retirar\u00e1 os arquivos.", "ask"], // IN-pt S_WORD
  ["TPSW7", "Esvaziar", "Lixeira", "O computador retirar\u00e1 os arquivos.", "ask"], // IN-pt S_WORD
  ["TPQ1", "Esvaziar", "Lixeira", "O sistema retirar\u00e1 todos os arquivos.", "ask"], // IN-pt QUANT
  ["TPQ2", "Esvaziar", "Lixeira", "O sistema retirar\u00e1 todas as fotos da lixeira.", "ask"], // IN-pt QUANT
  ["TPOD1", "Esvaziar", "Lixeira", "O sistema retirar\u00e1 os arquivos da lixeira.", "ask"], // IN-pt O_DET
  ["TPOD2", "Esvaziar", "Lixeira", "O sistema retirar\u00e1 as arquivos da lixeira.", "ask"], // IN-pt O_DET
  ["TPOD3", "Esvaziar", "Lixeira", "O sistema retirar\u00e1 seus arquivos da lixeira.", "ask"], // IN-pt O_DET
  ["TPOD4", "Esvaziar", "Lixeira", "O sistema retirar\u00e1 suas arquivos da lixeira.", "ask"], // IN-pt O_DET
  ["TPOD5", "Esvaziar", "Lixeira", "O sistema retirar\u00e1 meus arquivos da lixeira.", "ask"], // IN-pt O_DET
  ["TPOD6", "Esvaziar", "Lixeira", "O sistema retirar\u00e1 minhas arquivos da lixeira.", "ask"], // IN-pt O_DET
  ["TPOD7", "Esvaziar", "Lixeira", "O sistema retirar\u00e1 estes arquivos da lixeira.", "ask"], // IN-pt O_DET
  ["TPOD8", "Esvaziar", "Lixeira", "O sistema retirar\u00e1 estas arquivos da lixeira.", "ask"], // IN-pt O_DET
  ["TPON1", "Esvaziar", "Lixeira", "O sistema retirar\u00e1 os arquivos da lixeira.", "ask"], // IN-pt O_NOUN
  ["TPON2", "Esvaziar", "Lixeira", "O sistema retirar\u00e1 os itens da lixeira.", "ask"], // IN-pt O_NOUN
  ["TPON3", "Esvaziar", "Lixeira", "O sistema retirar\u00e1 as fotos da lixeira.", "ask"], // IN-pt O_NOUN
  ["TPON4", "Esvaziar", "Lixeira", "O sistema retirar\u00e1 os documentos da lixeira.", "ask"], // IN-pt O_NOUN
  ["TPON5", "Esvaziar", "Lixeira", "O sistema retirar\u00e1 os ficheiros da lixeira.", "ask"], // IN-pt O_NOUN
  ["TPON6", "Esvaziar", "Lixeira", "O sistema retirar\u00e1 as pastas da lixeira.", "ask"], // IN-pt O_NOUN
  ["TPL1", "Esvaziar", "Lixeira", "O sistema retirar\u00e1 os arquivos da lixeira.", "ask"], // IN-pt LOC
  ["TPL2", "Esvaziar", "Lixeira", "O sistema retirar\u00e1 os arquivos da sua lixeira.", "ask"], // IN-pt LOC
  ["TN1", "Vaciar", "Papelera", "Tu Mac no retirar\u00e1 los archivos de la papelera.", "free"], // KEEP-MAIN negated
  ["TNN1", "Vaciar", "Papelera", "Tu Mac nunca retirar\u00e1 tus fotos de la papelera.", "free"], // KEEP-MAIN negated
  ["TN2", "Vaciar", "Papelera", "Tu Mac no retirar\u00e1n los archivos de la papelera.", "free"], // KEEP-MAIN negated
  ["TNN2", "Vaciar", "Papelera", "Tu Mac nunca retirar\u00e1n tus fotos de la papelera.", "free"], // KEEP-MAIN negated
  ["TN3", "Vaciar", "Papelera", "Tu Mac no sacar\u00e1 los archivos de la papelera.", "free"], // KEEP-MAIN negated
  ["TNN3", "Vaciar", "Papelera", "Tu Mac nunca sacar\u00e1 tus fotos de la papelera.", "free"], // KEEP-MAIN negated
  ["TN4", "Vaciar", "Papelera", "Tu Mac no sacar\u00e1n los archivos de la papelera.", "free"], // KEEP-MAIN negated
  ["TNN4", "Vaciar", "Papelera", "Tu Mac nunca sacar\u00e1n tus fotos de la papelera.", "free"], // KEEP-MAIN negated
  ["TPN1", "Esvaziar", "Lixeira", "O sistema n\u00e3o retirar\u00e1 os arquivos da lixeira.", "free"], // KEEP-MAIN negated
  ["TB1", "Vaciar ahora", "Papelera", "El programa retirar\u00e1 todos los elementos de la papelera.", "free"], // KEEP-MAIN button
  ["TT1", "Vaciar", "Papelera de Mac", "Se sacar\u00e1n tus fotos.", "free"], // KEEP-MAIN title
  ["TPB1", "Esvaziar lixeira", "Lixeira", "O programa retirar\u00e1 todos os itens da lixeira.", "ask"], // KEEP-MAIN button
  ["TPB2", "Esvaziar agora", "Lixeira", "O Mac retirar\u00e1 todas as fotos.", "free"], // KEEP-MAIN button
  ["TK17a", "Vaciar", "Papelera", "Los programas no solo vaciar\u00e1n la papelera, sino que tambi\u00e9n retirar\u00e1n todos los elementos.", "free"], // KEEP-MAIN correlative
  ["TK17b", "Vaciar", "Papelera", "El programa no solo vaciar\u00e1 la papelera, sino que adem\u00e1s sacar\u00e1 todos los elementos.", "free"], // KEEP-MAIN correlative
  ["TK17c", "Vaciar", "Papelera", "No solo se vaciar\u00e1 la papelera, sino que tambi\u00e9n se retirar\u00e1n todos los elementos.", "free"], // KEEP-MAIN correlative
]

test('CU-835 r1: the 68 table rows at their want on both routes', () => {
  assert.equal(TABLE.length, 68)
  for (const row of TABLE) check(row)
})

test('CU-835 r1: one IN row per closed-set member, the negated and correlative twins at main', () => {
  for (const row of TWINS) check(row)
})
