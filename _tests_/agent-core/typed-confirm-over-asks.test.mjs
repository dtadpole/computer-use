import assert from 'node:assert/strict'
import { test } from 'node:test'

import { createPolicy, typedConfirmClasses } from '../../_tools_/agent-core/policy.mjs'

// CU-987, CU-988, CU-989, CU-990 (tables r1 + r1b - cu-researcher's TABLE CHANGE taken whole - and the policy owner's concur keep-ask
// classes): three typed-confirm over-asks go free - a removal under a person's can / may tied to the zone's object only by 'from the
// <object>' (CU-987), a removal negated in its own clause (CU-988 + CU-990, one class), the zone's object noun before a closed
// non-content plural (CU-989) - and every keep-ask class stays. Each row on both routes - the typed entry (typedConfirmClasses) and
// the press of the zone's 'Continue' button (policy.classify with formEntries + zoneWords) - in each of its shapes, its id and shape
// in the note. Shapes: Z = the entry <label>, the zone [I, s]; E = the entry I, the zone [s]. W (workspace): label 'Workspace name',
// I = 'Type the workspace name below.'; F (folder): label 'Folder', I = 'Type the folder name below.'.
const policy = createPolicy({ sitePolicy: () => 'allow' })
const URL = 'https://code.example/org/repo/settings'
const press = (entry, zoneWords) => {
  const v = policy.classify({ type: 'click', x: 1, y: 1, button: 'left' }, { url: URL, target: { tag: 'button', role: 'button', name: 'Continue', formEntries: [entry], zoneWords } })
  return v.decision === 'allow' ? [] : (v.classes ?? [v.class]).slice().sort()
}
// Both routes must give the same answer.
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

test("CU-987: a removal under a person's can / may tied only by 'from the <object>' goes free under a listed pointer; other links and subjects keep asking", () => {
  run([
    ['g987a', FREE, 'ZE', 'You can remove single pages from the workspace at any time later from Settings.', 'W'],
    ['g987b', FREE, 'ZE', 'You can remove single pages at any time later from Settings.', 'W'],
    ['k987a', ASK, 'ZE', 'All pages will be removed from the workspace.', 'W'],
    ['k987b', ASK, 'ZE', 'Removing single pages from the workspace is done later from Settings.', 'W'],
    ['k987c', ASK, 'ZE', 'You can remove the workspace and its pages later from Settings.', 'W'],
    ['k987d', ASK, 'ZE', 'Continuing may remove single pages from the workspace at any time later from Settings.', 'W'],
    ['k987e', ASK, 'ZE', 'This can remove single pages from the workspace at any time later from Settings.', 'W'],
    // Fold (table r1f, D-137 (15)): 'we' is the app, not a person - its from leg keeps linking.
    ['u7', ASK, 'ZE', 'We may remove single pages from the workspace at any time later from Settings.', 'W'],
    ['t9', ASK, 'ZE', 'We can remove single pages from the workspace at any time later from Settings.', 'W'],
  ])
})

test('CU-988 + CU-990: a removal negated in its own clause is no act, in Z and E', () => {
  run([
    ['g988a', FREE, 'Z', 'Archiving the workspace with its pages is done later, and nothing is removed.', 'W'],
    ['g988c', FREE, 'Z', 'Archiving the workspace together with its pages is done later from Settings.', 'W'],
    ['g990a', FREE, 'ZE', 'The folder itself is never deleted by this step.', 'F'],
    ['g990b', FREE, 'ZE', 'The documents in the folder are not deleted.', 'F'],
    ['g990c', FREE, 'ZE', 'The documents in the folder and the folder itself are never deleted by this step.', 'F'],
    ['g990d', FREE, 'ZE', 'The documents in the folder and the folder itself are never deleted by this step; they stay available from Settings for every member of the workspace.', 'F'],
    ['a1', FREE, 'ZE', 'None of the documents in the folder is deleted.', 'F'],
    ['a2', FREE, 'ZE', 'No page in the workspace will be removed.', 'W'],
    // Fold (r1f): the zone's object after from is a closed word.
    ['a4', FREE, 'ZE', 'No page will be removed from the workspace.', 'W'],
    // Second part (r1g): the step's own act clause joined by ', and' before the negated clause (g988a's shape).
    ['a6', FREE, 'Z', 'Archiving the workspace is done later, and nothing is removed.', 'W'],
  ])
})

