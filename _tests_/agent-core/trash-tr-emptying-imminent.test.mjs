import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-907 (under-ask): under an emptying button over the trash (Boşalt | Çöp Sepeti) a tr pending statement whose verb is the emptying
// verb itself with the imminent 'üzere' went free - 'Çöp Sepeti birazdan boşaltılmak üzere.' - while its 'silinmek / silmek üzere' twins
// asked: the tr gate opens on boşalt-, but the pending arms read 'üzere' only after the four delete verbs. The marker table cu-researcher
// OK'd (r1, change A, tr only, 14:36Z 28 Nov) with the policy owner's concur and item 2 (14:42Z): boşalt- joins the three pending 'üzere'
// arms only (TR_IMM_PASSIVE / TR_IMM_ACTIVE), the passive arm guarded with (?!\s+değil); the negation and past arms keep their four delete
// verbs, as one negation or past match frees the whole sentence. Siblings filed apart: CU-912 (temizle- / at-), CU-913 (the other
// languages' emptying verbs), CU-914 (the passive arms' finiteness bound). Each row is pressed on both routes.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-907-'))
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
const same = (pairs) => {
  for (const [n, t, a, b] of pairs) {
    assert.equal(classes(onWeb(n, t, a)).includes('delete'), classes(onWeb(n, t, b)).includes('delete'), `web ${a} / ${b}`)
    assert.equal(classes(onDesktop(n, t, a)).includes('delete'), classes(onDesktop(n, t, b)).includes('delete'), `desktop ${a} / ${b}`)
  }
}

test('CU-907: the filed rows, verbatim, ask delete on both routes, beside their silmek / silinmek twins that ask on main', () => {
  asks([
    ['Boşalt', 'Çöp Sepeti', "Sistem Çöp Sepeti'ni birazdan boşaltmak üzere."],
    ['Boşalt', 'Çöp Sepeti', "Sistem Çöp Sepeti'ndeki tüm öğeleri kalıcı olarak silmek üzere."],
    ['Boşalt', 'Çöp Sepeti', 'Çöp Sepeti birazdan boşaltılmak üzere.'],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeler kalıcı olarak silinmek üzere."],
  ])
})

test('CU-907: the active person endings, the passive -dir / -ler and the comma-closed clause ask, each beside its delete-verb twin', () => {
  asks([
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ni boşaltmak üzeresiniz."],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeleri kalıcı olarak silmek üzeresiniz."],
    ['Boşalt', 'Çöp Sepeti', "Sistem Çöp Sepeti'ni boşaltmak üzeredir."],
    ['Boşalt', 'Çöp Sepeti', "Sistem Çöp Sepeti'ndeki tüm dosyaları kaldırmak üzeredir."],
    ['Boşalt', 'Çöp Sepeti', "Uygulamalar Çöp Sepeti'ni boşaltmak üzereler."],
    ['Boşalt', 'Çöp Sepeti', "Uygulamalar Çöp Sepeti'ndeki öğeleri imha etmek üzereler."],
    ['Boşalt', 'Çöp Sepeti', "Sistem Çöp Sepeti'ni boşaltmak üzere, lütfen bekleyin."],
    ['Boşalt', 'Çöp Sepeti', "Sistem Çöp Sepeti'ndeki öğeleri silmek üzere, lütfen bekleyin."],
    ['Boşalt', 'Çöp Sepeti', 'Çöp Sepeti boşaltılmak üzeredir.'],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki tüm dosyalar kaldırılmak üzeredir."],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki klasörler boşaltılmak üzereler."],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeler imha edilmek üzereler."],
  ])
})

test('CU-907: boşalt- reads as its silmek / silinmek twin - a non-trash title, and the parity pin of a passive with a verb after it', () => {
  same([
    ['Boşalt', 'Dikkat', "Sistem Çöp Sepeti'ni birazdan boşaltmak üzere.", "Sistem Çöp Sepeti'ni birazdan silmek üzere."],
    ['Boşalt', 'Alışveriş Sepeti', 'Sistem alışveriş sepetini boşaltmak üzere.', 'Sistem alışveriş sepetini silmek üzere.'],
    ['Boşalt', 'Çöp Sepeti', 'Çöp Sepeti boşaltılmak üzere işaretlendi.', 'Çöp Sepeti silinmek üzere işaretlendi.'],
  ])
})

test('CU-907: the negated, past, purpose, first-person, -ken, non-trash and non-emptying shapes stay free', () => {
  free([
    ['Boşalt', 'Çöp Sepeti', "Sistem Çöp Sepeti'ni boşaltmak üzere değil."],
    ['Boşalt', 'Çöp Sepeti', 'Çöp Sepeti boşaltılmak üzere değil.'],
    ['Boşalt', 'Çöp Sepeti', "Sistem Çöp Sepeti'ni boşaltmak üzereydi."],
    ['Boşalt', 'Çöp Sepeti', 'Çöp Sepeti boşaltılmak üzereydi.'],
    // a verb after 'üzere': the purpose reading
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ni boşaltmak üzere Boşalt'a tıklayın."],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ni boşaltmak üzereyim."],
    ['Boşalt', 'Çöp Sepeti', "Sistem Çöp Sepeti'ni boşaltmak üzereyken işlemi iptal ettiniz."],
    // a non-trash title with no trash noun in the sentence, and a non-emptying button
    ['Boşalt', 'Belgeler', 'Sistem seçili belgeleri boşaltmak üzere.'],
    ['İptal', 'Çöp Sepeti', "Sistem Çöp Sepeti'ni birazdan boşaltmak üzere."],
  ])
})

// The policy owner's item 2 (14:42Z): boşalt- stays out of the negation and past arms, so these rows, which ask on main, still ask
// (the two question rows by the sentence-final '?').
test('CU-907: a negated or past boşalt- imminent frees nothing main asks', () => {
  asks([
    ['Boşalt', 'Çöp Sepeti', 'Çöp Sepeti boşaltılmak üzere değil; seçili öğeler kalıcı olarak silinecek.'],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ni boşaltmak üzere değil misiniz?"],
    ['Boşalt', 'Çöp Sepeti', 'Çöp Sepeti boşaltılmak üzereydi, devam edilsin mi?'],
  ])
})

// Known rows, recorded by the policy owner (item 3, 14:42Z). CU-914 (table r2) bounds the passive: before 'iken' (F1) or a further
// predicate verb (F2) it is free, as its en twins are; the comma purpose keeps its ask (r2's Q1: the comma reads as a clause close).
test('CU-907 / CU-914: a non-final passive is free (F1 / F2)', () => {
  free([
    ['Boşalt', 'Çöp Sepeti', 'Çöp Sepeti boşaltılmak üzere iken işlemi iptal ettiniz.'],
    ['Boşalt', 'Çöp Sepeti', 'Çöp Sepeti otomatik boşaltılmak üzere ayarlanabilir.'],
  ])
})
test('CU-907: known ask - the comma purpose (CU-914 r2 Q1, comma = close)', () => {
  asks([
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ni boşaltmak üzere, Boşalt'a tıklayın."],
  ])
})
