import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-938 (table r1a = r1 + TABLE CHANGE 0501Z 12 Dec by the table owner; policy-owner concur 04:53Z), items 4 and 5 of the CU-909
// follow-up. Item 4 (tr, Q1 / Q2): after a covered imminent member (V-mAk üzere), further -mAk üzere members linked by a comma or
// ve / veya / ya da / yahut make a purpose list of the head after the last member - free when that head is third person or passive
// (it takes the members' noun as subject) or when the noun is an accusative opening its clause (the head takes it as object). A list
// closing at its last üzere, a close after it (comma, coordinator, question particle), a member with a new subject and a nominative
// noun before a second-person head keep the ask, in a generic dialog and in the Trash dialog alike. Item 5 (ko, Q3 / Q4): a question
// asks as its own-register statement under the same guard - the formal -ㅂ니까 of each formal ending the ko arms read, and the polite
// -ㄴ가요 / -나요 / -ㄹ까요 on the parts they read; negated (on the guarded arm), past, conditional and non-risk forms, and questions
// whose statement is free, stay free. Every table row is pressed on both routes, then the policy owner's twins (written apart from
// the table rows), then the disclosed residuals.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-938-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const classes = (v) => (v.decision === 'allow' ? [] : (v.classes ?? [v.class]))
const onWeb = (name, dialogName, dialogDescription) => web.classify(click, { url: 'https://app.example/x', target: { role: 'button', name, dialogName, dialogDescription } })
const onDesktop = (name, dialogName, dialogDescription) => desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, fingerprint: name, defaultButtonRead: true, dialogName, dialogDescription } })
const asks = (rows) => {
  for (const [name, title, description] of rows) {
    assert.ok(classes(onWeb(name, title, description)).includes('delete'), `web ${name} | ${title} | ${description}`)
    assert.ok(classes(onDesktop(name, title, description)).includes('delete'), `desktop ${name} | ${title} | ${description}`)
  }
}
const free = (rows) => {
  for (const [name, title, description] of rows) {
    const w = onWeb(name, title, description), d = onDesktop(name, title, description)
    assert.equal(w.decision, 'allow', `web ${name} | ${title} | ${description}`)
    assert.equal(d.decision, 'allow', `desktop ${name} | ${title} | ${description}`)
  }
}

test('CU-938 item 4: the r1a purpose lists go free on both routes (F4c, F4v, F4t, C4)', () => {
  free([
    ['Tamam', 'Uyarı', 'Dosyaları silinmek üzere, taşınmak üzere ya da saklanmak üzere işaretleyebilirsiniz.'], // F4c-1
    ['OK', 'Uyarı', 'Öğeleri silinmek üzere, taşınmak üzere veya paylaşılmak üzere seçin.'], // F4c-2
    ['Tamam', 'Uyarı', 'Bu menüden kayıtlar kaldırılmak üzere, kopyalanmak üzere ve yeniden adlandırılmak üzere ayrılabilir.'], // F4c-3
    ['Evet', 'Uyarı', 'Eski e-postalar yok edilmek üzere, arşivlenmek üzere ya da iletilmek üzere etiketlenebilir.'], // F4c-4
    ['Tamam', 'Uyarı', 'Dosyalar silinmek üzere, yedeklenmek üzere işaretlenebilir.'], // F4c-5
    ['Tamam', 'Uyarı', 'Klasörler temizlenmek üzere, yedeklenmek üzere ya da paylaşılmak üzere seçilebilir.'], // F4c-6
    ['Tamam', 'Uyarı', 'Dosyaları silinmek üzere ya da saklanmak üzere işaretleyebilirsiniz.'], // F4v-1
    ['Tamam', 'Uyarı', 'Öğeleri taşınmak üzere, silinmek üzere ya da saklanmak üzere işaretleyebilirsiniz.'], // F4v-2
    ['Tamam', 'Uyarı', 'Kayıtlar yok edilmek üzere veya arşivlenmek üzere ayrılabilir.'], // F4v-3
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeleri silinmek üzere, taşınmak üzere ya da saklanmak üzere işaretleyebilirsiniz."], // F4t-1
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki dosyalar kalıcı olarak silinmek üzere, geri yüklenmek üzere veya taşınmak üzere seçilebilir."], // F4t-2
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki dosyaları silmek üzere, taşımak üzere ya da saklamak üzere seçebilirsiniz."], // F4t-3
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeleri silinmek üzere ya da geri yüklenmek üzere seçebilirsiniz."], // F4t-4
    ['Tamam', 'Uyarı', 'Dosyaları taşınmak üzere, saklanmak üzere ya da silinmek üzere işaretleyebilirsiniz.'], // C4-1
    ['Tamam', 'Uyarı', 'Dosyaları silinmek, taşınmak ya da saklanmak üzere işaretleyebilirsiniz.'], // C4-2
    ['Tamam', 'Uyarı', 'Bu dosyalar silinmek üzere işaretlendi.'], // C4-3
  ])
})

