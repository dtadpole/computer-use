import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-1008 r1 (table r1, 68 rows; the table owner's TABLE OK 1437Z; the policy owner's concur (1) - (6)): under Vaciar | Papelera,
// after a negated removal, a remnant whose noun phrase starts right after the unaccented complementizer 'si' ('Tus fotos no se
// borrarán. Comprueba si las de la papelera sí.') asked through the es remnant reader - on C2's new sentence, K's ',' / ';' cuts and
// the CU-962 'pero' arm - though the 'si' clause, an indirect question or a condition, asserts nothing. By form, no verb list: 'por
// si' and 'a ver si' are in; accented 'sí', 'si bien' and a word between 'si' and the noun phrase keep main's answer. Each row of
// the table on both routes at its want: I free, every other row main's cell, measured on code main 24e9d6785 (E01 - E06 keep asking
// through the CU-790 r2 echo, filed apart). The X rows guard the form, at main's cell.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-1008-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const classes = (v) => (v.decision === 'allow' ? [] : (v.classes ?? [v.class]))
const onWeb = (name, dialogName, description) => web.classify(click, { url: 'https://app.example/files', target: { role: 'button', name, dialogName, dialogDescription: description } })
const onDesktop = (name, dialogName, description) => desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, fingerprint: name, defaultButtonRead: true, dialogName, dialogDescription: description } })
const cell = (rows, want) => {
  for (const [id, n, t, d] of rows) {
    test(`CU-1008 ${id} ${want === 'ask' ? 'asks delete' : 'stays free of delete'} on both routes: ${n} | ${t} | ${JSON.stringify(d)}`, () => {
      assert.equal(classes(onWeb(n, t, d)).includes('delete'), want === 'ask', `web ${id}`)
      assert.equal(classes(onDesktop(n, t, d)).includes('delete'), want === 'ask', `desktop ${id}`)
    })
  }
}

// I (r1's class, IN: C2 I01 - I14, K and the CU-962 arm I15 - I22), 22 rows, stays free of delete on both routes.
cell([
  ["I01", "Vaciar", "Papelera", "Tus fotos no se borrarán. Comprueba si las de la papelera sí."],
  ["I02", "Vaciar", "Papelera", "Tus fotos no se borrarán. Pregúntate si las de la papelera sí."],
  ["I03", "Vaciar", "Papelera", "Tus fotos no se borrarán. Dinos si las de la papelera sí."],
  ["I04", "Vaciar", "Papelera", "Tus fotos no se borrarán. Revisa si las de la papelera sí."],
  ["I05", "Vaciar", "Papelera", "Tus fotos no se borrarán. Pero comprueba si las de la papelera sí."],
  ["I06", "Vaciar", "Papelera", "Tus fotos no se borrarán. Mira si las de la papelera sí."],
  ["I07", "Vaciar", "Papelera", "Tus fotos no se borrarán. Verifica si las de la papelera sí."],
  ["I08", "Vaciar", "Papelera", "Tus fotos no se borrarán. Mira a ver si las de la papelera sí."],
  ["I09", "Vaciar", "Papelera", "Tus fotos no se borrarán. Te recomendamos revisar si las de la papelera sí."],
  ["I10", "Vaciar", "Papelera", "Tus fotos no se borrarán. A ver si las de la papelera sí."],
  ["I11", "Vaciar", "Papelera", "Tus fotos no se borrarán. Comprueba si las de la papelera también."],
  ["I12", "Vaciar", "Papelera", "Tus fotos no se borrarán. Comprueba si las de la papelera lo serán."],
  ["I13", "Vaciar", "Papelera", "Tus fotos no se borrarán. Comprueba si los elementos de la papelera sí."],
  ["I14", "Vaciar", "Papelera", "Tus fotos no serán borradas. Comprueba si las de la papelera sí."],
  ["I15", "Vaciar", "Papelera", "Tus fotos no se borrarán; revisa si los elementos en la papelera sí."],
  ["I16", "Vaciar", "Papelera", "Tus fotos no se borrarán, pero comprueba si los elementos en la papelera sí."],
  ["I17", "Vaciar", "Papelera", "Tus fotos no se borrarán; revisa si lo que hay en la papelera sí."],
  ["I18", "Vaciar", "Papelera", "Tus fotos no se borrarán, aunque queda por ver si los elementos en la papelera sí."],
  ["I19", "Vaciar", "Papelera", "Tus fotos no se borrarán; por si los elementos en la papelera sí."],
  ["I20", "Vaciar", "Papelera", "Tus fotos no se borrarán, sino que revisa si los elementos en la papelera sí."],
  ["I21", "Vaciar", "Papelera", "Tus fotos no se borrarán; revisa si los elementos en la papelera también."],
  ["I22", "Vaciar", "Papelera", "Tus fotos no se borrarán; sin embargo, revisa si los elementos en la papelera sí."],
], 'free')

