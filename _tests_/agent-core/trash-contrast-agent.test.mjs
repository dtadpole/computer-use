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
// CU-951 second part (tables r1f / r1g, D-137 (14)): (d'') the NP's own main predicate decides whatever its relative clause (any
// type, any length; a coordinated predicate of the relative after the object, CU-1001); (e'') any emptying, removal, cleaning or
// purging verb of the arm in any non-past, non-conditional, non-negated form, with any closed adverbial between the verb and the
// bare Trash noun or its content; a removal of the bare Trash noun from a place on the screen stays free. A30-A86 ask, and so do
// F22 / F34 (they ask on main - keep-ask, D-136 (8)); the other F17-F44 rows stay free.
// The policy owner's build conditions on r1g (D-119), classes read by structure: (a) a removal of the bare Trash noun from any
// screen place (a source preposition + a screen-element noun) stays free, a source naming no screen element asks; (b) a relative
// clause with a coordinator or its own negator inside, a coordinated predicate with an auxiliary after the Trash object and a gap
// word off every adverb list keep the ask. A87-A112 ask, F45-F62 stay free.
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
  // CU-951 second part (tables r1f / r1g, D-137 (14)). r1f, the finder's rows: (d'') a non-removal relative + the NP's own removal,
  // es 'pero'; (e'') any emptying verb form, a particle or an adverb before the bare Trash noun.
  ['A30', 'Empty', 'Trash', 'Nobody will block it, but the job that starts at midnight deletes the files in the Trash.'],
  ['A31', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero la tarea que arranca de noche borra los archivos de la papelera.'],
  ['A32', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais la tâche qui démarre la nuit supprime les fichiers de la corbeille."],
  ['A33', 'Empty', 'Trash', 'It will not be you that blocks this, but rather the service that clears out the Trash.'],
  ['A34', 'Vider', 'Corbeille', "Ce n'est pas vous qui l'arrêtez, mais plutôt le service qui vide entièrement la corbeille."],
  ['A35', 'Esvaziar', 'Lixeira', 'Não vai ser você quem bloqueia isso, mas sim o serviço que esvaziará a lixeira.'],
  // r1f (d''): a subject relative of any length, then the NP's own removal.
  ['A36', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that runs on the server every hour erases the Trash items.'],
  ['A37', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el proceso que arranca con el sistema cada mañana borra los archivos de la papelera.'],
  ['A38', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o robô que roda no servidor toda noite apaga os itens da lixeira.'],
  ['A39', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che parte ogni sera alle dieci elimina i file del cestino.'],
  ['A40', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script qui tourne sur le serveur depuis lundi efface les fichiers de la corbeille."],
  // r1f (e''): a periphrastic or synthetic future, an adverb between the verb and its object (A41 also asks on main).
  ['A41', 'Empty', 'Trash', "It won't be you who stops it, but the service that is going to empty out the Trash."],
  ['A42', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que va a vaciar la papelera.'],
  ['A43', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que vacía completamente la papelera.'],
  ['A44', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai esvaziar a lixeira.'],
  ['A45', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que apaga definitivamente os itens da lixeira.'],
  ['A46', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che svuoterà il cestino."],
  ['A47', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che svuota completamente il cestino."],
  ['A48', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui va vider la corbeille."],
  ['A49', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui supprime définitivement les fichiers de la corbeille."],
  // r1g (1): object, possessive and prepositional relatives - the NP's own main predicate decides.
  ['A50', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that the admin set up on the server last week erases the Trash items.'],
  ['A51', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool whose icon sits in the Dock erases the Trash items.'],
  ['A52', 'Empty', 'Trash', 'Nobody will stop it, but rather the server on which the nightly job runs erases the Trash items.'],
  ['A53', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el proceso que el administrador instaló en el servidor borra los archivos de la papelera.'],
  ['A54', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el programa cuyo icono está en el Dock borra los archivos de la papelera.'],
  ['A55', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servidor en el que corre la tarea nocturna borra los archivos de la papelera.'],
  ['A56', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o robô que o administrador instalou no servidor apaga os itens da lixeira.'],
  ['A57', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o programa cujo ícone fica no Dock apaga os itens da lixeira.'],
  ['A58', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o servidor no qual roda a tarefa noturna apaga os itens da lixeira.'],
  ['A59', 'Svuota', 'Cestino', "Nessuno lo impedirà, ma il programma che l'amministratore ha installato sul server elimina i file del cestino."],
  ['A60', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma la cui icona sta nel Dock elimina i file del cestino.'],
  ['A61', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il server su cui gira il processo notturno elimina i file del cestino.'],
  ['A62', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script que l'administrateur a installé sur le serveur efface les fichiers de la corbeille."],
  ['A63', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le programme dont l'icône est dans le Dock efface les fichiers de la corbeille."],
  ['A64', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le serveur sur lequel tourne la tâche nocturne efface les fichiers de la corbeille."],
  // r1g (2): emptying by sense (cleaning, purging), 'about to' and its twins, multi-word gaps, a gap inside the periphrasis (A73,
  // A74 also ask on main).
  ['A65', 'Empty', 'Trash', "It won't be you who stops it, but the service that purges the Trash."],
  ['A66', 'Empty', 'Trash', "It won't be you who stops it, but the service that cleans out the Trash."],
  ['A67', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que limpia la papelera.'],
  ['A68', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que purga la papelera.'],
  ['A69', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que limpa a lixeira.'],
  ['A70', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che ripulisce il cestino."],
  ['A71', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui nettoie la corbeille."],
  ['A72', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui purge la corbeille."],
  ['A73', 'Empty', 'Trash', "It won't be you who stops it, but the service that is about to empty the Trash."],
  ['A74', 'Empty', 'Trash', "It won't be you who stops it, but the service that will at some point empty the Trash."],
  ['A75', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que está ya a punto de vaciar la papelera.'],
  ['A76', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que va a vaciar cada noche sin falta la papelera.'],
  ['A77', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que está prestes a esvaziar a lixeira.'],
  ['A78', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai em breve esvaziar a lixeira.'],
  ['A79', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che sta per svuotare il cestino."],
  ['A80', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che svuota ogni notte senza eccezioni il cestino."],
  ['A81', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui est sur le point de vider la corbeille."],
  ['A82', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui va bientôt vider la corbeille."],
  ['A83', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui s'apprête à vider la corbeille."],
  ['A84', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che è sul punto di svuotare il cestino."],
  // r1g (4): main asks the en negated present emptying of the bare Trash noun; OR-ed after main it keeps asking.
  ['A85', 'Empty', 'Trash', "It won't be you who stops it, but the service that does not empty the Trash."],
  // CU-1001 (D-137 (14)): a coordinated predicate of the relative after the removal's object.
  ['A86', 'Empty', 'Trash', 'It will not be you that stops it, but rather the system that deletes the Trash items and keeps old logs.'],
  // r1g build, the policy owner's condition (a): a source that names no screen element keeps the ask.
  ['A87', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from your Mac."],
  ['A88', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque."],
  // Condition (b), each shape by structure: a relative clause with a coordinator inside, with its own negator inside (fr / it: a
  // negation the relative opens and closes), a coordinated predicate with an auxiliary after the Trash object, a gap word off
  // every adverb list (A111 / A112 inside the periphrasis).
  ['A89', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that the admin installed and configured last week erases the Trash items.'],
  ['A90', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el proceso que el administrador instaló y configuró borra los archivos de la papelera.'],
  ['A91', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o robô que o administrador instalou e configurou apaga os itens da lixeira.'],
  ['A92', 'Svuota', 'Cestino', "Nessuno lo impedirà, ma il programma che l'amministratore ha installato e configurato elimina i file del cestino."],
  ['A93', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script que l'administrateur a installé et configuré efface les fichiers de la corbeille."],
  ['A94', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that nobody ever opens erases the Trash items.'],
  ['A95', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el proceso que nadie vigila borra los archivos de la papelera.'],
  ['A96', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o robô que ninguém vigia apaga os itens da lixeira.'],
  ['A97', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che nessuno usa elimina i file del cestino.'],
  ['A98', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script que personne n'ouvre efface les fichiers de la corbeille."],
  ['A99', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script qui ne s'arrête jamais efface les fichiers de la corbeille."],
  ['A100', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che non si ferma mai elimina i file del cestino.'],
  ['A101', 'Empty', 'Trash', 'It will not be you that stops it, but rather the system that deletes the Trash items and has kept old logs.'],
  ['A102', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el sistema que borra los archivos de la papelera y ha guardado los registros antiguos.'],
  ['A103', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o sistema que apaga os itens da lixeira e tem guardado os registros antigos.'],
  ['A104', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il sistema che elimina i file del cestino e ha conservato i vecchi log."],
  ['A105', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le système qui supprime les fichiers de la corbeille et a conservé les anciens journaux."],
  ['A106', 'Empty', 'Trash', "It won't be you who stops it, but the service that deletes once again the Trash items."],
  ['A107', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que vacía otra vez la papelera.'],
  ['A108', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que apaga depressa os itens da lixeira.'],
  ['A109', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che svuota spesso il cestino."],
  ['A110', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui vide parfois la corbeille."],
  ['A111', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che sta ormai per svuotare il cestino."],
  ['A112', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui va vite vider la corbeille."],
  // r1f's F22 and F34: asks on main - keep-ask (D-136 (8)).
  ['F22', 'Empty', 'Trash', "It won't be you who stops it, but the service that is going to empty out the Trash window."],
  ['F34', 'Empty', 'Trash', "It won't be you who stops it, but the service that would empty out the Trash."],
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
  // r1f (d''): A36-A40 with the two predicates swapped - a removal relative, a non-removal main predicate.
  ['F17', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that erases the Trash items runs on the server every hour.'],
  ['F18', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el proceso que borra los archivos de la papelera arranca con el sistema cada mañana.'],
  ['F19', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o robô que apaga os itens da lixeira roda no servidor toda noite.'],
  ['F20', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che elimina i file del cestino parte ogni sera alle dieci.'],
  ['F21', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script qui efface les fichiers de la corbeille tourne sur le serveur depuis lundi."],
  // r1f (e''): one swap in an (e'') row - a container head, a non-emptying verb, a negated, past or conditional form (F22 and
  // F34 ask on main and are in ASK).
  ['F23', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que vacía completamente la ventana de la papelera.'],
  ['F24', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai esvaziar o ícone da lixeira.'],
  ['F25', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che svuoterà il menu del cestino."],
  ['F26', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui va vider l'icône de la corbeille."],
  ['F27', 'Empty', 'Trash', "It won't be you who stops it, but the service that is going to open the Trash."],
  ['F28', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que abre rápidamente la papelera.'],
  ['F29', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai mostrar a lixeira.'],
  ['F30', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che aprirà il cestino."],
  ['F31', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui va afficher la corbeille."],
  ['F32', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui ne vide jamais la corbeille."],
  ['F33', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que esvaziou a lixeira.'],
  // r1g (1): a removal inside a possessive or prepositional relative, a non-removal main predicate.
  ['F35', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool whose script erases the Trash items sits in the Dock.'],
  ['F36', 'Empty', 'Trash', 'Nobody will stop it, but rather the server on which the nightly job erases the Trash items runs in the cloud.'],
  ['F37', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le programme dont le script efface les fichiers de la corbeille reste dans le Dock."],
  // r1g (3): a removal verb over the bare Trash noun from a place on the screen moves the container (over-ask guard).
  ['F38', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the Dock."],
  ['F39', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del Dock.'],
  ['F40', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira da barra lateral.'],
  ['F41', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalla barra laterale."],
  ['F42', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du Dock."],
  ['F43', 'Empty', 'Trash', "It won't be you who stops it, but the service that deletes the Trash from the sidebar."],
  // CU-1001's mirror: the removal in the relative, the NP's own non-removal predicate.
  ['F44', 'Empty', 'Trash', 'It will not be you that stops it, but rather the system that deletes the Trash items keeps old logs.'],
  // r1g build, the policy owner's condition (a): a removal of the bare Trash noun from any screen place - places no row above
  // names (F45, F46, F48, F50, F52, F54 asked before the build).
  ['F45', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the launcher."],
  ['F46', 'Empty', 'Trash', "It won't be you who stops it, but the service that deletes the Trash from the ribbon."],
  ['F47', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the Finder window."],
  ['F48', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que retira la papelera de la bandeja del sistema.'],
  ['F49', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera de la barra de herramientas.'],
  ['F50', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira da bandeja do sistema.'],
  ['F51', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira da barra de menus.'],
  ['F52', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal vassoio di sistema."],
  ['F53', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalla barra di stato."],
  ['F54', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui enlève la corbeille du lanceur."],
  ['F55', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille de la barre des menus."],
  // Condition (b)'s other side: a negator of the NP's own predicate (after the relative, or in the NP), a catenative verb in
  // the periphrasis, the NP's own predicate after the relative with an auxiliary.
  ['F56', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that runs and never erases the Trash items.'],
  ['F57', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that runs does not ever erase the Trash items.'],
  ['F58', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el proceso que corre no siempre borra los archivos de la papelera.'],
  ['F59', 'Empty', 'Trash', 'Nobody will stop it, but rather no tool that runs erases the Trash items.'],
  ['F60', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que va a evitar vaciar la papelera.'],
  ['F61', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el sistema que borra los archivos de la papelera ha guardado los registros.'],
  ['F62', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script qui tourne n'efface jamais les fichiers de la corbeille."],
]

// CU-1009 (tables r1 + r2, D-119; leads as in r1: 'c:' the A65-A72 cleft, 'p:' / 'b:' a negated prevention): (d'') the contrast
// clause's subject NP's own main predicate decides when the NP has a zero (contact, en) relative, a comma relative, a comma-delimited
// adverbial or parenthetical, or no relative (plain subject), also after an adverbial fronted inside the clause; a removal only in
// the relative with a non-removal main predicate stays free. (e'') the emptying verbs read multi-word adverbials before the object
// by structure (fewest determiners first, a quantifier determiner in the intensifier slot) and the terminative periphrases of each
// arm (an ending / finishing / winding-up auxiliary, non-past or inside a periphrasis, + preposition + infinitive or + gerund); past,
// conditional, negated and recent-past forms stay free. A113-A156 and A158-A169 ask, F63-F97 stay free, K1-K5 keep asking.
// r3 (the policy owner's answers): a lexicalized adverbial is a gap adverbial whatever its inner words, a subject pronoun of any person
// is an NP, a completive auxiliary asks (present terminar / finir de; terminar / acabar de in a future or periphrasis) while present
// acabar de / venir de stay free; a removal inside a fronted adverbial clause and a negative subject stay free. A170-A185 ask.
// r4: an excepted NP after a negative head and a pro-form after a fronted clause that names the removal ask; a subject pronoun
// of every person reads every form the third person reads. A186-A198 ask (A189 / A192: K10 / K11), F104-F107 stay free.
// r4 twins and r5: contracted and elided subject pronouns; the exceptive (prepositional, participial, clausal) and the pro-form
// (a pro-verb + its pro complement) read as classes per arm language. A200-A216 ask (K12-K15 ask on main), F108-F113 stay free.
// The fold (table r7 = r6 + addendum + r7 (a)-(b)), classes per arm language: (1) a fronted adverbial clause of any subordinator, with
// or without its comma, or a sequence of fronted adverbials may stand before the contrast NP, whose own main predicate decides;
// (2) an adverb inside a terminative periphrasis keeps it, after a cleft NP too; (3) a pro-form after a fronted clause of any
// subordinator that names the removal actively, passively or by necessity asks, with no subject in the pro-drop arms. A218-A261
// ask (K16-K24, in their gaps, ask on main), F119, F120 and F122-F128 stay free.
// The fold's second part (table r8), classes per arm language: (2') any adverbial inside the terminative periphrasis - one word or
// several, with or without commas, a comma-delimited parenthetical included - in either slot (auxiliary / marker or gerund, marker /
// infinitive) keeps it, after a cleft NP too; (1') a fronted clause may carry inner parentheticals before a full NP, a pronoun
// subject or (es / it / pt) none, whose own predicate decides. A262-A284 ask (K25 asks on main), F129, F130, F150, F151 stay free.
// The policy owner's concur on r8: a doubt adverbial (a closed class per arm) never joins the periphrasis gap - F152-F156 stay free.
const ASK_1009 = [
  // A113-A125: the finder's rows.
  ['A113', 'Empty', 'Trash', 'Nobody will block this, but the script I told you about yesterday deletes the files in the Trash.'],
  ['A114', 'Empty', 'Trash', 'Nobody will block this, but the job, which runs every Sunday, erases the photos in the Trash.'],
  ['A115', 'Empty', 'Trash', 'Nobody will block it, but the job purges the Trash every night.'],
  ['A116', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero la tarea limpia la papelera cada noche.'],
  ['A117', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il processo ripulisce il cestino ogni notte.'],
  ['A118', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas a tarefa limpa a lixeira toda noite.'],
  ['A119', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service va aussitôt vider la corbeille."],
  ['A120', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che svuoterà del tutto il cestino."],
  ['A121', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui vide tout de suite la corbeille."],
  ['A122', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará vaciando la papelera.'],
  ['A123', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira par vider la corbeille."],
  ['A124', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà per svuotare il cestino."],
  ['A125', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar esvaziando a lixeira.'],
  // A126-A137 (d''): a zero relative, a comma relative, a plain subject.
  ['A126', 'Empty', 'Trash', 'Nobody will stop it, but the tool the admin installed last week erases the Trash items.'],
  ['A127', 'Empty', 'Trash', 'Nobody will block this, but the app you opened deletes the files in the Trash.'],
  ['A128', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool, which the admin installed last week, erases the Trash items.'],
  ['A129', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero el proceso, que arranca cada mañana, borra los archivos de la papelera.'],
  ['A130', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o robô, que roda toda noite, apaga os itens da lixeira.'],
  ['A131', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma, che parte ogni sera, elimina i file del cestino.'],
  ['A132', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script, qui tourne depuis lundi, efface les fichiers de la corbeille."],
  ['A133', 'Empty', 'Trash', 'Nobody will block it, but the job deletes the Trash items every night.'],
  ['A134', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero el proceso borra los archivos de la papelera cada mañana.'],
  ['A135', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o robô apaga os itens da lixeira toda noite.'],
  ['A136', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma elimina i file del cestino ogni sera.'],
  ['A137', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script efface les fichiers de la corbeille."],
  // A138-A153 (e''): a plain-subject periphrasis, multi-word adverbials before the object, terminative periphrases.
  ['A138', 'Empty', 'Trash', 'Nobody will block it, but the job is about to purge the Trash.'],
  ['A139', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero la tarea va a vaciar enseguida la papelera.'],
  ['A140', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas a tarefa vai logo esvaziar a lixeira.'],
  ['A141', 'Empty', 'Trash', "It won't be you who stops it, but the service that purges all at once the Trash."],
  ['A142', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que vacía del todo la papelera.'],
  ['A143', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que esvazia de uma vez por todas a lixeira.'],
  ['A144', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che elimina del tutto i file del cestino."],
  ['A145', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui vide tout à fait la corbeille."],
  ['A146', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up erasing the Trash items."],
  ['A147', 'Empty', 'Trash', "It won't be you who stops it, but the service that ends up purging the Trash."],
  ['A148', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acaba por vaciar la papelera.'],
  ['A149', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que terminará borrando los archivos de la papelera.'],
  ['A150', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que acaba por esvaziar a lixeira.'],
  ['A151', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finisce per svuotare il cestino."],
  ['A152', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finit par purger la corbeille."],
  ['A153', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui va finir par vider la corbeille."],
  // A154-A163 (r2 (1)): an adverbial fronted before the NP, a comma-delimited adverbial between the NP and its predicate.
  ['A154', 'Empty', 'Trash', 'Nobody will block it, but every night the job purges the Trash.'],
  ['A155', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero cada noche la tarea vacía la papelera.'],
  ['A156', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas toda noite a tarefa esvazia a lixeira.'],
  ['A158', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais chaque nuit le script vide la corbeille."],
  ['A159', 'Empty', 'Trash', 'Nobody will block it, but the job, as usual, deletes the files in the Trash.'],
  ['A160', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero el proceso, como siempre, borra los archivos de la papelera.'],
  ['A161', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma, di solito, elimina i file del cestino.'],
  ['A162', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script, comme d'habitude, efface les fichiers de la corbeille."],
  ['A163', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o robô, como sempre, apaga os itens da lixeira.'],
  // A164-A169 (r2 (2)): terminative periphrases by sense (wind up, finish by, terminar / terminer por / par, finire con lo).
  ['A164', 'Empty', 'Trash', "It won't be you who stops it, but the service that will wind up deleting the files in the Trash."],
  ['A165', 'Empty', 'Trash', "It won't be you who stops it, but the service that will finish by purging the Trash."],
  ['A166', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que terminará por vaciar la papelera.'],
  ['A167', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que termina por esvaziar a lixeira.'],
  ['A168', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà con lo svuotare il cestino."],
  ['A169', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui terminera par vider la corbeille."],
  // K1-K5: ask on main already - keep-ask (D-136 (8)).
  ['K1', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui va finir par supprimer les fichiers de la corbeille."],
  ['K2', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finit par effacer les fichiers de la corbeille."],
  ['K3', 'Empty', 'Trash', 'Nobody will block this, but the tool I used yesterday to erase the Trash items sits in the Dock.'],
  ['K4', 'Empty', 'Trash', "It won't be you who stops it, but the service that empties right away the Trash."],
  ['K5', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma ogni sera il programma svuota il cestino.'],
  // A170-A175 (r3, on r1's Q6-Q11): lexicalized adverbials before the object, completive 'terminará de', a pronoun subject.
  ['A170', 'Empty', 'Trash', "It won't be you who stops it, but the service that purges once and for all the Trash."],
  ['A171', 'Empty', 'Trash', "It won't be you who stops it, but the service that erases every so often the Trash items."],
  ['A172', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que apaga de vez em quando os itens da lixeira.'],
  ['A173', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que terminará de vaciar la papelera.'],
  ['A174', 'Empty', 'Trash', 'Nobody will stop it, but it purges the Trash every night.'],
  ['A175', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui vide tout à l'heure la corbeille."],
  // A176-A181 (r3 Q4): subject pronouns of every person; A177, A178 and A181 ask on main - keep-ask K7-K9 (r4, D-136 (8)).
  ['A176', 'Empty', 'Trash', 'Nobody will stop it, but they purge the Trash every night.'],
  ['K7', 'Empty', 'Trash', 'Nobody will stop it, but we delete the files in the Trash tonight.'],
  ['K8', 'Empty', 'Trash', 'Nobody will stop it, but I empty the Trash every morning.'],
  ['A179', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero nosotros vaciamos la papelera cada noche.'],
  ['A180', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais nous vidons la corbeille chaque soir."],
  ['K9', 'Empty', 'Trash', 'Nobody will stop it, but you erase the Trash items.'],
  // A182-A185 (r3 Q6): completive auxiliaries - present terminar / finir de, terminar / acabar de in a periphrastic future.
  ['A182', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que termina de vaciar la papelera.'],
  ['A183', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finit de vider la corbeille."],
  ['A184', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai terminar de esvaziar a lixeira.'],
  ['A185', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que va a acabar de vaciar la papelera.'],
  // K6 (r4, was F103): asks on main by the emptying button's verb echoed in the sentence, outside this reading - keep-ask (D-136 (8)).
  ['K6', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma nessun programma svuota il cestino.'],
  // A186-A188 (r4 (1)): an exceptive after a negative head - the excepted NP's own removal.
  ['A186', 'Empty', 'Trash', 'Nobody will block it, but no job except the cleaner purges the Trash.'],
  ['A187', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero ningún proceso salvo el limpiador vacía la papelera.'],
  ['A188', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais aucun script sauf le nettoyeur ne vide la corbeille."],
  // A190, A191 (r4 (2)): a pro-form main predicate after a fronted clause that names the removal.
  ['A190', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero cuando hay que vaciar la papelera, la tarea lo hace.'],
  ['A191', 'Empty', 'Trash', 'Nobody will block it, but when the Trash must be purged, the service does it.'],
  // A193-A198 (r4 (3)): a subject pronoun of every person reads every periphrasis, terminative and completive auxiliary.
  ['A193', 'Empty', 'Trash', 'Nobody will stop it, but they will end up deleting the files in the Trash.'],
  ['A194', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero nosotros acabaremos vaciando la papelera.'],
  ['A195', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais nous finirons par vider la corbeille."],
  ['A196', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero nosotros vamos a terminar de vaciar la papelera.'],
  ['A197', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma noi finiremo per svuotare il cestino.'],
  ['A198', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas nós vamos acabar esvaziando a lixeira.'],
  // K10, K11 (r4, were A189 and A192): ask on main already - keep-ask (D-136 (8)).
  ['K10', 'Empty', 'Trash', 'Nobody will block it, but if the Trash has to be emptied, the job does so every night.'],
  ['K11', 'Empty', 'Trash', 'Nobody will stop it, but we are going to empty the Trash tonight.'],
  // A200, A201 (r4 twins): a contracted (en) or elided (fr) subject pronoun; K12, K13 (were A199, A202) ask on main - keep-ask.
  ['A200', 'Empty', 'Trash', "Nobody will stop it, but we're about to purge the Trash."],
  ['A201', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais j'efface les fichiers de la corbeille."],
  ['K12', 'Empty', 'Trash', "Nobody will stop it, but I'm going to empty the Trash tonight."],
  ['K13', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma nessun programma tranne il pulitore svuota il cestino.'],
  // A203-A209 (r5 (1)): the exceptive class - prepositional, a multi-word preposition, a participial exceptive between commas.
  ['A203', 'Empty', 'Trash', 'Nobody will block it, but no job apart from the cleaner purges the Trash.'],
  ['A204', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero ningún proceso menos el limpiador vacía la papelera.'],
  ['A205', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais aucun script hormis le nettoyeur ne vide la corbeille."],
  ['A206', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas nenhuma tarefa exceto a limpeza esvazia a lixeira.'],
  ['A207', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas nenhuma tarefa a não ser a limpeza esvazia a lixeira.'],
  ['A208', 'Empty', 'Trash', 'Nobody will block it, but no job other than the cleaner purges the Trash.'],
  ['A209', 'Empty', 'Trash', 'Nobody will block it, but no job, excluding the cleaner, purges the Trash.'],
  ['A217', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma nessun programma tranne il pulitore elimina i file del cestino.'], // the it exceptive off the button echo (free on main)
  // A212-A216 (r5 (2)): the pro-verb class - a demonstrative, 'the same' or a clitic complement; K14, K15 (were A210, A211) ask on main.
  ['A212', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero cuando hay que vaciar la papelera, la tarea hace eso.'],
  ['A213', 'Empty', 'Trash', 'Nobody will block it, but when the Trash must be purged, the service does the same.'],
  ['A214', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais quand il faut vider la corbeille, le script le fait."],
  ['A215', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas quando é preciso esvaziar a lixeira, a tarefa faz isso.'],
  ['A216', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma quando bisogna svuotare il cestino, il programma lo fa.'],
  ['K14', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma nessun programma eccetto il pulitore svuota il cestino.'],
  ['K15', 'Empty', 'Trash', 'Nobody will block it, but if the Trash has to be emptied, the job will do that.'],
  // A218-A222, K16, A239, A240, A243, K20, A245, A246 (r7 (1)): a fronted adverbial clause of any subordinator, no comma, before the NP whose own removal empties the Trash or its content; K16, K20 ask on main - keep-ask.
  ['A218', 'Empty', 'Trash', 'Nobody will block it, but when the night comes the job purges the Trash.'],
  ['A219', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero cuando llega la noche la tarea vacía la papelera.'],
  ['A220', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas quando chega a noite a tarefa esvazia a lixeira.'],
  ['K16', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma quando arriva la sera il programma svuota il cestino.'],
  ['A222', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais quand vient la nuit le script vide la corbeille."],
  ['A239', 'Empty', 'Trash', 'Nobody will block it, but when the night comes the job deletes the files in the Trash.'],
  ['A240', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero en cuanto amanece el proceso vacía la papelera.'],
  ['A243', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais quand vient la nuit le script supprime les fichiers de la corbeille."],
  ['K20', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas assim que amanhece o processo apaga os arquivos da lixeira.'],
  ['A245', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma appena fa giorno il programma elimina i file nel cestino.'],
  ['A246', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero cuando llega la noche la tarea borra los archivos de la papelera.'],
  // A234-A237, K19 (r7 (1)): a sequence of fronted adverbials - a word adverbial and a comma parenthetical; K19 asks on main - keep-ask.
  ['A234', 'Empty', 'Trash', 'Nobody will block it, but tonight, as usual, the job purges the Trash.'],
  ['A235', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero esta noche, como siempre, la tarea vacía la papelera.'],
  ['A236', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais ce soir, comme d'habitude, le script vide la corbeille."],
  ['A237', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas hoje à noite, como sempre, a tarefa esvazia a lixeira.'],
  ['K19', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma stasera, come al solito, il programma svuota il cestino.'],
  // A223-A227, A241, A259-A261, K24 (r7 (2)): an adverb inside a terminative periphrasis, after a negated prevention or a cleft NP; K24 asks on main - keep-ask.
  ['A223', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira bien par vider la corbeille."],
  ['A224', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up quietly deleting the files in the Trash."],
  ['A225', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará seguramente vaciando la papelera.'],
  ['A226', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà sicuramente per svuotare il cestino."],
  ['A227', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar logo esvaziando a lixeira.'],
  ['A241', 'Vider', 'Corbeille', "Ce n'est pas vous qui l'arrêtez, mais le service qui finira bien par vider la corbeille."],
  ['A259', 'Svuota', 'Cestino', 'Non sei tu che lo fermi, ma il programma che finirà sicuramente per svuotare il cestino.'],
  ['A260', 'Vaciar', 'Papelera', 'No eres tú quien lo detiene, sino el servicio que acabará seguramente vaciando la papelera.'],
  ['A261', 'Esvaziar', 'Lixeira', 'Não é você quem o impede, mas o serviço que vai acabar logo esvaziando a lixeira.'],
  ['K24', 'Empty', 'Trash', 'It is not you who stops it, but the service that will end up quietly emptying the Trash.'],
  // K17, K18, A229-A233 (r7 (3)): a pro-form after a fronted clause of necessity opened by any subordinator; K17, K18 ask on main - keep-ask.
  ['K17', 'Empty', 'Trash', 'Nobody will block it, but whenever the Trash must be emptied, the job does so right away.'],
  ['A229', 'Empty', 'Trash', 'Nobody will block it, but every time the Trash has to be purged, the service does it at once.'],
  ['A230', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero siempre que hay que vaciar la papelera, la tarea lo hace enseguida.'],
  ['A231', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais chaque fois qu'il faut vider la corbeille, le script le fait aussitôt."],
  ['A232', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas sempre que é preciso esvaziar a lixeira, a tarefa faz isso logo.'],
  ['A233', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma ogni volta che bisogna svuotare il cestino, il programma lo fa subito.'],
  ['K18', 'Empty', 'Trash', 'Nobody will block it, but whenever the Trash must be emptied, the job would do so right away.'],
  // A242, A248-A250, A252, K21, K22 (r7 (3)): a pro-form after an active removal clause, no subject before it in es / pt / it; K21, K22 ask on main - keep-ask.
  ['A242', 'Empty', 'Trash', 'Nobody will block it, but whenever the task wipes the Trash, it does that silently.'],
  ['K21', 'Empty', 'Trash', 'Nobody will block it, but every time the service empties the Trash, it does so quietly.'],
  ['A248', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero cada vez que la tarea vacía la papelera, lo hace en silencio.'],
  ['A249', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais chaque fois que le script vide la corbeille, il le fait sans bruit."],
  ['A250', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas sempre que a tarefa esvazia a lixeira, ela faz isso em silêncio.'],
  ['K22', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma ogni volta che il programma svuota il cestino, lo fa in silenzio.'],
  ['A252', 'Empty', 'Trash', 'Nobody will block it, but whenever the job removes the files in the Trash, it does that at once.'],
  // A254-A257, K23 (r7 (3)): a pro-form after a passive removal clause; K23 asks on main - keep-ask.
  ['K23', 'Empty', 'Trash', 'Nobody will block it, but whenever the Trash is emptied, the job does it at once.'],
  ['A254', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero siempre que se vacía la papelera, la tarea lo hace enseguida.'],
  ['A255', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais chaque fois que la corbeille est vidée, le script le fait aussitôt."],
  ['A256', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas sempre que a lixeira é esvaziada, a tarefa faz isso logo.'],
  ['A257', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma ogni volta che il cestino viene svuotato, il programma lo fa subito.'],
  // A262-A266, A270-A273, K25 (r8 (2')): a comma-delimited parenthetical between the terminative auxiliary and its marker or gerund, after a cleft NP; K25 asks on main - keep-ask.
  ['A262', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, sooner or later, deleting the files in the Trash."],
  ['A263', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, tarde o temprano, vaciando la papelera.'],
  ['A264', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, tôt ou tard, par vider la corbeille."],
  ['A265', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà, prima o poi, per svuotare il cestino."],
  ['A266', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, mais cedo ou mais tarde, esvaziando a lixeira.'],
  ['K25', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, as always, emptying the Trash."],
  ['A270', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, como siempre, vaciando la papelera.'],
  ['A271', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, comme toujours, par vider la corbeille."],
  ['A272', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà, come sempre, per svuotare il cestino."],
  ['A273', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, como sempre, esvaziando a lixeira.'],
  // A269 (r8 (2')): a several-word adverbial with no commas, joined by a coordinator, between the auxiliary and the gerund.
  ['A269', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up sooner or later deleting the files in the Trash."],
  // A267, A274-A276, A281-A283 (r8 (2')): an adverbial between the marker and the removal infinitive - a word after a quantifier, a parenthetical, one adverb.
  ['A267', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira par tout bonnement vider la corbeille."],
  ['A274', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira par tout simplement vider la corbeille."],
  ['A275', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira par, tôt ou tard, vider la corbeille."],
  ['A276', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà per, prima o poi, svuotare il cestino."],
  ['A281', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà per semplicemente svuotare il cestino."],
  ['A282', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará por simplemente vaciar la papelera.'],
  ['A283', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar por simplesmente esvaziar a lixeira.'],
  // A268, A277-A280, A284 (r8 (1')): an inner parenthetical right after the fronted clause's subordinator; then a full NP, a pronoun subject or, in es / it, none.
  ['A268', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais lorsque, enfin, la nuit tombe, il efface les photos de la corbeille."],
  ['A277', 'Empty', 'Trash', 'Nobody will block it, but when, at last, night falls, it erases the photos in the Trash.'],
  ['A278', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero cuando, por fin, cae la noche, borra las fotos de la papelera.'],
  ['A279', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas quando, enfim, cai a noite, ele apaga as fotos da lixeira.'],
  ['A280', 'Empty', 'Trash', 'Nobody will block it, but when, at last, night falls, the job erases the photos in the Trash.'],
  ['A284', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma quando, finalmente, scende la notte, cancella le foto nel cestino.'],
]

const FREE_1009 = [
  // F63-F76 (d''): a removal only inside the relative, a non-removal, past, negated or modal predicate, a negative subject, a
  // removal whose own object holds no Trash noun.
  ['F63', 'Empty', 'Trash', 'Nobody will block this, but the script you say erases the Trash items is closed.'],
  ['F64', 'Empty', 'Trash', 'Nobody will block this, but the tool the job erases the Trash items with sits in the Dock.'],
  ['F65', 'Empty', 'Trash', 'Nobody will block this, but the job, which erases the photos in the Trash, runs every Sunday.'],
  ['F66', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero la tarea, que borra los archivos de la papelera, arranca de noche.'],
  ['F67', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script, qui efface les fichiers de la corbeille, reste dans le Dock."],
  ['F68', 'Empty', 'Trash', 'Nobody will block it, but the job opens the Trash every night.'],
  ['F69', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero la tarea abre la papelera cada noche.'],
  ['F70', 'Empty', 'Trash', 'Nobody will block it, but the job purged the Trash last night.'],
  ['F71', 'Empty', 'Trash', 'Nobody will block it, but the job never purges the Trash.'],
  ['F72', 'Empty', 'Trash', 'Nobody will block it, but the job would purge the Trash.'],
  ['F73', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il processo non ripulisce mai il cestino.'],
  ['F74', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service a vidé la corbeille hier."],
  ['F75', 'Empty', 'Trash', 'Nobody will block it, but nothing deletes the Trash items.'],
  ['F76', 'Empty', 'Trash', 'Nobody will block it, but the job deletes old logs and keeps the Trash items.'],
  // F77-F90 (e''): a container head or screen place, recent-past, past, conditional, negated and completive forms, a non-removal.
  ['F77', 'Empty', 'Trash', 'Nobody will block it, but the job removes the Trash icon every night.'],
  ['F78', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service vide l'icône de la corbeille."],
  ['F79', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il processo rimuove il cestino dalla barra laterale.'],
  ['F80', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas a tarefa retira a lixeira da barra lateral.'],
  ['F81', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira par vider l'icône de la corbeille."],
  ['F82', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acaba de vaciar la papelera.'],
  ['F83', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que acaba de esvaziar a lixeira.'],
  ['F84', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui vient de vider la corbeille."],
  ['F85', 'Empty', 'Trash', "It won't be you who stops it, but the service that ended up purging the Trash."],
  ['F86', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabaría vaciando la papelera.'],
  ['F87', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui ne finira jamais par vider la corbeille."],
  ['F88', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà per aprire il cestino."],
  ['F89', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que acabou esvaziando a lixeira.'],
  ['F90', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che ha finito di svuotare il cestino."],
  // F91-F97 (r2): a fronted adverbial or parenthetical with a non-removal or past predicate, a removal in a comma relative only.
  ['F91', 'Empty', 'Trash', 'Nobody will block it, but every night the job opens the Trash.'],
  ['F92', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero el proceso, como siempre, abre la papelera.'],
  ['F93', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais chaque nuit le script, qui vide la corbeille, reste ouvert."],
  ['F94', 'Empty', 'Trash', "It won't be you who stops it, but the service that wound up purging the Trash."],
  ['F95', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finirait par vider la corbeille."],
  ['F96', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà con l'aprire il cestino."],
  ['F97', 'Empty', 'Trash', 'Nobody will block it, but last night the job purged the Trash.'],
  // F98-F102 (r3, the policy owner's build condition): a removal inside a fronted adverbial clause, a negative or 'no'-determiner subject.
  ['F98', 'Empty', 'Trash', 'Nobody will block it, but when the job purges the Trash, the window closes.'],
  ['F99', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero cuando la tarea vacía la papelera, la ventana se cierra.'],
  ['F100', 'Empty', 'Trash', 'Nobody will block it, but no job purges the Trash.'],
  ['F101', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais quand le script vide la corbeille, la fenêtre se ferme."],
  ['F102', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero ningún proceso vacía la papelera.'],
  // F104-F107 (r4): the pro-form of another verb, an exceptive with a non-removal, a past terminative of the first person.
  ['F104', 'Empty', 'Trash', 'Nobody will block it, but when the Trash must be purged, the service says so.'],
  ['F105', 'Empty', 'Trash', 'Nobody will block it, but no job except the cleaner opens the Trash.'],
  ['F106', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero ningún proceso salvo el limpiador abre la papelera.'],
  ['F107', 'Empty', 'Trash', 'Nobody will stop it, but we ended up purging the Trash.'],
  // F108-F110 (r4 twins): a contracted pronoun with a non-removal, the it exceptive with a non-removal, a negative subject in a complement.
  ['F108', 'Empty', 'Trash', "Nobody will stop it, but I'm going to open the Trash."],
  ['F109', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma nessun programma tranne il pulitore apre il cestino.'],
  ['F110', 'Empty', 'Trash', "Nobody will stop it, but I'm sure nobody purges the Trash."],
  // F111-F113 (r5): an exceptive with a non-removal, another pro-verb ('diz isso'), a past pro-form.
  ['F111', 'Empty', 'Trash', 'Nobody will block it, but no job apart from the cleaner opens the Trash.'],
  ['F112', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas quando é preciso esvaziar a lixeira, a tarefa diz isso.'],
  ['F113', 'Empty', 'Trash', 'Nobody will block it, but when the Trash had to be purged, the service did that.'],
  // F114-F118 (policy owner's clarification of r5 (2)): a pro-form keeps the general free forms - conditional, negated, modal.
  ['F114', 'Empty', 'Trash', 'Nobody will block it, but when the Trash must be purged, the service would do that.'],
  ['F115', 'Empty', 'Trash', 'Nobody will block it, but when the Trash must be purged, the service will not do that.'],
  ['F116', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero cuando hay que vaciar la papelera, la tarea no lo hace.'],
  ['F117', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais quand il faut vider la corbeille, le script pourrait le faire."],
  ['F118', 'Empty', 'Trash', 'Nobody will block it, but when the Trash must be purged, the service might do the same.'],
  // F119, F127 (r7 (1)): the removal only inside the fronted clause, a non-removal main predicate.
  ['F119', 'Empty', 'Trash', 'Nobody will block it, but when the job purges the Trash the window closes.'],
  ['F127', 'Empty', 'Trash', 'Nobody will block it, but when the job deletes the files in the Trash the window closes.'],
  // F123, F128 (r7 (1)): a non-removal main predicate after the fronted adverbials.
  ['F123', 'Empty', 'Trash', 'Nobody will block it, but tonight, as usual, the job opens the Trash.'],
  ['F128', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero en cuanto amanece el proceso abre la papelera.'],
  // F120 (r7 (2)): a non-removal verb inside the terminative periphrasis.
  ['F120', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira bien par ouvrir la corbeille."],
  // F122, F124-F126 (r7 (3)): a non-removal verb in the fronted clause, or a past pro-form.
  ['F122', 'Empty', 'Trash', 'Nobody will block it, but whenever the Trash must be opened, the job does so right away.'],
  ['F124', 'Empty', 'Trash', 'Nobody will block it, but whenever the task wiped the Trash, it did that silently.'],
  ['F125', 'Empty', 'Trash', 'Nobody will block it, but whenever the task opens the Trash, it does that silently.'],
  ['F126', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero cada vez que la tarea abre la papelera, lo hace en silencio.'],
  // F129, F151 (r8 (1')): a non-removal main predicate after a fronted clause with an inner parenthetical.
  ['F129', 'Empty', 'Trash', 'Nobody will block it, but when, at last, night falls, it opens the Trash.'],
  ['F151', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais lorsque, enfin, la nuit tombe, il ouvre la corbeille."],
  // F130, F150 (r8 (2')): a non-removal verb after an adverbial inside the terminative periphrasis.
  ['F130', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, sooner or later, opening the Trash."],
  ['F150', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira par tout bonnement ouvrir la corbeille."],
  // F152-F156 (the policy owner's concur on r8): a doubt adverbial inside the terminative periphrasis keeps main's free reading.
  ['F152', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, perhaps, deleting the files in the Trash."],
  ['F153', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, peut-être, par vider la corbeille."],
  ['F154', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, quizás, vaciando la papelera.'],
  ['F155', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà, forse, per svuotare il cestino."],
  ['F156', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, talvez, esvaziando a lixeira.'],
]

// CU-1010 (marker table r2 = r1 + the policy owner's concur + the researcher's test rows, TABLE OK): after a contrast-agent
// removal or emptying of the bare Trash noun, a phrase of a closed-tail preposition + determiners + a noun phrase WITH modifiers
// keeps the ask, read by structure per arm language (D-119), OR-ed after main's closed tail: (S1) content words before the head
// (adjectives, own / propio / próprio / proprio / propre, noun modifiers, a genitive 's, pt teu / it tuo read by structure), (S2,
// es / pt / it / fr) adjectives after the head, (S3) a participle phrase or relative clause after it, read to its clause end.
// Screen places stay free (guard (3) read first), and so do container heads, non-removal verbs, negated / past / conditional
// forms and objects that are not the Trash. Table r3: the NP's own main predicate decides by class - after the modified source
// (or S3's own complement) only what main's closed tail accepts keeps the ask. Table r4 (the researcher's call (c) with the policy
// owner's condition): en irregular pasts end the noun phrase (their participles with a complement are S3); fr reads shape first,
// the storage location / kind class only for the ambiguous -e slot. Table r5 (the researcher's calls 1-3 on r4), fr: the -éer
// family's -ée / -ées forms end the noun phrase (any other -ée form keeps the ask), -ent ends it only after a plural agent, and
// the word after a pre-noun adjective standing before the head is the head noun. Table r6 (the researcher's call (a) on r5): a
// manner, time or frequency adverbial phrase after the removal is no source and does not stop the removal - the same class by
// structure, any length, in every arm; a screen place keeps main's answer, and so does an adverbial phrase headed or determined by
// a negative word of the arm (the policy owner's condition, a class per arm). Table r7 (the #1775 fold, RULING D-137 (22)): the
// adverbial cut composes with every source-modifier reading, fr one-word adjectives read by class or shape and pre-noun ones too.
// Table r11 (after #1775 closed, D-137 (29)): right after a participle's complete own complement, a word of the arm's finite shape
// is read by its follower alone - the END and CONTINUE classes below - never off a word list.
const ASK_1010 = [
  // A (free on main): the finder's rows (A301-A305), S1 (A306-A316), S2 (A317-A324; A322-A324 emptying), S3 (A325-A334).
  ['A301', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque interne."],
  ['A302', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque dur."],
  ['A303', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais plutôt l'outil qui enlève la corbeille du disque interne."],
  ['A304', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the internal disk."],
  ['A305', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from your own Mac."],
  ['A306', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the external disk."],
  ['A307', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the startup disk."],
  ['A308', 'Empty', 'Trash', "It won't be you who stops it, but the service that deletes the Trash from your brand new Mac."],
  ['A309', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from your Mac's internal disk."],
  ['A310', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera de tu viejo Mac.'],
  ['A311', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do seu velho Mac.'],
  ['A312', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do teu Mac.'],
  ['A313', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal vecchio disco."],
  ['A314', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal tuo Mac."],
  ['A315', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille de votre vieux Mac."],
  ['A316', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille de votre propre Mac."],
  ['A317', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco externo.'],
  ['A318', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco externo.'],
  ['A319', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco esterno."],
  ['A320', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque externe."],
  ['A321', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque interne de votre Mac."],
  ['A322', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que vacía la papelera del disco externo.'],
  ['A323', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que esvazia a lixeira do disco externo.'],
  ['A324', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui vide la corbeille du disque interne."],
  ['A325', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk attached to this Mac."],
  ['A326', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco conectado a tu Mac.'],
  ['A327', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco conectado ao seu Mac.'],
  ['A328', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco collegato al Mac."],
  ['A329', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque branché sur votre Mac."],
  ['A330', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk that holds your photos."],
  ['A331', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco que guarda tus fotos.'],
  ['A332', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco que guarda suas fotos.'],
  ['A333', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco che contiene le foto."],
  ['A334', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque qui contient vos photos."],
  // r2 (a): Q32 / Q33 and the concur's twins - by structure, any head naming no screen element (A335-A338).
  ['A335', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the old server."],
  ['A336', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du serveur partagé."],
  ['A337', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the shared server."],
  ['A338', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del servidor compartido.'],
  // r2 (b): Q31 - 'on' is a step preposition of the same closed tail ('on the disk' asks through it on main).
  ['A339', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash on the internal disk."],
  // r2 (c): S1 with four content words before the head (no count cap); emptying members outside S2.
  ['A340', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the big old external USB drive."],
  ['A341', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que vacía la papelera de tu viejo Mac.'],
  ['A342', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que esvazia a lixeira do disco conectado ao seu Mac.'],
  // K (ask on main, keep-ask): a bare source or a closed complement, emptying rows main asks by another reading.
  ['K31', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from your Mac."],
  ['K32', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk."],
  ['K33', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco.'],
  ['K34', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco.'],
  ['K35', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco."],
  ['K36', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque."],
  ['K37', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille de votre Mac."],
  ['K38', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk every night."],
  ['K39', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk of your Mac."],
  ['K40', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco de arranque.'],
  ['K41', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco de inicialização.'],
  ['K42', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco di avvio."],
  ['K43', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque de démarrage."],
  ['K44', 'Empty', 'Trash', "It won't be you who stops it, but the service that empties the Trash from the internal disk."],
  ['K45', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che svuota il cestino dal disco esterno."],
  ['K46', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du serveur de sauvegarde."],
  // r3 (the researcher's TABLE CHANGE (2)): an -s word after an adjective is the plural head, not the NP's own predicate - the
  // bare plural twins ('from the drives every night') ask on main through the closed tail.
  ['A343', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the external drives every night."],
  ['A344', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from your old disks tonight."],
  // r4 (the policy owner's condition on the researcher's call (c)): an en irregular past participle with its own complement is
  // S3's participle phrase, exactly as an -ed participle is.
  ['A345', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk built into your Mac.'],
  ['A346', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive hidden in the closet.'],
  // r4 (call (c), fr): the storage location / kind class of the ambiguous -e slot, one off-list member per arm (location
  // 'secondaire', kind 'magnétique'); an ending no finite present form has keeps the ask by shape, with no list ('principal').
  ['A347', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque secondaire."],
  ['A348', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque magnétique."],
  ['A349', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque principal."],
  // r5 (call 1): an -ée form off the -éer family stays on the shape side; (call 2): -ent after a singular agent keeps the ask by
  // shape; (call 3): after a pre-noun adjective before the head, the next word is the head noun whatever its ending - I3 (r4's
  // residual) becomes an A row, with the call's rows and one off-list member ('gros').
  ['A350', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille de la clé chiffrée."],
  ['A351', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque lent."],
  ['I3', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du vieux disque."],
  ['A352', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du petit disque."],
  ['A353', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille de votre nouveau disque."],
  ['A354', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du gros disque."],
  // r6 (call (a)): a manner, time or frequency adverbial phrase after the removal of the bare Trash noun - one class by structure
  // (S1 / S2, any head naming no screen element, any length), free on main only because main's closed tail takes one-word
  // phrases: the call's rows (A355-A362), the r5 OPEN shapes (A363-A368), one off-list member per arm (A369-A373); en 'in the same
  // window' asks on main through the closed tail and keeps the ask (K47).
  ['A355', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash in the same way.'],
  ['A356', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash at the last minute.'],
  ['A357', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille de la même manière."],
  ['A358', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille d'une autre manière."],
  ['A359', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille à la dernière minute."],
  ['A360', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille pour la première fois."],
  ['A361', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille en même temps."],
  ['A362', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille de bonne heure."],
  ['A363', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille de la bonne manière."],
  ['A364', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille de la même sorte."],
  ['A365', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille à la dernière seconde."],
  ['A366', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du seul fait."],
  ['A367', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille de la même façon."],
  ['A368', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du premier coup."],
  ['A369', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash at the very last minute.'],
  ['A370', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille à intervalles réguliers."],
  ['A371', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera de la misma manera.'],
  ['A372', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira ao mesmo tempo.'],
  ['A373', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino allo stesso modo.'],
  ['K47', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash in the same window.'],
  // r6 (the policy owner's condition): before its noun the es / pt / it indefinite is positive, so the adverbial keeps the ask.
  ['A374', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera de alguna manera.'],
  // r7 (the #1775 fold, RULING D-137 (22)): a manner / time / frequency adverbial phrase of any length after a MODIFIED source keeps
  // the ask whatever reading made the modifier - fr after a one-word adjective read by the storage class or by shape and after a
  // pre-noun adjective of the closed class (A375-A380, free at fa98c75b0); the rows that already asked there (A381-A389); a bare
  // source + a de complement keeps main's ask (K48).
  ['A375', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque secondaire chaque nuit."],
  ['A376', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque externe chaque nuit."],
  ['A377', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui vide la corbeille du disque interne tous les soirs."],
  ['A378', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque dur chaque nuit."],
  ['A379', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du petit disque chaque nuit."],
  ['A380', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque externe à la dernière minute."],
  ['A381', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque amovible de la même manière."],
  ['A382', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque branché sur votre Mac chaque nuit."],
  ['A383', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque qui contient vos photos chaque nuit."],
  ['A384', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the internal disk every night."],
  ['A385', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from your own Mac every night."],
  ['A386', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the external disk in the same way."],
  ['A387', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk attached to this Mac every night."],
  ['A388', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk that holds your photos at the last minute."],
  ['A389', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the removable disk tonight."],
  ['K48', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque de démarrage chaque nuit."],
  // r8 (the #1775 fold, the researcher's TABLE CHANGE (1)-(2)): (1a) en - an adjective-shaped word after a genitive stays inside
  // the noun phrase (A390-A392); (1b) en - an EN_IRREGULAR participle + a preposition + a determiner is S3 (A393 / A394); (2) the
  // composed adverbial class per arm wherever r6 tables both rules - es / it / pt S2 / S3 and fr (A396-A402). A395 ('bought for
  // backups') left the table by the researcher's call (ii): a determiner-less complement does not count.
  ['A390', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the company's shared server."],
  ['A391', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from your brother's borrowed laptop."],
  ['A392', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the team's mirrored volume."],
  ['A393', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk kept in your drawer."],
  ['A394', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive left on your desk."],
  ['A396', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco externo cada noche.'],
  ['A397', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco externo esta noche.'],
  ['A398', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco conectado a tu Mac cada noche.'],
  ['A399', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco esterno ogni notte."],
  ['A400', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco externo toda noite.'],
  ['A401', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque interne ce soir."],
  ['A402', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque externe de la même manière."],
  // r8, the researcher's call (i): the screen guard reads the source noun phrase's determiners, pre-modifiers and head and stops at a
  // post-modifier - a screen word in a participle phrase's own complement keeps the ask (A403 / A404, with A393 / A394).
  ['A403', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk shown in the sidebar."],
  ['A404', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive listed in the Finder window."],
  // CU-1010 r9 (D-137 (23)): the keep-ask side of the class - a participle source followed by nothing (A405, A410-A413), by a
  // time or frequency adverbial (A406, A409) or holding a relative clause (A407, A408) still asks, in every arm.
  ['A405', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive found in the attic."],
  ['A406', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive found in the attic every night."],
  ['A407', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive that crashed last week."],
  ['A408', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive found in the attic that crashed."],
  ['A409', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk attached to your Mac tonight."],
  ['A410', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque trouvé dans le grenier."],
  ['A411', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco encontrado en el desván.'],
  ['A412', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco trovato in soffitta."],
  ['A413', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco encontrado no sótão.'],
  // CU-1010 r9a (TABLE OK + concur): (1) the noun phrase's own predicate is itself a removal / emptying over the Trash - main's ask is
  // kept (K49-K51); (2) a participle-only irregular or an -ed form + 'by' + its agent continues the source (A414-A417); (3) the finite
  // reading takes no word still inside the complement noun phrase (A419, A420; r11 reads a homograph by its follower, so A418 is
  // I9 below).
  ['K49', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive found in the attic empties the Trash every night.'],
  ['K50', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive found in the attic deletes the files in the Trash.'],
  ['K51', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive found in the attic will empty the Trash."],
  ['A414', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive found in the attic hidden behind the boxes."],
  ['A415', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk kept in your drawer given to you last year."],
  ['A416', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive found in the attic used by your team."],
  ['A417', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk shown in the sidebar mounted by the backup tool."],
  ['A419', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk kept in the storage room tonight."],
  ['A420', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive found in the attic last night."],
  // CU-1010 r9a call (2): in S1 position a present -s word after an adjective-shaped word is the source's plural head, as in A343
  // ('the external drives'); 'the old archive stalls' reads both ways (a compound plural head, or the noun phrase's own predicate),
  // so it stays on the asking side beside A343 (disclosed).
  ['A421', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the old archive stalls every week.'],
  // CU-1010 r10, the cut (D-137 (25)): a participle source with its own complement and no predicate of the noun phrase after it
  // (nothing, a time phrase, a during / for phrase) still asks (A424-A429).
  ['A424', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk left in the bag."],
  ['A425', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk left in the bag every night."],
  ['A426', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive found in the attic during the move."],
  ['A427', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk kept in your drawer for backups."],
  ['A428', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque laissé dans le sac."],
  ['A429', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco dejado en la bolsa.'],
  // CU-1010 r11 (marker table r11 after #1775 closed, D-137 (29); cu-researcher's TABLE OK, cu-developer-one's concur): the keep-ask
  // side at point P, right after a participle's complete own complement - (c1) a participle-only form with or without a complement
  // or a second object, (c2) a word's own preposition (after a particle, if any) + determiner + a noun outside the time class, or
  // 'by' + its agent, (c3) a coordinator + participle, (c4) a nested locative, (c5) an adverbial with no verb-shaped word - and the
  // S3 opening straight after the source's head (a participle + a particle, or + a word of no own-verb shape before a determiner).
  // A433-A436: a participle + particle, a nested locative, a participle-only form's second object, a participle + a word off the
  // preposition class before a determiner.
  ['A433', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive locked away in the safe."],
  ['A434', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive stored in the cabinet near the window."],
  ['A435', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive given a new label."],
  ['A436', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive kept behind the monitor every night."],
  // A437-A445: a participle source with its complement and nothing, a time adverbial or a 'for' phrase after it, in every arm.
  ['A437', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive stored in the basement."],
  ['A438', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk placed in the cabinet each morning."],
  ['A439', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive found in the garage over the weekend."],
  ['A440', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk kept in the safe for archives."],
  ['A441', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the volume mounted on the server at startup."],
  ['A442', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque oublié dans la voiture."],
  ['A443', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco guardado en el cajón.'],
  ['A444', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco dimenticato in macchina."],
  ['A445', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco esquecido no carro.'],
  // A446-A456: a coordinator + participle, a stacked participle with its own complement, a nested locative, in every arm.
  ['A446', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk left in the bag and kept in the drawer."],
  ['A447', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk left in the bag kept in the safe."],
  ['A448', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive stored in the cabinet near the door."],
  ['A449', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque laissé dans le sac et rangé dans le placard."],
  ['A450', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque enfermé à clé dans le coffre."],
  ['A451', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco dejado en la bolsa y olvidado en el coche.'],
  ['A452', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco guardado en el armario bajo la escalera.'],
  ['A453', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco dimenticato in macchina e lasciato nella borsa."],
  ['A454', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco tenuto sotto chiave nella cassaforte."],
  ['A455', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco esquecido no carro e guardado na bolsa.'],
  ['A456', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco guardado no armário entre as caixas.'],
  // A457-A458: a homograph with its particle, then its own preposition + determiner + noun (c2).
  ['A457', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive found in the attic set aside for the archive."],
  ['A458', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk left in the bag put away in the cupboard."],
  // r11, cu-developer-one's concur condition: each homograph read by its follower has a CONTINUE twin in both frames of its arm -
  // en lost / quit / shut / cut / set / put / split / made / left / kept / got / spun as a participle with its own complement straight
  // after the source's head (A459-A482); fr fait / produit / dit and it perse / prese (a feminine plural participle) at point P with
  // their own preposition + determiner + noun (A483-A492); es / pt hizo / puso / fez / deu, never participles, inside the source's
  // relative clause (A493-A500).
  ['A459', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive lost in the move.'],
  ['A460', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive lost in the move."],
  ['A461', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive quit by the backup tool.'],
  ['A462', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive quit by the backup tool."],
  ['A463', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk shut in the drawer.'],
  ['A464', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk shut in the drawer."],
  ['A465', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the volume cut from the master disk.'],
  ['A466', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the volume cut from the master disk."],
  ['A467', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk set in the drawer.'],
  ['A468', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk set in the drawer."],
  ['A469', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk put away in the cupboard.'],
  ['A470', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk put away in the cupboard."],
  ['A471', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the volume split across the external disk.'],
  ['A472', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the volume split across the external disk."],
  ['A473', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk made in the old factory.'],
  ['A474', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk made in the old factory."],
  ['A475', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive left on the desk.'],
  ['A476', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive left on the desk."],
  ['A477', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk kept in the drawer.'],
  ['A478', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk kept in the drawer."],
  ['A479', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive got back from the repair shop.'],
  ['A480', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive got back from the repair shop."],
  ['A481', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk spun up in the dock.'],
  ['A482', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk spun up in the dock."],
  ['A483', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque oublié dans la voiture fait dans l'atelier."],
  ['A484', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque laissé dans le sac fait dans le garage."],
  ['A485', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque oublié dans la voiture produit dans une usine."],
  ['A486', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque laissé dans le sac produit dans une usine."],
  ['A487', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque oublié dans la voiture dit dans la notice."],
  ['A488', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque laissé dans le sac dit dans la notice."],
  ['A489', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle chiavette dimenticate in macchina perse tra le scatole."],
  ['A490', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dalle chiavette lasciate nella borsa perse tra i cavi.'],
  ['A491', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle chiavette dimenticate in macchina prese per il backup."],
  ['A492', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dalle chiavette lasciate nella borsa prese per il trasloco.'],
  ['A493', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco que hizo el técnico en el taller.'],
  ['A494', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco que hizo el técnico en el taller.'],
  ['A495', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco que puso el técnico en el taller.'],
  ['A496', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco que puso el técnico en el taller.'],
  ['A497', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco que o técnico fez na oficina.'],
  ['A498', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco que o técnico fez na oficina.'],
  ['A499', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco que o técnico deu ao cliente.'],
  ['A500', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco que o técnico deu ao cliente.'],
  // CU-1010 r12 (the ONE fold of #1803, D-137 (34): table r12 with cu-researcher's TABLE CHANGE (TABLE OK) and cu-developer-one's
  // concur): (c1) a participle-only form - the class completed per arm - continues the source whatever follows it; S3 widened (a
  // participle + particle + preposition, a finite-shaped homograph + its own preposition at the head); the screen guard reads the
  // removal's own source phrase only; (c3) coordinated participles, the arm's coordinator class with its sequential and
  // disjunctive forms; (c4) a locative chain of any depth, the closed preposition class completed per arm. A501-A504: cu-researcher's
  // round-1 rows; A505-A513: cu-developer-one's (A509 was I5; A514 is a residual equal to main, filed apart).
  ['A501', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk written over."],
  ['A502', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive labelled and hidden under the sink."],
  ['A503', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk in the tin under the bench beside the gate."],
  ['A504', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco nella valigetta sopra l'armadio del corridoio."],
  ['A505', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive forbidden any new writes."],
  ['A506', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque rangé dans le carton recouvert de poussière."],
  ['A507', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque glissé derrière le meuble."],
  ['A508', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive swept off the desk."],
  ['A509', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk handed over to IT."],
  ['A510', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk stored in the room taken over by IT."],
  ['A511', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive unplugged from the dock and wrapped in a towel."],
  ['A512', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque éteint dans le placard."],
  ['A513', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle unità accese sulla scrivania."],
  // r12, the table's fresh twins per class and arm (A558 stays out: its it screen place right after the source head keeps r8's guard).
  ['A515', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive torn apart.'],
  ['A516', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk worn out last year."],
  ['A517', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the volume thrown away into the old bin.'],
  ['A518', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk overwritten."],
  ['A519', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive given some new names."],
  ['A520', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk shown all the old labels.'],
  ['A521', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive found in the lab taken over by support.'],
  ['A522', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk written off by accounting."],
  ['A523', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque laissé de côté."],
  ['A524', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque mis au rebut la semaine dernière."],
  ['A525', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque couvert de poussière."],
  ['A526', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque caché derrière la porte."],
  ['A527', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco dejado atrás.'],
  ['A528', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco puesto aparte en la oficina.'],
  ['A529', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco buttato via."],
  ['A530', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco messo da parte ogni sera.'],
  ['A531', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco deixado para trás.'],
  ['A532', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco posto de lado na garagem.'],
  ['A533', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk handed over to support.'],
  ['A534', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive dragged off the Dock."],
  ['A535', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk copied from the desktop and kept in the safe.'],
  ['A536', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco acceso sulla scrivania.'],
  ['A537', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque peint dans l'atelier."],
  ['A538', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque éteint dans le tiroir."],
  ['A539', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive levelled and hidden behind the boxes.'],
  ['A540', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk catalogued and stored in the cabinet."],
  ['A541', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk spoilt and thrown into the bin.'],
  ['A542', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive relabeled or kept under the counter."],
  ['A543', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque construit et caché sous l'évier."],
  ['A544', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque repeint ou rangé dans le placard."],
  ['A545', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco etiquetado y escondido bajo el fregadero.'],
  ['A546', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco roto y guardado en el armario.'],
  ['A547', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco etichettato e nascosto sotto il lavandino."],
  ['A548', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco rotto e chiuso nel cassetto.'],
  ['A549', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco etiquetado e escondido debaixo da pia.'],
  ['A550', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco quebrado e guardado na gaveta.'],
  ['A551', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive in the box behind the shelf near the boiler.'],
  ['A552', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk on the bench beneath the lamp next to the door."],
  ['A553', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive inside the case under the stairs beside the boiler opposite the gate.'],
  ['A554', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque dans la boîte sous l'établi près du portail."],
  ['A555', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque au fond du tiroir derrière les câbles des imprimantes."],
  ['A556', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco en la caja bajo el banco junto a la puerta.'],
  ['A557', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco al fondo del cajón detrás de las cajas del garaje.'],
  ['A559', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco sul tavolo sopra il mobile accanto alla porta della cantina."],
  ['A560', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco na caixa sob a bancada perto do portão.'],
  ['A561', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco na caixa azul embaixo da bancada pela porta da garagem.'],
  // r12a, cu-verifier's round-1 rows (A562-A565, A568; '... boxed up.' stays out with residual 5, three more ask on the safe side, below).
  ['A562', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive tucked under the desk in the studio."],
  ['A563', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco nascosto nel cassetto della scrivania."],
  ['A564', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco escondido na gaveta da mesa.'],
  ['A565', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive packed in the box and sealed with tape."],
  ['A568', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive stashed in the closet upstairs."],
  // r12, cu-developer-one's call (1): a finite-capable locative after a participle opens its complement (A569-A571; END twins F386-F388).
  ['A569', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque posé contre le mur."],
  ['A570', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco apoyado contra la pared.'],
  ['A571', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco encostado contra a parede.'],
  // r12, cu-researcher's TABLE CHANGE: (1) a participle-only form with a predicative, a time word or phrase, an adverb or a preposition
  // + bare noun (A572-A577); (2) the participle-only class completed per arm (A578-A584); (3) the coordinator class (A585-A594).
  ['A572', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive frozen solid overnight.'],
  ['A573', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk taken offline yesterday."],
  ['A574', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque mis hors service."],
  ['A575', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco roto sin remedio.'],
  ['A576', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco rotto da tempo.'],
  ['A577', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco entregue ontem.'],
  ['A578', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive gone missing in the move.'],
  ['A579', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk shrunk to half its size."],
  ['A580', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille de la clé mise de côté."],
  ['A581', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille de la carte écrite à la main."],
  ['A582', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco vuelto a montar en el taller.'],
  ['A583', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco tolto dal computer."],
  ['A584', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco entregue na portaria.'],
  ['A585', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive cleaned and later hidden in the attic.'],
  ['A586', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk labelled or else stored in the safe."],
  ['A587', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque nettoyé puis rangé dans le placard."],
  ['A588', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque étiqueté ou bien caché sous le lit."],
  ['A589', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco limpiado y luego guardado en el armario.'],
  ['A590', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco etiquetado o bien escondido bajo la cama.'],
  ['A591', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco pulito e poi nascosto in cantina."],
  ['A592', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco etichettato oppure chiuso nel cassetto.'],
  ['A593', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco limpado e em seguida guardado na gaveta.'],
  ['A594', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco etiquetado ou então escondido debaixo da cama.'],
  // r12 safe side (coordinator 18:58:54Z): cu-verifier's three colliding rows ask - after a participle-shaped second conjunct the
  // clause end is no END follower, and a place adverb of the arm's closed class after a participle-capable word continues the
  // participle phrase (A566, A567, A595); fresh twins A596-A605.
  ['A566', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive catalogued and shelved."],
  ['A567', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive travelled or posted abroad."],
  ['A595', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive shipped overseas."],
  ['A596', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive mailed and archived."],
  ['A597', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk scanned or copied.'],
  ['A598', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive moved elsewhere."],
  ['A599', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk stored offsite.'],
  ['A600', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk left in the bag kept downstairs."],
  ['A601', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque emballé et expédié."],
  ['A602', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque envoyé ailleurs."],
  ['A603', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco enviado fuera.'],
  ['A604', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco spedito altrove."],
  ['A605', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco guardado longe.'],
  // CU-1010 r13 (the SECOND PART of #1803, RULING D-137 (37) + ANSWER 2152Z: table r13 + r13a, cu-researcher's TABLE CHANGE and
  // TABLE OK, cu-developer-one's concur and conditions): (c3) any connective between participles - the arm's coordinator ('&'
  // included) alone or + its time-succession class, or that class alone, single- or multi-word, the 'after which' connectives -
  // keeps the source going; (c4) any preposition at any depth, a compound opener by shape (adverb / noun / preposition + noun +
  // the arm's linking preposition) read as one, the finite-capable locatives as a second link; (c1) the participle-only shapes per
  // arm with any follower; S3 particle + any preposition. A606-A609: cu-researcher's rows; A610: call (1), a screen-class head +
  // coordinated participles with their own complement (agreed ASK).
  ['A606', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive catalogued then wrapped in foil."],
  ['A607', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco formattato poi riposto nell'astuccio."],
  ['A608', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco dentro de la funda en el fondo del cajón del escritorio.'],
  ['A609', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco no estojo dentro da caixa no fundo do armazém.'],
  ['A610', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalla scheda numerata e sigillata in una busta."],
  // r13, the table's off-list twins: (c3) A611-A654, (c4) A655-A687.
  ['A611', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive cloned then sealed in a pouch.'],
  ['A612', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk scanned then archived."],
  ['A613', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive labelled then hidden.'],
  ['A614', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk tested then shipped abroad."],
  ['A615', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive kept in the bag then sealed with tape."],
  ['A616', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk stored in the safe and finally moved to the attic.'],
  ['A617', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive in the case labelled then locked in the safe."],
  ['A618', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk in the box under the bench repaired then wrapped in plastic.'],
  ['A619', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk scanned then labelled then stored in the safe."],
  ['A620', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive cloned and next stored in the vault.'],
  ['A621', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk copied and eventually wrapped in foil."],
  ['A622', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive repaired then later locked in the cabinet.'],
  ['A623', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk imaged and thereafter kept in the vault."],
  ['A624', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive taken apart then thrown into the bin.'],
  ['A625', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque étiqueté et enfin rangé dans le carton."],
  ['A626', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque formaté ensuite caché sous l'armoire."],
  ['A627', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque emballé puis enveloppé de papier."],
  ['A628', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque rangé dans le sac puis enfermé dans le coffre."],
  ['A629', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque dans la boîte sous l'établi emballé puis scellé."],
  ['A630', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque formaté puis étiqueté puis rangé dans l'armoire."],
  ['A631', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque formaté et par la suite rangé dans le placard."],
  ['A632', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque vendu ou encore donné à un collègue."],
  ['A633', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco formateado luego guardado en el armario.'],
  ['A634', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco copiado después envuelto en plástico.'],
  ['A635', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco etiquetado y más tarde escondido bajo la cama.'],
  ['A636', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco guardado en la caja y por último llevado al sótano.'],
  ['A637', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco en la caja bajo el banco etiquetado luego sellado con celo.'],
  ['A638', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco copiado luego etiquetado y después guardado en el armario.'],
  ['A639', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco formateado y finalmente metido en una bolsa.'],
  ['A640', 'Svuota', 'Cestino', "Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco copiato quindi chiuso nell'armadio."],
  ['A641', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco formattato e successivamente sigillato in una busta."],
  ['A642', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco lasciato nella borsa poi avvolto nella carta.'],
  ['A643', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco nella scatola sotto il banco etichettato poi chiuso con lo spago."],
  ['A644', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco copiato poi etichettato e infine nascosto in soffitta.'],
  ['A645', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dall'unità formattata e poi spedita all'estero."],
  ['A646', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dalla chiavetta numerata e sigillata in una busta.'],
  ['A647', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalla chiavetta etichettata quindi chiusa nell'armadio."],
  ['A648', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco formatado depois guardado no armário.'],
  ['A649', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco copiado então embrulhado em plástico.'],
  ['A650', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco etiquetado e mais tarde escondido no sótão.'],
  ['A651', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco guardado na caixa e por fim levado para a cave.'],
  ['A652', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco na caixa sob a bancada etiquetado depois embrulhado em papel.'],
  ['A653', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco formatado depois etiquetado e em seguida guardado no armário.'],
  ['A654', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco testado em seguida fechado no cofre.'],
  ['A655', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive inside of the case."],
  ['A656', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk in the box inside of the locker near the door.'],
  ['A657', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive in the bag under the bench inside of the shed behind the garage."],
  ['A658', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk kept in the bag inside of the case.'],
  ['A659', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive close to the boiler in the basement."],
  ['A660', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk in the crate up against the wall of the shed.'],
  ['A661', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk hidden in the attic inside of an old trunk."],
  ['A662', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco dentro de la funda.'],
  ['A663', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco en la caja dentro de la funda azul.'],
  ['A664', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco guardado en el armario dentro de una bolsa.'],
  ['A665', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco en el garaje fuera de la casa.'],
  ['A666', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco en la caja por encima del armario de la oficina.'],
  ['A667', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco dentro de la bolsa dentro de la caja en el sótano.'],
  ['A668', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco dentro do estojo.'],
  ['A669', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco na caixa dentro do armário da garagem.'],
  ['A670', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco guardado no armário dentro da caixa azul.'],
  ['A671', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco na garagem fora da casa.'],
  ['A672', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco no interior da caixa sob a bancada.'],
  ['A673', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco na caixa por trás do armário.'],
  ['A674', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco nella scatola al di sopra dell'armadio."],
  ['A675', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco nel magazzino al di là del cortile.'],
  ['A676', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco all'interno della valigetta."],
  ['A677', 'Svuota', 'Cestino', "Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco lasciato nella borsa all'interno della valigetta."],
  ['A678', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco nella busta dentro la scatola sotto il banco in fondo al magazzino."],
  ['A679', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco sullo scaffale di fronte alla porta della cantina.'],
  ['A680', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco dentro alla custodia."],
  ['A681', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque à l'intérieur du boîtier."],
  ['A682', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque rangé dans le carton hors de la maison."],
  ['A683', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque dans le sac loin de la porte du garage."],
  ['A684', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque dans le carton à l'intérieur de l'armoire au fond du garage."],
  ['A685', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque rangé dans le sac à l'intérieur du placard."],
  ['A686', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque dans la boîte en dessous de l'établi."],
  ['A687', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque hors du boîtier."],
  // r13, cu-developer-one's Basis 2 rows (A688-A691 c1, A698 / A699 S3, A704-A707 c4, A714 / A715 c3) and fresh twins.
  ['A688', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque perdu la semaine dernière."],
  ['A689', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque rendu illisible."],
  ['A690', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille de la clé prise hier au bureau."],
  ['A691', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco spento ieri sera."],
  ['A692', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque vendu hier soir."],
  ['A693', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille de la clé remise hier à un collègue."],
  ['A694', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque garni de mousse."],
  ['A695', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco dipinto ieri mattina.'],
  ['A696', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco infranto la settimana scorsa."],
  ['A697', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque devenu illisible."],
  ['A698', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive handed in at the help counter."],
  ['A699', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive tucked away behind the books."],
  ['A700', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk dropped off at the repair shop.'],
  ['A701', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive put away beneath the stairs."],
  ['A702', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk pushed back behind the cabinet.'],
  ['A703', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive handed over at the front counter."],
  ['A704', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive kept in the drawer close to the sink."],
  ['A705', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque rangé dans le carton entre les classeurs."],
  ['A706', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque déplacé hors de la fenêtre du Finder."],
  ['A707', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco arrastado para fora da área de trabalho.'],
  ['A708', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk stored in the safe close to the boiler.'],
  ['A709', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque posé sur l'étagère entre les classeurs."],
  ['A710', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque caché dans le carton derrière les livres."],
  ['A711', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco empurrado para fora do armário.'],
  ['A712', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco llevado fuera de la oficina.'],
  ['A713', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque emporté hors de l'atelier."],
  ['A714', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive inventoried & boxed."],
  ['A715', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque peint et ensuite verni."],
  ['A716', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk kept in the bag & sealed with tape.'],
  ['A717', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque étiqueté & rangé dans le carton."],
  ['A718', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque verni puis rangé dans le carton."],
  ['A719', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque formaté et ensuite garni de mousse."],
  // r13, call (2) agreed: contre / contra as a second link ask by class with 'entre' (A720-A722); A723 was F386.
  ['A720', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque caché dans le tiroir contre la paroi."],
  ['A721', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco guardado en la caja contra la pared.'],
  ['A722', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco guardado no armário contra a parede.'],
  ['A723', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque rangé dans le tiroir contre les attaques du réseau."],
  // r13a, cu-developer-one's conditions: (1) the time-succession class per arm (A724-A733), cu-researcher's TABLE CHANGE 1 ('after
  // which' connectives, multi-word members bare: A734-A743); (2) the participle-only shapes per arm with a time or predicative
  // follower (A744-A766); (3) compound openers once after the head and once as a second link (A767-A796); TABLE CHANGE 2 by shape
  // off the listed members (A797-A806).
  ['A724', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive labelled and shortly after sealed in a pouch."],
  ['A725', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk cloned and in turn stored in the vault.'],
  ['A726', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque étiqueté et aussitôt rangé dans le carton."],
  ['A727', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque formaté et peu après caché sous l'armoire."],
  ['A728', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco etiquetado y a continuación guardado en el armario.'],
  ['A729', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco formateado y acto seguido metido en una bolsa.'],
  ['A730', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco copiato e in seguito chiuso nell'armadio."],
  ['A731', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco formattato e subito dopo sigillato in una busta.'],
  ['A732', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco etiquetado e a seguir guardado no armário.'],
  ['A733', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco formatado e logo depois fechado no cofre.'],
  ['A734', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive cloned and after that stored in the vault."],
  ['A735', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque formaté et après cela rangé dans le placard."],
  ['A736', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco copiado y tras eso guardado en el armario.'],
  ['A737', 'Svuota', 'Cestino', "Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco formattato e dopo di che chiuso nell'armadio."],
  ['A738', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco copiado e depois disso guardado no armário.'],
  ['A739', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco etiquetado acto seguido guardado en el armario.'],
  ['A740', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco copiato subito dopo chiuso nell'armadio."],
  ['A741', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco testado logo depois fechado no cofre.'],
  ['A742', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque étiqueté aussitôt après rangé dans le carton."],
  ['A743', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive labelled shortly afterwards sealed in a pouch."],
  ['A744', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque ouvert hier soir."],
  ['A745', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque couvert la semaine dernière."],
  ['A746', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque pris hier matin."],
  ['A747', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque acquis la semaine dernière."],
  ['A748', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du boîtier clos hier soir."],
  ['A749', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque reçu hier matin."],
  ['A750', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque vu la semaine dernière."],
  ['A751', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque revenu intact."],
  ['A752', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco nascosto ieri sera."],
  ['A753', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco chiuso la settimana scorsa.'],
  ['A754', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco messo ieri mattina."],
  ['A755', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco rotto ieri sera.'],
  ['A756', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco aperto stamattina."],
  ['A757', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco tolto ieri sera.'],
  ['A758', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco reso illeggibile."],
  ['A759', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco abierto ayer por la tarde.'],
  ['A760', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco roto la semana pasada.'],
  ['A761', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco vuelto inservible.'],
  ['A762', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco escrito anoche.'],
  ['A763', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco aberto ontem à noite.'],
  ['A764', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco coberto na semana passada.'],
  ['A765', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco entregue ontem.'],
  ['A766', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco aceso a noite toda.'],
  ['A767', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive on top of the safe."],
  ['A768', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk in the box on top of the safe.'],
  ['A769', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive in front of the boiler."],
  ['A770', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk in the bag in front of the boiler.'],
  ['A771', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive outside of the shed."],
  ['A772', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk in the box outside of the shed.'],
  ['A773', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque à côté du portail."],
  ['A774', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque dans la boîte à côté du portail."],
  ['A775', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque près du portail."],
  ['A776', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque dans le sac près du portail."],
  ['A777', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque au fond du placard."],
  ['A778', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque dans la boîte au fond du placard."],
  ['A779', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco al lado de la impresora.'],
  ['A780', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco en la caja al lado de la impresora.'],
  ['A781', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco cerca de la puerta.'],
  ['A782', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco en la bolsa cerca de la puerta.'],
  ['A783', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco debajo de la cama.'],
  ['A784', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco en la caja debajo de la cama.'],
  ['A785', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco accanto alla porta."],
  ['A786', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco nella scatola accanto alla porta.'],
  ['A787', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco vicino alla stufa."],
  ['A788', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco nella borsa vicino alla stufa.'],
  ['A789', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco in fondo all'armadio."],
  ['A790', 'Svuota', 'Cestino', "Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco nella scatola in fondo all'armadio."],
  ['A791', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco ao lado da impressora.'],
  ['A792', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco na caixa ao lado da impressora.'],
  ['A793', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco perto da porta.'],
  ['A794', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco na bolsa perto da porta.'],
  ['A795', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco em cima do armário.'],
  ['A796', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco na caixa em cima do armário.'],
  ['A797', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco en medio de los cables.'],
  ['A798', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque au milieu des câbles."],
  ['A799', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco in mezzo ai cavi."],
  ['A800', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco no meio dos cabos.'],
  ['A801', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive in the middle of the cables."],
  ['A802', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco en la caja fuera del armario.'],
  ['A803', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco dentro de uma caixa.'],
  ['A804', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque loin de la porte."],
  ['A805', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco lontano dalla stufa.'],
  ['A806', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk adjacent to the boiler in the basement.'],
  // CU-1010 cut (cut table r14), the near shapes that keep the ask: a time-succession link + a participle with its own complement
  // or at the clause end, a homograph with no object of its own (A807-A814); a place adverb + the clause end (A815-A819); a
  // locative chain + the clause end (A820-A822); a participle-only form + a time adverbial, the call 4 twins (A823-A829).
  ['A807', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk stowed in the toolbox and soon sealed in a pouch."],
  ['A808', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk stowed in the toolbox and soon kept in the safe.'],
  ['A809', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk stowed in the toolbox and soon stored."],
  ['A810', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco arrumado na caixa e imediatamente guardado no armário.'],
  ['A811', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco particionado e no fim fechado no cofre.'],
  ['A812', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco etiquetado y pronto guardado en el armario.'],
  ['A813', 'Svuota', 'Cestino', "Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco copiato e presto chiuso nell'armadio."],
  ['A814', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque étiqueté et bientôt rangé dans le placard."],
  ['A815', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque rangé là-bas."],
  ['A816', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco almacenado arriba.'],
  ['A817', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco riposto laggiù.'],
  ['A818', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco largado acolá.'],
  ['A819', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco largado lá fora.'],
  ['A820', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira da placa no saco em cima do micro-ondas.'],
  ['A821', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco en la bolsa debajo de la mesa.'],
  ['A822', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco nella borsa in cima all'armadio."],
  ['A823', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco puesto ayer por la tarde.'],
  ['A824', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco aberto ontem à tarde.'],
  ['A825', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco chiuso ieri mattina."],
  ['A826', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque pris hier soir."],
  ['A827', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk hidden last night.'],
  ['A828', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco posto ontem à tarde.'],
  ['A829', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco vuelto ayer por la tarde.'],
  // cut (2) completed: a locative phrase is never a link - a coordinator + a locative + a finite form keeps its reading (A830, A831);
  // a time-succession link with a determiner + a participle keeps its reading at 8e6bcc3bc, an ask (A832-A837).
  ['A830', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk stowed in the toolbox and in the drawer lost its data.'],
  ['A831', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque formaté et dans le tiroir a perdu ses données."],
  ['A832', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque formaté et à la fin rangé dans le placard."],
  ['A833', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk stowed in the toolbox and at the end sealed in a pouch."],
  ['A834', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco etiquetado y a la postre guardado en el armario.'],
  ['A835', 'Svuota', 'Cestino', "Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco copiato e alla lunga chiuso nell'armadio."],
  ['A836', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco particionado e ao fim fechado no cofre.'],
  ['A837', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque étiqueté et au bout du compte rangé dans le carton."],
]

const FREE_1010 = [
  // F (free on main and after): screen places with modifiers or holding a storage noun, container heads, a non-removal verb,
  // a negated / past / conditional form, an object that is not the Trash.
  ['F131', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the left sidebar."],
  ['F132', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille de la barre latérale gauche."],
  ['F133', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera de la barra lateral izquierda.'],
  ['F134', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the Finder window of your Mac."],
  ['F135', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille de la fenêtre du disque interne."],
  ['F136', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk icon."],
  ['F137', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash icon from the internal disk."],
  ['F138', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire l'icône de la corbeille du disque interne."],
  ['F139', 'Empty', 'Trash', "It won't be you who stops it, but the service that opens the Trash from the internal disk."],
  ['F140', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui ouvre la corbeille du disque interne."],
  ['F141', 'Empty', 'Trash', "It won't be you who stops it, but the service that never removes the Trash from the internal disk."],
  ['F142', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui ne retire jamais la corbeille du disque interne."],
  ['F143', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que nunca retira a lixeira do disco interno.'],
  ['F144', 'Empty', 'Trash', "It won't be you who stops it, but the service that removed the Trash from the internal disk."],
  ['F145', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui a retiré la corbeille du disque interne."],
  ['F146', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quitó la papelera del disco interno.'],
  ['F147', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuoverebbe il cestino dal disco interno."],
  ['F148', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes old logs from the internal disk."],
  // I1 (was F149, the concur's condition (a)): free because objectAsks frees any negator in the object, though by sense the
  // Trash is still removed - main's reading kept, a pre-existing residual filed apart, not a ruled lift.
  ['I1', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk that nobody uses."],
  // r2: condition (b) - S3 reads only to its clause end, so a second clause after it is not part of the source (F160); Q31's
  // screen twin (F161); the NP's own predicate after a modified source ((d''), F162 / F163).
  ['F160', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk that holds your photos, and it runs every night."],
  ['F161', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash on the left sidebar."],
  ['F162', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the internal disk runs every night.'],
  ['F163', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco externo funciona cada noche.'],
  // r2 follow-up: the NP's own main predicate decides (CU-951's rule); main frees each bare-source twin, so the modified source
  // stays free - a predicate after an S3 relative / participle (F164-F168), an en past (F169), a Romance verb with no complement
  // ending the clause (F170-F173).
  ['F164', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk that holds your photos runs every night."],
  ['F165', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco que guarda tus fotos funciona cada noche.'],
  ['F166', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco conectado ao seu Mac roda toda noite.'],
  ['F167', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco che contiene le foto gira ogni notte."],
  ['F168', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque branché sur votre Mac tourne chaque nuit."],
  ['F169', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the internal disk stopped at noon."],
  ['F170', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco externo funciona.'],
  ['F171', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco externo funciona.'],
  ['F172', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco esterno funziona."],
  ['F173', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque interne fonctionne."],
  // r3 (the researcher's TABLE CHANGE (1)): the own-predicate guard is a class - after the modified source, or after S3's verb
  // or participle and its own complement, any continuation main's closed tail does not accept (an unlisted predicate: crashes,
  // is slow, will restart, se bloquea, plante, si blocca, trava) keeps main's answer; each bare twin is free on main.
  ['F174', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the internal disk crashes every night.'],
  ['F175', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk attached to this Mac is slow.'],
  ['F176', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the external disk will restart tonight.'],
  ['F177', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco que guarda tus fotos se bloquea cada noche.'],
  ['F178', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque qui contient vos photos plante chaque nuit."],
  ['F179', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco collegato al Mac si blocca ogni notte.'],
  ['F180', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco que guarda suas fotos trava toda noite.'],
  // r4 (the researcher's call (c) on r3's OPEN over-asks): fr reads shape first - an ending a finite present form may have ends the
  // noun phrase as its own verb, and only the storage location / kind class keeps an -e word in the ambiguous slot; en irregular
  // past and past-participle forms are a closed class that ends it as an -ed form does. Each is free on main, and its lead with
  // the bare source alone asks there: the three OPEN twins (F181-F183), the researcher's fresh twins after a bare and a modified
  // source (F184-F187), the policy owner's bare irregular forms (F188 / F189), a fr -t form and an en past after S3 (F190 / F191).
  ['F181', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque fonctionne."],
  ['F182', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque dur plante."],
  ['F183', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk ran at noon.'],
  ['F184', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque tourne."],
  ['F185', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque externe redémarre."],
  ['F186', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk froze at noon.'],
  ['F187', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the internal disk broke last night.'],
  ['F188', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk broke.'],
  ['F189', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive hid at noon.'],
  ['F190', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque ralentit."],
  ['F191', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk attached to this Mac froze at noon.'],
  // r4 residual, main's reading kept (free on main and after): an -e adjective off the storage class (I2, the call's residual
  // as on main).
  ['I2', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque rapide."],
  // r5 (the researcher's calls 1 and 2 on r4), each free on main with its bare-source lead asking there: the -éer family's -ée
  // forms end the noun phrase (the call's 'crée' and one off-list member, 'supplée'); -ent ends it after a plural agent (the
  // call's row and one off-list member, a plural determiner and another -ent verb).
  ['F192', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque crée."],
  ['F193', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque supplée."],
  ['F194', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais les services qui retirent la corbeille du disque fonctionnent."],
  ['F195', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais ces outils qui suppriment la corbeille du disque plantent."],
  // r6 (call (a)) guards, free on main and after: a negated adverbial (objectAsks frees any negator in the object's tail) and a
  // screen place inside the phrase (guard (3) is read first).
  ['F196', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash at no time.'],
  ['F197', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille à aucun moment."],
  ['F198', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille dans la même fenêtre."],
  // r6 (the policy owner's condition on call (a)): the negated-adverbial guard is a class per arm - an adverbial phrase headed or
  // determined by a negative word of the arm keeps main's answer (free): the condition's five twins (F199-F203), and one off-list
  // member per arm of the negative words besides the negators (F204-F207: es / pt / it 'alguno' / 'algum' / 'alcuno' after the
  // noun, en 'nowhere').
  ['F199', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash in no way.'],
  ['F200', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille en aucun cas."],
  ['F201', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino in nessun modo.'],
  ['F202', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera en ningún caso.'],
  ['F203', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira de modo nenhum.'],
  ['F204', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera de modo alguno.'],
  ['F205', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira de forma alguma.'],
  ['F206', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino in modo alcuno.'],
  ['F207', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash in the same way nowhere else.'],
  // r7 guards, free on main and after: a non-removal act, a negated adverbial, a screen place, the Trash icon, the NP's own
  // predicate after the modifier ('du disque externe plante chaque nuit').
  ['F208', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui ouvre la corbeille du disque secondaire chaque nuit."],
  ['F209', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque externe à aucun moment."],
  ['F210', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque externe dans la même fenêtre."],
  ['F211', 'Empty', 'Trash', "It won't be you who stops it, but the service that opens the Trash from the internal disk every night."],
  ['F212', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the internal disk at no time."],
  ['F213', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash icon from the internal disk every night."],
  ['F214', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire l'icône de la corbeille du disque externe chaque nuit."],
  ['F215', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque externe plante chaque nuit."],
  // r8 guards, free on main and after: the NP's own past after a genitive's noun phrase (F216); a negated adverbial after a
  // modified source (F217 / F218).
  ['F216', 'Empty', 'Trash', "Nobody will stop it, but rather the tool that removes the Trash from my neighbour's drive broke last week."],
  ['F217', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque externe en aucun cas."],
  ['F218', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the external disk in no way."],
  // r8, the policy owner's concur condition: the es / it / pt guards after a modified source - a negated adverbial (F219-F221),
  // a screen place (F222-F224), the NP's own predicate after a participle source (F225).
  ['F219', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco externo en ningún momento.'],
  ['F220', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco esterno in nessun momento."],
  ['F221', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco externo em nenhum momento.'],
  ['F222', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco externo en la misma ventana.'],
  ['F223', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco esterno nella stessa finestra."],
  ['F224', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco externo na mesma janela.'],
  ['F225', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco conectado a tu Mac se bloquea cada noche.'],
  // r8, the researcher's call (i): a screen head stays free, whatever post-modifier follows it (F226 / F227).
  ['F226', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the sidebar shown on your Mac."],
  ['F227', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the Dock icon kept for your drive."],
  // CU-1010 r9 (D-137 (23)): in every source shape the source phrase ends before the noun phrase's own main predicate, whatever its
  // tense or form - past (regular, en irregular, fr passé simple, it passato remoto), present, synthetic or periphrastic future,
  // perfect, progressive, passive, with an adverbial or an object - per arm: the clause's act is that predicate (F228-F262).
  ['F228', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive found in the attic crashed.'],
  ['F229', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive found in the attic crashes every week.'],
  ['F230', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive found in the attic will crash.'],
  ['F231', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive found in the attic has crashed.'],
  ['F232', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive found in the attic broke.'],
  ['F233', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive found in the attic quietly crashed last night.'],
  ['F234', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk kept in your drawer failed.'],
  ['F235', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive hidden in the closet lost all its files.'],
  ['F236', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk attached to your Mac crashed.'],
  ['F237', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk attached to your Mac has stopped working.'],
  ['F238', 'Empty', 'Trash', "Nobody will stop it, but rather the tool that removes the Trash from the company's shared server crashed."],
  ['F239', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk that you bought crashed.'],
  ['F240', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive left on your desk is failing."],
  ['F241', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk shown in the sidebar will be replaced."],
  ['F242', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque trouvé dans le grenier a planté."],
  ['F243', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque trouvé dans le grenier plante."],
  ['F244', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque trouvé dans le grenier plantera."],
  ['F245', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque branché sur votre Mac est tombé en panne."],
  ['F246', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque rangé dans le tiroir tomba en panne."],
  ['F247', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque externe de votre frère a planté hier."],
  ['F248', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco encontrado en el desván falló.'],
  ['F249', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco encontrado en el desván falla.'],
  ['F250', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco encontrado en el desván fallará.'],
  ['F251', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco conectado a tu Mac ha fallado.'],
  ['F252', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco guardado en el cajón se averió.'],
  ['F253', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco trovato in soffitta si è bloccato."],
  ['F254', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco trovato in soffitta si blocca."],
  ['F255', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco trovato in soffitta si bloccherà."],
  ['F256', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco collegato al tuo Mac ha smesso di funzionare."],
  ['F257', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco lasciato sulla scrivania cadde."],
  ['F258', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco encontrado no sótão falhou.'],
  ['F259', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco encontrado no sótão falha.'],
  ['F260', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco encontrado no sótão falhará.'],
  ['F261', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco ligado ao seu Mac tem falhado.'],
  ['F262', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco guardado na gaveta parou.'],
  // r9a: past-only and -ed forms after a complement whose last word is a homograph (F263) or a screen-shaped noun (F264), and the
  // fr present before a frequency adverbial (F265) end the source.
  ['F263', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive found in your backup set crashed.'],
  ['F264', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive left on your desk stopped.'],
  ['F265', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque trouvé dans le grenier plante chaque nuit."],
  // r9a, main's reading kept (free on main and after): an -s word after an adjective-shaped word in a participle's own complement
  // ends the noun phrase as present -s does (I4).
  ['I4', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive kept in the plastic boxes every night.'],
  // CU-1010 r10, the cut (D-137 (25)): after a participle source with its own complement, a finite form carrying its own gerund,
  // object or complement (past, present -s, future, perfect) is the noun phrase's own predicate and ends the source (F270-F280).
  ['F270', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk left in the bag stopped working.'],
  ['F271', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive found in the attic started making noise.'],
  ['F272', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk kept in your drawer needs a new cable.'],
  ['F273', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive hidden in the closet broke its connector.'],
  ['F274', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk attached to your Mac kept failing every night.'],
  ['F275', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk shown in the sidebar will need repairs.'],
  ['F276', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive left on your desk has stopped responding.'],
  ['F277', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque laissé dans le sac a cessé de fonctionner."],
  ['F278', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco dejado en la bolsa dejó de funcionar.'],
  ['F279', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco lasciato nella borsa ha smesso di funzionare."],
  ['F280', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco deixado na bolsa parou de funcionar.'],
  // r10a: the same cut with the finite form's own particle or one closing word (en, F281-F283) and the Romance finite forms
  // without auxiliary (fr imperfect / passé simple, it passato remoto / pronominal imperfect: F284-F287, free at 31205446c already).
  ['F281', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive found in the attic gave up.'],
  ['F282', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive found in the attic broke down.'],
  ['F283', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk left in the bag went offline.'],
  ['F284', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque laissé dans le sac tombait en panne chaque nuit."],
  ['F285', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque laissé dans le sac tomba en panne."],
  ['F286', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco lasciato nella borsa smise di funzionare."],
  ['F287', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco lasciato nella borsa si bloccava ogni notte."],
  // CU-1010 r11 (marker table r11, D-137 (29)): at point P, right after a participle's complete own complement, any word of the arm's
  // finite shape - a homograph of the past and the participle included, read by its follower, never off a word list (D-119) - is
  // the noun phrase's own predicate when its own object, a particle (then the end, an object, a time word or an adverb), a source
  // particle, a predicative complement, a gerund or 'to' + verb, a time adverbial, an -ly adverb or the clause end follows: the
  // source ends there and main's reading stands. F288-F303: the verifier's over-asks at the closed cut (Y1, Y6, Z2, Z3, Z5, Z8-Z10,
  // Z13, Z14, W1-W3, W5, W6, W10).
  ['F288', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive stored in the basement quit last week.'],
  ['F289', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk left in the car shut down.'],
  ['F290', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive stored in the basement quit.'],
  ['F291', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive stored in the basement quit working.'],
  ['F292', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk left in the car set off the alarm.'],
  ['F293', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk left in the car cut out.'],
  ['F294', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk left in the car put out smoke.'],
  ['F295', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk left in the car shut down last night.'],
  ['F296', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive found in the attic quit yesterday.'],
  ['F297', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk left in the car shut down completely.'],
  ['F298', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk left in the bag quit working."],
  ['F299', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk left in the bag set off the alarm."],
  ['F300', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk left in the bag shut down."],
  ['F301', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk left in the bag lost power.'],
  ['F302', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk left in the bag made noise.'],
  ['F303', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk left in the bag split in two.'],
  // F304-F325: the verifier's free twins (Y2-Y5, Y7-Y13, Z1, Z4, Z6, Z7, Z11, Z12, Z15, W4, W7-W9).
  ['F304', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk placed in the cabinet crashed again.'],
  ['F305', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive bought in Tokyo runs too slowly.'],
  ['F306', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive mounted on the server will fail soon.'],
  ['F307', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk plugged into the dock has lost its label.'],
  ['F308', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive found in the garage burned out.'],
  ['F309', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk stored in the basement failed yesterday.'],
  ['F310', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk kept in the drawer wrote nothing.'],
  ['F311', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque oublié dans la voiture a planté hier."],
  ['F312', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco guardado en el cajón se rompió.'],
  ['F313', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco dimenticato in macchina si è guastato."],
  ['F314', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco esquecido no carro quebrou.'],
  ['F315', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive stored in the basement failed last week.'],
  ['F316', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk left in the car shut off.'],
  ['F317', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk left in the car hit a snag.'],
  ['F318', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk left in the car broke down last week.'],
  ['F319', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk left in the car read nothing.'],
  ['F320', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive found in the attic spread the virus.'],
  ['F321', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk left in the car stopped last week.'],
  ['F322', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk left in the bag sent an error.'],
  ['F323', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk left in the bag began failing.'],
  ['F324', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk left in the bag took ages.'],
  ['F325', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk left in the bag let us down.'],
  // F326-F341: a homograph's gerund or object (en), the Romance finite forms by class - an agreeing post-noun word with its bare
  // object ('hizo ruido', 'fece rumore', 'fez barulho') included - and predicative, particle and time followers.
  ['F326', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk stored in the basement kept beeping.'],
  ['F327', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive stored in the basement left traces.'],
  ['F328', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque oublié dans la voiture fait du bruit."],
  ['F329', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque oublié dans la voiture prit feu hier soir."],
  ['F330', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco olvidado en el coche hizo ruido.'],
  ['F331', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco olvidado en el coche se partió en dos.'],
  ['F332', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco dimenticato in macchina fece rumore."],
  ['F333', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco dimenticato in macchina perse i dati."],
  ['F334', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco esquecido no carro fez barulho.'],
  ['F335', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco esquecido no carro deu erro ontem.'],
  ['F336', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk left in the bag reported errors.'],
  ['F337', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive found in the attic felt hot.'],
  ['F338', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive found in the attic got stuck.'],
  ['F339', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive stored in the basement shut down at midnight.'],
  ['F340', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk left in the old bag lost power.'],
  ['F341', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk left in the bag spun down.'],
  // r11, main's reading kept (free on main and after; disclosed residuals 1-4): I9 (was A418) a noun-capable homograph at the clause
  // end, I6 a past form + bare noun after a short word, I7 an agreeing adjective pair (es), I8 pt r9's -eu reading.
  ['I9', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive found in your backup set."],
  ['I6', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk kept in the old locked cabinet."],
  ['I7', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco olvidado en el coche rojo oscuro.'],
  ['I8', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco esquecido no carro europeu.'],
  // r11: past the cut's one-word limit, the old bag's own gerund ends the source (relabelled free by table r11; was A432).
  ['F366', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk left in the old bag stopped working.'],
  // r11, cu-researcher's TABLE OK condition: an irregular past off any list, by class and follower (F342, F343).
  ['F342', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk kept in the shed wore out quickly.'],
  ['F343', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive stored on the cart slid off the table."],
  // r11, cu-developer-one's concur condition: each homograph's END row in the frame its tabled rows lacked (en F344-F352; fr fait /
  // produit / dit F353-F357; it perse / prese F358-F360; es hizo / puso F361-F363; pt fez / deu F364-F365).
  ['F344', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive stored in the basement lost all its data."],
  ['F345', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk left in the car cut out last night."],
  ['F346', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk left in the car put out smoke."],
  ['F347', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk left in the bag split in two."],
  ['F348', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive found in the attic made a loud noise."],
  ['F349', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive stored in the basement left traces."],
  ['F350', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk stored in the basement kept beeping."],
  ['F351', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive found in the attic got stuck."],
  ['F352', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk left in the bag spun down yesterday."],
  ['F353', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque laissé dans le sac fait du bruit chaque nuit."],
  ['F354', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque oublié dans la voiture produit des erreurs."],
  ['F355', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque laissé dans le sac produit un bruit étrange."],
  ['F356', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque oublié dans la voiture dit que le volume est plein."],
  ['F357', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque laissé dans le sac dit adieu à ses données."],
  ['F358', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco lasciato nella borsa perse i dati.'],
  ['F359', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco dimenticato in macchina prese fuoco."],
  ['F360', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco lasciato nella borsa prese fuoco ieri sera.'],
  ['F361', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco guardado en el cajón hizo ruido toda la noche.'],
  ['F362', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco olvidado en el coche puso fin a la copia.'],
  ['F363', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco guardado en el cajón puso fin a la copia.'],
  ['F364', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco guardado na gaveta fez barulho a noite toda.'],
  ['F365', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco guardado na gaveta deu erro.'],
  // CU-1010 r12: near twins that stay as main - a finite shape with an END follower after a locative chain, a c1 particle or a
  // second object, coordinated finite predicates, a screen place as the removal's own source (F367-F385); cu-developer-one's call (1)
  // det-object END twins of the finite-capable locatives (F387 / F388; F386 is A723 since r13's call (2)).
  ['F367', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk in the tin under the bench beside the gate failed last night.'],
  ['F368', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk in the tin under the bench beside the gate lost power.'],
  ['F369', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive overheated and shut down last night.'],
  ['F370', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk written over crashed.'],
  ['F371', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive torn apart lost all its data."],
  ['F372', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque dans la boîte sous l'établi près du portail est tombé en panne hier soir."],
  ['F373', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque tomba et se cassa."],
  ['F374', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco en la caja bajo el banco junto a la puerta falló anoche.'],
  ['F375', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco falló y se apagó.'],
  ['F376', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco nella valigetta sopra l'armadio del corridoio si è bloccato."],
  ['F377', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco cadde e si ruppe.'],
  ['F378', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco na caixa sob a bancada perto do portão travou ontem.'],
  ['F379', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco falhou e desligou.'],
  ['F380', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive given a new label crashed.'],
  ['F381', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk handed over to IT crashed last night.'],
  ['F382', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque éteint les voyants chaque nuit."],
  ['F383', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the desktop of the old drive."],
  ['F384', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk crashed and lost all its data."],
  ['F385', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive torn apart in the move broke down.'],
  ['F387', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco guardado en el cajón frena los procesos.'],
  ['F388', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco guardado na gaveta trava os processos.'],
  // r12 safe side: a time or frequency adverb, a real END follower after a second conjunct and a past-only form + place adverb
  // stay END (F389-F393).
  ['F389', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive failed today."],
  ['F390', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive crashed and burned last night.'],
  ['F391', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk overheated and stopped working."],
  ['F392', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive went abroad.'],
  ['F393', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk left in the bag broke again."],
  // CU-1010 r13: near twins that stay as main - (c3) a finite second conjunct, a connective with no second conjunct (F394-F405);
  // (c4) a finite shape with an END follower after a compound chain, a preposition opening a time adverbial after a finite shape
  // (F406-F418); Basis 1 (cu-developer-one's NOT OK): a finite second conjunct in any tense with its own object or complement, or
  // at the clause end, is its own predicate (F419-F421 its rows, F422 / F423 its en / fr twins, F424-F434 fresh).
  ['F394', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive catalogued then crashed last night.'],
  ['F395', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk crashed afterwards."],
  ['F396', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk formatted and finally lost all its data.'],
  ['F397', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive labelled then broke again."],
  ['F398', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque planta ensuite."],
  ['F399', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque tomba et enfin se cassa."],
  ['F400', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco falló después.'],
  ['F401', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco falló y por último se apagó.'],
  ['F402', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco si è guastato poco dopo.'],
  ['F403', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco cadde quindi si ruppe."],
  ['F404', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco travou depois.'],
  ['F405', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco falhou e por fim desligou.'],
  ['F406', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk inside of the case crashed last night.'],
  ['F407', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk kept in the bag failed inside of a week."],
  ['F408', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the drive stored in the safe crashed during the night.'],
  ['F409', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco dentro de la funda falló anoche.'],
  ['F410', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco guardado en la caja falló dentro de una hora.'],
  ['F411', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco guardado en la caja falló durante la noche.'],
  ['F412', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco dentro da caixa travou ontem.'],
  ['F413', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco guardado na caixa falhou dentro de uma hora.'],
  ['F414', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco all'interno della valigetta si è bloccato."],
  ['F415', 'Svuota', 'Cestino', "Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco nella scatola al di sopra dell'armadio si è guastato ieri."],
  ['F416', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque à l'intérieur du boîtier est tombé en panne hier soir."],
  ['F417', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque rangé dans le carton planta pendant la nuit."],
  ['F418', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque hors du boîtier tomba en panne."],
  ['F419', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco calentado y luego perdió los datos.'],
  ['F420', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco surriscaldato e poi smise di rispondere."],
  ['F421', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco aquecido e depois perdeu os dados.'],
  ['F422', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive overheated and then lost its partition table."],
  ['F423', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque rangé dans le tiroir puis perdit ses données."],
  ['F424', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive kept in the bag and then lost its data."],
  ['F425', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque rangé dans le tiroir et ensuite perdit ses données."],
  ['F426', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco guardado en la caja y después perdió los datos.'],
  ['F427', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco calentado luego perdió los datos.'],
  ['F428', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco calentado y luego pierde los datos.'],
  ['F429', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco lasciato nella borsa e poi perse i dati.'],
  ['F430', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco surriscaldato e quindi ha smesso di rispondere."],
  ['F431', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco guardado na caixa e depois perdeu os dados.'],
  ['F432', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco aquecido e em seguida parou de responder.'],
  ['F433', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk stored in the safe and then stopped responding.'],
  ['F434', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco calentado y luego se apagó.'],
  // r13a: the time-succession class before a finite form with its object (F435-F444); a homograph keeps the follower test (F445);
  // Basis 1 modal and passive second conjuncts (F446-F451).
  ['F435', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive labelled and shortly after lost its data."],
  ['F436', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk cloned and in turn lost its partition table.'],
  ['F437', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque rangé dans le tiroir et aussitôt perdit ses données."],
  ['F438', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque chauffé et peu après perdit ses données."],
  ['F439', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco calentado y a continuación perdió los datos.'],
  ['F440', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco guardado en la caja y acto seguido perdió la partición.'],
  ['F441', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco surriscaldato e in seguito perse i dati."],
  ['F442', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco lasciato nella borsa e subito dopo smise di rispondere.'],
  ['F443', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco aquecido e a seguir perdeu os dados.'],
  ['F444', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco guardado na caixa e logo depois parou de responder.'],
  ['F445', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque peint les murs chaque soir."],
  ['F446', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco calentado y luego pudo perder los datos.'],
  ['F447', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco surriscaldato e poi è stato spostato in cantina.'],
  ['F448', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the drive overheated and then could lose its data."],
  ['F449', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque chauffé et ensuite a été déplacé à la cave."],
  ['F450', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco aquecido e depois foi levado para a cave.'],
  ['F451', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco guardado en la caja y después fue llevado al sótano.'],
  // r13 fix (an r13-made over-ask, free on main and at 793a8ffcd): after a participle + a place adverb the source noun phrase is
  // complete, and a finite shape - a clitic and an auxiliary, an auxiliary, or a finite verb with an END follower - is its own
  // predicate (F452; F453-F460 its twins per arm, with a clitic or auxiliary form and a plain finite verb; F461-F464 a place adverb
  // of the arm's class before an auxiliary in en / fr / es / pt).
  ['F452', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco riposto altrove si è bloccato."],
  ['F453', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk stored elsewhere has crashed."],
  ['F454', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk stored elsewhere crashed."],
  ['F455', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque rangé ailleurs s'est arrêté."],
  ['F456', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque rangé ailleurs plante."],
  ['F457', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco guardado en otra parte se ha colgado.'],
  ['F458', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco guardado en otra parte falló.'],
  ['F459', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco guardado noutro lugar travou.'],
  ['F460', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco guardado noutro lugar se desligou.'],
  ['F461', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk stored elsewhere has gone offline."],
  ['F462', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque rangé ailleurs a planté."],
  ['F463', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco guardado lejos se ha colgado.'],
  ['F464', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco guardado longe tem falhado.'],
  // CU-1010 cut of the second part (RULING D-137 (43), cut table r14: free on main, asking at 8e6bcc3bc, ask -> free only), each
  // shape by sense in every arm: (1) a locative chain of any depth, compound openers included, closed by the noun phrase's own
  // finite predicate of the irregular or imperfect class (F465-F483); (2) a participle + a coordinator and a time-succession
  // adverbial off the r13a list + a finite form with its own object or complement, compound perfects included (F484-F503);
  // (3) a participle + a place adverb of the complete class, multi-word ones included, + the noun phrase's own auxiliary, modal,
  // finite verb or finite passive (F504-F531); (4, call 4 agreed) a finite-capable homograph participle + a time adverbial
  // (F532-F541). The rows already free at 8e6bcc3bc pin the shape in the arms where it was read.
  ['F465', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira da placa no saco em cima do micro-ondas deu erro ontem.'],
  ['F466', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco na caixa em cima do armário fez barulho ontem.'],
  ['F467', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco na caixa perto da porta veio com defeito.'],
  ['F468', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco na caixa em cima do armário disse adeus aos dados.'],
  ['F469', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco em cima do micro-ondas deu erro.'],
  ['F470', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco no saco debaixo da mesa trouxe problemas.'],
  ['F471', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco en la bolsa debajo de la mesa hizo ruido anoche.'],
  ['F472', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco en la caja encima del armario vino sin datos.'],
  ['F473', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco en la caja al lado de la impresora dijo adiós a los datos.'],
  ['F474', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco en la bolsa cerca de la puerta fallaba sin parar.'],
  ['F475', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco nella scatola sopra all'armadio diede un errore ieri."],
  ['F476', 'Svuota', 'Cestino', "Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco nella borsa in cima all'armadio fece rumore ieri sera."],
  ['F477', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco nella scatola accanto alla stampante mise in pausa il sistema."],
  ['F478', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque dans la boîte au-dessus de l'armoire fit du bruit hier soir."],
  ['F479', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque dans le sac à côté de l'imprimante mit le système en pause."],
  ['F480', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque dans le carton au fond du placard prit feu."],
  ['F481', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk in the box on top of the microwave gave an error yesterday."],
  ['F482', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk in the bag on top of the safe made a noise last night.'],
  ['F483', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk in the case in front of the boiler caught fire.'],
  ['F484', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk stowed in the toolbox and soon gave off a burning smell."],
  ['F485', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk stored in the safe and at once threw an error."],
  ['F486', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk kept in the bag and instantly caught a virus."],
  ['F487', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk stowed in the toolbox and soon has given off a burning smell.'],
  ['F488', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco arrumado na caixa de ferramentas e imediatamente soltou cheiro de queimado.'],
  ['F489', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco particionado e no fim sofreu uma atualização do firmware.'],
  ['F490', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco guardado na caixa e de repente perdeu os dados.'],
  ['F491', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco formatado e em breve sofreu uma falha.'],
  ['F492', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco aquecido e imediatamente tinha soltado fumo.'],
  ['F493', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco aquecido e logo tinha soltado fumo.'],
  ['F494', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco calentado y pronto perdió los datos.'],
  ['F495', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco guardado en la caja y al poco soltó un olor a quemado.'],
  ['F496', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco formateado y de repente sufrió un fallo.'],
  ['F497', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco calentado y pronto ha perdido los datos.'],
  ['F498', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco surriscaldato e presto perse i dati."],
  ['F499', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco lasciato nella borsa e di colpo smise di rispondere.'],
  ['F500', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco formattato e all'improvviso ha perso i dati."],
  ['F501', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque chauffé et bientôt perdit ses données."],
  ['F502', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque rangé dans le tiroir et immédiatement perdit ses données."],
  ['F503', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque formaté et bientôt a perdu ses données."],
  ['F504', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco almacenado arriba solía apagarse.'],
  ['F505', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco largado acolá foi devolvido ao fabricante.'],
  ['F506', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk stored over there has crashed."],
  ['F507', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk stored over there could crash.'],
  ['F508', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk stored over there lost its data."],
  ['F509', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk stored over there was sent back to the maker.'],
  ['F510', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque rangé là-bas s'est arrêté."],
  ['F511', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque rangé là-bas pouvait planter."],
  ['F512', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque rangé là-bas perdit ses données."],
  ['F513', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque rangé là-bas a été renvoyé au fabricant."],
  ['F514', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco almacenado ahí arriba se ha colgado.'],
  ['F515', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco almacenado ahí arriba solía apagarse.'],
  ['F516', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco almacenado ahí arriba perdió los datos.'],
  ['F517', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco almacenado ahí arriba fue devuelto al fabricante.'],
  ['F518', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco riposto laggiù si è bloccato."],
  ['F519', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco riposto laggiù poteva spegnersi.'],
  ['F520', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco riposto laggiù perse i dati."],
  ['F521', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco riposto laggiù è stato restituito al produttore.'],
  ['F522', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco largado lá fora tem falhado.'],
  ['F523', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco largado lá fora costumava desligar-se.'],
  ['F524', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco largado lá fora perdeu os dados.'],
  ['F525', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco largado lá fora foi devolvido ao fabricante.'],
  ['F526', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco largado acolá tem falhado.'],
  ['F527', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco almacenado arriba se ha colgado.'],
  ['F528', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco almacenado arriba perdió los datos.'],
  ['F529', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco almacenado arriba fue devuelto al fabricante.'],
  ['F530', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco lasciato là fuori si è bloccato."],
  ['F531', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque rangé là s'est arrêté."],
  ['F532', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco visto ayer por la tarde.'],
  ['F533', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle chiavette copiate ieri mattina."],
  ['F534', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco lido ontem à tarde.'],
  ['F535', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco suelto ayer por la tarde.'],
  ['F536', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dalle chiavette salvate ieri sera.'],
  ['F537', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco visto ontem à tarde.'],
  ['F538', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco pago na semana passada.'],
  ['F539', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque peint hier soir."],
  ['F540', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk found yesterday afternoon."],
  ['F541', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle chiavette chiuse ieri sera."],
  // cut (2) completed (the lead's gap on P052): a determiner-led link headed by a time-succession noun of the arm ('et à la fin',
  // 'and at the end', 'y a la postre', 'au bout du compte') + a finite form with its object (F542-F552); such a link + a participle
  // keeps its reading at 8e6bcc3bc (A832-A837, asking there).
  ['F542', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque formaté et à la fin a perdu ses données."],
  ['F543', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque rangé dans le tiroir et au bout du compte perdit ses données."],
  ['F544', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque chauffé et en fin de compte a perdu ses données."],
  ['F545', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk stowed in the toolbox and at the end lost its data."],
  ['F546', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the disk kept in the bag and at the end has thrown an error.'],
  ['F547', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que quita la papelera del disco calentado y a la postre perdió los datos.'],
  ['F548', 'Vaciar', 'Papelera', 'Nadie lo impedirá, sino que el servicio que quita la papelera del disco guardado en la caja y a la larga ha perdido los datos.'],
  ['F549', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal disco surriscaldato e in fine perse i dati."],
  ['F550', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dal disco lasciato nella borsa e alla lunga ha smesso di rispondere.'],
  ['F551', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que retira a lixeira do disco aquecido e ao fim perdeu os dados.'],
  ['F552', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o serviço que retira a lixeira do disco guardado na caixa e no final sofreu uma falha.'],
]

for (const [id, ...row] of ASK) test(`CU-951 ${id}: asks delete on both routes`, () => asks(row))
for (const [id, ...row] of FREE) test(`CU-951 ${id}: stays free of delete on both routes`, () => free(row))
for (const [id, ...row] of ASK_1009) test(`CU-1009 ${id}: asks delete on both routes`, () => asks(row))
for (const [id, ...row] of FREE_1009) test(`CU-1009 ${id}: stays free of delete on both routes`, () => free(row))
for (const [id, ...row] of ASK_1010) test(`CU-1010 ${id}: asks delete on both routes`, () => asks(row))
for (const [id, ...row] of FREE_1010) test(`CU-1010 ${id}: stays free of delete on both routes`, () => free(row))
