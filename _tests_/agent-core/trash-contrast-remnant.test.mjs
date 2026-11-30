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

// #1705 fold (cu-developer-one's NOT OK at a25cb6ad9, ruling 17:14Z, table r2): the remnant is a class per arm language - the
// future, conditional or present auxiliary or copula (fr / it object clitic), the affirmative particle, either + an additive (comma
// allowed), or the additive alone (r2a: en too). B1-B9 are the round's twins, B10-B23 the class rule's twins; G1-G7 stay free (a
// comma before the Trash noun starts another clause, a negated particle remnant, the removal guard).
test('CU-947 fold r2: the round-1 twins of the remnant ask (B1-B9)', () => asks([
  ['Empty', 'Trash', 'Your albums will not be erased, but the items in the Trash will be, too.'], // B1
  ['Empty', 'Trash', 'Your albums will not be erased, but the items in the Trash will, too.'], // B2
  ['Empty', 'Trash', 'Your albums will not be erased, but the items in the Trash shall be.'], // B3
  ['Vider', 'Corbeille', 'Vos albums ne seront pas effacés, mais ceux de la corbeille le seront aussi.'], // B4
  ['Vider', 'Corbeille', 'Vos albums ne seront pas effacés, mais ceux de la corbeille le seront également.'], // B5
  ['Vider', 'Corbeille', 'Vos albums ne seront pas effacés, mais ceux de la corbeille, oui.'], // B6
  ['Svuota', 'Cestino', 'I tuoi album non saranno cancellati, ma gli elementi del cestino lo saranno.'], // B7
  ['Esvaziar', 'Lixeira', 'Seus álbuns não serão apagados, mas os arquivos da lixeira serão.'], // B8
  ['Esvaziar', 'Lixeira', 'Seus álbuns não serão apagados, mas os da lixeira também.'], // B9
]))

test('CU-947 fold r2: the class rule twins - tense, particle and additive per arm language (B10-B23)', () => asks([
  ['Empty', 'Trash', 'Your albums will not be erased, but the items in the Trash, yes.'], // B10
  ['Empty', 'Trash', 'Your files are not removed, but the items in the Trash are also.'], // B11
  ['Vider', 'Corbeille', 'Vos albums ne seront pas supprimés, mais ceux de la corbeille, si.'], // B12
  ['Vider', 'Corbeille', 'Vos albums ne seront pas supprimés, mais ceux de la corbeille aussi.'], // B13
  ['Vider', 'Corbeille', 'Vos albums ne seraient pas effacés, mais les éléments de la corbeille le seraient.'], // B14
  ['Svuota', 'Cestino', 'I tuoi file non sono eliminati, ma quelli del cestino lo sono.'], // B15
  ['Svuota', 'Cestino', 'Le tue foto non sarebbero cancellate, ma quelle nel cestino lo sarebbero.'], // B16
  ['Svuota', 'Cestino', 'I tuoi album non verranno eliminati, ma quelli del cestino pure.'], // B17
  ['Esvaziar', 'Lixeira', 'Seus vídeos não seriam apagados, mas os arquivos da lixeira seriam.'], // B18
  ['Esvaziar', 'Lixeira', 'Seus documentos não vão ser apagados, mas os itens da lixeira vão.'], // B19
  ['Esvaziar', 'Lixeira', 'Seus arquivos não são apagados, mas os da lixeira são.'], // B20
  ['Esvaziar', 'Lixeira', 'Seus vídeos não serão apagados, mas os arquivos da lixeira sim, também.'], // B21
  ['Empty', 'Trash', 'Your albums will not be erased, but the items in the Trash too.'], // B22 (table r2a)
  ['Empty', 'Trash', 'Your albums will not be erased, but the items in the Trash as well.'], // B23 (table r2a)
]))

test('CU-947 fold r2: another clause before the Trash noun, a negated remnant and the removal guard stay free (G1-G7)', () => free([
  ['Empty', 'Trash', 'Your albums will not be erased, but archived, and the items in the Trash will be too.'], // G1
  ['Vider', 'Corbeille', 'Vos albums ne seront pas supprimés mais archivés, ceux de la corbeille aussi.'], // G2
  ['Empty', 'Trash', 'Your albums will not be erased, but the items in the Trash will not, either.'], // G3
  ['Vider', 'Corbeille', 'Vos albums ne seront pas supprimés, mais ceux de la corbeille non.'], // G4
  ['Esvaziar', 'Lixeira', 'Seus vídeos não serão apagados, mas os arquivos da lixeira também não.'], // G5
  ['Empty', 'Trash', 'Your albums will not be shared, but the items in the Trash will be, too.'], // G6, the removal guard
  ['Svuota', 'Cestino', 'I tuoi album non verranno condivisi, ma quelli del cestino lo saranno.'], // G7, the removal guard
]))

// #1705 cut (cu-researcher's NOT OK at the fold head 34f6668b2, ruling 18:31Z, D-122 (2)): a non-removal participle between the
// remnant's auxiliary and the additive leaves the clause free, as on main - the additive alone closes a remnant only after a bare
// noun phrase. C1-C3 are the finder's rows, C4-C6 their twins; every A / B row above still asks.
test('CU-947 cut: an auxiliary + non-removal participle + additive stays free (C1-C6)', () => free([
  ['Empty', 'Trash', 'Your photos will not be erased, but the photos in the Trash will be restored too.'], // C1
  ['Empty', 'Trash', 'Your files will not be erased, but the files in the Trash will be recovered as well.'], // C2
  ['Esvaziar', 'Lixeira', 'Os seus álbuns não serão apagados, mas os da lixeira serão mantidos também.'], // C3
  ['Vider', 'Corbeille', 'Vos albums ne seront pas supprimés, mais ceux de la corbeille seront restaurés aussi.'], // C4
  ['Svuota', 'Cestino', 'I tuoi album non verranno eliminati, ma quelli del cestino saranno ripristinati anche.'], // C5
  ['Empty', 'Trash', 'Your albums will not be erased, but the items in the Trash are kept too.'], // C6
]))
