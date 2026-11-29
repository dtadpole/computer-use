import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy, modalStatementNames } from '../../_tools_/agent-core/policy.mjs'
// CU-923 + CU-921 (under-asks on the delete consent; one build, table r2 + r2a, cu-researcher's TABLE OK 01:15Z 29 Nov, the policy
// owner's concur 01:11Z). MODAL_FUTURE read only the sentence's first will / would / going-to / about-to match and main's own first
// will / would / going-to match, so '... will be backed up and the old copies will be deleted.' went free. Every later match is now
// read too, unless L - a consequence-of-not lead (CONSEQUENCE_OF_NOT_CLAUSE) or an 'else' not right after a word it modifies,
// anywhere in its subject, no punctuation read - or N - a negative word (no / none / nothing / nobody / neither / not) anywhere in
// its own clause - guards it; main's two reads keep main's verdict. CU-921: a determiner-led 'otherwise' modifies the noun after it
// ('your otherwise unused files'), so the description filter adds the texts of the sentences it no longer sets aside (keptWide,
// a union with main's kept) and the access filter reads them (B). Residuals, as on main: a comma-set 'otherwise' ('Your files,
// otherwise unused, will be deleted.'), 'or otherwise moved' in a later clause, a later match past the 120-character subject bound,
// and a 'not' in the later clause that negates no head ('files not backed up will be deleted'). Each row is pressed on both routes.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-923-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const classes = (v) => (v.decision === 'allow' ? [] : (v.classes ?? [v.class]))
const onWeb = (name, dialogName, description) => web.classify(click, { url: 'https://app.example/files', target: { role: 'button', name, dialogName, ...(description ? { dialogDescription: description } : {}) } })
const onDesktop = (name, dialogName, description) => desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, fingerprint: name, defaultButtonRead: true, dialogName, ...(description ? { dialogDescription: description } : {}) } })
const both = (n, t, d) => [classes(onWeb(n, t, d)).sort(), classes(onDesktop(n, t, d)).sort()]
const label = (n, t, d) => `${n} | ${t} | ${d ?? ''}`
// 'OK' | 'Notice' | sentence (the description route) and, for the rows the table marks 't', 'OK' | sentence (the title route)
const desc = (sentences) => sentences.map((s) => ['OK', 'Notice', s])
const descAndTitle = (sentences) => sentences.flatMap((s) => [['OK', 'Notice', s], ['OK', s, undefined]])
const asks = (rows, cls = 'delete') => {
  for (const [n, t, d] of rows) {
    const [w, k] = both(n, t, d)
    assert.ok(w.includes(cls) && k.includes(cls), `${cls} on both routes: ${label(n, t, d)}`)
  }
}
const free = (rows, cls = 'delete') => {
  for (const [n, t, d] of rows) {
    const [w, k] = both(n, t, d)
    assert.ok(!w.includes(cls) && !k.includes(cls), `free of ${cls}: ${label(n, t, d)}`)
  }
}
// each row asks, on both routes, exactly the classes its twin (which asks on main) asks
const twin = (pairs, cls) => {
  for (const [n, t, d, nt, tt, dt] of pairs) {
    const [w, k] = both(n, t, d)
    const [tw, tk] = both(nt ?? n, tt ?? t, dt)
    assert.ok(tw.length > 0, `twin asks: ${label(nt ?? n, tt ?? t, dt)}`)
    assert.deepEqual(w, tw, `web ${label(n, t, d)}`)
    assert.deepEqual(k, tk, `desktop ${label(n, t, d)}`)
    if (cls) assert.ok(w.includes(cls) && k.includes(cls), `${cls}: ${label(n, t, d)}`)
  }
}
// each row's classes equal its twin's on both routes (asked or not)
const parity = (pairs) => {
  for (const [n, t, d, dt] of pairs) {
    assert.deepEqual(both(n, t, d), both(n, t, dt), `parity ${label(n, t, d)} ~ ${dt}`)
  }
}

test('CU-923 K1-K8: a later will / would / going-to / about-to risk match main never read names its act', () => {
  // K1 (the filed row) on both routes; K2-K3 were free pins in modal-en-imminent.test.mjs
  asks(descAndTitle(['Your files will be backed up and the old copies will be deleted.']))
  asks(desc([
    'Your session will be closed and your files will be deleted.',
    'Your account will be suspended, but your files will be deleted.',
    // K4: a third match, after a second non-risk one
    'Your files will be synced, your settings will be saved and the old copies will be erased.',
    // K5-K7: each auxiliary slot as the later match
    'Your work will be uploaded and the local copy would be deleted.',
    'Your work will be uploaded and your files are going to be removed.',
    'Your work will be uploaded and your files are about to be erased.',
    // K8: 'else' right after a word it modifies is no lead
    'Your files will be backed up and everything else will be deleted.',
  ]))
})

