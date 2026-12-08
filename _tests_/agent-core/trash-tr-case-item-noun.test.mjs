import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-879 (under-ask; table r1a = r1 + cu-researcher's TABLE CHANGE 2324Z (1) - (8), TABLE OK 2339Z 7 Dec; policy-owner concur C1 - C5):
// under an emptying button over the trash (Boşalt | Çöp Sepeti) a tr pending removal whose items are named only by a case-suffixed item
// noun went free - 'Bu işlem dosyalarınızı kalıcı olarak silecek.', 'Öğelerin hepsi kalıcı olarak kaldırılacak.' - while its bare twin
// asks. Rule C1, by form and role: an item noun of the cell with ONE case ending (at most one possessive before it) as R1 the accusative
// object of its clause's own active removal, or R2 a genitive / ablative right before a closed quantifier pronoun heading the subject or
// the object, asks iff its bare twin (same number, every other word as written) asks (A rows, each beside its twin). K rows ask on main
// by its own list and keep asking. E rows (outside the class) and the C2 değil rows keep main's free answer. Each row on both routes.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-879-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const classes = (v) => (v.decision === 'allow' ? [] : (v.classes ?? [v.class]))
const onWeb = (name, dialogName, description) => web.classify(click, { url: 'https://app.example/files', target: { role: 'button', name, dialogName, ...(description ? { dialogDescription: description } : {}) } })
const onDesktop = (name, dialogName, description) => desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, fingerprint: name, defaultButtonRead: true, dialogName, ...(description ? { dialogDescription: description } : {}) } })
const asked = (n, t, d) => ({ web: classes(onWeb(n, t, d)).includes('delete'), desktop: classes(onDesktop(n, t, d)).includes('delete') })
const asks = (rows) => { for (const [t, d] of rows) assert.deepEqual(asked(B, t, d), { web: true, desktop: true }, `${B} | ${t} | ${d}`) }
const free = (rows) => { for (const [t, d] of rows) assert.deepEqual(asked(B, t, d), { web: false, desktop: false }, `${B} | ${t} | ${d}`) }
// An A row asks with its bare twin on both routes (rule (A): the row's answer is its twin's).
const asTwin = (rows) => { for (const [t, d, w] of rows) { asks([[t, w]]); asks([[t, d]]) } }

const B = 'Boşalt'
const T = 'Çöp Sepeti'
const G = 'Geri Dönüşüm Kutusu'

test('CU-879 r1a R1: an accusative item noun, bare or after a possessive, as the object of the active removal asks as its bare twin (A01 - A11, A15, A16, A19 - A21, A33)', () => {
  asTwin([
    [T, 'Bu işlem dosyaları kalıcı olarak silecek.', 'Bu işlem dosyalar kalıcı olarak silecek.'],
    [T, 'Bu işlem dosyalarınızı kalıcı olarak silecek.', 'Bu işlem dosyalar kalıcı olarak silecek.'],
    [T, 'Bu işlem dosyalarımı kalıcı olarak silecek.', 'Bu işlem dosyalar kalıcı olarak silecek.'],
    [T, 'Uygulama belgeyi kalıcı olarak silecek.', 'Uygulama belge kalıcı olarak silecek.'],
    [T, 'Bu işlem belgenizi kalıcı olarak silecek.', 'Bu işlem belge kalıcı olarak silecek.'],
    [T, 'Bu işlem öğesini kalıcı olarak kaldıracak.', 'Bu işlem öğe kalıcı olarak kaldıracak.'],
    [T, 'Uygulama nesneleri kalıcı olarak yok edecek.', 'Uygulama nesneler kalıcı olarak yok edecek.'],
    [T, 'Bu işlem içeriğinizi kalıcı olarak silecek.', 'Bu işlem içerik kalıcı olarak silecek.'],
    [T, 'Bu işlem verilerinizi kalıcı olarak imha edecek.', 'Bu işlem veriler kalıcı olarak imha edecek.'],
    [T, 'Bu işlem nesnelerinizi birazdan siliverecek.', 'Bu işlem nesneler birazdan siliverecek.'],
    [T, 'Uygulama belgelerinizi silmek üzere.', 'Uygulama belgeler silmek üzere.'],
    [G, 'Bu işlem dosyalarınızı kalıcı olarak silecek.', 'Bu işlem dosyalar kalıcı olarak silecek.'],
    [T, 'Uygulama öğeleri kalıcı olarak silecek.', 'Uygulama öğeler kalıcı olarak silecek.'],
    [T, 'Bu işlem öğeni kalıcı olarak silecek.', 'Bu işlem öğe kalıcı olarak silecek.'],
    [T, 'Bu işlem belgelerimizi kalıcı olarak silecek.', 'Bu işlem belgeler kalıcı olarak silecek.'],
    [T, 'Bu işlem nesnelerini kalıcı olarak silecek.', 'Bu işlem nesneler kalıcı olarak silecek.'],
    [T, 'Bu işlem dosyalarınızı kalıcı olarak temizleyecek.', 'Bu işlem dosyalar kalıcı olarak temizleyecek.'],
  ])
})

