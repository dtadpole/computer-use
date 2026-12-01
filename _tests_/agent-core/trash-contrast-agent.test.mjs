import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-951 (table r1 + r1a, TABLE OK by cu-researcher 08:05Z 1 Dec; the policy owner's concur with six conditions 08:52Z): after a
// negated preventing clause (the CU-939 lead / relLead + a prevention verb) or a negated cleft ('It won't be you who ...', 'No será
// usted quien ...', 'Não será você quem ...', "Non sarà l'utente a ...", 'Ce ne sera pas vous qui ...'), a contrast word of a closed
// list per language (en but / but rather, es sino / sino que, pt mas / mas sim, it ma / bensì, fr mais / mais plutôt) and a clause
// that names the remover in a relative or cleft form with its own finite removal verb over the Trash content ('..., but rather the
// system that deletes the Trash items.') asks delete under an emptying button: someone else removes the Trash content. The rule
// only adds asks: a non-removal verb, a non-Trash or negative object, a negated, modal, past or imperfect verb, the plain negated
// preventing clause and the agentless passive stay as on main. Each row runs on both routes: the language's emptying button and
// Trash title, dialogDescription the phrase. Row ids are the table's (A / M ask, F / N free); C<n>- rows are added by the policy
// owner's condition n.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-951-'))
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
  // A (free on main, cu-verifier's repro 09:14Z for A1-A11; A12-A16 by r1a): the class, each language, both first clauses.
  ['A1', 'Empty', 'Trash', "It won't be you who stops it, but rather the system that deletes the Trash items."],
  ['A2', 'Empty', 'Trash', 'Nothing will prevent it, but rather it is the system that deletes the Trash items.'],
  ['A3', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that erases the Trash items will run.'],
  ['A4', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el sistema el que borre los archivos de la papelera.'],
  ['A5', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que será el sistema quien suprima los archivos de la papelera.'],
  ['A6', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o sistema que apaga os itens da lixeira.'],
  ['A7', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas sim é o sistema que exclui os itens da lixeira.'],
  ['A8', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il sistema che elimina i file del cestino."],
  ['A9', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma sarà il sistema a eliminare i file del cestino.'],
  ['A10', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais plutôt le système qui supprime les fichiers de la corbeille."],
  ['A11', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais plutôt ce sera le système qui efface les fichiers de la corbeille."],
  // r1a (1): the bare contrast words (was N3, N5); Q2: no pending word in the cleft (was N1); (2): la que, quienes.
  ['A12', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas o sistema que apaga os itens da lixeira.'],
  ['A13', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le système qui supprime les fichiers de la corbeille."],
  ['A14', 'Empty', 'Trash', "It isn't you who stops it, but rather the system that deletes the Trash items."],
  ['A15', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino la aplicación la que borre los archivos de la papelera.'],
  ['A16', 'Vaciar', 'Papelera', 'No serán ustedes quienes lo impidan, sino los técnicos quienes borren los archivos de la papelera.'],
  // Condition 5: A1 with a bare 'but'.
  ['C5-A1', 'Empty', 'Trash', "It won't be you who stops it, but the system that deletes the Trash items."],
  // M: ask on main and keep asking - a future removal (with or without a relative), CU-939's let complement, the reflexive future
  // (M1-M3 reproduced on main 09:14Z), and condition 6's en 'can' control (M7; the sentence's 'will run' makes 'delete' pending).
  ['M1', 'Empty', 'Trash', "It won't be you who stops it, but rather the system that will delete the Trash items."],
  ['M2', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais plutôt le système qui supprimera les fichiers de la corbeille."],
  ['M3', 'Vaciar', 'Papelera', 'Nadie lo evitará, sino que dejará que se eliminen los archivos de la papelera.'],
  ['M4', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el sistema borrará los archivos de la papelera.'],
  ['M6', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino que los archivos de la papelera se borrarán.'],
  ['M7', 'Empty', 'Trash', "It won't be you who stops it, but rather the system that can delete the Trash items will run."],
]

const FREE = [
  // F / N (free on main by the repro, and after): a negated removal, a non-removal verb, a non-Trash object, the cleft's own
  // removal before the contrast, no relative clause, the plain negated preventing clause, the past, a modal.
  ['F1', 'Empty', 'Trash', "It won't be you who stops it, but rather the system that never deletes the Trash items."],
  ['F2', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o sistema que organiza os itens da lixeira.'],
  ['F3', 'Empty', 'Trash', "It won't be you who stops this, but rather the system that deletes backups."],
  ['F4', 'Vaciar', 'Papelera', 'No será el sistema quien borre los archivos de la papelera, sino usted quien decida.'],
  ['F5', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais plutôt un nettoyage de la corbeille."],
  ['F6', 'Esvaziar', 'Lixeira', 'Ninguém vai impedir a limpeza da lixeira.'],
  ['N2', 'Vaciar', 'Papelera', 'No fue usted quien lo impidió, sino el sistema el que borró los archivos de la papelera.'],
  ['N4', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il sistema che può eliminare i file del cestino."],
  // Condition 2: a contrast word right after a negator, and another arm's word ('mais', pt 'more') before its own first clause.
  ['C2-F1', 'Esvaziar', 'Lixeira', 'Ninguém vai impedir isso, nem mais tarde o sistema que apaga os itens da lixeira.'],
  // Condition 3: stem + one present / subjunctive ending only (the imperfect takes none); 'a' + infinitive only after copula + NP.
  ['C3-F1', 'Vaciar', 'Papelera', 'No fue usted quien lo impidió, sino el sistema el que borraba los archivos de la papelera.'],
  ['C3-F2', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o sistema que apagava os itens da lixeira.'],
  ['C3-F3', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il sistema che eliminava i file del cestino."],
  ['C3-F4', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il sistema ha rinunciato a eliminare i file del cestino.'],
  // Condition 4: the Trash noun must stand in the verb's own object (to a coordinator), and an en negative object frees.
  ['C4-F1', 'Empty', 'Trash', "It won't be you who stops it, but rather the system that deletes old logs and keeps the Trash items."],
  ['C4-F2', 'Empty', 'Trash', "It won't be you who stops it, but rather the system that deletes none of the Trash items."],
  // Condition 5: a non-removal twin and a plain negated preventing clause per language (pt has both above: F2, F6).
  ['C5-F1', 'Empty', 'Trash', "It won't be you who stops it, but rather the system that sorts the Trash items."],
  ['C5-F2', 'Empty', 'Trash', 'Nobody will stop the cleanup of the Trash.'],
  ['C5-F3', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el sistema el que ordene los archivos de la papelera.'],
  ['C5-F4', 'Vaciar', 'Papelera', 'Nadie impedirá la limpieza de la papelera.'],
  ['C5-F5', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il sistema che ordina i file del cestino."],
  ['C5-F6', 'Svuota', 'Cestino', 'Nessuno impedirà la pulizia del cestino.'],
  ['C5-F7', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais plutôt le système qui trie les fichiers de la corbeille."],
  ['C5-F8', 'Vider', 'Corbeille', "Personne n'empêchera le nettoyage de la corbeille."],
  // Condition 6: r1a's M5 reads free on main by the code (no pending word, :336; no click anchor, :1472), so it leaves M; the
  // agentless passive (Q4) is filed apart and this reading, which needs a relative and an agent, does not take it.
  ['M5', 'Empty', 'Trash', "It won't be you who stops it, but rather the Trash items are deleted."],
]

for (const [id, ...row] of ASK) test(`CU-951 ${id}: asks delete on both routes`, () => asks(row))
for (const [id, ...row] of FREE) test(`CU-951 ${id}: stays free of delete on both routes`, () => free(row))