test('CU-921 + CU-923 K9-K11: a determiner-led \'otherwise\' modifies the noun after it, so the delete it guarded asks', () => {
  // K9 (U1, CU-921's filed row) on both routes; K10: 'all' + 'otherwise' + a word that is no determiner, pronoun or auxiliary
  asks(descAndTitle(['Your session will be ended and your otherwise unused files will be deleted.']))
  asks(desc(['Your session will be ended and all otherwise unused files will be deleted.']))
  // K11: CU-921 table r1 A1-A4, A6, A7 ask as their twins without 'otherwise' do (A7 on both routes)
  twin([
    ['OK', 'Notice', 'Your otherwise unused files will be deleted.', 'OK', 'Notice', 'Your unused files will be deleted.'],
    ['OK', 'Notice', 'The otherwise empty folder will be permanently deleted.', 'OK', 'Notice', 'The empty folder will be permanently deleted.'],
    ['OK', 'Notice', 'Your otherwise identical copies will be removed.', 'OK', 'Notice', 'Your identical copies will be removed.'],
    ['OK', 'Notice', 'Every otherwise unused file is about to be erased.', 'OK', 'Notice', 'Every unused file is about to be erased.'],
    // A6: the second sentence is read on its own, as its twin's is on main
    ['OK', 'Notice', 'Your session will be ended. Your otherwise unused files will be deleted.', 'OK', 'Notice', 'Your session will be ended. Your unused files will be deleted.'],
    ['OK', 'Notice', 'Delete your otherwise unused files?', 'OK', 'Notice', 'Delete your unused files?'],
    ['OK', 'Delete your otherwise unused files?', undefined, 'OK', 'Delete your unused files?'],
  ], 'delete')
  // A5: asks exactly as its twin does (asked or not)
  parity([['OK', 'Notice', 'An otherwise idle session will be closed.', 'An idle session will be closed.']])
})

test('CU-923 E1-E10: a later match after a consequence-of-not lead or an unmodified \'else\' stays free, whatever the punctuation', () => {
  free(descAndTitle([
    // E1-E7
    'Your work will be uploaded first, else it would be deleted.',
    'Your work will be uploaded first; else, it would be deleted.',
    'Your work will be uploaded first, else, it would be deleted.',
    'Your work will be uploaded first - else it would be deleted.',
    'Your work will be uploaded first (else it would be deleted.',
    'Your work will be uploaded first, or else it would be deleted.',
    'Your work will be uploaded first else it would be deleted.',
    // E8
    'Your work will be uploaded first, otherwise it would be deleted.',
    'Your work will be uploaded first; otherwise, it would be deleted.',
    'Your work will be uploaded first or otherwise it would be deleted.',
    // E9: the lead MODAL_CLAUSE_LEAD strips stays in the guard of the clause it reads on its own
    'If you do not save, your work will be kept and the old copies will be deleted.',
    // E10: every later match after the lead
    'Your work will be saved; otherwise your session will be closed and your files will be deleted.',
  ]))
})

test('CU-923 N1-N8: a negative word anywhere in the later match\'s own clause keeps it free; an in-group negation finds no match', () => {
  free(desc([
    // N1 (modal-en-imminent.test.mjs's free rows)
    'Your files will be kept and none of them will be deleted.',
    'Your account will be suspended, but nothing will be deleted.',
    'Your files will be kept and nothing is about to be deleted.',
    'Your account will be suspended - nothing will be deleted.',
    'Your account will be suspended (nothing will be deleted).',
    'Your account will be suspended, and then nothing will be deleted.',
    'Your account will be suspended, but not one file will be deleted.',
    // N2-N3
    'Your account will be suspended; nothing, though, will be deleted.',
    'Your account will be suspended, but no files will be deleted.',
    'Your files will be backed up and nothing else will be deleted.',
    // N4-N8 (table r2a): a word between the clause break and the negative word
    'Your files will be backed up, so that nothing will be deleted.',
    'Your files will be backed up, which means nothing will be deleted.',
    'Your files will be backed up; rest assured that no file will be deleted.',
    'Your files will be backed up to make sure nothing will be deleted.',
    'Your account will be suspended; meanwhile nothing will be deleted.',
    // cu-researcher's row (TABLE OK 01:15Z): 'will never be' is no MODAL_FUTURE_AUX match, as a first match
    'Your files will be backed up and the old copies will never be deleted.',
  ]))
})