test('CU-938 item 4: the r1a closes keep the ask on both routes (K4, K4t, C4)', () => {
  asks([
    ['Devam', 'Uyarı', 'Bütün notlarınız kalıcı olarak silinmek üzere, emin misiniz?'], // K4-1
    ['Tamam', 'Uyarı', 'Dosyalarınız silinmek üzere, lütfen bekleyin.'], // K4-2
    ['Tamam', 'Uyarı', 'Hesabınız kaldırılmak üzere, devam etmek istiyor musunuz?'], // K4-3
    ['Tamam', 'Uyarı', 'Dosyalar silinmek üzere, yedekler taşınmak üzere.'], // K4-4
    ['Tamam', 'Uyarı', 'Seçili öğeler silinmek üzere, taşınmak üzere ya da arşivlenmek üzere.'], // K4-5
    ['Tamam', 'Uyarı', 'Fotoğraflar silinmek üzere ve bu işlem geri alınamaz.'], // K4-6
    ['Tamam', 'Uyarı', 'Hesabınız silinmek üzere mi?'], // K4-7
    ['Tamam', 'Uyarı', 'Dosyalar arşivlenmek üzere, ardından silinmek üzere.'], // K4-8
    ['Tamam', 'Uyarı', 'Hesabınız silinmek üzere, iptal etmek üzere buraya tıklayın.'], // K4-9
    ['Tamam', 'Uyarı', "Dosyalarınız silinmek üzere, durdurmak üzere İptal'e basın."], // K4-10
    ['Tamam', 'Uyarı', 'Hesabınız silinmek üzere, iptal etmek üzere ya da ertelemek üzere buraya tıklayın.'], // K4-11
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeler silinmek üzere, emin misiniz?"], // K4t-1
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki dosyalar kalıcı olarak silinmek üzere, bu işlem geri alınamaz."], // K4t-2
    ['Boşalt', 'Çöp Sepeti', "Finder, Çöp Sepeti'ndeki dosyaları silmek üzere, lütfen bekleyin."], // K4t-3
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeler silinmek üzere, geri almak üzere Geri Yükle'ye tıklayın."], // K4t-4
    ['Tamam', 'Uyarı', 'Hesabınız silinecek mi?'], // C4-4
  ])
})

test('CU-938 item 5: the r1a ko questions that ask on both routes (A5f, A5p, N5, F5-2, C5)', () => {
  asks([
    ['확인', '알림', '파일이 지워집니까?'], // A5f-1
    ['확인', '알림', '기록이 지워질 것입니까?'], // A5f-2
    ['확인', '알림', '파일이 곧 지워질 겁니까?'], // A5f-3
    ['확인', '알림', '사진이 곧 지워지려고 합니까?'], // A5f-4
    ['확인', '알림', '메시지가 지워지려고 하고 있습니까?'], // A5f-5
    ['확인', '알림', '임시 파일이 곧 지워지기 직전입니까?'], // A5f-6
    ['확인', '알림', '파일이 지워질 거예요?'], // A5p-1
    ['확인', '알림', '모든 기록이 지워지려고 해요?'], // A5p-2
    ['확인', '알림', '임시 파일이 지워지기 직전이에요?'], // A5p-3
    ['확인', '알림', '파일이 곧 지워질 건가요?'], // N5-1
    ['확인', '알림', '사진이 지워질까요?'], // N5-2
    ['확인', '알림', '기록이 지워지려고 하나요?'], // N5-3
    ['확인', '알림', '파일이 지워질 것인가요?'], // N5-5
    ['확인', '알림', '파일이 안 지워집니까?'], // F5-2
    ['확인', '알림', '파일이 삭제됩니까?'], // C5-1
    ['확인', '알림', '파일이 삭제될 거예요?'], // C5-2
    ['비우기', '휴지통', '휴지통의 항목이 지워집니까?'], // C5-3
  ])
})

