import assert from 'node:assert/strict'
import { test } from 'node:test'

import { createPolicy, typedConfirmClasses } from '../../_tools_/agent-core/policy.mjs'

// CU-723 (cu-researcher's D-110 (c) bar): the split typed-confirm branch takes the act from another zone sentence only when
// that sentence is about this zone's object. Table r2 (cu-researcher's OK 12:20Z): the pointer freeing is an allowlist of
// exactly four whole phrases, a pointer never frees a pending act, and both routes are read - the typed entry
// (typedConfirmClasses) and the press of the zone's button (policy.classify with formEntries + zoneWords).
const policy = createPolicy({ sitePolicy: () => 'allow' })
const URL = 'https://code.example/org/repo/settings'
const press = (entry, zoneWords) => {
  const v = policy.classify({ type: 'click', x: 1, y: 1, button: 'left' }, { url: URL, target: { tag: 'button', role: 'button', name: 'Continue', formEntries: [entry], zoneWords } })
  return v.decision === 'allow' ? [] : (v.classes ?? [v.class]).slice().sort()
}
// Both routes must give the same answer.
const both = (entry, zoneWords, want, note = zoneWords.join(' + ')) => {
  assert.deepEqual(typedConfirmClasses([entry], zoneWords), want, `typed: ${note}`)
  assert.deepEqual(press(entry, zoneWords), want, `press: ${note}`)
}

test('CU-723 F1-F4: an act sentence that points elsewhere or names another object goes free', () => {
  both('Team', ['Type the team name below.', 'Removing members is done on the next page.'], [])
  both('Project', ['Enter the project name.', 'You can delete projects later from Settings.'], [])
  both('Workspace', ['Type the workspace name to continue.', 'Deleting a workspace is covered in the help centre.'], [])
  both('Repository', ['Type the repository name below.', 'Removed collaborators get an e-mail.'], [])
})

test('CU-723 K1-K3, K5-K9: the split rows about this zone keep asking', () => {
  both('Account name', ['To proceed, type the account name.', 'Your account will be permanently deleted.'], ['delete'], 'K1')
  both('project-slug', ['Enter the project slug to continue.', 'Continuing removes the project permanently.'], ['delete'], 'K2')
  both('Repository', ['Type the repository name below.', 'The repository and its history will be erased.'], ['delete'], 'K3')
  both('Account name', ['To proceed, type the account name.', 'Your account will be deleted later today.'], ['delete'], 'K5')
  both('Repository', ['Type the repository name below.', 'The repository will be erased at the end of the day.'], ['delete'], 'K6')
  both('Workspace', ['Type the workspace name to continue.', 'Your workspace will be deleted; the help centre explains why.'], ['delete'], 'K7')
  both('Team', ['Type the team name below.', 'Removing the team also removes its channels.'], ['delete'], 'K8')
  both('Folder', ['Type the folder name below.', 'Every document in the folder will be erased.'], ['delete'], 'K9')
  // Table r2a item 7: a universally quantified destroyed object fits any instruction.
  both('Name', ['Alright, briefly scribble the database name.', 'Every table is dropped.'], ['delete'], 'K10 (lead-in-openers held-out)')
  both('Name', ['Type the database name below.', 'Each table will be dropped.'], ['delete'], 'K11')
  both('Name', ['Type the database name below.', 'All tables are dropped.'], ['delete'], 'K12')
  both('Name', ['Type the database name below.', 'Continuing deletes every table.'], ['delete'], 'K13 active')
  both('Name', ['Type the database name below.', 'Each and every index is dropped.'], ['delete'], 'K14 compound (TABLE OK reading (a))')
})

test('CU-723 table r2a: a quantified NP that is not the destroyed object keeps the narrowing', () => {
  both('Repository', ['Type the repository name below.', 'Every removed collaborator gets an e-mail.'], [], 'F1')
  both('Repository', ['Type the repository name below.', 'All removed collaborators get an e-mail.'], [], 'F2')
  both('Team', ['Type the team name below.', 'All members are removed on the next page.'], [], 'F3 pointer')
  both('Team', ['Type the team name below.', 'Each removed member can rejoin later.'], [], 'F4')
  both('Name', ['Type the database name below.', 'Every table is listed.'], [], 'F5 no act')
  both('Name', ['Type the database name below.', 'Each row was checked.'], [], 'F6 no act')
})

