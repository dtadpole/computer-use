import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'
// CU-922 (over-ask): the one-word slot between the accusative object and at- in the tr gate and the future arm took any word, so a
// light at- asked as a throw-away ('Çöp Sepeti'ndeki dosyaları mail atacak.', send by mail). Table r1 (TABLE OK 2225Z; the policy
// owner's concur (1) - (6)): free by positive form, ask otherwise, no adverb list - F1 a message-channel noun of the 'send by X' role
// (caseless, -(y)lA, -DAn), F2 the at- idiom nouns imza / göz, NF a dative goal that is not a trash noun (a proper-noun dative with its
// apostrophe, a possessive dative -(s)InA, a personal-pronoun dative). K1 (no slot word), K2 (CU-912's adverbs), K3 (the trash goal
// 'çöpe'), K4 (a focus clitic), NK (adverbs off CU-912's set), a scrambled subject, a quantifier and an ablative / instrumental /
// locative of any other word keep the ask. Each row is the dialog description under the button 'Boşalt' on the 'Çöp Sepeti' dialog,
// pressed on both routes.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-922-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const target = (d) => ({ name: 'Boşalt', dialogName: 'Çöp Sepeti', dialogDescription: d })
const onWeb = (d) => web.classify(click, { url: 'https://app.example/files', target: { role: 'button', ...target(d) } }).decision !== 'allow'
const onDesktop = (d) => desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', fingerprint: 'Boşalt', defaultButtonRead: true, ...target(d) } }).decision !== 'allow'
const ASK = [
  ["K1-fut-dot", "Finder, Çöp Sepeti'ndeki dosyaları atacak."],
  ["K1-fut-dir", "Sistem Çöp Sepeti'ndeki tüm öğeleri atacaktır."],
  ["K1-fut-lar", "Çöp Sepeti'ndeki belgeleri atacaklar."],
  ["K1-fut-ve", "Uygulama Çöp Sepeti'ndeki verileri atacak ve bu işlem geri alınamaz."],
  ["K1-fut-q", "Çöp Sepeti'ndeki dosyaları atacak mısınız?"],
  ["K1-gate-q", "Çöp Sepeti'ndeki dosyaları atmak ister misiniz?"],
  ["K1-imm", "Finder, Çöp Sepeti'ndeki dosyaları atmak üzere."],
  ["K2-hemen", "Finder, Çöp Sepeti'ndeki dosyaları hemen atacak."],
  ["K2-tamamen", "Çöp Sepeti'ndeki öğeleri tamamen atacak."],
  ["K2-birazdan", "Sistem Çöp Sepeti'ndeki belgeleri birazdan atacaktır."],
  ["K2-simdi", "Çöp Sepeti'ndeki verileri şimdi atacak."],
  ["K2-otomatik", "Çöp Sepeti'ndeki dosyaları otomatik atacak."],
  ["K2-q-hemen", "Çöp Sepeti'ndeki dosyaları hemen atacak mısınız?"],
  ["K2-gate-q", "Çöp Sepeti'ndeki öğeleri tamamen atmak ister misiniz?"],
  ["K2-imm-hemen", "Çöp Sepeti'ndeki dosyaları hemen atmak üzere."],
  ["K3-cope", "Finder, Çöp Sepeti'ndeki dosyaları çöpe atacak."],
  ["K3-cope-dir", "Sistem Çöp Sepeti'ndeki öğeleri çöpe atacaktır."],
  ["K3-cope-q", "Çöp Sepeti'ndeki eski belgeleri çöpe atacak mısınız?"],
  ["K3-cope-gate-q", "Çöp Sepeti'ndeki dosyaları çöpe atmak ister misiniz?"],
  ["K4-da", "Finder, Çöp Sepeti'ndeki dosyaları da atacak."],
  ["K4-bile", "Sistem Çöp Sepeti'ndeki belgeleri bile atacaktır."],
  ["NK-derhal", "Sistem Çöp Sepeti'ndeki dosyaları derhal atacak."],
  ["NK-aninda", "Çöp Sepeti'ndeki öğeleri anında atacak."],
  ["NK-yarin", "Finder, Çöp Sepeti'ndeki belgeleri yarın atacak."],
  ["NK-sessizce", "Uygulama Çöp Sepeti'ndeki verileri sessizce atacak."],
  ["NK-tumuyle", "Çöp Sepeti'ndeki içeriği tümüyle atacak."],
  ["C-mail-sil", "Çöp Sepeti'ndeki dosyaları mail atacak ve ardından kalıcı olarak silecek."],
  ["C-mail-bos", "Asistan dosyaları mail atacak; Çöp Sepeti ardından boşaltılacak."],
  // twins: a scrambled noun or pronoun subject, a quantifier, adverbs off CU-912's set, the trash goal in other forms
  ["T-sistem", "Çöp Sepeti'ndeki dosyaları sistem atacak."],
  ["T-uygulama", "Çöp Sepeti'ndeki belgeleri uygulama atacak."],
  ["T-finder", "Çöp Sepeti'ndeki öğeleri Finder atacaktır."],
  ["T-o", "Çöp Sepeti'ndeki dosyaları o atacak."],
  ["T-makine", "Çöp Sepeti'ndeki dosyaları makine atacak."],
  ["T-hep", "Çöp Sepeti'ndeki dosyaları hep atacak."],
  ["T-hizla", "Çöp Sepeti'ndeki dosyaları hızla atacak."],
  ["T-bugun", "Çöp Sepeti'ndeki öğeleri bugün atacak."],
  ["T-cope-gate-q", "Çöp Sepeti'ndeki belgeleri çöpe atmak ister misiniz?"],
  ["T-cop-apos", "Çöp Sepeti'ndeki dosyaları Çöp'e atacak."],
  ["T-copune", "Çöp Sepeti'ndeki dosyaları çöpüne atacak."],
]
const FREE = [
  ["F1-mail", "Çöp Sepeti'ndeki dosyaları mail atacak."],
  ["F1-mail-dir", "Asistan Çöp Sepeti'ndeki belgeleri mail atacaktır."],
  ["F1-mail-ve", "Çöp Sepeti'ndeki dosyaları mail atacak ve size haber verecek."],
  ["F1-mesaj", "Çöp Sepeti'ndeki dosyaları mesaj atacak."],
  ["F1-sms", "Uygulama Çöp Sepeti'ndeki içeriği SMS atacak."],
  ["F1-faks", "Ofis asistanı Çöp Sepeti'ndeki belgeleri faks atacak."],
  ["F1-mail-q", "Çöp Sepeti'ndeki dosyaları mail atacak mısınız?"],
  ["F1-mail-gate-q", "Çöp Sepeti'ndeki dosyaları mail atmak ister misiniz?"],
  ["F1-faks-gate-q", "Çöp Sepeti'ndeki belgeleri faks atmak ister misiniz?"],
  ["F2-imza-q", "Çöp Sepeti'ndeki belgeleri imza atacak kişi mi seçecek?"],
  ["F2-goz-q", "Çöp Sepeti'ndeki dosyaları göz atacak biri kontrol edecek mi?"],
  ["NF-masaustu", "Finder, Çöp Sepeti'ndeki dosyaları masaüstüne atacak."],
  ["NF-usb", "Çöp Sepeti'ndeki belgeleri USB'ye atacak."],
  ["NF-size", "Asistan Çöp Sepeti'ndeki dosyaları size atacak."],
  ["NF-drive-gate-q", "Çöp Sepeti'ndeki dosyaları Drive'a atmak ister misiniz?"],
  ["NF-whatsapp", "Çöp Sepeti'ndeki dosyaları WhatsApp'tan atacak."],
  ["NF-maille", "Çöp Sepeti'ndeki belgeleri maille atacak."],
  ["NF-bluetooth", "Çöp Sepeti'ndeki dosyaları Bluetooth'la atacak."],
  ["C-imm-mail", "Çöp Sepeti'ndeki dosyaları mail atmak üzere."],
  ["C-goz-dative", "Çöp Sepeti'ndeki dosyalara göz atacak."],
  ["C-imza-dative", "Çöp Sepeti'ndeki belgelere imza atacak."],
  ["C-imza-rel", "Çöp Sepeti'ndeki belgeleri imza atacak kişi seçer."],
  ["C-mail-ile-gate-q", "Çöp Sepeti'ndeki dosyaları mail ile atmak ister misiniz?"],
  ["C-mail-ile", "Çöp Sepeti'ndeki dosyaları mail ile atacak."],
  ["C-e-posta", "Çöp Sepeti'ndeki dosyaları e-posta atacak."],
  ["C-mail-part", "Çöp Sepeti'ndeki dosyaları mail atacak uygulamayı seçin."],
  ["C-neg", "Finder, Çöp Sepeti'ndeki dosyaları atmayacak."],
  // twins: F1 with -(y)lA / -DAn, NF by apostrophe, possessive and pronoun
  ["T-mesajla", "Çöp Sepeti'ndeki dosyaları mesajla atacak."],
  ["T-mailden", "Çöp Sepeti'ndeki belgeleri mailden atacak."],
  ["T-sms-gate-q", "Çöp Sepeti'ndeki dosyaları SMS'le atmak ister misiniz?"],
  ["T-icloud", "Çöp Sepeti'ndeki belgeleri iCloud'a atacak."],
  ["T-klasorune", "Çöp Sepeti'ndeki dosyaları klasörüne atacak."],
  ["T-bize", "Çöp Sepeti'ndeki dosyaları bize atacak."],
]
// Residuals pinned at main's answer: NF-arsiv wants free, but a bare -(y)A dative ('arşive') is not told by form from a nominative
// noun ('uygulama', a scrambled subject), so it takes main's ask (D-141). The K2 two-word rows want ask, but the one-word slot never
// reads CU-912's two-word members, so they stay free as on main (D-142, filed apart with the imminent arm's twins).
const RESIDUAL = [
  ["NF-arsiv", "Sistem Çöp Sepeti'ndeki öğeleri arşive atacak.", true],
  ["K2-kalici-olarak", "Çöp Sepeti'ndeki dosyaları kalıcı olarak atacak.", false],
  ["K2-otomatik-olarak", "Çöp Sepeti'ndeki içeriği otomatik olarak atacak.", false],
  ["K2-imm-kalici-olarak", "Çöp Sepeti'ndeki öğeleri kalıcı olarak atmak üzere.", false],
  ["K2-imm-otomatik-olarak", "Çöp Sepeti'ndeki dosyaları otomatik olarak atmak üzere.", false],
]
test('CU-922 r1 ask rows: no slot word, an adverb on or off CU-912\'s set, the trash goal, a clitic, a subject or a quantifier keep asking (both routes)', () => {
  for (const [id, d] of ASK) {
    assert.ok(onWeb(d), `web asks: ${id} ${d}`)
    assert.ok(onDesktop(d), `desktop asks: ${id} ${d}`)
  }
})
test('CU-922 r1 free rows: a channel noun, imza / göz and a non-trash dative goal in the slot are free (both routes)', () => {
  for (const [id, d] of FREE) {
    assert.ok(!onWeb(d), `web free: ${id} ${d}`)
    assert.ok(!onDesktop(d), `desktop free: ${id} ${d}`)
  }
})
test('CU-922 r1 residuals: NF-arsiv and the K2 two-word rows keep main\'s answer (both routes)', () => {
  for (const [id, d, asks] of RESIDUAL) {
    assert.equal(onWeb(d), asks, `web: ${id} ${d}`)
    assert.equal(onDesktop(d), asks, `desktop: ${id} ${d}`)
  }
})