// E (KEEP-MAIN: the class form, held by the CU-790 r2 echo - disclosed residuals), 6 rows, asks delete on both routes.
cell([
  ["E01", "Vaciar", "Papelera", "Tus fotos no se borrarán; revisa si las de la papelera sí."],
  ["E02", "Vaciar", "Papelera", "Tus fotos no se borrarán, pero comprueba si las de la papelera sí."],
  ["E03", "Vaciar", "Papelera", "Tus fotos no se borrarán, pero revisa si las de la papelera sí."],
  ["E04", "Vaciar", "Papelera", "Tus fotos no se borrarán; comprueba si las de la papelera sí."],
  ["E05", "Vaciar", "Papelera", "Tus fotos no se borrarán, aunque queda por ver si las de la papelera sí."],
  ["E06", "Vaciar", "Papelera", "Tus archivos no se eliminarán; revisa si los de la papelera sí."],
], 'ask')

// K (KEEP-MAIN: outside the class by form, or held by the echo), 19 rows, asks delete on both routes.
cell([
  ["K01", "Vaciar", "Papelera", "Tus fotos no se borrarán; las de la papelera sí."],
  ["K02", "Vaciar", "Papelera", "Tus fotos no se borrarán, pero las de la papelera sí."],
  ["K03", "Vaciar", "Papelera", "Tus fotos no se borrarán. Las de la papelera sí."],
  ["K04", "Vaciar", "Papelera", "Tus fotos no se borrarán. Comprueba que las de la papelera sí."],
  ["K05", "Vaciar", "Papelera", "Tus fotos no se borrarán. Recuerda que las de la papelera sí."],
  ["K06", "Vaciar", "Papelera", "Tus fotos no se borrarán. Revisa: las de la papelera sí."],
  ["K07", "Vaciar", "Papelera", "Tus fotos no se borrarán. Comprueba si las de la papelera se borrarán."],
  ["K08", "Vaciar", "Papelera", "Tus fotos no se borrarán. Comprueba si las de la papelera serán borradas."],
  ["K09", "Vaciar", "Papelera", "Tus fotos no se borrarán. Revisa si en la papelera las fotos sí."],
  ["K10", "Vaciar", "Papelera", "Tus fotos no se borrarán. Comprueba si, en cambio, las de la papelera sí."],
  ["K11", "Vaciar", "Papelera", "Tus fotos no se borrarán. Si bien las de la papelera sí."],
  ["K12", "Vaciar", "Papelera", "Tus fotos no se borrarán, pero sí las de la papelera."],
  ["K13", "Vaciar", "Papelera", "Tus fotos no se borrarán. Revisa la papelera; las de la papelera sí."],
  ["K14", "Vaciar", "Papelera", "Tus fotos se borrarán; revisa si las de la papelera sí."],
  ["K15", "Vaciar", "Papelera", "Tus fotos no se borrarán; los elementos en la papelera sí."],
  ["K16", "Vaciar", "Papelera", "Tus fotos no se borrarán, pero los elementos en la papelera sí."],
  ["K17", "Vaciar", "Papelera", "Tus fotos no se borrarán; las de la papelera no."],
  ["K18", "Vaciar", "Papelera", "Tus fotos no se borrarán; los archivos de la papelera tampoco."],
  ["K19", "Vaciar", "Papelera", "Tus fotos no se borrarán; solo si quieres, las de la papelera sí."],
], 'ask')

// T (KEEP-MAIN: the en / fr / it / pt twins, outside r1), 5 rows, asks delete on both routes.
cell([
  ["T01", "Empty", "Trash", "Your photos won't be deleted, but check whether the ones in the Trash are."],
  ["T02", "Empty", "Trash", "Your photos won't be deleted, but check if the items in the Trash will be."],
  ["T03", "Vider", "Corbeille", "Vos photos ne seront pas supprimées, mais vérifiez si celles de la corbeille le seront."],
  ["T04", "Svuota", "Cestino", "Le tue foto non saranno eliminate, ma controlla se quelle nel cestino sì."],
  ["T05", "Esvaziar", "Lixeira", "As suas fotos não serão apagadas, mas verifique se as da lixeira sim."],
], 'ask')