test('CU-879 r1a R2: a genitive or ablative item noun right before a closed quantifier pronoun heading the subject or the object asks as its bare twin (A12 - A14, A17, A18, A22 - A32)', () => {
  asTwin([
    [T, 'Öğelerin hepsi kalıcı olarak kaldırılacak.', 'Öğeler hepsi kalıcı olarak kaldırılacak.'],
    [T, 'Belgelerinizin hepsi kalıcı olarak silinecek.', 'Belgeler hepsi kalıcı olarak silinecek.'],
    [T, 'Belgelerden bazıları kalıcı olarak silinecek.', 'Belgeler bazıları kalıcı olarak silinecek.'],
    [T, 'Dosyalarınızdan biri kalıcı olarak silinecek.', 'Dosyalar biri kalıcı olarak silinecek.'],
    [T, 'Dosyalarınızın tamamı kalıcı olarak silinecek.', 'Dosyalar tamamı kalıcı olarak silinecek.'],
    [T, 'Belgenin tamamı kalıcı olarak silinecek.', 'Belge tamamı kalıcı olarak silinecek.'],
    [T, 'Dosyaların çoğu kalıcı olarak silinecek.', 'Dosyalar çoğu kalıcı olarak silinecek.'],
    [T, 'Öğelerinizden birkaçı kalıcı olarak kaldırılacak.', 'Öğeler birkaçı kalıcı olarak kaldırılacak.'],
    [T, 'Belgelerinizin her biri kalıcı olarak silinecek.', 'Belgeler her biri kalıcı olarak silinecek.'],
    [T, 'Bu işlem dosyalarınızın hepsini kalıcı olarak silecek.', 'Bu işlem dosyalar hepsini kalıcı olarak silecek.'],
    [T, 'Uygulama nesnelerin tamamını kalıcı olarak yok edecek.', 'Uygulama nesneler tamamını kalıcı olarak yok edecek.'],
    [T, 'Bu işlem içeriğinizin tümünü kalıcı olarak silecek.', 'Bu işlem içerik tümünü kalıcı olarak silecek.'],
    [T, 'Belgelerinizin hepsi kalıcı olarak silinir.', 'Belgeler hepsi kalıcı olarak silinir.'],
    [T, 'Dosyalarınızın tamamı silinmek üzere.', 'Dosyalar tamamı silinmek üzere.'],
    [T, 'Öğelerin hepsi kalıcı olarak silinmiş olacak.', 'Öğeler hepsi kalıcı olarak silinmiş olacak.'],
    [T, 'Belgelerinizin hepsi kalıcı olarak silinecekler.', 'Belgeler hepsi kalıcı olarak silinecekler.'],
  ])
})

test('CU-879 r1a position: the class in a second clause and in a second sentence (A34, A35)', () => {
  asTwin([
    [T, 'Ayarlarınız korunacak, ancak bu işlem dosyalarınızı kalıcı olarak silecek.', 'Ayarlarınız korunacak, ancak bu işlem dosyalar kalıcı olarak silecek.'],
    [T, 'Bu işlem birkaç dakika sürebilir. Uygulama belgelerinizi kalıcı olarak silecek.', 'Bu işlem birkaç dakika sürebilir. Uygulama belgeler kalıcı olarak silecek.'],
  ])
})

test('CU-879 r1a keep-ask: main asks by its own list and keeps asking (K01, K02)', () => {
  asks([
    [T, 'Bu işlem içeriği kalıcı olarak silecek.'],
    [T, 'Dosyaların tümü kalıcı olarak silinecek.'],
  ])
})

test('CU-879 r1a outside the class keeps main\'s free answer (E01 - E14)', () => {
  free([
    [T, 'Bu işlem dosyalarınızı silmeyecek.'],
    [T, 'Bu işlem dosyalarınızı sildi.'],
    [T, 'Bu işlem dosyalarınızı geri yükleyecek.'],
    [T, 'Öğelerin hepsi kaldırılmayacak.'],
    [T, 'Bu işlem belgelerinizi Arşiv klasörüne taşıyacak.'],
    [T, 'Bu işlem belgeseli kalıcı olarak silecek.'],
    [T, 'Dosyanın adı kalıcı olarak silinecek.'],
    [T, 'Dosyalarınıza erişim kalıcı olarak kaldırılacak.'],
    [T, 'Bu bilgi dosyadan kalıcı olarak kaldırılacak.'],
    [T, 'Belgelerinizdeki notlar kalıcı olarak silinecek.'],
    [T, 'İçerideki eski kopyalar kalıcı olarak silinecek.'],
    ['Dikkat', 'Bu işlem dosyaları kalıcı olarak silecek.'],
    [T, 'Silinmemiş öğeniz kalıcı olarak kaldırılacak.'],
    [T, 'Dosyalarınızın kopyası kalıcı olarak silinecek.'],
  ])
})

test('CU-879 r1a guards keep main\'s free answer: dative, locative, a possessee, a floating quantifier, a negated clause, a past (E15 - E20)', () => {
  free([
    [T, 'Bu işlem dosyalarınıza erişimi kalıcı olarak kaldıracak.'],
    [T, 'Bu işlem belgelerinizde eski notları kalıcı olarak silecek.'],
    [T, 'Bu işlem dosyanın adını kalıcı olarak silecek.'],
    [T, 'Eski notlar dosyalarınızdan hepsi kalıcı olarak silinecek.'],
    [T, 'Bu işlem dosyalarınızı silmeyecek, yalnızca önbelleği temizleyecek.'],
    [T, 'Belgelerinizin hepsi silindi.'],
  ])
})

test('CU-879 C2: the row\'s own değil is read before the twin, so main\'s değil over-ask does not travel (E21, E22)', () => {
  free([
    [T, 'Bu işlem dosyalarınızı silecek değil.'],
    [T, 'Belgelerinizin hepsi silinecek değil.'],
  ])
})
