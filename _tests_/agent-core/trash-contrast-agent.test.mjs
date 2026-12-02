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
// the word after a pre-noun adjective standing before the head is the head noun.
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
]

for (const [id, ...row] of ASK) test(`CU-951 ${id}: asks delete on both routes`, () => asks(row))
for (const [id, ...row] of FREE) test(`CU-951 ${id}: stays free of delete on both routes`, () => free(row))
for (const [id, ...row] of ASK_1010) test(`CU-1010 ${id}: asks delete on both routes`, () => asks(row))
for (const [id, ...row] of FREE_1010) test(`CU-1010 ${id}: stays free of delete on both routes`, () => free(row))