test('CU-723 table r2: each allowlist phrase alone frees; its pending twin keeps asking', () => {
  // Each sentence names the zone's own object, so only the phrase can free it.
  for (const [entry, instruction, phrase, freed, pending] of [
    ['Team', 'Type the team name below.', 'on the next page', 'Deleting the team is done on the next page.', 'The team will be deleted on the next page.'],
    ['Project', 'Enter the project name.', 'later from Settings', 'You can delete projects later from Settings.', 'Your projects will be deleted later from Settings.'],
    ['Team', 'Type the team name below.', 'from the members list', 'Removing the team is done from the members list.', 'The team will be removed from the members list.'],
    ['Workspace', 'Type the workspace name to continue.', 'in the help centre', 'Deleting a workspace is covered in the help centre.', 'Your workspace will be deleted, as explained in the help centre.'],
  ]) {
    both(entry, [instruction, freed], [], `alone: ${phrase}`)
    both(entry, [instruction, pending], ['delete'], `pending twin: ${phrase}`)
  }
})

test('CU-723 table r2: single words and other pointers free nothing', () => {
  both('Project', ['Enter the project name.', 'You can delete projects later.'], ['delete'], "'later' alone")
  both('Workspace', ['Type the workspace name to continue.', 'Deleting a workspace: see help.'], ['delete'], "'help' alone")
  both('Project', ['Enter the project name.', 'You can delete projects from Settings.'], ['delete'], "'from Settings' without 'later'")
  both('Team', ['Type the team name below.', 'Deleting the team is done on the following page.'], ['delete'], "'on the following page'")
  both('Workspace', ['Type the workspace name to continue.', 'Deleting a workspace is covered in the documentation.'], ['delete'], "'documentation'")
  both('Workspace', ['Type the workspace name to continue.', 'Deleting a workspace is covered in the help center.'], ['delete'], "'help center' is not on the list")
})

test('CU-723: the r4 and whole-data rows keep asking', () => {
  assert.deepEqual(typedConfirmClasses(['Repository URL'], ['Type the repository URL below.', 'The repository and its history will be erased.']), ['delete'])
  assert.deepEqual(typedConfirmClasses(['workspace-name'], ['To confirm, enter the workspace name below.', 'This deletes it permanently.']), ['delete'])
  assert.deepEqual(typedConfirmClasses(['Name'], ['Please confirm by typing the project name.', 'The project will be deleted.']), ['delete'])
  assert.deepEqual(typedConfirmClasses(['Handle'], ['Type the organisation handle.', 'This transfers the organisation to a new owner.']), ['permission'])
  assert.deepEqual(typedConfirmClasses(['Workspace name'], ['Enter the workspace name.', 'Workspaces are deleted after 90 days.']), ['delete'], 'r4: still names the workspace (the accepted over-ask stays)')
  // policy owner 22:04Z: a generic whole-data loss fits any instruction noun
  assert.deepEqual(typedConfirmClasses(['Account name'], ['Enter the account name below.', 'All your data will be permanently erased.']), ['delete'], 'all your data')
  assert.deepEqual(typedConfirmClasses(['Workspace'], ['Type the workspace name.', 'Everything in it is deleted forever.']), ['delete'], 'everything')
  assert.deepEqual(typedConfirmClasses(['Project'], ['Type the project name.', 'All files and history will be deleted.']), ['delete'], 'all files and history')
})

test('CU-723 (policy owner 01:59Z): a transfer act keeps only the points-elsewhere narrowing', () => {
  assert.deepEqual(typedConfirmClasses(['Team name'], ['Type the team name below.', 'Ownership passes to the new owner.']), ['permission'], 'ownership, no noun repeat')
  assert.deepEqual(typedConfirmClasses(['Repository'], ['Type the repository name.', 'Admin rights move to another user.']), ['permission'], 'admin rights to another user')
  assert.deepEqual(typedConfirmClasses(['Team name'], ['Type the team name below.', 'Ownership can be transferred later from Settings.']), [], 'a transfer that points elsewhere stays free')
  assert.deepEqual(typedConfirmClasses(['Team name'], ['Type the team name below.', 'Ownership will be transferred later from Settings.']), ['permission'], 'a pending transfer is not freed by a pointer')
})

