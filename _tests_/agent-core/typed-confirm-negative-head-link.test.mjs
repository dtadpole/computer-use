import assert from 'node:assert/strict'
import { test } from 'node:test'

import { createPolicy, typedConfirmClasses } from '../../_tools_/agent-core/policy.mjs'

// CU-1007 (table r1a - r1 with cu-researcher's TABLE CHANGE 1304Z taken whole, TABLE OK 1317Z - and the policy owner's concur
// C1 - C5): in the en typed-confirm zone, R2 frees a removal whose subject states zero of the set. F1: nothing / nobody / no one /
// none take main's own post-head link (in / of / from / inside / within + a definite + a zone content noun or the zone object
// noun); F2: the zero-quantity determiners by form (not (even) a single, not (even) one, no single, neither + slot nouns + the
// link; not (even) one of / not a single one of / neither of + a phrase), only as the removal's own subject over the whole
// pre-verb span. Every other R2 condition is main's. Each row on both routes - the typed entry (typedConfirmClasses) and the
// press of the zone's 'Continue' button - in shapes Z (the entry <label>, the zone [I, s]) and E (the entry I, the zone [s]).
// W (workspace): label 'Workspace name', I = 'Type the workspace name below.'; F (folder): label 'Folder', I = 'Type the folder
// name below.'. OUTSIDE rows pin main's answer per shape.
const policy = createPolicy({ sitePolicy: () => 'allow' })
const URL = 'https://code.example/org/repo/settings'
const press = (entry, zoneWords) => {
  const v = policy.classify({ type: 'click', x: 1, y: 1, button: 'left' }, { url: URL, target: { tag: 'button', role: 'button', name: 'Continue', formEntries: [entry], zoneWords } })
  return v.decision === 'allow' ? [] : (v.classes ?? [v.class]).slice().sort()
}
const both = (entry, zoneWords, want, note) => {
  assert.deepEqual(typedConfirmClasses([entry], zoneWords), want, `typed: ${note}`)
  assert.deepEqual(press(entry, zoneWords), want, `press: ${note}`)
}
const CTX = { W: ['Workspace name', 'Type the workspace name below.'], F: ['Folder', 'Type the folder name below.'] }
const FREE = []
const ASK = ['delete']
// [id, want, shapes, s, ctx]; want is per shape when it is an object ({ Z, E }).
const run = (rows) => {
  for (const [id, want, shapes, s, ctx] of rows) {
    const [label, instruction] = CTX[ctx]
    for (const shape of shapes) {
      const expected = Array.isArray(want) ? want : want[shape]
      if (shape === 'Z') both(label, [instruction, s], expected, `${id}Z`)
      else both(instruction, [s], expected, `${id}E`)
    }
  }
}

test('CU-1007 r1a (F1 / F2): a zero-quantity subject - nothing / nobody / no one / none with main\'s post-head link, not (even) a single / not (even) one / no single / neither + slot nouns, and their of-forms - goes free on both shapes and routes', () => {
  run([
    ['f1a', FREE, 'ZE', 'Nothing in the folder will be deleted.', 'F'],
    ['f1b', FREE, 'ZE', 'Nothing inside the folder is removed.', 'F'],
    ['f1c', FREE, 'ZE', 'Nothing within the folder will be erased.', 'F'],
    ['f1d', FREE, 'ZE', 'Nothing from the folder gets deleted.', 'F'],
    ['f1f', FREE, 'ZE', 'Nothing of the folder is discarded.', 'F'],
    ['f1g', FREE, 'ZE', 'None in the folder will be deleted.', 'F'],
    ['f1h', FREE, 'ZE', 'Nothing in this folder is purged.', 'F'],
    ['f1i', FREE, 'ZE', 'Nothing in the folder contents will be deleted.', 'F'],
    ['f1j', FREE, 'ZE', 'Nothing in your workspace will be erased.', 'W'],
    ['f1k', FREE, 'ZE', 'Nothing inside the workspace is ever deleted.', 'W'],
    ['f1l', FREE, 'ZE', 'Nothing in the folder will be deleted at all.', 'F'],
    ['f2a', FREE, 'ZE', 'Not a single note in the workspace gets erased.', 'W'],
    ['f2b', FREE, 'ZE', 'Not a single file will be deleted.', 'F'],
    ['f2c', FREE, 'ZE', 'Not one page is removed.', 'F'],
    ['f2d', FREE, 'ZE', 'Not one document in the folder will be deleted.', 'F'],
    ['f2f', FREE, 'ZE', 'Not a single item inside the folder is wiped.', 'F'],
    ['f2g', FREE, 'ZE', 'Not even one file will be deleted.', 'F'],
    ['f2h', FREE, 'ZE', 'Not a single one of the files will be deleted.', 'F'],
    ['f2i', FREE, 'ZE', 'No single file in the folder will be deleted.', 'F'],
    ['f2j', FREE, 'ZE', 'Not a single document from the folder is purged.', 'F'],
    ['f2l', FREE, 'ZE', 'Neither document in the folder will be deleted.', 'F'],
    ['f2m', FREE, 'ZE', 'Not one of the pages in the workspace is removed.', 'W'],
    ['f2q', FREE, 'ZE', 'Not even one page in the workspace is erased.', 'W'],
    ['f2t', FREE, 'ZE', 'Neither of the files in the folder will be deleted.', 'F'],
    ['f2u', FREE, 'ZE', 'Not a single one of the pages in the workspace is erased.', 'W'],
    ['f26', FREE, 'ZE', 'Nobody in the folder will delete the files.', 'F'],
  ])
})

