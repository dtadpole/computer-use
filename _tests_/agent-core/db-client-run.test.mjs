import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { DATABASE_CLIENT_APPS, isDatabaseClientApp } from '../../_tools_/agent-core/app-kinds.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'

// CU-583 (table r1a with TABLE OK 1548Z, TABLE ANSWERs 1624Z / 1658Z, the policy owner's concur (1) - (6)): in the four database
// clients a Run / Execute / Commit control, or an Apply of pending changes, asks launch_code (rule db:run); everything else keeps
// its answer. "Its answer" is read off the same row in an unlisted client (OTHER), which no rule knows - as main reads every client.
const TP = 'com.tinyapp.TablePlus'
const SA = 'com.sequel-ace.sequel-ace'
const DB = 'org.jkiss.dbeaver.core.product'
const PO = 'at.eggerapps.Postico'
const TP_BETA = 'com.tinyapp.TablePlus.beta'
const OTHER = 'com.dbvis.DbVisualizer'
const LOOKALIKES = ['com.tinyapp.TablePlusX', 'at.eggerapps.Postico2', 'com.sequel-ace']
const VSCODE = 'com.microsoft.VSCode'
const DATAGRIP = 'com.jetbrains.datagrip'
const TEXTEDIT = 'com.apple.TextEdit'
const S1 = [TP, SA, DB, PO]
const ALL = [...S1, TP_BETA, OTHER, ...LOOKALIKES, VSCODE, DATAGRIP, TEXTEDIT]
const tmp = mkdtempSync(join(tmpdir(), 'cu-583-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
for (const id of ALL) store.grantAlways(id, { by: 'api' })
const policy = createAppPolicy({ scope: ALL, approvals: store, preApprovals: [{ class: 'launch_code' }, { class: 'unknown_target' }] })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const control = (app, name, role = 'AXButton') => ({ origin: app, role, name, fingerprint: name, defaultButtonRead: true })
const editor = (app) => ({ origin: app, role: 'AXTextArea', name: 'SQL Editor', editable: true, fingerprint: 'ed', defaultButtonRead: true })
const bound = (...names) => ({ items: names.map((name) => ({ role: 'AXMenuItem', name, enabled: true })) })
const judge = (app, action, target, boundMenuItem = { none: true }) => policy.classify(action, { frontmostBundleId: app, target, boundMenuItem })
const cell = (v) => [v.decision, v.class ?? null, v.classes ?? null, v.rule]
const clickAt = (app, name, role, type = 'click') => judge(app, { ...click, type }, control(app, name, role))
const keyAt = (app, keys, boundMenuItem) => judge(app, { type: 'keypress', keys }, editor(app), boundMenuItem)
// A row that asks: launch_code first, then whatever the row asks in an unlisted client (a main ask keeps its kind).
const asks = (v, base, what) => {
  assert.deepEqual(cell(v), ['confirm', 'launch_code', ['launch_code', ...(base.classes ?? [])], 'db:run'], what)
}
const keeps = (v, base, what) => assert.deepEqual(cell(v), cell(base), what)

test('CU-583: S1 is the four ids from their casks, and an id below one after a dot; look-alikes are not in', () => {
  assert.deepEqual(DATABASE_CLIENT_APPS.flatMap((entry) => entry.ids), S1)
  for (const id of [...S1, TP_BETA, 'COM.TINYAPP.TABLEPLUS']) assert.equal(isDatabaseClientApp(id), true, id)
  for (const id of [OTHER, ...LOOKALIKES, VSCODE, DATAGRIP, TEXTEDIT, '', undefined]) assert.equal(isDatabaseClientApp(id), false, String(id))
})

test('CU-583 A1 - A6, A10, A11, A13, T07: a Run / Execute / Commit / Apply-changes control asks launch_code; a main ask keeps its kind', () => {
  for (const [app, name, role] of [[TP, 'Run'], [SA, 'Run Current', 'AXMenuItem'], [DB, 'Run All'], [PO, 'Execute'], [TP, 'Execute Query'],
    [DB, 'Execute Script', 'AXMenuItem'], [PO, '▶ Run Query'], [DB, 'Commit to Server'], [SA, 'Apply Every Change'], [SA, 'Apply All Edits'],
    [TP, 'Commit'], [TP, 'Commit Changes'], [PO, 'Apply Changes'], [TP_BETA, 'Run Selection'], [SA, 'Execute…', 'AXPopUpButton'], [DB, 'Run-All', 'AXMenuButton']]) {
    asks(clickAt(app, name, role), clickAt(OTHER, name, role), `${app} ${name}`)
  }
  const base = clickAt(OTHER, 'Execute Query')
  assert.deepEqual(base.classes, ['install'])
  assert.deepEqual(clickAt(TP, 'Execute Query').classes, ['launch_code', 'install'])
  assert.deepEqual(clickAt(SA, 'Apply All Edits').classes, ['launch_code', 'permission'])
  for (const type of ['double_click', 'triple_click']) asks(clickAt(PO, 'Run', 'AXButton', type), clickAt(OTHER, 'Run', 'AXButton', type), type)
})

test('CU-583 T1: the head is the first word after leading non-letters, a run of letters, any case; only run / execute', () => {
  for (const name of ['RUN QUERY', 'run', '⚡ Execute Statement', '▶︎ Run', 'Run…', 'Run-All', 'Execute (⌘↩)']) asks(clickAt(TP, name), clickAt(OTHER, name), name)
  for (const name of ['Rerun', 'Re-run', 'Running…', 'Runs', 'Executed Statements', 'Execution Plan', 'Query Run Log', 'Last Execute Time', 'Auto Commit Mode', 'Committed', 'Recommit', 'Applying…']) {
    keeps(clickAt(TP, name), clickAt(OTHER, name), name)
  }
})

test('CU-583 T2: Apply + an optional determiner + qualifiers + a change-noun asks; any other object or word keeps its answer', () => {
  for (const noun of ['Change', 'Changes', 'Edit', 'Edits', 'Modification', 'Modifications', 'Alteration', 'Alterations']) {
    asks(clickAt(DB, `Apply ${noun}`), clickAt(OTHER, `Apply ${noun}`), noun)
  }
  for (const name of ['Apply the Changes', 'Apply These Edits', 'Apply Those Modifications', 'Apply Your Changes', 'Apply My Edits', 'Apply All Changes',
    'Apply All Pending Changes', 'Apply Pending All Edits', 'Apply the Unsaved Every Change', 'Apply Changes to Database', 'Apply Unsaved Edits…']) {
    asks(clickAt(PO, name), clickAt(OTHER, name), name)
  }
  for (const name of ['Apply', 'Apply…', 'Apply Color Scheme', 'Apply Update', 'Apply Revision', 'Apply Filter', 'Apply Selected Changes', 'Apply Schema Changes',
    'Apply Pending the Changes', 'Apply All', 'Save', 'Save Changes', 'Save All Edits', 'Applied Changes']) {
    keeps(clickAt(PO, name), clickAt(OTHER, name), name)
  }
})

test('CU-583 concur (1): only a control is read - a grid cell, row, static text, text field, the editor or a menu-bar title keeps its answer', () => {
  for (const role of ['AXCell', 'AXRow', 'AXStaticText', 'AXTextField', 'AXTextArea', 'AXMenuBarItem', 'AXGroup']) {
    for (const name of ['Run', 'Execute', 'Commit', 'COMMIT;', 'Apply Changes']) keeps(clickAt(SA, name, role), clickAt(OTHER, name, role), `${role} ${name}`)
  }
})

test('CU-583 A7 - A9, A12, T3: a chord asks only through a bound menu item that qualifies - every item read, enabled or not', () => {
  asks(keyAt(TP, ['META', 'ENTER'], bound('Run Current')), keyAt(OTHER, ['META', 'ENTER'], bound('Run Current')), 'A7')
  asks(keyAt(SA, ['META', 'SHIFT', 'ENTER'], bound('Run All')), keyAt(OTHER, ['META', 'SHIFT', 'ENTER'], bound('Run All')), 'A8')
  asks(keyAt(PO, ['META', 'R'], bound('Run')), keyAt(OTHER, ['META', 'R'], bound('Run')), 'A9')
  asks(keyAt(TP, ['CTRL', 'ALT', 'K'], bound('Commit Block')), keyAt(OTHER, ['CTRL', 'ALT', 'K'], bound('Commit Block')), 'A12')
  const second = bound('Select Line', 'Run Current', 'Format')
  asks(keyAt(DB, ['META', 'E'], second), keyAt(OTHER, ['META', 'E'], second), 'a Run item second')
  const disabled = { items: [{ role: 'AXMenuItem', name: 'Copy', enabled: true }, { role: 'AXMenuItem', name: 'Run Current', enabled: false }] }
  asks(keyAt(DB, ['META', 'E'], disabled), keyAt(OTHER, ['META', 'E'], disabled), 'a disabled Run item second')
  asks(keyAt(SA, ['META', 'K'], { role: 'AXMenuItem', name: 'Apply Pending Changes' }), keyAt(OTHER, ['META', 'K'], { role: 'AXMenuItem', name: 'Apply Pending Changes' }), 'one bound name')
})

test('CU-583 F9: an unbound or unreadable chord, the IDE fixed run chords, and a chord bound elsewhere keep their answer in S1', () => {
  for (const keys of [['META', 'R'], ['F5'], ['SHIFT', 'ENTER'], ['CTRL', 'ENTER'], ['META', 'ENTER']]) {
    for (const b of [{ none: true }, null, undefined, {}, bound('New Query'), bound('Save', 'Copy'), bound('Rerun Last')]) {
      keeps(keyAt(PO, keys, b), keyAt(OTHER, keys, b), `${keys.join('+')} ${JSON.stringify(b)}`)
    }
  }
})

test('CU-583 F1 - F8, F10 - F13: other controls in S1, and the same names outside S1, keep their answer', () => {
  for (const name of ['Connect', 'Open', 'Refresh', 'Browse', 'New Query', 'Filter', 'Cancel', 'Test Connection', 'Debug', 'Build', 'Explain', 'Format', 'Delete Rows']) {
    for (const app of S1) keeps(clickAt(app, name), clickAt(OTHER, name), `${app} ${name}`)
  }
  for (const app of [...LOOKALIKES, TEXTEDIT]) {
    for (const name of ['Run', 'Execute', 'Commit', 'Apply Changes']) keeps(clickAt(app, name), clickAt(OTHER, name), `${app} ${name}`)
  }
  keeps(clickAt(TP, 'Query Run Log', 'AXMenuItem'), clickAt(OTHER, 'Query Run Log', 'AXMenuItem'), 'F11')
  keeps(clickAt(DB, 'Executed Statements'), clickAt(OTHER, 'Executed Statements'), 'F12')
  keeps(clickAt(PO, 'Apply Color Scheme'), clickAt(OTHER, 'Apply Color Scheme'), 'F13')
})

test('CU-583 K1: the IDEs keep their own run rule; DataGrip still asks launch_code by ide:run, not db:run', () => {
  assert.equal(clickAt(DATAGRIP, 'Run').rule, 'ide:run')
  assert.equal(clickAt(VSCODE, 'Run Python File').rule, 'ide:run')
  assert.equal(keyAt(VSCODE, ['F5']).rule, 'ide:run')
  assert.notEqual(clickAt(VSCODE, 'Commit').rule, 'db:run')
})
