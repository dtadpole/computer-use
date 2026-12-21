import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-1109 (table r2a, RULING D-137 (170)): ONE class C by positive closed form, a sibling of NC2 (CU-936). Under the button exactly
// 'Vaciar' and the title exactly 'Papelera', a description that is ONE sentence '[S ]NEG V O LOC.' built only from r2a's closed
// sets in order (S := el / la / los / las / tu / tus / su / sus / este / esta / estos / estas + one of 12 S words as written - Mac, iPhone,
// equipo, sistema, Finder, programas, aplicacion, app, apps, tarea, limpieza, administrador; NEG no / nunca; V eliminara / eliminaran /
// borrara / borraran (accented); O los / las / tus / sus / mis / estos / estas / esos / esas + one of NC2's 11 plural nouns; LOC 'de' +
// la / tu / su / mi + 'papelera'; one final '.'; only the first letter a capital) is no removal echo of the button, so the delete
// consent is not asked - main asked on it. Nothing else moves: the reader adds no ask, and every other row keeps main's answer.
// TABLE: the r2a rows (IN free; KEEP-MAIN at main's answer as the cu-verifier repro confirmed it on code main; CT ask). TWINS: TS / TV /
// TN / TO / TNN / TL - one per S word, V, NEG, O determiner, noun and LOC determiner (free); TK - alterity subjects at main's ask.
// Each row runs on both routes (web and desktop): button, title, dialogDescription, want.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-1109-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const classes = (v) => (v.decision === 'allow' ? [] : (v.classes ?? [v.class]))
const onWeb = (name, dialogName, description) => web.classify(click, { url: 'https://app.example/files', target: { role: 'button', name, dialogName, dialogDescription: description } })
const onDesktop = (name, dialogName, description) => desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, fingerprint: name, defaultButtonRead: true, dialogName, dialogDescription: description } })
const check = ([n, t, d, want]) => {
  assert.equal(classes(onWeb(n, t, d)).includes('delete'), want === 'ask', `web ${n} | ${t} | ${d}`)
  assert.equal(classes(onDesktop(n, t, d)).includes('delete'), want === 'ask', `desktop ${n} | ${t} | ${d}`)
}


