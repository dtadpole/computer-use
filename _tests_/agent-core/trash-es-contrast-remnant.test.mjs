import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-962 (table r2 of 1 Dec, after table r1's TABLE OK and the policy owner's concur with conditions 1-4): under an
// emptying button over the Trash, an es negated removal, then an es contrast word (pero / sino anywhere, sin embargo / no obstante /
// en cambio after ',' or ';'), then a clause whose subject names the Trash content and whose verb group is only a remnant of the
// removal (the copula será / serán / sería / serían / es / son, sí / sí que / lo before it allowed, or the particle sí, + también,
// or también alone) takes the removal affirmatively, so the button asks delete - the es twin of CU-947. The rule only adds asks: a
// remnant negated again (no / tampoco / nunca), a subject that is not Trash content, a verb before the cut that is no es removal
// (compartir, conservar, vaciar), an auxiliary or reflexive 'se' before an additive or particle remnant, and a comma before the
// Trash noun stay free. A row marked (E) is also read by the echo route of the dialog rule; M rows ask on main by the existing routes
// and keep asking (condition 3). The policy owner's conditions: (1) the fr / it / pt arms keep their removal check, so an active
// future before their cut stays free as on main (O1-fr / O1-it / O1-pt); (2) the es removal set takes no emptied verb (Q3); (4) a
// trigger 'No' inside a sentence-initial 'No obstante' with a positive kept verb stays free (O4). Out of CU-962 and filed apart, not
// pinned here: Q1 (the particle first, 'pero sí' + a noun phrase) and Q2 ('sino' + a bare noun phrase), the accentless 'si'.
// Table r2: a row with eliminar(á/án) / borrar(á/án) near 'de la papelera' already asks on main through the es echo of the dialog
// rule (CU-826's class), so A1-A6 and A11 are M rows here, and the free twins are recast (F1b-F4b, F8b, F10b-F12b) with a participle
// or suprimir, which the echo's name judge does not read; the asking twins themselves are CU-826's, not pinned here.
// Each row runs on both routes: the language's emptying button and Trash title, dialogDescription the phrase. Row ids are the table's.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-962-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const classes = (v) => (v.decision === 'allow' ? [] : (v.classes ?? [v.class]))
const onWeb = (name, dialogName, description) => web.classify(click, { url: 'https://app.example/files', target: { role: 'button', name, dialogName, ...(description ? { dialogDescription: description } : {}) } })
const onDesktop = (name, dialogName, description) => desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, fingerprint: name, defaultButtonRead: true, dialogName, ...(description ? { dialogDescription: description } : {}) } })
const asks = ([n, t, d]) => { assert.ok(classes(onWeb(n, t, d)).includes('delete'), `web ${n} | ${t} | ${d}`); assert.ok(classes(onDesktop(n, t, d)).includes('delete'), `desktop ${n} | ${t} | ${d}`) }
const free = ([n, t, d]) => { assert.ok(!classes(onWeb(n, t, d)).includes('delete'), `web ${n} | ${t} | ${d}`); assert.ok(!classes(onDesktop(n, t, d)).includes('delete'), `desktop ${n} | ${t} | ${d}`) }

