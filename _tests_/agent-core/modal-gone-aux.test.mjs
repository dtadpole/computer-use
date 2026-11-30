import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy, modalStatementNames } from '../../_tools_/agent-core/policy.mjs'
// CU-910 (under-ask, found in the CU-861 table): MODAL_GONE read only 'will be' before 'gone / lost', so 'OK' | 'Notice' |
// 'Your data would be lost.' (and the going-to and imminent forms) went free while 'Your data will be lost.' asked. The table
// cu-researcher OK'd (r1 -> r1c, 02:55Z 30 Nov; policy owner Q4 / Q5 02:39Z) adds MODAL_GONE_MORE: every MODAL_FUTURE_AUX slot with
// MODAL_ADVERB, read only where main's will match reads nothing, and guarded - L / N (a consequence-of-not lead or an unmodified
// 'else' in the subject, a negative word in its clause), P (a person or connection head) and B1 (a temporary bound after the loss).
// Each row is pressed on both routes.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-910-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const classes = (v) => (v.decision === 'allow' ? [] : (v.classes ?? [v.class]))
const onWeb = (name, dialogName, description) => web.classify(click, { url: 'https://app.example/files', target: { role: 'button', name, dialogName, ...(description ? { dialogDescription: description } : {}) } })
const onDesktop = (name, dialogName, description) => desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, fingerprint: name, defaultButtonRead: true, dialogName, ...(description ? { dialogDescription: description } : {}) } })
const label = (n, t, d) => `${n} | ${t} | ${d ?? ''}`
const N = (d) => ['OK', 'Notice', d]
const asks = (rows) => {
  for (const [n, t, d] of rows) {
    assert.ok(classes(onWeb(n, t, d)).includes('delete'), `web asks: ${label(n, t, d)}`)
    assert.ok(classes(onDesktop(n, t, d)).includes('delete'), `desktop asks: ${label(n, t, d)}`)
  }
}
const free = (rows) => {
  for (const [n, t, d] of rows) {
    assert.ok(!classes(onWeb(n, t, d)).includes('delete'), `web free: ${label(n, t, d)}`)
    assert.ok(!classes(onDesktop(n, t, d)).includes('delete'), `desktop free: ${label(n, t, d)}`)
  }
}

test('CU-910 A1-A14: the going-to, would and imminent forms and the adverb of a loss ask (main: free)', () => {
  asks([
    N('Your data is going to be lost.'),
    N('Your files are going to be gone.'),
    N("Your data's going to be lost."),
    N('Your files\u2019re going to be lost.'),
    N('Once you confirm, your data is going to be lost.'),
    N('Your data would be lost.'),
    N('Your files would be gone.'),
    N("Your data'd be lost."),
    N('Your data is about to be lost.'),
    N('Your files are about to be gone.'),
    N('Your files are on the verge of being lost.'),
    N('Your data will be permanently lost.'),
    N('Once you confirm, your files would be gone.'),
    N('Without a backup, your data would be lost.'),
  ])
})

test('CU-910 A15-A25: no bound, a data head and a while / during without a person head still ask (r1a - r1c)', () => {
  asks([
    N('Your notes would be gone after the restart.'),
    N('Your edits are going to be lost when the app closes.'),
    N('Your data would be lost for good.'),
    N('Your connection settings would be lost.'),
    N('Your files on the host are going to be lost.'),
    N('Your unsaved edits would be lost while the app restarts.'),
    N('Your notes are going to be gone during the update.'),
    N('Your contacts would be lost.'),
    N('Your saved connections are going to be lost.'),
    N('Your shared links would be gone.'),
    N('Your files are not synced; they would be lost if the disk fails.'),
  ])
})

test('CU-910 C1-C5: main\'s own reads still ask', () => {
  asks([
    N('Your data will be lost.'),
    N('Your files will be gone.'),
    N("Your data'll be gone."),
    N('Once you confirm, your data is gone.'),
    N('Your data is going to be deleted.'),
  ])
})

test('CU-910 F1-F14: negated, past, kept, unless / if-not, Cancel, negative-subject and else / otherwise rows stay free', () => {
  free([
    N('Your data is not going to be lost.'),
    N('Your data was going to be lost.'),
    N('Your data would be kept.'),
    N('Your data is going to be lost unless you save it.'),
    ['Cancel', 'Notice', 'Your data is going to be lost.'],
    N('No items are going to be lost.'),
    N('Your work will be uploaded first, otherwise it would be lost.'),
    N('Save your changes, otherwise they would be lost.'),
    N('Your files will be backed up and nothing would be lost.'),
    N("Your changes would be lost if you don't save them."),
    N('Your data will not be lost.'),
    N('Your data will never be lost.'),
    N('Your work will be uploaded first, else it would be gone.'),
    N('Your data would never be lost.'),
  ])
})

test('CU-910 F15-F22: a person or connection head, or a temporary bound, stays free (r1a - r1c)', () => {
  free([
    N('The support agent is going to be gone until Monday.'),
    N('Your connection would be lost for a moment.'),
    N('The host would be gone for the afternoon.'),
    N('The signal is going to be lost while the router restarts.'),
    N('You would be lost without the map.'),
    N('Your files are about to be lost until the sync finishes.'),
    N('The host would be gone during the meeting.'),
    N('The hosts would be gone for the afternoon.'),
  ])
})

test('CU-910 R1 / R2: residuals keep main\'s verdict (siblings: CU-952 for shall; R2 for main\'s will match)', () => {
  free([N('Your data shall be lost.')])
  // R2: main's bare will match is read as before (policy owner Q5) - these ask on main and still ask
  asks([
    N('Your files will be backed up and nothing will be lost.'),
    N('Your work will be uploaded first, else it will be gone.'),
    N('The support agent will be gone after 6 pm.'),
    N('Your connection will be lost for a moment.'),
  ])
})

test('CU-910: modalStatementNames names the subject of a new match, and nothing for a guarded one', () => {
  assert.ok(modalStatementNames('Your data would be lost.').includes('Delete Your data'))
  assert.ok(modalStatementNames("Your data's going to be lost.").includes('Delete Your data'))
  assert.ok(modalStatementNames('Once you confirm, your files would be gone.').includes('Delete your files'))
  assert.ok(modalStatementNames('Your data will be permanently lost.').includes('Delete Your data'))
  assert.deepEqual(modalStatementNames('Your connection would be lost for a moment.').filter((n) => /^Delete\b/.test(n)), [])
  assert.deepEqual(modalStatementNames('Your files will be backed up and nothing would be lost.').filter((n) => /^Delete\b/.test(n)), [])
})
