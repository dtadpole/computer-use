import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-912 (under-ask): under an emptying button over the trash (Boşalt | Çöp Sepeti) a tr pending statement whose verb is temizle- /
// temizlen-, atıl- or at- with its accusative object, with the imminent 'üzere', went free - 'Sistem Çöp Sepeti'ndeki tüm öğeleri
// temizlemek üzere.' - while its twins ('temizleyecek.', 'atılacaktır.', 'öğeleri birazdan atacak.', 'silmek üzeresiniz.') asked: the
// tr gate opens on those stems, but the pending arms read 'üzere' only after TR_IMM_PASSIVE / TR_IMM_ACTIVE. The marker table r1.1
// (TABLE OK by cu-researcher 18:25Z 28 Nov, the policy owner's concur 18:14Z): TR_IMM_PASSIVE gains temizlenmek / atılmak (the arm keeps
// (?!\s+değil)), TR_IMM_ACTIVE gains temizlemek, and the two active arms also read TR_IMM_AT_ACTIVE - at- right after its accusative
// object, or with one adverb of birazdan / şimdi / hemen / tamamen / kalıcı olarak / otomatik (olarak) between; not the gate's one free
// word, so 'dosyaları mail atmak üzere' (send by mail) stays free. Pending arms only: gate, negation and past unchanged. Stacks on
// CU-907 (boşalt-, trash-tr-emptying-imminent.test.mjs), not yet merged. Each row is pressed on both routes.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-912-'))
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

test('CU-912: temizle- / temizlen- with the imminent üzere ask delete on both routes, each beside its twin that asks on main', () => {
  asks([
    // A1, beside its silmek twin (trash-active-imminent.test.mjs)
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeleri kalıcı olarak temizlemek üzeresiniz."],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeleri kalıcı olarak silmek üzeresiniz."],
    // A2, beside its active future (TR_ACTIVE_FUT_E)
    ['Boşalt', 'Çöp Sepeti', "Sistem Çöp Sepeti'ndeki tüm öğeleri temizlemek üzere."],
    ['Boşalt', 'Çöp Sepeti', "Sistem Çöp Sepeti'ndeki tüm öğeleri temizleyecek."],
    // A3, beside its passive future
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeler kalıcı olarak temizlenmek üzere."],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeler kalıcı olarak temizlenecek."],
  ])
})

test('CU-912: atıl- and at- with its accusative object with the imminent üzere ask delete on both routes, each beside its future twin', () => {
  asks([
    // A4 / A5, the passive -dir / -ler, beside their passive futures
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki tüm dosyalar atılmak üzeredir."],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki tüm dosyalar atılacaktır."],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeler atılmak üzereler."],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeler atılacaklar."],
    // A6 (one listed adverb between) / A7 (the object right before atmak), beside their active futures (TR_ACTIVE_FUTURE's at- arm)
    ['Boşalt', 'Çöp Sepeti', "Sistem Çöp Sepeti'ndeki öğeleri birazdan atmak üzere."],
    ['Boşalt', 'Çöp Sepeti', "Sistem Çöp Sepeti'ndeki öğeleri birazdan atacak."],
    ['Boşalt', 'Çöp Sepeti', "Uygulama Çöp Sepeti'ndeki dosyaları atmak üzeredir."],
    ['Boşalt', 'Çöp Sepeti', "Uygulama Çöp Sepeti'ndeki dosyaları atacaktır."],
  ])
})

test('CU-912: the negated, past, purpose, first-person, -ken, non-trash, non-emptying and light-verb shapes stay free', () => {
  free([
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeler temizlenmek üzere değil."],
    ['Boşalt', 'Çöp Sepeti', "Sistem Çöp Sepeti'ndeki öğeleri atmak üzereydi."],
    // a verb after 'üzere': the purpose reading
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeleri temizlemek üzere Boşalt'a tıklayın."],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeleri temizlemek üzereyim."],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki dosyalar atılmak üzereyken işlemi iptal ettiniz."],
    // a non-trash title with no trash noun in the sentence, and a non-emptying button
    ['Boşalt', 'Belgeler', 'Sistem seçili belgeleri temizlemek üzere.'],
    ['İptal', 'Çöp Sepeti', "Sistem Çöp Sepeti'ndeki öğeleri temizlemek üzere."],
    // at- as a light verb with a caseless noun (göz / mesaj atmak, no accusative object): the gate stays shut
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğelere göz atmak üzeresiniz."],
    ['Boşalt', 'Çöp Sepeti', 'Sistem Çöp Sepeti hakkında mesaj atmak üzere.'],
    // r1.1: a word outside the closed adverb list between the object and atmak ('mail atmak', send by mail)
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki dosyaları mail atmak üzere."],
  ])
})

// Known rows (the table's P1 / P2 and the comma purpose of its question (b), the policy owner's concur 18:14Z). CU-914 (table r2)
// bounds the passive: before 'iken' (F1) or a further predicate verb (F2) it is not its clause's predicate and is free; the comma
// purpose keeps its ask (r2's Q1: the comma reads as a clause close).
test('CU-912 / CU-914: a non-final passive is free (F1 / F2)', () => {
  free([
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeler temizlenmek üzere iken işlemi iptal ettiniz."],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeler otomatik temizlenmek üzere ayarlanabilir."],
  ])
})
test('CU-912: known ask - the comma purpose (CU-914 r2 Q1, comma = close)', () => {
  asks([
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeleri atmak üzere, Boşalt'a tıklayın."],
  ])
})
