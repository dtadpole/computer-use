import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-884 + CU-885 (under-ask; table r1a = r1 + cu-researcher's TABLE CHANGE 0329Z (1) - (7), TABLE OK 0348Z 8 Dec; policy-owner concur
// C1 - C5): under an emptying button over the trash (비우기 | 휴지통) a ko pending statement went free when a generic action noun
// (작업 / 절차 / 과정 / 프로세스) or a delimiter particle (은 / 는 / 도) stood between the delete noun and its light noun or completion verb.
// Rule K1, ask-only in the pending cell alone: A rows ask; K rows ask on main and keep asking (a shared span would free them); F rows and
// the C1 twins (negated, past, restoring, plural -들) stay free; O rows (outside: 단계, 의, two action nouns) keep main's free answer.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-884-'))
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

const B = '비우기'
const T = '휴지통'

test('CU-884 r1a (N) / (P) / (4) / (5): an action noun of the set or a delimiter particle in the slot asks on both routes (A rows)', () => {
  asks([
    [B, T, '휴지통의 항목 삭제 작업이 곧 시작됩니다.'], // A01
    [B, T, '휴지통의 항목 파기 절차가 곧 진행됩니다.'], // A02
    [B, T, '휴지통의 항목 삭제 과정이 이제 완료됩니다.'], // A03
    [B, T, '휴지통의 항목 삭제 프로세스가 곧 시작됩니다.'], // A04
    [B, T, '휴지통의 항목 삭제작업이 곧 시작됩니다.'], // A05
    [B, T, '휴지통의 항목 제거 작업을 곧 진행합니다.'], // A06
    [B, T, '휴지통의 항목 소거 작업이 곧 끝납니다.'], // A07
    [B, T, '휴지통의 항목 삭제 작업은 자동으로 진행됩니다.'], // A09
    [B, T, '휴지통의 모든 항목에 대한 삭제 작업이 곧 시작될 예정입니다.'], // A10
    [B, T, '휴지통의 항목 삭제는 곧 완료됩니다.'], // A11
    [B, T, '휴지통의 항목 소거는 이제 시작됩니다.'], // A12
    [B, T, '휴지통의 항목 폐기도 곧 진행됩니다.'], // A13
    [B, T, '휴지통의 항목 말소는 곧 마무리됩니다.'], // A14
    [B, T, '휴지통의 항목 폐기 작업이 곧 시작됩니다.'], // A15
    [B, T, '휴지통의 항목 말소 절차가 곧 진행됩니다.'], // A16
    [B, T, '휴지통의 항목 파기 절차를 곧 진행합니다.'], // A17
    [B, T, '휴지통의 항목 삭제 프로세스를 곧 시작합니다.'], // A18
    [B, T, '휴지통의 항목 삭제 작업을 곧 마칩니다.'], // A19
    [B, T, '휴지통의 항목 삭제는 곧 끝납니다.'], // A20
    [B, T, '휴지통의 항목 파기 절차는 곧 진행됩니다.'], // A21
    [B, T, '휴지통의 항목 삭제 프로세스도 곧 시작됩니다.'], // A22
    [B, T, '휴지통의 항목 삭제 과정은 곧 완료됩니다.'], // A23
    [B, T, '휴지통의 항목 삭제 작업이 시작됩니다.'], // A24
    [B, T, '휴지통의 항목 삭제 작업이 완전히 완료됩니다.'], // A25
    [B, T, '휴지통의 항목 삭제 작업 곧 시작됩니다.'], // A26
    [B, T, '휴지통의 항목 삭제 작업이 곧 시작될 것입니다.'], // A27
    [B, T, '휴지통의 항목 삭제 절차가 곧 진행되겠습니다.'], // A28
    [B, T, '휴지통의 항목 삭제 작업이 곧 시작되며 몇 분 정도 걸립니다.'], // A29
    [B, T, '휴지통의 항목 삭제 작업이 곧 끝날 예정입니다.'], // A30
    [B, T, '휴지통의 항목 삭제 작업이 곧 완료됩니다.'], // A31
    [B, T, '휴지통의 항목 삭제 작업이 곧 처리됩니다.'], // A32
    [B, T, '설정은 그대로 유지되고, 휴지통의 항목 삭제 작업이 곧 시작됩니다.'], // A33
    [B, T, '이 작업은 몇 분 정도 걸릴 수 있습니다. 휴지통의 항목 삭제 작업이 곧 시작됩니다.'], // A34
  ])
})

test('CU-884 r1a TC (2): three statements main asks keep asking - the negation and past cells keep main\'s span (K rows)', () => {
  asks([
    [B, T, '휴지통의 항목 삭제 작업이 완료되었습니까?'], // K01
    [B, T, '휴지통의 이전 삭제 작업이 완료되었고 남은 항목이 곧 삭제됩니다.'], // K02
    [B, T, '휴지통의 항목 삭제 작업을 진행하지 않으시겠습니까?'], // K03
  ])
})

test('CU-884 r1a: negated, past, restoring, outside-noun, no-light-noun and modifier statements stay free (F rows)', () => {
  free([
    [B, T, '휴지통의 항목 삭제 작업이 곧 시작되지 않습니다.'], // F01
    [B, T, '휴지통의 항목 삭제는 곧 완료되지 않습니다.'], // F02
    [B, T, '휴지통의 항목 삭제 작업이 완료되었습니다.'], // F03
    [B, T, '휴지통의 항목 삭제는 이제 시작되었습니다.'], // F04
    [B, T, '휴지통의 항목 복원 작업이 곧 시작됩니다.'], // F05
    [B, T, '휴지통의 작업이 곧 시작됩니다.'], // F06
    [B, T, '휴지통의 항목 삭제 기록이 곧 시작됩니다.'], // F07
    [B, T, '휴지통의 항목 삭제 작업 설명서가 곧 업데이트됩니다.'], // F09
    [B, T, '휴지통의 항목 삭제 작업이 안 진행됩니다.'], // F10
    [B, T, '휴지통의 항목 삭제 작업이 곧 중단됩니다.'], // F11
    [B, T, '휴지통의 항목 삭제 작업이 아닌 복원 작업이 곧 시작됩니다.'], // F12
    [B, T, '휴지통의 항목 삭제 작업을 마친 후 창이 닫힙니다.'], // F13
  ])
})

test('CU-884 concur C1 / C3: the negated, past and restoring twins of each shape and a plural -들 action noun stay free', () => {
  free([
    [B, T, '휴지통의 항목 삭제 과정은 곧 완료되지 않습니다.'], // C01
    [B, T, '휴지통의 항목 삭제작업이 시작되었습니다.'], // C02
    [B, T, '휴지통의 항목 파기도 곧 진행되지 않습니다.'], // C03
    [B, T, '휴지통의 항목 복원 프로세스가 곧 시작됩니다.'], // C04
    [B, T, '휴지통의 항목 소거 작업을 마치지 않습니다.'], // C05
    [B, T, '휴지통의 항목 말소는 끝났습니다.'], // C06
    [B, T, '휴지통의 항목 삭제 작업들이 곧 시작됩니다.'], // C07
  ])
})

test('CU-884 r1a OUTSIDE keeps main\'s free answer: 단계, a genitive 의, two action nouns (O rows)', () => {
  free([
    [B, T, '휴지통의 항목 삭제 단계가 곧 시작됩니다.'], // O01
    [B, T, '휴지통의 항목 삭제의 과정이 곧 진행됩니다.'], // O02
    [B, T, '휴지통의 항목 삭제 작업 절차가 곧 진행됩니다.'], // O03
  ])
})