test('CU-923 + CU-921 G1-G3, W1, F1-F11: no later match, or a lead \'otherwise\' the filter still sets aside, stays free', () => {
  free(desc([
    // G1 'will not be', G2 'will otherwise be', G3 past: no MODAL_FUTURE_AUX match
    'Your files will be backed up and the old copies will not be deleted.',
    'Your files will be backed up and the old copies will otherwise be deleted.',
    'Your files were backed up and the old copies were deleted.',
    // W1: 'all' + 'otherwise' + a determiner is a lead
    'Save it all otherwise your files will be deleted.',
    // CU-921 table r1 F1-F11
    'Your work will be uploaded first, otherwise it would be deleted.',
    'Back up now; otherwise, your files will be deleted.',
    'Save first otherwise your files will be deleted.',
    'Otherwise unused files will be deleted.',
    'Files you archived or otherwise moved will be deleted.',
    'Back up your otherwise unused files, otherwise they will be deleted.',
    'Note that otherwise your files will be deleted.',
    'Your otherwise unused files will not be deleted.',
    'No otherwise unused files will be deleted.',
    'Your otherwise unused files were deleted.',
    'Your otherwise unused files have been deleted.',
    'Your files will otherwise be deleted.',
    'Your files would otherwise be lost.',
  ]))
})

test('CU-923 P1-P5: main\'s own reads keep main\'s verdict', () => {
  parity([
    // P1, P2 (main's own negative subject, CU-908) and P4 (main's first match of the second sentence): equal to their main twins
    ['OK', 'Notice', 'Your session is about to be closed and none of your files will be deleted.', 'None of your files will be deleted.'],
    ['OK', 'Notice', 'No file is about to be erased.', 'No file is going to be erased.'],
    ['OK', 'Notice', 'Nothing is about to be deleted.', 'Nothing is going to be deleted.'],
    ['OK', 'Notice', 'Your work will be uploaded first. Else, it would be deleted.', 'Your work will be uploaded first. Afterwards, it would be deleted.'],
  ])
  // P3: 'or else' before main's first match asks, as on main
  asks(descAndTitle(['Back up now, or else your files will be deleted.']))
  // P5: main's own will-match after an imminent first match asks whatever heads its subject (modal-en-imminent.test.mjs)
  asks(desc([
    'Your session is about to be closed and your files will be deleted.',
    'The meeting is about to be closed and its recordings will be deleted.',
    'Your session is about to be closed and everything else will be deleted.',
    'Your account is about to be locked and files you no longer use will be deleted.',
  ]))
  // P5: an emptying button's dialog is read as 'Empty trash' only, or not at all (trash-contrast-clauses.test.mjs)
  free([
    ['Empty', 'Trash', 'The app will not delete the folders, but nothing in the Trash will be deleted.'],
    ['Empty', 'Trash', 'The items will not be deleted, but the files will be moved.'],
  ])
})

test('CU-921 B1-B3: the access filter reads a determiner-led \'otherwise\' sentence; an emptying dialog stays \'Empty trash\' only', () => {
  // B1: 'Allow' asks permission only through B (the access filter opens the dialog read), as its twin does, on both routes
  twin([
    ['Allow', 'Notice', 'Your otherwise idle helper will be able to read your files.', 'Allow', 'Notice', 'Your idle helper will be able to read your files.'],
    ['Allow', 'Your otherwise idle helper will be able to read your files.', undefined, 'Allow', 'Your idle helper will be able to read your files.'],
  ], 'permission')
  // B2: its consequence-of-not twin stays free
  free([['Allow', 'Notice', 'Back up first; otherwise, the helper will be able to read your files.']], 'permission')
  // B3: B cannot turn onlyTrash off (ACCESS_ALLOW and EMPTYING_BUTTON both anchor the whole button name), so the access
  // sentence an 'Empty' dialog now keeps adds nothing: 'Empty trash' only, as on main
  parity([['Empty', 'Trash', 'Your otherwise idle helper will be able to delete items. All items in the Trash will be erased.', 'All items in the Trash will be erased.']])
  asks([['Empty', 'Trash', 'Your otherwise idle helper will be able to delete items. All items in the Trash will be erased.']])
})

test('CU-923: modalStatementNames names a later act unless L or N guards it', () => {
  assert.ok(modalStatementNames('Your files will be backed up and the old copies will be deleted.').includes('Delete Your files will be backed up and the old copies'))
  assert.ok(modalStatementNames('Your files will be backed up and everything else will be deleted.').includes('Delete Your files will be backed up and everything else'))
  assert.ok(modalStatementNames('Your session will be ended and all otherwise unused files will be deleted.').includes('Delete Your session will be ended and all otherwise unused files'))
  for (const s of [
    'Your work will be uploaded first, else it would be deleted.',
    'Your work will be uploaded first, otherwise it would be deleted.',
    'If you do not save, your work will be kept and the old copies will be deleted.',
    'Your files will be backed up, so that nothing will be deleted.',
  ]) assert.deepEqual(modalStatementNames(s).filter((n) => /^Delete\b/.test(n)), [], `no delete name: ${s}`)
})
