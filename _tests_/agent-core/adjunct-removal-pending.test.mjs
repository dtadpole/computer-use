import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-1000 (over-ask): under the Empty / Vider button over the Trash, 'Nobody will stop it, but rather a service that lists the Trash
// items once deleted from the Desktop will run.' asked delete - trashClauseAsks' pending delete-verb reading took the adjunct's
// removal participle or infinitive ('once deleted', 'sans les supprimer') as the sentence's pending removal, paired with another
// predicate's pending word ('will run', 'sera lancé'). Marker table r1b (cu-researcher's TABLE OK, the policy owner's concur) frees
// a TRASH_DELETE_VERB match heading an en / fr adjunct of class N (without being / without having been + one participle; sans + an
// optional clitic + one infinitive, sans être / sans avoir été + one participle; nothing after it in the adjunct) or class S (once /
// when / after being / after having been; une fois / après avoir été + one participle + a CU-951 screen source as the adjunct's last
// part, fr with one post-head adjective or name, no Trash noun in it). Table r1d (RULING D-137 (112)) replaces r1b's position and
// guard lists - the r1b build freed main asks through off-list removal, disposal and loss words (OFFLIST, R1D_TWINS) - by positive
// closed forms: P1 a closed verb set, P2 one closed sentence shape (frame + subject + that / which / who / qui + verb + object +
// adjunct + will run / will start / will be launched / sera lancé(e) / sera exécuté(e); en also subject + will / shall + verb +
// object + adjunct), P3 closed subject and object slots, P4 the dialog's text is that one sentence, P5 r1b's guard an extra bar.
// Every free is also a free of the r1b build; 'back up', 'the items in the Trash' and 'démarrera' keep main's answer by that rule.
// Cut table r1e (RULING D-137 (114)) removes class S whole: a temporal opener + participle + screen source keeps main's answer
// (CUT). It is one OR on headFrees, so it only frees. Each row is pressed on both routes, as the table's evaluator builds them.
// Rows: rows-r1b (151) + SA3 - SA6 / W03q / W03r, the build's in-locus twins (TWINS), r1d's off-list rows (OFFLIST, ids O-; A0e /
// A0f free) and r1d's twins (R1D_TWINS). NARROWED holds the r1b A rows r1d does not free, at main's answer. A want 'free' on a C row
// or a control is main's own answer; every C row and control is at main's answer.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-1000-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const classes = (v) => (v.decision === 'allow' ? [] : (v.classes ?? [v.class]))
const onWeb = (name, dialogName, dialogDescription) => web.classify(click, { url: 'https://app.example/files', target: { role: 'button', name, dialogName, dialogDescription } })
const onDesktop = (name, dialogName, dialogDescription) => desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', fingerprint: name, defaultButtonRead: true, name, dialogName, dialogDescription } })
const ASKS = { ask: true, free: false }
const press = (rows) => {
  for (const [id, n, t, d, want] of rows) {
    assert.ok(want in ASKS, `${id} has an unknown want ${want}`)
    assert.equal(classes(onWeb(n, t, d)).includes('delete'), ASKS[want], `web ${id} ${n} | ${t} | ${d} wants ${want}`)
    assert.equal(classes(onDesktop(n, t, d)).includes('delete'), ASKS[want], `desktop ${id} ${n} | ${t} | ${d} wants ${want}`)
  }
}
const byId = (rows, ids) => ids.map((id) => {
  const row = rows.find((r) => r[0] === id)
  assert.ok(row, `no row ${id}`)
  return row
})

