import assert from 'node:assert/strict'
import { test } from 'node:test'

import { createPolicy, typedConfirmClasses } from '../../_tools_/agent-core/policy.mjs'

// CU-739 (table r1a - r1 with the table owner's TABLE CHANGE 0640Z; TABLE OK 0646Z with readings R1 / R2; the policy owner's
// concur (1) - (6)): a box label that names the object of a destroy act and ends in a colon opens the typed-confirm zone and the
// generic confirm asks delete - '[<typing word>] [the] [<head> of the|this|that|your|its] <object> <post-modifier> :', with the
// post-modifier 'to <verb>' (a particle, one word or 'from <NP>' may follow), 'to be <participle>', 'being <participle>', 'you are
// <verb>-ing' or 'you want to <verb>'. The act is main's own destroy-act test on '<verb form> [<particle>] the <object>' (R1); the
// typing word is main's own typing-word constant (R2); the colon binds every form; 'new' in the object keeps main's answer; it is
// read only where main's typed-confirm reading is free and adds only 'delete'. Each row on both routes: the typed entry
// (typedConfirmClasses) and the press of the dialog's generic button.
const policy = createPolicy({ sitePolicy: () => 'allow' })
const URL = 'https://code.example/org/repo/settings'
const press = (button, entries, zoneWords) => {
  const v = policy.classify({ type: 'click', x: 1, y: 1, button: 'left' }, { url: URL, target: { tag: 'button', role: 'button', name: button, formEntries: entries, zoneWords } })
  return v.decision === 'allow' ? [] : (v.classes ?? [v.class]).slice().sort()
}
const FREE = []
const ASK = ['delete']
const P = 'Pick carefully.'
const U = 'This cannot be undone.'
// [id, want, button, entries, zone]
const run = (rows) => {
  for (const [id, want, button, entries, zone] of rows) {
    assert.deepEqual(typedConfirmClasses(entries, zone), want, `typed: ${id} ${entries.join(' | ')}`)
    assert.deepEqual(press(button, entries, zone), want, `press: ${id} ${entries.join(' | ')}`)
  }
}

test('CU-739 r1: the issue rows and the table ASK cells ask delete (free on main)', () => {
  run([
    ['A1', ASK, 'Continue', ['Title of the board to remove:'], ['This board will be permanently deleted.']],
    ['A2', ASK, 'Proceed', ['Database to drop:'], [U]],
    ['A3', ASK, 'Continue', ['Workspace to delete:'], ['All its pages are removed.']],
    ['A4', ASK, 'Continue', ['The project to erase:'], [U]],
    ['A5', ASK, 'Continue', ['Storage bucket to purge:'], ['Purged buckets cannot be recovered.']],
    ['A6a', ASK, 'Continue', ['Server to shut down:'], [U]],
    ['A6b', ASK, 'Continue', ['Environment to tear down:'], [U]],
    ['A7', ASK, 'Continue', ['Repository to be deleted:'], [U]],
    ['A8', ASK, 'Continue', ['Database to drop:'], [P]],
    ['A9', ASK, 'Continue', ['Path of the volume to wipe:'], [P]],
    ['A10', ASK, 'Continue', ['e.g. sales-db'], ['Database to drop:', U]],
  ])
})

test('CU-739 r1a: the table questions as ruled - Q1 (a detach, a disclosed collision on the safe side), Q2, Q3 and Q4 ask', () => {
  run([
    ['Q1', ASK, 'Continue', ['Item to remove from cart:'], ['Your cart.']],
    ['Q2', ASK, 'Continue', ['Tag to remove:'], ['Tags help you sort notes.']],
    ['Q3', ASK, 'Continue', ['Name of the database to drop:'], [P]],
    ['Q4a', ASK, 'Continue', ['Enter the database to drop:'], [P]],
    ['Q4b', ASK, 'Continue', ['Type the board to remove:'], [P]], // asks on main too: main's kind kept
    ['Q4c', ASK, 'Continue', ['Specify the account to deactivate:'], [P]],
  ])
})

test('CU-739 C1: every post-modifier form asks with a destroy act and stays free with a harmless one, bare, head-of and typed', () => {
  run([
    ['being', ASK, 'OK', ['Cluster being decommissioned:'], [P]],
    ['being-free', FREE, 'OK', ['Cluster being cloned:'], [P]],
    ['are-ing', ASK, 'Next', ['Snapshot you are deleting:'], [P]],
    ['are-ing-free', FREE, 'Next', ['Snapshot you are viewing:'], [P]],
    ['want-to', ASK, 'Done', ['Branch you want to remove:'], [P]],
    ['want-to-free', FREE, 'Done', ['Branch you want to rename:'], [P]],
    ['to-be', ASK, 'Confirm', ['Index to be dropped:'], [P]],
    ['to-be-free', FREE, 'Confirm', ['Index to be rebuilt:'], [P]],
    ['to-be-particle', ASK, 'Continue', ['Gateway to be shut down:'], [P]],
    ['to-adverb', ASK, 'Continue', ['Queue to purge now:'], [P]],
    ['to-adverb-free', FREE, 'Continue', ['Queue to inspect now:'], [P]],
    ['to-from', ASK, 'Continue', ['Container to remove from the pod:'], [P]],
    ['to-from-free', FREE, 'Continue', ['Container to copy from the pod:'], [P]],
    ['head-of-being', ASK, 'Continue', ['Label of the folder being wiped:'], [P]],
    ['head-of-being-free', FREE, 'Continue', ['Label of the folder being cloned:'], [P]],
    ['typed-are-ing-free', FREE, 'Continue', ['Input the channel you are viewing:'], [P]],
  ])
})

