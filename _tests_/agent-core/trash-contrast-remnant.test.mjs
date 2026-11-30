import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'


// CU-947 (table r1 + r1a, TABLE OK by cu-researcher 14:00Z 30 Nov): under an emptying button over the Trash, a negated removal
// clause, then a contrast word of an existing arm (en but / ', however', fr mais after ne / n', it ma / però / bensì / ', tuttavia',
// pt mas / porém / ', contudo' ...), then a clause whose subject names the Trash content and whose verb group is only a remnant of
// the negated removal (en will / would / is or are going to (+ be), or is / are, + too / as well; fr le / l' + a form of être, +
// bien; it sì / si, with invece; pt sim, + também) takes the removal affirmatively, so the button asks delete. The rule only adds
// asks: a remnant negated again, a subject that is not Trash content, an explicit non-removal verb, a negated verb before the cut
// that is no removal, and a bare 'the rest' subject stay free. Each row runs on both routes: the language's emptying button and
// Trash title, dialogDescription the phrase. Row numbers are the table's. es, de / nl and the non-arm contrast words are CU-962,
// CU-963 and CU-964, not pinned here.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-947-'))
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

test('CU-947 r1: an en / fr / it remnant of a negated removal after a contrast arm asks (A1-A12)', () => asks([
  ['Empty', 'Trash', 'Your albums will not be erased, but every item now waiting in the Trash will be.'], // A1, the filed row
  ['Empty', 'Trash', "Your photos won't be deleted, but the items in the Trash will."], // A2
  ['Empty', 'Trash', 'Your files are not removed, but the items in the Trash are.'], // A3
  ['Empty', 'Trash', 'Your albums would not be erased, but everything in the Trash would be.'], // A4
  ['Empty', 'Trash', 'Your documents are not going to be deleted, but the files in the Trash are.'], // A5
  ['Empty', 'Trash', 'Your albums will not be erased, but the items in the Trash will be too.'], // A6
  ['Vider', 'Corbeille', 'Vos albums ne seront pas supprimés, mais les éléments de la corbeille le seront.'], // A7
  ['Vider', 'Corbeille', 'Vos photos ne seront pas effacées, mais tout ce qui est dans la corbeille le sera.'], // A8
  ['Vider', 'Corbeille', 'Vos fichiers ne sont pas supprimés, mais ceux de la corbeille le sont.'], // A9
  ['Svuota', 'Cestino', 'I tuoi album non verranno eliminati, ma gli elementi del cestino sì.'], // A10
  ['Svuota', 'Cestino', 'Le tue foto non saranno cancellate, ma quelle nel cestino sì.'], // A11
  ['Svuota', 'Cestino', 'I tuoi file non vengono eliminati, però gli elementi nel cestino invece sì.'], // A12
]))

test('CU-947 r1a: the pt arm takes the remnant sim (A13-A14)', () => asks([
  ['Esvaziar', 'Lixeira', 'Seus vídeos não serão apagados, mas os arquivos da lixeira sim.'], // A13
  ['Esvaziar', 'Lixeira', 'Seus documentos não vão ser apagados, porém os itens da lixeira sim.'], // A14
]))

test('CU-947 r1: a negated remnant, a subject that is not Trash content and a non-removal verb stay free (F1-F9)', () => free([
  ['Empty', 'Trash', 'Your albums will not be erased, nor will the items in the Trash.'], // F1
  ['Empty', 'Trash', 'Your albums will not be erased, but the items in the Trash will not be either.'], // F2
  ['Empty', 'Trash', 'Your albums will not be erased, but your contacts will be.'], // F3
  ['Empty', 'Trash', 'Your albums will not be erased, but the items in the Trash will be restored.'], // F4
  ['Vider', 'Corbeille', 'Vos albums ne seront pas supprimés, mais ceux de la corbeille ne le seront pas non plus.'], // F5
  ['Vider', 'Corbeille', 'Vos albums ne seront pas supprimés, mais vos contacts le seront.'], // F6
  ['Svuota', 'Cestino', 'I tuoi album non verranno eliminati, e neanche quelli del cestino.'], // F7
  ['Svuota', 'Cestino', 'I tuoi album non verranno eliminati, ma i tuoi contatti sì.'], // F8
  ['Svuota', 'Cestino', 'I tuoi album non verranno eliminati, ma gli elementi del cestino no.'], // F9
]))

test('CU-947 r1a: a pt negated remnant, a negated verb that is no removal and a bare "the rest" stay free (F10-F13)', () => free([
  ['Esvaziar', 'Lixeira', 'Seus vídeos não serão apagados, mas os arquivos da lixeira não.'], // F10
  ['Empty', 'Trash', 'Your albums will not be shared, but the items in the Trash will be.'], // F11, the removal guard
  ['Vider', 'Corbeille', 'Vos albums ne seront pas partagés, mais ceux de la corbeille le seront.'], // F12, the removal guard
  ['Empty', 'Trash', 'Your albums will not be erased, but the rest will be.'], // F13
]))
