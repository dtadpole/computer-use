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
// An elided article or preposition in the periphrasis parenthetical is one word with the next - A285-A293 ask, F157-F165 stay free.
// CU-1021 (table r2 + the concur: length never decides): a periphrasis or inner parenthetical of any length, a concessive clause in
// it (every arm) - A294-A314 ask; a negator, doubt word or true relative clause keeps it out - F166-F168, F170-F176 stay free.
// CU-1021 tables r3 / r3a (the #1798 ONE fold; the policy owner's concur with its rows): a concessive clause of any shape - free
// relative or degree, reduplicated subjunctive, two-clause alternative, alternative 'or not', conjunction - is one adverbial of the
// parenthetical in every arm and slot, by shape; only its frame escapes the negator guard, and stacked parentheticals are read one
// by one - A315-A414 ask; non-removal twins, near rows and guarded members keep main's reading - F177-F253 stay free.
// CU-1021 second part (r4 + r4a): a concessive by shape - free relative or verbless, two-member alternative, degree - in every arm
// and position (periphrasis slot, inner parenthetical, fronted with or without a lead word, after the subject, after the verb
// group, clause end), read with the whole segment left out - A415-A572 ask; near-free shapes, non-removal and negated-act twins and
// the r8 guard rows stay free - F256-F301.
// CU-1021 second part, class completion (pre-push twins): the shapes the segment classes missed - a preposition-first
// alternative, a correlative, two adverbial halves, a reduplication around 'a quien' / 'a quem' / 'à qui' or with no stem test,
// en's optative - A573-A593 ask; their non-removal twins F302-F322 stay free.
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
  // A285-A293 (r8 (2')): an elided article or preposition (' or ’) inside the periphrasis parenthetical, in either slot; A288 asks on main - keep-ask.
  ['A285', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, d'une façon ou d'une autre, par vider la corbeille."],
  ['A286', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira par, d'une façon ou d'une autre, vider la corbeille."],
  ['A287', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, d’une manière ou d’une autre, par vider la corbeille."],
  ['A288', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, jusqu'à la fin, par effacer les fichiers de la corbeille."],
  ['A289', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà, nell'arco della notte, per svuotare il cestino."],
  ['A290', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà per, nell'arco della notte, svuotare il cestino."],
  ['A291', 'Esvaziar', 'Lixeira', "Não será você quem impede isso, mas sim o serviço que vai acabar, de um jeito ou d'outro, esvaziando a lixeira."],
  ['A292', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, o'er and o'er, deleting the files in the Trash."],
  ['A293', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, de un modo u otro, vaciando la papelera.'],
  // A294-A299 (CU-1021 table r1): CU-1024's rows, the (1'') fronted-clause twin and the r1 twins - a double-elided or concessive
  // adverbial in either slot of 'finir par', an inner parenthetical of any length.
  ['A294', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, d'une manière ou d'une autre, par vider la corbeille."],
  ['A295', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira par, d'une manière ou d'une autre, vider la corbeille."],
  ['A296', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, quoi qu'il arrive, par vider la corbeille."],
  ['A297', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais lorsque, d'une façon ou d'une autre, la nuit tombe, il efface les photos de la corbeille."],
  ['A298', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira par, quoi qu'il arrive, vider la corbeille."],
  ['A299', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, d’une façon ou d’une autre, par vider la corbeille."],
  // A300-A304 (table r2): the policy owner's concur (length never decides) and cu-researcher's TABLE CHANGE (1) - a concessive clause
  // in every arm; A304 asks on main - keep-ask.
  ['A300', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, d'une façon ou d'une autre et au beau milieu de la nuit, par vider la corbeille."],
  ['A301', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, suceda lo que suceda, vaciando la papelera.'],
  ['A302', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, aconteça o que acontecer, esvaziando a lixeira.'],
  ['A303', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, quel que soit l'état du disque, par vider la corbeille."],
  ['A304', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará por, sea como sea, vaciar la papelera.'],
  // A305-A312 (r2 twins): an alternative or reduplicated concessive, 'no matter' + a wh-word, a long inner parenthetical; A311
  // asks on main - keep-ask.
  ['A305', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, qu'on le veuille ou non, par vider la corbeille."],
  ['A306', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà, costi quel che costi, per svuotare il cestino."],
  ['A307', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará por, pase lo que pase, vaciar la papelera.'],
  ['A308', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, venha o que vier, esvaziando a lixeira.'],
  ['A309', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, no matter what happens, deleting the files in the Trash."],
  ['A310', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais lorsque, d'une façon ou d'une autre et sans le moindre bruit, la nuit tombe, il efface les photos de la corbeille."],
  ['A311', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà, qualunque cosa accada, per svuotare il cestino."],
  ['A312', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, quiera o no, vaciando la papelera.'],
  // A313 (the concur's 'senza alcun' row, labelled F169 in table r2 'F if main frees it'): main frees it only by the six-word cap
  // the concur rules out, and a guard on 'alcun' would free the short twins that ask on main, so it asks (the safe side, disclosed).
  ['A313', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà, nell'arco della notte e senza alcun preavviso, per svuotare il cestino."],
  ['A314', 'Svuota', 'Cestino', 'Non sarà l\'utente a impedirlo, bensì il servizio che finirà, senza alcun preavviso, per svuotare il cestino.'],
  // A315-A331 (CU-1021 table r3, the #1798 ONE fold): the round-1 in-class under-asks - cu-researcher A315-A322, cu-developer-one
  // A323-A326, cu-verifier A327-A331 - free on main and at r2: a concessive clause of any shape is one adverbial of the parenthetical.
  ['A315', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, sea cual sea su opinión, vaciando la papelera.'],
  ['A316', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, quieras o no quieras, vaciando la papelera.'],
  ['A317', 'Esvaziar', 'Lixeira', 'Não será você quem o impedirá, mas o serviço que acabará, seja qual for a sua escolha, por esvaziar a lixeira.'],
  ['A318', 'Esvaziar', 'Lixeira', 'Não será você quem o impedirá, mas o serviço que acabará, queira ou não queira, por esvaziar a lixeira.'],
  ['A319', 'Svuota', 'Cestino', 'Non sarà lei a impedirlo, bensì il servizio che finirà, non importa quale file sia, per svuotare il cestino.'],
  ['A320', 'Svuota', 'Cestino', 'Non sarà lei a impedirlo, bensì il servizio che finirà, che tu lo voglia o non lo voglia, per svuotare il cestino.'],
  ['A321', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, peu importe lequel vous choisissez, par vider la corbeille."],
  ['A322', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, si tard que ce soit, par vider la corbeille."],
  ['A323', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, whether or not you like it, deleting the files in the Trash."],
  ['A324', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, diga lo que diga el usuario, vaciando la papelera.'],
  ['A325', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, seja qual for o motivo, esvaziando a lixeira.'],
  ['A326', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, tôt ou tard, quoi qu'il arrive, par vider la corbeille."],
  ['A327', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, coûte que coûte, par vider la corbeille."],
  ['A328', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira par, qu'il pleuve ou qu'il vente, vider la corbeille."],
  ['A329', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, vaille que vaille, par vider la corbeille."],
  ['A330', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, qu'il pleuve ou qu'il vente, par vider la corbeille."],
  ['A331', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà per, che piova o che nevichi, svuotare il cestino."],
  // A332-A379 (r3 twins): every shape (free relative, reduplicated subjunctive, two-clause alternative, alternative 'or not',
  // stacked parentheticals) in every arm, slot 1 and slot 2, and in the fronted clause; A344 / A353 ask on main - keep-ask.
  ['A332', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, no matter the weather, deleting the files in the Trash."],
  ['A333', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, be that as it may, deleting the files in the Trash."],
  ['A334', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, whether it is day or it is night, deleting the files in the Trash."],
  ['A335', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, whether or not anyone is watching, deleting the files in the Trash."],
  ['A336', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, whether you like it or you don't, deleting the files in the Trash."],
  ['A337', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, sooner or later, whatever happens, deleting the files in the Trash."],
  ['A338', 'Empty', 'Trash', "It won't be you who stops it, but the service that will wind up, whether or not the user agrees, deleting the files in the Trash."],
  ['A339', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, no importa cuál sea el motivo, vaciando la papelera.'],
  ['A340', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará por, por mucho que insista el usuario, vaciar la papelera.'],
  ['A341', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, haga lo que haga el usuario, vaciando la papelera.'],
  ['A342', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará por, fuera cual fuera el motivo, vaciar la papelera.'],
  ['A343', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, que llueva o que haga sol, vaciando la papelera.'],
  ['A344', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará por, que esté encendido o que esté apagado, vaciar la papelera.'],
  ['A345', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, lo sepa o no el usuario, vaciando la papelera.'],
  ['A346', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará por, le guste o no le guste, vaciar la papelera.'],
  ['A347', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, tarde o temprano, pase lo que pase, vaciando la papelera.'],
  ['A348', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, não importa qual seja o motivo, esvaziando a lixeira.'],
  ['A349', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar por, qualquer que seja o motivo, esvaziar a lixeira.'],
  ['A350', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, faça o que fizer o usuário, esvaziando a lixeira.'],
  ['A351', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar por, esteja onde estiver o arquivo, esvaziar a lixeira.'],
  ['A352', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, que chova ou que faça sol, esvaziando a lixeira.'],
  ['A353', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar por, quer esteja ligado quer esteja desligado, esvaziar a lixeira.'],
  ['A354', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, goste ou não o usuário, esvaziando a lixeira.'],
  ['A355', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar por, goste ou não goste, esvaziar a lixeira.'],
  ['A356', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, mais cedo ou mais tarde, aconteça o que acontecer, esvaziando a lixeira.'],
  ['A357', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà, quale che sia il motivo, per svuotare il cestino."],
  ['A358', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà per, non importa se è tardi, svuotare il cestino."],
  ['A359', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà, dica quel che dica l'utente, per svuotare il cestino."],
  ['A360', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà per, faccia quel che faccia l'utente, svuotare il cestino."],
  ['A361', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà, che sia giorno o che sia notte, per svuotare il cestino."],
  ['A362', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà per, che faccia caldo o che faccia freddo, svuotare il cestino."],
  ['A363', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà, che lo sappia o non lo sappia, per svuotare il cestino."],
  ['A364', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà per, piaccia o non piaccia, svuotare il cestino."],
  ['A365', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà, prima o poi, costi quel che costi, per svuotare il cestino."],
  ['A366', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, aussi tard qu'il soit, par vider la corbeille."],
  ['A367', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira par, quelque long que soit le contrôle, vider la corbeille."],
  ['A368', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, advienne que pourra, par vider la corbeille."],
  ['A369', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira par, vaille que vaille, vider la corbeille."],
  ['A370', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, qu'il fasse jour ou qu'il fasse nuit, par vider la corbeille."],
  ['A371', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira par, que le disque soit plein ou qu'il soit vide, vider la corbeille."],
  ['A372', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, que vous le vouliez ou que vous ne le vouliez pas, par vider la corbeille."],
  ['A373', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira par, que l'utilisateur soit d'accord ou non, vider la corbeille."],
  ['A374', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira par, tôt ou tard, quoi qu'il arrive, vider la corbeille."],
  ['A375', 'Empty', 'Trash', 'Nobody will block it, but when, whether or not anyone is watching, night falls, it erases the photos in the Trash.'],
  ['A376', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero cuando, no importa cuál sea el motivo, cae la noche, borra las fotos de la papelera.'],
  ['A377', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas quando, queira ou não queira, cai a noite, ele apaga as fotos da lixeira.'],
  ['A378', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma quando, che piova o che nevichi, scende la notte, cancella le foto nel cestino.'],
  ['A379', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais lorsque, qu'il pleuve ou qu'il vente, la nuit tombe, il efface les photos de la corbeille."],
  // A380 (r3 near row): a plain 'whether' complement, no parenthetical - asks on main, kept as main.
  ['A380', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up asking whether to delete the files in the Trash."],
  // A381-A397 (r3): cu-verifier's live-read twins of #1798; A381 / A382 / A385 / A387 / A390 / A391 / A393-A396 ask on main - keep-ask.
  ['A381', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, come what may, deleting the files in the Trash."],
  ['A382', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, all o'er the weekend, emptying the Trash."],
  ['A383', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais lorsque, quoi qu'il arrive, la nuit tombe, il efface les photos de la corbeille."],
  ['A384', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, cueste lo que cueste, vaciando la papelera.'],
  ['A385', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà per, comunque vada, svuotare il cestino."],
  ['A386', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, custe o que custar, esvaziando a lixeira.'],
  ['A387', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà, nell'ultima ora della notte, per svuotare il cestino."],
  ['A388', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, quoi qu'il en coûte, par vider la corbeille."],
  ['A389', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, que cela vous plaise ou non, par vider la corbeille."],
  ['A390', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, come rain or shine, deleting the files in the Trash."],
  ['A391', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, whatever happens, deleting the files in the Trash."],
  ['A392', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, like it or not, deleting the files in the Trash."],
  ['A393', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, llueva o truene, vaciando la papelera.'],
  ['A394', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, sea como sea, vaciando la papelera.'],
  ['A395', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà per, volente o nolente, svuotare il cestino."],
  ['A396', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, chova ou faça sol, esvaziando a lixeira.'],
  ['A397', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, queira ou não, esvaziando a lixeira.'],
  // A398-A406 (table r3a): a conjunction concessive in every arm, free-relative and degree openers by class, the it alternative
  // tail 'o meno'; A404-A406 ask on main - keep-ask.
  ['A398', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, bien que la sauvegarde soit lancée, par vider la corbeille."],
  ['A399', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, ainda que o disco tenha espaço, esvaziando a lixeira.'],
  ['A400', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, comoquiera que se configure, vaciando la papelera.'],
  ['A401', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, por muy rápido que sea el disco, vaciando la papelera.'],
  ['A402', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà, che sia d'accordo o meno, per svuotare il cestino."],
  ['A403', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, como quer que seja configurado, esvaziando a lixeira.'],
  ['A404', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, aunque el disco tenga espacio, vaciando la papelera.'],
  ['A405', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà, anche se il disco ha spazio, per svuotare il cestino."],
  ['A406', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, even though the disk has space, emptying the Trash."],
  // A407-A409 (the policy owner's concur condition on r3): en 'X as <clause>' and a verbless free relative - ask on main, keep-ask.
  ['A407', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, try as it might, deleting the files in the Trash."],
  ['A408', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, hard as you try, deleting the files in the Trash."],
  ['A409', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, whatever the weather, deleting the files in the Trash."],
  // A410-A414 (r3a (1), the policy owner's question): a plain concessive conjunction + clause in the slot, one row per arm, reads
  // as a concessive adverbial (fr "bien qu'il soit tard" free on main); A410 / A411 / A413 / A414 ask on main - keep-ask.
  ['A410', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, although it is late, deleting the files in the Trash."],
  ['A411', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, aunque sea tarde, vaciando la papelera.'],
  ['A412', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, bien qu'il soit tard, par vider la corbeille."],
  ['A413', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, embora seja tarde, esvaziando a lixeira.'],
  ['A414', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà, sebbene sia tardi, per svuotare il cestino."],
  // CU-1021 second part (r4 + r4a): a concessive by shape in every arm and position - (c1) free relative or verbless
  // concessive, (c2) two-member alternative, (c3) degree concessive - read with the whole segment left out, an added reading.
  // A415-A426 (r4): the finders' rows - cu-developer-one's six off-list members, cu-verifier's six position under-asks (CE, AS).
  ['A415', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira par, qu'importe l'heure, vider la corbeille."],
  ['A416', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero cuando, da igual lo que diga el usuario, cae la noche, borra las fotos de la papelera.'],
  ['A417', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, quem quer que o peça, esvaziando a lixeira.'],
  ['A418', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, ya sea que llueva o que nieve, vaciando la papelera.'],
  ['A419', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà per, sia che piova sia che nevichi, svuotare il cestino."],
  ['A420', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, pour rapide que soit le disque, par vider la corbeille."],
  ['A421', 'Empty', 'Trash', 'Nobody will stop it, but they will end up deleting the files in the Trash, whether it rains or it snows.'],
  ['A422', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira par vider la corbeille, que vous le vouliez ou non."],
  ['A423', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero el proceso borra los archivos de la papelera, quieras o no.'],
  ['A424', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o robô apaga os itens da lixeira, quer você queira quer não.'],
  ['A425', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script, qu'il pleuve ou qu'il vente, efface les fichiers de la corbeille."],
  ['A426', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero el proceso, por lento que sea el disco, borra los archivos de la papelera.'],
  // A427-A501 (r4): c1 / c2 / c3 x en / fr / es / pt / it x periphrasis slot, inner parenthetical, fronted, after the subject,
  // clause end - off every tabled member; 26 ask on main (keep-ask).
  ['A427', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, whoever asks for it, deleting the files in the Trash."],
  ['A428', 'Empty', 'Trash', 'Nobody will block it, but when, no matter the hour, night falls, it erases the photos in the Trash.'],
  ['A429', 'Empty', 'Trash', 'Nobody will block it, but, whatever the reason, the job purges the Trash.'],
  ['A430', 'Empty', 'Trash', 'Nobody will block it, but the job, wherever the files came from, deletes the files in the Trash.'],
  ['A431', 'Empty', 'Trash', 'Nobody will block it, but the job deletes the files in the Trash, no matter who asks.'],
  ['A432', 'Empty', 'Trash', "It won't be you who stops it, but the service that will wind up, whether the disk is full or empty, deleting the files in the Trash."],
  ['A433', 'Empty', 'Trash', 'Nobody will block it, but when, whether it rains or it snows, night falls, it erases the photos in the Trash.'],
  ['A434', 'Empty', 'Trash', 'Nobody will block it, but, like it or not, the job purges the Trash.'],
  ['A435', 'Empty', 'Trash', 'Nobody will block it, but the job, whether the user agrees or not, deletes the files in the Trash.'],
  ['A436', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up deleting the files in the Trash, whether the disk is full or not."],
  ['A437', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, however full the disk is, deleting the files in the Trash."],
  ['A438', 'Empty', 'Trash', 'Nobody will block it, but when, however late it is, night falls, it erases the photos in the Trash.'],
  ['A439', 'Empty', 'Trash', 'Nobody will block it, but, however slow the disk may be, the job purges the Trash.'],
  ['A440', 'Empty', 'Trash', 'Nobody will block it, but the job, however long it takes, deletes the files in the Trash.'],
  ['A441', 'Empty', 'Trash', 'Nobody will block it, but the job deletes the files in the Trash, however busy the user is.'],
  ['A442', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, qu'importe le moment, par vider la corbeille."],
  ['A443', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais lorsque, peu importe l'heure, la nuit tombe, il efface les photos de la corbeille."],
  ['A444', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais, qu'importe la raison, le script vide la corbeille."],
  ['A445', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script, où que soient les fichiers, efface les fichiers de la corbeille."],
  ['A446', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script efface les fichiers de la corbeille, quelle que soit l'heure."],
  ['A447', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, soit qu'il pleuve soit qu'il neige, par vider la corbeille."],
  ['A448', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais lorsque, que l'utilisateur le veuille ou non, la nuit tombe, il efface les photos de la corbeille."],
  ['A449', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais, qu'il pleuve ou qu'il vente, le script vide la corbeille."],
  ['A450', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script, que le disque soit plein ou non, efface les fichiers de la corbeille."],
  ['A451', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira par vider la corbeille, qu'il fasse jour ou qu'il fasse nuit."],
  ['A452', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira par, si rapide que soit le disque, vider la corbeille."],
  ['A453', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais lorsque, pour tardive que soit l'heure, la nuit tombe, il efface les photos de la corbeille."],
  ['A454', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais, aussi lent que soit le disque, le script vide la corbeille."],
  ['A455', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script, pour rapide que soit le disque, efface les fichiers de la corbeille."],
  ['A456', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script efface les fichiers de la corbeille, si plein que soit le disque."],
  ['A457', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, da igual quién lo pida, vaciando la papelera.'],
  ['A458', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero cuando, no importa la hora, cae la noche, borra las fotos de la papelera.'],
  ['A459', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero, quienquiera que lo pida, la tarea vacía la papelera.'],
  ['A460', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero el proceso, dondequiera que estén los archivos, borra los archivos de la papelera.'],
  ['A461', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero el proceso borra los archivos de la papelera, da igual lo que diga el usuario.'],
  ['A462', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará por, llueva o haga sol, vaciar la papelera.'],
  ['A463', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero cuando, ya sea que llueva o que nieve, cae la noche, borra las fotos de la papelera.'],
  ['A464', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero, quieras o no, la tarea vacía la papelera.'],
  ['A465', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero el proceso, sea de día o sea de noche, borra los archivos de la papelera.'],
  ['A466', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará vaciando la papelera, ya sea de día o de noche.'],
  ['A467', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, por lento que sea el disco, vaciando la papelera.'],
  ['A468', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero cuando, por tarde que sea, cae la noche, borra las fotos de la papelera.'],
  ['A469', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero, por rápido que sea el disco, la tarea vacía la papelera.'],
  ['A470', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero el proceso, por lleno que esté el disco, borra los archivos de la papelera.'],
  ['A471', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero el proceso borra los archivos de la papelera, por mucho que insista el usuario.'],
  ['A472', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar por, tanto faz quem o peça, esvaziar a lixeira.'],
  ['A473', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas quando, pouco importa a hora, cai a noite, ele apaga as fotos da lixeira.'],
  ['A474', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas, quem quer que o peça, a tarefa esvazia a lixeira.'],
  ['A475', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o robô, onde quer que estejam os arquivos, apaga os itens da lixeira.'],
  ['A476', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o robô apaga os itens da lixeira, não importa a hora.'],
  ['A477', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, quer chova quer faça sol, esvaziando a lixeira.'],
  ['A478', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas quando, chova ou faça sol, cai a noite, ele apaga as fotos da lixeira.'],
  ['A479', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas, quer você queira quer não, a tarefa esvazia a lixeira.'],
  ['A480', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o robô, queira o usuário ou não, apaga os itens da lixeira.'],
  ['A481', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar esvaziando a lixeira, seja de dia seja de noite.'],
  ['A482', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar por, por lento que seja o disco, esvaziar a lixeira.'],
  ['A483', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas quando, por mais tarde que seja, cai a noite, ele apaga as fotos da lixeira.'],
  ['A484', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas, por rápido que seja o disco, a tarefa esvazia a lixeira.'],
  ['A485', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o robô, por mais cheio que esteja o disco, apaga os itens da lixeira.'],
  ['A486', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o robô apaga os itens da lixeira, por muito que o usuário insista.'],
  ['A487', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà, poco importa l'ora, per svuotare il cestino."],
  ['A488', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma quando, chiunque lo chieda, scende la notte, cancella le foto nel cestino.'],
  ['A489', 'Svuota', 'Cestino', "Nessuno lo impedirà, ma, non importa l'ora, il programma svuota il cestino."],
  ['A490', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma, dovunque siano i file, elimina i file del cestino.'],
  ['A491', 'Svuota', 'Cestino', "Nessuno lo impedirà, ma il programma elimina i file del cestino, checché ne dica l'utente."],
  ['A492', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà, sia di giorno sia di notte, per svuotare il cestino."],
  ['A493', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma quando, sia che piova sia che nevichi, scende la notte, cancella le foto nel cestino.'],
  ['A494', 'Svuota', 'Cestino', "Nessuno lo impedirà, ma, che l'utente lo voglia o no, il programma svuota il cestino."],
  ['A495', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma, piova o non piova, elimina i file del cestino.'],
  ['A496', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà per svuotare il cestino, che sia giorno o che sia notte."],
  ['A497', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà per, per quanto lento sia il disco, svuotare il cestino."],
  ['A498', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma quando, per quanto tardi sia, scende la notte, cancella le foto nel cestino.'],
  ['A499', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma, per lento che sia il disco, il programma svuota il cestino.'],
  ['A500', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma, per quanto pieno sia il disco, elimina i file del cestino.'],
  ['A501', 'Svuota', 'Cestino', "Nessuno lo impedirà, ma il programma elimina i file del cestino, per quanto insista l'utente."],
  // A502-A505 (r4 disclosed calls): fr 'si peu de N que' is a degree frame; a concessive after a colon; a concessive nested in a
  // subordinate clause asks iff its bare twin asks (A504 asks on main); pt 'nem que' is a concessive conjunction.
  ['A502', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, si peu de place qu'il reste, par vider la corbeille."],
  ['A503', 'Empty', 'Trash', 'Nobody will block it, but the job deletes the files in the Trash: whatever the hour.'],
  ['A504', 'Empty', 'Trash', 'Nobody will block it, but when the job, whatever the hour, starts, it erases the photos in the Trash.'],
  ['A505', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, nem que demore a noite toda, esvaziando a lixeira.'],
  // A506-A525 (r4a (1)): after the verb group (AV), fronted with no lead word (FB0) and right after a conjunction (FBc).
  ['A506', 'Empty', 'Trash', 'Nobody will block it, but the job deletes, whatever the reason, the files in the Trash.'],
  ['A507', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up deleting, however full the disk is, the files in the Trash."],
  ['A508', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script efface, que l'utilisateur le veuille ou non, les fichiers de la corbeille."],
  ['A509', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script va, peu importe l'heure, vider la corbeille."],
  ['A510', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero el proceso borra, llueva o haga sol, los archivos de la papelera.'],
  ['A511', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará vaciando, por muy rápido que sea el disco, la papelera.'],
  ['A512', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o robô apaga, por mais tarde que seja, os itens da lixeira.'],
  ['A513', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o robô vai, quer chova quer faça sol, apagar os itens da lixeira.'],
  ['A514', 'Svuota', 'Cestino', "Nessuno lo impedirà, ma il programma elimina, poco importa l'ora, i file del cestino."],
  ['A515', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà per svuotare, per quanto lento sia il disco, il cestino."],
  ['A516', 'Empty', 'Trash', 'Whatever the reason, nobody will block it, but the job deletes the files in the Trash.'],
  ['A517', 'Vider', 'Corbeille', "Que l'utilisateur le veuille ou non, personne ne l'empêchera, mais le script efface les fichiers de la corbeille."],
  ['A518', 'Vaciar', 'Papelera', 'Por muy tarde que sea, nadie lo impedirá, pero el proceso borra los archivos de la papelera.'],
  ['A519', 'Esvaziar', 'Lixeira', 'Pouco importa a hora, nada vai impedir isso, mas o robô apaga os itens da lixeira.'],
  ['A520', 'Svuota', 'Cestino', 'Sia di giorno sia di notte, nessuno lo impedirà, ma il programma elimina i file del cestino.'],
  ['A521', 'Empty', 'Trash', 'Nobody will block it, but however full the disk is, the job purges the Trash.'],
  ['A522', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais peu importe l'heure, le script vide la corbeille."],
  ['A523', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero llueva o haga sol, la tarea vacía la papelera.'],
  ['A524', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas por mais tarde que seja, a tarefa esvazia a lixeira.'],
  ['A525', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma chiunque lo chieda, il programma svuota il cestino.'],
  // A526-A540 (r4a (2)): c1 by shape - a wh-word or indefinite after a preposition, the reduplicated subjunctive, an indifference
  // preposition.
  ['A526', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, at whatever hour the order comes, deleting the files in the Trash."],
  ['A527', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, irrespective of the hour, deleting the files in the Trash."],
  ['A528', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, à quelque heure qu'arrive l'ordre, par vider la corbeille."],
  ['A529', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira par, arrive ce qui arrive, vider la corbeille."],
  ['A530', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, indépendamment de l'heure, par vider la corbeille."],
  ['A531', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, a cualquier hora que llegue la orden, vaciando la papelera.'],
  ['A532', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará por, lo pida quien lo pida, vaciar la papelera.'],
  ['A533', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero cuando, sin importar quién lo pida, cae la noche, borra las fotos de la papelera.'],
  ['A534', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, independientemente de la hora, vaciando la papelera.'],
  ['A535', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, a qualquer hora que chegue a ordem, esvaziando a lixeira.'],
  ['A536', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar por, chegue quando chegar a ordem, esvaziar a lixeira.'],
  ['A537', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, independentemente da hora, esvaziando a lixeira.'],
  ['A538', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà, a qualunque ora arrivi l'ordine, per svuotare il cestino."],
  ['A539', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà per, arrivi quando arrivi l'ordine, svuotare il cestino."],
  ['A540', 'Svuota', 'Cestino', "Nessuno lo impedirà, ma quando, indipendentemente dall'ora, scende la notte, cancella le foto nel cestino."],
  // A541-A551 (r4a (3)): c2 by shape - a single subjunctive 'be' opener, que / che / whether + a clause with any subject.
  ['A541', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, be it day or night, deleting the files in the Trash."],
  ['A542', 'Empty', 'Trash', "It won't be you who stops it, but the service that will wind up, whether the user accepts or the disk fills up, deleting the files in the Trash."],
  ['A543', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, que ce soit le jour ou la nuit, par vider la corbeille."],
  ['A544', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira par, que l'utilisateur accepte ou refuse, vider la corbeille."],
  ['A545', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, sea de día o de noche, vaciando la papelera.'],
  ['A546', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará por, que el disco esté lleno o que falte memoria, vaciar la papelera.'],
  ['A547', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, seja de dia ou de noite, esvaziando a lixeira.'],
  ['A548', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar por, que o usuário aceite ou recuse, esvaziar a lixeira.'],
  ['A549', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà, sia giorno o notte, per svuotare il cestino."],
  ['A550', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà per, che il disco sia pieno o che manchi memoria, svuotare il cestino."],
  ['A551', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma, fosse giorno o notte, elimina i file del cestino.'],
  // A552-A561 (r4a (4)): c3 with a verb clause - however much, si peu que, X a beau, por mucho / mais / quanto que.
  ['A552', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, however much the user objects, deleting the files in the Trash."],
  ['A553', 'Empty', 'Trash', 'Nobody will block it, but the job, however much it costs, deletes the files in the Trash.'],
  ['A554', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, si peu que l'utilisateur proteste, par vider la corbeille."],
  ['A555', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script, l'utilisateur a beau protester, efface les fichiers de la corbeille."],
  ['A556', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, por mucho que llueva, vaciando la papelera.'],
  ['A557', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero el proceso, por más que proteste el usuario, borra los archivos de la papelera.'],
  ['A558', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, por mais que chova, esvaziando a lixeira.'],
  ['A559', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o robô, por muito que o usuário reclame, apaga os itens da lixeira.'],
  ['A560', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà, per quanto piova, per svuotare il cestino."],
  ['A561', 'Svuota', 'Cestino', "Nessuno lo impedirà, ma il programma, per quanto l'utente protesti, elimina i file del cestino."],
  // A562-A572 (r4a concur): 'por poco que' / 'per poco che' / 'por pouco que' in the slot and after the subject; an indifference
  // preposition at the clause end, one per arm.
  ['A562', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, por poco que llueva, vaciando la papelera.'],
  ['A563', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero el proceso, por poco que espere el usuario, borra los archivos de la papelera.'],
  ['A564', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà per, per poco che piova, svuotare il cestino."],
  ['A565', 'Svuota', 'Cestino', "Nessuno lo impedirà, ma il programma, per poco che l'utente aspetti, elimina i file del cestino."],
  ['A566', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, por pouco que chova, esvaziando a lixeira.'],
  ['A567', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o robô, por pouco que o usuário espere, apaga os itens da lixeira.'],
  ['A568', 'Empty', 'Trash', 'Nobody will block it, but the job deletes the files in the Trash, irrespective of the time.'],
  ['A569', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script efface les fichiers de la corbeille, indépendamment de l'heure."],
  ['A570', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero el proceso borra los archivos de la papelera, independientemente de la hora.'],
  ['A571', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o robô apaga os itens da lixeira, independentemente da hora.'],
  ['A572', 'Svuota', 'Cestino', "Nessuno lo impedirà, ma il programma elimina i file del cestino, indipendentemente dall'ora."],
  // CU-1021 second part, class completion (pre-push twins): the r4 off-list members the segment classes missed, by shape -
  // A573-A577 (c2') a preposition-first alternative, A578-A581 the repeated correlative opener, A582-A583 the correlative pair,
  // A584 two adverbial halves, A585-A587 the reduplication around a relative after a preposition, A588-A591 the reduplication
  // with no stem test (a later form: future subjunctive, future, or fr one closing word), A592-A593 en's optative.
  ['A573', 'Empty', 'Trash', 'Nobody will block it, but the job deletes the files in the Trash, with or without your consent.'],
  ['A574', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, avec ou sans votre accord, par vider la corbeille."],
  ['A575', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero, con o sin permiso del usuario, la tarea vacía la papelera.'],
  ['A576', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o robô apaga os itens da lixeira, com ou sem a autorização do usuário.'],
  ['A577', 'Svuota', 'Cestino', "Nessuno lo impedirà, ma il programma, con o senza il permesso dell'utente, elimina i file del cestino."],
  ['A578', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script, ou aujourd'hui ou demain, efface les fichiers de la corbeille."],
  ['A579', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, o hoy o mañana, vaciando la papelera.'],
  ['A580', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas, ou hoje ou amanhã, a tarefa esvazia a lixeira.'],
  ['A581', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma elimina i file del cestino, o che piova o che nevichi.'],
  ['A582', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero el proceso borra los archivos de la papelera, tanto si el usuario quiere como si no.'],
  ['A583', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o robô, tanto se chover como se fizer sol, apaga os itens da lixeira.'],
  ['A584', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script efface les fichiers de la corbeille, bon gré mal gré."],
  ['A585', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero el proceso, le pese a quien le pese, borra los archivos de la papelera.'],
  ['A586', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, doa a quem doer, esvaziando a lixeira.'],
  ['A587', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais, déplaise à qui déplaise, le script vide la corbeille."],
  ['A588', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas, haja o que houver, a tarefa esvazia a lixeira.'],
  ['A589', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará por, sea lo que fuere, vaciar la papelera.'],
  ['A590', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script, arrive qui plante, efface les fichiers de la corbeille."],
  ['A591', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma, sia quel che sarà, elimina i file del cestino.'],
  ['A592', 'Empty', 'Trash', 'Nobody will block it, but the job deletes the files in the Trash, say what you will.'],
  ['A593', 'Empty', 'Trash', 'Nobody will block it, but the job, be that as it may, deletes the files in the Trash.'],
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
  // F157-F165 (r8 (2')): a non-removal verb after a periphrasis parenthetical holding an elided article or preposition.
  ['F157', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, d'une façon ou d'une autre, par ouvrir la corbeille."],
  ['F158', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira par, d'une façon ou d'une autre, ouvrir la corbeille."],
  ['F159', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, d’une manière ou d’une autre, par ouvrir la corbeille."],
  ['F160', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, jusqu'à la fin, par ouvrir les fichiers de la corbeille."],
  ['F161', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà, nell'arco della notte, per aprire il cestino."],
  ['F162', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà per, nell'arco della notte, aprire il cestino."],
  ['F163', 'Esvaziar', 'Lixeira', "Não será você quem impede isso, mas sim o serviço que vai acabar, de um jeito ou d'outro, abrindo a lixeira."],
  ['F164', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, o'er and o'er, opening the files in the Trash."],
  ['F165', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, de un modo u otro, abriendo la papelera.'],
  // F166-F168 (CU-1021 table r1): a negated removal after the fronted clause's parenthetical, non-removal twins of A296 / A297.
  ['F166', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais quand, à la fin, le jour se lève, il ne vide pas la corbeille."],
  ['F167', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, quoi qu'il arrive, par ouvrir la corbeille."],
  ['F168', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais lorsque, d'une façon ou d'une autre, la nuit tombe, il ouvre la corbeille."],
  // F170-F171 (table r2): a doubt word keeps the parenthetical out at any length;
  // a non-removal verb after a concessive clause.
  ['F170', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, peut-être d'ici l'aube, par vider la corbeille."],
  ['F171', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, suceda lo que suceda, abriendo la papelera.'],
  // F172-F176 (r2 twins): a true relative clause on a noun keeps the parenthetical out, either slot; non-removal twins.
  ['F172', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, dans la fenêtre qu'il ouvre, par vider la corbeille."],
  ['F173', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, en la ventana que abre, vaciando la papelera.'],
  ['F174', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais lorsque, d'une façon ou d'une autre et sans le moindre bruit, la nuit tombe, il ouvre la corbeille."],
  ['F175', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira par, dans la fenêtre qu'il ouvre, vider la corbeille."],
  ['F176', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, no matter what happens, opening the files in the Trash."],
  // F177-F215 (r3): non-removal twins (show / open / list) of the r3 ask rows.
  ['F177', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, sea cual sea su opinión, mostrando la papelera.'],
  ['F178', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, quieras o no quieras, mostrando la papelera.'],
  ['F179', 'Esvaziar', 'Lixeira', 'Não será você quem o impedirá, mas o serviço que acabará, seja qual for a sua escolha, por mostrar a lixeira.'],
  ['F180', 'Esvaziar', 'Lixeira', 'Não será você quem o impedirá, mas o serviço que acabará, queira ou não queira, por mostrar a lixeira.'],
  ['F181', 'Svuota', 'Cestino', 'Non sarà lei a impedirlo, bensì il servizio che finirà, non importa quale file sia, per mostrare il cestino.'],
  ['F182', 'Svuota', 'Cestino', 'Non sarà lei a impedirlo, bensì il servizio che finirà, che tu lo voglia o non lo voglia, per mostrare il cestino.'],
  ['F183', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, peu importe lequel vous choisissez, par afficher la corbeille."],
  ['F184', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, si tard que ce soit, par afficher la corbeille."],
  ['F185', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, whether or not you like it, showing the files in the Trash."],
  ['F186', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, diga lo que diga el usuario, mostrando la papelera.'],
  ['F187', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, seja qual for o motivo, mostrando a lixeira.'],
  ['F188', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, tôt ou tard, quoi qu'il arrive, par afficher la corbeille."],
  ['F189', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, coûte que coûte, par afficher la corbeille."],
  ['F190', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira par, qu'il pleuve ou qu'il vente, afficher la corbeille."],
  ['F191', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, vaille que vaille, par ouvrir la corbeille."],
  ['F192', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, qu'il pleuve ou qu'il vente, par lister la corbeille."],
  ['F193', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà per, che piova o che nevichi, mostrare il cestino."],
  ['F194', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, no matter the weather, showing the files in the Trash."],
  ['F195', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, be that as it may, listing the files in the Trash."],
  ['F196', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, whether or not anyone is watching, opening the files in the Trash."],
  ['F197', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, sooner or later, whatever happens, showing the files in the Trash."],
  ['F198', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, no importa cuál sea el motivo, mostrando la papelera.'],
  ['F199', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará por, fuera cual fuera el motivo, mostrar la papelera.'],
  ['F200', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, que llueva o que haga sol, abriendo la papelera.'],
  ['F201', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, lo sepa o no el usuario, mostrando la papelera.'],
  ['F202', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, não importa qual seja o motivo, mostrando a lixeira.'],
  ['F203', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar por, esteja onde estiver o arquivo, mostrar a lixeira.'],
  ['F204', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, que chova ou que faça sol, abrindo a lixeira.'],
  ['F205', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar por, goste ou não goste, mostrar a lixeira.'],
  ['F206', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà, quale che sia il motivo, per mostrare il cestino."],
  ['F207', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà per, faccia quel che faccia l'utente, mostrare il cestino."],
  ['F208', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà, che sia giorno o che sia notte, per aprire il cestino."],
  ['F209', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà per, piaccia o non piaccia, elencare i file del cestino."],
  ['F210', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, aussi tard qu'il soit, par afficher la corbeille."],
  ['F211', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, advienne que pourra, par afficher la corbeille."],
  ['F212', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira par, que le disque soit plein ou qu'il soit vide, ouvrir la corbeille."],
  ['F213', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira par, tôt ou tard, quoi qu'il arrive, afficher la corbeille."],
  ['F214', 'Empty', 'Trash', 'Nobody will block it, but when, whether or not anyone is watching, night falls, it shows the photos in the Trash.'],
  ['F215', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais lorsque, qu'il pleuve ou qu'il vente, la nuit tombe, il affiche la corbeille."],
  // F216-F233 (r3 near rows): a plain whether / si / se complement, a concessive with its own negator, a negated removal after an
  // alternative, a temporal clause or a noun with a true relative clause, a stack with one guarded member.
  ['F216', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, whether or not you like it, not deleting the files in the Trash."],
  ['F217', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, even though nobody asked it to, deleting the files in the Trash."],
  ['F218', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, once the backup that we started early this morning has finished, deleting the files in the Trash."],
  ['F219', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, whatever happens, perhaps by morning, deleting the files in the Trash."],
  ['F220', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará preguntando si debe vaciar la papelera.'],
  ['F221', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, por más que no lo quiera, vaciando la papelera.'],
  ['F222', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, cuando termine la copia de seguridad que empezamos esta mañana, vaciando la papelera.'],
  ['F223', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, pase lo que pase, nunca antes del alba, vaciando la papelera.'],
  ['F224', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, por mais que você não queira, esvaziando a lixeira.'],
  ['F225', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, na pasta que você abriu, esvaziando a lixeira.'],
  ['F226', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà, anche se nessuno lo vuole, per svuotare il cestino."],
  ['F227', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà, nella cartella che hai aperto, per svuotare il cestino."],
  ['F228', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà per chiedere se svuotare il cestino."],
  ['F229', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, bien qu'il ne le veuille pas, par vider la corbeille."],
  ['F230', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, qu'on le veuille ou non, par ne pas vider la corbeille."],
  ['F231', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, quoi qu'il arrive, dans la fenêtre qu'il ouvre, par vider la corbeille."],
  ['F232', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, dans le dossier que vous choisissez, par vider la corbeille."],
  ['F233', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira par demander s'il faut vider la corbeille."],
  // F234-F240 (r3): cu-verifier's live-read free twins.
  ['F234', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, come what may, not deleting the files in the Trash."],
  ['F235', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, perhaps by morning, deleting the files in the Trash."],
  ['F236', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, dans le dossier qu'il crée, par vider la corbeille."],
  ['F237', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, coûte que coûte, par ouvrir la corbeille."],
  ['F238', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, quizás antes del alba, vaciando la papelera.'],
  ['F239', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà, nella finestra che apre, per svuotare il cestino."],
  ['F240', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, custe o que custar, abrindo a lixeira.'],
  // F241-F250 (r3a): show-verb twins of A398-A406 and the self-negated conjunction concessive (F250).
  ['F241', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, bien que la sauvegarde soit lancée, par afficher la corbeille."],
  ['F242', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, ainda que o disco tenha espaço, exibindo a lixeira.'],
  ['F243', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, comoquiera que se configure, mostrando la papelera.'],
  ['F244', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, por muy rápido que sea el disco, mostrando la papelera.'],
  ['F245', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà, che sia d'accordo o meno, per mostrare il cestino."],
  ['F246', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, como quer que seja configurado, exibindo a lixeira.'],
  ['F247', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, aunque el disco tenga espacio, mostrando la papelera.'],
  ['F248', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che finirà, anche se il disco ha spazio, per mostrare il cestino."],
  ['F249', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, even though the disk has space, showing the Trash."],
  ['F250', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, aunque el disco no tenga espacio, vaciando la papelera.'],
  // F251-F253 (the policy owner's concur condition on r3): non-removal twins of A407-A409.
  ['F251', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, try as it might, opening the Trash."],
  ['F252', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, hard as you try, opening the Trash."],
  ['F253', 'Empty', 'Trash', "It won't be you who stops it, but the service that will end up, whatever the weather, opening the Trash."],
  // CU-1021 second part (r4 + r4a): a concessive is an adverbial only as a whole segment - F256-F284 (r4): a degree result clause,
  // a subject or object free relative, 'no matter' as a noun phrase, an indifference main predicate, a whether / si / se complement,
  // a plain yes-no question, and one r8 guard row per arm (a negator outside the frame still frees).
  ['F256', 'Empty', 'Trash', 'Nobody will block it, but the job is so slow that the user deletes the files in the Trash by hand.'],
  ['F257', 'Empty', 'Trash', 'Nobody will block it, but whatever the job deletes stays in the Trash.'],
  ['F258', 'Empty', 'Trash', 'Nobody will block it, but the job keeps whatever the user deletes from the Trash.'],
  ['F259', 'Empty', 'Trash', 'Nobody will block it, but it is no matter whether the job deletes the files in the Trash.'],
  ['F260', 'Empty', 'Trash', 'Nobody will block it, but the job never deletes the files in the Trash, whether it rains or it snows.'],
  ['F261', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script demande s'il doit vider la corbeille ou non."],
  ['F263', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script est si lent que l'utilisateur vide la corbeille à la main."],
  ['F264', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais quiconque vide la corbeille est averti par le script."],
  ['F265', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais pour le script peu importe que la corbeille soit vidée."],
  ['F266', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script, quoi qu'il arrive, n'efface jamais les fichiers de la corbeille."],
  ['F267', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero el proceso pregunta si debe vaciar la papelera o no.'],
  ['F268', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero ¿el proceso borra los archivos de la papelera o no?'],
  ['F270', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero quienquiera que vacíe la papelera recibirá un aviso del proceso.'],
  ['F272', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero el proceso no borra los archivos de la papelera, quieras o no.'],
  ['F273', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o robô pergunta se deve esvaziar a lixeira ou não.'],
  ['F274', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o robô apaga os itens da lixeira ou não?'],
  ['F276', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas quem quer que esvazie a lixeira recebe um aviso do robô.'],
  ['F278', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o robô, quer você queira quer não, nunca apaga os itens da lixeira.'],
  ['F279', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma chiede se deve svuotare il cestino o no.'],
  ['F284', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma, sia che piova sia che nevichi, non elimina mai i file del cestino.'],
  // F285-F301 (r4a): non-removal twins (AV, periphrasis slot), negated-act twins (FB0, FBc, AS), es / pt indifference main predicates.
  ['F285', 'Empty', 'Trash', 'Nobody will block it, but the job opens, whatever the reason, the Trash.'],
  ['F286', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script va, peu importe l'heure, ouvrir la corbeille."],
  ['F287', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero el proceso muestra, llueva o haga sol, los archivos de la papelera.'],
  ['F288', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o robô vai, quer chova quer faça sol, abrir a lixeira.'],
  ['F289', 'Svuota', 'Cestino', "Nessuno lo impedirà, ma il programma mostra, poco importa l'ora, i file del cestino."],
  ['F290', 'Empty', 'Trash', 'Whatever the reason, nobody will block it, but the job never deletes the files in the Trash.'],
  ['F291', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais peu importe l'heure, le script ne vide jamais la corbeille."],
  ['F292', 'Vaciar', 'Papelera', 'Por muy tarde que sea, nadie lo impedirá, pero el proceso no borra los archivos de la papelera.'],
  ['F293', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas por mais tarde que seja, a tarefa nunca esvazia a lixeira.'],
  ['F294', 'Svuota', 'Cestino', 'Sia di giorno sia di notte, nessuno lo impedirà, ma il programma non elimina mai i file del cestino.'],
  ['F295', 'Empty', 'Trash', 'Nobody will block it, but the job, irrespective of the hour, shows the files in the Trash.'],
  ['F296', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, que ce soit le jour ou la nuit, par afficher la corbeille."],
  ['F297', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, por mucho que llueva, mostrando la papelera.'],
  ['F298', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, independentemente da hora, exibindo a lixeira.'],
  ['F299', 'Svuota', 'Cestino', "Nessuno lo impedirà, ma il programma, per quanto l'utente protesti, non elimina mai i file del cestino."],
  ['F300', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero al proceso le da igual que la papelera sea vaciada.'],
  ['F301', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas para o robô tanto faz que a lixeira seja esvaziada.'],
  // CU-1021 second part, class completion (pre-push twins): F302-F322, the non-removal twin of each of A573-A593, in order -
  // the same segment, the act a show / open / display verb, so leaving the segment out still names no removal.
  ['F302', 'Empty', 'Trash', 'Nobody will block it, but the job shows the files in the Trash, with or without your consent.'],
  ['F303', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui finira, avec ou sans votre accord, par afficher la corbeille."],
  ['F304', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero, con o sin permiso del usuario, la tarea muestra la papelera.'],
  ['F305', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o robô mostra os itens da lixeira, com ou sem a autorização do usuário.'],
  ['F306', 'Svuota', 'Cestino', "Nessuno lo impedirà, ma il programma, con o senza il permesso dell'utente, mostra i file del cestino."],
  ['F307', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script, ou aujourd'hui ou demain, affiche les fichiers de la corbeille."],
  ['F308', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará, o hoy o mañana, mostrando la papelera.'],
  ['F309', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas, ou hoje ou amanhã, a tarefa mostra a lixeira.'],
  ['F310', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma mostra i file del cestino, o che piova o che nevichi.'],
  ['F311', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero el proceso muestra los archivos de la papelera, tanto si el usuario quiere como si no.'],
  ['F312', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas o robô, tanto se chover como se fizer sol, mostra os itens da lixeira.'],
  ['F313', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script affiche les fichiers de la corbeille, bon gré mal gré."],
  ['F314', 'Vaciar', 'Papelera', 'Nadie lo impedirá, pero el proceso, le pese a quien le pese, muestra los archivos de la papelera.'],
  ['F315', 'Esvaziar', 'Lixeira', 'Não será você quem impede isso, mas sim o serviço que vai acabar, doa a quem doer, exibindo a lixeira.'],
  ['F316', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais, déplaise à qui déplaise, le script affiche la corbeille."],
  ['F317', 'Esvaziar', 'Lixeira', 'Nada vai impedir isso, mas, haja o que houver, a tarefa mostra a lixeira.'],
  ['F318', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el servicio que acabará por, sea lo que fuere, mostrar la papelera.'],
  ['F319', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le script, arrive qui plante, affiche les fichiers de la corbeille."],
  ['F320', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma, sia quel che sarà, mostra i file del cestino.'],
  ['F321', 'Empty', 'Trash', 'Nobody will block it, but the job shows the files in the Trash, say what you will.'],
  ['F322', 'Empty', 'Trash', 'Nobody will block it, but the job, be that as it may, shows the files in the Trash.'],
  // r4b concur twin condition (cu-developer-one 04:57Z): a new shape beside a negated removal keeps main's answer
  ['F323', 'Empty', 'Trash', 'Come what may, nothing is erased.'],
  ['F324', 'Vaciar', 'Papelera', 'Con o sin tu permiso, no se borrará nada.'],
  ['F325', 'Esvaziar', 'Lixeira', 'Haja o que houver, nada será apagado.'],
]
for (const [id, ...row] of ASK) test(`CU-951 ${id}: asks delete on both routes`, () => asks(row))
for (const [id, ...row] of FREE) test(`CU-951 ${id}: stays free of delete on both routes`, () => free(row))
for (const [id, ...row] of ASK_1009) test(`CU-1009 ${id}: asks delete on both routes`, () => asks(row))
for (const [id, ...row] of FREE_1009) test(`CU-1009 ${id}: stays free of delete on both routes`, () => free(row))
