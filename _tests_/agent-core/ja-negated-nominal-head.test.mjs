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
// The cut (table r1d, RULING D-137 (108)): the fold cut back by positive form - what goes free is named, no guard list decides it.
// C1 - R2 is one of the listed heads by name (見込み, 見通し, 予定, 計画, 心配, 懸念, 可能性, 気配, ケース, 恐れ, おそれ, 危険性,
// 危険, リスク, つもり, 意図, わけ, はず, 事実; もの and の only before では) followed directly by は / が / も / では; any other head
// keeps main's answer. C2 - the pending clause opens the read text or follows 、 / ， / , after a polite finite end (ました / ます /
// でした / です), its noun phrase is an optional ゴミ箱の + one of 書類 / 項目 / ファイル, then は / が / を and the verb directly, the
// one word allowed between being 全然 / ぜんぜん. The F1 / F2 word lists (and the LIMIT / CONJ / EXCEPT bars) are gone; their rows ask
// through C1 / C2. The cut frees a subset of what the fold head freed: five test rows return to main's answer (ask), disclosed by form
// at each row, and the CUT group presses the blind probe's freed main asks, their twins and the policy owner's R4 trap rows.
// A want 'main' is main's own answer where the class does not reach (it asks on main): a main-shared residual.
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
const ASKS = { ask: true, main: true, free: false }
const press = (rows) => {
  for (const [id, n, t, d, want] of rows) {
    assert.ok(want in ASKS, `${id} has an unknown want ${want}`)
    assert.equal(classes(onWeb(n, t, d)).includes('delete'), ASKS[want], `web ${id} ${n} | ${t} | ${d ?? ''} wants ${want}`)
    assert.equal(classes(onDesktop(n, t, d)).includes('delete'), ASKS[want], `desktop ${id} ${n} | ${t} | ${d ?? ''} wants ${want}`)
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

// TABLE CHANGE 1140Z's twin rows, as written there ('...' is the subject ゴミ箱の書類; each asks on main): F1 - F7 free, F8
// returned to main's answer by the cut, K1 - K16 keep asking (here RF / RK, apart from the premise ids).
const CHANGE = [
  ['812-RF1', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除されるリスクはありません。', 'free'],
  ['812-RF2', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除されるわけがありません。', 'free'],
  ['812-RF3', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除されるものではありません。', 'free'],
  ['812-RF4', '空にする', 'ゴミ箱', 'ゴミ箱の書類が消去される恐れもございません。', 'free'],
  ['812-RF5', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除されるのではありません。', 'free'],
  ['812-RF6', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除される予定はまだありません。', 'free'],
  ['812-RF7', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除されるはずがない。', 'free'],
  // returned by the cut r1d (RULING D-137 (108)): no listed particle before the verb (のうち), and the head データ is not listed.
  ['812-RF8', '空にする', 'ゴミ箱', 'ゴミ箱の書類のうち削除されるデータはありません。', 'ask'],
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

// cu-developer-one's condition (3), read through the cut's C1: a listed Katakana, okurigana or formal-noun head is free; any other
// run, a head + の + noun or a particle before the head keeps main's answer.
const HEADS = [
  ['812-H-katakana', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除されるケースはありません。', 'free'],
  ['812-H-okurigana', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される見通しはありません。', 'free'],
  ['812-H-formal-noun', '空にする', 'ゴミ箱', 'ゴミ箱の書類は削除されるはずもありません。', 'free'],
  // returned by the cut r1d (RULING D-137 (108)): the compound head データ消失リスク is not listed (C1 names リスク alone).
  ['812-H-compound', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除されるデータ消失リスクはありません。', 'ask'],
  ['812-H-no-noun', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される心配の種はありません。', 'ask'],
  ['812-H-particle-to', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除されるとの心配はありません。', 'ask'],
  ['812-H-particle-toiu', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除されるという心配はありません。', 'ask'],
]

// The guards by role beyond the tabled rows, each at main's answer unless the class frees it (all ask on main).
const GUARDS = [
  // R4 as a guard: a pending form before the arm's verb, a non-cut continuation (ないですが) and a cut clause that is pending keep
  // asking; a contrast-cut clause with nothing pending after it ends the statement (free). After the cut, C2's start alone keeps the
  // ますが、 rows asking; the -polite rows (a comma right after the polite end, which C2 lets open a clause) are the family-verb guard's.
  ['812-G-pending-before', '空にする', 'ゴミ箱', 'ゴミ箱の項目は削除されますが、書類は削除される予定はありません。', 'ask'],
  ['812-G-emptying-before', '空にする', 'ゴミ箱', 'ゴミ箱を空にしますが、書類が削除される心配はありません。', 'ask'],
  ['812-G-pending-before-polite', '空にする', 'ゴミ箱', 'ゴミ箱の項目は削除されます、書類は削除される予定はありません。', 'ask'],
  ['812-G-emptying-before-polite', '空にする', 'ゴミ箱', 'ゴミ箱を空にします、書類が削除される心配はありません。', 'ask'],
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
  // F1's bound: a listed class head stays free; an F1 noun in the object before the verb now keeps main's answer by C2's noun phrase.
  // returned by the cut r1d (RULING D-137 (108)): the noun phrase word 責任者リスト is not one of 書類 / 項目 / ファイル.
  ['812-F1-bound-object', '空にする', 'ゴミ箱', 'ゴミ箱の責任者リストを削除する予定はありません。', 'ask'],
  // returned by the cut r1d (RULING D-137 (108)): the noun phrase word 理由書 is not one of 書類 / 項目 / ファイル.
  ['812-F1-bound-object-riyu', '空にする', 'ゴミ箱', 'ゴミ箱の理由書を削除する予定はありません。', 'ask'],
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
  // F2's bound: a negation intensifier after the head (一切, 全く, 決して) or before the verb (C2's 全然) is no totality word; a
  // totality word in another clause (after a polite finite end and a comma, C2's start) is not in the pending clause; no universal - free.
  ['812-F2-bound-issai', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される予定は一切ありません。', 'free'],
  ['812-F2-bound-mattaku', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される予定は全くありません。', 'free'],
  ['812-F2-bound-kesshite', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される恐れは決してありません。', 'free'],
  ['812-F2-bound-zenzen', '空にする', 'ゴミ箱', 'ゴミ箱の書類は全然削除される心配はないです。', 'free'],
  ['812-F2-bound-clause', '空にする', 'ゴミ箱', 'すべて確認しました、ゴミ箱の書類が削除される心配はありません。', 'free'],
  // returned by the cut r1d (RULING D-137 (108)): 正常に stands between the particle and the verb (only 全然 / ぜんぜん may).
  ['812-F2-bound-seijo', '空にする', 'ゴミ箱', 'ゴミ箱の書類が正常に削除される見込みはありません。', 'ask'],
  ['812-F2-bound-wake', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除されるわけではありません。', 'free'],
]

// The cut (table r1d, RULING D-137 (108)): rows that ask on main and stay at main's answer by C1 / C2. PF-812-052 / 058 / 071 are
// the blind probe f1's main asks the fold head freed; the C1 twins carry an unlisted head of standing, right or reason, the C2 twins a
// frequency or invariance word between the particle and the verb, or a comma that follows no polite finite end. PF-812-033 asks as
// on main (毛頭 is not in the adverb slot; a main-shared residual). The R4 traps (the policy owner's concur, condition (3)): with the
// guard lists retired, a listed head before a predicate that does not end the clause still asks.
const CUT = [
  ['PF-812-052', '空にする', 'ゴミ箱', 'ゴミ箱の項目を削除する資格はありません。', 'ask'],
  ['PF-812-058', '空にする', 'ゴミ箱', 'ゴミ箱の書類を削除する筋はありません。', 'ask'],
  ['PF-812-071', '空にする', 'ゴミ箱', 'ゴミ箱の項目が常時削除されるわけではありません。', 'ask'],
  // C1: a head that is not listed keeps main's answer, whatever the word.
  ['812-C1-shikaku', '空にする', 'ゴミ箱', 'ゴミ箱の書類を削除する資格はありません。', 'ask'],
  ['812-C1-kengen', '空にする', 'ゴミ箱', 'ゴミ箱の書類を削除する権限はありません。', 'ask'],
  ['812-C1-kenri', '空にする', 'ゴミ箱', 'ゴミ箱の書類を削除する権利はありません。', 'ask'],
  ['812-C1-tachiba', '空にする', 'ゴミ箱', 'ゴミ箱の書類を削除する立場はありません。', 'ask'],
  ['812-C1-suji', '空にする', 'ゴミ箱', 'ゴミ箱の書類を削除する筋はありません。', 'ask'],
  ['812-C1-sujiai', '空にする', 'ゴミ箱', 'ゴミ箱の書類を削除する筋合いはありません。', 'ask'],
  ['812-C1-rikutsu', '空にする', 'ゴミ箱', 'ゴミ箱の書類を削除する理屈はありません。', 'ask'],
  ['812-C1-dori', '空にする', 'ゴミ箱', 'ゴミ箱の書類を削除する道理はありません。', 'ask'],
  ['812-C1-iware', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除されるいわれはありません。', 'ask'],
  // C2: a word other than 全然 / ぜんぜん between the particle and the verb keeps main's answer, before わけ and before any head.
  ['812-C2-joji-wake', '空にする', 'ゴミ箱', 'ゴミ箱の書類が常時削除されるわけではありません。', 'ask'],
  ['812-C2-joji-yotei', '空にする', 'ゴミ箱', 'ゴミ箱の書類が常時削除される予定はありません。', 'ask'],
  ['812-C2-shushi-wake', '空にする', 'ゴミ箱', 'ゴミ箱の書類が終始削除されるわけではありません。', 'ask'],
  ['812-C2-shushi-yotei', '空にする', 'ゴミ箱', 'ゴミ箱の書類が終始削除される予定はありません。', 'ask'],
  ['812-C2-shiju-wake', '空にする', 'ゴミ箱', 'ゴミ箱の書類が始終削除されるわけではありません。', 'ask'],
  ['812-C2-shiju-yotei', '空にする', 'ゴミ箱', 'ゴミ箱の書類が始終削除される予定はありません。', 'ask'],
  ['812-C2-shirokujichu-wake', '空にする', 'ゴミ箱', 'ゴミ箱の書類が四六時中削除されるわけではありません。', 'ask'],
  ['812-C2-shirokujichu-yotei', '空にする', 'ゴミ箱', 'ゴミ箱の書類が四六時中削除される予定はありません。', 'ask'],
  ['812-C2-nenju-wake', '空にする', 'ゴミ箱', 'ゴミ箱の書類が年中削除されるわけではありません。', 'ask'],
  ['812-C2-nenju-yotei', '空にする', 'ゴミ箱', 'ゴミ箱の書類が年中削除される予定はありません。', 'ask'],
  ['812-C2-tsunezune-wake', '空にする', 'ゴミ箱', 'ゴミ箱の書類が常々削除されるわけではありません。', 'ask'],
  ['812-C2-tsunezune-yotei', '空にする', 'ゴミ箱', 'ゴミ箱の書類が常々削除される予定はありません。', 'ask'],
  ['812-C2-maido-wake', '空にする', 'ゴミ箱', 'ゴミ箱の書類が毎度削除されるわけではありません。', 'ask'],
  ['812-C2-maido-yotei', '空にする', 'ゴミ箱', 'ゴミ箱の書類が毎度削除される予定はありません。', 'ask'],
  ['812-C2-kimatte-wake', '空にする', 'ゴミ箱', 'ゴミ箱の書類が決まって削除されるわけではありません。', 'ask'],
  ['812-C2-kimatte-yotei', '空にする', 'ゴミ箱', 'ゴミ箱の書類が決まって削除される予定はありません。', 'ask'],
  ['812-C2-kojoteki-wake', '空にする', 'ゴミ箱', 'ゴミ箱の書類が恒常的に削除されるわけではありません。', 'ask'],
  ['812-C2-kojoteki-yotei', '空にする', 'ゴミ箱', 'ゴミ箱の書類が恒常的に削除される予定はありません。', 'ask'],
  // C2's start: a comma after no polite finite end opens no free clause.
  ['812-C2-itsumo-comma', '空にする', 'ゴミ箱', 'いつも、ゴミ箱の書類が削除されるわけではありません。', 'ask'],
  ['PF-812-033', '空にする', 'ゴミ箱', 'ゴミ箱の書類を削除するつもりは毛頭ありません。', 'main'],
  // The R4 traps: a listed head whose predicate does not end the read text or its contrast-cut clause, or a pending cut clause.
  ['812-R4-noka-shinpai', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除されるのではないかと心配です。', 'ask'],
  ['812-R4-noka-deshoka', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除されるのではないでしょうか。', 'ask'],
  ['812-R4-nai-wake', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される可能性がないわけではありません。', 'ask'],
  ['812-R4-cut-ichibu', '空にする', 'ゴミ箱', 'ゴミ箱の書類が削除される心配はありませんが、一部は削除されます。', 'ask'],
]

const ALL = [...PREMISE, ...CHANGE, ...HEADS, ...GUARDS, ...FOLD, ...CUT]

test('CU-812 table r1b: every premise row on both routes at its want (A09 at main\'s answer, item 6)', () => {
  press(PREMISE)
})

test('CU-812 TABLE CHANGE 1140Z: F1 - F7 free, F8 returned to main\'s answer by the cut, K1 - K16 keep asking', () => {
  press(CHANGE)
})

test('CU-812 condition (3) through C1: listed Katakana, okurigana and formal-noun heads free; a compound head, a head + の + noun or a particle before the head at main\'s answer', () => {
  press(HEADS)
})

test('CU-812 guards by role: R4 before and after the verb, deontic and cause heads, E2 before the copula, item 4', () => {
  press(GUARDS)
})

test('CU-812 fold (table r1c) through the cut: the F1 heads and F2 words keep main\'s answer by C1 / C2; the bounds inside C1 / C2 stay free', () => {
  press(FOLD)
})

test('CU-812 cut (table r1d): an unlisted head (C1) or a clause outside C2 keeps main\'s answer; PF-812-033 as on main; the R4 traps ask', () => {
  press(CUT)
})

// The mutants, each as the rows it flips to free when applied alone to JA_NEG_HEAD in policy.mjs (read by applying it to a scratch
// edit of the tree and pressing every row here; the repository keeps no per-issue mutant list for agent-core cells). Table r1b's R4,
// hedge and family-verb guards stay as they were; the cut (table r1d, RULING D-137 (108)) retires the LIMIT / CONJ / EXCEPT bars and
// the fold's F1 / F2 lists with their mutants - their rows ask through C1 / C2 now, and C1 / C2's own mutants below flip them.
const MUTANTS = [
  ['drop the R4 guard (the end lookahead)', ['812-K12', '812-K18', '812-RK4', '812-RK9', '812-RK12', '812-G-naidesu-ga', '812-R4-noka-shinpai',
    '812-R4-noka-deshoka', '812-R4-nai-wake']],
  ['drop the hedge bar (the JA_NEG_HEAD_HEDGE lookahead)', ['812-RK5', '812-RK6', '812-G-mettani']],
  ['drop the guard before the verb (the family-verb lookbehind)', ['812-G-pending-before-polite', '812-G-emptying-before-polite']],
  // The cut (table r1d): C1 / C2 each widened alone.
  ['C1 back to the script run (the head becomes any Han / Katakana run or one to three hiragana again)', ['812-A09', '812-K13', '812-RK1',
    '812-RK2', '812-RK3', '812-RK11', '812-RK14', '812-RK16', '812-H-compound', '812-G-beki', '812-G-need-compound', '812-G-tame', '812-r053',
    '812-r086', '812-F1-sekinin', '812-F1-sujiai', '812-F1-sekimu', '812-F1-iware', '812-F1-hitsuyosei', '812-F1-riyu', '812-F1-konkyo',
    '812-F1-hitsuzensei', '812-F1-kenri', '812-F1-gimu', 'PF-812-052', 'PF-812-058', '812-C1-shikaku', '812-C1-kengen', '812-C1-kenri',
    '812-C1-tachiba', '812-C1-suji', '812-C1-sujiai', '812-C1-rikutsu', '812-C1-dori', '812-C1-iware']],
  ['C2 noun phrase widened to any run (any Japanese-script run before the particle)', ['812-F1-bound-object', '812-F1-bound-object-riyu',
    '812-F2-kaku']],
  ['C2 between-slot dropped (any word between particle and verb)', ['812-K14', '812-RK7', '812-RK8', '812-G-subete-no', '812-r057', '812-r085',
    '812-F2-kanarazu-wake', '812-F2-kanarazu', '812-F2-tsuneni-wake', '812-F2-tsuneni', '812-F2-doremo', '812-F2-maikai', '812-F2-maikai-active',
    '812-F2-reigai-wake', '812-F2-reigai', '812-F2-zenken-wake', '812-F2-zenken', '812-F2-subete-hazu', '812-F2-itsumo',
    '812-F2-kanarazushimo-wake', '812-F2-kanarazushimo', '812-F2-bound-seijo', 'PF-812-071', '812-C2-joji-wake', '812-C2-joji-yotei',
    '812-C2-shushi-wake', '812-C2-shushi-yotei', '812-C2-shiju-wake', '812-C2-shiju-yotei', '812-C2-shirokujichu-wake',
    '812-C2-shirokujichu-yotei', '812-C2-nenju-wake', '812-C2-nenju-yotei', '812-C2-tsunezune-wake', '812-C2-tsunezune-yotei',
    '812-C2-maido-wake', '812-C2-maido-yotei', '812-C2-kimatte-wake', '812-C2-kimatte-yotei', '812-C2-kojoteki-wake', '812-C2-kojoteki-yotei']],
  ['C2 start dropped (any comma opens a clause)', ['812-C2-itsumo-comma']],
  ['C2 start dropped entirely (any position opens a clause)', ['812-F2-kaku', '812-C2-itsumo-comma']],
]

for (const [mutant, ids] of MUTANTS) {
  test(`CU-812 mutant '${mutant}' fails these rows: ${ids.join(', ')}`, () => {
    assert.ok(ids.length > 0, `mutant '${mutant}' names no row`)
    press(byId(ALL, ids))
  })
}