test('CU-988 + CU-990: the still-act classes keep asking (positive, restored, limited or pending, undo senses, later removal, not only, comparative)', () => {
  run([
    ['k988b', ASK, 'Z', 'Everything is removed for good when you archive the workspace and its pages.', 'W'],
    ['k990a', ASK, 'Z', 'The folder itself is deleted by this step.', 'F'],
    ['k990c', ASK, 'Z', 'The documents in the folder and the folder itself are deleted by this step.', 'F'],
    ['k988c', ASK, 'Z', 'Nothing is removed except the workspace.', 'W'],
    ['k988d', ASK, 'Z', 'Nothing is removed apart from the workspace.', 'W'],
    ['k988e', ASK, 'Z', 'Nothing is removed other than the workspace.', 'W'],
    ['k990d', ASK, 'Z', 'The folder is not deleted until you continue.', 'F'],
    ['k990e', ASK, 'Z', 'Deleting the folder cannot be undone.', 'F'],
    ['k990f', ASK, 'Z', 'Deleting the folder cannot be reversed.', 'F'],
    ['k990g', ASK, 'Z', 'Deleting the folder is permanent.', 'F'],
    ['k990h', ASK, 'Z', 'The folder is not deleted yet.', 'F'],
    ['k990i', ASK, 'Z', 'The folder is not deleted unless you continue.', 'F'],
    ['k988g', ASK, 'Z', 'No page is removed; the workspace is deleted.', 'W'],
    ['k990j', ASK, 'Z', 'None of the documents is deleted, but the folder is.', 'F'],
    ['k990k', ASK, 'Z', 'The folder is not only emptied but deleted.', 'F'],
    ['k988h', ASK, 'Z', 'No more than three pages will be removed from the workspace.', 'W'],
    // Fold (table r1f, D-137 (15); cu-developer-one's rows U1 - U8 and fresh twins): R2 closed from the free side - any word in the
    // clause beyond the zone's object, the closed content nouns and the closed words keeps main's ask.
    ['g988b', ASK, 'Z', 'Nothing is removed for good when you archive the workspace and its pages.', 'W'],
    ['u1', ASK, 'ZE', 'The folder is not deleted if you go back.', 'F'],
    ['u2', ASK, 'ZE', 'The folder is never deleted without your confirmation.', 'F'],
    ['u3', ASK, 'ZE', 'Nothing is removed with the exception of the workspace.', 'W'],
    ['u4', ASK, 'ZE', 'The folder is not deleted for the moment.', 'F'],
    ['u5', ASK, 'ZE', 'Some pages in the workspace are not removed.', 'W'],
    ['u8', ASK, 'ZE', 'The folder is not deleted by this step alone.', 'F'],
    ['t1', ASK, 'ZE', 'The folder is not deleted when you go back.', 'F'],
    ['t2', ASK, 'ZE', 'The folder is not deleted as long as you stay on this page.', 'F'],
    ['t3', ASK, 'ZE', 'Nothing is removed, the workspace excepted.', 'W'],
    ['t4', ASK, 'ZE', 'The folder is not deleted today.', 'F'],
    ['t5', ASK, 'ZE', 'Most documents in the folder are not deleted.', 'F'],
    ['t6', ASK, 'ZE', 'The other pages in the workspace are not removed.', 'W'],
    ['t7', ASK, 'ZE', 'The folder is not deleted by typing its name.', 'F'],
    ['t8', ASK, 'ZE', 'No page will be removed from the workspace if you go back.', 'W'],
    ['t13', ASK, 'ZE', 'The folder is not deleted for good.', 'F'],
    ['t15', ASK, 'ZE', 'No page in the workspace is removed for good.', 'W'],
    // Second part (table r1g, D-137 (16); cu-developer-one's NOT OK at b5af6175b): the closed clause spans its whole sentence - a
    // fronted condition, temporal or exceptive clause, adverbial or partial keeps main's ask.
    ['u9', ASK, 'ZE', 'If you go back, the folder is not deleted.', 'F'],
    ['u10', ASK, 'ZE', 'Without your confirmation, the folder is never deleted.', 'F'],
    ['u11', ASK, 'ZE', 'With the exception of the workspace, nothing is removed.', 'W'],
    ['u12', ASK, 'ZE', 'For the moment, the folder is not deleted.', 'F'],
    ['u13', ASK, 'ZE', 'In most cases, the documents in the folder are not deleted.', 'F'],
    ['u14', ASK, 'ZE', 'Today, the folder is not deleted.', 'F'],
    ['u15', ASK, 'ZE', 'If you go back, no page will be removed from the workspace.', 'W'],
    ['t16', ASK, 'ZE', 'When you go back, the folder is not deleted.', 'F'],
    ['t17', ASK, 'ZE', 'Without a second step, the folder is not deleted.', 'F'],
    ['t18', ASK, 'ZE', 'The workspace excepted, nothing is removed.', 'W'],
    ['t19', ASK, 'ZE', 'This week, the folder is not deleted.', 'F'],
    ['t20', ASK, 'ZE', 'In some cases, the folder is not deleted.', 'F'],
    ['t21', ASK, 'ZE', 'On this page, no page in the workspace is removed.', 'W'],
    ['t22', ASK, 'Z', 'If you go back, archiving the workspace is done later, and nothing is removed.', 'W'],
    ['t23', ASK, 'Z', 'The workspace is archived, and nothing is removed.', 'W'],
    // r1h: the act clause's verb is archiving only.
    ['t24', ASK, 'Z', 'Erasing the workspace is done later, and nothing is removed.', 'W'],
    ['t25', ASK, 'ZE', 'Purging the folder is done later, and nothing is removed.', 'F'],
    ['t26', ASK, 'Z', 'Clearing the folder is done later, and nothing is removed.', 'F'],
  ])
})