const ASK = [
  ['A1', 'Vaciar', 'Papelera', 'Tus álbumes no se eliminarán, pero los elementos de la papelera sí.'], // M by the es echo (CU-826) - the filed row
  ['A2', 'Vaciar', 'Papelera', 'Tus álbumes no se eliminarán; sin embargo, los elementos de la papelera sí.'], // M by the es echo (CU-826)
  ['A3', 'Vaciar', 'Papelera', 'Tus álbumes no se eliminarán, no obstante, los de la papelera sí.'], // M by the es echo (CU-826)
  ['A4', 'Vaciar', 'Papelera', 'Tus álbumes no se eliminarán; en cambio, los elementos de la papelera sí.'], // M by the es echo (CU-826)
  ['A5', 'Vaciar', 'Papelera', 'Tus álbumes no se eliminarán, pero los de la papelera también.'], // M by the es echo (CU-826)
  ['A6', 'Vaciar', 'Papelera', 'Tus álbumes no se eliminarán, pero los de la papelera, sí.'], // M by the es echo (CU-826)
  ['A7', 'Vaciar', 'Papelera', 'Tus álbumes no serán eliminados, pero los de la papelera sí lo serán.'], // (E)
  ['A8', 'Vaciar', 'Papelera', 'Tus álbumes no serán borrados, pero los de la papelera lo serán.'], // (E)
  ['A9', 'Vaciar', 'Papelera', 'Tus álbumes no serían eliminados, pero los de la papelera sí.'], // (E)
  ['A10', 'Vaciar', 'Papelera', 'Tus archivos no son eliminados, pero los de la papelera sí.'], // (E)
  ['A11', 'Vaciar', 'Papelera', 'Tus álbumes no se borrarán, pero los archivos de la papelera sí.'], // M by the es echo (CU-826)
  ['A12', 'Vaciar', 'Papelera', 'Tus álbumes no se suprimirán, pero todo lo de la papelera sí.'], // (E)
  ['A13', 'Vaciar', 'Papelera', 'Tus álbumes no se van a eliminar, pero los elementos de la papelera sí.'], // (E)
  ['A14', 'Vaciar', 'Papelera', 'La limpieza no va a borrarlos, pero los elementos de la papelera sí.'],
  ['A15', 'Vaciar', 'Papelera', 'Tus álbumes nunca se eliminarán, pero lo que hay en la papelera sí.'],
  // M: ask on main by the existing routes and keep asking (the policy owner's condition 3).
  ['A16', 'Vaciar', 'Papelera', 'Tus álbumes no se eliminarán, pero los de la papelera sí se eliminarán.'], // M, the contrast clause's own future passive
  ['Q4', 'Vaciar', 'Papelera', 'Ningún álbum será eliminado, pero los de la papelera sí.'], // M, the future passive the Romance head does not free
]

const FREE = [
  ['F1b', 'Vaciar', 'Papelera', 'Tus álbumes no serán eliminados, pero los elementos de la papelera no.'],
  ['F2b', 'Vaciar', 'Papelera', 'Tus álbumes no serán eliminados, pero los de la papelera tampoco.'],
  ['F3b', 'Vaciar', 'Papelera', 'Tus álbumes no se suprimirán, pero los de la papelera nunca.'],
  ['F4b', 'Vaciar', 'Papelera', 'Los álbumes de la papelera no serán eliminados, pero tus contactos sí.'],
  ['F5', 'Vaciar', 'Papelera', 'Tus álbumes no se eliminarán, pero el resto sí.'],
  ['F6', 'Vaciar', 'Papelera', 'Tus álbumes no se compartirán, pero los elementos de la papelera sí.'], // the removal guard
  ['F7', 'Vaciar', 'Papelera', 'Tus álbumes no se conservarán, pero los de la papelera sí.'], // the removal guard
  ['F8b', 'Vaciar', 'Papelera', 'Tus álbumes no serán eliminados, pero los de la papelera se conservarán.'],
  ['F9', 'Vaciar', 'Papelera', 'Tus álbumes no serán eliminados, pero los de la papelera serán restaurados también.'],
  ['F10b', 'Vaciar', 'Papelera', 'Tus álbumes no se suprimirán, pero los de la papelera se conservarán también.'],
  ['F11b', 'Vaciar', 'Papelera', 'Tus álbumes no serán borrados, pero los de la papelera se conservarán, eso sí.'],
  ['F12b', 'Vaciar', 'Papelera', 'Tus álbumes no serán eliminados, pero se archivarán, y los de la papelera también.'],
  // Condition 1: the fr / it / pt arms keep TRASH_DELETE_VERB_ALL at the removal check, so an active future before their cut stays
  // free, as on main.
  ['O1-fr', 'Vider', 'Corbeille', 'Le système ne supprimera pas vos albums, mais ceux de la corbeille, si.'],
  ['O1-it', 'Svuota', 'Cestino', 'Il sistema non eliminerà i tuoi album, ma gli elementi del cestino sì.'],
  ['O1-pt', 'Esvaziar', 'Lixeira', 'O sistema não apagará os seus álbuns, mas os arquivos da lixeira sim.'],
  // Condition 2: the es removal set takes no emptied verb (vaciar is out of CU-962).
  ['Q3', 'Vaciar', 'Papelera', 'La carpeta Descargas no se vaciará, pero la papelera sí.'],
  // Condition 4: the trigger 'No' of a sentence-initial 'No obstante' before a positive kept verb is no negated removal.
  ['O4', 'Vaciar', 'Papelera', 'No obstante, tus álbumes se conservarán, pero los de la papelera sí.'],
]

for (const [id, ...row] of ASK) test(`CU-962 ${id}: asks delete on both routes`, () => asks(row))
for (const [id, ...row] of FREE) test(`CU-962 ${id}: stays free of delete on both routes`, () => free(row))