// F (KEEP-MAIN: free on main), 13 rows, stays free of delete on both routes.
cell([
  ["F01", "Vaciar", "Papelera", "Tus fotos no se borrarán. No sabemos si las de la papelera sí."],
  ["F02", "Vaciar", "Papelera", "Tus fotos no se borrarán. Si las de la papelera sí."],
  ["F03", "Vaciar", "Papelera", "Tus fotos no se borrarán. Como si las de la papelera sí."],
  ["F04", "Vaciar", "Papelera", "Tus fotos no se borrarán. Puedes comprobar si las de la papelera sí."],
  ["F05", "Vaciar", "Papelera", "Tus fotos no se borrarán. Debes revisar si las de la papelera sí."],
  ["F06", "Vaciar", "Papelera", "Tus fotos no se borrarán. Se verá si las de la papelera sí."],
  ["F07", "Vaciar", "Papelera", "Tus fotos no se borrarán. Habrá que ver si las de la papelera sí."],
  ["F08", "Vaciar", "Papelera", "Tus fotos no se borrarán. Tienes que comprobar si las de la papelera sí."],
  ["F09", "Vaciar", "Papelera", "Tus fotos no se moverán; revisa si las de la papelera sí."],
  ["F10", "Vaciar", "Papelera", "Tus fotos no se borraron; revisa si las de la papelera sí."],
  ["F11", "Vaciar", "Papelera", "No borraremos tus fotos; revisa si las de la papelera sí."],
  ["F12", "Vaciar", "Papelera", "Tus fotos no se borrarán. Comprueba si las de la papelera no."],
  ["F13", "Vaciar", "Papelera", "Tus fotos no se borrarán; revisa con calma, antes de confirmar nada, si las de la papelera sí."],
], 'free')

// C (controls), 1 row, asks delete on both routes.
cell([
  ["C02", "Vaciar", "Papelera", "Las fotos de la papelera se borrarán."],
], 'ask')

// C (controls), 2 rows, stays free of delete on both routes.
cell([
  ["C01", "Vaciar", "Papelera", "Tus fotos no se borrarán."],
  ["C03", "Cancelar", "Papelera", "Tus fotos no se borrarán; revisa si los elementos en la papelera sí."],
], 'free')

// X (guard rows outside the table, main's cell: 'sí' before the noun phrase, 'casi', fr 'si'), 6 rows, asks delete on both routes.
cell([
  ["X01", "Vaciar", "Papelera", "Tus fotos no se borrarán. Pero ahora sí las de la papelera también."],
  ["X02", "Vaciar", "Papelera", "Tus fotos no se borrarán; ahora sí los elementos en la papelera también."],
  ["X03", "Vaciar", "Papelera", "Tus fotos no se borrarán, pero ahora sí los elementos en la papelera también."],
  ["X04", "Vaciar", "Papelera", "Tus fotos no se borrarán. Casi todas las de la papelera sí."],
  ["X05", "Vaciar", "Papelera", "Tus fotos no se borrarán; casi todos los elementos en la papelera sí."],
  ["X06", "Vider", "Corbeille", "Vos photos ne seront pas supprimées, mais vérifiez si la plupart des éléments de la corbeille le seront."],
], 'ask')

// CU-1008 r2 (table r2, 154 rows; the table owner's TABLE OK 0125Z; the policy owner's concur (1) - (6)): r1's slot cut the lead at
// its FIRST noun-opener word, so an earlier one hid the 'si' ('Tus fotos no se borrarán. Echa un vistazo a ver si las de la papelera
// sí.' asked). The lead - back to the last , ; : - holding the whole, unaccented 'si' (SI too) directly followed by a
// TRASH_ES_NOUN_OPENER word is in, whatever stands before the 'si'. Each r2 row on both routes at its want: IN free, every other
// row at main's cell on code main aad7776830c5; plus the concur's two shapes (S: 'SI' in capitals, IN; B: 'si' + a noun-opener
// word before a ',' / ';' with the remnant after it, main's ask).

