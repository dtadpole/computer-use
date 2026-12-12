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

// Disclosed residual (main's answer, ask): a bare -lArI noun after another word before a second-person head - 'Tüm dosyaları'
// has the form of the compound nominative N + N-lArI ('Ders notları', probe b2 C938-002 / C938-007, a nominative N before a
// second-person head), so the fold's arm (D) reads it as the accusative only before a third-person head. TR-1 and TR-3 (a
// member's dative group and adverb) are lifted by arm (B) and pressed free below.
test("CU-938 residuals: a -lArI noun after another word before a second-person head keeps main's ask", () => {
  asks([
    ['Tamam', 'Uyarı', 'Tüm dosyaları silinmek üzere ya da taşınmak üzere seçin.'], // TR-2
    ['Tamam', 'Onay', 'Ders notları silinmek üzere ve paylaşılmak üzere işaretlediniz.'], // C938-002 (probe b2, K4)
    ['Tamam', 'Onay', 'Sunum slaytları kaldırılmak üzere, küçültülmek üzere, birleştirilmek üzere veya PDF olarak paylaşılmak üzere onaylıyorsunuz.'], // C938-007 (probe b2, K4)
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

// RULING D-137 (122) (1), the CU-938 fold by form and role, rows on both routes: (A) the list-head reading closes before a new
// subject - a nominative noun phrase with its own finite verb after the last member keeps main's ask (the cu-verifier's TW-KT
// rows); (B) a member is the -mAk üzere / -mAk için unit with everything it governs (complements in any case, adverbs, groups);
// (C) infinitives joined by a comma or ve / veya / ya da / yahut under one üzere are one member; (D) the head takes the members'
// accusative in any clause position when the first infinitive after it is passive - a bare -lArI (also a compound nominative)
// only before a third-person head. The author's arm rows (FA / KA ... FD / KD) and the cu-researcher's fresh twins (RES-).
test("CU-938 fold (D-137 (122)) arm (A): a new subject with its own verb after the list keeps main's ask (the cu-verifier's TW-KT rows and twins)", () => {
  asks([
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki notlar silinmek üzere, kopyalanmak üzere ya da taşınmak üzere."], // TW-KT-01
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki belgeler silinmek üzere, korumak üzere Geri Yükle'ye basın."], // TW-KT-02
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeler kaldırılmak üzere ya da taşınmak üzere mi?"], // TW-KT-03
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki dosyaları silmek üzere, taşımak üzere ya da saklamak üzere, lütfen bekleyin."], // TW-KT-04
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki dosyaları silmek üzere ya da taşımak üzere Finder bir işlem başlattı."], // TW-KT-05
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeler silinmek üzere, saklamak üzere geri yükleyebilirsiniz."], // TW-KT-06
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki fotoğrafları silmek üzere ve arşivlemek üzere uygulama hazırlanıyor."], // TW-KT-07
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki belgeleri silmek üzere ya da taşımak üzere sistem bir görev oluşturdu."], // KA-1
    ['Tamam', 'Uyarı', 'Kayıtları silinmek üzere, arşivlenmek üzere uygulama çalışıyor.'], // KA-2
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeleri silmek üzere veya taşımak üzere Finder hazırlanıyor."], // KA-3
    ['Tamam', 'Uyarı', 'Eski kayıtları silinmek üzere ya da arşivlenmek üzere sunucu yeni bir iş başlattı.'], // KA-4
    ['Tamam', 'Uyarı', 'Dosyaları silinmek üzere, taşınmak üzere Finder ve uygulama birlikte çalışır.'], // KA-5
    ['Boşalt', 'Çöp Sepeti', "Çöp Kutusu'ndaki ses dosyaları kaldırılmak üzere, dinlemek veya kesmek üzere uygulama yeni bir pencere açtı."], // RES-TK2
  ])
})

test('CU-938 fold arm (A): the head right after the list, or a second-person head after a clause-opening accusative, stays free', () => {
  free([
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki dosyaları silmek üzere ya da taşımak üzere seçebilirsiniz."], // FA-1
    ['Tamam', 'Uyarı', 'Öğeleri silinmek üzere ya da arşivlenmek üzere buraya sürükleyin.'], // FA-2
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki fotoğrafları silmek üzere ve arşivlemek üzere işaretleyin."], // FA-3
    ['Tamam', 'Uyarı', "Kayıtları silinmek üzere, taşınmak üzere seçin ve Tamam'a basın."], // FA-4
    ['Tamam', 'Uyarı', 'Dosyalar silinmek üzere ya da taşınmak üzere ayrıldı.'], // FA-5
  ])
})

test('CU-938 fold arm (B): a member carries its own complements in any case, adverbs and groups - free under a list head', () => {
  free([
    ['Tamam', 'Uyarı', 'Dosyalar silinmek üzere veya arşive taşınmak üzere ayrılabilir.'], // FB-1
    ['Tamam', 'Uyarı', 'Eski kayıtlar silinmek üzere ya da sunucuda saklanmak üzere işaretlenir.'], // FB-2
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeler kalıcı olarak silinmek üzere, harici diskten geri yüklenmek üzere seçilebilir."], // FB-3
    ['Tamam', 'Uyarı', 'Fotoğraflar silinmek üzere ya da e-postayla paylaşılmak üzere ayrılır.'], // FB-4
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki belgeler silinmek üzere veya tamamen başka bir klasöre taşınmak üzere listelenir."], // FB-5
    ['Tamam', 'Uyarı', 'Notlar silinmek üzere ya da PDF olarak dışa aktarılmak üzere seçilir.'], // FB-6
    ['Tamam', 'Uyarı', 'Öğeleri silinmek üzere ya da buluta yedeklenmek üzere seçin.'], // FB-7
    ['Tamam', 'Uyarı', 'Dosyalar silinmek üzere ya da arşive taşınmak için ayrılabilir.'], // FB-8
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki eski faturalar silinmek üzere ya da muhasebe klasörüne taşınmak üzere gruplanır."], // RES-TF1
    ['Boşalt', 'Çöp Sepeti', "Çöp Kutusu'ndaki ekran görüntüleri kaldırılmak üzere, bulut hesabından indirilmek üzere seçilebilir."], // RES-TF2
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki sunum dosyaları silinmek üzere veya hızla yeniden adlandırılmak üzere listelenir."], // RES-TF3
    ['Tamam', 'Uyarı', 'Dosyalar silinmek üzere ya da başka bir klasöre taşınmak üzere ayrılabilir.'], // TR-1 (r1a residual, lifted by (B))
    ['Tamam', 'Uyarı', 'Dosyalar silinmek üzere ya da tamamen kaldırılmak üzere ayrılabilir.'], // TR-3 (r1a residual, lifted by (B))
  ])
})

test('CU-938 fold arm (B): a member with a new subject or a finite verb, no head, a close or a nominative noun before a second-person head keeps the ask', () => {
  asks([
    ['Tamam', 'Uyarı', 'Dosyalar silinmek üzere, yedekler arşive taşınmak üzere ayrılacak.'], // KB-1
    ['Tamam', 'Uyarı', 'Dosyalar silinmek üzere ya da arşive taşınmak üzere.'], // KB-2
    ['Tamam', 'Uyarı', 'Hesabınız silinmek üzere, verilerinizi buluta yedeklemek üzere buraya tıklayın.'], // KB-3
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeler silinmek üzere, eski sürüme geri yüklenmek üzere mi işaretlendi?"], // KB-4
    ['Tamam', 'Uyarı', 'Dosyalar silinmek üzere, yedekler taşındı ve arşive alınmak üzere ayrılabilir.'], // KB-5
    ['Tamam', 'Uyarı', 'Hesabınız silinmek üzere, iptal etmek için buraya tıklayın.'], // KB-6
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki faturalar silinmek üzere, muhasebe klasörüne taşımak üzere Taşı düğmesine basın."], // RES-TK3
  ])
})

test('CU-938 fold arm (C): two or more infinitives under one üzere are one member - free under a list head', () => {
  free([
    ['Tamam', 'Uyarı', 'Dosyalar silinmek üzere, kopyalanmak ve hemen taşınmak üzere işaretlenebilir.'], // FC-1
    ['Tamam', 'Uyarı', 'Kayıtlar kaldırılmak üzere ya da arşivlenmek veya paylaşılmak üzere ayrılabilir.'], // FC-2
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeler silinmek üzere, kopyalanmak, taşınmak ya da yeniden adlandırılmak üzere seçilir."], // FC-3
    ['Tamam', 'Uyarı', 'Mesajlar silinmek üzere, okunmak yahut sonra yanıtlanmak üzere işaretlenir.'], // FC-4
    ['Tamam', 'Uyarı', 'Öğeleri silinmek üzere, kopyalamak ve taşımak üzere seçin.'], // FC-5
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki eski notlar silinmek üzere, düzeltilmek ya da birleştirilmek üzere işaretlenebilir."], // RES-TF4
    ['Boşalt', 'Çöp Sepeti', "Çöp Kutusu'ndaki ses dosyaları kaldırılmak üzere, dinlenmek, kesilmek veya dışa aktarılmak üzere sıralanır."], // RES-TF5
  ])
})

test('CU-938 fold arm (C): the same members without a head, after a nominative noun before a second-person head, or with a finite verb keep the ask', () => {
  asks([
    ['Tamam', 'Uyarı', 'Dosyalar silinmek üzere, kopyalanmak ve taşınmak üzere.'], // KC-1
    ['Tamam', 'Uyarı', "Fotoğraflarınız silinmek üzere, kopyalamak ve saklamak üzere Kaydet'e dokunun."], // KC-2
    ['Tamam', 'Uyarı', 'Dosyalar silinmek üzere, kopyalandı ve taşınmak üzere ayrılabilir.'], // KC-3
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeler silinmek üzere, kopyalanmak ve taşınmak üzere mi?"], // KC-4
    ['Tamam', 'Uyarı', 'Kayıtlar silinmek üzere, arşivlenmek ve paylaşılmak üzere, lütfen bekleyin.'], // KC-5
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki notlar silinmek üzere, düzeltmek ya da birleştirmek üzere Düzenle'ye tıklayın."], // RES-TK1
  ])
})

test("CU-938 fold arm (D): the head takes the members' accusative in any clause position - free", () => {
  free([
    ['Tamam', 'Uyarı', 'Sistem eski kayıtları silinmek üzere, arşivlenmek üzere ayırdı.'], // FD-1
    ['Tamam', 'Uyarı', 'Lütfen tüm belgelerinizi silinmek üzere ya da yedeklenmek üzere işaretleyin.'], // FD-2
    ['Boşalt', 'Çöp Sepeti', "Finder Çöp Sepeti'ndeki öğeleri kaldırılmak üzere veya geri yüklenmek üzere sıraladı."], // FD-3
    ['Tamam', 'Uyarı', 'Yönetici bu hesapları silinmek üzere, dondurulmak üzere işaretledi.'], // FD-4
    ['Tamam', 'Uyarı', 'Uygulama seçili fotoğrafları silinmek üzere ya da paylaşılmak üzere ayırır.'], // FD-5
    ['Tamam', 'Uyarı', 'Yönetici eski yedekleri silinmek üzere ya da taşınmak üzere seçti.'], // FD-6
    ['Tamam', 'Uyarı', 'Lütfen ders notlarını silinmek üzere ve paylaşılmak üzere işaretleyin.'], // FD-7
  ])
})

test("CU-938 fold arm (D): a comma after the accusative, an active infinitive's own object, a new subject, no head, a close, the question particle and a compound nominative -lArI before a second-person head keep the ask", () => {
  asks([
    ['Tamam', 'Uyarı', 'Sistem eski kayıtları, silinmek üzere, arşivlenmek üzere ayırdı.'], // KD-1
    ['Boşalt', 'Çöp Sepeti', "Finder Çöp Sepeti'ndeki öğeleri silmek üzere, arşivlemek üzere ayırdı."], // KD-2
    ['Tamam', 'Uyarı', 'Eski kayıtları silinmek üzere, arşivlenmek üzere sunucu ayırdı.'], // KD-3
    ['Boşalt', 'Çöp Sepeti', "Finder Çöp Sepeti'ndeki öğeleri kaldırılmak üzere veya geri yüklenmek üzere."], // KD-4
    ['Tamam', 'Uyarı', 'Sistem eski kayıtları silinmek üzere, arşivlenmek üzere, ardından bir uyarı gösterdi.'], // KD-5
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki notlar silinmek üzere, düzenlemek üzere Düzenle'ye tıklayın."], // KD-6
    ['Tamam', 'Uyarı', 'Bu kayıtları silinmek üzere, arşivlenmek üzere mi ayırdınız?'], // KD-7
    ['Tamam', 'Uyarı', 'Ders notları silinmek üzere ya da paylaşılmak üzere seçebilirsiniz.'], // KD-8
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki ses dosyaları silinmek üzere, dinlemek üzere seçin."], // KD-9
  ])
})

// RULING D-137 (124) (2), the CU-938 fold's second part by form (TABLE READ 1756Z), rows on both routes: a later member runs from the
// previous link (a comma or ve / veya / ya da / yahut) to its own -mAk üzere, and a finite clause inside it belongs to the member when
// a subordinator closes it before the infinitive - 'diye', or a nominalised -DIğI / -AcAğI with için / -nDAn - for any predicate,
// light-verb compounds included, in any later member position. A finite verb followed by a comma, ';' or a link and then the next
// infinitive is a clause of its own, a quotative 'diye' before a finite verb ends no member, and (A) stands: the list keeps main's
// ask. Probe b3 QB1-017 - QB1-019 and the table owner's 1752Z and 1756Z twins.
test("CU-938 fold second part (D-137 (124)): a subordinate clause closed by diye or -DIğI / -AcAğI için / -nDAn before a later member's infinitive belongs to the member - free under a list head", () => {
  free([
    ['Tamam', 'Onay', 'Sözleşmeler silinmek üzere, hukuk birimi istedi diye mühürlenmek üzere ya da kasaya konulmak üzere etiketlendi.'], // QB1-017 (probe b3)
    ['Tamam', 'Onay', 'Kurul kararıyla bordrolar yok edilmek üzere veya yönetmelik öngörüyor diye saklanmak üzere sınıflandırılıyor.'], // QB1-018 (probe b3)
    ['Tamam', 'Onay', 'Kampanya dönemi bitti. Kuponlar silinmek üzere, raporlanmak üzere, pazarlama müdürü onayladı diye uzatılmak üzere, iade edilmek üzere gruplandı.'], // QB1-019 (probe b3)
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki faturalar silinmek üzere ya da müşteri istedi diye arşivlenmek üzere ayrılabilir."], // TABLE READ 1752Z twin
    ['Tamam', 'Onay', 'Eski kayıtlar silinmek üzere, denetçi talep etti diye saklanmak üzere işaretlendi.'], // TABLE READ 1752Z twin
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki notlar silinmek üzere, müdür rica ettiği için saklanmak üzere işaretlendi."], // TABLE READ 1756Z twin
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki eski taslaklar silinmek üzere, ekip talep etti diye yedeklenmek üzere ya da paylaşılmak üzere ayrıldı."], // TABLE READ 1756Z twin
  ])
})

test("CU-938 fold second part (D-137 (124)): a new subject after the last member, a quotative diye before a finite verb, a bare finite close and a finite verb before a comma, ';' or a link keep main's ask", () => {
  asks([
    ['Tamam', 'Onay', 'Kayıtlar silinmek üzere, müşteri istedi diye arşivlemek üzere ekip bir liste hazırladı.'], // TABLE READ 1752Z twin, (A)
    ['Tamam', 'Onay', "Kayıtlar silinmek üzere, 'iptal edin' diye bir uyarı gösterildi."], // TABLE READ 1752Z twin
    ['Tamam', 'Onay', 'Kayıtlar silinmek üzere, yönetici onayladı.'], // TABLE READ 1752Z twin
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki dosyalar silinmek üzere, yönetici onayladı, arşivlenmek üzere ayrıldı."], // TABLE READ 1756Z twin
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki dosyalar silinmek üzere ve yönetici onayladı; arşivlemek üzere bir kopya alın."], // TABLE READ 1756Z twin
  ])
})

// RULING D-137 (125), the CU-938 cut by form (TABLE READ 1931Z), rows on both routes: the list reading frees only where every later
// member carries case-marked noun phrases, one-word adverbs, 'X olarak', infinitives coordinated under one üzere and the closed
// finite clauses of the second part, and the head right after the last üzere ends in -Ir / -Iyor / -AcAk / -DI / -mIş / -(A)bilir
// (or is a passive participle before its noun). A multi-word adverbial, a clitic or a converb in a later member, a -mAktAdIr /
// -mIştIr head and a word before the head keep main's ask - the table owner's give-backs and probe b4's seven rows.
test("CU-938 cut (D-137 (125)): a later member's multi-word adverbial, clitic or converb, a -mAktAdIr head and a word before the head keep main's ask", () => {
  asks([
    ['Tamam', 'Onay', 'Eski ekran görüntüleri silinmek üzere ve bir kez daha incelenmek üzere ayrılır.'], // TABLE READ 1931Z, multi-word adverbial
    ['Tamam', 'Onay', 'Eski ekran görüntüleri silinmek üzere, ardından da ortak arşive konmak üzere işaretlenir.'], // TABLE READ 1931Z, clitic
    ['Tamam', 'Onay', 'Eski ekran görüntüleri silinmek üzere ve tarihe göre gruplanarak saklanmak üzere ayrılır.'], // TABLE READ 1931Z, converb
    ['Tamam', 'Onay', 'Eski ekran görüntüleri silinmek üzere veya yeniden adlandırılmak üzere listelenmektedir.'], // TABLE READ 1931Z, -mAktAdIr head
    ['Tamam', 'Onay', 'Haftalık kontrol yapıldı. Onaylanmamış yorumlar silinmek üzere yahut moderatörlerin incelemesine sunulmak üzere sınıflandırılmaktadır.'], // B4-006
    ['Tamam', 'Onay', 'Gelen posta kutusu temizlenmek üzere ya da sıralanmak ve filtrelenmek üzere hazırlanmaktadır.'], // B4-020
    ['Boşalt', 'Çöp Sepeti', 'Çöpteki dosyalar silinmek üzere, tarihe göre listelenmek üzere veya son kez önizlenmek üzere işaretlendi.'], // B4-034
    ['Tamam', 'Onay', 'Bozuk önizlemeler yok edilmek üzere, yeniden üretilmek üzere, uygulama güncellendi diye sınanmak üzere, önbelleğe yazılmak üzere hazırlanmaktadır.'], // B4-081
    ['Tamam', 'Onay', 'Geçici önbellek görüntüleri yok edilmek üzere, güvenlik ekibinin talep ettiği için denetlenmek üzere ya da sıkıştırılmak üzere sıraya alındı.'], // B4-091
    ['Tamam', 'Onay', 'Süresi geçmiş sertifikalar silinmek üzere, denetim biriminin uyardığı için yeniden doğrulanmak üzere, sonra da yetkililere iletilmek üzere listelendi.'], // B4-094
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki gereksiz dosyalar silinmek üzere, türlerine göre ayrılmak üzere ve bilgisayarın yavaşladığından en büyükten başlanarak işlenmek üzere hazırlanıyor."], // B4-100
  ])
})

test('CU-938 cut (D-137 (125)): a one-word adverb in a later member under a listed head stays free', () => {
  free([
    ['Tamam', 'Onay', 'Eski ekran görüntüleri silinmek üzere veya hızla sıkıştırılmak üzere ayrılır.'], // TABLE READ 1931Z
  ])
})

// TABLE READ 2010Z on the cut, rows on both routes: Q1 a case-marked noun + a postposition in a later member is a postpositional
// phrase (a multi-word adverbial) - main's ask; a case-marked noun phrase ends in its head noun's own case. Q2 a determiner,
// numeral or quantifier with a bare time / frequency noun carries no case - main's ask; a compound whose head carries possessive +
// case, or a time noun with its own case, stays in. Q3 the list reading's head (no accusative lead) is third-person: a first- or
// second-person head keeps main's ask.
test("CU-938 cut (TABLE READ 2010Z): a postpositional phrase, a bare time / frequency noun phrase and a first- or second-person list head keep main's ask", () => {
  asks([
    ['Tamam', 'Onay', 'Eski ekran görüntüleri silinmek üzere ve tarihe göre sıralanmak üzere ayrılır.'], // Q1
    ['Tamam', 'Onay', 'Eski ekran görüntüleri silinmek üzere, akşama kadar arşive taşınmak üzere ayrılır.'], // Q1
    ['Tamam', 'Onay', 'Eski ekran görüntüleri silinmek üzere, toplantıdan sonra arşivlenmek üzere ayrılır.'], // Q1
    ['Tamam', 'Onay', 'Eski ekran görüntüleri silinmek üzere ve her hafta yedeklenmek üzere ayrılır.'], // Q2
    ['Tamam', 'Onay', 'Eski ekran görüntüleri silinmek üzere, bu gece arşivlenmek üzere ayrılır.'], // Q2
    ['Tamam', 'Onay', 'Eski ekran görüntüleri silinmek üzere veya birkaç dakika sonra paylaşılmak üzere ayrılır.'], // Q2
    ['Tamam', 'Onay', 'Eski ekran görüntüleri silinmek üzere ve her hafta arşive taşınmak üzere ayrılır.'], // Q2
    ['Tamam', 'Onay', 'Eski ekran görüntüleri silinmek üzere ve arşivlenmek üzere ayırdık.'], // Q3
    ['Tamam', 'Onay', 'Eski ekran görüntüleri silinmek üzere ve arşivlenmek üzere ayırdınız.'], // Q3
  ])
})

test('CU-938 cut (TABLE READ 2010Z): a case-marked noun phrase with a genitive and an adjective, a compound with a time noun and a third-person head stay free', () => {
  free([
    ['Tamam', 'Onay', 'Eski ekran görüntüleri silinmek üzere ve ekibin ortak klasörüne taşınmak üzere ayrılır.'], // Q1 twin
    ['Tamam', 'Onay', 'Eski ekran görüntüleri silinmek üzere ve iki gün içinde arşivlenmek üzere ayrılır.'], // Q2 twin
    ['Tamam', 'Onay', 'Eski ekran görüntüleri silinmek üzere ve arşivlenmek üzere ayrıldı.'], // Q3 twin
  ])
})
