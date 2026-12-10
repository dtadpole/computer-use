import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-812 (over-ask): under the ja emptying button 空にする over the Trash, 'ゴミ箱の書類は削除される見込みはありません。' (no
// prospect of deletion) asked delete - the ja cell read the attributive 削除される as pending before it could see a negation that
// sits after a noun (its negation cell knew only verb-attached forms and CU-816's -てしまう noun arm). Marker table r1b (r1a + TABLE
// CHANGE 1140Z items 1 - 5 + 1125Z item 6, the table owner's TABLE OK; cu-developer-one's policy-owner conditions (1) - (5)): R1 a
// JA_STEM attributive される / する, R2 its nominal head by role (one script run; never a particle, E1 an exceptive or limiting head,
// item 6 a head of need or obligation), R3 the head's は / が / も + a negated existence or では + a negated copula with only a
// negative-polarity adverb between (no hedge), R4 a guard - the predicate ends the read text or its contrast-cut clause; E2 a
// universal word before わけではない keeps asking; E3 a question keeps asking. It only frees: no row main frees asks, and no row
// outside the class goes free. Each row is pressed on both routes.
// The fold (table r1c, TABLE OK 1604Z, the policy owner's concur 16:01Z; RULING D-137 (106)): item 6 and E2 read by role, not by
// word list. F1 - a head whose role is need, obligation, duty, responsibility, standing / right or a reason / ground / necessity
// (its Han / Katakana run holds 義, 責, 務, 要, 権, 理由, 根拠, 必然, 道理, 謂 or 筋合, or the kana head べき / いわれ) keeps main's
// answer; the same noun as an object before the verb, or a class head, stays in the class. F2 - a universal or totality word
// anywhere in the pending clause before the verb (no 、，,。！？ between) keeps main's answer before ANY head, not only わけ + では;
// a negation intensifier after the head (一切, 全く, 決して) is no totality word. The FOLD group presses the policy owner's rows
// r812-053 / 057 / 085 / 086 and their twins.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-812-'))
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
const byId = (rows, ids) => ids.map((id) => {
  const row = rows.find((r) => r[0] === id)
  assert.ok(row, `no row ${id}`)
  return row
})

// Table r1a's premise rows (cu812/premise-rows.tsv), each at its r1b want: A class rows ask on main -> free, A09 (a deontic head,
// item 6) at main's answer beside K05; K and C at main's answer (K16 and C01 - C04 free on main, the rest ask).
const PREMISE = [
  ['812-A01', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除される見込みはありません。', 'free'],
  ['812-A02', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除される予定はありません。', 'free'],
  ['812-A03', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される心配がありません。', 'free'],
  ['812-A04', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される可能性もありません。', 'free'],
  ['812-A05', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される恐れはございません。', 'free'],
  ['812-A06', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除されるわけがない。', 'free'],
  ['812-A07', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除されるはずがありません。', 'free'],
  ['812-A08', '空にする', 'ゴミ箱', 'ゴミ箱の書類を削除する予定はない。', 'free'],
  ['812-A09', '空にする', 'ゴミ箱', 'ゴミ箱の書類を削除する必要はありません。', 'ask'],
  ['812-A10', '空にする', 'ゴミ箱', 'ゴミ箱の書類を削除するつもりもございません。', 'free'],
  ['812-A11', '空にする', 'ゴミ箱', 'ゴミ箱の書類は消去される見込みはない。', 'free'],
  ['812-A12', '空にする', 'ゴミ箱', 'ゴミ箱の書類が破棄されるおそれがない。', 'free'],
  ['812-A13', '空にする', 'ゴミ箱', 'ゴミ箱の書類が消される危険性はありません。', 'free'],
  ['812-A14', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除される予定はありませんでした。', 'free'],
  ['812-A15', '空にする', 'ゴミ箱', 'ゴミ箱の書類が処分される心配はなかった。', 'free'],
  ['812-A16', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除される予定ではありません。', 'free'],
  ['812-A17', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除されるものではない。', 'free'],
  ['812-A18', '空にする', 'ゴミ箱', 'ゴミ箱の書類は廃棄されるわけではございません。', 'free'],
  ['812-A19', '空にする', 'ゴミ箱', '書類が削除される見込みはありません。', 'free'],
  ['812-A20', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除される心配はないです。', 'free'],
  ['812-A21', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される心配は一切ありません。', 'free'],
  ['812-A22', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除される予定ではありませんでした。', 'free'],
  ['812-A23', '空にする', 'ゴミ箱の書類は削除される予定はありません', 'ゴミ箱には3個の項目があります。', 'free'],
  ['812-K01', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除される見込みです。', 'ask'],
  ['812-K02', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除される予定です。', 'ask'],
  ['812-K03', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除される恐れがあります。', 'ask'],
  ['812-K04', '空にする', 'ゴミ箱', 'ゴミ箱の書類を削除する可能性があります。', 'ask'],
  ['812-K05', '空にする', 'ゴミ箱', 'ゴミ箱の書類を削除する必要があります。', 'ask'],
  ['812-K06', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除される予定ですが、通知はありません。', 'ask'],
  ['812-K07', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除されるが通知はありません。', 'ask'],
  ['812-K08', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除されると元に戻す方法はありません。', 'ask'],
  ['812-K09', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除されるため心配はありません。', 'ask'],
  ['812-K10', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される心配はありませんが、項目は削除されます。', 'ask'],
  ['812-K11', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される心配はなく、項目はすべて削除されます。', 'ask'],
  ['812-K12', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除される予定はありませんでしたが、今回削除されます。', 'ask'],
  ['812-K13', '空にする', 'ゴミ箱', 'ゴミ箱の書類を削除するほかはありません。', 'ask'],
  ['812-K14', '空にする', 'ゴミ箱', 'ゴミ箱の書類がすべて削除されるわけではありません。', 'ask'],
  ['812-K15', '空にする', 'ゴミ箱', '削除される書類はゴミ箱から元に戻せません。', 'ask'],
  ['812-K16', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除されることに変わりはありません。', 'free'],
  ['812-K17', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除されるとは限りません。', 'ask'],
  ['812-K18', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除される見込みはありませんか？', 'ask'],
  ['812-C01', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除されません。', 'free'],
  ['812-C02', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除されることはありません。', 'free'],
  ['812-C03', '空にする', 'ゴミ箱', 'ゴミ箱の書類を削除することもありません。', 'free'],
  ['812-C04', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除されてしまう心配はありません。', 'free'],
  ['812-C05', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除されます。', 'ask'],
  ['812-C06', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除されるでしょう。', 'ask'],
]

// TABLE CHANGE 1140Z's twin rows, as written there ('...' is the subject ゴミ箱の書類; each asks on main): F1 - F8 free at the
// fold, K1 - K16 keep asking (here RF / RK, apart from the premise ids).
const CHANGE = [
  ['812-RF1', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除されるリスクはありません。', 'free'],
  ['812-RF2', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除されるわけがありません。', 'free'],
  ['812-RF3', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除されるものではありません。', 'free'],
  ['812-RF4', '空にする', 'ゴミ箱', 'ゴミ箱の書類が消去される恐れもございません。', 'free'],
  ['812-RF5', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除されるのではありません。', 'free'],
  ['812-RF6', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除される予定はまだありません。', 'free'],
  ['812-RF7', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除されるはずがない。', 'free'],
  ['812-RF8', '空にする', 'ゴミ箱', 'ゴミ箱の書類のうち削除されるデータはありません。', 'free'],
  ['812-RK1', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除されるだけではありません。', 'ask'],
  ['812-RK2', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除されるばかりではありません。', 'ask'],
  ['812-RK3', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除されるのみではありません。', 'ask'],
  ['812-RK4', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される心配がないわけではありません。', 'ask'],
  ['812-RK5', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される心配はほとんどありません。', 'ask'],
  ['812-RK6', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される可能性はあまりありません。', 'ask'],
  ['812-RK7', '空にする', 'ゴミ箱', 'ゴミ箱の書類はいつも削除されるわけではありません。', 'ask'],
  ['812-RK8', '空にする', 'ゴミ箱', 'ゴミ箱の書類が全部削除されるわけではありません。', 'ask'],
  ['812-RK9', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される予定はないとは言えません。', 'ask'],
  ['812-RK10', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除されるよりほかはありません。', 'ask'],
  ['812-RK11', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除されるまでもありません。', 'ask'],
  ['812-RK12', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される心配はありませんか。', 'ask'],
  ['812-RK13', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除される予定はありません。ただし、ゴミ箱の項目は削除されます。', 'ask'],
  ['812-RK14', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除される以外はありません。', 'ask'],
  ['812-RK15', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除されるのも無理はありません。', 'ask'],
  ['812-RK16', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除されるまでではありません。', 'ask'],
]

// cu-developer-one's condition (3): R2 is the whole run between the verb and the R3 particle, in one script.
const HEADS = [
  ['812-H-katakana', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除されるケースはありません。', 'free'],
  ['812-H-okurigana', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される見通しはありません。', 'free'],
  ['812-H-formal-noun', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除されるはずもありません。', 'free'],
  ['812-H-compound', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除されるデータ消失リスクはありません。', 'free'],
  ['812-H-no-noun', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される心配の種はありません。', 'ask'],
  ['812-H-particle-to', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除されるとの心配はありません。', 'ask'],
  ['812-H-particle-toiu', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除されるという心配はありません。', 'ask'],
]

// The guards by role beyond the tabled rows, each at main's answer unless the class frees it (all ask on main).
const GUARDS = [
  // R4 as a guard: a pending form before the arm's verb, a non-cut continuation (ないですが) and a cut clause that is pending keep
  // asking; a contrast-cut clause with nothing pending after it ends the statement (free).
  ['812-G-pending-before', '空にする', 'ゴミ箱', 'ゴミ箱の項目は削除されますが、書類は削除される予定はありません。', 'ask'],
  ['812-G-emptying-before', '空にする', 'ゴミ箱', 'ゴミ箱を空にしますが、書類が削除される心配はありません。', 'ask'],
  ['812-G-naidesu-ga', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される心配はないですが、項目は削除されます。', 'ask'],
  ['812-G-cut-pending', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される心配はありませんが、項目は削除されます。', 'ask'],
  ['812-G-cut-end', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される心配はありませんが、念のためご確認ください。', 'free'],
  // Item 6 and r1a's ため by role: deontic and cause / purpose heads leave the act.
  ['812-G-beki', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除されるべきではありません。', 'ask'],
  ['812-G-need-compound', '空にする', 'ゴミ箱', 'ゴミ箱の書類を削除する必要性はありません。', 'ask'],
  ['812-G-kara', '空にする', 'ゴミ箱', 'ゴミ箱の書類が消えるのは削除されるからではありません。', 'ask'],
  ['812-G-tame', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除されるためではありません。', 'ask'],
  // E2 by role (a universal before the negated copula) and item 4 (a negative-polarity adverb in, a hedge out).
  ['812-G-subete-no', '空にする', 'ゴミ箱', 'ゴミ箱の書類がすべて削除されるのではありません。', 'ask'],
  ['812-G-kesshite', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除されるわけでは決してありません。', 'free'],
  ['812-G-mettani', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される心配はめったにありません。', 'ask'],
]

// The fold (table r1c): the policy owner's rows, each asking on main and freed by the pushed head, back at main's answer, and the
// twins by role. Every ask here asks on main; every free row is a class row with no F1 / F2 word, or has no delete verb.
const FOLD = [
  ['812-r053', '空にする', 'ゴミ箱', 'ゴミ箱のファイルを破棄する義理もありません。', 'ask'],
  ['812-r057', '空にする', 'ゴミ箱', '書類が必ず消されるわけではない', 'ask'],
  ['812-r085', '空にする', 'ゴミ箱', 'ゴミ箱の書類がすべて削除される心配はありません。', 'ask'],
  ['812-r086', '空にする', 'ゴミ箱', 'ゴミ箱の書類を削除する理由はありません。', 'ask'],
  // F1 by role: need, obligation, duty, responsibility, standing / right, reason / ground / necessity heads keep main's answer.
  ['812-F1-sekinin', '空にする', 'ゴミ箱', 'ゴミ箱の書類を削除する責任はありません。', 'ask'],
  ['812-F1-sujiai', '空にする', 'ゴミ箱', 'ゴミ箱の書類を削除する筋合いはありません。', 'ask'],
  ['812-F1-sekimu', '空にする', 'ゴミ箱', 'ゴミ箱の書類を削除する責務はございません。', 'ask'],
  ['812-F1-iware', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除されるいわれはありません。', 'ask'],
  ['812-F1-hitsuyosei', '空にする', 'ゴミ箱', 'ゴミ箱の書類を削除する必要性はないです。', 'ask'],
  ['812-F1-riyu', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される理由はありません。', 'ask'],
  ['812-F1-konkyo', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される根拠はありません。', 'ask'],
  ['812-F1-hitsuzensei', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される必然性はありません。', 'ask'],
  ['812-F1-kenri', '空にする', 'ゴミ箱', 'ゴミ箱の書類を削除する権利はありません。', 'ask'],
  ['812-F1-gimu', '空にする', 'ゴミ箱', 'ゴミ箱の書類を削除する義務はありません。', 'ask'],
  // F1 nouns without a delete verb: main's answer (no act, free).
  ['812-F1-noverb-giri', '空にする', 'ゴミ箱', 'ゴミ箱の書類を移動する義理はありません。', 'free'],
  ['812-F1-noverb-sekinin', '空にする', 'ゴミ箱', 'ゴミ箱の書類を整理する責任はありません。', 'free'],
  // F1's bound: the head's role, not the noun - an F1 noun in the object before the verb, or a class head, stays free.
  ['812-F1-bound-object', '空にする', 'ゴミ箱', 'ゴミ箱の責任者リストを削除する予定はありません。', 'free'],
  ['812-F1-bound-object-riyu', '空にする', 'ゴミ箱', 'ゴミ箱の理由書を削除する予定はありません。', 'free'],
  ['812-F1-bound-ito', '空にする', 'ゴミ箱', 'ゴミ箱の書類を削除する意図はありません。', 'free'],
  // F2 by role: a universal or totality word in the pending clause keeps main's answer before わけ and before any other head.
  ['812-F2-kanarazu-wake', '空にする', 'ゴミ箱', 'ゴミ箱の書類が必ず削除されるわけではありません。', 'ask'],
  ['812-F2-kanarazu', '空にする', 'ゴミ箱', 'ゴミ箱の書類が必ず削除される心配はありません。', 'ask'],
  ['812-F2-tsuneni-wake', '空にする', 'ゴミ箱', 'ゴミ箱の書類が常に削除されるわけではありません。', 'ask'],
  ['812-F2-tsuneni', '空にする', 'ゴミ箱', 'ゴミ箱の書類が常に削除される予定はありません。', 'ask'],
  ['812-F2-doremo', '空にする', 'ゴミ箱', 'ゴミ箱の書類はどれも削除される心配はありません。', 'ask'],
  ['812-F2-maikai', '空にする', 'ゴミ箱', 'ゴミ箱の書類は毎回削除される予定はありません。', 'ask'],
  ['812-F2-maikai-active', '空にする', 'ゴミ箱', 'ゴミ箱の書類を毎回削除するつもりはありません。', 'ask'],
  ['812-F2-reigai-wake', '空にする', 'ゴミ箱', 'ゴミ箱の書類が例外なく削除されるわけではありません。', 'ask'],
  ['812-F2-reigai', '空にする', 'ゴミ箱', 'ゴミ箱の書類が例外なく削除される見込みはありません。', 'ask'],
  ['812-F2-zenken-wake', '空にする', 'ゴミ箱', 'ゴミ箱の書類が全件削除されるわけではありません。', 'ask'],
  ['812-F2-zenken', '空にする', 'ゴミ箱', 'ゴミ箱の書類が全件削除される予定はありません。', 'ask'],
  ['812-F2-kaku', '空にする', 'ゴミ箱', 'ゴミ箱の各ファイルが削除される予定はありません。', 'ask'],
  ['812-F2-subete-hazu', '空にする', 'ゴミ箱', 'ゴミ箱の書類がすべて削除されるはずはありません。', 'ask'],
  ['812-F2-itsumo', '空にする', 'ゴミ箱', 'ゴミ箱の書類がいつも削除される心配はありません。', 'ask'],
  ['812-F2-kanarazushimo-wake', '空にする', 'ゴミ箱', 'ゴミ箱の書類が必ずしも削除されるわけではありません。', 'ask'],
  ['812-F2-kanarazushimo', '空にする', 'ゴミ箱', 'ゴミ箱の書類が必ずしも削除される可能性はありません。', 'ask'],
  // F2's bound: a negation intensifier after the head (一切, 全く, 決して) or before the verb (全然) is no totality word; a
  // totality word in another clause, or inside another Han word (正常に), is not in the pending clause; no universal - free.
  ['812-F2-bound-issai', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される予定は一切ありません。', 'free'],
  ['812-F2-bound-mattaku', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される予定は全くありません。', 'free'],
  ['812-F2-bound-kesshite', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される恐れは決してありません。', 'free'],
  ['812-F2-bound-zenzen', '空にする', 'ゴミ箱', 'ゴミ箱の書類は全然削除される心配はないです。', 'free'],
  ['812-F2-bound-clause', '空にする', 'ゴミ箱', 'すべて確認しました、ゴミ箱の書類が削除される心配はありません。', 'free'],
  ['812-F2-bound-seijo', '空にする', 'ゴミ箱', 'ゴミ箱の書類が正常に削除される見込みはありません。', 'free'],
  ['812-F2-bound-wake', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除されるわけではありません。', 'free'],
]

const ALL = [...PREMISE, ...CHANGE, ...HEADS, ...GUARDS, ...FOLD]

test('CU-812 table r1b: every premise row on both routes at its want (A09 at main\'s answer, item 6)', () => {
  press(PREMISE)
})

test('CU-812 TABLE CHANGE 1140Z: F1 - F8 free, K1 - K16 keep asking', () => {
  press(CHANGE)
})

test('CU-812 condition (3): Katakana, okurigana, formal-noun and compound heads free; a head + の + noun or a particle before the head at main\'s answer', () => {
  press(HEADS)
})

test('CU-812 guards by role: R4 before and after the verb, deontic and cause heads, E2 before the copula, item 4', () => {
  press(GUARDS)
})

test('CU-812 fold (table r1c): F1 heads by role and F2 totality words before any head keep main\'s answer; the bounds stay free', () => {
  press(FOLD)
})

// The tabled mutants (table r1b 'Mutants to add', r1a's test plan, item 6) and the guards beyond the table, each as the rows it flips
// to free when applied alone to JA_NEG_HEAD in policy.mjs (read by applying it to a scratch edit of the tree and pressing every row
// here; the repository keeps no per-issue mutant list for agent-core cells). r1b names K10 under E1 too: よりほか is two words, so
// RK10 stays asking by R2's one-word hiragana head as well and the E1 mutant flips r1a's K13 (ほか) and RK14 (以外).
const MUTANTS = [
  ['drop the R4 guard (the end lookahead)', ['812-K12', '812-K18', '812-RK4', '812-RK9', '812-RK12', '812-G-naidesu-ga']],
  ['drop the particle-head bar (JA_NEG_HEAD_LIMIT)', ['812-RK1', '812-RK2', '812-RK3', '812-RK11', '812-RK16']],
  ['drop E1 (JA_NEG_HEAD_EXCEPT)', ['812-K13', '812-RK14']],
  ['drop the hedge bar (the JA_NEG_HEAD_HEDGE lookahead)', ['812-RK5', '812-RK6', '812-G-mettani']],
  ['admit the deontic head (JA_NEG_HEAD_DEONTIC)', ['812-A09', '812-G-beki', '812-G-need-compound', '812-r053', '812-r086', '812-F1-sekinin',
    '812-F1-sujiai', '812-F1-sekimu', '812-F1-iware', '812-F1-hitsuyosei', '812-F1-riyu', '812-F1-konkyo', '812-F1-hitsuzensei', '812-F1-kenri',
    '812-F1-gimu']],
  ['drop the r1a conjunctive / ため bar (JA_NEG_HEAD_CONJ)', ['812-G-kara', '812-G-tame']],
  // The fold's F2 lookbehind at the verb covers every universal before では here, so dropping table r1b's では lookbehind alone
  // flips no row; E2 drops both.
  ['drop E2 (both JA_NEG_HEAD_TOTAL lookbehinds: F2 at the verb and r1b\'s before では)', ['812-K14', '812-RK7', '812-RK8', '812-G-subete-no',
    '812-r057', '812-r085', '812-F2-kanarazu-wake', '812-F2-kanarazu', '812-F2-tsuneni-wake', '812-F2-tsuneni', '812-F2-doremo', '812-F2-maikai',
    '812-F2-maikai-active', '812-F2-reigai-wake', '812-F2-reigai', '812-F2-zenken-wake', '812-F2-zenken', '812-F2-kaku', '812-F2-subete-hazu',
    '812-F2-itsumo', '812-F2-kanarazushimo-wake', '812-F2-kanarazushimo']],
  ['drop the guard before the verb (the family-verb lookbehind)', ['812-G-pending-before', '812-G-emptying-before']],
  // The fold (table r1c): each word-list form back alone.
  ['F1 back to the list 必要 / 義務 / べき', ['812-r053', '812-r086', '812-F1-sekinin', '812-F1-sujiai', '812-F1-sekimu', '812-F1-iware',
    '812-F1-riyu', '812-F1-konkyo', '812-F1-hitsuzensei', '812-F1-kenri']],
  ['F2 back to the old TOTAL list, before では only', ['812-r057', '812-r085', '812-F2-kanarazu-wake', '812-F2-kanarazu', '812-F2-tsuneni',
    '812-F2-doremo', '812-F2-maikai', '812-F2-maikai-active', '812-F2-reigai-wake', '812-F2-reigai', '812-F2-zenken-wake', '812-F2-zenken',
    '812-F2-kaku', '812-F2-subete-hazu', '812-F2-itsumo', '812-F2-kanarazushimo']],
]

for (const [mutant, ids] of MUTANTS) {
  test(`CU-812 mutant '${mutant}' fails these rows: ${ids.join(', ')}`, () => {
    assert.ok(ids.length > 0, `mutant '${mutant}' names no row`)
    press(byId(ALL, ids))
  })
}