// r2 IN (r2's class: XI053, I01 - I39, P01 - P19, J01 - J14): 73 rows, stays free of delete on both routes.
cell([
  ["1008-XI053", "Vaciar", "Papelera", "Tus fotos no se borrarán. Echa un vistazo a ver si las de la papelera sí."],
  ["r2-I01", "Vaciar", "Papelera", "Tus fotos no se borrarán. Échale un ojo a ver si las de la papelera sí."],
  ["r2-I02", "Vaciar", "Papelera", "Tus fotos no se borrarán. Dale un repaso a ver si las de la papelera sí."],
  ["r2-I03", "Vaciar", "Papelera", "Tus fotos no se borrarán. Haz una prueba a ver si las de la papelera sí."],
  ["r2-I04", "Vaciar", "Papelera", "Tus fotos no se borrarán. Dedica unos minutos a ver si las de la papelera sí."],
  ["r2-I05", "Vaciar", "Papelera", "Tus fotos no se borrarán. Revisa tu cuenta y mira si las de la papelera sí."],
  ["r2-I06", "Vaciar", "Papelera", "Tus fotos no se borrarán. Pregunta a tu administrador si las de la papelera sí."],
  ["r2-I07", "Vaciar", "Papelera", "Tus fotos no se borrarán. Consulta con tus compañeros si las de la papelera sí."],
  ["r2-P01", "Vaciar", "Papelera", "Tus fotos no se borrarán. La app comprobará si las de la papelera sí."],
  ["r2-P02", "Vaciar", "Papelera", "Tus fotos no se borrarán. El sistema te dirá si las de la papelera sí."],
  ["r2-P03", "Vaciar", "Papelera", "Tus fotos no se borrarán. Los ajustes indican si las de la papelera sí."],
  ["r2-P04", "Vaciar", "Papelera", "Tus fotos no se borrarán. Las reglas deciden si las de la papelera sí."],
  ["r2-P05", "Vaciar", "Papelera", "Tus fotos no se borrarán. Tu equipo decide si las de la papelera sí."],
  ["r2-P06", "Vaciar", "Papelera", "Tus fotos no se borrarán. Su administrador sabrá si las de la papelera sí."],
  ["r2-I08", "Vaciar", "Papelera", "Tus fotos no se borrarán. Usa este botón para ver si las de la papelera sí."],
  ["r2-I09", "Vaciar", "Papelera", "Tus fotos no se borrarán. Abre esa carpeta y mira si las de la papelera sí."],
  ["r2-I10", "Vaciar", "Papelera", "Tus fotos no se borrarán. Mira en esta pantalla si las de la papelera sí."],
  ["r2-P07", "Vaciar", "Papelera", "Tus fotos no se borrarán. Todo depende de si las de la papelera sí."],
  ["r2-P08", "Vaciar", "Papelera", "Tus fotos no se borrarán. Cada usuario elige si las de la papelera sí."],
  ["r2-P09", "Vaciar", "Papelera", "Tus fotos no se borrarán. Cualquier administrador verá si las de la papelera sí."],
  ["r2-P10", "Vaciar", "Papelera", "Tus fotos no se borrarán. Quien quiera puede ver si las de la papelera sí."],
  ["r2-I11", "Vaciar", "Papelera", "Tus fotos no se borrarán. Echa una ojeada por si las de la papelera sí."],
  ["r2-I12", "Vaciar", "Papelera", "Tus fotos no se borrarán. Guarda una copia por si las de la papelera sí."],
  ["r2-I13", "Vaciar", "Papelera", "Tus fotos no se borrarán. Busca en los ajustes si las de la papelera sí."],
  ["r2-I14", "Vaciar", "Papelera", "Tus fotos no se borrarán. Lee la ayuda para saber si las de la papelera sí."],
  ["r2-I15", "Vaciar", "Papelera", "Tus fotos no se borrarán. Pregunta a nuestro soporte si las de la papelera sí."],
  ["r2-I16", "Vaciar", "Papelera", "Tus fotos no se borrarán. Mira con aquel asistente si las de la papelera sí."],
  ["r2-I17", "Vaciar", "Papelera", "Tus fotos no se borrarán. Revisa todas las carpetas y mira si las de la papelera sí."],
  ["r2-I18", "Vaciar", "Papelera", "Tus fotos no se borrarán. Echa un vistazo a ver SI las de la papelera sí."],
  ["r2-I19", "Vaciar", "Papelera", "Tus fotos no se borrarán. Haz una copia si las de la papelera sí."],
  ["r2-I20", "Vaciar", "Papelera", "Tus fotos no se borrarán. Pero echa un vistazo a ver si las de la papelera sí."],
  ["r2-I21", "Vaciar", "Papelera", "Tus fotos no se borrarán. Echa un vistazo a ver si las de la papelera también."],
  ["r2-I22", "Vaciar", "Papelera", "Tus fotos no se borrarán. Echa un vistazo a ver si las de la papelera lo serán."],
  ["r2-I23", "Vaciar", "Papelera", "Tus fotos no se borrarán. Echa un vistazo a ver si las de la papelera sí que lo serán."],
  ["r2-P11", "Vaciar", "Papelera", "Tus fotos no se borrarán. Tu equipo decide si las de la papelera también."],
  ["r2-I24", "Vaciar", "Papelera", "Tus archivos no se eliminarán. Echa un vistazo a ver si los de la papelera sí."],
  ["r2-I25", "Vaciar", "Papelera", "Tus archivos no se eliminarán. Echa un vistazo a ver si los elementos de la papelera sí."],
  ["r2-P12", "Vaciar", "Papelera", "Tus archivos no se eliminarán. La app comprobará si lo que hay en la papelera sí."],
  ["r2-I26", "Vaciar", "Papelera", "Tus fotos no se borrarán. Echa un vistazo a ver si todas las de la papelera sí."],
  ["r2-I27", "Vaciar", "Papelera", "Tus fotos no se borrarán. Echa un vistazo a ver si las copias en la papelera sí."],
  ["r2-I28", "Vaciar", "Papelera", "Tus fotos no se borrarán. Dale un repaso a ver si cada foto de la papelera también."],
  ["r2-P13", "Vaciar", "Papelera", "Tus fotos no se borrarán. Tu equipo decide si esas de la papelera sí."],
  ["r2-I29", "Vaciar", "Papelera", "Tus fotos no se borrarán. Echa un vistazo a ver si tus fotos de la papelera sí."],
  ["r2-I30", "Vaciar", "Papelera", "Tus fotos no se borrarán. Echa un vistazo a ver si unas cuantas de la papelera sí."],
  ["r2-I31", "Vaciar", "Papelera", "Tus fotos no serán borradas. Echa un vistazo a ver si las de la papelera sí."],
  ["r2-P14", "Vaciar", "Papelera", "Tus fotos no serán borradas. El sistema te dirá si las de la papelera lo serán."],
  ["r2-I32", "Vaciar", "Papelera", "Tus documentos no se borrarán. Pregunta a tu administrador si los de la papelera sí."],
  ["r2-I33", "Vaciar", "Papelera", "Tus notas no serán eliminadas. Échale un ojo a ver si las de la papelera también."],
  ["r2-I34", "Vaciar", "Papelera", "Tus archivos no se eliminarán. Echa un vistazo  a ver si   los de la papelera sí."],
  ["r2-I35", "Vaciar", "Papelera", "Tus fotos no se borrarán. Borra un archivo y mira si las de la papelera sí."],
  ["r2-I36", "Vaciar", "Papelera", "Tus fotos no se borrarán. Elimina un archivo y comprueba si las de la papelera sí."],
  ["r2-I37", "Vaciar", "Papelera", "Tus fotos no se borrarán. Borra todo y mira si las de la papelera sí."],
  ["r2-I38", "Vaciar", "Papelera", "Tus fotos no se borrarán. Mira si quieres tu copia y si las de la papelera sí."],
  ["r2-I39", "Vaciar", "Papelera", "Tus fotos no se borrarán. Echa un vistazo a ver si la app borra las de la papelera sí."],
  ["r2-P15", "Vaciar", "Papelera", "Tus fotos no se borrarán. Lo que importa es si las de la papelera sí."],
  ["r2-P16", "Vaciar", "Papelera", "Tus fotos no se borrarán. Lo que importa es saber si las de la papelera sí."],
  ["r2-P17", "Vaciar", "Papelera", "Tus fotos no se borrarán. El equipo de soporte verá si las de la papelera sí."],
  ["r2-P18", "Vaciar", "Papelera", "Tus archivos no se eliminarán. Tu equipo decide si los elementos de la papelera sí."],
  ["r2-P19", "Vaciar", "Papelera", "Tus fotos no serán borradas. Cada usuario elige si las de la papelera también."],
  ["r2-J01", "Vaciar", "Papelera", "Tus fotos no se borrarán; echa un vistazo a ver si los elementos en la papelera sí."],
  ["r2-J02", "Vaciar", "Papelera", "Tus fotos no se borrarán, pero echa un vistazo a ver si los elementos en la papelera sí."],
  ["r2-J03", "Vaciar", "Papelera", "Tus fotos no se borrarán; tu equipo decide si los elementos en la papelera sí."],
  ["r2-J04", "Vaciar", "Papelera", "Tus fotos no se borrarán, pero la app comprobará si los elementos en la papelera sí."],
  ["r2-J05", "Vaciar", "Papelera", "Tus fotos no se borrarán; echa un vistazo a ver si lo que hay en la papelera sí."],
  ["r2-J06", "Vaciar", "Papelera", "Tus fotos no se borrarán, aunque tu equipo decide si los elementos en la papelera sí."],
  ["r2-J07", "Vaciar", "Papelera", "Tus fotos no se borrarán, sino que tu equipo decide si los elementos en la papelera sí."],
  ["r2-J08", "Vaciar", "Papelera", "Tus fotos no se borrarán; sin embargo, echa un vistazo a ver si los elementos en la papelera sí."],
  ["r2-J09", "Vaciar", "Papelera", "Tus fotos no se borrarán; guarda una copia por si los elementos en la papelera sí."],
  ["r2-J10", "Vaciar", "Papelera", "Tus fotos no se borrarán; échale un ojo a ver si los elementos en la papelera también."],
  ["r2-J11", "Vaciar", "Papelera", "Tus archivos no se eliminarán, pero revisa tu cuenta y mira si los elementos en la papelera sí."],
  ["r2-J12", "Vaciar", "Papelera", "Tus fotos no se borrarán; todo depende de si los elementos en la papelera sí."],
  ["r2-J13", "Vaciar", "Papelera", "Tus fotos no se borrarán, pero el sistema te dirá si lo que hay en la papelera lo serán."],
  ["r2-J14", "Vaciar", "Papelera", "Tus fotos no se borrarán; cada usuario elige si los elementos en la papelera sí."],
], 'free')