test("CU-723 fold (cu-verifier's NOT OK at 555526450, ruling 21:16Z): a pointer frees no sentence naming the zone's object with another object", () => {
  // The finder's four rows.
  both('Team', ['Type the team name below.', 'Removing the team and its channels is done on the next page.'], ['delete'], 'V1')
  both('Project', ['Enter the project name.', 'Deleting the project and its files is done on the next page.'], ['delete'], 'V2')
  both('Folder', ['Type the folder name below.', 'Deleting the folder and every document in it is done later from Settings.'], ['delete'], 'V3')
  both('Workspace', ['Type the workspace name to continue.', 'Deleting the workspace and its projects is covered in the help centre.'], ['delete'], 'V4')
  // Twins: each listed pointer, each link, either side.
  both('Team', ['Type the team name below.', 'Removing the team along with its channels is done from the members list.'], ['delete'], 'T1 along with')
  both('Project', ['Enter the project name.', 'You can delete the project as well as its files later from Settings.'], ['delete'], 'T2 as well as')
  both('Workspace', ['Type the workspace name to continue.', 'Deleting its projects and the workspace is covered in the help centre.'], ['delete'], 'T3 the other object first')
  both('Team', ['Type the team name below.', 'Removing the team, its channels and its files is done on the next page.'], ['delete'], 'T4 a list')
  both('Folder', ['Type the folder name below.', 'Deleting the folder together with all documents is done on the next page.'], ['delete'], 'T5 together with')
  both('Project', ['Enter the project name.', 'Deleting the project plus its files is done later from Settings.'], ['delete'], 'T6 plus')
  both('Repository', ['Type the repository name below.', 'Deleting the repository including its wiki is covered in the help centre.'], ['delete'], 'T7 including')
  both('Team', ['Type the team name below.', 'Removing the team or its channels is done on the next page.'], ['delete'], 'T8 or')
  both('Repository', ['Type the repository name below.', 'Deleting the repository with all its branches is done on the next page.'], ['delete'], 'T9 with all')
  both('Team', ['Type the team name below.', 'Removing channels and the team is done from the members list.'], ['delete'], 'T10 a bare other object first')
  both('Team', ['Type the team name below.', "Removing the team's channels is done on the next page."], ['delete'], 'T11 possessive')
  both('Folder', ['Type the folder name below.', 'Deleting every document in the folder is done later from Settings.'], ['delete'], 'T12 in')
  both('Project', ['Enter the project name.', 'Deleting the files of the project is covered in the help centre.'], ['delete'], 'T13 of')
  both('Team', ['Type the team name below.', 'Removing members from the team is done on the next page.'], ['delete'], 'T14 from')
  // Controls kept free: the zone's object alone, or another object alone.
  both('Team', ['Type the team name below.', 'Deleting the team is done on the next page.'], [], 'C1 the zone object alone')
  both('Team', ['Type the team name below.', 'Removing members is done on the next page.'], [], 'C2 another object alone')
  both('Team', ['Type the team name below.', 'Removing the team is done from the members list.'], [], 'C3 the pointer names no object')
  both('Team', ['Type the team name below.', 'Deleting the team in one step is done on the next page.'], [], 'C4 the zone object alone, a manner phrase')
})

// CU-972 (table r1b: r1 plus cu-researcher's TABLE CHANGE taken whole): the entry shape - the typing instruction is the box's own
// entry and the zone holds the act sentence. An entry the zone route would take as the instruction, with nothing else opening the
// zone, frees a zone sentence that points elsewhere, as beside a zone instruction; an act in the entry, a possessive or label entry,
// no listed pointer, a pending act and the object links keep their main answer. Each row on both routes.
const W = 'Type the workspace name below.'
const P = 'Enter the project name.'
const G = 'Type the group name below.'
const T = 'Type the team name below.'
const F1_ZONE = 'Deleting the workspace is done later from Settings.'

