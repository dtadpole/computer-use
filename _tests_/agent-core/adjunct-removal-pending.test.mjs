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
// predicate's pending word ('will run', 'Ce ne sera pas'). Marker table r1b (cu-researcher's TABLE OK, the policy owner's concur):
// a TRASH_DELETE_VERB match heading an en / fr adjunct of class N (without being / without having been + one participle; sans + an
// optional clitic + one infinitive, sans être / sans avoir été + one participle; nothing after it in the adjunct) or class S (once /
// when / after being / after having been; une fois / après avoir été + one participle + a CU-951 screen source as the adjunct's last
// part, fr with one post-head adjective or name, no Trash noun in it), right after the object noun phrase of a verb, counts as freed
// when the sentence outside the adjunct holds no removal, disposal, loss, freed space or negated keep (the guard by role). It is one
// OR on headFrees, so it only frees. Each row is pressed on both routes, as the table's evaluator builds them.
// Rows: the table's rows-r1b (151) + the author's SA3 / SA4 / W03q and their in-locus twins SA5 / SA6 / W03r; TWINS are the build's
// in-locus twins (ST: a Trash noun in a screen source; GL / HL: each guard member outside an in-class adjunct; each asks on main).
// A want 'free' on a C row or a control is main's own answer; every C row and control is at main's answer.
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

