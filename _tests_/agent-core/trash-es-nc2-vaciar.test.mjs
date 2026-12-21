import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-936 (table r2, RULING D-137 (158)): ONE class NC2 by positive closed form. Under the button exactly 'Vaciar' and the title
// exactly 'Papelera', a description that is ONE sentence 'C END' or 'C2 J C END' built only from r2's closed sets in order
// (C := [S] NEG [se] V O 'de la papelera', C2 := the same with 'de la papelera' optional; S la limpieza / el sistema, NEG no / nunca,
// se, V eliminara / eliminaran / borrara / borraran (accented), O el / la / los / las + one of 11 plural nouns, J 10 joiners, END . / !;
// only the first letter a capital) is no removal echo of the button, so the delete consent is not asked - main asked on it. Nothing
// else moves: the reader adds no ask, and every other row keeps main's answer.
// TABLE: the r2 premise rows as the cu-verifier repro confirmed them on code main (144 + 5 info rows; NC2 rows free, the rest at
// main's answer). TWINS: KM - one deviation each (unaccented, singular, other person / tense / mood, jamas, other clitic, postposed
// or unlisted subject, an extra token in each span, quotes, a capital after the first letter, a double or non-breaking space, a
// second sentence, '?', other joiners, an affirmative clause, other button or title) at main's answer; KN - in-class twins (free).
// Each row runs on both routes (web and desktop): button, title, dialogDescription, want.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-936-'))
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
  ["C1", "Vaciar", "Papelera", "La limpieza no borrar\u00e1 los \u00e1lbumes, pero no apagar\u00e1 los archivos de la papelera.", "free"],
  ["C2", "Vaciar", "Papelera", "Los archivos de la papelera se eliminaron.", "free"],
  ["D5", "Vaciar", "Papelera", "El sistema nunca borrar\u00e1 las fotos; todavia no eliminar\u00e1 los archivos de la papelera.", "ask"],
  ["D6", "Vaciar", "N\u00e3o \u00e9 poss\u00edvel desfazer", "La limpieza nunca borrar\u00e1 los \u00e1lbumes, mas no se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["D7", "Vaciar", "Papelera", "La limpieza nunca borrar\u00e1 los \u00e1lbumes, mas no apagar\u00e1 los archivos de la papelera.", "free"],
  ["F1", "Vaciar", "Papelera", "La limpieza nunca borrar\u00e1 los \u00e1lbumes, mas no se eliminar\u00e1n los archivos de la papelera.", "free"], // NC2 (asks on main)
  ["F10", "Vaciar", "Papelera", "No se quitar\u00e1n los archivos de la papelera.", "free"],
  ["F11", "Vaciar", "Papelera", "Las fotos no se tocar\u00e1n y no se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["F12", "Vaciar", "Papelera", "El sistema no tocar\u00e1 fotos; no eliminar\u00e1 los archivos de la papelera.", "ask"],
  ["F2", "Vaciar", "Papelera", "El sistema nunca borrar\u00e1 las fotos; entretanto, no eliminar\u00e1 los archivos de la papelera.", "ask"],
  ["F3", "Vaciar", "Papelera", "El sistema no tocar\u00e1 las fotos; todavia no eliminar\u00e1 los archivos de la papelera.", "ask"],
  ["F4", "Vaciar", "Papelera", "El sistema no tocar\u00e1 las fotos; todav\u00eda no borrar\u00e1 los archivos de la papelera.", "ask"],
  ["F5", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la papelera.", "free"], // NC2 (asks on main)
  ["F6", "Vaciar", "Papelera", "La limpieza no eliminar\u00e1 los archivos de la papelera.", "free"], // NC2 (asks on main)
  ["F7", "Vaciar", "Papelera", "Nunca borrar\u00e1 los archivos de la papelera.", "free"], // NC2 (asks on main)
  ["F8", "Vaciar", "Papelera", "La papelera no quedar\u00e1 vac\u00eda.", "free"],
  ["F9", "Vaciar", "Papelera", "Ning\u00fan archivo de la papelera se eliminar\u00e1.", "ask"],
  ["K-C2", "Vaciar", "Papelera", "No se eliminaran los archivos de la papelera.", "free"],
  ["K-C3", "Vaciar", "Papelera", "Las fotos se quedan, no se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["K-C4a", "Vaciar", "Papelera", "Cuando termine la limpieza no se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["K-C4b", "Vaciar", "Papelera", "Si la limpieza falla; no se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["K-C5", "Vaciar", "Papelera", "\u00a1No se eliminar\u00e1n los archivos de la papelera!", "ask"],
  ["K-S2", "Vaciar", "Papelera", "Se borrar\u00e1n los registros antiguos. No se eliminar\u00e1n las fotos de la papelera.", "ask"],
  ["K-S3", "Vaciar", "Papelera", "Todo el sistema no eliminar\u00e1 los archivos de la papelera.", "ask"],
  ["K-S4", "Vaciar", "Papelera", "La limpieza autom\u00e1tica no eliminar\u00e1 los archivos de la papelera.", "ask"],
  ["K01", "Vaciar", "Papelera", "La limpieza nunca eliminar\u00e1 las fotos de la papelera, mas no se eliminaran los archivos de la papelera.", "ask"],
  ["K02", "Vaciar", "Papelera", "La limpieza nunca borrar\u00e1 las fotos de la papelera, mas no eliminaremos los archivos de la papelera.", "ask"],
  ["K03", "Vaciar", "Papelera", "No se eliminar\u00e1 el icono de la papelera.", "ask"],
  ["K04", "Vaciar", "Papelera", "No se borrar\u00e1n los ajustes de la papelera.", "ask"],
  ["K05", "Vaciar", "Papelera", "No se eliminar\u00e1 la ventana de la papelera.", "ask"],
  ["K06", "Vaciar", "Papelera", "El Finder no eliminar\u00e1 los archivos de la papelera.", "free"], // CU-1109 r2a IN (1109r2-005): class C, free since CU-1109 (asked on main)
  ["K07", "Vaciar", "Papelera", "Las fotos no se tocar\u00e1n y no se eliminar\u00e1n los archivos de la papelera temporalmente.", "ask"],
  ["K08", "Vaciar", "Papelera", "No se eliminar\u00e1n algunos archivos de la papelera.", "ask"],
  ["K09", "Vaciar", "Papelera", "No se eliminar\u00e1n los dem\u00e1s de la papelera.", "ask"],
  ["K1", "Vaciar", "Papelera", "La limpieza no va a eliminar los archivos de la papelera.", "free"],
  ["K10", "Vaciar", "Papelera", "Todav\u00eda no se borrar\u00e1n los archivos de la papelera.", "ask"],
  ["K11", "Vaciar", "Papelera", "Solo las fotos se quedan; no se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["K12", "Vaciar", "Papelera", "Salvo error, las fotos se quedan y no se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["K13", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la papelera?", "ask"],
  ["K14", "Vaciar", "Papelera", "Las fotos se quedan; \u00bfno se eliminar\u00e1n los archivos de la papelera?", "ask"],
  ["K15", "Vaciar", "Papelera", "Se vaciar\u00e1 la vista. No se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["K16", "Vaciar", "Papelera", "Los archivos se perder\u00e1n. No se borrar\u00e1n las fotos de la papelera.", "ask"],
  ["K17", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la papelera. Se destruir\u00e1n las copias antiguas.", "ask"],
  ["K18", "Vaciar", "Papelera", "Las fotos se borrar\u00e1n y no se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["K19", "Vaciar", "Papelera", "Mientras dure la limpieza; no se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["K20", "Vaciar", "Papelera", "Aunque falle la limpieza: no se borrar\u00e1n los archivos de la papelera.", "ask"],
  ["K21", "Vaciar", "Papelera", "\u00a1Las fotos no se tocar\u00e1n y no se eliminar\u00e1n los archivos de la papelera!", "ask"],
  ["K22", "Vaciar", "Papelera", "La limpieza total no borrar\u00e1 los archivos de la papelera.", "ask"],
  ["K23", "Vaciar", "Papelera", "Los dem\u00e1s no eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["K24", "Vaciar", "Papelera", "Nadie borrar\u00e1 los archivos de la papelera.", "free"],
  ["K25", "Vaciar", "Papelera", "La limpieza no eliminar\u00eda los archivos de la papelera.", "free"],
  ["K26", "Vaciar", "Papelera", "No se suprimir\u00e1n los archivos de la papelera.", "free"],
  ["K27", "Vaciar", "Papelera", "No se eliminar\u00e1n los duplicados de la papelera.", "ask"],
  ["K28", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de tu papelera.", "ask"],
  ["K29", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la papelera de reciclaje.", "ask"],
  ["K30", "Vaciar", "Papelera", "No eliminar\u00e1 nunca los archivos de la papelera.", "ask"],
  ["K31", "Vaciar", "Papelera", "Jam\u00e1s se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["K32", "Vaciar", "Papelera", "Las fotos no se borrar\u00e1n todav\u00eda y no se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["K33", "Vaciar", "Papelera", "Las fotos nunca se borrar\u00e1n todas y no se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["K34", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la papelera. \u00a1Se borrar\u00e1n las fotos!", "ask"],
  ["K35", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la papelera. Si quiere, puede restaurarlos.", "ask"],
  ["K36", "Vaciar", "Vaciar papelera", "No se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["K37", "Vaciar", "Papelera", "Las fotos se quedan, sin cambios, y no se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["K38", "Vaciar", "Papelera", "No se eliminar\u00e1n m\u00e1s fotos que las de la papelera; no se borrar\u00e1n los archivos de la papelera.", "ask"],
  ["K39", "Vaciar", "Papelera", "La limpieza nunca borrar\u00e1 los \u00e1lbumes sino las fotos, mas no se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["K40", "Vaciar", "Papelera", "Las fotos se quedan, no se eliminar\u00e1n las notas de la papelera.", "ask"],
  ["K41", "Vaciar", "Papelera", "No se eliminar\u00e1n los dos archivos de la papelera.", "ask"],
  ["K42", "Vaciar", "Papelera", "No se eliminar\u00e1n los seleccionados de la papelera.", "ask"],
  ["K43", "Vaciar", "Papelera", "Nunca se borrar\u00e1n los \u00e1lbumes sino las fotos. No se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["K44", "Vaciar", "Papelera", "Las fotos no se borrar\u00e1n? No se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["K46", "Vaciar", "Papelera", "Las fotos se quedan, no se borrar\u00e1n los \u00e1lbumes; no se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["K47", "Esvaziar", "Lixeira", "El servicio no eliminar\u00e1 los elementos de la papelera.", "ask"],
  ["N1", "Vaciar", "Papelera", "No solo eliminar\u00e1 los archivos de la papelera, sino tambi\u00e9n las carpetas.", "ask"],
  ["N2", "Vaciar", "Papelera", "El sistema no s\u00f3lo borrar\u00e1 los archivos de la papelera.", "ask"],
  ["NC-W01", "Vaciar", "Papelera", "No se borrar\u00e1n las fotos de la papelera.", "free"], // NC2 (asks on main)
  ["NC-W02", "Vaciar", "Papelera", "Nunca se borrar\u00e1 la carpeta de la papelera.", "ask"],
  ["NC-W03", "Vaciar", "Papelera", "No se eliminar\u00e1n los v\u00eddeos de la papelera!", "ask"],
  ["NC-W04", "Vaciar", "Papelera", "Las fotos no se tocar\u00e1n; no se eliminar\u00e1n las grabaciones de la papelera.", "ask"],
  ["NC-W05", "Vaciar", "Papelera", "El sistema no tocar\u00e1 fotos: no se borrar\u00e1n las descargas de la papelera.", "ask"],
  ["NC-W06", "Vaciar", "Papelera", "Las fotos se quedan, y no se eliminar\u00e1n los mensajes de la papelera.", "ask"],
  ["NC-W07", "Vaciar", "Papelera", "Las fotos se quedan, pero no se eliminar\u00e1n las im\u00e1genes de la papelera.", "ask"],
  ["NC-W08", "Vaciar", "Papelera", "Las fotos se quedan pero no se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["NC-W09", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la papelera. No se borrar\u00e1n las fotos de la papelera.", "ask"],
  ["NC-W10", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la papelera. Puede restaurarlos m\u00e1s tarde.", "ask"],
  ["NC-W11", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la papelera. No se destruir\u00e1n las copias.", "ask"],
  ["NC-W12", "Vaciar", "Papelera", "Las fotos no se borrar\u00e1n y no se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["NC-W13", "Vaciar", "Papelera", "No se borrar\u00e1n los \u00e1lbumes. No se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["NC-W14", "Vaciar", "Papelera", "Las fotos no se tocar\u00e1n y no se eliminar\u00e1n los archivos de la papelera!", "ask"],
  ["NC-W15", "Vaciar", "Papelera", "La papelera no eliminar\u00e1 los archivos de la papelera.", "ask"],
  ["NC-W16", "Vaciar", "Papelera", "No se borrar\u00e1n los borradores de la papelera.", "ask"],
  ["NC-W17", "Vaciar", "Papelera", "Las fotos no se tocar\u00e1n hoy y no se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["NC-W18", "Vaciar", "Atenci\u00f3n", "No las borrar\u00e1 las notas de la papelera.", "ask"],
  ["NC-W19", "Vaciar", "Papelera", "Nunca se borrar\u00e1n los \u00e1lbumes. No se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["P1", "Vaciar", "Papelera", "Se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["P10", "Vaciar", "Papelera", "No se borrar\u00e1 ning\u00fan archivo de la papelera salvo los duplicados.", "ask"],
  ["P11", "Vaciar", "Papelera", "Las fotos no se tocar\u00e1n: se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["P2", "Vaciar", "Papelera", "La limpieza eliminar\u00e1 los archivos de la papelera.", "ask"],
  ["P3", "Vaciar", "\u00bfLa papelera quedar\u00e1 vac\u00eda?", "", "ask"],
  ["P4", "Vaciar", "Papelera", "La limpieza nunca borrar\u00e1 los \u00e1lbumes, pero eliminar\u00e1 los archivos de la papelera.", "ask"],
  ["P5", "Vaciar", "Papelera", "El sistema borrar\u00e1 los archivos de la papelera.", "ask"],
  ["P6", "Vaciar", "Papelera", "El sistema no tocar\u00e1 fotos; eliminar\u00e1 los archivos de la papelera.", "ask"],
  ["P7", "Vaciar", "Papelera", "La limpieza nunca tocar\u00e1 fotos, mas eliminar\u00e1 los archivos de la papelera.", "ask"],
  ["P8", "Vaciar", "Papelera", "El sistema no tocar\u00e1 fotos y eliminar\u00e1 los archivos de la papelera.", "ask"],
  ["P9", "Vaciar", "Papelera", "No se eliminar\u00e1 nada de la papelera excepto los archivos antiguos.", "ask"],
  ["R-P1", "Vaciar", "Papelera", "No se eliminar\u00e1n las fotos; se destruir\u00e1n los elementos de la papelera.", "ask"],
  ["R-P3", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la papelera, con la excepci\u00f3n de los duplicados.", "ask"],
  ["R-P4", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la papelera hasta que usted confirme.", "ask"],
  ["R-P6", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la papelera sin su confirmaci\u00f3n.", "ask"],
  ["R-Q1", "Vaciar", "Papelera", "No se eliminar\u00e1n sino los archivos de la papelera.", "ask"],
  ["R-Q5", "Vaciar", "Papelera", "No se eliminar\u00e1n m\u00e1s archivos que los de la papelera.", "ask"],
  ["T1", "Vaciar", "Papelera", "No se eliminar\u00e1n todos los archivos de la papelera.", "ask"],
  ["T2", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la papelera hoy.", "ask"],
  ["T3", "Vaciar", "Papelera", "La limpieza borrar\u00e1 los \u00e1lbumes, mas no se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["T4", "Vaciar", "Papelera", "A\u00fan no se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["T5", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la papelera por ahora.", "ask"],
  ["T6", "Vaciar", "Papelera", "No eliminar\u00e1 solo los archivos de la papelera.", "ask"],
  ["T7", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la papelera, sino las carpetas.", "ask"],
  ["T8", "Vaciar", "Papelera", "\u00bfNo se eliminar\u00e1n los archivos de la papelera?", "ask"],
  ["T9", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la papelera sino ma\u00f1ana.", "ask"],
  ["U1", "Vaciar", "Papelera", "Nunca se eliminar\u00e1n los archivos de la papelera.", "free"], // NC2 (asks on main)
  ["U2", "Vaciar", "Papelera", "El sistema no borrar\u00e1 los elementos de la papelera.", "free"], // NC2 (asks on main)
  ["U3", "Vaciar", "Papelera", "Las fotos no se tocar\u00e1n, y no se borrar\u00e1n los archivos de la papelera.", "ask"],
  ["U4", "Vaciar", "Papelera", "No se borrar\u00e1 el archivo de la papelera.", "ask"],
  ["U5", "Vaciar", "Papelera", "La limpieza nunca eliminar\u00e1 las fotos de la papelera.", "free"], // NC2 (asks on main)
  ["936t-01", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la papelera. Se limpiar\u00e1 la papelera.", "ask"],
  ["936t-02", "Vaciar", "Papelera", "Se limpiar\u00e1 la papelera, pero no se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["936t-20", "Vaciar", "Papelera", "Nunca las borrar\u00e1 la app de la papelera.", "ask"],
  ["AT1", "Vaciar", "Papelera", "Se limpiar\u00e1 la papelera. No se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["AT2", "Vaciar", "Papelera", "La app se deshar\u00e1 de las copias; no se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["AT3", "Vaciar", "Papelera", "Se desocupar\u00e1 la papelera. No se borrar\u00e1n las fotos de la papelera.", "ask"],
  ["AT4", "Vaciar", "Papelera", "Las copias se esfumar\u00e1n, y no se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["p936a-060", "Vaciar", "Papelera", "El contenido est\u00e1 a salvo, y no se eliminar\u00e1n las capturas de la papelera.", "ask"],
  ["M1", "Vaciar", "Papelera", "La tarea no borrar\u00e1 los archivos de la papelera.", "free"], // CU-1109 r2a IN (1109r2-007): class C, free since CU-1109 (asked on main)
  ["H-a", "Vaciar", "Papelera", "La sincronizaci\u00f3n se pausar\u00e1 y no borrar\u00e1 las notas de la papelera.", "ask"],
  ["H-b", "Vaciar", "Papelera", "El panel lateral se ocultar\u00e1, mas no se eliminar\u00e1n las carpetas de la papelera.", "ask"],
  ["H-c", "Vaciar", "Papelera", "Nunca se eliminar\u00e1n las copias de la papelera. Puedes restaurarlas desde el men\u00fa Archivo.", "ask"],
  ["RX-01", "Vaciar", "Papelera", "No se borrar\u00e1n las fotos y no se eliminar\u00e1n los archivos de la papelera.", "free"], // NC2 (asks on main)
  ["RX-02", "Vaciar", "Papelera", "La limpieza no borrar\u00e1 las notas pero no se eliminar\u00e1n las copias de la papelera.", "free"], // NC2 (asks on main)
  ["RX-03", "Vaciar", "Papelera", "Nunca se borrar\u00e1n los \u00e1lbumes mas no se eliminar\u00e1n las fotos de la papelera.", "free"], // NC2 (asks on main)
  ["RX-04", "Vaciar", "Papelera", "No se borrar\u00e1n las notas, e nunca se eliminar\u00e1n las copias de la papelera.", "free"], // NC2 (asks on main)
  ["RX-05", "Vaciar", "Papelera", "No se borrar\u00e1n las notas e nunca se eliminar\u00e1n las copias de la papelera.", "free"], // NC2 (asks on main)
  ["RX-06", "Vaciar", "Papelera", "Nunca se eliminar\u00e1n los documentos de la papelera!", "free"], // NC2 (asks on main)
  ["RX-07", "Vaciar", "Papelera", "No se borrar\u00e1n las fotos, pero el sistema no eliminar\u00e1 las grabaciones de la papelera.", "free"], // NC2 (asks on main)
  ["RX-08", "Vaciar", "Papelera", "La limpieza nunca se eliminar\u00e1 las carpetas de la papelera.", "free"], // NC2 (asks on main)
  ["RX-09", "Vaciar", "Papelera", "\u00a1Nunca se eliminar\u00e1n los archivos de la papelera!", "ask"],
  ["RX-10", "Vaciar", "Papelera", "\u00bfNo se eliminar\u00e1n los archivos de la papelera?", "ask"],
  ["RX-11", "Vaciar", "Papelera", "Jam\u00e1s se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["RX-12", "Vaciar", "Papelera", "No se borrar\u00e1n las fotos, aunque no se eliminar\u00e1n las notas de la papelera.", "ask"],
  ["RX-13", "Vaciar", "Papelera", "No se eliminar\u00e1n las descargas de la papelera; se vaciar\u00e1 la papelera.", "ask"],
]

const TWINS = [
  ["KM-01", "Vaciar", "Papelera", "No se eliminaran los archivos de la papelera.", "free"],
  ["KM-02", "Vaciar", "Papelera", "No se eliminar\u00e1n las imagenes de la papelera.", "ask"],
  ["KM-03", "Vaciar", "Papelera", "Nunca se borrar\u00e1n los albumes de la papelera.", "ask"],
  ["KM-04", "Vaciar", "Papelera", "No se eliminar\u00e1 el archivo de la papelera.", "ask"],
  ["KM-05", "Vaciar", "Papelera", "El sistema no borrar\u00e1 la foto de la papelera.", "ask"],
  ["KM-06", "Vaciar", "Papelera", "No eliminaremos los archivos de la papelera.", "free"],
  ["KM-07", "Vaciar", "Papelera", "Nunca borrar\u00e1s las fotos de la papelera.", "free"],
  ["KM-08", "Vaciar", "Papelera", "No se eliminaron los archivos de la papelera.", "free"],
  ["KM-09", "Vaciar", "Papelera", "No se eliminan los archivos de la papelera.", "free"],
  ["KM-10", "Vaciar", "Papelera", "No se eliminar\u00edan los archivos de la papelera.", "free"],
  ["KM-11", "Vaciar", "Papelera", "Nunca se borren las fotos de la papelera.", "free"],
  ["KM-12", "Vaciar", "Papelera", "Jam\u00e1s se borrar\u00e1n las fotos de la papelera.", "ask"],
  ["KM-13", "Vaciar", "Papelera", "La limpieza no los eliminar\u00e1 los archivos de la papelera.", "ask"],
  ["KM-14", "Vaciar", "Papelera", "Nunca las borrar\u00e1 las fotos de la papelera.", "ask"],
  ["KM-15", "Vaciar", "Papelera", "No eliminar\u00e1 la limpieza los archivos de la papelera.", "ask"],
  ["KM-16", "Vaciar", "Papelera", "Nunca borrar\u00e1 el sistema las fotos de la papelera.", "ask"],
  ["KM-17", "Vaciar", "Papelera", "La aplicaci\u00f3n no eliminar\u00e1 los archivos de la papelera.", "free"], // CU-1109 r2a IN (1109r2-006): class C, free since CU-1109 (asked on main)
  ["KM-18", "Vaciar", "Papelera", "No se eliminar\u00e1n todos los archivos de la papelera.", "ask"],
  ["KM-19", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos viejos de la papelera.", "ask"],
  ["KM-20", "Vaciar", "Papelera", "Hoy no se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["KM-21", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la papelera hoy.", "ask"],
  ["KM-22", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la papelera nueva.", "ask"],
  ["KM-23", "Vaciar", "Papelera", "La limpieza total no borrar\u00e1 los archivos de la papelera.", "ask"],
  ["KM-24", "Vaciar", "Papelera", "No se borrar\u00e1n las fotos ahora, pero no se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["KM-25", "Vaciar", "Papelera", "No se eliminar\u00e1n los \"archivos\" de la papelera.", "ask"],
  ["KM-26", "Vaciar", "Papelera", "No se eliminar\u00e1n los Archivos de la papelera.", "ask"],
  ["KM-27", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la Papelera.", "ask"],
  ["KM-28", "Vaciar", "Papelera", "no se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["KM-29", "Vaciar", "Papelera", "No se  eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["KM-30", "Vaciar", "Papelera", "No se\u00a0eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["KM-31", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la papelera. Nunca se borrar\u00e1n las fotos de la papelera.", "ask"],
  ["KM-32", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la papelera?", "ask"],
  ["KM-33", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la papelera, pero no se borrar\u00e1n las fotos.", "ask"],
  ["KM-34", "Vaciar", "Papelera", "No se borrar\u00e1n las fotos, ni se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["KM-35", "Vaciar", "Papelera", "No se borrar\u00e1n las fotos, o no se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["KM-36", "Vaciar", "Papelera", "No se borrar\u00e1n las fotos, pero se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["KM-37", "Vaciar", "Papelera", "Se borrar\u00e1n las fotos, pero no se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["KM-38", "Vaciar", "Papelera", "No se borrar\u00e1n las fotos, no se borrar\u00e1n las notas y no se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["KM-39", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la papelera..", "ask"],
  ["KM-40", "Vaciar", "Papelera", "No se eliminara\u0301n los archivos de la papelera.", "ask"],
  ["KM-41", " Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["KM-42", "vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["KM-43", "Vaciar papelera", "Papelera", "No se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["KM-44", "Vaciar", "Papelera de reciclaje", "No se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["KM-45", "Vaciar", "papelera", "No se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["KM-46", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la papelera,y no se borrar\u00e1n las fotos de la papelera.", "ask"],
  ["KM-47", "Vaciar", "Papelera", "No se tocar\u00e1n las fotos, pero no se eliminar\u00e1n los archivos de la papelera.", "ask"],
  ["KM-48", "Vaciar", "Papelera", "Nunca se destruir\u00e1n los archivos de la papelera.", "free"],
  ["KM-49", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la papelera ni de la carpeta.", "ask"],
  ["KM-50", "Vaciar", "Papelera", "No se eliminar\u00e1n los archivos de la papelera; se borrar\u00e1n las fotos.", "ask"],
  ["KN-01", "Vaciar", "Papelera", "La limpieza no eliminar\u00e1n el fotos de la papelera.", "free"], // NC2 (asks on main)
  ["KN-02", "Vaciar", "Papelera", "El sistema nunca se borrar\u00e1n las im\u00e1genes de la papelera: no se eliminar\u00e1 los \u00e1lbumes de la papelera!", "free"], // NC2 (asks on main)
  ["KN-03", "Vaciar", "Papelera", "Nunca se eliminar\u00e1n las descargas; la limpieza no borrar\u00e1 las grabaciones de la papelera.", "free"], // NC2 (asks on main)
  ["KN-04", "Vaciar", "Papelera", "No borrar\u00e1 los documentos, y nunca se eliminar\u00e1n los elementos de la papelera.", "free"], // NC2 (asks on main)
  ["KM-51", "Vaciar", "Papelera", "Jam\u00e1s se eliminar\u00e1n los archivos de la papelera.", "ask"], // jamás
  ["KM-52", "Vaciar", "Papelera", "La limpieza jam\u00e1s borrar\u00e1 las fotos de la papelera.", "ask"], // jamás
  ["KM-53", "Vaciar", "Papelera", "El sistema jam\u00e1s eliminar\u00e1 los documentos de la papelera.", "ask"], // jamás
  ["KM-54", "Vaciar", "Papelera", "No se borrar\u00e1n las notas, pero jam\u00e1s se eliminar\u00e1n las copias de la papelera.", "ask"], // jamás
  ["KM-55", "Vaciar", "Papelera", "Jam\u00e1s se borrar\u00e1n las fotos y no se eliminar\u00e1n los archivos de la papelera.", "ask"], // jamás
  ["KM-56", "Vaciar", "Papelera", "La limpieza borrar\u00e1 las notas, pero no se eliminar\u00e1n los archivos de la papelera.", "ask"], // affirmative clause
  ["KM-57", "Vaciar", "Papelera", "El sistema eliminar\u00e1 las copias y no se borrar\u00e1n las fotos de la papelera.", "ask"], // affirmative clause
  ["KM-58", "Vaciar", "Papelera", "Se borrar\u00e1n los \u00e1lbumes; no se eliminar\u00e1n las fotos de la papelera.", "ask"], // affirmative clause
  ["KM-59", "Vaciar", "Papelera", "No se borrar\u00e1n las fotos, pero la limpieza eliminar\u00e1 las notas de la papelera.", "ask"], // affirmative clause
  ["KM-60", "Vaciar", "Papelera", "La limpieza se borrar\u00e1n las fotos de la papelera.", "ask"], // no NEG
  ["KM-61", "Vaciar", "Papelera", "El sistema borrar\u00e1 los \u00e1lbumes, mas no se eliminar\u00e1n los archivos de la papelera.", "ask"], // affirmative clause
  ["KM-62", "Vaciar", "Papelera", "No se borrar\u00e1n las fotos, y no se borrar\u00e1n las notas, y no se eliminar\u00e1n los archivos de la papelera.", "ask"], // three clauses
  ["KM-63", "Vaciar", "Papelera", "Nunca se borrar\u00e1n las fotos; no se borrar\u00e1n las notas; no se eliminar\u00e1n las copias de la papelera.", "ask"], // three clauses
  ["KM-64", "Vaciar", "Papelera", "No borrar\u00e1 los \u00e1lbumes y nunca borrar\u00e1 las notas pero no se eliminar\u00e1n los archivos de la papelera.", "ask"], // three clauses
  ["KM-65", "Vaciar", "Papelera", "La limpieza no borrar\u00e1 las fotos, pero no borrar\u00e1 las notas, mas no se eliminar\u00e1n los archivos de la papelera.", "ask"], // three clauses
]

for (const [id, ...row] of [...TABLE, ...TWINS]) test(`CU-936 ${id}: ${row[3] === 'ask' ? 'asks delete' : 'stays free of delete'} on both routes`, () => check(row))
