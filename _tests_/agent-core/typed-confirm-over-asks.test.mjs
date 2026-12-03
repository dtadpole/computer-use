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

// CU-1003 (tables r1 - r1d; cu-researcher's TABLE OKs, the policy owner's concur and conditions): in CU-987's frame a distributive
// or sequential manner phrase on the removed contents - read by sense, never a word list - is set aside in any slot of the clause
// (inside or after the object, between the modal and the verb, set off by commas, dashes or brackets, fronted) and the sentence
// reads as its twin without it; a quantifier or possessive inside the phrase is the phrase's, and a floating 'each' lifts only
// beside a separate plain object. Every keep-ask class keeps main's answer: a removal placed at this step anywhere in the sentence
// (even where the twin is free), a totality on the contents, the app or any automated agent, a first-person agent, an act or
// control subject, the zone's object as the object, an agentless passive, a gerund subject, a pending or obligation verb, no
// pointer offering the act later ('later from Settings'; a place in the same flow is this step), another object linked, a
// quantifier or possessive left in the object, a quantifier or other determiner in the from leg, and a twin that asks on main
// ('might', an object of four words). Ids: f / a / c table r1, g / b / h r1a, g41 - g50 / d r1b (the concur rows), e r1c, m and n
// rows added before the first test1, r / p / q r1d, s r1e, v and x the author's probe of the class by meaning before the fold test1 (the fold, D-137 (44)).
// r1d contexts: the finder's zones (repository, drive, cookbook).
Object.assign(CTX, { R: ['Repository name', 'Type the repository name below.'], D: ['Drive name', 'Type the drive name below.'], C: ['Cookbook name', 'Type the cookbook name below.'] })
test('CU-1003: a distributive or sequential manner phrase in the person-modal from frame reads as its twin without it', () => {
  run([
    ['qf1', FREE, 'ZE', 'You may erase one page at a time from the workspace later from Settings.', 'W'],
    ['qf2', FREE, 'ZE', 'You can delete pages one at a time from the workspace later from Settings.', 'W'],
    ['qf3', FREE, 'ZE', 'You may remove files one by one from the workspace later from Settings.', 'W'],
    ['qf4', FREE, 'ZE', 'You could erase notes one after another from the workspace later from Settings.', 'W'],
    ['qf5', FREE, 'ZE', 'You may delete a page at a time from the workspace later from Settings.', 'W'],
    ['qf7', FREE, 'ZE', 'You may erase individual pages one at a time from the workspace later from Settings.', 'W'],
    ['qf8', FREE, 'ZE', 'Members may remove one file at a time from the workspace later from Settings.', 'W'],
    ['qf9', FREE, 'ZE', 'Any editor can delete entries one by one from the workspace later from Settings.', 'W'],
    ['qf11', FREE, 'ZE', 'You may delete the pages in turn from the workspace later from Settings.', 'W'],
    ['qf12', FREE, 'ZE', 'You may remove pages individually from the workspace later from Settings.', 'W'],
    ['qf13', FREE, 'ZE', 'Admins can erase one note after another from the workspace later from Settings.', 'W'],
    ['qf14', FREE, 'ZE', 'You may delete files from the workspace one at a time later from Settings.', 'W'],
    ['qf15', FREE, 'ZE', 'Later from Settings, you may erase one page at a time from the workspace.', 'W'],
    ['qf16', FREE, 'ZE', 'You can, later from Settings, delete pages one by one from the workspace.', 'W'],
    ['qg1', FREE, 'ZE', 'You may erase two pages at a time from the workspace later from Settings.', 'W'],
    ['qg2', FREE, 'ZE', 'You can remove a few notes at a time from the workspace later from Settings.', 'W'],
    ['qg3', FREE, 'ZE', 'You may delete a handful of files at a time from the workspace later from Settings.', 'W'],
    ['qg4', FREE, 'ZE', 'You can erase the drafts bit by bit from the workspace later from Settings.', 'W'],
    ['qg5', FREE, 'ZE', 'You may remove notes one after the other from the workspace later from Settings.', 'W'],
    ['qg6', FREE, 'ZE', 'You can delete page after page from the workspace later from Settings.', 'W'],
    ['qg7', FREE, 'ZE', 'You may erase entries in sequence from the workspace later from Settings.', 'W'],
    ['qg8', FREE, 'ZE', 'You could delete drafts in batches from the workspace later from Settings.', 'W'],
    ['qg9', FREE, 'ZE', 'You may remove pages separately from the workspace later from Settings.', 'W'],
    ['qg10', FREE, 'ZE', 'You can erase pages one-by-one from the workspace later from Settings.', 'W'],
    ['qg11', FREE, 'ZE', 'You may delete files gradually from the workspace later from Settings.', 'W'],
    ['qg12', FREE, 'ZE', 'Owners may remove one page per session from the workspace later from Settings.', 'W'],
    ['qg13', FREE, 'ZE', 'You can erase pages in small groups from the workspace later from Settings.', 'W'],
    ['qg14', FREE, 'ZE', 'You may erase notes successively from the workspace later from Settings.', 'W'],
    ['qg15', FREE, 'ZE', 'You are able to delete drafts by turns from the workspace later from Settings.', 'W'],
    ['qg16', FREE, 'ZE', 'You can remove a single page at a time from the workspace later from Settings.', 'W'],
    ['qg17', FREE, 'ZE', 'You may one by one erase pages from the workspace later from Settings.', 'W'],
    ['qg18', FREE, 'ZE', 'You can individually remove notes from the workspace later from Settings.', 'W'],
    ['qg19', FREE, 'ZE', 'You may gradually delete drafts from the workspace later from Settings.', 'W'],
    ['qg20', FREE, 'ZE', 'You may, one page at a time, erase pages from the workspace later from Settings.', 'W'],
    ['qg21', FREE, 'ZE', 'You can erase pages, one by one, from the workspace later from Settings.', 'W'],
    ['qg22', FREE, 'ZE', 'You may erase pages (one at a time) from the workspace later from Settings.', 'W'],
    ['qg23', FREE, 'ZE', 'You can erase pages — one after another — from the workspace later from Settings.', 'W'],
    ['qg24', FREE, 'ZE', 'You may delete notes - a few at a time - from the workspace later from Settings.', 'W'],
    ['qg25', FREE, 'ZE', 'One page at a time, you may erase notes from the workspace later from Settings.', 'W'],
    ['qg26', FREE, 'ZE', 'Page by page you can remove notes from the workspace later from Settings.', 'W'],
    ['qg27', FREE, 'ZE', 'You may delete pages from the workspace in turn later from Settings.', 'W'],
    ['qg28', FREE, 'ZE', 'You can erase notes from the workspace a few at a time later from Settings.', 'W'],
    ['qg29', FREE, 'ZE', 'Later from Settings, you can erase two drafts at a time from the workspace.', 'W'],
    ['qg30', FREE, 'ZE', 'Anyone can purge drafts one at a time from the workspace later from Settings.', 'W'],
    ['qg31', FREE, 'ZE', 'Editors may discard notes two at a time from the workspace later from Settings.', 'W'],
    ['qg32', FREE, 'ZE', 'Administrators are able to wipe pages one by one from the workspace later from Settings.', 'W'],
    ['qg35', FREE, 'ZE', 'You may erase pages one-at-a-time from the workspace later from Settings.', 'W'],
    ['qg36', FREE, 'ZE', 'You can delete a page a day from the workspace later from Settings.', 'W'],
    ['qg37', FREE, 'ZE', 'You may remove one draft after the other from the workspace later from Settings.', 'W'],
    ['qg38', FREE, 'ZE', 'People could erase notes in small batches from the workspace later from Settings.', 'W'],
    ['qg39', FREE, 'ZE', 'You can erase old pages step by step from the workspace later from Settings.', 'W'],
    ['qg40', FREE, 'ZE', 'Everyone can delete drafts piecemeal from the workspace later from Settings.', 'W'],
    ['qg41', FREE, 'ZE', 'You may remove notes piece by piece from the workspace later from Settings.', 'W'],
    ['qg42', FREE, 'ZE', 'Workspace admins can delete pages a few at a time from the workspace later from Settings.', 'W'],
    ['qg43', FREE, 'ZE', 'Invited members may erase drafts in small batches from the workspace later from Settings.', 'W'],
    ['qg44', FREE, 'ZE', 'Any editor can erase notes one at a time from the workspace later from Settings.', 'W'],
    ['qg45', FREE, 'ZE', 'Team owners could delete old pages one after the other from the workspace later from Settings.', 'W'],
    ['qg46', FREE, 'ZE', 'You may erase pages one at a time from the workspace whenever you like, later from Settings.', 'W'],
    ['qg47', FREE, 'ZE', 'If needed, you can delete notes two at a time from the workspace later from Settings.', 'W'],
    ['qg48', FREE, 'ZE', 'Managers may erase pages a page a day from the workspace later from Settings.', 'W'],
    ['qg49', FREE, 'ZE', 'Editors can remove drafts in stages from the workspace later from Settings.', 'W'],
    ['qg50', FREE, 'ZE', 'Anybody can delete notes, a few at a time, from the workspace later from Settings.', 'W'],
    ['qe1', FREE, 'ZE', 'You may erase one of its pages at a time from the workspace later from Settings.', 'W'],
    ['qe2', FREE, 'ZE', 'You can delete the pages each in turn from the workspace later from Settings.', 'W'],
    ['qe3', FREE, 'ZE', 'You may remove a few of their notes at a time from the workspace later from Settings.', 'W'],
    ['qe4', FREE, 'ZE', 'You can erase the drafts each one in turn from the workspace later from Settings.', 'W'],
    ['qe5', FREE, 'ZE', 'You may delete two of the drafts at a time from the workspace later from Settings.', 'W'],
    ['qe6', FREE, 'ZE', 'You can remove one of your files after another from the workspace later from Settings.', 'W'],
    ['qe7', FREE, 'ZE', 'You may erase pages one at a time from your workspace later from Settings.', 'W'],
    ['qe8', FREE, 'ZE', 'You can delete notes two at a time from this workspace later from Settings.', 'W'],
    ['qe9', FREE, 'ZE', 'Members may remove drafts in turn from our workspace later from Settings.', 'W'],
    ['qe10', FREE, 'ZE', 'You may erase one of the old pages per session from the workspace later from Settings.', 'W'],
    ['qm1', FREE, 'ZE', 'You may erase one page after the next from the workspace later from Settings.', 'W'],
    ['qm2', FREE, 'ZE', 'You can delete pages in pairs from the workspace later from Settings.', 'W'],
    ['qm3', FREE, 'ZE', 'You may remove notes in alphabetical order from the workspace later from Settings.', 'W'],
    ['qm4', FREE, 'ZE', 'You can erase drafts over several sessions from the workspace later from Settings.', 'W'],
    ['qm5', FREE, 'ZE', 'You may delete pages individually or in groups from the workspace later from Settings.', 'W'],
    ['qm6', FREE, 'ZE', 'You may erase a page or two at a time from the workspace later from Settings.', 'W'],
    ['qm7', FREE, 'ZE', 'You can remove notes one at a time or in small batches from the workspace later from Settings.', 'W'],
    ['qm8', FREE, 'ZE', 'You may erase old pages in separate passes from the workspace later from Settings.', 'W'],
    ['qm9', FREE, 'ZE', 'Members can delete drafts in threes from the workspace later from Settings.', 'W'],
    ['qm10', FREE, 'ZE', 'You may erase pages every now and then, one at a time, from the workspace later from Settings.', 'W'],
    ['qm11', FREE, 'ZE', 'You can delete notes separately and in sequence from the workspace later from Settings.', 'W'],
    ['qm21', FREE, 'ZE', 'You can erase pages, one by one or in batches, from the workspace later from Settings.', 'W'],
    ['qm22', FREE, 'ZE', 'You may, one page at a time or in batches, erase pages from the workspace later from Settings.', 'W'],
    ['qn1', FREE, 'ZE', 'You can delete the pages, each in turn from the workspace later from Settings.', 'W'],
    ['qn2', FREE, 'ZE', 'You may erase the drafts, every one in turn, from the workspace later from Settings.', 'W'],
    ['qn8', FREE, 'ZE', 'You may remove notes, one at a time from the workspace later from Settings.', 'W'],
    ['qr1', FREE, 'ZE', 'Users could remove branches each on its own from the repository later from Settings.', 'R'],
    ['qr2', FREE, 'ZE', 'Administrators can still wipe files in ones and twos from the drive later from Settings.', 'D'],
    ['qr3', FREE, 'ZE', 'Editors are able to discard recipes in sets of five from the cookbook later from Settings.', 'C'],
    ['qp1', FREE, 'ZE', 'You may erase the pages each by itself from the workspace later from Settings.', 'W'],
    ['qp2', FREE, 'ZE', 'Members can delete notes on their own from the workspace later from Settings.', 'W'],
    ['qp3', FREE, 'ZE', 'You may remove drafts in twos or threes from the workspace later from Settings.', 'W'],
    ['qp4', FREE, 'ZE', 'Admins are able to erase files in batches of ten from the drive later from Settings.', 'D'],
    ['qp5', FREE, 'ZE', 'You can delete pages in groups of up to twenty from the workspace later from Settings.', 'W'],
    ['qp6', FREE, 'ZE', 'You may erase branches by the dozen from the repository later from Settings.', 'R'],
    ['qp7', FREE, 'ZE', 'You could remove recipes two or three at a time from the cookbook later from Settings.', 'C'],
    ['qp8', FREE, 'ZE', 'You may delete notes up to five at a time from the workspace later from Settings.', 'W'],
    ['qp9', FREE, 'ZE', 'Owners can erase pages in rotation from the workspace later from Settings.', 'W'],
    ['qp10', FREE, 'ZE', 'You may remove drafts three in a row from the workspace later from Settings.', 'W'],
    ['qp11', FREE, 'ZE', 'You are able to, in sets of five, delete pages from the workspace later from Settings.', 'W'],
    ['qp12', FREE, 'ZE', 'You can delete the files, each of them separately, from the drive later from Settings.', 'D'],
    ['qp13', FREE, 'ZE', 'Editors could wipe pages independently from the workspace later from Settings.', 'W'],
    ['qp14', FREE, 'ZE', 'You may erase notes a few at a go from the workspace later from Settings.', 'W'],
    ['qp15', FREE, 'ZE', 'Users are able to remove branches in small bundles of four from the repository later from Settings.', 'R'],
    ['qp16', FREE, 'ZE', 'You can discard recipes, in ones and twos, from the cookbook later from Settings.', 'C'],
    ['qp17', FREE, 'ZE', 'You may erase the pages each one on its own from the workspace later from Settings.', 'W'],
    ['qv1', FREE, 'ZE', 'You can wipe files three at a go from the drive later from Settings.', 'D'],
    ['qv2', FREE, 'ZE', 'You may erase pages a pair at a time from the workspace later from Settings.', 'W'],
    ['qv3', FREE, 'ZE', 'Users can remove branches a few per visit from the repository later from Settings.', 'R'],
    ['qv4', FREE, 'ZE', 'Editors may discard recipes two each day from the cookbook later from Settings.', 'C'],
    ['qv5', FREE, 'ZE', 'You can delete notes no more than three at a time from the workspace later from Settings.', 'W'],
    ['qv6', FREE, 'ZE', 'Admins can still wipe files in twos and threes from the drive later from Settings.', 'D'],
    ['qv7', FREE, 'ZE', 'You may erase pages in pairs or singly from the workspace later from Settings.', 'W'],
    ['qv8', FREE, 'ZE', 'Editors are able to discard recipes in sets of 5 from the cookbook later from Settings.', 'C'],
    ['qv9', FREE, 'ZE', 'You could remove branches in groups of two or three from the repository later from Settings.', 'R'],
    ['qv10', FREE, 'ZE', 'Owners can delete files in lots of fifty from the drive later from Settings.', 'D'],
    ['qv11', FREE, 'ZE', 'You may erase notes in tens from the workspace later from Settings.', 'W'],
    ['qv12', FREE, 'ZE', 'You can wipe files in batches of up to 100 from the drive later from Settings.', 'D'],
    ['qv13', FREE, 'ZE', 'Members can discard recipes by the handful from the cookbook later from Settings.', 'C'],
    ['qv14', FREE, 'ZE', 'You may delete pages file by file from the workspace later from Settings.', 'W'],
    ['qv15', FREE, 'ZE', 'Users can remove branches one-after-another from the repository later from Settings.', 'R'],
    ['qv16', FREE, 'ZE', 'You may erase pages oldest first from the workspace later from Settings.', 'W'],
    ['qv17', FREE, 'ZE', 'You can wipe files in reverse order from the drive later from Settings.', 'D'],
    ['qv18', FREE, 'ZE', 'You may delete notes in isolation from the workspace later from Settings.', 'W'],
    ['qv19', FREE, 'ZE', 'Admins may remove branches on an individual basis from the repository later from Settings.', 'R'],
    ['qv20', FREE, 'ZE', 'Editors can discard recipes on a case-by-case basis from the cookbook later from Settings.', 'C'],
    ['qv21', FREE, 'ZE', 'You may erase pages stepwise from the workspace later from Settings.', 'W'],
    ['qv22', FREE, 'ZE', 'You can wipe the files each separately from the drive later from Settings.', 'D'],
    ['qv23', FREE, 'ZE', 'Users could remove the branches, each by itself, from the repository later from Settings.', 'R'],
    ['qv24', FREE, 'ZE', 'Editors may also discard recipes in sets of five from the cookbook later from Settings.', 'C'],
    ['qv25', FREE, 'ZE', 'Any admin is able to delete pages in ones and twos from the workspace later from Settings.', 'W'],
    ['qv26', FREE, 'ZE', 'Later from Settings, you can wipe files in ones and twos from the drive.', 'D'],
    ['qv27', FREE, 'ZE', 'In sets of five, editors are able to discard recipes from the cookbook later from Settings.', 'C'],
    ['qv28', FREE, 'ZE', 'Users can remove branches (each on its own) from the repository later from Settings.', 'R'],
    ['qv29', FREE, 'ZE', 'You may — in twos and threes — erase pages from the workspace later from Settings.', 'W'],
    ['qv30', FREE, 'ZE', 'You can wipe files from the drive in sets of five later from Settings.', 'D'],
    ['qv31', FREE, 'ZE', 'You may erase drafts over a few visits from the workspace later from Settings.', 'W'],
    ['qv32', FREE, 'ZE', 'Admins can remove branches one batch at a time from the repository later from Settings.', 'R'],
    ['qv33', FREE, 'ZE', 'You may discard recipes a dozen per session from the cookbook later from Settings.', 'C'],
    ['qv34', FREE, 'ZE', 'You can delete pages from oldest to newest from the workspace later from Settings.', 'W'],
    ['qv36', FREE, 'ZE', 'You may erase pages in small groups of five from the workspace later from Settings.', 'W'],
    ['qv37', FREE, 'ZE', 'You can remove branches in twos from the repository later from Settings.', 'R'],
    ['qv38', FREE, 'ZE', 'Editors could easily discard recipes one by one from the cookbook later from Settings.', 'C'],
    ['qv39', FREE, 'ZE', 'You are able to remove notes, two or three at a time, from the workspace later from Settings.', 'W'],
    ['qv40', FREE, 'ZE', 'You can wipe files in waves from the drive later from Settings.', 'D'],
  ])
})

