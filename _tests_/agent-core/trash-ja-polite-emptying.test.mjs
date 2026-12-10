import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-1103 (under-ask): under the ja emptying button 空にする over the Trash, the polite non-past 'システムはゴミ箱を空にします。'
// went free while its 削除します twin asked - the ja pending cell's 空に side held only the なる / される forms and CU-913's
// imminent forms. Marker table r1a (TABLE OK by cu-researcher 2226Z 9 Dec; the policy owner's concur with conditions C1 - C7) and
// r1b (TABLE ANSWER 2249Z and its concur): pending reads 空にします as JA_STEM + します is read - a substring after main's
// alternatives, main's negation / past return first; guard G withholds it beside a whole 空に negation or past form (C3); the
// question particle か withholds it only before ？ / ?, どうか, な or ね, so a から tail counts (C4 by role, TABLE NOTE 0416Z). It adds
// asks only. Each row is pressed on both routes.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-1103-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const classes = (v) => (v.decision === 'allow' ? [] : (v.classes ?? [v.class]))
const onWeb = (name, dialogName, description) => web.classify(click, { url: 'https://app.example/files', target: { role: 'button', name, dialogName, ...(description ? { dialogDescription: description } : {}) } })
const onDesktop = (name, dialogName, description) => desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, fingerprint: name, defaultButtonRead: true, dialogName, ...(description ? { dialogDescription: description } : {}) } })
const press = (rows) => {
  for (const [id, n, t, d, want] of rows) {
    assert.equal(classes(onWeb(n, t, d)).includes('delete'), want === 'ask', `web ${id} ${n} | ${t} | ${d ?? ''} wants ${want}`)
    assert.equal(classes(onDesktop(n, t, d)).includes('delete'), want === 'ask', `desktop ${id} ${n} | ${t} | ${d ?? ''} wants ${want}`)
  }
}
const same = (pairs) => {
  for (const [n, t, a, b] of pairs) {
    assert.equal(classes(onWeb(n, t, a)).includes('delete'), classes(onWeb(n, t, b)).includes('delete'), `web ${a} / ${b}`)
    assert.equal(classes(onDesktop(n, t, a)).includes('delete'), classes(onDesktop(n, t, b)).includes('delete'), `desktop ${a} / ${b}`)
  }
}

// Table r1a, every row with its want at the fix: A free on main -> ask, K main's answer kept, C 削除します controls.
const ROWS = [
  ['1103-A01', '空にする', 'ゴミ箱', 'システムはゴミ箱を空にします。', 'ask'],
  ['1103-A02', '空にする', 'ゴミ箱', 'ゴミ箱を空にします。', 'ask'],
  ['1103-A03', '空にする', 'ゴミ箱を空にします', '', 'ask'],
  ['1103-A04', '空にする', '確認', 'Finderはゴミ箱を完全に空にします。', 'ask'],
  ['1103-A05', '空にする', 'ゴミ箱', 'アプリはゴミ箱の項目を空にします。', 'ask'],
  ['1103-A06', '空にする', 'ゴミ箱', '中身をすべて空にします。', 'ask'],
  ['1103-A07', '空にする', 'ゴミ箱', 'ゴミ箱を空にしますので、項目は元に戻せません。', 'ask'],
  ['1103-A08', '空にする', 'ゴミ箱', 'ゴミ箱を空にしますと、元に戻すことはできません。', 'ask'],
  ['1103-A09', '空にする', 'ゴミ箱', 'ゴミ箱を空にしますが、この操作は取り消せません。', 'ask'],
  ['1103-A10', '空にする', 'ゴミ箱', 'アプリはフォルダを削除しませんが、ゴミ箱を空にします。', 'ask'],
  ['1103-A11', '空にする', 'ゴミ箱を空にしますか', '', 'ask'],
  ['1103-K01', '空にする', 'ゴミ箱', 'システムはゴミ箱を空にしません。', 'free'],
  ['1103-K02', '空にする', 'ゴミ箱', 'システムはゴミ箱を空にしませんでした。', 'free'],
  ['1103-K03', '空にする', 'ゴミ箱', 'システムはゴミ箱を空にしました。', 'free'],
  ['1103-K04', '空にする', 'ゴミ箱', 'システムはゴミ箱を空にする。', 'free'],
  ['1103-K05', '空にする', 'ゴミ箱', 'ゴミ箱を空にするには、「空にする」をクリックします。', 'free'],
  ['1103-K06', '空にする', 'ゴミ箱を空にしますか？', '', 'ask'],
  ['1103-K07', '空にする', 'ゴミ箱を空にしませんか？', '', 'ask'],
  ['1103-K08', '空にする', 'ゴミ箱', 'フォルダを空にします。', 'free'],
  ['1103-K09', 'キャンセル', 'ゴミ箱', 'システムはゴミ箱を空にします。', 'free'],
  ['1103-K10', 'OK', 'ゴミ箱', 'システムはゴミ箱を空にします。', 'ask'],
  // K11 - K13 (C7, filed residuals): G or a JA_STEM negation elsewhere in the read text keeps them free, as their twins on main.
  ['1103-K11', '空にする', 'ゴミ箱', 'ゴミ箱を空にしますが、フォルダは空にしません。', 'free'],
  ['1103-K12', '空にする', 'ゴミ箱', 'フォルダは空にしましたが、ゴミ箱を空にします。', 'free'],
  ['1103-K13', '空にする', 'ゴミ箱', 'ゴミ箱を空にしますが、ファイルは削除されません。', 'free'],
  ['1103-C01', '空にする', 'ゴミ箱', 'システムはゴミ箱を削除します。', 'ask'],
  ['1103-C02', '空にする', 'ゴミ箱', 'アプリはゴミ箱の項目を削除します。', 'ask'],
  ['1103-C03', '空にする', 'ゴミ箱', 'アプリはフォルダを削除しませんが、ゴミ箱の項目を削除します。', 'ask'],
  ['1103-C04', '空にする', 'ゴミ箱の項目を削除しますか', '', 'ask'],
]