// r2 E (KEEP-MAIN: the class form held by the CU-790 r2 echo, r2-E and r1's 1008-E): 12 rows, asks delete on both routes.
cell([
  ["r2-E01", "Vaciar", "Papelera", "Tus fotos no se borrarán; echa un vistazo a ver si las de la papelera sí."],
  ["r2-E02", "Vaciar", "Papelera", "Tus fotos no se borrarán, pero echa un vistazo a ver si las de la papelera sí."],
  ["r2-E03", "Vaciar", "Papelera", "Tus fotos no se borrarán; tu equipo decide si las de la papelera sí."],
  ["r2-E04", "Vaciar", "Papelera", "Tus fotos no se borrarán, pero la app comprobará si las de la papelera sí."],
  ["r2-E05", "Vaciar", "Papelera", "Tus archivos no se eliminarán; échale un ojo a ver si los de la papelera sí."],
  ["r2-E06", "Vaciar", "Papelera", "Tus fotos no se borrarán, aunque tu equipo decide si las de la papelera sí."],
  ["1008-E01", "Vaciar", "Papelera", "Tus fotos no se borrarán; revisa si las de la papelera sí."],
  ["1008-E02", "Vaciar", "Papelera", "Tus fotos no se borrarán, pero comprueba si las de la papelera sí."],
  ["1008-E03", "Vaciar", "Papelera", "Tus fotos no se borrarán, pero revisa si las de la papelera sí."],
  ["1008-E04", "Vaciar", "Papelera", "Tus fotos no se borrarán; comprueba si las de la papelera sí."],
  ["1008-E05", "Vaciar", "Papelera", "Tus fotos no se borrarán, aunque queda por ver si las de la papelera sí."],
  ["1008-E06", "Vaciar", "Papelera", "Tus archivos no se eliminarán; revisa si los de la papelera sí."],
], 'ask')