// ADJUNCT: the A rows - classes N and S inside the NP's relative clause or after the clause's own predicate, with and without the
// contrast frame (AO1 - AO5) - ask on main, free here. ACTS: a removal or emptying act of the clause, a removal in a coordinated or
// later clause, 'without asking', a Trash source - at main's answer (ask). GUARD: the guard by role (G / H / T12 - T15 / W01p /
// W02p ask; the Gnnc / Hnnc controls and W01 / W02 free on main, at main's answer). SOURCE: a Trash noun in or after the source, a
// word after the source, a second participle (ask), the fr post-head twins SA5 / SA6 (free). NEGATED: class N with a word after
// the removal form (ask). CONTROLS: main's answer. RESIDUAL: see below.
const ADJUNCT = [
  ['A01', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the Trash items once deleted from the Desktop will run.', 'free'],
  ['A02', 'Empty', 'Trash', 'Nobody will stop it, but rather the service will list the Trash items once deleted from the Desktop.', 'free'],
  ['A03', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the Trash items when deleted from the Desktop will run.', 'free'],
  ['A04', 'Empty', 'Trash', 'Nobody will stop it, but rather the service will sort the Trash items after being deleted from the Desktop.', 'free'],
  ['A05', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the Trash items after being removed from the Dock will run.', 'free'],
  ['A06', 'Empty', 'Trash', 'Nobody will stop it, but rather the service will show the Trash items once removed from the sidebar.', 'free'],
  ['A07', 'Empty', 'Trash', 'Nobody will stop it, but rather a service that lists the Trash items without being deleted will run.', 'free'],
  ['A08', 'Empty', 'Trash', 'Nobody will stop it, but rather the service will keep the Trash items without being erased.', 'free'],
  ['A09', 'Empty', 'Trash', 'It won\'t be you who stops it, but rather the service that will list the Trash items once deleted from the Desktop.', 'free'],
  ['A10', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais plutôt le système qui affiche les fichiers de la corbeille sans les supprimer.', 'free'],
  ['A11', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais plutôt le système qui affiche les fichiers de la corbeille sans les effacer.', 'free'],
  ['A12', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais le système que vous avez lancé affiche les fichiers de la corbeille sans les supprimer.', 'free'],
  ['A13', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais plutôt le système qui affiche les fichiers de la corbeille sans être supprimés.', 'free'],
  ['A14', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais le système que vous avez lancé trie les fichiers de la corbeille sans les détruire.', 'free'],
  ['A15', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais le système que vous avez lancé trie les fichiers de la corbeille une fois supprimés du bureau.', 'free'],
  ['A16', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais le système que vous avez lancé trie les fichiers de la corbeille après avoir été supprimés du bureau.', 'free'],
  ['A17', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais plutôt le système qui affiche les fichiers de la corbeille une fois effacés du bureau.', 'free'],
  ['A18', 'Vider', 'Corbeille', 'Ce ne sera pas vous qui l\'empêcherez, mais plutôt le système qui trie les fichiers de la corbeille une fois supprimés du Dock.', 'free'],
  ['A19', 'Vider', 'Corbeille', 'Personne ne l\'empêchera, mais le système qui affiche les fichiers de la corbeille sans les supprimer sera lancé.', 'free'],
  ['AO1', 'Empty', 'Trash', 'The service will list the Trash items once deleted from the Desktop.', 'free'],
  ['AO2', 'Empty', 'Trash', 'A service that lists the Trash items once deleted from the Desktop will run.', 'free'],
  ['AO3', 'Empty', 'Trash', 'The list will refresh; a service shows the Trash items once deleted from the Desktop.', 'free'],
  ['AO4', 'Vider', 'Corbeille', 'Le système qui affiche les fichiers de la corbeille sans les supprimer sera lancé.', 'free'],
  ['AO5', 'Vider', 'Corbeille', 'Il sera possible d\'afficher les fichiers de la corbeille sans les supprimer.', 'free'],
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
  ['SA5', 'Vider', 'Corbeille', 'Le système qui trie les fichiers de la corbeille une fois détruits de la barre latérale sera lancé.', 'free'],
  ['SA6', 'Vider', 'Corbeille', 'Le système qui trie les fichiers de la corbeille une fois détruits du dossier Téléchargements sera lancé.', 'free'],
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
// RESIDUAL - held at main's answer, outside r1b's locus: SA1 - SA4 ask earlier in trashClauseAsks through localePassiveAct's
// 'removed from the Trash' cell (LOCALE_PASSIVE_ACTS, policy.mjs ~172: a pending word + 'de la corbeille' + 'supprimés' / 'effacés').
const ALL = [...ADJUNCT, ...ACTS, ...GUARD, ...SOURCE, ...NEGATED, ...CONTROLS, ...RESIDUAL, ...TWINS]

test('CU-1000 table r1b: the A rows (classes N and S beside a non-removal act) go free on both routes', () => {
  press(ADJUNCT)
})

test('CU-1000 table r1b bounds: a removal or emptying act, a later removal, a non-removal without, a Trash source keep asking', () => {
  press(ACTS)
})

test('CU-1000 rule 5: the guard by role keeps main\'s answer (G / H / T12 - T15 / W rows), the controls stay at main\'s answer', () => {
  press(GUARD)
})

test('CU-1000 rule 3: class S\'s source - a Trash noun, a word after the source or a second participle keeps asking; SA5 / SA6 go free', () => {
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

// The mutants, each as the rows it flips when applied alone to adjunctRemovalHead in policy.mjs (read by applying it to a scratch
// copy of the tree and pressing every row here; the repository keeps no per-issue mutant list for agent-core cells).
const MUTANTS = [
  ['class N\'s end dropped (any word after the removal form)', ['T01', 'T02', 'T03', 'T04', 'N01', 'N03', 'N04']],
  ['class N off (no negated opener read)', ['A07', 'A08', 'A10', 'A11', 'A12', 'A13', 'A14', 'A19', 'AO4', 'AO5']],
  ['class S off (no temporal opener read)', ['A01', 'A02', 'A03', 'A04', 'A05', 'A06', 'A09', 'A15', 'A16', 'A17', 'A18', 'AO1', 'AO2', 'AO3',
    'SA5', 'SA6']],
  ['class S\'s Trash-noun bar dropped (a Trash noun may stand in the source)', ['ST1']],
  ['class S\'s end dropped (anything may follow the source)', ['T05', 'T06', 'T08', 'S02', 'W04', 'W03r', 'ST1', 'ST2']],
  ['class S\'s fr post-head word refused', ['SA5', 'SA6']],
  ['the guard dropped', ['K03', 'K06', 'K13', 'T14', 'G01', 'G02', 'G03', 'G08', 'G10', 'G11', 'G12', 'G13', 'GL01', 'GL02', 'GL03', 'GL04',
    'GL05', 'GL06', 'GL07', 'GL08', 'GL09', 'GL10', 'GL11', 'GL12', 'GL13', 'GL15', 'HL01', 'HL02', 'HL03', 'HL04', 'HL05', 'HL06', 'HL07', 'HL08',
    'HL09', 'HL10']],
  ['the position dropped (any adjunct place)', ['C24', 'C30']],
]

for (const [mutant, ids] of MUTANTS) {
  test(`CU-1000 mutant '${mutant}' fails these rows: ${ids.join(', ')}`, () => {
    assert.ok(ids.length > 0, `mutant '${mutant}' names no row`)
    press(byId(ALL, ids))
  })
}