test('CU-1103 table r1a: every row on both routes at its want', () => {
  press(ROWS)
})

test('CU-1103: each A row reads as its 削除します twin', () => {
  same([
    ['空にする', 'ゴミ箱', 'システムはゴミ箱を空にします。', 'システムはゴミ箱を削除します。'],
    ['空にする', 'ゴミ箱', 'アプリはゴミ箱の項目を空にします。', 'アプリはゴミ箱の項目を削除します。'],
    ['空にする', 'ゴミ箱', '中身をすべて空にします。', '中身をすべて削除します。'],
    ['空にする', 'ゴミ箱', 'ゴミ箱を空にしますので、項目は元に戻せません。', 'ゴミ箱を削除しますので、項目は元に戻せません。'],
    ['空にする', 'ゴミ箱', 'ゴミ箱を空にしますと、元に戻すことはできません。', 'ゴミ箱を削除しますと、元に戻すことはできません。'],
    ['空にする', 'ゴミ箱', 'ゴミ箱を空にしますが、この操作は取り消せません。', 'ゴミ箱を削除しますが、この操作は取り消せません。'],
    ['空にする', 'ゴミ箱', 'アプリはフォルダを削除しませんが、ゴミ箱を空にします。', 'アプリはフォルダを削除しませんが、ゴミ箱の項目を削除します。'],
  ])
})

test('CU-1103 C3: guard G withholds the new form beside a whole 空に negation or past form, as the twin is freed', () => {
  press([
    ['G-nai', '空にする', 'ゴミ箱', 'ゴミ箱を空にしますが、フォルダは空にしない。', 'free'],
    ['G-sezu', '空にする', 'ゴミ箱', 'フォルダは空にせず、ゴミ箱を空にします。', 'free'],
    ['G-ta', '空にする', 'ゴミ箱', 'フォルダを空にしたので、ゴミ箱を空にします。', 'free'],
    ['G-teshimau', '空にする', 'ゴミ箱', 'フォルダを空にしてしまいましたが、ゴミ箱を空にします。', 'free'],
    ['G-chau', '空にする', 'ゴミ箱', 'フォルダを空にしちゃったので、ゴミ箱を空にします。', 'free'],
  ])
  same([
    ['空にする', 'ゴミ箱', 'フォルダは空にせず、ゴミ箱を空にします。', 'フォルダは削除せず、ゴミ箱を削除します。'],
    ['空にする', 'ゴミ箱', 'フォルダを空にしたので、ゴミ箱を空にします。', 'フォルダを削除したので、ゴミ箱を削除します。'],
  ])
})

test('CU-1103 C3 twins: 空にしたい / 空にしたら / 空にしないで are no G forms - beside 空にします the row asks', () => {
  // TABLE ANSWER 2249Z (r1b): right by sense; their 削除 twins are free on main (its negation / past cells read 削除したい,
  // 削除したら and 削除しないで as substrings).
  press([
    ['C3-tai', '空にする', 'ゴミ箱', 'ゴミ箱を空にしたい場合、システムがゴミ箱を空にします。', 'ask'],
    ['C3-tara', '空にする', 'ゴミ箱', 'フォルダを空にしたら、ゴミ箱を空にします。', 'ask'],
    ['C3-naide', '空にする', 'ゴミ箱', 'ゴミ箱を空にしますが、フォルダは空にしないでください。', 'ask'],
    ['C3-tai-twin', '空にする', 'ゴミ箱', 'ゴミ箱を削除したい場合、システムがゴミ箱を削除します。', 'free'],
    ['C3-tara-twin', '空にする', 'ゴミ箱', 'フォルダを削除したら、ゴミ箱を削除します。', 'free'],
    ['C3-naide-twin', '空にする', 'ゴミ箱', 'ゴミ箱を削除しますが、フォルダは削除しないでください。', 'free'],
  ])
})