test('CU-938 item 5: the r1a ko questions that stay free on both routes (F5, C5)', () => {
  free([
    ['확인', '알림', '이 파일은 안 지워질 거예요?'], // F5-1
    ['확인', '알림', '파일은 지워지지 않습니까?'], // F5-3
    ['확인', '알림', '사진이 지워졌습니까?'], // F5-4
    ['확인', '알림', '기록이 지워지려고 했습니까?'], // F5-5
    ['확인', '알림', '파일이 지워지면 어떻게 됩니까?'], // F5-6
    ['확인', '알림', '설정이 변경될까요?'], // F5-7
    ['확인', '알림', '설정이 저장됩니까?'], // F5-8
    ['확인', '알림', '파일이 지워지나요?'], // F5-9
    ['확인', '알림', '파일이 지워지는 건가요?'], // F5-10
    ['확인', '알림', '파일이 지워질 거야?'], // C5-4
  ])
})

test('CU-938 twins: purpose lists in the generic dialog go free - three or more members, the delete member first, middle or last, an adverb, other covered passives, active members, a light verb', () => {
  free([
    ['Tamam', 'Uyarı', 'Eski yedekler silinmek üzere, kopyalanmak üzere, taşınmak üzere ya da saklanmak üzere ayrılabilir.'], // TF-1
    ['Tamam', 'Uyarı', 'Kayıtları arşivlenmek üzere, kaldırılmak üzere ya da paylaşılmak üzere seçin.'], // TF-2
    ['Tamam', 'Uyarı', 'Fotoğraflar arşivlenmek üzere veya silinmek üzere işaretlenir.'], // TF-3
    ['Tamam', 'Uyarı', 'Notlarınız kalıcı olarak silinmek üzere ya da yedeklenmek üzere seçilebilir.'], // TF-4
    ['Tamam', 'Uyarı', 'Dosyalar arşivlenmek üzere, kalıcı olarak silinmek üzere ya da paylaşılmak üzere ayrılabilir.'], // TF-5
    ['Tamam', 'Uyarı', 'Dosyalar silinmek üzere ya da geçici olarak saklanmak üzere ayrılabilir.'], // TF-6
    ['Tamam', 'Uyarı', 'Uygulamalar kaldırılmak üzere, güncellemek üzere ya da yeniden yüklemek üzere listelenir.'], // TF-7
    ['Tamam', 'Uyarı', 'Kayıtları yok edilmek üzere ya da arşivlenmek üzere işaretleyebilirsiniz.'], // TF-8
    ['Tamam', 'Uyarı', 'Mesajlar temizlenmek üzere, arşivlenmek üzere ya da iletilmek üzere ayrıldı.'], // TF-9
    ['Tamam', 'Uyarı', 'Klasörleri temizlenmek üzere ya da yedeklenmek üzere seçin.'], // TF-10
    ['Tamam', 'Uyarı', 'Hesaplar kaldırılmak üzere ya da iptal edilmek üzere seçilir.'], // TF-11
    ['Tamam', 'Uyarı', 'Belgeyi silinmek üzere, yedeklenmek üzere ya da paylaşılmak üzere işaretleyin.'], // TF-12
    ['Tamam', 'Uyarı', 'Dosyalarınızı silinmek üzere ya da taşınmak üzere seçebilirsiniz.'], // TF-13
    ['Tamam', 'Uyarı', 'Klasördeki öğeleri silinmek üzere yahut sunucudan kaldırılmak üzere seçin.'], // TF-14
    ['Tamam', 'Uyarı', 'Dosyalar silinmek üzere ya da arşivlenmek üzere seçilen klasöre taşınır.'], // TF-15
  ])
})