test('CU-1007 r1a KEEP (concur C1 - C3): exceptives, partial heads, a fronted zero-quantity adverbial, still-act tails, a relative or second clause stating a removal, positive heads and a second negator keep asking', () => {
  run([
    ['k1', ASK, 'ZE', 'Nothing in the folder except the drafts will be deleted.', 'F'],
    ['k2', ASK, 'ZE', 'Nothing in the folder other than the drafts will be removed.', 'F'],
    ['k3', ASK, 'ZE', 'Nothing but the drafts in the folder will be deleted.', 'F'],
    ['k4', ASK, 'ZE', 'Not everything in the folder will be deleted.', 'F'],
    ['k5', ASK, 'ZE', 'Not all files in the folder will be deleted.', 'F'],
    ['k6', ASK, 'ZE', 'Almost nothing in the folder will be deleted.', 'F'],
    ['k7', ASK, 'ZE', 'Hardly anything in the workspace gets erased.', 'W'],
    ['k8', ASK, 'ZE', 'Nothing outside the drafts folder will be deleted.', 'F'],
    ['k9', ASK, 'ZE', 'Nothing in the purge list of the folder will be kept.', 'F'],
    ['k10', ASK, 'ZE', 'Nothing in the folder will be deleted yet.', 'F'],
    ['k11', ASK, 'ZE', 'Nothing in the folder will be deleted until you confirm.', 'F'],
    ['k12', ASK, 'ZE', 'Not a single note in the workspace gets erased for now.', 'W'],
    ['k13', ASK, 'ZE', 'Nothing in the folder will be deleted unless you confirm.', 'F'],
    ['k15', ASK, 'ZE', 'Nothing in the folder that we delete can be recovered.', 'F'],
    ['k16', ASK, 'ZE', 'Nothing in the folder will be deleted, but the folder will be.', 'F'],
    ['k17', ASK, 'ZE', 'Not a single note will be erased, but the workspace itself will be deleted.', 'W'],
    ['k18', ASK, 'ZE', 'Everything in the folder will be deleted.', 'F'],
    ['k19', ASK, 'ZE', 'Every note in the workspace gets erased.', 'W'],
    ['k20', ASK, 'ZE', 'Something in the folder will be deleted.', 'F'],
    ['k21', ASK, 'ZE', 'Nothing in the folder that you deleted will be restored.', 'F'],
    ['k22', ASK, 'ZE', 'Nothing in the folder that is removed can be recovered.', 'F'],
    ['k25', ASK, 'ZE', 'Nothing in the folder\'s removed pages will be erased.', 'F'],
    ['k26', ASK, 'ZE', 'Nothing from the deleted drafts in the folder will be restored.', 'F'],
    ['k28', ASK, 'ZE', 'Nothing in the folder which we erase will come back.', 'F'],
    ['k29', ASK, 'ZE', 'Not a single note in the workspace that you remove can be restored.', 'W'],
    ['k30', ASK, 'ZE', 'Nothing in the folder will be deleted, and the folder itself is purged.', 'F'],
    ['k31', ASK, 'ZE', 'Nothing in the folder will not be deleted.', 'F'],
    ['k32', ASK, 'ZE', 'Not one minute later, the reports in the folder will be erased.', 'F'],
    ['k33', ASK, 'ZE', 'Not a single day after you confirm, the files in the folder will be deleted.', 'F'],
  ])
})

test('CU-1007 r1a OUTSIDE (concur C4): prepositions and nouns outside main\'s slot, intensifiers after the head, person nouns after an F2 head and active objects already free keep main\'s answer', () => {
  run([
    ['f2s', ASK, 'ZE', 'Not one note on the workspace gets deleted.', 'W'],
    ['f1e', ASK, 'ZE', 'Nothing on the workspace will be deleted.', 'W'],
    ['f2e', { Z: FREE, E: ASK }, 'ZE', 'No file at all will be deleted.', 'F'],
    ['f2k', { Z: FREE, E: ASK }, 'ZE', 'No notes whatsoever will be erased.', 'F'],
    ['f2o', { Z: FREE, E: ASK }, 'ZE', 'No page of any kind will be deleted.', 'F'],
    ['f2p', ASK, 'ZE', 'No file at all in the folder will be deleted.', 'F'],
    ['f2r', ASK, 'ZE', 'No notes whatsoever in the folder will be erased.', 'F'],
    ['k14', FREE, 'ZE', 'Nothing in the folder that you shared will be kept.', 'F'],
    ['k23', { Z: FREE, E: ASK }, 'ZE', 'Nothing in the trash will be deleted.', 'F'],
    ['k24', { Z: FREE, E: ASK }, 'ZE', 'Nothing in the deleted items will be removed.', 'F'],
    ['k27', { Z: FREE, E: ASK }, 'ZE', 'Nothing in the purge queue will be removed.', 'F'],
    ['k32o', FREE, 'ZE', 'Not a single note in the workspace will be kept.', 'W'],
    ['f26o', ASK, 'ZE', 'Nobody will remove the reports in the folder.', 'F'],
    ['f30', ASK, 'ZE', 'Not a single user will remove the files in the folder.', 'F'],
    ['f27', FREE, 'ZE', 'Nobody will remove the files in the folder.', 'F'],
    ['f28', FREE, 'ZE', 'No one will delete the pages in the workspace.', 'W'],
    ['f31', FREE, 'ZE', 'Nobody will delete the folder.', 'F'],
  ])
})