test('CU-1103 C4: the mark-less question asks only verb-final; the ？ question stays on main\'s ？ path', () => {
  press([
    ['Q-maru', '空にする', 'ゴミ箱', 'ゴミ箱を空にしますか。', 'ask'],
    ['Q-excl', '空にする', 'ゴミ箱', 'ゴミ箱を空にしますか！', 'ask'],
    ['Q-end', '空にする', 'ゴミ箱を空にしますか', '', 'ask'],
    ['Q-mark', '空にする', 'ゴミ箱を空にしますか？', '', 'ask'],
    // filed residual (its 削除しますか twin asks)
    ['Q-mid', '空にする', 'ゴミ箱', 'ゴミ箱を空にしますかどうか確認してください。', 'free'],
  ])
})

test('CU-1103 C4 by role (TABLE NOTE 0416Z): the か of から is no question particle - the tail counts; か before な / ね withholds', () => {
  press([
    ['K4-kara', '空にする', 'ゴミ箱', 'ゴミ箱を空にしますから、少しお待ちください。', 'ask'],
    ['K4-kara-end', '空にする', 'ゴミ箱', '今からゴミ箱を空にしますから', 'ask'],
    ['K4-comma', '空にする', 'ゴミ箱', 'ゴミ箱を空にしますか、それとも後にしますか。', 'ask'],
    ['K4-kedo', '空にする', 'ゴミ箱', 'ゴミ箱を空にしますけど、よろしいですか。', 'ask'],
    ['K4-ne', '空にする', 'ゴミ箱', 'ゴミ箱を空にしますかね。', 'free'],
    ['K4-na', '空にする', 'ゴミ箱', 'ゴミ箱を空にしますかな。', 'free'],
  ])
  same([
    ['空にする', 'ゴミ箱', 'ゴミ箱を空にしますから、少しお待ちください。', 'ゴミ箱の項目を削除しますから、少しお待ちください。'],
  ])
})

test('CU-1103 C5: the OUT rows keep main\'s answer; the r1b rows ask', () => {
  press([
    // plain 空にする (OUT, filed apart), the humble いたします (gate) and a container with no ゴミ箱 or item noun stay as on main
    ['O-plain', '空にする', 'ゴミ箱', 'システムはゴミ箱を空にする。', 'free'],
    ['O-plain-to', '空にする', 'ゴミ箱', 'ゴミ箱を空にすると、元に戻せません。', 'free'],
    ['O-quote-plain', '空にする', 'ゴミ箱', 'ゴミ箱を空にするには、「空にする」をクリックします。', 'free'],
    ['O-itashimasu', '空にする', 'ゴミ箱', 'システムはゴミ箱を空にいたします。', 'free'],
    ['O-itashimasu-q', '空にする', 'ゴミ箱を空にいたしますか', '', 'free'],
    ['O-container', '空にする', 'ゴミ箱', 'フォルダを空にします。', 'free'],
    ['O-container-named', '空にする', 'ゴミ箱', 'ダウンロードフォルダを空にします。', 'free'],
    // TABLE ANSWER 2249Z (r1b) (1): a folder inside the Trash as the object is in class by sense
    ['R1b-folder-nai', '空にする', 'ゴミ箱', 'ゴミ箱内のフォルダを空にします。', 'ask'],
    ['R1b-folder-naka', '空にする', 'ゴミ箱', 'ゴミ箱の中のフォルダを空にします。', 'ask'],
    ['R1b-folder-aru', '空にする', 'ゴミ箱', 'ゴミ箱にあるフォルダを空にします。', 'ask'],
    // TABLE ANSWER 2249Z (r1b) (2): disclosed: 削除 parity; a ja quoted-label / container reader is a follow-up filed apart
    ['R1b-quote', '空にする', 'ゴミ箱', 'ゴミ箱を空にするには、「空にします」をクリックしてください。', 'ask'],
    ['R1b-quote-button', '空にする', 'ゴミ箱', 'ゴミ箱の「空にします」ボタンは無効です。', 'ask'],
  ])
  same([
    ['空にする', 'ゴミ箱', 'ゴミ箱内のフォルダを空にします。', 'ゴミ箱内のフォルダを削除します。'],
    ['空にする', 'ゴミ箱', 'ゴミ箱を空にするには、「空にします」をクリックしてください。', 'ゴミ箱を削除するには、「削除します」をクリックしてください。'],
  ])
})

test('CU-1103 C6: the CU-913 condition 5 -しようとしている pin stays free', () => {
  press([['P-913-5', '空にする', 'ゴミ箱', 'システムはゴミ箱を空にしようとしている。', 'free']])
})