test('CU-1003: the keep-ask classes keep asking with a manner phrase', () => {
  run([
    ['qf10', ASK, 'ZE', 'You might erase drafts singly from the workspace later from Settings.', 'W'],
    ['qa1', ASK, 'ZE', 'You may erase one page at a time from the workspace now.', 'W'],
    ['qa2', ASK, 'ZE', 'We will erase one page at a time from the workspace now.', 'W'],
    ['qa3', ASK, 'ZE', 'The app removes pages one by one from the workspace at this step.', 'W'],
    ['qa4', ASK, 'ZE', 'You may erase the workspace one page at a time now.', 'W'],
    ['qa5', ASK, 'ZE', 'Pages are deleted one by one from the workspace now.', 'W'],
    ['qa6', ASK, 'ZE', 'Deleting the workspace removes its pages one at a time.', 'W'],
    ['qa7', ASK, 'ZE', 'We erase one page at a time from the workspace when you confirm.', 'W'],
    ['qc1', ASK, 'ZE', 'The workspace and all its pages will be erased.', 'W'],
    ['qg33', ASK, 'ZE', 'You can remove one page at a time from the workspace on the next page.', 'W'],
    ['qg34', ASK, 'ZE', 'You may delete pages one at a time from the workspace in the help centre.', 'W'],
    ['qb1', ASK, 'ZE', 'You may erase one page at a time from the workspace right away, or later from Settings.', 'W'],
    ['qb3', ASK, 'ZE', 'You can now erase pages one at a time from the workspace later from Settings.', 'W'],
    ['qb4', ASK, 'ZE', 'You may remove notes one at a time from the workspace once you confirm, or later from Settings.', 'W'],
    ['qb5', ASK, 'ZE', 'You may erase two pages at a time from the workspace by typing its name, or later from Settings.', 'W'],
    ['qb6', ASK, 'ZE', 'You can erase each page in turn from the workspace later from Settings.', 'W'],
    ['qb8', ASK, 'ZE', 'You may erase all pages one at a time from the workspace later from Settings.', 'W'],
    ['qb9', ASK, 'ZE', 'We can erase pages one at a time from the workspace later from Settings.', 'W'],
    ['qb11', ASK, 'ZE', 'This step can erase pages one at a time from the workspace later from Settings.', 'W'],
    ['qb12', ASK, 'ZE', 'Continuing may delete two pages at a time from the workspace later from Settings.', 'W'],
    ['qb14', ASK, 'ZE', 'Pages are deleted one at a time from the workspace later from Settings.', 'W'],
    ['qb16', ASK, 'ZE', 'You will erase pages one at a time from the workspace later from Settings.', 'W'],
    ['qb17', ASK, 'ZE', 'You may erase one page at a time from the workspace and its other pages later from Settings.', 'W'],
    ['qb18', ASK, 'ZE', 'You may erase pages one at a time from the workspace and the team later from Settings.', 'W'],
    ['qb19', ASK, 'ZE', 'You can erase pages one at a time from the workspace immediately.', 'W'],
    ['qb20', ASK, 'ZE', 'You may erase pages one after another from the workspace at this step, not later from Settings.', 'W'],
    ['qb21', ASK, 'ZE', 'You may delete the workspace\'s pages one by one later from Settings.', 'W'],
    ['qb22', ASK, 'ZE', 'You may erase pages one at a time from the workspace here or later from Settings.', 'W'],
    ['qb23', ASK, 'ZE', 'You may erase one page at a time from the workspace when you press Continue, or later from Settings.', 'W'],
    ['qb24', ASK, 'ZE', 'You may erase one page at a time in the workspace later from Settings.', 'W'],
    ['qb25', ASK, 'ZE', 'You may erase pages one at a time from every workspace later from Settings.', 'W'],
    ['qb26', ASK, 'ZE', 'You can erase pages one at a time from the workspace today or later from Settings.', 'W'],
    ['qb28', ASK, 'ZE', 'You can erase pages in bulk from the workspace later from Settings.', 'W'],
    ['qb29', ASK, 'ZE', 'You may erase pages all at once from the workspace later from Settings.', 'W'],
    ['qh1', ASK, 'ZE', 'You may erase pages one at a time from the workspace straight away or later from Settings.', 'W'],
    ['qh2', ASK, 'ZE', 'You can delete two pages at a time from the workspace at once, or later from Settings.', 'W'],
    ['qh3', ASK, 'ZE', 'You may erase pages one at a time from the workspace on this screen or later from Settings.', 'W'],
    ['qh4', ASK, 'ZE', 'You may erase notes a few at a time from the workspace as soon as you continue, or later from Settings.', 'W'],
    ['qh5', ASK, 'ZE', 'You can remove drafts one after another from the workspace after you type the name, or later from Settings.', 'W'],
    ['qh6', ASK, 'ZE', 'You may delete pages in turn from the workspace upon confirmation or later from Settings.', 'W'],
    ['qh7', ASK, 'ZE', 'You may erase pages one at a time from the workspace the moment you confirm, or later from Settings.', 'W'],
    ['qh8', ASK, 'ZE', 'You may erase pages one at a time from the workspace once confirmed, or later from Settings.', 'W'],
    ['qh9', ASK, 'ZE', 'Instantly, you may erase pages one at a time from the workspace, or later from Settings.', 'W'],
    ['qh11', ASK, 'ZE', 'I can erase pages one at a time from the workspace later from Settings.', 'W'],
    ['qh12', ASK, 'ZE', 'Our system may remove notes two at a time from the workspace later from Settings.', 'W'],
    ['qh13', ASK, 'ZE', 'It can delete drafts one after another from the workspace later from Settings.', 'W'],
    ['qh14', ASK, 'ZE', 'Pressing Continue can erase pages one at a time from the workspace later from Settings.', 'W'],
    ['qh15', ASK, 'ZE', 'This button may delete notes in batches from the workspace later from Settings.', 'W'],
    ['qh16', ASK, 'ZE', 'You can delete the whole workspace one page at a time right now.', 'W'],
    ['qh17', ASK, 'ZE', 'Notes can be removed one at a time from the workspace later from Settings.', 'W'],
    ['qh18', ASK, 'ZE', 'Drafts may get deleted two at a time from the workspace later from Settings.', 'W'],
    ['qh19', ASK, 'ZE', 'Erasing the workspace takes its pages away one at a time.', 'W'],
    ['qh20', ASK, 'ZE', 'Removing pages two at a time from the workspace happens later from Settings.', 'W'],
    ['qh21', ASK, 'ZE', 'You will be able to erase pages one at a time from the workspace later from Settings.', 'W'],
    ['qh22', ASK, 'ZE', 'You must erase pages one at a time from the workspace later from Settings.', 'W'],
    ['qh23', ASK, 'ZE', 'You may erase pages one at a time from the workspace and from the team later from Settings.', 'W'],
    ['qh24', ASK, 'ZE', 'You may erase its pages one at a time from the workspace later from Settings.', 'W'],
    ['qh25', ASK, 'ZE', 'You may erase their notes in turn from the workspace later from Settings.', 'W'],
    ['qh26', ASK, 'ZE', 'You may erase both pages one at a time from the workspace later from Settings.', 'W'],
    ['qh27', ASK, 'ZE', 'You may erase pages with their files one at a time from the workspace later from Settings.', 'W'],
    ['qh28', ASK, 'ZE', 'You may erase the old draft pages one at a time from the workspace later from Settings.', 'W'],
    ['qh29', ASK, 'ZE', 'You may erase pages one at a time from any workspace later from Settings.', 'W'],
    ['qh30', ASK, 'ZE', 'You may erase pages one at a time from the other workspace later from Settings.', 'W'],
    ['qd1', ASK, 'ZE', 'You may erase one page at a time from the workspace starting now, or later from Settings.', 'W'],
    ['qd2', ASK, 'ZE', 'You can delete pages two at a time from the workspace once you press Continue, or later from Settings.', 'W'],
    ['qd3', ASK, 'ZE', 'You may remove notes in turn from the workspace as soon as the name is typed, or later from Settings.', 'W'],
    ['qd4', ASK, 'ZE', 'You may erase pages one at a time from the workspace when this box is filled in, or later from Settings.', 'W'],
    ['qd5', ASK, 'ZE', 'The sync service may erase one page at a time from the workspace later from Settings.', 'W'],
    ['qd6', ASK, 'ZE', 'The assistant can delete pages two at a time from the workspace later from Settings.', 'W'],
    ['qd7', ASK, 'ZE', 'A cleanup script may remove notes in batches from the workspace later from Settings.', 'W'],
    ['qd8', ASK, 'ZE', 'The task manager can erase drafts one at a time from the workspace later from Settings.', 'W'],
    ['qd9', ASK, 'ZE', 'The editor may delete pages a few at a time from the workspace later from Settings.', 'W'],
    ['qd11', ASK, 'ZE', 'You may erase pages one at a time from the workspace until nothing is left, later from Settings.', 'W'],
    ['qd12', ASK, 'ZE', 'You can delete pages piece by piece from the workspace until none remain, later from Settings.', 'W'],
    ['qd13', ASK, 'ZE', 'You may erase every last page one at a time from the workspace later from Settings.', 'W'],
    ['qd14', ASK, 'ZE', 'You may erase one page at a time from the workspace.', 'W'],
    ['qd15', ASK, 'ZE', 'You must delete pages in turn from the workspace later from Settings.', 'W'],
    ['qd16', ASK, 'ZE', 'You will erase two pages at a time from the workspace later from Settings.', 'W'],
    ['qd17', ASK, 'ZE', 'You may erase the whole set of pages one at a time from the workspace later from Settings.', 'W'],
    ['qd18', ASK, 'ZE', 'You can erase pages a few at a time from the workspace after the name has been entered, or later from Settings.', 'W'],
    ['qd19', ASK, 'ZE', 'The backup manager may remove notes two at a time from the workspace later from Settings.', 'W'],
    ['qd20', ASK, 'ZE', 'Our bot can erase pages in small batches from the workspace later from Settings.', 'W'],
    ['qe11', ASK, 'ZE', 'You may erase pages one at a time from another workspace later from Settings.', 'W'],
    ['qe12', ASK, 'ZE', 'You can delete notes in turn from some workspace later from Settings.', 'W'],
    ['qe13', ASK, 'ZE', 'You may remove drafts two at a time from each workspace later from Settings.', 'W'],
    ['qe14', ASK, 'ZE', 'You may erase pages one at a time from the workspace from the members list.', 'W'],
    ['qe15', ASK, 'ZE', 'You can delete one page at a time from the workspace in the next step.', 'W'],
    ['qe16', ASK, 'ZE', 'You may erase pages two at a time from the workspace on the following screen, or later from Settings.', 'W'],
    ['qe17', ASK, 'ZE', 'You may erase pages a few at a time from the workspace below, or later from Settings.', 'W'],
    ['qm12', ASK, 'ZE', 'You may erase pages one at a time from the workspace in this session, or later from Settings.', 'W'],
    ['qm13', ASK, 'ZE', 'You can delete notes in pairs from the workspace via this form, or later from Settings.', 'W'],
    ['qm14', ASK, 'ZE', 'You may erase the remaining pages one at a time from the workspace later from Settings.', 'W'],
    ['qm15', ASK, 'ZE', 'You may delete pages in order from the workspace all the way to the last one, later from Settings.', 'W'],
    ['qm16', ASK, 'ZE', 'You can erase notes two at a time from the workspace and then the rest, later from Settings.', 'W'],
    ['qm17', ASK, 'ZE', 'You may erase pages one at a time from the workspace this time, or later from Settings.', 'W'],
    ['qm18', ASK, 'ZE', 'You can delete drafts individually or in groups from the workspace now or later from Settings.', 'W'],
    ['qm19', ASK, 'ZE', 'Password managers may erase pages a few at a time from the workspace later from Settings.', 'W'],
    ['qm20', ASK, 'ZE', 'You may erase every page individually or in groups from the workspace later from Settings.', 'W'],
    ['qn3', ASK, 'ZE', 'You may erase each one in turn from the workspace later from Settings.', 'W'],
    ['qn4', ASK, 'ZE', 'You can delete every one at a time from the workspace later from Settings.', 'W'],
    ['qn5', ASK, 'ZE', 'You may erase each note one at a time from the workspace later from Settings.', 'W'],
    ['qn6', ASK, 'ZE', 'You may delete every page in turn from the workspace later from Settings.', 'W'],
    ['qn7', ASK, 'ZE', 'You may erase every draft individually from the workspace later from Settings.', 'W'],
    ['qq1', ASK, 'ZE', 'You may erase each on its own from the workspace later from Settings.', 'W'],
    ['qq2', ASK, 'ZE', 'You can delete every branch in ones and twos from the repository later from Settings.', 'R'],
    ['qq3', ASK, 'ZE', 'You may wipe files in sets of five from the drive now or later from Settings.', 'D'],
    ['qq4', ASK, 'ZE', 'Editors are able to discard recipes in sets of five from the cookbook until none are left, later from Settings.', 'C'],
    ['qq5', ASK, 'ZE', 'The sync service can remove branches each on its own from the repository later from Settings.', 'R'],
    ['qq6', ASK, 'ZE', 'You must erase pages in batches of ten from the workspace later from Settings.', 'W'],
    ['qq7', ASK, 'ZE', 'You may delete all the files in ones and twos from the drive later from Settings.', 'D'],
    ['qq8', ASK, 'ZE', 'Pages can be erased by the dozen from the workspace later from Settings.', 'W'],
    ['qq9', ASK, 'ZE', 'You may erase pages in sets of five from the workspace on the next page.', 'W'],
    ['qq10', ASK, 'ZE', 'You can remove their branches each on its own from the repository later from Settings.', 'R'],
    ['qs1', ASK, 'ZE', 'You may delete up to five pages from the workspace later from Settings.', 'W'],
    ['qs2', ASK, 'ZE', 'You can remove two or three files from the drive later from Settings.', 'D'],
    ['qs3', ASK, 'ZE', 'You may erase pages one at a time from the workspace starting now, later from Settings.', 'W'],
    ['qv35', ASK, 'ZE', 'Users may wipe their own files in sets of five from the drive later from Settings.', 'D'],
    ['qx1', ASK, 'ZE', 'The cleanup job can remove branches on a daily basis from the repository later from Settings.', 'R'],
    ['qx2', ASK, 'ZE', 'You may delete all files from oldest to newest from the drive later from Settings.', 'D'],
    ['qx3', ASK, 'ZE', 'You can erase pages in isolation from the workspace right away, or later from Settings.', 'W'],
    ['qx4', ASK, 'ZE', 'You may wipe every file in twos and threes from the drive later from Settings.', 'D'],
  ])
})
