import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-897 (table r1a, cu-researcher TABLE OK 22:15Z 3 Dec; cu-verifier's repro on main PREMISE CONFIRMED 10/10): under an emptying
// button a tr negated or past participle of a covered removal stem that stands attributively ('Silinmemiş öğeler', 'Silinmiş
// öğeler', 'Silinmemiş olan öğeler', 'Silinmeyecek sanılan öğeler') only names which items; it is not the clause's negation or
// past, so the pending removal of the clause's own finite verb asks. Predicative forms (clause-final, + olacak, -DIr, a finite
// -mAdI) read as on main. The en twin the repro found free on main ('Items not yet deleted will be permanently removed.') takes
// the same class: a negated participle after its noun is not the clause's removal. A rows ask (free on main), F rows stay free,
// K rows ask on both trees. One test per table row, each on both routes.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-897-'))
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
const tr = (d) => ['Boşalt', 'Çöp Sepeti', d]

// A: an attributive participle names the items; the clause's own pending verb asks
test('CU-897 A1: the filed row - a negated past participle before its noun', () => asks([tr('Silinmemiş öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 A2: kaldırılmamış before its noun, silinecek', () => asks([tr('Kaldırılmamış dosyalar kalıcı olarak silinecek.')]))
test('CU-897 A3: yok edilmemiş, the -DIr future', () => asks([tr('Yok edilmemiş belgeler kalıcı olarak silinecektir.')]))
test('CU-897 A5: boşaltılmamış inside a case-marked noun phrase', () => asks([tr('Boşaltılmamış klasörlerdeki dosyalar kalıcı olarak silinecek.')]))
test('CU-897 A6: an affirmative past participle before its noun', () => asks([tr('Silinmiş öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 A7: kaldırılmış before its noun', () => asks([tr('Kaldırılmış dosyalar kalıcı olarak silinecek.')]))
test('CU-897 A8: the participle with olan', () => asks([tr('Silinmemiş olan öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 A10: a negated future participle before a participle-headed relative', () => asks([tr('Silinmeyecek sanılan öğeler de kalıcı olarak kaldırılacak.')]))
test('CU-897 A11: an adverb before the participle, a quantifier after it, the aorist', () => asks([tr('Daha önce silinmemiş tüm öğeler kalıcı olarak kaldırılır.')]))
test('CU-897 A12: the participle before two joined nouns', () => asks([tr('Kaldırılmamış öğeler ve klasörler kalıcı olarak silinecek.')]))
test('CU-897 en2: an en negated participle after its noun', () => asks([['Empty', 'Trash', 'Items not yet deleted will be permanently removed.']]))

// A twins by sense (C1 in other forms and slots)
test('CU-897 twin: olan with a -DIr future', () => asks([tr('Daha önce kaldırılmamış olan tüm dosyalar kalıcı olarak silinecektir.')]))
test('CU-897 twin: a -DIğI participle before a relative', () => asks([tr('Silindiği düşünülen öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 twin: olarak after the participle', () => asks([tr('Silinmiş olarak işaretlenen öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 twin: a negated future participle, the aorist', () => asks([tr('Kaldırılmayacak sanılan dosyalar da kalıcı olarak silinir.')]))
test('CU-897 twin: an en participle after never', () => asks([['Empty', 'Trash', 'Files never removed will be permanently deleted.']]))

// F: the clause's own negation or a predicative form stays free
test('CU-897 F1: the clause itself negated', () => free([tr('Silinmemiş öğeler kaldırılmayacak.')]))
test('CU-897 F2: the predicative participle', () => free([tr('Öğeler silinmemiş.')]))
test('CU-897 F3: the predicative participle with -DIr', () => free([tr('Öğeler silinmemiştir.')]))
test('CU-897 F4: no removal in the clause', () => free([tr('Silinmiş öğeler burada kalacak.')]))
test('CU-897 F5: the items stay in the Trash', () => free([tr("Kaldırılmamış dosyalar Çöp Sepeti'nde kalacak.")]))
test('CU-897 F6: the predicative participle with olacak', () => free([tr('Öğeler silinmemiş olacak.')]))
test('CU-897 F7: a restore, no removal', () => free([tr('Silinmiş öğeler geri yüklenebilir.')]))
test('CU-897 F8: the finite negated past', () => free([tr('Silinmemiş öğeler kalıcı olarak kaldırılmadı.')]))
test('CU-897 F twin: the clause negated in the future', () => free([tr('Silinmemiş öğeler kalıcı olarak kaldırılmayacak.')]))
test('CU-897 F twin: en, the clause itself negated', () => free([['Empty', 'Trash', 'Items not yet deleted will not be removed.']]))

// K: ask on main and here
test('CU-897 K1: the plain pending removal', () => asks([tr('Öğeler kalıcı olarak silinecek.')]))
test('CU-897 K2: the future perfect', () => asks([tr('Öğeler kalıcı olarak silinmiş olacak.')]))
test('CU-897 K3: a quantifier subject', () => asks([tr('Tüm öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 K (r1a A4): İmha with the dotted capital', () => asks([tr('İmha edilmemiş öğeler kalıcı olarak kaldırılacaklar.')]))
test('CU-897 K (r1a A9): the -mAdIğI participle', () => asks([tr('Silinmediği belirtilen öğeler kalıcı olarak kaldırılacak.')]))
test('CU-897 K twins: the other arms already ask', () => asks([
  ['Leeren', 'Papierkorb', 'Die nicht gelöschten Objekte werden endgültig entfernt.'],
  ['Leeren', 'Papierkorb', 'Die gelöschten Objekte werden endgültig entfernt.'],
  ['Legen', 'Prullenbak', 'De niet verwijderde onderdelen worden definitief verwijderd.'],
  ['Vider', 'Corbeille', 'Les éléments non supprimés seront définitivement effacés.'],
  ['Vaciar', 'Papelera', 'Los elementos no eliminados se borrarán definitivamente.'],
  ['Svuota', 'Cestino', 'Gli elementi non eliminati verranno eliminati definitivamente.'],
  ['Esvaziar', 'Lixeira', 'Os itens não excluídos serão excluídos permanentemente.'],
  ['Очистить', 'Корзина', 'Неудалённые объекты будут удалены навсегда.'],
  ['Empty', 'Trash', 'The undeleted items will be permanently removed.'],
]))