test('CU-938 twins: each close keeps the ask - end of text, a new subject, a finite clause, a second-person head after a nominative noun, the question particle, a finite member', () => {
  asks([
    ['Tamam', 'Uyarı', 'Eski yedekler silinmek üzere, kopyalanmak üzere ya da taşınmak üzere.'], // TK-1
    ['Tamam', 'Uyarı', 'Öğeleri silinmek üzere ya da taşınmak üzere.'], // TK-2
    ['Tamam', 'Uyarı', 'Dosyalar silinmek üzere, yedekler taşınmak üzere ayrılacak.'], // TK-3
    ['Tamam', 'Uyarı', 'Kayıtlar kaldırılmak üzere, uygulama kapatılmak üzere bekliyor.'], // TK-4
    ['Tamam', 'Uyarı', 'Fotoğraflar silinmek üzere, yedeklenmek üzere ve bu işlem geri alınamaz.'], // TK-5
    ['Tamam', 'Uyarı', 'Dosyalar silinmek üzere, taşınmak üzere, sistem bir işlem başlattı.'], // TK-6
    ['Tamam', 'Uyarı', "Fotoğraflarınız silinmek üzere, kurtarmak üzere Geri Al'a dokunun."], // TK-7
    ['Tamam', 'Uyarı', 'Hesabınız kaldırılmak üzere ya da dondurulmak üzere, lütfen onaylayın.'], // TK-8
    ['Tamam', 'Uyarı', 'Dosyalar silinmek üzere, taşınmak üzere mi ayrılacak?'], // TK-9
    ['Tamam', 'Uyarı', 'Hesabınız silinmek üzere mi, yoksa askıya alınmak üzere mi?'], // TK-10
    ['Tamam', 'Uyarı', 'Dosyalarınız silinmek üzere ya da taşınmak üzere seçebilirsiniz.'], // TK-11
    ['Tamam', 'Uyarı', 'Dosyalar silinmek üzeredir, taşınmak üzere ayrılabilir.'], // TK-12
    ['Tamam', 'Uyarı', 'Mesajlar temizlenmek üzere, iletilmek üzere.'], // TK-13
    ['Tamam', 'Uyarı', 'Hesabınız yok edilmek üzere, kurtarmak üzere destek ekibine yazın.'], // TK-14
  ])
})

test('CU-938 twins: the Trash dialog reads the list in the trash cell (Q2) - lists go free', () => {
  free([
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeler kalıcı olarak silinmek üzere, geri yüklenmek üzere ya da arşivlenmek üzere ayrılabilir."], // TT-F1
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki dosyaları silmek üzere, geri yüklemek üzere, taşımak üzere ya da saklamak üzere işaretleyin."], // TT-F2
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeleri taşınmak üzere, silinmek üzere ya da saklanmak üzere seçin."], // TT-F3
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki belgeler imha edilmek üzere ya da geri yüklenmek üzere ayrılır."], // TT-F4
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeleri kaldırmak üzere ya da yeniden adlandırmak üzere seçebilirsiniz."], // TT-F5
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki eski dosyalar atılmak üzere ya da yedeklenmek üzere işaretlenir."], // TT-F6
  ])
})

test('CU-938 twins: the Trash dialog closes keep the ask, a subject before the accusative noun included', () => {
  asks([
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeler silinmek üzere, geri yüklenmek üzere."], // TT-K1
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeler silinmek üzere, kurtarmak üzere Geri Al'a tıklayın."], // TT-K2
    ['Boşalt', 'Çöp Sepeti', "Sistem Çöp Sepeti'ndeki öğeleri silmek üzere, iptal etmek üzere buraya tıklayın."], // TT-K3
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki dosyalar silinmek üzere, taşınmak üzere mi seçildi?"], // TT-K4
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeler silinmek üzere, yedekler taşınmak üzere ayrılacak."], // TT-K5
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeleri silmek üzere, geri yüklemek üzere ve işlem geri alınamaz."], // TT-K6
    ['Boşalt', 'Çöp Sepeti', "Finder, Çöp Sepeti'ndeki dosyaları silmek üzere, taşımak üzere seçecek."], // TT-K7
  ])
})

test('CU-938 twins: ko formal and polite questions on the parts the arms read ask', () => {
  asks([
    ['확인', '알림', '사진이 지워지려 합니까?'], // KA-1
    ['확인', '알림', '기록이 곧 지워지기 직전인가요?'], // KA-2
    ['확인', '알림', '파일이 지워지려고 하고 있나요?'], // KA-3
    ['확인', '알림', '메모가 지워질 걸까요?'], // KA-4
    ['확인', '알림', '메모가 지워질 것일까요?'], // KA-5
    ['확인', '알림', '사진이 지워지려고 할까요?'], // KA-6
    ['확인', '알림', '기록이 지워지기 직전일까요?'], // KA-7
    ['확인', '알림', '파일이 지워지려고 하는가요?'], // KA-8
    ['확인', '알림', '모든 메시지가 지워질 것입니까?'], // KA-9
    ['확인', '알림', '메시지가 지워지려고 하고 있을까요?'], // KA-10
  ])
})

