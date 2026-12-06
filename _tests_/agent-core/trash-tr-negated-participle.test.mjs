import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-897 (under-ask; narrowed scope s1 with cu-researcher's TABLE CHANGE (1) - (4), 5 Dec - one class N1 by form and role): under an
// emptying button over the trash (Boşalt | Çöp Sepeti) a tr pending removal whose subject carries a negated -mIş participle went free -
// 'Silinmemiş öğeler kalıcı olarak kaldırılacak.' - because the tr negation cell read the participle (silinmemiş, kaldırılmamış,
// boşaltılmamış, yok / imha edilmemiş) as the clause's negation. N1: a negated -mIş participle that opens its clause directly before
// a plural head (-lAr with nothing after it), followed by a word that is no compound -(s)I / -lArI, only modifies that head; the
// negation and past cells read the clause with it masked, so the clause asks exactly where main asks it without the participle
// (A rows, pinned beside their participle-less twins). A negated finite predicate still frees (F), a done past or a question whose
// only family verb is the participle stays free (X), and every other shape keeps main's answer (P): anything before the participle
// or between it and the head, a case-marked or singular possessive head, a compound head and the participle as predicate. A plural
// possessive head reads as N1 since CU-1105 (table r1b C3; its rows are in trash-tr-possessive-subject.test.mjs). Each row is
// pressed on both routes.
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
// every row of a list read before one assertion, so a failure names each row that asks, not only the first
const freeEach = (rows) => {
  const asked = []
  for (const [n, t, d] of rows) for (const [route, on] of [['web', onWeb], ['desktop', onDesktop]]) if (classes(on(n, t, d)).includes('delete')) asked.push(`CU897ROW ${route} ${t} | ${d}`)
  assert.deepEqual(asked, [])
}
const same = (pairs) => {
  for (const [n, t, a, b] of pairs) {
    assert.equal(classes(onWeb(n, t, a)).includes('delete'), classes(onWeb(n, t, b)).includes('delete'), `web ${a} / ${b}`)
    assert.equal(classes(onDesktop(n, t, a)).includes('delete'), classes(onDesktop(n, t, b)).includes('delete'), `desktop ${a} / ${b}`)
  }
}

const B = 'Boşalt'
const T = 'Çöp Sepeti'

test('CU-897 N1: a clause-opening negated -mIş participle before a plural head asks delete on both routes (A)', () => {
  asks([
    [B, T, 'Silinmemiş öğeler kalıcı olarak kaldırılacak.'],
    [B, T, 'Kaldırılmamış dosyalar kalıcı olarak silinecek.'],
    [B, T, 'Yok edilmemiş belgeler kalıcı olarak kaldırılacak.'],
    [B, T, 'Boşaltılmamış öğeler kalıcı olarak kaldırılacaktır.'],
    [B, T, 'Silinmemiş nesneler birazdan silinecek.'],
    [B, T, "'Yok edilmemiş belgeler kalıcı olarak kaldırılacak."],
    [B, T, 'Silinmemiş öğeler kalıcı olarak kaldırılacak mı?'],
    [B, T, 'İmha edilmemiş öğeler kalıcı olarak silinecek.'],
    [B, T, 'imha edilmemiş öğeler kalıcı olarak silinecek.'],
    [B, T, 'Okunmamış öğeler kalıcı olarak kaldırılacak.'],
    [B, T, 'Kaydedilmemiş dosyalar kalıcı olarak silinecek.'],
  ])
})

test('CU-897 N1: each A row answers as its participle-less twin does (TABLE CHANGE (1))', () => {
  same([
    [B, T, 'Silinmemiş öğeler kalıcı olarak kaldırılacak.', 'Öğeler kalıcı olarak kaldırılacak.'],
    [B, T, 'Kaldırılmamış dosyalar kalıcı olarak silinecek.', 'Dosyalar kalıcı olarak silinecek.'],
    [B, T, 'Yok edilmemiş belgeler kalıcı olarak kaldırılacak.', 'Belgeler kalıcı olarak kaldırılacak.'],
    [B, T, 'Boşaltılmamış öğeler kalıcı olarak kaldırılacaktır.', 'Öğeler kalıcı olarak kaldırılacaktır.'],
    [B, T, 'imha edilmemiş öğeler kalıcı olarak silinecek.', 'öğeler kalıcı olarak silinecek.'],
  ])
})

test('CU-897 N1: a negated finite predicate, a done past and a question whose only family verb is the participle stay free (F, X)', () => {
  free([
    [B, T, 'Silinmemiş öğeler kalıcı olarak kaldırılmayacak.'],
    [B, T, 'Kaldırılmamış dosyalar silinmeyecek.'],
    [B, T, 'Yok edilmemiş belgeler kaldırılmayacaktır.'],
    [B, T, 'Silinmemiş öğeler kalıcı olarak kaldırıldı.'],
    [B, T, 'Silinmemiş öğeler görüntülensin mi?'],
  ])
})

test('CU-897 fold: a family form that is not the clause\'s finite predicate is not masked - değil, yok: main\'s free answer (F)', () => {
  // RULING D-137 (85), ANSWER 1946Z: the finder's değil rows and twins (person, -DIr and past endings), the existential 'yok' after an
  // attributive participle with its -DIr / plural twins, on both routes and two dialogs.
  freeEach([
    [B, T, 'Silinmemiş öğeler kalıcı olarak kaldırılacak değil.'],
    [B, T, 'Silinmemiş öğeler kalıcı olarak kaldırılacak değildir.'],
    [B, T, 'Silinmemiş öğeler kalacak; hiçbiri kaldırılacak değil.'],
    [B, T, 'Kaldırılmamış belgeler kalıcı olarak silinecek değiller.'],
    [B, T, 'Silinmemiş öğeler kalıcı olarak kaldırılacak değil, yalnızca gizlenecek.'],
    [B, T, 'Silinmemiş öğeler silinecek değil.'],
    [B, T, 'Kaldırılmamış dosyalar silinecek değillerdir.'],
    [B, T, 'Yok edilmemiş belgeler kaldırılacak değildi.'],
    // not here: 'Boşaltılmamış öğeler kalıcı olarak silinecek değil.' - N1 does not mask it (no finite family predicate), so it reads
    // exactly as on main, where it asks on both routes through main's own over-ask - shared with main, a residual filed apart.
    // lower case: a sentence-initial dotted 'İmha' is not read by main's negation cell (the i flag does not fold U+0130), so main asks
    // that row through its own 'değil' over-ask - shared with main, a residual filed apart, not an N1 row.
    [B, T, 'imha edilmemiş öğeler kalıcı olarak kaldırılacak değil.'],
    [B, 'Çöp Kutusu', 'Silinmemiş öğeler kalıcı olarak kaldırılacak değil.'],
    [B, 'Çöp Kutusu', 'Kaldırılmamış belgeler kalıcı olarak silinecek değiller.'],
    [B, 'Çöp Kutusu', 'Silinmemiş öğeler kalıcı olarak kaldırılacak değil, yalnızca gizlenecek.'],
    [B, T, 'Silinmemiş öğeler için silinecek bir şey yok.'],
    [B, T, 'Silinmemiş öğeler arasında silinecek dosya yok.'],
    [B, T, 'Kaldırılmamış belgeler arasında kaldırılacak öğe yoktur.'],
    [B, T, 'Silinmemiş öğeler için kaldırılacak dosyalar yoklar.'],
    [B, 'Çöp Kutusu', 'Silinmemiş öğeler için silinecek bir şey yok.'],
    [B, 'Çöp Kutusu', 'Kaldırılmamış belgeler arasında kaldırılacak öğe yoktur.'],
  ])
})

test('CU-897 fold: a family form that is the finite predicate still masks (A)', () => {
  // the bounds' other side: a comma-final predicate before the tag 'değil mi', a değil after the head noun or after a verb outside
  // the family, and a comma-final predicate before another clause (clause-final and '... mı?' are the A rows above).
  asks([
    [B, T, 'Silinmemiş öğeler kalıcı olarak kaldırılacak, ardından klasör kapanacak.'],
    [B, T, 'Silinmemiş öğeler değil, arşivlenmiş belgeler kalıcı olarak kaldırılacak.'],
    [B, T, 'Silinmemiş öğeler kalıcı olarak kaldırılacak, değil mi?'],
    [B, T, 'Silinmemiş öğeler kalıcı olarak kaldırılacak, kurtarılacak değil.'],
  ])
  same([
    [B, T, 'Silinmemiş öğeler kalıcı olarak kaldırılacak, kurtarılacak değil.', 'Öğeler kalıcı olarak kaldırılacak, kurtarılacak değil.'],
  ])
})

test('CU-897 N1: shapes outside N1 keep main\'s free answer (P)', () => {
  free([
    [B, T, 'Silinmemiş tüm öğeler kalıcı olarak kaldırılacak.'],
    [B, T, 'Silinmemiş eski dosyalar kalıcı olarak silinecek.'],
    [B, T, 'Silinmemiş, eski öğeler kalıcı olarak kaldırılacak.'],
    [B, T, 'Bu silinmemiş öğeler kalıcı olarak kaldırılacak.'],
    [B, T, 'Silinmemiş öğelerden biri kalıcı olarak kaldırılacak.'],
    [B, T, 'Silinmemiş öğeler listesi kalıcı olarak kaldırılacak.'],
    [B, T, 'Silinmemiş dosyalar klasörü birazdan kaldırılacak.'],
    [B, T, 'Kaldırılmamış belgeler arşivi kalıcı olarak silinecektir.'],
    [B, T, 'Öğeler silinmemiş, kalıcı olarak kaldırılacak.'],
    [B, T, 'Silinip gitmemiş öğeler kalıcı olarak kaldırılacak.'],
  ])
})

test('CU-897 D-137 (82): a numeral right after the plural head is no compound; the clause asks as its twin does', () => {
  asks([
    [B, T, 'Silinmemiş öğeler 15 dakika sonra silinecek mi?'],
    [B, T, 'Kaldırılmamış dosyalar 3 gün sonra kalıcı olarak silinecek.'],
  ])
  same([
    [B, T, 'Silinmemiş öğeler 15 dakika sonra silinecek mi?', 'Öğeler 15 dakika sonra silinecek mi?'],
    [B, T, 'Silinmemiş kayıtlar 7 gün içinde çöpten otomatik olarak silinecek.', 'Kayıtlar 7 gün içinde çöpten otomatik olarak silinecek.'],
    [B, T, 'Kaldırılmamış dosyalar 3 gün sonra kalıcı olarak silinecek.', 'Dosyalar 3 gün sonra kalıcı olarak silinecek.'],
  ])
  free([
    [B, T, 'Silinmemiş 12 öğe kalıcı olarak kaldırılacak.'],
    [B, T, 'Silinmemiş öğeler 15 dakika sonra silinmeyecek.'],
  ])
})

test('CU-897 D-137 (82): N1 reads after a contrast marker only where the marker starts a clause; a participle conjunct keeps main\'s answer', () => {
  asks([
    [B, T, 'Klasörler korunacak, ama silinmemiş öğeler kalıcı olarak kaldırılacak.'],
    [B, T, 'Resimler taşındı, fakat kaldırılmamış dosyalar birazdan silinecek.'],
    [B, T, 'Ayarlar değişmeyecek; ancak silinmemiş öğeler kalıcı olarak kaldırılacak.'],
  ])
  free([
    [B, T, 'Atılmış ama kaldırılmamış kayıtlar çöp klasöründen kaldırılır mı?'],
    [B, T, 'Temizlenmiş ama imha edilmemiş dosyalar imha edilecekler mi?'],
    [B, T, 'Taşınmış fakat silinmemiş öğeler kalıcı olarak kaldırılacak.'],
    [B, T, 'Okunan ama silinmemiş dosyalar birazdan silinecek.'],
    [B, T, 'Arşivlenmiş, ama silinmemiş öğeler kalıcı olarak kaldırılacak.'],
    [B, T, 'Çöpe atılmış, ancak kaldırılmamış öğeler kalıcı olarak silinecek.'],
  ])
})