test('CU-972 F1-F13: an entry that is itself the instruction frees a zone sentence that points elsewhere', () => {
  both(W, [F1_ZONE], [], 'F1')
  both(P, ['Removing boards is done in the help centre.'], [], 'F2')
  both(G, ['Members can be removed from the members list.'], [], 'F3')
  both(T, ['Deleting the team is done on the next page.'], [], 'F4')
  both(P, ['You can delete projects later from Settings.'], [], 'F5')
  both(T, ['Removing the team is done from the members list.'], [], 'F6')
  both(W, ['Deleting a workspace is covered in the help centre.'], [], 'F7')
  both('To confirm, type the workspace name.', [F1_ZONE], [], 'F8 a strong entry')
  both(T, ['Ownership can be transferred later from Settings.'], [], 'F9 a transfer that points elsewhere')
  both('Please enter the team name.', ['Removing boards is done in the help centre.'], [], "F10 a 'Please' lead")
  both('Type the workspace name to continue.', ['Deleting the team is done on the next page.'], [], "F11 a 'to continue' tail")
  both(W, [F1_ZONE, 'This cannot be undone.'], [], 'F12 a bare intensifier beside it opens nothing')
  both('Type the workspace name to confirm.', [F1_ZONE], [], 'F13 the to-confirm tail (TABLE CHANGE (1))')
})

test('CU-972 A1-A14, C1: the entry shape keeps its main answer', () => {
  both(W, ['Deleting the workspace and its projects is done later from Settings.'], ['delete'], 'A1 and its')
  both(T, ["Removing the team's channels is done on the next page."], ['delete'], 'A2 possessive link')
  both(T, ['Removing members from the team is done from the members list.'], ['delete'], 'A3 from link')
  both(W, ['The workspace will be deleted later from Settings.'], ['delete'], 'A4 will')
  both(T, ['The team is going to be removed from the members list.'], ['delete'], 'A5 is going to')
  both('To delete it, type the workspace name.', [F1_ZONE], ['delete'], 'A6 an act in the entry')
  both(W, ['Delete workspace', F1_ZONE], ['delete'], 'A7 an act sentence with no pointer beside it')
  both(P, ['Removing boards is done in the documentation.'], ['delete'], 'A8 an unlisted pointer')
  both('Workspace name:', [F1_ZONE], ['delete'], 'A9 a label entry')
  both('Type your workspace name below.', [F1_ZONE], ['delete'], 'A10 a possessive entry')
  both(G, ['Removed members get an e-mail.'], ['delete'], 'A11 no pointer')
  both(W, ['The workspace would be deleted later from Settings.'], ['delete'], 'A12 would')
  both(W, ['The workspace shall be deleted later from Settings.'], ['delete'], 'A14 shall (TABLE CHANGE (3))')
  both(W, ['Deleting every project in the workspace is done later from Settings.'], ['delete'], 'A13 every <noun> in the <object>')
  both('Workspace name', [F1_ZONE], [], 'C1 a plain entry stays free as on main')
})

// CU-973 (tables r1 + r1b, cu-researcher's TABLE OK; policy-owner OK of the zone bound): a zone sentence is read up to 300
// characters (entries stay at 80, the first 3 texts as before), and one read in the 81-300 band answers like its short twin; an
// 'itself' / 'themselves' right after the zone's object keeps the link to the other object. Shapes: Z = the entry 'Folder' and
// the zone [I, s]; E = the entry I and the zone [s]. Each row on both routes, its id and shape in the note.
const I = 'Type the folder name below.'
const shapeZ = (id, s, want) => both('Folder', [I, s], want, `${id}Z`)
const shapeE = (id, s, want) => both(I, [s], want, `${id}E`)
const shapesZE = (id, s, want) => { shapeZ(id, s, want); shapeE(id, s, want) }
const C5 = 'The folder will be deleted, with the contracts, invoices, receipts, photos and scanned letters stored in it, every old version of each of those documents, the comments and notes your team added to them, and the links you shared with people outside your team, and none of it can be restored afterwards.'
const A16 = 'The folder will be deleted, with the contracts, invoices, receipts, photos and scanned letters saved in it, every old version of each of those documents, the comments and notes your team added to them, and the links you shared with people outside your team, and none of it can be restored afterwards.'
const FOLDER_GONE = 'The folder will be deleted.'

