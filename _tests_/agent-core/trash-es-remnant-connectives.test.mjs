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
// CU-985 fold (tables r1b-r1h and r1i, D-137 (13)): J - on C1 / C2 a removal lends only as the negated clause's own predicate, so
// removals in subordinate clauses and adjuncts under a negated non-removal head go free (F26-F52); K - any asserting contrast or
// concessive opener asks (A28-A43), a non-asserting one or a negated / non-Trash remnant stays free (F53-F62, F64, F65; F63 / F66
// keep asking, r1i). A23 / A24 (gerund, enclitic infinitive) are residual checks, not built; F34 is the en control (Empty / Trash).
// Table r1i's build condition (D-119): the non-asserting class reads its members' variants by structure, '.'- and ';'-joined
// (F67-F78); F79-F81 are their 'no se <future>;' twins, which a main path asks, so they keep asking.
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
  // CU-985 fold, tables r1b-r1d: J keeps the removal that is the negated clause's own predicate (J2's finite-headed chains).
  ['A17', 'Vaciar', 'Papelera', 'Tus fotos no podrán ser borradas, aunque las de la papelera sí.'], // finite modal + ser + participle
  ['A18', 'Vaciar', 'Papelera', 'Tus álbumes nunca van a ser suprimidos. Pero los de la papelera sí.'], // C2, ir a + ser + participle
  ['A19', 'Vaciar', 'Papelera', 'Tus fotos no serán nunca eliminadas, mientras que las de la papelera sí.'], // adverb inside the chain
  ['A20', 'Vaciar', 'Papelera', 'Tus contactos no quedarán borrados, aunque los de la papelera sí.'], // quedar (r1c's wording)
  ['A21', 'Vaciar', 'Papelera', 'Tus fotos no se podrán borrar, si bien las de la papelera sí.'], // finite modal + infinitive
  ['A22', 'Vaciar', 'Papelera', 'Tus fotos no van a poder ser borradas, aunque las de la papelera sí.'], // non-finite modal in the chain
  ['A25', 'Vaciar', 'Papelera', 'Tus notas no se borrarán cuando las abras, aunque las de la papelera sí.'], // subordinate clause after the removal
  ['A26', 'Vaciar', 'Papelera', 'Ningún álbum de tu biblioteca será borrado, aunque los de la papelera sí.'], // determiner negator's noun phrase
  ['A27', 'Vaciar', 'Papelera', 'Nada se borrará. Pero los elementos de la papelera sí.'], // pronoun negator, C2
  // Tables r1e-r1h: K, any asserting contrast or concessive opener (C1 after ',' / ';' or an anywhere connective; C2 any opener).
  ['A28', 'Vaciar', 'Papelera', 'Tus notas no serán borradas. Con todo, las de la papelera sí.'],
  ['A29', 'Vaciar', 'Papelera', 'Tus fotos no serán suprimidas, mas las de la papelera sí.'],
  ['A30', 'Vaciar', 'Papelera', 'Tus fotos no se borran; ahora bien, las de la papelera sí.'],
  ['A31', 'Vaciar', 'Papelera', 'Tus archivos no serán eliminados, en tanto que los de la papelera sí.'],
  ['A32', 'Vaciar', 'Papelera', 'Tus fotos no se suprimirán. De todos modos, las de la papelera sí.'],
  ['A33', 'Vaciar', 'Papelera', 'Tus álbumes no serán borrados; así y todo, los de la papelera sí.'],
  ['A34', 'Vaciar', 'Papelera', 'Tus notas no se eliminarán, y eso que las de la papelera sí.'],
  ['A35', 'Vaciar', 'Papelera', 'Tus fotos no serán suprimidas. Al contrario, las de la papelera sí.'],
  ['A36', 'Vaciar', 'Papelera', 'Tus contactos no se suprimirán. Aunque los de la papelera sí.'],
  ['A37', 'Vaciar', 'Papelera', 'Tus fotos no se borrarán. En cualquier caso, las de la papelera sí.'],
  ['A38', 'Vaciar', 'Papelera', 'Tus notas no serán eliminadas; por lo demás, las de la papelera sí.'],
  ['A39', 'Vaciar', 'Papelera', 'Tus álbumes no se suprimirán. Sea como sea, los de la papelera sí.'],
  ['A40', 'Vaciar', 'Papelera', 'Tus fotos no serán borradas; por su parte, las de la papelera sí.'],
  ['A41', 'Vaciar', 'Papelera', 'Tus mensajes no serán suprimidos, aun cuando los de la papelera sí.'], // 'aun cuando' + bare 'sí' asserts
  ['A42', 'Vaciar', 'Papelera', 'Tus notas no se borrarán. No obstante, las de la papelera sí.'], // a fixed connective's 'no' is no negator
  ['A43', 'Vaciar', 'Papelera', 'Tus fotos no serán eliminadas; no obstante, las de la papelera sí.'],
  // Table r1i: a main path asks these, so they keep asking - the non-asserting class decides only what K newly asks.
  ['F63', 'Vaciar', 'Papelera', 'Tus fotos no se borrarán, a no ser que las de la papelera sí.'],
  ['F66', 'Vaciar', 'Papelera', 'Tus fotos no se borrarán, como si las de la papelera sí.'],
  // Table r1i's build condition: the variants' ';'-joined twins after 'no se <future>'.
  ['F79', 'Vaciar', 'Papelera', 'Tus notas no se borrarán; sólo si quieres, las de la papelera sí.'], // asks on main - keep-ask (D-136 (8))
  ['F80', 'Vaciar', 'Papelera', 'Tus álbumes no se eliminarán; en el caso de que lo confirmes, los de la papelera sí.'], // asks on main - keep-ask (D-136 (8))
  ['F81', 'Vaciar', 'Papelera', 'Tus fotos no se borrarán; mientras no lo impidas, las de la papelera sí.'], // asks on main - keep-ask (D-136 (8))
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
  // CU-985 fold, table r1b: J - a removal in an adjunct, absolute or noun-modifying participle or infinitive under a negated
  // non-removal head lends nothing (F34 the en control).
  ['F26', 'Vaciar', 'Papelera', 'Tus fotos no se podrán recuperar una vez borradas, aunque las de la papelera sí.'],
  ['F27', 'Vaciar', 'Papelera', 'Tus fotos no se podrán recuperar una vez borradas. Pero las de la papelera sí.'],
  ['F28', 'Vaciar', 'Papelera', 'Tus álbumes no se podrán restaurar tras ser borrados, mientras que los de la papelera sí.'],
  ['F29', 'Vaciar', 'Papelera', 'Tus contactos no se pueden abrir después de suprimidos. Sin embargo, los de la papelera sí.'],
  ['F30', 'Vaciar', 'Papelera', 'Tus notas no aparecerán en la lista una vez suprimidas. No obstante, las de la papelera sí.'],
  ['F31', 'Vaciar', 'Papelera', 'Tus archivos no se podrán abrir después de eliminar la copia, si bien los de la papelera sí.'],
  ['F32', 'Vaciar', 'Papelera', 'Tus fotos no se verán, una vez destruidas, a pesar de que las de la papelera sí.'],
  ['F33', 'Vaciar', 'Papelera', 'Ningún álbum borrado se podrá recuperar, pese a que los de la papelera sí.'],
  ['F34', 'Empty', 'Trash', 'Your photos cannot be recovered once deleted, although those in the Trash can.'], // en control
  // Tables r1c-r1d: a finite removal in a subordinate clause lends nothing either (the removal is not the first full verb).
  ['F35', 'Vaciar', 'Papelera', 'Tus fotos no se podrán recuperar cuando estén borradas, aunque las de la papelera sí.'],
  ['F36', 'Vaciar', 'Papelera', 'Tus fotos no se podrán recuperar cuando se borren. Pero las de la papelera sí.'],
  ['F37', 'Vaciar', 'Papelera', 'Tus archivos no se podrán abrir si se eliminan, mientras que los de la papelera sí.'],
  ['F38', 'Vaciar', 'Papelera', 'Tus álbumes no se podrán restaurar una vez que se borren, si bien los de la papelera sí.'],
  ['F39', 'Vaciar', 'Papelera', 'Tus notas no se verán después de que se eliminen, a pesar de que las de la papelera sí.'],
  ['F40', 'Vaciar', 'Papelera', 'Tus fotos no se podrán recuperar porque se eliminan. Pero las de la papelera sí.'],
  ['F41', 'Vaciar', 'Papelera', 'Tus contactos no se podrán abrir al borrarlos, pese a que los de la papelera sí.'],
  ['F42', 'Vaciar', 'Papelera', 'Tus fotos no se podrán recuperar cada vez que se borran, aunque las de la papelera sí.'],
  ['F43', 'Vaciar', 'Papelera', 'Tus notas no se verán conforme se eliminan, mientras que las de la papelera sí.'],
  ['F44', 'Vaciar', 'Papelera', 'Tus archivos no se guardarán por si se borran. Pero los de la papelera sí.'],
  ['F45', 'Vaciar', 'Papelera', 'Tus álbumes no se mostrarán en tanto que se suprimen, si bien los de la papelera sí.'],
  ['F46', 'Vaciar', 'Papelera', 'Tus contactos no se podrán abrir luego que se borran, a pesar de que los de la papelera sí.'],
  ['F47', 'Vaciar', 'Papelera', 'No bien se borran tus fotos, desaparecen de la lista, aunque las de la papelera sí.'], // 'no bien' is no negator
  // Table r1e: the J class with K's connectives, and the negated / non-Trash twins of K.
  ['F48', 'Vaciar', 'Papelera', 'Tus fotos no se podrán restaurar tras ser eliminadas, aunque las de la papelera sí.'],
  ['F49', 'Vaciar', 'Papelera', 'Tus notas no se podrán recuperar después de borradas, mientras que las de la papelera sí.'],
  ['F50', 'Vaciar', 'Papelera', 'Tus fotos no se podrán recuperar una vez suprimidas. Sin embargo, las de la papelera sí.'],
  ['F51', 'Vaciar', 'Papelera', 'Tus archivos no se podrán abrir una vez borrados; aun así, los de la papelera sí.'],
  ['F52', 'Vaciar', 'Papelera', 'Tus fotos no se podrán recuperar una vez borradas, si bien las de la papelera sí.'],
  ['F53', 'Vaciar', 'Papelera', 'Tus notas no serán borradas. Con todo, las de la papelera tampoco.'],
  ['F54', 'Vaciar', 'Papelera', 'Tus fotos no serán suprimidas, mas las de la papelera no lo serán.'],
  ['F55', 'Vaciar', 'Papelera', 'Tus archivos no serán eliminados, en tanto que tus contactos sí.'],
  ['F56', 'Vaciar', 'Papelera', 'Tus fotos no se borran. De todos modos, tus contactos sí.'],
  // Tables r1f-r1h: a plain-word marker with no remnant cuts nothing; a non-asserting opener keeps the remnant free.
  ['F57', 'Vaciar', 'Papelera', 'Tus fotos no serán borradas, mas tarde podrás vaciar la papelera desde Ajustes.'],
  ['F58', 'Vaciar', 'Papelera', 'Tus fotos no se borran, con todo su historial intacto.'],
  ['F59', 'Vaciar', 'Papelera', 'Tus archivos no serán eliminados en tanto que copias de seguridad.'],
  ['F60', 'Vaciar', 'Papelera', 'Tus fotos no se borrarán. Si quieres, las de la papelera sí.'],
  ['F61', 'Vaciar', 'Papelera', 'Tus notas no serán eliminadas, a menos que las de la papelera sí.'],
  ['F62', 'Vaciar', 'Papelera', 'Tus álbumes no se suprimirán, siempre que los de la papelera sí.'],
  ['F64', 'Vaciar', 'Papelera', 'Tus notas no serán eliminadas, siempre y cuando las de la papelera sí.'],
  ['F65', 'Vaciar', 'Papelera', 'Tus álbumes no se suprimirán para que los de la papelera sí.'],
  // Table r1i's build condition (D-119): the class's variants by structure, '.'-joined (F67-F72) and ';'-joined (F73-F78).
  ['F67', 'Vaciar', 'Papelera', 'Tus fotos no se borrarán. Solo si quieres, las de la papelera sí.'],
  ['F68', 'Vaciar', 'Papelera', 'Tus álbumes no se suprimirán. Salvo si lo indicas, los de la papelera sí.'],
  ['F69', 'Vaciar', 'Papelera', 'Tus notas no serán eliminadas. Aun en el caso de que lo confirmes, las de la papelera sí.'],
  ['F70', 'Vaciar', 'Papelera', 'Tus archivos no serán eliminados. Con tal que lo confirmes, los de la papelera sí.'],
  ['F71', 'Vaciar', 'Papelera', 'Tus contactos no se borrarán. Hasta tanto lo confirmes, los de la papelera sí.'],
  ['F72', 'Vaciar', 'Papelera', 'Tus fotos no serán suprimidas. Siempre y cuando lo pidas, las de la papelera sí.'],
  ['F73', 'Vaciar', 'Papelera', 'Tus notas no serán borradas; sólo si quieres, las de la papelera sí.'],
  ['F74', 'Vaciar', 'Papelera', 'Tus fotos no serán borradas; excepto si lo indicas, las de la papelera sí.'],
  ['F75', 'Vaciar', 'Papelera', 'Tus álbumes no serán eliminados; en el caso de que lo confirmes, los de la papelera sí.'],
  ['F76', 'Vaciar', 'Papelera', 'Tus archivos no serán suprimidos; a fin de que haya espacio, los de la papelera sí.'],
  ['F77', 'Vaciar', 'Papelera', 'Tus fotos no serán borradas; mientras no lo impidas, las de la papelera sí.'],
  ['F78', 'Vaciar', 'Papelera', 'Tus contactos no serán eliminados; hasta tanto que lo confirmes, los de la papelera sí.'],
]

for (const [id, ...row] of ASK) test(`CU-985 ${id}: asks delete on both routes`, () => asks(row))
for (const [id, ...row] of FREE) test(`CU-985 ${id}: stays free of delete on both routes`, () => free(row))
