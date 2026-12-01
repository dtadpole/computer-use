import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-985 (table r1 of 1 Dec and its r1a, TABLE OK by cu-researcher 13:34Z; the policy owner's concur with conditions 1-5): the
// CU-962 es remnant after a negated removal, under an emptying button over the Trash, takes three more shapes - asks only, es only.
// C1: the closed concessive list cuts as the es arm's words do - mientras que / aunque / si bien / a pesar de que / pese a que
// anywhere, aun así / por el contrario after ',' or ';' (bare 'mientras' stays out) - and the clause after it is read only as the
// CU-962 remnant (its tail, the subjunctive copula 'lo sean' included for a concessive (Q1), the particle-first head, the Trash noun,
// the auxiliary / 'se' check and the relative mask). C2: a sentence that opens with an es arm cut word (Pero, Sin embargo, No obstante,
// En cambio, Por el contrario, Aun así) and holds no negator of its own takes the immediately preceding sentence of the description
// as the text before the cut - never the title, never two back (F12, F13). C3: the present indicative, reflexive passive and active
// ('no se suprime(n)', 'no suprime'), is a negated removal for the remnant; C1-C3 compose (A14-A16). T: on the new paths only (C1, C2)
// a past or perfect removal lends no remnant (F5, F6, F11); the 'pero' + past ask stays as on main (K2), filed apart. Each connective
// has an asking row and a negated free twin (condition 5); hI1 (CU-975's K3) stays free (condition 4). K1 is the author's sentence
// for the table's 'aunque sí' + Trash noun phrase control (the table names the form, not a sentence). r1a's '...' rows are filled
// with the r1 sentence shape they abbreviate (F19-F23).
// Each row runs on both routes: the es emptying button and Trash title, dialogDescription the phrase. Row ids are the tables'.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-985-'))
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
  // Table r1.
  ['hX1', 'Vaciar', 'Papelera', 'Tus fotos no se suprimirán, mientras que las de la papelera sí.'], // C1
  ['hX2', 'Vaciar', 'Papelera', 'Tus fotos no serán suprimidas, aunque las de la papelera sí.'], // C1
  ['A1', 'Vaciar', 'Papelera', 'Tus álbumes no serán borrados, mientras que todo lo que está en la papelera sí.'], // C1, relative
  ['A2', 'Vaciar', 'Papelera', 'Tus contactos no serán suprimidos, aunque los elementos de la papelera sí lo serán.'], // C1, copula
  ['A3', 'Vaciar', 'Papelera', 'Tus fotos no serán suprimidas, si bien las de la papelera sí.'], // C1
  ['A4', 'Vaciar', 'Papelera', 'Tus fotos no serán suprimidas; aun así, las de la papelera sí.'], // C1, after ';'
  ['hX5', 'Vaciar', 'Papelera', 'Tus fotos no serán suprimidas. Pero las de la papelera sí.'], // C2
  ['A5', 'Vaciar', 'Papelera', 'Tus álbumes no se suprimirán. Sin embargo, los elementos de la papelera sí.'], // C2
  ['A6', 'Vaciar', 'Papelera', 'Tus contactos no serán borrados. Pero sí lo será todo lo de la papelera.'], // C2, particle first
  ['hE4', 'Vaciar', 'Papelera', 'Tus vídeos no se suprimen, pero los de la papelera sí.'], // C3
  ['A7', 'Vaciar', 'Papelera', 'Tus álbumes no se suprimen; sin embargo, los elementos de la papelera sí.'], // C3
  ['A8', 'Vaciar', 'Papelera', 'La limpieza no suprime tus fotos, pero las de la papelera también.'], // C3, active
  // Table r1a.
  ['A9', 'Vaciar', 'Papelera', 'Tus fotos no serán suprimidas, pese a que las de la papelera sí.'], // C1
  ['A10', 'Vaciar', 'Papelera', 'Tus fotos no serán suprimidas, a pesar de que las de la papelera sí.'], // C1
  ['A11', 'Vaciar', 'Papelera', 'Tus álbumes no se suprimirán; por el contrario, los elementos de la papelera sí.'], // C1, after ';'
  ['A12', 'Vaciar', 'Papelera', 'Tus fotos no serán suprimidas. Por el contrario, las de la papelera sí.'], // C2
  ['A13', 'Vaciar', 'Papelera', 'Tus fotos no serán suprimidas. Aun así, las de la papelera sí.'], // C2
  ['A14', 'Vaciar', 'Papelera', 'Tus fotos no se suprimen, mientras que las de la papelera sí.'], // C3 + C1
  ['A15', 'Vaciar', 'Papelera', 'Tus fotos no se suprimen. Pero las de la papelera sí.'], // C3 + C2
  ['A16', 'Vaciar', 'Papelera', 'Tus contactos no se borran. Pero sí lo serán todos los de la papelera.'], // C3 + C2, particle first
  ['Q1', 'Vaciar', 'Papelera', 'Tus fotos no serán suprimidas, aunque las de la papelera lo sean.'], // r1a: ask (the subjunctive copula)
  ['Q2', 'Vaciar', 'Papelera', 'Tus vídeos no se suprimen automáticamente, pero los de la papelera sí.'], // r1a: ask (the TABLE's call)
  // Controls: they ask on main and keep asking.
  ['K1', 'Vaciar', 'Papelera', 'Tus fotos no serán suprimidas, aunque sí las de la papelera.'], // 'aunque sí' + a Trash noun phrase (the author's sentence)
  ['K2', 'Vaciar', 'Papelera', 'Tus fotos no fueron suprimidas, pero las de la papelera sí.'], // 'pero' + past, filed apart
]