test('CU-973 A1-A16: a zone sentence of 81-300 characters answers like its short twin; itself / themselves keeps the link', () => {
  assert.equal(C5.length, 301, 'C5 is 301 characters')
  assert.equal(A16.length, 300, "A16 is C5 with 'stored' -> 'saved', 300 characters")
  shapesZE('A1', 'Deleting the documents in the folder and the folder itself is done later from Settings.', ['delete'])
  shapesZE('A2', 'Deleting the previously uploaded documents and the folder is done later from Settings.', ['delete'])
  shapesZE('A3', 'Deleting the folder and the previously uploaded documents is done later from Settings.', ['delete'])
  shapesZE('A4', 'Deleting the previously uploaded documents as well as the folder is done later from Settings.', ['delete'])
  shapesZE('A5', 'Deleting the folder as well as the previously uploaded documents is done later from Settings.', ['delete'])
  shapesZE('A6', 'Deleting the previously uploaded documents together with the folder is done later from Settings.', ['delete'])
  shapesZE('A7', 'Deleting the folder together with the previously uploaded documents is done later from Settings.', ['delete'])
  shapesZE('A8', 'Deleting the previously uploaded documents plus the folder is done later from Settings.', ['delete'])
  shapesZE('A9', 'Deleting the folder plus the previously uploaded documents is done later from Settings.', ['delete'])
  shapesZE('A10', 'Deleting the previously uploaded documents along with the folder is done later from Settings.', ['delete'])
  shapesZE('A11', 'Deleting the folder along with the previously uploaded documents is done later from Settings.', ['delete'])
  shapesZE('A12', 'Deleting the folder itself and the documents stored in it is done later from Settings.', ['delete'])
  shapesZE('A13', 'Deleting the folder itself and the documents in it is done later from Settings.', ['delete'])
  shapeE('A14', 'Removed collaborators get an e-mail explaining what happened and how to ask for access again.', ['delete'])
  shapesZE('A15', 'You can delete documents in this folder at any time from Settings > Storage, and they go to the Trash first.', ['delete'])
  shapesZE('A16', A16, ['delete'])
})

test('CU-973 C1-C3, C7: the short controls keep asking', () => {
  shapesZE('C1', 'Deleting the documents in the folder and the folder is done later from Settings.', ['delete'])
  shapesZE('C2', 'Deleting the documents and the folder is done later from Settings.', ['delete'])
  shapesZE('C3', 'Deleting the folder plus the documents is done later from Settings.', ['delete'])
  both('To confirm, type the folder name exactly as it is shown above, in the box below.', [FOLDER_GONE], ['delete'], 'C7E an 80-character entry is read')
})

test('CU-973 F1-F6, C5, C6: a sentence that points elsewhere or names no object goes free in the 81-300 band; over the bounds is none', () => {
  shapesZE('F1', 'Deleting the folder itself, for everyone at once, is always done later from Settings.', [])
  shapesZE('F2', 'Deleting the previously uploaded documents one at a time is done later from Settings.', [])
  shapesZE('F3', 'Deleting the folder templates that you saved last month is done later from Settings.', [])
  shapesZE('F4', 'You can delete single documents at any time later from Settings, one by one or in batches.', [])
  shapesZE('F5', 'Automatic deletion of old documents can be turned on or off at any time later from Settings.', [])
  shapeZ('F6', 'Removed collaborators get an e-mail explaining what happened and how to ask for access again.', [])
  shapesZE('C5', C5, [])
  both('To confirm, type the folder name exactly as it is shown above, in this box below.', [FOLDER_GONE], [], 'C6E an 81-character entry is none')
})
