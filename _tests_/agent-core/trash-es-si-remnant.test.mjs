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