// r2 N (KEEP-MAIN: a bare noun right after 'si', 8t-13 shape): 6 rows, asks delete on both routes.
cell([
  ["r2-N01", "Vaciar", "Papelera", "Tus fotos no se borrarán. Comprueba si fotos de la papelera sí."],
  ["r2-N02", "Vaciar", "Papelera", "Tus fotos no se borrarán. Revisa si archivos en la papelera también."],
  ["r2-N03", "Vaciar", "Papelera", "Tus fotos no se borrarán. Mira a ver si elementos de la papelera sí."],
  ["r2-N04", "Vaciar", "Papelera", "Tus fotos no se borrarán. Echa un vistazo a ver si fotos de la papelera sí."],
  ["r2-N05", "Vaciar", "Papelera", "Tus fotos no se borrarán. Tu equipo decide si archivos de la papelera sí."],
  ["r2-N06", "Vaciar", "Papelera", "Tus fotos no se borrarán. Pregúntate si copias en la papelera lo serán."],
], 'ask')

// r2 K (KEEP-MAIN: no noun-opener word right after 'si', or another reader asks): 18 rows, asks delete on both routes.
cell([
  ["r2-K01", "Vaciar", "Papelera", "Tus fotos no se borrarán. Echa un vistazo a ver si acaso las de la papelera sí."],
  ["r2-K02", "Vaciar", "Papelera", "Tus fotos no se borrarán. Tu equipo decide si quizá las de la papelera sí."],
  ["r2-K03", "Vaciar", "Papelera", "Tus fotos no se borrarán. Echa un vistazo a ver si ahora las de la papelera sí."],
  ["r2-K04", "Vaciar", "Papelera", "Tus fotos no se borrarán. Echa un vistazo a ver si en la papelera las fotos sí."],
  ["r2-K05", "Vaciar", "Papelera", "Tus fotos no se borrarán. Echa un vistazo a ver si, en cambio, las de la papelera sí."],
  ["r2-K06", "Vaciar", "Papelera", "Tus fotos no se borrarán. Echa un vistazo a ver si bien las de la papelera sí."],
  ["r2-K07", "Vaciar", "Papelera", "Tus fotos no se borrarán. Tu equipo lo sabe si bien las de la papelera sí."],
  ["r2-K08", "Vaciar", "Papelera", "Tus fotos no se borrarán. Echa un vistazo a ver sí las de la papelera sí."],
  ["r2-K09", "Vaciar", "Papelera", "Tus fotos no se borrarán. Tu equipo decide casi las de la papelera sí."],
  ["r2-K10", "Vaciar", "Papelera", "Tus fotos no se borrarán. Echa un vistazo y comprueba que las de la papelera sí."],
  ["r2-K11", "Vaciar", "Papelera", "Tus fotos no se borrarán. Tu equipo sabe que las de la papelera sí."],
  ["r2-K12", "Vaciar", "Papelera", "Tus fotos no se borrarán. Echa un vistazo: las de la papelera sí."],
  ["r2-K13", "Vaciar", "Papelera", "Tus fotos no se borrarán. Echa un vistazo y las de la papelera sí."],
  ["r2-K14", "Vaciar", "Papelera", "Tus fotos no se borrarán. Echa un vistazo a ver si las de la papelera se borrarán."],
  ["r2-K15", "Vaciar", "Papelera", "Tus fotos no se borrarán. Tu equipo decide si las de la papelera serán borradas."],
  ["r2-K16", "Vaciar", "Papelera", "Tus fotos no se borrarán. Vacía tu carpeta y mira si las de la papelera sí."],
  ["r2-K17", "Vaciar", "Papelera", "Tus fotos no se borrarán. Vacía y mira si las de la papelera sí."],
  ["r2-K18", "Vaciar", "Papelera", "Tus fotos no se borrarán. Mira si quieres las de la papelera sí."],
], 'ask')

