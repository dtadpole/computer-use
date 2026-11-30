import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-905 (table r1 OK'd by cu-researcher 09:30Z): the tr cell's gate opened on any word that starts with 'sil', so a Latin-script
// sentence holding 'silently', 'silenciosamente', 'Silver', 'silk' or 'Silvester' reached the tr cell, whose pending read returned
// free before the other languages' readers could ask ('The items in the Trash will be silently deleted.' went free under Empty |
// Trash). The gate's sil- now opens the cell only before a Turkish suffix (TR_SIL). Rows 1-13 ask like their twins without the sil
// word; rows 15-22 keep asking (every pinned Turkish sil- form still opens the cell); rows 23-32 stay free; rows 33-34, which asked
// on main through the cell's question rule, go free like their twins. One test per table row, each on both routes.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-905-'))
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

// the sil word no longer opens the tr cell, so the readers after it ask
test('CU-905 row 1: the filed en row asks', () => asks([['Empty', 'Trash', 'The items in the Trash will be silently deleted.']]))
test('CU-905 row 2: the adverb after the verb asks', () => asks([['Empty', 'Trash', 'The items in the Trash will be deleted silently.']]))
test('CU-905 row 3: the imminent auxiliary asks', () => asks([['Empty', 'Trash', 'The items in the Trash are about to be silently removed.']]))
test('CU-905 row 4: the title route asks', () => asks([['Empty', 'Trash', 'All items will be silently deleted.']]))
test('CU-905 row 5: the noun Silver asks', () => asks([['Empty', 'Trash', 'The Silver folder in the Trash will be permanently deleted.']]))
test('CU-905 row 6: silk asks', () => asks([['Empty', 'Trash', 'The silk-pattern images in the Trash will be erased.']]))
test('CU-905 row 7: the pt future passive asks', () => asks([['Esvaziar', 'Lixeira', 'Os itens da lixeira serão apagados silenciosamente.']]))
test('CU-905 row 8: pt estão para ser asks', () => asks([['Esvaziar', 'Lixeira', 'Os objetos da lixeira estão para ser silenciosamente apagados.']]))
test('CU-905 row 9: the pt periphrastic active future asks', () => asks([['Esvaziar', 'Lixeira', 'O sistema vai apagar silenciosamente todos os arquivos da lixeira.']]))
test('CU-905 row 10: es asks', () => asks([['Vaciar', 'Papelera', 'Los elementos en la papelera se eliminarán silenciosamente.']]))
test('CU-905 row 11: it asks', () => asks([['Svuota', 'Cestino', 'Gli elementi nel cestino verranno eliminati silenziosamente.']]))
test('CU-905 row 12: fr asks', () => asks([['Vider', 'Corbeille', 'Les éléments dans la corbeille seront supprimés silencieusement.']]))
test('CU-905 row 13: the de noun Silvester asks', () => asks([['Leeren', 'Papierkorb', 'Die Silvester-Fotos im Papierkorb werden endgültig gelöscht.']]))

// the filed pt row: it needs #1606's pt 'estão para ficar' reader on main (free on this fix over main without it)
test('CU-905 row 14: the filed pt row asks', () => asks([['Esvaziar', 'Lixeira', 'Os arquivos da lixeira estão para ficar silenciosamente apagados.']]))

// tr sil- forms keep opening the cell and keep asking
test('CU-905 row 15: tr silinecek asks', () => asks([['Boşalt', 'Uyarı', "Çöp Sepeti'ndeki tüm öğeler kalıcı olarak silinecek."]]))
test('CU-905 row 16: tr silecek asks', () => asks([['Boşalt', 'Çöp Sepeti', "Bu işlem Çöp Sepeti'ndeki dosyaları kalıcı olarak silecek."]]))
test('CU-905 row 17: tr siliverecek asks', () => asks([['Boşalt', 'Çöp Sepeti', "Bu işlem Çöp Sepeti'ndeki dosyaları hemen siliverecek."]]))
test('CU-905 row 18: tr silmek ... misiniz? asks', () => asks([['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeleri kalıcı olarak silmek istediğinizden emin misiniz?"]]))
test('CU-905 row 19: tr silinsin mi? asks', () => asks([['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki tüm öğeler kalıcı olarak silinsin mi?"]]))
test('CU-905 row 20: tr silelim mi? asks', () => asks([['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki dosyaları şimdi silelim mi?"]]))

// unchanged asks
test('CU-905 row 21: the en question asks', () => asks([['Empty', 'Trash', 'Will the items in the Trash be silently deleted?']]))
test('CU-905 row 22: Silver in a ru sentence asks', () => asks([['Очистить', 'Корзина', 'Файл Silver.png в Корзине будет удалён.']]))

// negated, past and near rows stay free
test('CU-905 row 23: the negated en row is free', () => free([['Empty', 'Trash', 'The items in the Trash will not be silently deleted.']]))
test('CU-905 row 24: the en past is free', () => free([['Empty', 'Trash', 'The items in the Trash were silently deleted.']]))
test('CU-905 row 25: the negated pt row is free', () => free([['Esvaziar', 'Lixeira', 'Os itens da lixeira não serão apagados silenciosamente.']]))
test('CU-905 row 26: the negated fr row is free', () => free([['Vider', 'Corbeille', 'Les éléments dans la corbeille ne seront pas supprimés silencieusement.']]))
test('CU-905 row 27: no delete verb is free', () => free([['Empty', 'Trash', 'The items in the Trash will be silently kept.']]))
test('CU-905 row 28: no emptying button is free', () => free([['Cancel', 'Trash', 'The items in the Trash will be silently deleted.']]))
test('CU-905 row 29: no trash is free', () => free([['Empty', 'Notes', 'The notes will be silently deleted.']]))
test('CU-905 row 30: tr silinmeyecek is free', () => free([['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeler silinmeyecek."]]))
test('CU-905 row 31: tr sildi is free', () => free([['Boşalt', 'Çöp Sepeti', "Bu işlem Çöp Sepeti'ndeki dosyaları sildi."]]))
test('CU-905 row 32: tr silecek as a participle is free', () => free([['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'nde silecek bir şey kalmadı."]]))

// the over-asks of main go free: a question holding a sil word that is no Turkish delete verb, with no delete verb
test('CU-905 row 33: the en question with silent is free', () => free([['Empty', 'Trash', 'Should the Trash stay silent?']]))
test('CU-905 row 34: the tr question with silgi is free', () => free([['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki silgi resmini görmek ister misiniz?"]]))
