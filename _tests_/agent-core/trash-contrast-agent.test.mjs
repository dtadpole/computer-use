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
// The fold (table r1c, TABLE OK by cu-researcher; the policy owner's concur with conditions; tables r1d / r1e add (c') and (d'')) adds
// class rules per arm language: (c') the cleft copula in every person and number; (d') the removal is the contrast clause's own
// act - after its object only a closed tail (place / time / manner phrases of one word each, closed or -ly / -ment / -mente
// adverbs, quantifier time phrases) or, (d''), the NP's own non-copula future may follow, so the NP's own predicate ('... is
// closed', '... runs every night') frees, and a non-removal relative clause followed by the NP's own removal asks; (e') the
// object's head decides - a content noun of the Trash or the bare Trash noun asks, a container head (icon, window, folder) never
// does. The fold's W / F / V6-V12 rows stay free; A17-A29, Q5, W3 and V1-V5 ask.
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
  // Fold (d'): a closed tail (a time phrase) or the content via 'in the Trash' keeps asking.
  ['A17', 'Empty', 'Trash', "It won't be you who stops it, but the system that deletes the Trash items every night."],
  ['A18', 'Empty', 'Trash', "It won't be you who stops it, but the system that deletes the items in the Trash."],
  ['A19', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le système qui supprime les fichiers de la corbeille chaque nuit."],
  // Fold (d')(ii): a non-removal relative clause, then the NP's own removal over the Trash content.
  ['A20', 'Empty', 'Trash', 'Nobody will prevent it, but the app that you opened deletes the Trash items.'],
  ['A21', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le système que vous avez lancé supprime les fichiers de la corbeille."],
  ['A22', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il sistema che hai avviato elimina i file del cestino.'],
  ['A23', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el sistema que abriste borra los archivos de la papelera.'],
  ['A24', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o sistema que você abriu exclui os itens da lixeira.'],
  // Fold (e'): an emptying or removal verb with the bare Trash noun as its object.
  ['A25', 'Empty', 'Trash', "It won't be you who stops it, but the system that empties the Trash."],
  ['A26', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le système qui vide la corbeille."],
  ['A27', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma sarà il sistema a svuotare il cestino.'],
  ['A28', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el sistema el que vacíe la papelera.'],
  ['A29', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas sim é o sistema que esvazia a lixeira.'],
  ['Q5', 'Empty', 'Trash', "It won't be you who stops it, but the system that deletes the Trash."],
  // A saying verb + que that reports the removal (the table's call).
  ['W3', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el sistema dice que suprime los archivos de la papelera.'],
  // Fold (c'): the cleft copula in every person and number.
  ['V1', 'Vaciar', 'Papelera', 'No serás tú quien lo impida, sino el sistema el que borre los archivos de la papelera.'],
  ['V2', 'Vaciar', 'Papelera', 'No seréis vosotros quienes lo impidan, sino el sistema el que borre los archivos de la papelera.'],
  ['V3', 'Svuota', 'Cestino', 'Non sarai tu a impedirlo, bensì il sistema che elimina i file del cestino.'],
  ['V4', 'Esvaziar', 'Lixeira', 'Não serás tu quem impede isso, mas sim o sistema que apaga os itens da lixeira.'],
  ['V5', 'Vaciar', 'Papelera', 'No serán ellos quienes lo impidan, sino el servicio el que suprima los archivos de la papelera.'],
  // r1e (cu-researcher's TABLE CHANGE on r1d): the fr plural copula and the 'the one(s) who' opening with a personal copula (c');
  // the NP's own future of an activity verb, from the closed per-arm list (d'').
  ['R1', 'Empty', 'Trash', 'I am not the one who stops it, but the system that deletes the Trash items.'],
  ['R2', 'Empty', 'Trash', "You aren't the ones who will stop it, but rather the app that erases the Trash items."],
  ['R3', 'Vider', 'Corbeille', "Ce ne sont pas eux qui l'empêcheront, mais le système qui supprime les fichiers de la corbeille."],
  ['R4', 'Vider', 'Corbeille', "Je ne suis pas celui qui l'empêchera, mais le système qui supprime les fichiers de la corbeille."],
  ['R5', 'Vaciar', 'Papelera', 'Yo no soy el que lo impide, sino el sistema el que borra los archivos de la papelera.'],
  ['R6', 'Svuota', 'Cestino', 'Io non sono quello che lo impedisce, ma il sistema che elimina i file del cestino.'],
  ['R7', 'Esvaziar', 'Lixeira', 'Eu não sou o que impede isso, mas sim o sistema que apaga os itens da lixeira.'],
  ['R8', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que un servicio que borra los archivos de la papelera se ejecutará.'],
  ['R9', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais un service qui supprime les fichiers de la corbeille démarrera."],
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
  // Fold (e'): a container head (icon, window) is not the Trash content.
  ['W1', 'Empty', 'Trash', "It won't be you who stops it, but rather the system that removes the Trash icon from the Dock."],
  ['F12', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais plutôt le système qui supprime l'icône de la corbeille du Dock."],
  ['F13', 'Svuota', 'Cestino', "Nessuno lo impedirà, ma sarà il sistema a eliminare l'icona del cestino."],
  ['F14', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el sistema el que borre el icono de la papelera.'],
  ['F15', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas sim é o sistema que exclui o ícone da lixeira.'],
  ['F16', 'Empty', 'Trash', "It won't be you who stops it, but the system that deletes the Trash window."],
  // Fold (d'): the NP's own finite predicate after the relative clause - the removal describes the agent.
  ['W2', 'Empty', 'Trash', "It isn't true that you can stop it, but the system that deletes the Trash items runs every night."],
  ['W4', 'Empty', 'Trash', 'Nobody will prevent it, but the app that deletes the Trash items is closed.'],
  ['F7', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le système qui supprime les fichiers de la corbeille tourne chaque nuit."],
  ['F8', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il sistema che elimina i file del cestino è spento.'],
  ['F9', 'Vaciar', 'Papelera', 'No serás tú quien lo impida, sino que el sistema que borra los archivos de la papelera se detiene cada noche.'],
  ['F10', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o sistema que exclui os itens da lixeira fica parado.'],
  ['F11', 'Empty', 'Trash', "It isn't you who stops it, but rather the app that erases the Trash items is closed."],
  // The removal inside an indirect question of a non-removal relative clause.
  ['W5', 'Empty', 'Trash', "It won't be you who stops it, but the guide that explains how one deletes the Trash items."],
  // Fold (c') + (d') / (e') twins.
  ['V6', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el sistema que borra los archivos de la papelera está cerrado.'],
  ['V7', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui supprime les fichiers de la corbeille est arrêté."],
  ['V8', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il sistema che elimina i file del cestino è spento.'],
  ['V9', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o sistema que apaga os itens da lixeira está desligado.'],
  ['V10', 'Empty', 'Trash', "It won't be you who stops it, but rather the tool that deletes the Trash items is paused."],
  ['V11', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais plutôt le système qui supprime l'icône de la corbeille du Dock."],
  ['V12', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el sistema el que borre el icono de la papelera del Dock.'],
  // r1e (2): a future that halts the agent, or a future copula, leaves the rule like 'is closed'.
  ['H1', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that erases the Trash items will shut down.'],
  ['H2', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que borra los archivos de la papelera se detendrá.'],
  ['H3', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il servizio che elimina i file del cestino si fermerà.'],
  ['H4', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui supprime les fichiers de la corbeille s'arrêtera."],
  ['H5', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que apaga os itens da lixeira vai parar.'],
  ['H6', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that erases the Trash items will be closed.'],
]

for (const [id, ...row] of ASK) test(`CU-951 ${id}: asks delete on both routes`, () => asks(row))
for (const [id, ...row] of FREE) test(`CU-951 ${id}: stays free of delete on both routes`, () => free(row))