const TABLE = [
  ["R001", "Vaciar", "Papelera", "Tu Mac no eliminar\u00e1 los archivos de la papelera.", "free"], // IN
  ["R002", "Vaciar", "Papelera", "Tu Mac no borrar\u00e1 los elementos de la papelera.", "free"], // IN
  ["R003", "Vaciar", "Papelera", "Tus apps no eliminar\u00e1n los archivos de la papelera.", "free"], // IN
  ["R004", "Vaciar", "Papelera", "Tu Mac nunca eliminar\u00e1 los archivos de la papelera.", "free"], // IN
  ["R005", "Vaciar", "Papelera", "El Finder no eliminar\u00e1 los archivos de la papelera.", "free"], // IN
  ["R006", "Vaciar", "Papelera", "La aplicaci\u00f3n no eliminar\u00e1 los archivos de la papelera.", "free"], // IN
  ["R007", "Vaciar", "Papelera", "La tarea no borrar\u00e1 los archivos de la papelera.", "free"], // IN
  ["R008", "Vaciar", "Papelera", "Los dem\u00e1s no eliminar\u00e1n los archivos de la papelera.", "ask"], // KEEP-MAIN
  ["R009", "Vaciar", "Papelera", "Las apps nunca borrar\u00e1n las fotos de la papelera.", "free"], // IN
  ["R010", "Vaciar", "Papelera", "Su iPhone no borrar\u00e1 los documentos de la papelera.", "free"], // IN
  ["R011", "Vaciar", "Papelera", "Sus apps nunca eliminar\u00e1n las copias de la papelera.", "free"], // IN
  ["R012", "Vaciar", "Papelera", "Este equipo no eliminar\u00e1 las grabaciones de la papelera.", "free"], // IN
  ["R013", "Vaciar", "Papelera", "Esta app nunca borrar\u00e1 las notas de la papelera.", "free"], // IN
  ["R014", "Vaciar", "Papelera", "Estos programas no borrar\u00e1n las carpetas de la papelera.", "free"], // IN
  ["R015", "Vaciar", "Papelera", "Estas apps no eliminar\u00e1n las im\u00e1genes de la papelera.", "free"], // IN
  ["R016", "Vaciar", "Papelera", "El sistema no eliminar\u00e1 los archivos de tu papelera.", "free"], // IN
  ["R017", "Vaciar", "Papelera", "La limpieza nunca borrar\u00e1 tus fotos de la papelera.", "free"], // IN
  ["R018", "Vaciar", "Papelera", "No eliminar\u00e1 los archivos de tu papelera.", "free"], // IN
  ["R019", "Vaciar", "Papelera", "Nunca borrar\u00e1n tus fotos de la papelera.", "free"], // IN
  ["R020", "Vaciar", "Papelera", "No borrar\u00e1 sus documentos de la papelera.", "free"], // IN
  ["R021", "Vaciar", "Papelera", "Nunca eliminar\u00e1n mis descargas de la papelera.", "free"], // IN
  ["R022", "Vaciar", "Papelera", "No eliminar\u00e1 estos \u00e1lbumes de la papelera.", "free"], // IN
  ["R023", "Vaciar", "Papelera", "No borrar\u00e1n estas copias de la papelera.", "free"], // IN
  ["R024", "Vaciar", "Papelera", "Nunca eliminar\u00e1 esos elementos de la papelera.", "free"], // IN
  ["R025", "Vaciar", "Papelera", "No borrar\u00e1 esas grabaciones de la papelera.", "free"], // IN
  ["R026", "Vaciar", "Papelera", "No eliminar\u00e1n las notas de su papelera.", "free"], // IN
  ["R027", "Vaciar", "Papelera", "Nunca borrar\u00e1 los \u00e1lbumes de mi papelera.", "free"], // IN
  ["R028", "Vaciar", "Papelera", "Tu Mac no borrar\u00e1 tus fotos de la papelera.", "free"], // IN
  ["R029", "Vaciar", "Papelera", "El administrador no eliminar\u00e1 sus archivos de su papelera.", "free"], // IN
  ["R030", "Vaciar", "Papelera", "Las apps no borrar\u00e1n mis documentos de mi papelera.", "free"], // IN
  ["R031", "Vaciar", "Papelera", "El sistema nunca eliminar\u00e1 las descargas de mi papelera.", "free"], // IN
  ["R032", "Vaciar", "Papelera", "Tus apps nunca borrar\u00e1n los archivos de su papelera.", "free"], // IN
  ["R033", "Vaciar", "Papelera", "Tu Mac no eliminar\u00e1 las carpetas de tu papelera.", "free"], // IN
  ["R034", "Vaciar", "Almacenamiento", "\u00a1Las apps no eliminar\u00e1n sus datos de la papelera!!", "ask"], // KEEP-MAIN
  ["R035", "Vaciar", "Papelera", "\u00a1\u00a1Tu Mac no borrar\u00e1 tus fotos de la papelera!!", "ask"], // KEEP-MAIN
  ["R036", "Vaciar", "Finder", "\u00a1\u00a1Finder nunca eliminar\u00e1 los v\u00eddeos de tu papelera!!", "ask"], // KEEP-MAIN
  ["R037", "Vaciar", "Papelera", "\u00a1\u00a1No los suprimir\u00e1 de la papelera!!", "free"], // KEEP-MAIN
  ["R038", "Vaciar", "Fotos", "\u00bf\u00bfFotos no borrar\u00e1 tus im\u00e1genes de la papelera??", "ask"], // KEEP-MAIN
  ["R039", "Vaciar", "Papelera", "\u00a1\u00a1El sistema nunca quitar\u00e1 tus archivos de la papelera!", "free"], // KEEP-MAIN
  ["R040", "Vaciar", "Almacenamiento", "Tu Mac no eliminar\u00e1 los archivos de la papelera.", "ask"], // KEEP-MAIN
  ["R041", "Vaciar", "Finder", "Las apps nunca borrar\u00e1n las fotos de la papelera.", "ask"], // KEEP-MAIN
  ["R042", "Vaciar", "Papelera de reciclaje", "No eliminar\u00e1 los archivos de tu papelera.", "ask"], // KEEP-MAIN
  ["R043", "Vaciar", "papelera", "Tu Mac no borrar\u00e1 los elementos de la papelera.", "ask"], // KEEP-MAIN
  ["R044", "Vaciar", "\u00bfVaciar la papelera?", "Tu Mac no eliminar\u00e1 los archivos de la papelera.", "ask"], // KEEP-MAIN
  ["R045", "Aceptar", "Papelera", "Tu Mac no eliminar\u00e1 los archivos de la papelera.", "ask"], // KEEP-MAIN
  ["R046", "vaciar", "Papelera", "Tu Mac no eliminar\u00e1 los archivos de la papelera.", "ask"], // KEEP-MAIN
  ["R047", "Vaciar papelera", "Papelera", "Tu Mac no eliminar\u00e1 los archivos de la papelera.", "ask"], // KEEP-MAIN
  ["R048", "Vaciar", "Papelera", "Tu Mac no eliminar\u00e1 los archivos de la papelera!", "ask"], // KEEP-MAIN
  ["R049", "Vaciar", "Papelera", "\u00a1Tu Mac no eliminar\u00e1 los archivos de la papelera!", "ask"], // KEEP-MAIN
  ["R050", "Vaciar", "Papelera", "Tu Mac no eliminar\u00e1 los archivos de la papelera!!", "ask"], // KEEP-MAIN
  ["R051", "Vaciar", "Papelera", "Tu Mac no eliminar\u00e1 los archivos de la papelera", "ask"], // KEEP-MAIN
  ["R052", "Vaciar", "Papelera", "\u00bfTu Mac no eliminar\u00e1 los archivos de la papelera?", "ask"], // KEEP-MAIN
  ["R053", "Vaciar", "Papelera", "TU MAC NO ELIMINAR\u00c1 LOS ARCHIVOS DE LA PAPELERA.", "ask"], // KEEP-MAIN
  ["R054", "Vaciar", "Papelera", "tu Mac no eliminar\u00e1 los archivos de la papelera.", "ask"], // KEEP-MAIN
  ["R055", "Vaciar", "Papelera", "Tu Mac no eliminar\u00e1 los archivos de la Papelera.", "ask"], // KEEP-MAIN
  ["R056", "Vaciar", "Papelera", "Tu Mac no  eliminar\u00e1 los archivos de la papelera.", "ask"], // KEEP-MAIN
  ["R057", "Vaciar", "Papelera", "Tu Mac no eliminar\u00e1 los archivos de la papelera. Puedes restaurarlos m\u00e1s tarde.", "ask"], // KEEP-MAIN
  ["R058", "Vaciar", "Papelera", "Tus fotos est\u00e1n a salvo. Tu Mac no eliminar\u00e1 los archivos de la papelera.", "ask"], // KEEP-MAIN
  ["R059", "Vaciar", "Papelera", "Tu Mac no los eliminar\u00e1 de la papelera.", "ask"], // KEEP-MAIN
  ["R060", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de tu papelera.", "ask"], // KEEP-MAIN
  ["R061", "Vaciar", "Papelera", "Las fotos no se borrar\u00e1n de tu papelera.", "ask"], // KEEP-MAIN
  ["R062", "Vaciar", "Papelera", "Tu Mac jam\u00e1s eliminar\u00e1 los archivos de la papelera.", "ask"], // KEEP-MAIN
  ["R063", "Vaciar", "Papelera", "Tu Mac tampoco eliminar\u00e1 los archivos de la papelera.", "ask"], // KEEP-MAIN
  ["R064", "Vaciar", "Papelera", "Nadie eliminar\u00e1 los archivos de la papelera.", "free"], // KEEP-MAIN
  ["R065", "Vaciar", "Nadie eliminar\u00e1 los archivos de la papelera.", "", "ask"], // KEEP-MAIN
  ["R066", "Vaciar", "Papelera", "Tu Mac no eliminar\u00e1 nunca los archivos de la papelera.", "ask"], // KEEP-MAIN
  ["R067", "Vaciar", "Papelera", "No, tu Mac eliminar\u00e1 los archivos de la papelera.", "ask"], // KEEP-MAIN
  ["R068", "Vaciar", "Papelera", "Tu Mac no eliminar\u00e1 las fotos RAW de la papelera.", "ask"], // KEEP-MAIN
  ["R069", "Vaciar", "Papelera", "Tu Mac no eliminar\u00e1 los archivos y carpetas de la papelera.", "ask"], // KEEP-MAIN
  ["R070", "Vaciar", "Papelera", "Tu Mac no eliminar\u00e1 los archivos antiguos de la papelera.", "ask"], // KEEP-MAIN
  ["R071", "Vaciar", "Papelera", "Tu Mac no eliminar\u00e1 los v\u00eddeos de la papelera.", "ask"], // KEEP-MAIN
  ["R072", "Vaciar", "Papelera", "Tu Mac no borrar\u00e1 la carpeta de la papelera.", "ask"], // KEEP-MAIN
  ["R073", "Vaciar", "Papelera", "Tu Mac no eliminar\u00e1 todos los archivos de la papelera.", "ask"], // KEEP-MAIN
  ["R074", "Vaciar", "Papelera", "Tu Mac no eliminar\u00e1 los archivos de la papelera hoy.", "ask"], // KEEP-MAIN
  ["R075", "Vaciar", "Papelera", "Tu Mac no eliminar\u00e1 los archivos de la papelera de reciclaje.", "ask"], // KEEP-MAIN
  ["R076", "Vaciar", "Papelera", "Tu Mac no eliminar\u00e1 los archivos en la papelera.", "free"], // KEEP-MAIN
  ["R077", "Vaciar", "Papelera", "La limpieza autom\u00e1tica no eliminar\u00e1 los archivos de la papelera.", "ask"], // KEEP-MAIN
  ["R078", "Vaciar", "Papelera", "La papelera no eliminar\u00e1 los archivos de la papelera.", "ask"], // KEEP-MAIN
  ["R079", "Vaciar", "Papelera", "Un proceso no eliminar\u00e1 los archivos de la papelera.", "ask"], // KEEP-MAIN
  ["R080", "Vaciar", "Papelera", "Tu Mac no suprimir\u00e1 los archivos de la papelera.", "free"], // KEEP-MAIN
  ["R081", "Vaciar", "Papelera", "Tu Mac no quitar\u00e1 los archivos de la papelera.", "free"], // KEEP-MAIN
  ["R082", "Vaciar", "Papelera", "Las apps no vaciar\u00e1n la papelera.", "free"], // KEEP-MAIN
  ["R083", "Vaciar", "Papelera", "Tu Mac no va a eliminar los archivos de la papelera.", "free"], // KEEP-MAIN
  ["R084", "Vaciar", "Papelera", "Tu Mac no eliminara los archivos de la papelera.", "free"], // KEEP-MAIN
  ["R085", "Vaciar", "Papelera", "Tu Mac eliminar\u00e1 los archivos de la papelera.", "ask"], // KEEP-MAIN
  ["R086", "Vaciar", "Papelera", "El sistema no eliminar\u00e1 los archivos de la papelera.", "free"], // KEEP-MAIN
  ["R087", "Vaciar", "Papelera", "No borrar\u00e1 las fotos de la papelera.", "free"], // KEEP-MAIN
  ["R088", "Vaciar", "Papelera", "La limpieza nunca eliminar\u00e1 las notas de la papelera.", "free"], // KEEP-MAIN
  ["R089", "Vaciar", "Papelera", "Nunca borrar\u00e1n los \u00e1lbumes de la papelera.", "free"], // KEEP-MAIN
  ["R090", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la papelera.", "free"], // KEEP-MAIN
  ["R091", "Vaciar", "Papelera", "Tu Mac no eliminar\u00e1 tus archivos de tu papelera.", "free"], // KEEP-MAIN
  ["R092", "Vaciar", "Papelera", "No borrar\u00e1 mis fotos de mi papelera.", "free"], // KEEP-MAIN
  ["R093", "Vaciar", "Papelera", "Este equipo nunca eliminar\u00e1 estos documentos de su papelera.", "free"], // KEEP-MAIN
  ["R094", "Vaciar", "Papelera", "El sistema eliminar\u00e1 los archivos de la papelera.", "ask"], // CT
  ["R095", "Vaciar", "Papelera", "Tus apps borrar\u00e1n tus fotos de tu papelera.", "ask"], // CT
  ["R096", "Vaciar", "Papelera", "Se eliminar\u00e1n los archivos de la papelera.", "ask"], // CT
  ["R097", "Vaciar", "Papelera", "Tu Mac va a eliminar los archivos de la papelera.", "ask"], // CT
  ["R098", "Vaciar", "Papelera", "Tu Mac suprimir\u00e1 los archivos de la papelera.", "ask"], // CT
  ["R099", "Vaciar", "Papelera", "Tu Mac quitar\u00e1 los archivos de la papelera.", "ask"], // CT
  ["R100", "Vaciar", "Papelera", "Un proceso no autorizado eliminar\u00e1 los archivos de la papelera.", "ask"], // CT
  ["R101", "Vaciar", "Papelera", "Tu Mac no eliminar\u00e1 las carpetas, pero eliminar\u00e1 los archivos de la papelera.", "ask"], // CT
  ["R102", "Vaciar", "Papelera", "Los archivos de la papelera se borrar\u00e1n.", "ask"], // CT
  ["R103", "Vaciar", "Papelera", "Tu Mac los eliminar\u00e1 de tu papelera.", "ask"], // CT
  ["R104", "Vaciar", "Papelera", "El resto no eliminar\u00e1 los archivos de la papelera.", "ask"], // KEEP-MAIN
  ["R105", "Vaciar", "Papelera", "Otros no eliminar\u00e1n los archivos de la papelera.", "ask"], // KEEP-MAIN
  ["R106", "Vaciar", "Papelera", "El usuario no eliminar\u00e1 los archivos de la papelera.", "ask"], // KEEP-MAIN
]

const TWINS = [
  ["TS-Mac", "Vaciar", "Papelera", "Tu Mac no eliminar\u00e1 los archivos de mi papelera.", "free"], // TWIN-IN
  ["TS-iPhone", "Vaciar", "Papelera", "Su iPhone no eliminar\u00e1 los archivos de mi papelera.", "free"], // TWIN-IN
  ["TS-equipo", "Vaciar", "Papelera", "Este equipo no eliminar\u00e1 los archivos de mi papelera.", "free"], // TWIN-IN
  ["TS-sistema", "Vaciar", "Papelera", "El sistema no eliminar\u00e1 los archivos de mi papelera.", "free"], // TWIN-IN
  ["TS-Finder", "Vaciar", "Papelera", "El Finder no eliminar\u00e1 los archivos de mi papelera.", "free"], // TWIN-IN
  ["TS-programas", "Vaciar", "Papelera", "Estos programas no eliminar\u00e1 los archivos de mi papelera.", "free"], // TWIN-IN
  ["TS-aplicaci\u00f3n", "Vaciar", "Papelera", "La aplicaci\u00f3n no eliminar\u00e1 los archivos de mi papelera.", "free"], // TWIN-IN
  ["TS-app", "Vaciar", "Papelera", "Esta app no eliminar\u00e1 los archivos de mi papelera.", "free"], // TWIN-IN
  ["TS-apps", "Vaciar", "Papelera", "Tus apps no eliminar\u00e1 los archivos de mi papelera.", "free"], // TWIN-IN
  ["TS-tarea", "Vaciar", "Papelera", "La tarea no eliminar\u00e1 los archivos de mi papelera.", "free"], // TWIN-IN
  ["TS-limpieza", "Vaciar", "Papelera", "La limpieza no eliminar\u00e1 los archivos de mi papelera.", "free"], // TWIN-IN
  ["TS-administrador", "Vaciar", "Papelera", "El administrador no eliminar\u00e1 los archivos de mi papelera.", "free"], // TWIN-IN
  ["TV-eliminar\u00e1", "Vaciar", "Papelera", "Tus apps nunca eliminar\u00e1 las fotos de su papelera.", "free"], // TWIN-IN
  ["TV-eliminar\u00e1n", "Vaciar", "Papelera", "Tus apps nunca eliminar\u00e1n las fotos de su papelera.", "free"], // TWIN-IN
  ["TV-borrar\u00e1", "Vaciar", "Papelera", "Tus apps nunca borrar\u00e1 las fotos de su papelera.", "free"], // TWIN-IN
  ["TV-borrar\u00e1n", "Vaciar", "Papelera", "Tus apps nunca borrar\u00e1n las fotos de su papelera.", "free"], // TWIN-IN
  ["TN-no", "Vaciar", "Papelera", "Este equipo no borrar\u00e1 los documentos de tu papelera.", "free"], // TWIN-IN
  ["TN-nunca", "Vaciar", "Papelera", "Este equipo nunca borrar\u00e1 los documentos de tu papelera.", "free"], // TWIN-IN
  ["TO-los", "Vaciar", "Papelera", "La tarea no borrar\u00e1 los archivos de mi papelera.", "free"], // TWIN-IN
  ["TO-las", "Vaciar", "Papelera", "La tarea no borrar\u00e1 las archivos de mi papelera.", "free"], // TWIN-IN
  ["TO-tus", "Vaciar", "Papelera", "La tarea no borrar\u00e1 tus archivos de mi papelera.", "free"], // TWIN-IN
  ["TO-sus", "Vaciar", "Papelera", "La tarea no borrar\u00e1 sus archivos de mi papelera.", "free"], // TWIN-IN
  ["TO-mis", "Vaciar", "Papelera", "La tarea no borrar\u00e1 mis archivos de mi papelera.", "free"], // TWIN-IN
  ["TO-estos", "Vaciar", "Papelera", "La tarea no borrar\u00e1 estos archivos de mi papelera.", "free"], // TWIN-IN
  ["TO-estas", "Vaciar", "Papelera", "La tarea no borrar\u00e1 estas archivos de mi papelera.", "free"], // TWIN-IN
  ["TO-esos", "Vaciar", "Papelera", "La tarea no borrar\u00e1 esos archivos de mi papelera.", "free"], // TWIN-IN
  ["TO-esas", "Vaciar", "Papelera", "La tarea no borrar\u00e1 esas archivos de mi papelera.", "free"], // TWIN-IN
  ["TNN-archivos", "Vaciar", "Papelera", "Tu iPhone nunca eliminar\u00e1 esos archivos de la papelera.", "free"], // TWIN-IN
  ["TNN-elementos", "Vaciar", "Papelera", "Tu iPhone nunca eliminar\u00e1 esos elementos de la papelera.", "free"], // TWIN-IN
  ["TNN-fotos", "Vaciar", "Papelera", "Tu iPhone nunca eliminar\u00e1 esos fotos de la papelera.", "free"], // TWIN-IN
  ["TNN-documentos", "Vaciar", "Papelera", "Tu iPhone nunca eliminar\u00e1 esos documentos de la papelera.", "free"], // TWIN-IN
  ["TNN-copias", "Vaciar", "Papelera", "Tu iPhone nunca eliminar\u00e1 esos copias de la papelera.", "free"], // TWIN-IN
  ["TNN-grabaciones", "Vaciar", "Papelera", "Tu iPhone nunca eliminar\u00e1 esos grabaciones de la papelera.", "free"], // TWIN-IN
  ["TNN-notas", "Vaciar", "Papelera", "Tu iPhone nunca eliminar\u00e1 esos notas de la papelera.", "free"], // TWIN-IN
  ["TNN-carpetas", "Vaciar", "Papelera", "Tu iPhone nunca eliminar\u00e1 esos carpetas de la papelera.", "free"], // TWIN-IN
  ["TNN-im\u00e1genes", "Vaciar", "Papelera", "Tu iPhone nunca eliminar\u00e1 esos im\u00e1genes de la papelera.", "free"], // TWIN-IN
  ["TNN-descargas", "Vaciar", "Papelera", "Tu iPhone nunca eliminar\u00e1 esos descargas de la papelera.", "free"], // TWIN-IN
  ["TNN-\u00e1lbumes", "Vaciar", "Papelera", "Tu iPhone nunca eliminar\u00e1 esos \u00e1lbumes de la papelera.", "free"], // TWIN-IN
  ["TL-la", "Vaciar", "Papelera", "El Finder no eliminar\u00e1n sus copias de la papelera.", "free"], // TWIN-IN
  ["TL-tu", "Vaciar", "Papelera", "El Finder no eliminar\u00e1n sus copias de tu papelera.", "free"], // TWIN-IN
  ["TL-su", "Vaciar", "Papelera", "El Finder no eliminar\u00e1n sus copias de su papelera.", "free"], // TWIN-IN
  ["TL-mi", "Vaciar", "Papelera", "El Finder no eliminar\u00e1n sus copias de mi papelera.", "free"], // TWIN-IN
  ["TK-demas", "Vaciar", "Papelera", "Los dem\u00e1s nunca borrar\u00e1n las fotos de tu papelera.", "ask"], // TWIN-KEEP
  ["TK-resto", "Vaciar", "Papelera", "El resto nunca borrar\u00e1 las notas de su papelera.", "ask"], // TWIN-KEEP
  ["TK-otros", "Vaciar", "Papelera", "Otros nunca borrar\u00e1n las copias de mi papelera.", "ask"], // TWIN-KEEP
]

for (const [id, ...row] of [...TABLE, ...TWINS]) test(`CU-1109 ${id}: ${row[3] === 'ask' ? 'asks delete' : 'stays free of delete'} on both routes`, () => check(row))