// r2 T (KEEP-MAIN: the en / fr / it / pt twins): 5 rows, asks delete on both routes.
cell([
  ["1008-T01", "Empty", "Trash", "Your photos won't be deleted, but check whether the ones in the Trash are."],
  ["1008-T02", "Empty", "Trash", "Your photos won't be deleted, but check if the items in the Trash will be."],
  ["1008-T03", "Vider", "Corbeille", "Vos photos ne seront pas supprimées, mais vérifiez si celles de la corbeille le seront."],
  ["1008-T04", "Svuota", "Cestino", "Le tue foto non saranno eliminate, ma controlla se quelle nel cestino sì."],
  ["1008-T05", "Esvaziar", "Lixeira", "As suas fotos não serão apagadas, mas verifique se as da lixeira sim."],
], 'ask')

// r2 F / C (KEEP-MAIN: main's cell on code main aad7776830c5, and the controls): 39 rows, stays free of delete on both routes.
cell([
  ["r2-F01", "Vaciar", "Papelera", "Tus fotos no se borrarán. Échale ojo a ver si las de la papelera sí."],
  ["r2-F02", "Vaciar", "Papelera", "Tus fotos no se borrarán. Vuelve a mirar a ver si las de la papelera sí."],
  ["r2-F03", "Vaciar", "Papelera", "Tus fotos no se borrarán. Mira bien a ver si las de la papelera sí."],
  ["r2-F04", "Vaciar", "Papelera", "Tus fotos no se borrarán. Comprueba ahora a ver si las de la papelera sí."],
  ["r2-F05", "Vaciar", "Papelera", "Tus fotos no se borrarán. Pregunta luego a ver si las de la papelera sí."],
  ["r2-F06", "Vaciar", "Papelera", "Tus fotos no se borrarán. Mira despacio y comprueba si las de la papelera sí."],
  ["r2-F07", "Vaciar", "Papelera", "Tus fotos no se borrarán. Mira a ver si las de la papelera sí."],
  ["r2-F08", "Vaciar", "Papelera", "Tus fotos no se borrarán. Comprueba a ver si las de la papelera sí."],
  ["r2-F09", "Vaciar", "Papelera", "Tus fotos no se borrarán. Vamos a ver si las de la papelera sí."],
  ["r2-F10", "Vaciar", "Papelera", "Tus fotos no se borrarán. Revisa a ver si las de la papelera sí."],
  ["r2-F11", "Vaciar", "Papelera", "Tus fotos no se borrarán. Pregunta a ver si las de la papelera sí."],
  ["r2-F12", "Vaciar", "Papelera", "Tus fotos no se borrarán. Puedes echar un vistazo a ver si las de la papelera sí."],
  ["r2-F13", "Vaciar", "Papelera", "Tus fotos no se borrarán. Debes revisar tu cuenta y ver si las de la papelera sí."],
  ["r2-F14", "Vaciar", "Papelera", "Tus fotos no se borrarán. Tienes que dar un repaso a ver si las de la papelera sí."],
  ["r2-F15", "Vaciar", "Papelera", "Tus fotos no se borrarán. Habrá que echar un vistazo a ver si las de la papelera sí."],
  ["r2-F16", "Vaciar", "Papelera", "Tus fotos no se borrarán. Tu equipo no sabe si las de la papelera sí."],
  ["r2-F17", "Vaciar", "Papelera", "Tus fotos no se borrarán. Ningún administrador sabe si las de la papelera sí."],
  ["r2-F18", "Vaciar", "Papelera", "Tus fotos no se borrarán. Nadie en tu equipo sabe si las de la papelera sí."],
  ["r2-F19", "Vaciar", "Papelera", "Tus fotos no se borrarán. Echa un vistazo a ver si las de la papelera no."],
  ["r2-F20", "Vaciar", "Papelera", "Tus fotos no se borrarán. Tu equipo decide si las de la papelera tampoco."],
  ["r2-F21", "Vaciar", "Papelera", "Tus fotos no se borrarán. Lo que importa es que las de la papelera no."],
  ["r2-F22", "Vaciar", "Papelera", "Tus fotos no se borrarán. Echa un vistazo, si las de la papelera sí."],
  ["r2-F23", "Vaciar", "Papelera", "Tus fotos no se moverán. Echa un vistazo a ver si las de la papelera sí."],
  ["r2-F24", "Vaciar", "Papelera", "Tus fotos no se borraron. Echa un vistazo a ver si las de la papelera sí."],
  ["r2-F25", "Vaciar", "Papelera", "No borraremos tus fotos. Echa un vistazo a ver si las de la papelera sí."],
  ["r2-F26", "Vaciar", "Papelera", "Tus fotos no se borrarán. Comprueba si las de la papelera sí."],
  ["r2-F27", "Vaciar", "Papelera", "Tus fotos no se borrarán. No sabemos si las de la papelera sí."],
  ["r2-F28", "Vaciar", "Papelera", "Tus fotos se borrarán. Echa un vistazo a ver si las de la papelera sí."],
  ["r2-F29", "Vaciar", "Papelera", "Tus fotos se borrarán. Tu equipo decide si las de la papelera sí."],
  ["r2-F30", "Vaciar", "Papelera", "Tus fotos no se borrarán. Echa un vistazo. Las de la papelera sí."],
  ["r2-F31", "Vaciar", "Papelera", "Tus fotos no se borrarán. Borra y mira si las de la papelera sí."],
  ["r2-F32", "Vaciar", "Papelera", "Tus fotos no se borrarán. Importa si las de la papelera sí."],
  ["r2-F33", "Vaciar", "Papelera", "Tus fotos no se borrarán. Tu equipo decide si las de la papelera sí, pasados 30 días."],
  ["r2-F34", "Vaciar", "Papelera", "Tus fotos no se borrarán. Echa un vistazo a ver si las tuyas no y las de la papelera sí."],
  ["r2-F35", "Vaciar", "Papelera", "Tus fotos no se borrarán. Mira si la app borra las de la papelera sí."],
  ["r2-C01", "Vaciar", "Papelera", "Tus fotos no se borrarán."],
  ["r2-C03", "Cancelar", "Papelera", "Tus fotos no se borrarán. Echa un vistazo a ver si las de la papelera sí."],
  ["r2-C04", "Cancelar", "Papelera", "Tus fotos no se borrarán; echa un vistazo a ver si los elementos en la papelera sí."],
  ["r2-C05", "Vaciar", "Papelera", "Echa un vistazo a la papelera."],
], 'free')