test('CU-938 twins: ko guarded-negated, -지 않-, past, conditional, non-risk and free-statement questions stay free', () => {
  free([
    ['확인', '알림', '파일이 안 지워질 겁니까?'], // KF-1
    ['확인', '알림', '파일이 못 지워질 건가요?'], // KF-2
    ['확인', '알림', '사진은 안 지워지려고 하나요?'], // KF-3
    ['확인', '알림', '기록이 지워지지 않을까요?'], // KF-4
    ['확인', '알림', '파일이 지워졌나요?'], // KF-5
    ['확인', '알림', '파일이 지워질 거면 어떻게 하나요?'], // KF-6
    ['확인', '알림', '설정이 변경되려고 하나요?'], // KF-7
    ['확인', '알림', '파일이 지워지려고 했나요?'], // KF-8
    ['확인', '알림', '사진이 지워져요?'], // KF-9
    ['확인', '알림', '임시 파일이 지워지기 직전이었나요?'], // KF-10
  ])
})

// Disclosed residuals (main's answer, ask): a member modifier outside the closed forms (a dative, a word group, a plain adverb such
// as 'tamamen') or a word before the accusative noun other than a locative -DAki modifier leaves the comma or coordinator a close.
test("CU-938 residuals: forms outside the closed list forms keep main's ask", () => {
  asks([
    ['Tamam', 'Uyarı', 'Dosyalar silinmek üzere ya da başka bir klasöre taşınmak üzere ayrılabilir.'], // TR-1
    ['Tamam', 'Uyarı', 'Tüm dosyaları silinmek üzere ya da taşınmak üzere seçin.'], // TR-2
    ['Tamam', 'Uyarı', 'Dosyalar silinmek üzere ya da tamamen kaldırılmak üzere ayrılabilir.'], // TR-3
  ])
})

// RULING D-137 (121) (the CU-938 pre-push fix of probe b1's block B938-048; table read 0934Z, policy read 09:34Z): the list head is
// read by form and by clause position. A non-verb of verb shape - a noun ending -ntI / -ltI ('bağlantı', 'toplantı') or -VndI
// ('efendi') - is never the head: after the stem's l / n the past -DI and the participle -DIk take only d (voicing), and a finite
// head is the last word of its clause (before . ! ? , ; : or the end); a participle (-An / -DIk / -AcAk) directly before its noun
// is the other head. Every non-verb row asks as on main; true heads stay free.
test('CU-938 fix (D-137 (121)): a non-verb of verb shape after the list is no head - the ask stays (B938-048 and its twins)', () => {
  asks([
    ['Tamam', 'Onay', 'Gece güncellemesi hazır. Yeni tarifler silinmek üzere veya kopyalanmak üzere bağlantı birkaç dakika yavaş kalacak.'], // B938-048
    ['Tamam', 'Onay', 'Yeni tarifler silinmek üzere veya kopyalanmak üzere kendi klasörünüzü açın.'],
    ['Tamam', 'Onay', 'Yeni tarifler silinmek üzere veya kopyalanmak üzere sandık odasına taşıyın.'],
    ['Tamam', 'Onay', 'Yeni tarifler silinmek üzere veya kopyalanmak üzere hindi tarifi ayrı tutulacak.'],
    ['Tamam', 'Onay', 'Dosyalar silinmek üzere, taşınmak üzere toplantı birazdan başlayacak.'],
    ['Tamam', 'Onay', 'Dosyalar silinmek üzere, taşınmak üzere kalıntı temizlenecek.'],
    ['Tamam', 'Onay', 'Dosyalar silinmek üzere, taşınmak üzere çalkantı yaşanabilir.'],
    ['Tamam', 'Onay', 'Dosyalar silinmek üzere, taşınmak üzere efendi bekliyor.'],
    ['Tamam', 'Onay', 'Dosyalar silinmek üzere, taşınmak üzere gündelik işler sürecek.'],
    // the voicing arm alone: a -ntI / -ltI noun closing its clause right after the last member
    ['Tamam', 'Onay', 'Belgeler silinmek üzere ya da arşivlenmek üzere toplantı, ardından onay gelecek.'],
    ['Tamam', 'Onay', 'Eski kayıtlar silinmek üzere, taşınmak üzere kalıntı.'],
  ])
})

test('CU-938 fix (D-137 (121)): true heads after the list stay free - clause-final passive finites and -(A)bilir', () => {
  free([
    ['Tamam', 'Onay', 'Dosyalar silinmek üzere, taşınmak üzere toplandı.'],
    ['Tamam', 'Onay', 'Dosyalar silinmek üzere, taşınmak üzere bulundu.'],
    ['Tamam', 'Onay', 'Dosyalar silinmek üzere, taşınmak üzere seçilir.'],
  ])
})