const FREE = [
  // Table r1.
  ['F1', 'Vaciar', 'Papelera', 'Tus fotos no serán suprimidas, mientras que las de la papelera no.'], // negated
  ['F2', 'Vaciar', 'Papelera', 'Tus fotos no serán suprimidas, aunque las de la papelera se conservarán.'], // kept verb
  ['F3', 'Vaciar', 'Papelera', 'Tus fotos no se compartirán, mientras que las de la papelera sí.'], // no removal
  ['F4', 'Vaciar', 'Papelera', 'Tus fotos no serán suprimidas, aunque tus contactos sí.'], // no Trash noun
  ['F5', 'Vaciar', 'Papelera', 'Tus fotos no fueron suprimidas, mientras que las de la papelera sí.'], // past (T)
  ['F6', 'Vaciar', 'Papelera', 'Tus fotos no habrían sido suprimidas, aunque las de la papelera sí.'], // counterfactual perfect (T)
  ['F7', 'Vaciar', 'Papelera', 'Las de la papelera sí, aunque tus fotos no serán suprimidas.'], // remnant first
  ['F8', 'Vaciar', 'Papelera', 'Tus fotos no serán suprimidas. Pero las de la papelera tampoco.'], // C2, negated
  ['F9', 'Vaciar', 'Papelera', 'Tus fotos no serán suprimidas. Pero las de la papelera se conservarán.'], // C2, kept verb
  ['F10', 'Vaciar', 'Papelera', 'Tus fotos no serán suprimidas. Pero tus contactos sí.'], // C2, no Trash noun
  ['F11', 'Vaciar', 'Papelera', 'Tus fotos no fueron suprimidas. Pero las de la papelera sí.'], // C2, past (T)
  ['F12', 'Vaciar', 'Papelera', 'Pero las de la papelera sí. Tus fotos no serán suprimidas.'], // C2, remnant first
  ['F13', 'Vaciar', 'Papelera', 'Tus fotos no serán suprimidas. Tus álbumes no se compartirán. Pero los de la papelera sí.'], // C2, never two back
  ['F14', 'Vaciar', 'Papelera', 'Tus vídeos no se suprimen, pero los de la papelera tampoco.'], // C3, negated
  ['F15', 'Vaciar', 'Papelera', 'Tus vídeos no se comparten, pero los de la papelera sí.'], // C3, no removal
  ['F16', 'Vaciar', 'Papelera', 'Tus vídeos no se suprimen, pero tus contactos sí.'], // C3, no Trash noun
  ['F17', 'Vaciar', 'Papelera', 'Tus vídeos no se suprimieron, pero los de la papelera sí.'], // C3, preterite
  ['F18', 'Vaciar', 'Papelera', 'Tus vídeos no se suprimen solos, pero los de la papelera sí, pasados 30 días.'], // C3, retention
  // Table r1a: a negated twin per connective (condition 5), and the C3 compositions' free twins.
  ['F19', 'Vaciar', 'Papelera', 'Tus fotos no serán suprimidas, pese a que las de la papelera tampoco.'],
  ['F20', 'Vaciar', 'Papelera', 'Tus fotos no serán suprimidas, a pesar de que las de la papelera no lo serán.'],
  ['F21', 'Vaciar', 'Papelera', 'Tus álbumes no se suprimirán; por el contrario, los elementos de la papelera tampoco.'],
  ['F22', 'Vaciar', 'Papelera', 'Tus fotos no serán suprimidas. Aun así, las de la papelera tampoco.'],
  ['F23', 'Vaciar', 'Papelera', 'Tus fotos no serán suprimidas, si bien las de la papelera tampoco.'],
  ['F24', 'Vaciar', 'Papelera', 'Tus fotos no se suprimen, mientras que las de la papelera se ordenan.'], // C3 + C1, no removal remnant
  ['F25', 'Vaciar', 'Papelera', 'Tus fotos no se suprimen. Pero tus contactos sí.'], // C3 + C2, no Trash noun
  // Condition 4: C3 lends a remnant only; a positive present stays as on main (CU-975's K3).
  ['hI1', 'Vaciar', 'Papelera', 'Los vídeos de la papelera se suprimen.'],
]

for (const [id, ...row] of ASK) test(`CU-985 ${id}: asks delete on both routes`, () => asks(row))
for (const [id, ...row] of FREE) test(`CU-985 ${id}: stays free of delete on both routes`, () => free(row))