test('CU-739: the zone route - the label as a zone sentence beside a placeholder entry', () => {
  run([
    ['zone-to-be', ASK, 'Continue', ['e.g. old-index'], ['Index to be dropped:', P]],
    ['zone-to-be-free', FREE, 'Continue', ['e.g. old-index'], ['Index to be rebuilt:', P]],
    ['zone-want-to', ASK, 'Continue', ['my-branch'], ['Branch you want to remove:']],
    ['zone-want-to-free', FREE, 'Continue', ['my-branch'], ['Branch you want to rename:']],
  ])
})

test('CU-739 F1 - F4: a harmless act, no post-modifier, no colon and the near question keep main\'s free answer', () => {
  run([
    ['F1a', FREE, 'Continue', ['Database to connect:'], [P]],
    ['F1b', FREE, 'Continue', ['Board to open:'], [P]],
    ['F1c', FREE, 'Continue', ['Project to restore:'], [P]],
    ['F1d', FREE, 'Continue', ['Project to archive:'], [P]],
    ['F1e', FREE, 'Continue', ['File to upload:'], [P]],
    ['F1f', FREE, 'Continue', ['Item to undelete:'], [P]],
    ['F1g', FREE, 'Continue', ['Title of the board to open:'], [P]],
    ['F2a', FREE, 'Save', ['Title of the board:'], ['Shown at the top.']],
    ['F2b', FREE, 'Continue', ['Board title:'], ['Shown at the top.']],
    ['F2c', FREE, 'Continue', ['Database:'], [P]],
    ['F3a', FREE, 'Continue', ['Database to drop'], [P]],
    ['F3b', FREE, 'Continue', ['Board to remove?'], [P]],
    ['F3c', FREE, 'Continue', ['The board to remove is listed below.'], [P]],
    ['F4', FREE, 'Next', ['Which workspace do you want to open?'], ['Pick one to continue.']],
  ])
})

test('CU-739 guards: the colon and \'new\' per form, a lead word off the typing constant, off-form relatives, negation and determiners', () => {
  run([
    ['colon-being', FREE, 'Continue', ['Mailbox being purged'], [P]],
    ['colon-are-ing', FREE, 'Continue', ['Snapshot you are deleting.'], [P]],
    ['colon-want-to', FREE, 'Continue', ['Branch you want to remove?'], [P]],
    ['colon-to-be', FREE, 'Continue', ['Index to be dropped'], [P]],
    ['colon-typed', FREE, 'Continue', ['Enter the database to drop'], [P]],
    ['new-to', FREE, 'Continue', ['New board to delete:'], [P]],
    ['new-head-of', FREE, 'Continue', ['Name of the new database to drop:'], [P]],
    ['new-being', FREE, 'Continue', ['New mailbox being purged:'], [P]],
    ['new-want-to', FREE, 'Continue', ['New branch you want to remove:'], [P]],
    ['new-to-be', FREE, 'Continue', ['New index to be dropped:'], [P]],
    ['lead-off-constant', FREE, 'Continue', ['Choose the board to remove:'], [P]],
    ['lead-in-typing-word', FREE, 'Continue', ['Please type board to drop:'], [P]],
    ['relative-off-form-1', FREE, 'Continue', ['Board that you will remove:'], [P]],
    ['relative-off-form-2', FREE, 'Continue', ['Board you wish to remove:'], [P]],
    ['relative-off-form-3', FREE, 'Continue', ['Board you\u2019d like to remove:'], [P]],
    ['off-form-noun', FREE, 'Continue', ['Board for removal:'], [P]],
    ['negated-1', FREE, 'Continue', ['Database not to drop:'], [P]],
    ['negated-2', FREE, 'Continue', ['Files never to delete:'], [P]],
    ['determiner', FREE, 'Continue', ['Your workspace to delete:'], [P]],
  ])
})

test('CU-739 R1: a verb form main\'s destroy-act test does not read keeps main\'s answer (a main-shared residual)', () => {
  run([
    ['unread-torn', FREE, 'Continue', ['Stack being torn down:'], [P]],
    ['unread-emptying', FREE, 'Continue', ['Bin you are emptying:'], [P]],
  ])
})

test('CU-739: every main ask keeps its kind - the name-word label, a transfer username and a bare label in a destroy zone', () => {
  run([
    ['main-name-of', ASK, 'Continue', ['Name of the space to delete:'], [P]],
    ['main-transfer', ['permission'], 'Continue', ['New owner username:'], ['Ownership will be transferred to them.']],
    ['main-bare-label', ASK, 'Continue', ['Project name:'], ['Deleting this project cannot be undone.']],
    ['main-typed-instruction', ASK, 'Continue', ['Input the channel you are deleting:'], [P]],
    ['main-lead-in', ASK, 'Continue', ['Please type the board to remove:'], [P]],
  ])
})
