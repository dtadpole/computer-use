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