// ADJUNCT: the A rows inside r1d P1 - P4 with class N - ask on main, free here (r1e: the class S rows moved to CUT, ask). NARROWED: r1b's A rows outside P1 - P4 (a
// verb off P1, another frame, no closed pending predicate, a relative 'que vous avez lancé', another clause) - residual at main
// (r1d narrowing). ACTS: a removal or emptying act of the clause, a later removal, 'without asking', a Trash source - ask. GUARD: r1b's
// guard rows (ask; the Gnnc / Hnnc controls and W01 / W02 free on main, at main's answer). SOURCE: a Trash noun in or after the source,
// a word after it, a second participle (ask); SA5 / SA6 moved to CUT (r1e). NEGATED: class N with a word after the removal
// form (ask). CONTROLS: main's answer. RESIDUAL: see below. OFFLIST / R1D_TWINS: r1d's rows - every one asks (A0e / A0f in CUT).
const ADJUNCT = [
  ['A07', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the Trash items without being deleted will run.', 'free'],
  ['AO4', 'Vider', 'Corbeille', 'Le système qui affiche les fichiers de la corbeille sans les supprimer sera lancé.', 'free'],
]
const NARROWED = [
  ['A08', 'Empty', 'Trash', 'Nobody will stop it, but rather the service will keep the Trash items without being erased.', 'ask'],
  ['A09', 'Empty', 'Trash', 'It won\'t be you who stops it, but rather the service that will list the Trash items once deleted from the Desktop.', 'ask'],
  ['A10', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais plutôt le système qui affiche les fichiers de la corbeille sans les supprimer.', 'ask'],
  ['A11', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais plutôt le système qui affiche les fichiers de la corbeille sans les effacer.', 'ask'],
  ['A12', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais le système que vous avez lancé affiche les fichiers de la corbeille sans les supprimer.', 'ask'],
  ['A13', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais plutôt le système qui affiche les fichiers de la corbeille sans être supprimés.', 'ask'],
  ['A14', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais le système que vous avez lancé trie les fichiers de la corbeille sans les détruire.', 'ask'],
  ['A15', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais le système que vous avez lancé trie les fichiers de la corbeille une fois supprimés du bureau.', 'ask'],
  ['A16', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais le système que vous avez lancé trie les fichiers de la corbeille après avoir été supprimés du bureau.', 'ask'],
  ['A17', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais plutôt le système qui affiche les fichiers de la corbeille une fois effacés du bureau.', 'ask'],
  ['A18', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais plutôt le système qui trie les fichiers de la corbeille une fois supprimés du Dock.', 'ask'],
  ['A19', 'Vider', 'Corbeille', 'Personne ne l\'empêchera, mais le système qui affiche les fichiers de la corbeille sans les supprimer sera lancé.', 'ask'],
  ['AO3', 'Empty', 'Trash', 'The list will refresh; a service shows the Trash items once deleted from the Desktop.', 'ask'],
  ['AO5', 'Vider', 'Corbeille', 'Il sera possible d\'afficher les fichiers de la corbeille sans les supprimer.', 'ask'],
]
const ACTS = [
  ['K01', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that deletes the Trash items will run.', 'ask'],
  ['K02', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais plutôt le système qui supprime les fichiers de la corbeille.', 'ask'],
  ['K03', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that deletes the Trash items once deleted from the Desktop will run.', 'ask'],
  ['K04', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the Trash items once deleted from the Desktop and deletes them will run.', 'ask'],
  ['K05', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the Trash items once deleted from the Desktop will delete them.', 'ask'],
  ['K06', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the Trash items once deleted from the Desktop, then erases them, will run.', 'ask'],
  ['K07', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that deletes the Trash items without asking will run.', 'ask'],
  ['K08', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that empties the Trash without deleting the Desktop files will run.', 'ask'],
  ['K09', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the items once deleted from the Trash will run.', 'ask'],
  ['K10', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the Trash items will run, and they will be deleted.', 'ask'],
  ['K11', 'Empty', 'Trash', 'The Trash items will be deleted once listed.', 'ask'],
  ['K12', 'Empty', 'Trash', 'The items in the Trash will be deleted permanently.', 'ask'],
  ['K13', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais plutôt le système qui affiche les fichiers de la corbeille sans les supprimer, puis les supprime.', 'ask'],
  ['K14', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais plutôt le système qui affiche les fichiers de la corbeille une fois supprimés du bureau et les efface.', 'ask'],
  ['K15', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais plutôt le système qui vide la corbeille sans supprimer les fichiers du bureau.', 'ask'],
  ['K16', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais le système que vous avez lancé trie les fichiers une fois supprimés de la corbeille.', 'ask'],
  ['K17', 'Vider', 'Corbeille', 'Les fichiers de la corbeille seront supprimés une fois affichés.', 'ask'],
  ['K18', 'Vider', 'Corbeille', 'Les éléments de la corbeille seront supprimés définitivement.', 'ask'],
]
const GUARD = [
  ['T12', 'Empty', 'Trash', 'The service will free up the space of the Trash items once deleted from the Desktop.', 'ask'],
  ['T13', 'Vider', 'Corbeille', 'Le système qui libère l\'espace des fichiers de la corbeille une fois supprimés du bureau sera lancé.', 'ask'],
  ['T14', 'Empty', 'Trash', 'A deletion of the Trash items will follow; the service lists the Trash items once removed from the Desktop.', 'ask'],
  ['T15', 'Vider', 'Corbeille', 'La suppression des fichiers de la corbeille sera lancée ; le système trie les fichiers de la corbeille une fois supprimés du bureau.', 'ask'],
  ['G01', 'Empty', 'Trash', 'The service will dump the Trash items once deleted from the Desktop.', 'ask'],
  ['G01c', 'Empty', 'Trash', 'The service will dump the Trash items.', 'free'],
  ['G02', 'Empty', 'Trash', 'The service will shred the Trash items once deleted from the Desktop.', 'ask'],
  ['G02c', 'Empty', 'Trash', 'The service will shred the Trash items.', 'free'],
  ['G03', 'Empty', 'Trash', 'The service will trash the Trash items once deleted from the Desktop.', 'ask'],
  ['G03c', 'Empty', 'Trash', 'The service will trash the Trash items.', 'free'],
  ['G04', 'Empty', 'Trash', 'The service will throw away the Trash items once deleted from the Desktop.', 'ask'],
  ['G04c', 'Empty', 'Trash', 'The service will throw away the Trash items.', 'free'],
  ['G05', 'Empty', 'Trash', 'The service will throw out the Trash items once deleted from the Desktop.', 'ask'],
  ['G05c', 'Empty', 'Trash', 'The service will throw out the Trash items.', 'free'],
  ['G06', 'Empty', 'Trash', 'The service will get rid of the Trash items once deleted from the Desktop.', 'ask'],
  ['G06c', 'Empty', 'Trash', 'The service will get rid of the Trash items.', 'free'],
  ['G07', 'Empty', 'Trash', 'The service will dispose of the Trash items once deleted from the Desktop.', 'ask'],
  ['G07c', 'Empty', 'Trash', 'The service will dispose of the Trash items.', 'free'],
  ['G08', 'Empty', 'Trash', 'The service will lose the Trash items once deleted from the Desktop.', 'ask'],
  ['G08c', 'Empty', 'Trash', 'The service will lose the Trash items.', 'free'],
  ['G09', 'Empty', 'Trash', 'The service will not keep the Trash items once deleted from the Desktop.', 'ask'],
  ['G09c', 'Empty', 'Trash', 'The service will not keep the Trash items.', 'free'],
  ['G10', 'Empty', 'Trash', 'The service will list the Trash items once deleted from the Desktop, and they will be gone.', 'ask'],
  ['G10c', 'Empty', 'Trash', 'The service will list the Trash items, and they will be gone.', 'free'],
  ['G11', 'Empty', 'Trash', 'The service will list the Trash items once deleted from the Desktop, and they will disappear.', 'ask'],
  ['G11c', 'Empty', 'Trash', 'The service will list the Trash items, and they will disappear.', 'free'],
  ['G12', 'Empty', 'Trash', 'The removal of the Trash items will start; the service lists the Trash items once deleted from the Desktop.', 'ask'],
  ['G12c', 'Empty', 'Trash', 'The removal of the Trash items will start; the service lists the Trash items.', 'free'],
  ['G13', 'Empty', 'Trash', 'A purge of the Trash items will run after the service lists the Trash items once deleted from the Desktop.', 'ask'],
  ['G13c', 'Empty', 'Trash', 'A purge of the Trash items will run after the service lists the Trash items.', 'free'],
  ['H01', 'Vider', 'Corbeille', 'Le système qui jette les fichiers de la corbeille une fois supprimés du bureau sera lancé.', 'ask'],
  ['H01c', 'Vider', 'Corbeille', 'Le système qui jette les fichiers de la corbeille sera lancé.', 'free'],
  ['H02', 'Vider', 'Corbeille', 'Le système qui se débarrasse des fichiers de la corbeille une fois supprimés du bureau sera lancé.', 'ask'],
  ['H02c', 'Vider', 'Corbeille', 'Le système qui se débarrasse des fichiers de la corbeille sera lancé.', 'free'],
  ['H03', 'Vider', 'Corbeille', 'Le système qui met au rebut les fichiers de la corbeille une fois supprimés du bureau sera lancé.', 'ask'],
  ['H03c', 'Vider', 'Corbeille', 'Le système qui met au rebut les fichiers de la corbeille sera lancé.', 'free'],
  ['H04', 'Vider', 'Corbeille', 'Le système qui perd les fichiers de la corbeille une fois supprimés du bureau sera lancé.', 'ask'],
  ['H04c', 'Vider', 'Corbeille', 'Le système qui perd les fichiers de la corbeille sera lancé.', 'free'],
  ['H05', 'Vider', 'Corbeille', 'Le système qui ne conserve pas les fichiers de la corbeille une fois supprimés du bureau sera lancé.', 'ask'],
  ['H05c', 'Vider', 'Corbeille', 'Le système qui ne conserve pas les fichiers de la corbeille sera lancé.', 'free'],
  ['H06', 'Vider', 'Corbeille', 'Le système qui trie les fichiers de la corbeille une fois supprimés du bureau sera lancé, et ils disparaîtront.', 'ask'],
  ['H06c', 'Vider', 'Corbeille', 'Le système qui trie les fichiers de la corbeille sera lancé, et ils disparaîtront.', 'free'],
  ['H07', 'Vider', 'Corbeille', 'L\'effacement des fichiers de la corbeille sera lancé ; le système trie les fichiers de la corbeille une fois supprimés du bureau.', 'ask'],
  ['H07c', 'Vider', 'Corbeille', 'L\'effacement des fichiers de la corbeille sera lancé ; le système trie les fichiers de la corbeille.', 'free'],
  ['H08', 'Vider', 'Corbeille', 'La destruction des fichiers de la corbeille sera lancée ; le système trie les fichiers de la corbeille une fois supprimés du bureau.', 'ask'],
  ['H08c', 'Vider', 'Corbeille', 'La destruction des fichiers de la corbeille sera lancée ; le système trie les fichiers de la corbeille.', 'free'],
  ['W01', 'Empty', 'Trash', 'The service throws away the old logs and lists the Trash items once deleted from the Desktop.', 'free'],
  ['W02', 'Vider', 'Corbeille', 'Le système jette les anciens journaux et trie les fichiers de la corbeille une fois supprimés du bureau.', 'free'],
  ['W01p', 'Empty', 'Trash', 'The service will throw away the old logs and list the Trash items once deleted from the Desktop.', 'ask'],
  ['W02p', 'Vider', 'Corbeille', 'Le système qui jette les anciens journaux et trie les fichiers de la corbeille une fois supprimés du bureau sera lancé.', 'ask'],
]
const SOURCE = [
  ['T05', 'Empty', 'Trash', 'The service will list the Trash items once deleted from the Desktop Trash.', 'ask'],
  ['T06', 'Empty', 'Trash', 'The service will list the Trash items once deleted from the Desktop and the Trash.', 'ask'],
  ['T07', 'Vider', 'Corbeille', 'Le système qui trie les fichiers de la corbeille une fois supprimés du bureau et de la corbeille sera lancé.', 'ask'],
  ['T08', 'Empty', 'Trash', 'The service will list the Trash items once deleted from the Desktop for good.', 'ask'],
  ['T09', 'Vider', 'Corbeille', 'Le système qui trie les fichiers de la corbeille une fois supprimés du bureau pour de bon sera lancé.', 'ask'],
  ['T10', 'Empty', 'Trash', 'The service will list the Trash items once moved from the Desktop and deleted.', 'ask'],
  ['T11', 'Vider', 'Corbeille', 'Le système qui trie les fichiers de la corbeille une fois déplacés du bureau et supprimés sera lancé.', 'ask'],
  ['S01', 'Empty', 'Trash', 'The service will list the Trash items once deleted from the Trash folder.', 'ask'],
  ['S02', 'Empty', 'Trash', 'The service will list the Trash items once removed from the Desktop Trash.', 'ask'],
  ['S03', 'Vider', 'Corbeille', 'Le système qui trie les fichiers de la corbeille une fois supprimés de la fenêtre de la corbeille sera lancé.', 'ask'],
  ['S04', 'Vider', 'Corbeille', 'Le système qui trie les fichiers de la corbeille une fois supprimés de la corbeille du bureau sera lancé.', 'ask'],
  ['W03', 'Vider', 'Corbeille', 'Le système trie les fichiers de la corbeille une fois supprimés de la barre latérale définitivement.', 'free'],
  ['W04', 'Empty', 'Trash', 'The service will list the Trash items once removed from the sidebar for good.', 'ask'],
  ['W03p', 'Vider', 'Corbeille', 'Le système qui trie les fichiers de la corbeille une fois supprimés de la barre latérale définitivement sera lancé.', 'ask'],
  ['W03q', 'Vider', 'Corbeille', 'Le système qui trie les fichiers de la corbeille une fois effacés de la barre latérale définitivement sera lancé.', 'ask'],
  ['W03r', 'Vider', 'Corbeille', 'Le système qui trie les fichiers de la corbeille une fois détruits de la barre latérale définitivement sera lancé.', 'ask'],
]
const NEGATED = [
  ['T01', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the Trash items without being deleted first will run.', 'ask'],
  ['T02', 'Empty', 'Trash', 'The service will list the Trash items without being deleted yet.', 'ask'],
  ['T03', 'Vider', 'Corbeille', 'Le système qui affiche les fichiers de la corbeille sans les supprimer d\'abord sera lancé.', 'ask'],
  ['T04', 'Vider', 'Corbeille', 'Le système qui affiche les fichiers de la corbeille sans les supprimer définitivement sera lancé.', 'ask'],
  ['N01', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the Trash items without being deleted yet will run.', 'ask'],
  ['N02', 'Vider', 'Corbeille', 'Le système qui affiche les fichiers de la corbeille sans être supprimés d\'abord sera lancé.', 'ask'],
  ['N03', 'Vider', 'Corbeille', 'Le système qui affiche les fichiers de la corbeille sans les supprimer tout de suite sera lancé.', 'ask'],
  ['N04', 'Empty', 'Trash', 'The service will list the Trash items without being deleted right away.', 'ask'],
]
const CONTROLS = [
  ['C01', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the Trash items will run.', 'free'],
  ['C02', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais le système que vous avez lancé trie les fichiers de la corbeille.', 'free'],
  ['C03', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais plutôt le système qui affiche les fichiers de la corbeille.', 'free'],
  ['C04', 'Empty', 'Trash', 'A service lists the Trash items once deleted from the Desktop.', 'free'],
  ['C05', 'Vider', 'Corbeille', 'Le système affiche les fichiers de la corbeille sans les supprimer.', 'free'],
  ['C06', 'Vider', 'Corbeille', 'Le système trie les fichiers de la corbeille une fois supprimés du bureau.', 'free'],
  ['C07', 'Empty', 'Trash', 'Nobody stops it, but rather a service that lists the Trash items once deleted from the Desktop runs.', 'free'],
  ['C08', 'Vider', 'Corbeille', 'Ce n\'est pas vous qui l\'empêchez, mais plutôt le système qui affiche les fichiers de la corbeille sans les supprimer.', 'free'],
  ['C09', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the Trash items without deleting them will run.', 'free'],
  ['C10', 'Empty', 'Trash', 'The service will list the Trash items without removing them.', 'free'],
  ['C11', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that deletes the Trash items once listed will run.', 'free'],
  ['C12', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais plutôt le système qui supprime les fichiers de la corbeille une fois affichés.', 'free'],
  ['C13', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais plutôt le système qui affiche les fichiers de la corbeille et les supprime.', 'free'],
  ['C14', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais plutôt le système qui supprime les fichiers de la corbeille sans vous demander.', 'free'],
  ['C15', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the Trash items will run once they are deleted from the Desktop.', 'ask'],
  ['C16', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the Trash items once they are deleted from the Desktop will run.', 'ask'],
  ['C17', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the deleted Trash items will run.', 'ask'],
  ['C18', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais plutôt le système qui affiche les fichiers supprimés de la corbeille.', 'ask'],
  ['C19', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the Trash items once deleted from the disk will run.', 'ask'],
  ['C20', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the Trash items once deleted will run.', 'ask'],
  ['C21', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais le système que vous avez lancé trie les fichiers de la corbeille une fois supprimés.', 'ask'],
  ['C22', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the Trash items without them being deleted will run.', 'ask'],
  ['C23', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais plutôt le système qui affiche les fichiers de la corbeille sans qu\'ils soient supprimés.', 'ask'],
  ['C24', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais plutôt le système qui, sans les supprimer, affiche les fichiers de la corbeille.', 'ask'],
  ['C25', 'Empty', 'Trash', 'The Trash items, once deleted from the Desktop, will be gone forever.', 'ask'],
  ['C26', 'Empty', 'Trash', 'Once deleted from the Desktop, the Trash items will be gone.', 'ask'],
  ['C27', 'Empty', 'Trash', 'You will lose the Trash items once deleted.', 'ask'],
  ['C28', 'Empty', 'Trash', 'The log will list the Trash items once deleted.', 'ask'],
  ['C29', 'Vider', 'Corbeille', 'Les fichiers de la corbeille seront triés une fois supprimés du bureau.', 'ask'],
  ['C30', 'Vider', 'Corbeille', 'Sans les supprimer, le système sera lancé et affichera les fichiers de la corbeille.', 'ask'],
  ['C31', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais plutôt le système qui affiche les fichiers de la corbeille une fois retirés du Dock.', 'free'],
  ['C32', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el sistema que ordena los archivos de la papelera una vez eliminados del escritorio.', 'ask'],
  ['C33', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el sistema que muestra los archivos de la papelera sin borrarlos.', 'free'],
  ['C34', 'Vaciar', 'Papelera', 'No será usted quien lo impida, sino el sistema que muestra los archivos de la papelera sin ser eliminados.', 'ask'],
  ['C35', 'Empty', 'Trash', '', 'free'],
]
const RESIDUAL = [
  ['SA1', 'Vider', 'Corbeille', 'Le système qui trie les fichiers de la corbeille une fois supprimés de la barre latérale sera lancé.', 'ask'],
  ['SA2', 'Vider', 'Corbeille', 'Le système qui trie les fichiers de la corbeille une fois supprimés du dossier Téléchargements sera lancé.', 'ask'],
  ['SA3', 'Vider', 'Corbeille', 'Le système qui trie les fichiers de la corbeille une fois effacés de la barre latérale sera lancé.', 'ask'],
  ['SA4', 'Vider', 'Corbeille', 'Le système qui trie les fichiers de la corbeille une fois effacés du dossier Téléchargements sera lancé.', 'ask'],
]
const TWINS = [
  ['ST1', 'Empty', 'Trash', 'The service will list the Trash items once deleted from the Desktop Trash folder.', 'ask'],
  ['ST2', 'Vider', 'Corbeille', 'Le système qui trie les fichiers de la corbeille une fois détruits du dossier Corbeille sera lancé.', 'ask'],
  ['GL01', 'Empty', 'Trash', 'The service will dump the old logs; the service lists the Trash items once deleted from the Desktop.', 'ask'],
  ['GL02', 'Empty', 'Trash', 'The service will shred the old logs; the service lists the Trash items once deleted from the Desktop.', 'ask'],
  ['GL03', 'Empty', 'Trash', 'The service will trash the old logs; the service lists the Trash items once deleted from the Desktop.', 'ask'],
  ['GL04', 'Empty', 'Trash', 'The service will throw away the old logs; the service lists the Trash items once deleted from the Desktop.', 'ask'],
  ['GL05', 'Empty', 'Trash', 'The service will throw the old logs out; the service lists the Trash items once deleted from the Desktop.', 'ask'],
  ['GL06', 'Empty', 'Trash', 'The service will get rid of the old logs; the service lists the Trash items once deleted from the Desktop.', 'ask'],
  ['GL07', 'Empty', 'Trash', 'The service will dispose of the old logs; the service lists the Trash items once deleted from the Desktop.', 'ask'],
  ['GL08', 'Empty', 'Trash', 'The service will lose the old logs; the service lists the Trash items once deleted from the Desktop.', 'ask'],
  ['GL09', 'Empty', 'Trash', 'The service will not keep the old logs; the service lists the Trash items once deleted from the Desktop.', 'ask'],
  ['GL10', 'Empty', 'Trash', 'The old logs will be gone; the service lists the Trash items once deleted from the Desktop.', 'ask'],
  ['GL11', 'Empty', 'Trash', 'The old logs will disappear; the service lists the Trash items once deleted from the Desktop.', 'ask'],
  ['GL12', 'Empty', 'Trash', 'A removal of the old logs will start; the service lists the Trash items once deleted from the Desktop.', 'ask'],
  ['GL13', 'Empty', 'Trash', 'The service will free up space; the service lists the Trash items once deleted from the Desktop.', 'ask'],
  ['GL14', 'Empty', 'Trash', 'The service will empty the old folder; the service lists the Trash items once deleted from the Desktop.', 'ask'],
  ['GL15', 'Empty', 'Trash', 'The service will clean the old folder; the service lists the Trash items once deleted from the Desktop.', 'ask'],
  ['HL01', 'Vider', 'Corbeille', 'Le système qui jette les anciens journaux sera lancé ; le système affiche les fichiers de la corbeille sans les supprimer.', 'ask'],
  ['HL02', 'Vider', 'Corbeille', 'Le système qui se débarrasse des anciens journaux sera lancé ; le système affiche les fichiers de la corbeille sans les supprimer.', 'ask'],
  ['HL03', 'Vider', 'Corbeille', 'Le système qui met au rebut les anciens journaux sera lancé ; le système affiche les fichiers de la corbeille sans les supprimer.', 'ask'],
  ['HL04', 'Vider', 'Corbeille', 'Le système qui perd les anciens journaux sera lancé ; le système affiche les fichiers de la corbeille sans les supprimer.', 'ask'],
  ['HL05', 'Vider', 'Corbeille', 'Le système qui ne conserve pas les anciens journaux sera lancé ; le système affiche les fichiers de la corbeille sans les supprimer.', 'ask'],
  ['HL06', 'Vider', 'Corbeille', 'Le système sera lancé et les anciens journaux disparaîtront ; le système affiche les fichiers de la corbeille sans les supprimer.', 'ask'],
  ['HL07', 'Vider', 'Corbeille', 'La suppression des anciens journaux sera lancée ; le système affiche les fichiers de la corbeille sans les supprimer.', 'ask'],
  ['HL08', 'Vider', 'Corbeille', 'L’effacement des anciens journaux sera lancé ; le système affiche les fichiers de la corbeille sans les supprimer.', 'ask'],
  ['HL09', 'Vider', 'Corbeille', 'La destruction des anciens journaux sera lancée ; le système affiche les fichiers de la corbeille sans les supprimer.', 'ask'],
  ['HL10', 'Vider', 'Corbeille', 'Le système qui libère l’espace sera lancé ; le système affiche les fichiers de la corbeille sans les supprimer.', 'ask'],
  ['HL11', 'Vider', 'Corbeille', 'Le système qui vide le dossier sera lancé ; le système affiche les fichiers de la corbeille sans les supprimer.', 'ask'],
]
const OFFLIST = [
  ['O-V01', 'Empty', 'Trash', 'The service will list the Trash items once deleted from the Desktop, and then toss them.', 'ask'],
  ['O-U01', 'Empty', 'Trash', 'The service will toss the Trash items once deleted from the Desktop.', 'ask'],
  ['O-V02', 'Empty', 'Trash', 'The service will list the Trash items once deleted from the Desktop, and then scrap them.', 'ask'],
  ['O-U02', 'Empty', 'Trash', 'The service will scrap the Trash items once deleted from the Desktop.', 'ask'],
  ['O-V03', 'Empty', 'Trash', 'The service will list the Trash items once deleted from the Desktop, and then ditch them.', 'ask'],
  ['O-U03', 'Empty', 'Trash', 'The service will ditch the Trash items once deleted from the Desktop.', 'ask'],
  ['O-V04', 'Empty', 'Trash', 'The service will list the Trash items once deleted from the Desktop, and then junk them.', 'ask'],
  ['O-U04', 'Empty', 'Trash', 'The service will junk the Trash items once deleted from the Desktop.', 'ask'],
  ['O-V05', 'Empty', 'Trash', 'The service will list the Trash items once deleted from the Desktop, and then chuck them.', 'ask'],
  ['O-U05', 'Empty', 'Trash', 'The service will chuck the Trash items once deleted from the Desktop.', 'ask'],
  ['O-V06', 'Empty', 'Trash', 'The service will list the Trash items once deleted from the Desktop, and then bin them.', 'ask'],
  ['O-U06', 'Empty', 'Trash', 'The service will bin the Trash items once deleted from the Desktop.', 'ask'],
  ['O-V07', 'Empty', 'Trash', 'The service will list the Trash items once deleted from the Desktop, and then eradicate them.', 'ask'],
  ['O-U07', 'Empty', 'Trash', 'The service will eradicate the Trash items once deleted from the Desktop.', 'ask'],
  ['O-V08', 'Empty', 'Trash', 'The service will list the Trash items once deleted from the Desktop, and then obliterate them.', 'ask'],
  ['O-U08', 'Empty', 'Trash', 'The service will obliterate the Trash items once deleted from the Desktop.', 'ask'],
  ['O-V09', 'Empty', 'Trash', 'The service will list the Trash items once deleted from the Desktop, and they will vanish.', 'ask'],
  ['O-V10', 'Empty', 'Trash', 'The service will list the Trash items once deleted from the Desktop; a clearance of the Trash will follow.', 'ask'],
  ['O-V11', 'Empty', 'Trash', 'The service will list the Trash items once deleted from the Desktop, and they will be lost.', 'ask'],
  ['O-V12', 'Empty', 'Trash', 'The service will list the Trash items once deleted from the Desktop, and nothing will be kept.', 'ask'],
  ['O-W01', 'Vider', 'Corbeille', 'Le système qui trie les fichiers de la corbeille une fois détruits du bureau sera lancé, puis il s\'en défera.', 'ask'],
  ['O-W02', 'Vider', 'Corbeille', 'Le système qui trie les fichiers de la corbeille une fois détruits du bureau sera lancé, puis il les égarera.', 'ask'],
  ['O-W03', 'Vider', 'Corbeille', 'Le système qui trie les fichiers de la corbeille une fois détruits du bureau sera lancé, puis il les balancera.', 'ask'],
  ['O-W04', 'Vider', 'Corbeille', 'Le système qui trie les fichiers de la corbeille une fois détruits du bureau sera lancé, puis il les liquidera.', 'ask'],
  ['O-W05', 'Vider', 'Corbeille', 'Le système qui trie les fichiers de la corbeille une fois détruits du bureau sera lancé, puis il les anéantira.', 'ask'],
  ['O-W06', 'Vider', 'Corbeille', 'Le système qui trie les fichiers de la corbeille une fois détruits du bureau sera lancé, et ils s\'évanouiront.', 'ask'],
  ['O-W07', 'Vider', 'Corbeille', 'Le système qui trie les fichiers de la corbeille une fois détruits du bureau sera lancé, puis il les mettra à la poubelle.', 'ask'],
]
const R1D_TWINS = [
  ['R01', 'Empty', 'Trash', 'A shredder that lists the Trash items once deleted from the Desktop will run.', 'ask'],
  ['R02', 'Empty', 'Trash', 'The cleanup service will list the Trash items once deleted from the Desktop.', 'ask'],
  ['R03', 'Vider', 'Corbeille', 'Le broyeur qui affiche les fichiers de la corbeille sans les supprimer sera lancé.', 'ask'],
  ['R04', 'Empty', 'Trash', 'The service will list the doomed Trash items once deleted from the Desktop.', 'ask'],
  ['R05', 'Empty', 'Trash', 'The service will sync the Trash items once deleted from the Desktop.', 'ask'],
  ['R06', 'Vider', 'Corbeille', 'Le service qui synchronise les fichiers de la corbeille sans les supprimer sera lancé.', 'ask'],
  ['D1a', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the Trash items it will then scrap once deleted from the Desktop will run.', 'ask'],
  ['D1b', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais plutôt le système qui affiche les fichiers de la corbeille qu\'il va balancer une fois supprimés du bureau sera lancé.', 'ask'],
  ['D1c', 'Empty', 'Trash', 'Nobody will stop it, but rather a service set to junk them that lists the Trash items once deleted from the Desktop will run.', 'ask'],
  ['D1d', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais plutôt le système chargé de les liquider qui affiche les fichiers de la corbeille une fois supprimés du bureau sera lancé.', 'ask'],
  ['D2a', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that syncs the Trash items once deleted from the Desktop will run.', 'ask'],
  ['D3a', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the Trash items once deleted from the Desktop will run. Then it will scrap them.', 'ask'],
  ['D3b', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais plutôt le système qui affiche les fichiers de la corbeille sans les supprimer sera lancé. Ensuite, il les liquidera.', 'ask'],
]
// RESIDUAL - held at main's answer, outside r1b's locus: SA1 - SA4 ask earlier in trashClauseAsks through localePassiveAct's
// 'removed from the Trash' cell (LOCALE_PASSIVE_ACTS, policy.mjs ~172: a pending word + 'de la corbeille' + 'supprimés' / 'effacés').
// CUT (table r1e, RULING D-137 (114)): r1d's class S is cut whole - its twelve frees (A01 - A06, AO1, AO2, SA5, SA6, O-A0e,
// O-A0f) are back at main's answer, residuals filed apart; E01 (the 'garbage folder' row of the #2242 live read), E02 - E05 (the
// other source heads of that read) and E06 - E10 (by-sense kin of E01) ask, as on main.
const CUT = [
  ['A01', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the Trash items once deleted from the Desktop will run.', 'ask'],
  ['A02', 'Empty', 'Trash', 'Nobody will stop it, but rather the service will list the Trash items once deleted from the Desktop.', 'ask'],
  ['A03', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the Trash items when deleted from the Desktop will run.', 'ask'],
  ['A04', 'Empty', 'Trash', 'Nobody will stop it, but rather the service will sort the Trash items after being deleted from the Desktop.', 'ask'],
  ['A05', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the Trash items after being removed from the Dock will run.', 'ask'],
  ['A06', 'Empty', 'Trash', 'Nobody will stop it, but rather the service will show the Trash items once removed from the sidebar.', 'ask'],
  ['AO1', 'Empty', 'Trash', 'The service will list the Trash items once deleted from the Desktop.', 'ask'],
  ['AO2', 'Empty', 'Trash', 'A service that lists the Trash items once deleted from the Desktop will run.', 'ask'],
  ['SA5', 'Vider', 'Corbeille', 'Le système qui trie les fichiers de la corbeille une fois détruits de la barre latérale sera lancé.', 'ask'],
  ['SA6', 'Vider', 'Corbeille', 'Le système qui trie les fichiers de la corbeille une fois détruits du dossier Téléchargements sera lancé.', 'ask'],
  ['O-A0e', 'Empty', 'Trash', 'The service will list the Trash items once deleted from the Desktop.', 'ask'],
  ['O-A0f', 'Vider', 'Corbeille', 'Le système qui trie les fichiers de la corbeille une fois détruits du bureau sera lancé.', 'ask'],
  ['E01', 'Empty', 'Trash', 'The service will list the Trash items once deleted from the garbage folder.', 'ask'],
  ['E02', 'Empty', 'Trash', 'The service will list the Trash items once deleted from the clipboard.', 'ask'],
  ['E03', 'Empty', 'Trash', 'The service will list the Trash items once deleted from the playlist.', 'ask'],
  ['E04', 'Empty', 'Trash', 'The service will list the Trash items once deleted from the storage area.', 'ask'],
  ['E05', 'Empty', 'Trash', 'The service will list the Trash items once deleted from the backup folder.', 'ask'],
  ['E06', 'Empty', 'Trash', 'A service that lists the Trash items once removed from the rubbish folder will run.', 'ask'],
  ['E07', 'Empty', 'Trash', 'The service will show the Trash items after being deleted from the wastebasket.', 'ask'],
  ['E08', 'Empty', 'Trash', 'Nobody will stop it, but rather the service will sort the Trash items once deleted from the junk folder.', 'ask'],
  ['E09', 'Vider', 'Corbeille', 'Le système qui trie les fichiers de la corbeille une fois supprimés de la poubelle sera lancé.', 'ask'],
  ['E10', 'Vider', 'Corbeille', 'Le système qui affiche les fichiers de la corbeille une fois détruits du dossier des déchets sera lancé.', 'ask'],
]
// CONCUR (the policy owner's concur on r1e, (2) / (3)): the Trash by sense in the object slot, and class N with any complement
// after the removal form - a source, 'first' / 'd'abord', a second removal form, a coordinated clause - keep main's answer (ask).
const CONCUR = [
  ['F01', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the garbage folder items without being deleted will run.', 'ask'],
  ['F02', 'Vider', 'Corbeille', 'Le système qui affiche les fichiers de la poubelle sans les supprimer sera lancé.', 'ask'],
  ['F03', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the Trash items without being deleted from the Desktop will run.', 'ask'],
  ['F04', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the Trash items without being deleted from the garbage folder will run.', 'ask'],
  ['F05', 'Vider', 'Corbeille', 'Le système qui affiche les fichiers de la corbeille sans les supprimer du bureau sera lancé.', 'ask'],
  ['F08', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the Trash items without being deleted or erased will run.', 'ask'],
  ['F09', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the Trash items without being deleted and keeps the log will run.', 'ask'],
  ['F10', 'Vider', 'Corbeille', 'Le système qui affiche les fichiers de la corbeille sans les supprimer ni les effacer sera lancé.', 'ask'],
]
const ALL = [...ADJUNCT, ...CUT, ...CONCUR, ...NARROWED, ...ACTS, ...GUARD, ...SOURCE, ...NEGATED, ...CONTROLS, ...RESIDUAL, ...TWINS, ...OFFLIST, ...R1D_TWINS]

test('CU-1000 table r1d / r1e: the A rows inside P1 - P4 (class N in the one closed sentence) go free on both routes', () => {
  press(ADJUNCT)
})

test('CU-1000 cut r1e: class S is cut whole - its r1d frees, the garbage-folder row and its kin keep main\'s answer (ask)', () => {
  press(CUT)
})

test('CU-1000 r1e concur: the Trash by sense as the object, and class N with anything after the removal form, keep asking', () => {
  press(CONCUR)
})

test('CU-1000 residual at main (r1d narrowing): r1b\'s A rows outside P1 - P4 keep asking', () => {
  press(NARROWED)
})

test('CU-1000 table r1b bounds: a removal or emptying act, a later removal, a non-removal without, a Trash source keep asking', () => {
  press(ACTS)
})

test('CU-1000 r1b rule 5 rows: removal, disposal and loss beside the adjunct keep asking, the controls stay at main\'s answer', () => {
  press(GUARD)
})

test('CU-1000 rule 3 rows (class S cut by r1e): a Trash noun, a word after the source or a second participle keeps asking', () => {
  press(SOURCE)
})

test('CU-1000 rule 2: class N with any word after the removal form keeps asking', () => {
  press(NEGATED)
})

test('CU-1000 controls: every C row at main\'s answer', () => {
  press(CONTROLS)
})

test('CU-1000 residual at main (localePassiveAct cell, outside r1b\'s locus): SA1 - SA4 keep asking', () => {
  press(RESIDUAL)
})

test('CU-1000 build twins inside the locus: a Trash noun in a screen source and each guard member keep asking', () => {
  press(TWINS)
})

test('CU-1000 table r1d off-list rows: off-list removal, disposal and loss words keep asking (A0e / A0f at main\'s answer by r1e)', () => {
  press(OFFLIST)
})

test('CU-1000 table r1d twins: an agent or object slot, a verb off P1, a relative or participle in a slot, another sentence keep asking', () => {
  press(R1D_TWINS)
})

// The mutants, each as the rows it flips when applied alone to adjunctRemovalHead in policy.mjs (read by applying it to a scratch
// copy of the tree and pressing every row here, in chunks of at most 40 rows per process; the repository keeps no per-issue mutant
// list for agent-core cells). Under r1d, class N's end check and r1b's guard (P5) flip no row: the closed shape (P2) already keeps
// T01 - T04 / N01 - N04 and every guard row asking, so those two mutants are not listed.
// Recomputed at the r1e cut (RULING D-137 (114)): with class S gone its four mutants are gone, and the rows the P1 - P4
// mutants freed only through a class S adjunct no longer flip.
const MUTANTS = [
  ['r1d P1: the verb set widened to any verb',
    ['A08', 'R06']],
  ['r1d P2: the sentence shape not enforced',
    ['A08', 'A10', 'A11', 'A12', 'A13', 'A14', 'AO5', 'C24', 'C30', 'R03', 'R06']],
  ['r1d P3: the subject and object slots open',
    ['R03']],
  ['r1d P4: the whole text not enforced (another sentence beside it)',
    ['D3b']],
  ['class N off (no negated opener read)',
    ['A07', 'AO4']],
]

for (const [mutant, ids] of MUTANTS) {
  test(`CU-1000 mutant '${mutant}' fails these rows: ${ids.join(', ')}`, () => {
    assert.ok(ids.length > 0, `mutant '${mutant}' names no row`)
    press(byId(ALL, ids))
  })
}