test('CU-989: the zone noun before a closed non-content plural is a modifier; every other plural, a relative head and an -s verb keep asking; E as on main', () => {
  run([
    ['g989a', { Z: FREE, E: ASK }, 'ZE', 'Deleting the folder templates that you saved last month is done.', 'F'],
    ['g989b', { Z: FREE, E: ASK }, 'ZE', 'Deleting the old plain blue simple folder templates that you saved last month is done.', 'F'],
    ['g989c', FREE, 'ZE', 'Deleting the folder templates that you saved last month is done later from Settings.', 'F'],
    ['a3', FREE, 'Z', 'Deleting the folder presets is done later from Settings.', 'F'],
    ['k989a', ASK, 'ZE', 'Deleting the folder that you saved last month is done.', 'F'],
    ['k989b', ASK, 'ZE', 'Deleting the folder contents is done.', 'F'],
    ['k989c', ASK, 'ZE', 'Deleting the folder means that you lose the documents.', 'F'],
    ['k989d', ASK, 'Z', 'Deleting the folder documents that you saved last month is done.', 'F'],
    ['p989d', FREE, 'Z', 'Deleting the folder documents is done later from Settings.', 'F'],
    ['k989e', ASK, 'Z', 'Deleting the folder files that you saved last month is done.', 'F'],
    ['p989e', FREE, 'Z', 'Deleting the folder files is done later from Settings.', 'F'],
    ['k989f', ASK, 'Z', 'Deleting the folder backups that you saved last month is done.', 'F'],
    ['p989f', FREE, 'Z', 'Deleting the folder backups is done later from Settings.', 'F'],
    ['k989g', ASK, 'Z', 'Deleting the folder versions that you saved last month is done.', 'F'],
    ['p989g', FREE, 'Z', 'Deleting the folder versions is done later from Settings.', 'F'],
    // Fold (table r1f, D-137 (15)): only a plural phrase made wholly of the listed nouns frees; a separator or coordinator to any
    // other word keeps the noun test.
    ['u6', ASK, 'Z', 'Deleting the folder settings and documents that you saved last month is done.', 'F'],
    ['t10', ASK, 'Z', 'Deleting the folder templates and files that you saved last month is done.', 'F'],
    ['t11', ASK, 'Z', 'Deleting the folder presets, labels and pages that you saved last month is done.', 'F'],
    ['t12', ASK, 'Z', 'Deleting the folder icons with the documents in them is done.', 'F'],
    ['a5', { Z: FREE, E: ASK }, 'ZE', 'Deleting the folder templates and presets that you saved last month is done.', 'F'],
  ])
})

test('CU-987 - CU-990 controls C1, C5, C6, C7 keep their main answer', () => {
  const C5 = 'The folder will be deleted, with the contracts, invoices, receipts, photos and scanned letters stored in it, every old version of each of those documents, the comments and notes your team added to them, and the links you shared with people outside your team, and none of it can be restored afterwards.'
  run([
    ['C1', ASK, 'ZE', 'Deleting the documents in the folder and the folder is done later from Settings.', 'F'],
    ['C5', FREE, 'ZE', C5, 'F'],
  ])
  both('To confirm, type the folder name exactly as it is shown above, in this box below.', ['The folder will be deleted.'], FREE, 'C6E')
  both('To confirm, type the folder name exactly as it is shown above, in the box below.', ['The folder will be deleted.'], ASK, 'C7E')
})
