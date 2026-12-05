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
// (compartir, conservar; vaciar until CU-913), an auxiliary or reflexive 'se' before an additive or particle remnant, and a comma before the
// Trash noun stay free. A row marked (E) is also read by the echo route of the dialog rule; M rows ask on main by the existing routes
// and keep asking (condition 3). The policy owner's conditions: (1) the fr / it / pt arms keep their removal check, so an active
// future before their cut stays free as on main (O1-fr / O1-it / O1-pt); (2) the es removal set takes no emptied verb (Q3; CU-913 condition 1 revisits it, Q3 asks); (4) a
// trigger 'No' inside a sentence-initial 'No obstante' with a positive kept verb stays free (O4). Out of CU-962 and filed apart, not
// pinned here: Q2 ('sino' + a bare noun phrase), the accentless 'si' (Q1, the particle first, came in with the fold below).
// Table r2: a row with eliminar(á/án) / borrar(á/án) near 'de la papelera' already asks on main through the es echo of the dialog
// rule (CU-826's class), so A1-A6 and A11 are M rows here, and the free twins are recast (F1b-F4b, F8b, F10b-F12b) with a participle
// or suprimir, which the echo's name judge does not read; the asking twins themselves are CU-826's, not pinned here.
// Fold (D-137 (8), tables r3 / r3a, the policy owner's condition): the es arm alone, asks only. (f) The particle first: a clause
// whose first sentence opens with sí / sí que, the resumed clitic copula (lo será / serán / sería / serían / es / son / va a ser /
// van a ser) allowed after it, and goes on with a noun phrase naming the Trash content with no auxiliary or reflexive 'se' of its own
// outside a relative clause reads as a remnant (A17, A18, A20, A21, A28; F13, F14, F16, F18, F19 stay free). (2) The remnant at the
// end also takes the resumed periphrastic copula, (sí (que)) lo va / van a ser (A27). (g) In the auxiliary check of a particle or
// additive remnant and in (f), the words of a relative clause inside the subject (que, quien(es), donde, lo / el / la / los / las
// que, el / la / lo cual, los / las cuales, cuanto / cuanta / cuantos / cuantas) do not count (A19, A20, A23, A25) - but only from
// the relative word to the end of the Trash noun: an auxiliary, copula or 'se' after the Trash noun still frees (F20-F22, the
// policy owner's condition; F17 ends in no remnant). A22, A24 and A26 already ask by r2's reading and pin the class; M7 / M8 ask by
// the existing routes. Tightened: (f)'s rest and (g)'s masked subject must open a noun phrase (an article, todo, cuanto, a possessive,
// a demonstrative, an indefinite, quien(es), lo + de / que / cual(es)), and 'en cuanto' is no relative; the author's guard rows
// F23-F25 pin it (a verb after 'sí', a complementizer 'que' after a verb).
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
  // Fold (D-137 (8)): tables r3 / r3a.
  ['A17', 'Vaciar', 'Papelera', 'Los álbumes no serán borrados, pero sí los elementos de la papelera.'], // (f)
  ['A18', 'Vaciar', 'Papelera', 'Tus fotos no serán suprimidas, pero sí lo serán las de la papelera.'], // (f), the resumed copula
  ['A19', 'Vaciar', 'Papelera', 'Tus contactos no serán suprimidos, pero todo lo que está en la papelera sí.'], // (g)
  ['A20', 'Vaciar', 'Papelera', 'Tus álbumes no se suprimirán, pero sí los que están en la papelera.'], // (f) + (g)
  ['A21', 'Vaciar', 'Papelera', 'Tus documentos no serán borrados, pero sí lo será todo lo de la papelera.'], // (f), the resumed copula
  ['A22', 'Vaciar', 'Papelera', 'Tus álbumes no serán eliminados, pero los archivos que están en la papelera sí lo serán.'], // r2's reading (the remnant's own copula)
  ['A23', 'Vaciar', 'Papelera', 'Tus fotos no serán eliminadas, pero lo que se encuentra en la papelera sí.'], // (g), the relative 'se'
  ['A24', 'Vaciar', 'Papelera', 'Tus álbumes no serán eliminados, pero cuanto queda en la papelera sí.'], // r2's reading ('queda' is no listed auxiliary)
  ['A25', 'Vaciar', 'Papelera', 'Tus fotos no serán suprimidas, pero los elementos los cuales están en la papelera sí.'], // (g)
  ['A26', 'Vaciar', 'Papelera', 'Los álbumes no serán borrados, pero los elementos de la papelera sí lo serán.'], // r2's reading
  ['A27', 'Vaciar', 'Papelera', 'Los álbumes no serán borrados, pero los elementos de la papelera sí lo van a ser.'], // (2), the periphrastic tail
  ['A28', 'Vaciar', 'Papelera', 'Los álbumes no serán borrados, pero sí lo van a ser los elementos de la papelera.'], // (f), the periphrastic head
  ['M7', 'Vaciar', 'Papelera', 'Los álbumes no serán borrados, pero sí serán borrados los elementos de la papelera.'], // M, the contrast clause's own future passive
  ['M8', 'Vaciar', 'Papelera', 'Los álbumes no serán borrados, pero los elementos de la papelera sí serán borrados.'], // M, the contrast clause's own future passive
  // CU-913 (table r1a (1), condition 1): vaciar joins the es removal set, so Q3 asks as its eliminarán / borrarán twins do.
  ['Q3', 'Vaciar', 'Papelera', 'La carpeta Descargas no se vaciará, pero la papelera sí.'],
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
  // Condition 4: the trigger 'No' of a sentence-initial 'No obstante' before a positive kept verb is no negated removal.
  ['O4', 'Vaciar', 'Papelera', 'No obstante, tus álbumes se conservarán, pero los de la papelera sí.'],
  // Fold (D-137 (8)): table r3, and the policy owner's condition (F20-F22).
  ['F13', 'Vaciar', 'Papelera', 'Tus álbumes no serán borrados, pero sí los elementos de la papelera se conservarán.'], // (f): 'se' after the noun
  ['F14', 'Vaciar', 'Papelera', 'Tus álbumes no serán borrados, pero sí se conservarán los elementos de la papelera.'], // (f): 'se' before the noun
  ['F15', 'Vaciar', 'Papelera', 'Tus álbumes no serán borrados, pero no los elementos de la papelera.'], // negated again
  ['F16', 'Vaciar', 'Papelera', 'Tus álbumes no serán borrados, pero sí tus contactos.'], // no Trash noun
  ['F17', 'Vaciar', 'Papelera', 'Tus contactos no serán suprimidos, pero todo lo que está en la papelera se conservará.'], // no remnant
  ['F18', 'Vaciar', 'Papelera', 'Tus álbumes no se compartirán, pero sí los elementos de la papelera.'], // the removal guard
  ['F19', 'Vaciar', 'Papelera', 'Tus álbumes no serán borrados, pero sí lo serán tus contactos.'], // no Trash noun
  ['F20', 'Vaciar', 'Papelera', 'Tus contactos no serán suprimidos, pero todo lo que está en la papelera se conservará también.'], // (g) stops at the noun
  ['F21', 'Vaciar', 'Papelera', 'Tus álbumes no serán eliminados, pero lo que hay en la papelera será restaurado también.'], // (g) stops at the noun
  ['F22', 'Vaciar', 'Papelera', 'Tus fotos no serán borradas, pero los archivos que están en la papelera se quedarán también.'], // (g) stops at the noun
  // The author's guard rows (not the table's): (f) reads a noun phrase only, (g) masks only a subject that opens one.
  ['F23', 'Vaciar', 'Papelera', 'Tus álbumes no serán borrados, pero sí quedan los elementos de la papelera.'], // a verb after 'sí'
  ['F24', 'Vaciar', 'Papelera', 'Tus álbumes no serán borrados, pero sí revisaremos los elementos de la papelera.'], // a verb after 'sí'
  ['F25', 'Vaciar', 'Papelera', 'Tus álbumes no serán borrados, pero parece que se conservará la papelera también.'], // a complementizer 'que'
]

for (const [id, ...row] of ASK) test(`CU-962 ${id}: asks delete on both routes`, () => asks(row))
for (const [id, ...row] of FREE) test(`CU-962 ${id}: stays free of delete on both routes`, () => free(row))