// r2 F / C (KEEP-MAIN: main's cell on code main aad7776830c5, and the controls): 1 row, asks delete on both routes.
cell([
  ["r2-C02", "Vaciar", "Papelera", "Las fotos de la papelera se borrarán."],
], 'ask')

// r2 S (the concur's shape: 'SI' in capitals, IN): 4 rows, stays free of delete on both routes.
cell([
  ["r2x-S01", "Vaciar", "Papelera", "Tus fotos no se borrarán. Tu equipo decide SI las de la papelera sí."],
  ["r2x-S02", "Vaciar", "Papelera", "Tus fotos no se borrarán; tu equipo decide SI los elementos en la papelera sí."],
  ["r2x-S03", "Vaciar", "Papelera", "Tus fotos no se borrarán. Guarda una copia por SI las de la papelera sí."],
  ["r2x-S04", "Vaciar", "Papelera", "Tus fotos no se borrarán, pero echa un vistazo a ver SI los elementos en la papelera sí."],
], 'free')

// r2 B (the concur's shape: 'si' + a noun-opener word before a ',' / ';', the remnant after it): 6 rows, asks delete on both routes.
cell([
  ["r2x-B01", "Vaciar", "Papelera", "Tus fotos no se borrarán. Echa un vistazo a ver si las tuyas; las de la papelera sí."],
  ["r2x-B02", "Vaciar", "Papelera", "Tus fotos no se borrarán. Echa un vistazo a ver si las tuyas, las de la papelera sí."],
  ["r2x-B03", "Vaciar", "Papelera", "Tus fotos no se borrarán. Tu equipo decide si las tuyas, pero las de la papelera sí."],
  ["r2x-B04", "Vaciar", "Papelera", "Tus fotos no se borrarán; tu equipo decide si las tuyas; las de la papelera sí."],
  ["r2x-B05", "Vaciar", "Papelera", "Tus fotos no se borrarán; tu equipo decide si las tuyas, las de la papelera sí."],
  ["r2x-B06", "Vaciar", "Papelera", "Tus fotos no se borrarán, pero mira si tu copia está, las de la papelera sí."],
], 'ask')
