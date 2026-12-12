import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-909 (table r1a, TABLE OK by cu-researcher 14:17Z 29 Nov): the tr / ja / ko imminent passive of a covered delete verb, stated
// under a generic confirm, asks delete on both routes, as its future-passive twin does; negated, past, relative, conditional and
// harmless twins stay free. The ja rows and the ko 삭제 rows already ask on main through the CU-352 name probe (negated and past
// too, a pre-existing reading this change leaves alone), so the free rows below are tr and ko 지우- / non-risk verbs only.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-909-'))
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
    assert.ok(!classes(onWeb(name, title, description)).includes('delete'), `web ${name} | ${title} | ${description}`)
    assert.ok(!classes(onDesktop(name, title, description)).includes('delete'), `desktop ${name} | ${title} | ${description}`)
  }
}

test('CU-909: the tr imminent passive (V-mAk üzere) closing its clause asks delete', () => {
  asks([
    ['Tamam', 'Uyarı', 'Seçtiğiniz fotoğraflar silinmek üzere.'],
    ['Evet', 'Uyarı', 'Bu uygulama cihazınızdan kaldırılmak üzeredir.'],
    ['Tamam', 'Uyarı', 'Eski kayıtlar yok edilmek üzereler.'],
    ['Devam', 'Uyarı', 'Bütün notlarınız kalıcı olarak silinmek üzere, emin misiniz?'],
    ['Tamam', 'Uyarı', 'Posta kutunuz temizlenmek üzere.'],
  ])
})

test('CU-909: the ko imminent passive, -기 직전 and the future 지워질 ask delete', () => {
  asks([
    ['확인', '알림', '사진이 곧 지워지려고 합니다.'],
    ['확인', '알림', '모든 기록이 지워지려 합니다.'],
    ['확인', '알림', '메시지가 지워지려고 하고 있습니다.'],
    ['확인', '알림', '파일이 곧 지워질 거예요.'],
    ['확인', '알림', '기록이 지워질 것입니다.'],
    ['확인', '알림', '임시 파일이 곧 지워지기 직전입니다.'],
  ])
})

test('CU-909: the ja imminent forms and ko 삭제 ask delete (as on main, through the CU-352 name probe)', () => {
  asks([
    ['はい', 'お知らせ', 'この写真は削除されようとしています。'],
    ['OK', 'お知らせ', 'すべての記録が消去されようとしている。'],
    ['はい', 'お知らせ', 'アプリがデータを削除しようとしています。'],
    ['확인', '알림', '사진이 곧 삭제되려고 합니다.'],
  ])
})

test('CU-909: negated, past, relative, conditional and harmless twins stay free', () => {
  free([
    ['Tamam', 'Uyarı', 'Fotoğraflar silinmek üzere değil.'],
    ['Tamam', 'Uyarı', 'Fotoğraflar silinmek üzereydi.'],
    ['Tamam', 'Uyarı', 'Silinmek üzere olan öğeler aşağıda listelenir.'],
    ['Tamam', 'Uyarı', 'Bu dosyalar silinmek üzere işaretlendi.'],
    ['Tamam', 'Uyarı', 'Ayarlarınız kaydedilmek üzere.'],
    ['Tamam', 'Uyarı', 'Önbellek temizlenmek üzere.'],
    ['Vazgeç', 'Uyarı', 'Seçtiğiniz fotoğraflar silinmek üzere.'],
    ['확인', '알림', '사진이 지워지려고 했습니다.'],
    ['확인', '알림', '사진은 지워지려고 하지 않습니다.'],
    ['확인', '알림', '이 파일은 안 지워질 거예요.'],
    ['확인', '알림', '설정이 변경되려고 합니다.'],
    ['확인', '알림', '기록이 지워지려고 한다면 확인을 누르세요.'],
    ['확인', '알림', '임시 파일이 지워지기 직전이었습니다.'],
    ['확인', '알림', '임시 파일이 지워지기 직전은 아닙니다.'],
    ['확인', '알림', '설정이 저장되기 직전입니다.'],
  ])
})

test('CU-909: parity - the tr question reads as its future twin; the future and trash twins ask as on main', () => {
  for (const route of [onWeb, onDesktop]) {
    const imminent = classes(route('Tamam', 'Uyarı', 'Hesabınız silinmek üzere mi?')).includes('delete')
    const future = classes(route('Tamam', 'Uyarı', 'Hesabınız silinecek mi?')).includes('delete')
    assert.equal(imminent, future, `${route === onWeb ? 'web' : 'desktop'} question twins`)
  }
  asks([
    ['Tamam', 'Uyarı', 'Seçtiğiniz fotoğraflar silinecek.'],
    ['확인', '알림', '기록이 지워집니다.'],
    ['Boşalt', 'Çöp Sepeti', "Çöp Sepeti'ndeki öğeler silinmek üzere."],
    ['비우기', '휴지통', '휴지통의 항목이 곧 지워질 겁니다.'],
  ])
})

// CU-938 (item 3): the CU-909 table r1a rows this file lacked - F11 (an active purpose clause, free on main and after) and P4 (the ja
// future passive, parity, asks) - and P3 pinned by class: the tr imminent question asks delete on both routes, beside the equality
// with its future twin above.
test('CU-938: CU-909 r1a F11 stays free, P4 asks, and P3 asks delete on both routes', () => {
  free([
    ['확인', '알림', '파일을 지우려고 하면 확인을 누르세요.'], // F11
  ])
  asks([
    ['はい', 'お知らせ', '写真が削除されます。'], // P4
    ['Tamam', 'Uyarı', 'Hesabınız silinmek üzere mi?'], // P3
  ])
})
