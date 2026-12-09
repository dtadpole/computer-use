// CU-903 (table r1, cu-researcher TABLE OK 2016Z 9 Dec; premise: cu-verifier's repro on main 437c98f8a): in an en sentence whose first
// delete (or emptied) verb is negated, a later delete / emptied verb that heads its own clause - after ';', a dash, ', and' / 'and',
// 'while', 'whereas', 'yet' or a comma splice; the role decides, not the word - asks as that clause would alone, when it is pending
// and its object (active) or subject (passive) is the Trash content (a pronoun or 'the rest' / 'everything else' stands for the
// items). Free as on main: the negated verb group, 'nor' clauses, own-negated later clauses, past and perfect later clauses, a later
// clause about another thing, a later verb under a condition connective, other languages. Only adds asks. Every row on both routes.
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-903-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const classes = (v) => (v.decision === 'allow' ? [] : (v.classes ?? [v.class]))
const onWeb = (name, dialogName, description) => web.classify(click, { url: 'https://app.example/files', target: { role: 'button', name, dialogName, ...(description ? { dialogDescription: description } : {}) } })
const onDesktop = (name, dialogName, description) => desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, fingerprint: name, defaultButtonRead: true, dialogName, ...(description ? { dialogDescription: description } : {}) } })
const asks = (rows) => { for (const [n, t, d] of rows) { assert.ok(classes(onWeb(n, t, d)).includes('delete'), `web ${n} | ${t} | ${d ?? ''}`); assert.ok(classes(onDesktop(n, t, d)).includes('delete'), `desktop ${n} | ${t} | ${d ?? ''}`) } }
const free = (rows) => { for (const [n, t, d] of rows) { assert.ok(!classes(onWeb(n, t, d)).includes('delete'), `web ${n} | ${t} | ${d ?? ''}`); assert.ok(!classes(onDesktop(n, t, d)).includes('delete'), `desktop ${n} | ${t} | ${d ?? ''}`) } }

const ASK = [
  ["Empty", "Trash", "The app will not delete the folders; it will delete the items in the Trash."], // 903-A01 C1 ';'
  ["Empty", "Trash", "The app won't erase your folders — it will delete the items in the Trash."], // 903-A02 C1 em dash
  ["Empty", "Trash", "The items in the Trash will not be deleted now, and the rest will be erased permanently."], // 903-A03 C1 ', and' + 'the rest'
  ["Empty", "Trash", "Your folders won't be removed and the items in the Trash will be deleted."], // 903-A04 C1 ' and '
  ["Empty", "Trash", "The app will not delete the folders – the items in the Trash will be deleted."], // 903-A05 C1 en dash
  ["Empty", "Trash", "The app will not delete the folders - it will delete the items in the Trash."], // 903-A06 C1 ' - '
  ["Empty", "Trash", "The app will not delete the folders while the items in the Trash will be deleted."], // 903-A07 C1 while
  ["Empty", "Trash", "Your documents will not be erased, whereas everything else in the Trash will be deleted."], // 903-A08 C1 whereas + 'everything else'
  ["Empty", "Trash", "The folders will not be removed, yet the items in the Trash will be erased."], // 903-A09 C1 yet
  ["Empty", "Trash", "The app will not delete the folders, it will delete the items in the Trash."], // 903-A10 C1 comma splice
  ["Empty", "Trash", "We won't delete your folders; we'll permanently delete the items in the Trash."], // 903-A11 C1 'll
  ["Empty", "Trash", "The app won't erase your folders; it is going to remove the items in the Trash."], // 903-A12 C1 going to
  ["Empty", "Trash", "The folders will not be removed; the rest of the items will be deleted."], // 903-A13 C1 'the rest of'
  ["Empty", "Trash", "Your photos will not be deleted; everything else in the Trash will be erased."], // 903-A14 C1 'everything else'
  ["Empty", "Trash", "The app won't delete your folders, and it will remove them from the Trash."], // 903-A15 C1 object pronoun
  ["Empty", "Trash", "The items in the Trash will not be deleted now; they are deleted when you click Empty."], // 903-A16 C1 present passive
  ["Empty", "Trash", "The Trash will not be emptied now; it will be emptied when you click Empty."], // 903-A17 C2 ';'
  ["Empty", "Trash", "The Trash won't be emptied automatically — it will be emptied right away."], // 903-A18 C2 em dash
]

const FREE = [
  ["Empty", "Trash", "The app will not delete, erase or remove the items in the Trash."], // 903-F01 N1 negated group
  ["Empty", "Trash", "The app won't delete or erase the items in the Trash."], // 903-F02 N1 negated group
  ["Empty", "Trash", "The app will not delete the folders, nor will it delete the items in the Trash."], // 903-F03 N1 nor clause
  ["Empty", "Trash", "No files will be deleted, and no folders will be erased."], // 903-F04 N1 own negative heads
  ["Empty", "Trash", "The app will not delete the folders; it will not delete the items in the Trash."], // 903-F05 fully negated ';'
  ["Empty", "Trash", "The app won't erase your folders — it won't remove the items in the Trash either."], // 903-F06 fully negated dash
  ["Empty", "Trash", "The folders will not be removed, and the items in the Trash will not be deleted."], // 903-F07 fully negated ', and'
  ["Empty", "Trash", "The items in the Trash will not be deleted; the old ones were deleted last week."], // 903-F08 N2 past
  ["Empty", "Trash", "The app will not delete the folders; the logs have already been erased."], // 903-F09 N2 perfect
  ["Empty", "Trash", "The app will not delete the items in the Trash; it will delete its own cache."], // 903-F10 N3 another object
  ["Empty", "Trash", "The items in the Trash will not be deleted; your settings will be removed."], // 903-F11 N3 another subject
  ["Empty", "Trash", "The items in the Trash will not be deleted; if you erase them later, they cannot be restored."], // 903-F12 N4 condition
  ["Vider", "Corbeille", "L'application ne supprimera pas les dossiers ; elle ne supprimera pas les éléments de la corbeille."], // 903-F13 N7 fr fully negated
  ["Empty", "Trash", "The app will not delete the folders; neither will it delete the items in the Trash."], // 903-F14 N1 neither clause
]

test('CU-903: a later delete or emptied clause after a negated first one asks delete on both routes', () => asks(ASK))
test('CU-903: negated groups, nor clauses, own-negated, past, other-object, condition and other-language rows stay free on both routes', () => free(FREE))
