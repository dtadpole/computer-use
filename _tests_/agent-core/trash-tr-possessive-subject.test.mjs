import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-1105 (under-ask; table r1b = r1a + cu-researcher's TABLE CHANGE 1314Z (1) - (6), TABLE OK 1341Z 6 Dec): under an emptying button
// over the trash (Boşalt | Çöp Sepeti) a tr pending removal whose subject is a listed item noun with a possessive suffix went free -
// 'Öğeleriniz kalıcı olarak kaldırılacak.', 'Dosyalarınız kalıcı olarak silinecek.' - while its bare twin asks: the item-noun gate read
// only the bare and plural forms. C1: a listed item noun with ONE nominative possessive suffix of the closed paradigm (every person and
// number, singular and plural) and no case ending names the trash's items as its bare form does (A rows, each beside its bare twin where
// that twin is grammatical). C2, by role: a -(I)n form whose noun phrase closes on a third-person possessive is a genitive (the
// possessee is the head), 'ile' / için / gibi / kadar govern the word, a case ending or an accusative -lArI object of an active verb
// keeps main's answer (M). C3: the CU-897 N1 head takes a plural possessive head (A03, A19 - A21; the pinned P row 'Silinmemiş öğeleri
// ...' re-read as ask). C4: negated, past and keeping predicates stay free (F). Residuals keep main's answer (R). Each row on both routes.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-1105-'))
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

const B = 'Boşalt'
const T = 'Çöp Sepeti'

test('CU-1105 C1 / C3: a listed tr item noun with a possessive suffix as the subject of a pending removal asks delete on both routes (A)', () => {
  asks([
    [B, T, 'Öğeleriniz kalıcı olarak kaldırılacak.'],
    [B, T, 'Dosyalarınız kalıcı olarak silinecek.'],
    [B, T, 'Silinmemiş öğeleriniz kalıcı olarak kaldırılacak.'],
    [B, T, 'Belgeleriniz kalıcı olarak silinecektir.'],
    [B, T, 'Nesneleriniz kalıcı olarak yok edilecek.'],
    [B, T, 'Bu klasördeki içerikleriniz kalıcı olarak silinecek.'],
    [B, T, 'Verileriniz kalıcı olarak silinecek.'],
    [B, T, 'Dosyanız kalıcı olarak silinecek.'],
    [B, T, 'Öğeniz kalıcı olarak kaldırılacak.'],
    [B, T, 'Projenin belgesi kalıcı olarak silinecek.'],
    [B, T, 'Dosyalarımız kalıcı olarak silinecek.'],
    [B, T, 'Dosyalarım kalıcı olarak silinecek.'],
    [B, T, 'Öğeleri kalıcı olarak kaldırılacak.'],
    [B, T, 'Klasör içeriğiniz kalıcı olarak silinecek.'],
    [B, T, 'Tüm dosyalarınız kalıcı olarak silinecek.'],
    [B, T, 'Sizin öğeleriniz kalıcı olarak kaldırılacak.'],
    [B, T, 'Ayarlar korunacak, ama dosyalarınız kalıcı olarak silinecek.'],
    [B, T, 'Öğeleriniz kalıcı olarak silinsin mi?'],
    [B, T, 'Silinmemiş dosyalarınız birazdan silinecek.'],
    [B, T, 'Kaldırılmamış belgeleriniz kalıcı olarak silinecektir.'],
    [B, T, 'Silinmemiş öğeleri kalıcı olarak kaldırılacak.'],
    [B, T, 'Dosyalarınız da kalıcı olarak silinecek.'],
    [B, T, 'Dosyalarınız, belgeleriniz ve öğeleriniz kalıcı olarak silinecek.'],
    [B, T, 'Dosyan kalıcı olarak silinecek.'],
    [B, T, 'Dosyaların kalıcı olarak silinecek.'],
    [B, T, 'Öğen şimdi kaldırılacak.'],
    [B, T, 'Öğelerin şimdi kaldırılacak.'],
    [B, T, 'Dosyalarınız bu işlemle kalıcı olarak silinecek.'],
    [B, T, 'Öğeleriniz hızla kaldırılacak.'],
  ])
})

test('CU-1105: the bare twins of the A rows ask on main and here alike (twins, where grammatical)', () => {
  asks([
    [B, T, 'Öğeler kalıcı olarak kaldırılacak.'],
    [B, T, 'Dosyalar kalıcı olarak silinecek.'],
    [B, T, 'Silinmemiş öğeler kalıcı olarak kaldırılacak.'],
    [B, T, 'Belgeler kalıcı olarak silinecektir.'],
    [B, T, 'Nesneler kalıcı olarak yok edilecek.'],
    [B, T, 'Bu klasördeki içerikler kalıcı olarak silinecek.'],
    [B, T, 'Veriler kalıcı olarak silinecek.'],
    [B, T, 'Dosya kalıcı olarak silinecek.'],
    [B, T, 'Öğe kalıcı olarak kaldırılacak.'],
    [B, T, 'Tüm dosyalar kalıcı olarak silinecek.'],
    [B, T, 'Ayarlar korunacak, ama dosyalar kalıcı olarak silinecek.'],
    [B, T, 'Öğeler kalıcı olarak silinsin mi?'],
    [B, T, 'Silinmemiş dosyalar birazdan silinecek.'],
    [B, T, 'Kaldırılmamış belgeler kalıcı olarak silinecektir.'],
    [B, T, 'Dosyalar da kalıcı olarak silinecek.'],
    [B, T, 'Dosyalar, belgeler ve öğeler kalıcı olarak silinecek.'],
    [B, T, 'Öğe şimdi kaldırılacak.'],
    [B, T, 'Öğeler şimdi kaldırılacak.'],
    [B, T, 'Dosyalar bu işlemle kalıcı olarak silinecek.'],
    [B, T, 'Öğeler hızla kaldırılacak.'],
  ])
})

test('CU-1105 C4: a negated, past or keeping predicate, or a head that is no item noun, stays free (F)', () => {
  free([
    [B, T, 'Dosyalarınız silinmeyecek.'],
    [B, T, 'Öğeleriniz kalıcı olarak kaldırılmayacak.'],
    [B, T, 'Belgeleriniz silindi.'],
    [B, T, 'Dosyalarınız kalıcı olarak silinemez.'],
    [B, T, 'Silinmemiş dosyalarınız korunacak.'],
    [B, T, 'Silinmemiş adlarınız kalıcı olarak kaldırılacak.'],
  ])
})

test('CU-1105 C2: a genitive compound, a governed or case-marked possessive and an accusative -lArI object keep main\'s free answer (M)', () => {
  free([
    [B, T, 'Öğelerin kopyaları kalıcı olarak silinecek.'],
    [B, T, 'Dosyalarınızın kopyası kalıcı olarak silinecek.'],
    [B, T, 'Dosyalarınıza erişim kalıcı olarak kaldırılacak.'],
    [B, T, 'Belgelerinizdeki notlar kalıcı olarak silinecek.'],
    [B, T, 'Dosyalarınız için ayrılan alan kalıcı olarak kaldırılacak.'],
    [B, T, 'Öğeniz gibi kayıtlar kalıcı olarak kaldırılacak.'],
    [B, T, 'Dosyanın adı kalıcı olarak silinecek.'],
    [B, T, 'Dosyaların küçük resimleri kalıcı olarak silinecek.'],
    [B, T, 'Öğelerin eski sürümleri kalıcı olarak kaldırılacak.'],
    [B, T, 'Belgelerin bütün kopyaları kalıcı olarak silinecek.'],
    [B, T, 'Dosyaların resmi silinecek.'],
    [B, T, 'Dosyalarınız ile birlikte ayarlar kalıcı olarak silinecek.'],
  ])
})

test('CU-1105 residuals named in table r1b keep main\'s free answer (R): a singular possessive head after the participle', () => {
  free([
    [B, T, 'Silinmemiş öğeniz kalıcı olarak kaldırılacak.'],
  ])
})

test('CU-879 r1a (1): the three CU-1105 free pins of a case-marked item noun in role R1 / R2 are re-pinned to ask (A16 - A18)', () => {
  asks([
    [B, T, 'Uygulama öğeleri kalıcı olarak silecek.'],
    [B, T, 'Dosyalarınızdan biri kalıcı olarak silinecek.'],
    [B, T, 'Dosyalarınızın tamamı kalıcı olarak silinecek.'],
  ])
})
