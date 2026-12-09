import assert from 'node:assert/strict'
import { test } from 'node:test'

import { createPolicy, typedConfirmClasses } from '../../_tools_/agent-core/policy.mjs'

// CU-960 (table r1a: the cu-researcher's TABLE CHANGE 1625Z; the policy owner's concur C1 - C5): the present third-person singular
// of a destroy verb the act list holds only in other forms reads, inside that entry's own frame, as the listed form does. Both
// routes: the typed entry (typedConfirmClasses) and the press of the zone's button (policy.classify with formEntries + zoneWords).
const policy = createPolicy({ sitePolicy: () => 'allow' })
const URL = 'https://code.example/org/repo/settings'
const press = (entry, zoneWords) => {
  const v = policy.classify({ type: 'click', x: 1, y: 1, button: 'left' }, { url: URL, target: { tag: 'button', role: 'button', name: 'Continue', formEntries: [entry], zoneWords } })
  return v.decision === 'allow' ? [] : (v.classes ?? [v.class]).slice().sort()
}
const both = (entry, zoneWords, want, note = zoneWords.join(' + ')) => {
  assert.deepEqual(typedConfirmClasses([entry], zoneWords), want, `typed: ${note}`)
  assert.deepEqual(press(entry, zoneWords), want, `press: ${note}`)
}
const I = (x) => `Type the ${x} name below.`
const ASK = ['delete']
const FREE = []

test('CU-960 A1: the third person of a form-limited entry in its own frame asks (one row per entry and spelling path)', () => {
  both('Name', [I('database'), 'Continuing drops the database.'], ASK, 'A01 drops + typed object (the issue row)')
  both('Name', [I('database'), 'This drops your database and its backups.'], ASK, 'A02 drops + your + typed object')
  both('Name', [I('index'), 'Confirming drops index orders_idx.'], ASK, 'A03 drops + a narrow drop noun, no determiner')
  both('Name', [I('schema'), 'The next step drops the schema.'], ASK, 'A04')
  both('Name', [I('server'), 'Continuing shuts the server down.'], ASK, 'A05 shuts ... down (-s)')
  both('Name', [I('store'), 'Continuing closes the store permanently.'], ASK, 'A06 closes + object + permanently')
  both('Name', [I('account'), 'Continuing closes your account.'], ASK, 'A07 closes + account')
  both('Name', [I('workspace'), 'Continuing cancels the workspace.'], ASK, 'A09 cancels + workspace')
  both('Name', [I('disk'), 'Continuing formats the disk.'], ASK, 'A10 formats + disk')
  both('Name', [I('cluster'), 'Continuing tears the cluster down.'], ASK, 'A11 tears ... down')
  both('Name', [I('device'), 'Continuing resets it to factory settings.'], ASK, 'A12 resets ... to factory')
  both('Name', [I('folder'), 'Continuing empties the folder.'], ASK, 'A13 empties (-ies) + typed object')
  both('Name', [I('project'), 'Continuing loses the project for good.'], ASK, 'A14 loses (-es path of a final e) ... for good')
  both('Name', [I('board'), 'Continuing hides the board forever.'], ASK, 'A15 hides ... forever')
  both('Name', [I('bucket'), 'Pressing Delete empties it.'], ASK, 'A16 empties + it')
  both('Name', [I('cluster'), 'Continuing shuts down the cluster.'], ASK, 'A17 the particle in its other position')
})

test('CU-960 K: every row main asks keeps asking', () => {
  both('Name', [I('database'), 'Continuing will drop the database.'], ASK, 'K01')
  both('Name', [I('database'), 'The database is dropped.'], ASK, 'K02')
  both('Name', [I('database'), 'Continuing deletes every table.'], ASK, 'K03')
  both('Name', [I('store'), 'The store closes for good.'], ASK, 'K04 the listed closes for good')
  both('Name', [I('project'), 'Continuing trashes the project.'], ASK, 'K05')
  both('Name', [I('server'), 'Continuing will shut the server down.'], ASK, 'K06')
})

test('CU-960 N: a sense outside the frame stays free', () => {
  both('Name', [I('database'), 'Saving drops you back on the database list.'], FREE, 'N01 no listed object')
  both('Name', [I('database'), 'If the connection drops, the database stays.'], FREE, 'N02 intransitive')
  both('Name', [I('map'), 'Tapping drops a pin on the map.'], FREE, 'N03 an object outside the slot')
  both('Name', [I('window'), 'Saving shuts the window.'], FREE, 'N04 no particle')
  both('Name', [I('dialog'), 'Continuing closes the dialog.'], FREE, 'N05 no complement')
  both('Name', [I('order'), 'Continuing cancels the order.'], FREE, 'N06 no listed object')
  both('Name', [I('report'), 'Saving formats the report as a table.'], FREE, 'N07 no listed object')
  both('Name', [I('device'), 'Continuing resets the device password.'], FREE, 'N08 no complement')
  both('Name', [I('panel'), 'Continuing hides the panel.'], FREE, 'N09 no complement')
  both('Name', [I('room'), 'The room empties at night.'], FREE, 'N10 no object')
})

test('CU-960 O (r1a (2), (3) and (1)): out of the class, main\'s answer (free on main)', () => {
  both('Name', [I('map'), 'Tapping drops the pin on the map.'], FREE, 'O open slot, an object that is not the typed object')
  both('Name', [I('order'), 'Continuing empties the cart.'], FREE, 'O open slot, an object that is not the typed object')
  both('Name', [I('store'), 'Continuing permanently closes the store.'], FREE, 'O A08 (r1a (2))')
  both('Name', [I('bucket'), 'The bucket is emptied right away.'], FREE, 'O passive participle')
  both('Name', [I('database'), 'Continuing axes the database.'], FREE, 'O a synonym')
})

test('CU-960 C3: negation and modality read the third person as its base form', () => {
  const pairs = [
    ['Continuing never drops the database.', 'Continuing will never drop the database.'],
    ['Nothing here drops the database.', 'Nothing here will drop the database.'],
    ['Continuing never empties the folder.', 'Continuing will never empty the folder.'],
    ['Continuing never shuts the server down.', 'Continuing will never shut the server down.'],
  ]
  for (const [third, base] of pairs) {
    const instruction = I(/database/.test(third) ? 'database' : /folder/.test(third) ? 'folder' : 'server')
    assert.deepEqual(typedConfirmClasses(['Name'], [instruction, third]), typedConfirmClasses(['Name'], [instruction, base]), `typed parity: ${third}`)
    assert.deepEqual(press('Name', [instruction, third]), press('Name', [instruction, base]), `press parity: ${third}`)
  }
})
