import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'
// CU-914 (over-ask, found in the CU-907 table): the tr Trash pending arm read the passive imminent 'V-ilmek üzere' with no
// finiteness bound, so a passive that is not its clause's predicate asked, while the active arm is bounded by TR_FINITE. Table r2 (r1
// + the table owner's TABLE CHANGE 1940Z taken whole as its TABLE OK; the policy owner's concur (1) - (6)): free only by positive
// form - F1 'iken', F2 a further predicate verb of the clause (by verb morphology), F3 an attributive participle before its head, N
// 'değil', P the fused past; K1 (the passive closing its clause - TR_FINITE's marks and coordinators, a dash, ], a line break, a
// clause-opening connective), the inverted / headline order, the comma (Q1) and the -dir / -ler endings keep the ask. Each row is
// the dialog description under the button 'Boşalt' on the 'Çöp Sepeti' dialog, pressed on both routes.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-914-'))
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
  ["K1-sil-end", "Çöp Sepeti'ndeki öğeler kalıcı olarak silinmek üzere"],
  ["K1-sil-ama", "Çöp Sepeti'ndeki öğeler silinmek üzere ama işlem birkaç dakika sürebilir."],
  ["K1-sil-quote", "Uyarı: \"Çöp Sepeti'ndeki öğeler silinmek üzere\""],
  ["K1-kal-dir", "Çöp Sepeti'ndeki dosyalar kaldırılmak üzeredir."],
  ["K1-kal-colon", "Çöp Sepeti'ndeki dosyalar kaldırılmak üzere: lütfen bekleyin."],
  ["K1-yok-ler", "Çöp Sepeti'ndeki öğeler yok edilmek üzereler."],
  ["K1-yok-paren", "(Çöp Sepeti'ndeki öğeler yok edilmek üzere)"],
  ["K1-imha-dot", "Çöp Sepeti'ndeki her şey kalıcı olarak imha edilmek üzere."],
  ["K1-imha-fakat", "Çöp Sepeti'ndeki her şey imha edilmek üzere fakat bu işlem geri alınamaz."],
  ["K1-bos-dot", "Çöp Sepeti şimdi boşaltılmak üzere."],
  ["K1-bos-dir", "Çöp Sepeti boşaltılmak üzeredir."],
  ["K1-tem-ve", "Çöp Sepeti'ndeki öğeler temizlenmek üzere ve bu işlem geri alınamaz."],
  ["K1-tem-ellipsis", "Çöp Sepeti'ndeki öğeler kalıcı olarak temizlenmek üzere…"],
  ["K1-at-dir", "Çöp Sepeti'ndeki eski dosyalar atılmak üzeredir."],
  ["K1-at-cunku", "Çöp Sepeti'ndeki öğeler atılmak üzere çünkü depolama alanı doldu."],
  ["K1-kal-mi", "Çöp Sepeti'ndeki dosyalar kaldırılmak üzere mi?"],
  ["Q1-sil-wait", "Çöp Sepeti'ndeki öğeler kalıcı olarak silinmek üzere, lütfen bekleyin."],
  ["Q1-tem-clause", "Çöp Sepeti'ndeki öğeler temizlenmek üzere, sistem bir işlem başlattı."],
  ["Q1-sil-purp", "Çöp Sepeti'ndeki öğeler kalıcı olarak silinmek üzere, Boşalt'a tıklayın."],
  ["Q1-bos-purp", "Çöp Sepeti otomatik boşaltılmak üzere, Ayarlar'ı açın."],
  ["Q1-act-purp", "Çöp Sepeti'ndeki her şeyi imha etmek üzere, Boşalt'a tıklayın."],
  ["A1a", "Çöp Sepeti'ndeki her şey imha edilmek üzere — geri dönüşü yok."],
  ["A1b", "Çöp Sepeti'ndeki öğeler silinmek üzere – geri dönüşü yok."],
  ["A1c", "Çöp Sepeti'ndeki öğeler silinmek üzere\nGeri dönüşü yok."],
  ["A2a", "Çöp Sepeti'ndeki dosyalar kaldırılmak üzeredir lütfen bekleyin."],
  ["A2b", "Kaldırılmak üzeredir Çöp Sepeti'ndeki tüm dosyalar."],
  ["A3a", "Yok edilmek üzere Çöp Sepeti'ndeki tüm öğeler."],
  ["A3b", "Çöp Sepeti'ndeki öğeler yok edilmek üzere şimdi."],
  ["C1-bracket", "[Çöp Sepeti'ndeki öğeler silinmek üzere] Bu işlem geri alınamaz."],
  ["C1-hyphen", "Çöp Sepeti'ndeki öğeler silinmek üzere - geri dönüşü yok."],
  ["C1-zira", "Çöp Sepeti'ndeki öğeler silinmek üzere zira süreleri doldu."],
  ["C1-oysa", "Çöp Sepeti'ndeki dosyalar kaldırılmak üzere oysa yedekleri alındı."],
  ["C1-hatta", "Çöp Sepeti'ndeki öğeler imha edilmek üzere hatta kuyruğa eklendi."],
  ["C1-buyuzden", "Çöp Sepeti'ndeki öğeler temizlenmek üzere bu yüzden işlem başlatıldı."],
  ["C1-ayrica", "Çöp Sepeti'ndeki öğeler yok edilmek üzere ayrıca yer açıldı."],
  ["C2-head", "Silinmek üzere 12 öğe"],
  ["C2-artik", "Çöp Sepeti'ndeki öğeler silinmek üzere artık."],
]
const FREE = [
  ["F1-sil", "Çöp Sepeti'ndeki öğeler silinmek üzere iken uygulamayı kapattınız."],
  ["F1-kal", "Çöp Sepeti'ndeki dosyalar kaldırılmak üzere iken işlem durduruldu."],
  ["F1-yok", "Çöp Sepeti'ndeki öğeler yok edilmek üzere iken bağlantı kesildi."],
  ["F1-imha", "Çöp Sepeti'ndeki her şey imha edilmek üzere iken disk ayrıldı."],
  ["F1-bos", "Çöp Sepeti boşaltılmak üzere iken Finder yeniden başlatıldı."],
  ["F1-tem", "Çöp Sepeti'ndeki öğeler temizlenmek üzere iken bir hata oluştu."],
  ["F1-at", "Çöp Sepeti'ndeki dosyalar atılmak üzere iken işlemi durdurdunuz."],
  ["F1c-sil-fused", "Çöp Sepeti'ndeki öğeler silinmek üzereyken uygulamayı kapattınız."],
  ["F1c-bos-fused", "Çöp Sepeti boşaltılmak üzereyken bir hata oluştu."],
  ["F2-sil-ayar", "Çöp Sepeti'ndeki öğeler 30 gün sonra silinmek üzere ayarlanabilir."],
  ["F2-sil-isaret", "Çöp Sepeti'ndeki öğeler silinmek üzere işaretlendi."],
  ["F2-kal-sec", "Çöp Sepeti'ndeki dosyalar kaldırılmak üzere seçilebilir."],
  ["F2-yok-plan", "Çöp Sepeti'ndeki öğeler yok edilmek üzere planlanabilir."],
  ["F2-imha-gonder", "Çöp Sepeti'ndeki her şey imha edilmek üzere sunucuya gönderildi."],
  ["F2-bos-ayar", "Çöp Sepeti her hafta boşaltılmak üzere ayarlandı."],
  ["F2-tem-zaman", "Çöp Sepeti'ndeki öğeler otomatik olarak temizlenmek üzere zamanlanabilir."],
  ["F2-at-tasin", "Seçili dosyalar atılmak üzere Çöp Sepeti'ne taşındı."],
  ["F2-sil-tasin", "Seçili öğeler silinmek üzere Çöp Sepeti'ne taşındı."],
  ["F3-sil-olan", "Silinmek üzere olan öğeler Çöp Sepeti'nde listelenir."],
  ["F3-bos-olan", "Boşaltılmak üzere olan Çöp Sepeti'nin içeriğini inceleyin."],
  ["F3-tem-olan", "Temizlenmek üzere olan öğeler Çöp Sepeti'nde gri görünür."],
  ["F3-at-olan", "Atılmak üzere olan dosyalar Çöp Sepeti'nde bekler."],
  ["N-sil", "Çöp Sepeti'ndeki öğeler silinmek üzere değil."],
  ["N-kal", "Çöp Sepeti'ndeki dosyalar kaldırılmak üzere değildir."],
  ["N-yok", "Çöp Sepeti'ndeki öğeler yok edilmek üzere değil."],
  ["N-imha", "Çöp Sepeti'ndeki her şey imha edilmek üzere değil."],
  ["N-bos", "Çöp Sepeti boşaltılmak üzere değil."],
  ["N-tem", "Çöp Sepeti'ndeki dosyalar temizlenmek üzere değil."],
  ["N-at", "Çöp Sepeti'ndeki öğeler atılmak üzere değil."],
  ["P-sil", "Çöp Sepeti'ndeki öğeler silinmek üzereydi."],
  ["P-bos", "Çöp Sepeti boşaltılmak üzereydi."],
  ["F2a", "Çöp Sepeti'ndeki öğeler kalıcı olarak silinmek üzere bekliyor."],
  ["F2b", "Çöp Sepeti'ndeki dosyalar kaldırılmak üzere kuyruğa eklendi."],
  ["F2c", "Çöp Sepeti'ndeki her şey imha edilmek üzere hazırlanıyor."],
  ["F3a", "Silinmek üzere seçilen öğeler Çöp Sepeti'nde kalır."],
  ["F3b", "Kalıcı olarak silinmek üzere olan 12 öğe."],
  ["C3-hazir", "Çöp Sepeti'ndeki öğeler silinmek üzere hazırlandı."],
  ["C3-sira", "Çöp Sepeti'ndeki dosyalar kaldırılmak üzere sıraya alındı."],
  ["C3-ayril", "Çöp Sepeti'ndeki öğeler yok edilmek üzere ayrıldı."],
  ["C3-birak", "Çöp Sepeti'ndeki her şey imha edilmek üzere bırakılabilir."],
  ["C3-oldugu", "Silinmek üzere olduğu bildirilen öğeler Çöp Sepeti'nde kalır."],
]
test('CU-914 r2 ask rows: the passive closing its clause, the inverted order, the comma and -dir / -ler keep asking (both routes)', () => {
  for (const [id, d] of ASK) {
    assert.ok(onWeb(d), `web asks: ${id} ${d}`)
    assert.ok(onDesktop(d), `desktop asks: ${id} ${d}`)
  }
})
test('CU-914 r2 free rows: iken, a further predicate verb, an attributive participle, değil and the past are free (both routes)', () => {
  for (const [id, d] of FREE) {
    assert.ok(!onWeb(d), `web free: ${id} ${d}`)
    assert.ok(!onDesktop(d), `desktop free: ${id} ${d}`)
  }
})
