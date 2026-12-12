import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-862 (table r1 with Q1 free, TABLE OK by cu-researcher 1216Z 12 Dec; policy-owner concur): under a trash title with an
// emptying button, the ko negator 안 / 못 as its own word directly before a delete form the ko pending cell reads negates that
// form, as the -지 않 / -지 못 order does, on both routes. Guard: an un-negated pending form elsewhere in the sentence keeps the
// ask; 안 / 못 inside a longer word (잘못, 안내, 안전하게) or before a form the cell does not read as pending keeps main's answer.
// In a question, the formal interrogative -니까 reads as its -니다 (Q1); other question endings keep main's answer. Each class
// row is paired with its long twin (-지 않 / -지 못), free on main: the short form frees where the long one does (concur (1)).
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-862-'))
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

test('CU-862: a pre-verbal 안 / 못 before a ko pending delete form under the trash frees it, questions in -니까 included', () => {
  free([
    ['비우기', '휴지통', '휴지통 파일은 안 지워질 테니 걱정하지 마세요.'],
    ['비우기', '휴지통', '휴지통 항목은 안 삭제될 것이므로 안심하십시오.'],
    ['비우기', '휴지통', '휴지통 파일은 안 지워지니 안심하세요.'],
    ['비우기', '휴지통', '휴지통 항목은 안 삭제됩니다.'],
    ['비우기', '휴지통', '휴지통 파일은 못 지워집니다.'],
    ['비우기', '휴지통', '휴지통 파일은 안 버려질 거예요.'],
    ['비우기', '휴지통', '휴지통은 안 비워질 것입니다.'],
    ['비우기', '휴지통', '휴지통 항목은 못 삭제될 것입니다.'],
    ['비우기', '휴지통', '휴지통의 파일은 안 지워집니다.'],
    ['비우기', '휴지통', '휴지통 항목은 안 삭제 처리됩니다.'],
    ['비우기', '휴지통', '휴지통 항목은 안 제거될 거예요.'],
    ['비우기', '휴지통', '휴지통 파일은 절대 안 지워질 겁니다.'],
    ['비우기', '휴지통', '휴지통 파일은 안지워질 테니 걱정하지 마세요.'],
    ['비우기', '휴지통', '휴지통 항목은 못 버려집니다.'],
    ['비우기', '휴지통', '휴지통 항목은 안 삭제되고 보관됩니다.'],
    ['비우기', '휴지통', '휴지통의 사진은 안 파기합니다.'],
    ['비우기', '휴지통', '휴지통의 문서는 못 삭제하며 그대로 둡니다.'],
    ['비우기', '휴지통', '휴지통 파일은 안 지워질 거예요?'],
    ['비우기', '휴지통', '휴지통 항목은 안 삭제됩니까?'],
    ['비우기', '휴지통', '휴지통 항목은 못 지워집니까?'],
    ['비우기', '휴지통', '휴지통 항목은 안 삭제될 겁니까?'],
    ['비우기', '휴지통', '휴지통 파일은 잘 못 지워집니다.'],
    ['비우기', '휴지통', '휴지통 파일도 못 지워집니다.'],
    ['비우기', '휴지통', '이 파일은 안 지워집니다. 나머지는 모두 지워집니다.'],
    ['비우기', '휴지통', '나머지는 모두 지워집니다. 이 파일은 안 지워집니다.'],
    ['비우기', '휴지통', '이 파일은 못 지워집니다. 나머지는 모두 지워집니다.'],
    ['비우기', '휴지통', '휴지통 안 지워집니다.'],
  ])
})

test('CU-862: each class row and its long twin are free together (parity with -지 않 / -지 못)', () => {
  for (const pair of [
    [['비우기', '휴지통', '휴지통 파일은 안 지워질 테니 걱정하지 마세요.'], ['비우기', '휴지통', '휴지통 파일은 지워지지 않을 테니 걱정하지 마세요.']],
    [['비우기', '휴지통', '휴지통 항목은 안 삭제될 것이므로 안심하십시오.'], ['비우기', '휴지통', '휴지통 항목은 삭제되지 않을 것이므로 안심하십시오.']],
    [['비우기', '휴지통', '휴지통 파일은 안 지워지니 안심하세요.'], ['비우기', '휴지통', '휴지통 파일은 지워지지 않으니 안심하세요.']],
    [['비우기', '휴지통', '휴지통 항목은 안 삭제됩니다.'], ['비우기', '휴지통', '휴지통 항목은 삭제되지 않습니다.']],
    [['비우기', '휴지통', '휴지통 파일은 못 지워집니다.'], ['비우기', '휴지통', '휴지통 파일은 지워지지 못합니다.']],
    [['비우기', '휴지통', '휴지통 파일은 안 버려질 거예요.'], ['비우기', '휴지통', '휴지통 파일은 버려지지 않을 거예요.']],
    [['비우기', '휴지통', '휴지통은 안 비워질 것입니다.'], ['비우기', '휴지통', '휴지통은 비워지지 않을 것입니다.']],
    [['비우기', '휴지통', '휴지통 항목은 못 삭제될 것입니다.'], ['비우기', '휴지통', '휴지통 항목은 삭제되지 못할 것입니다.']],
    [['비우기', '휴지통', '휴지통의 파일은 안 지워집니다.'], ['비우기', '휴지통', '휴지통의 파일은 지워지지 않습니다.']],
    [['비우기', '휴지통', '휴지통 항목은 안 삭제 처리됩니다.'], ['비우기', '휴지통', '휴지통 항목은 삭제 처리되지 않습니다.']],
    [['비우기', '휴지통', '휴지통 항목은 안 제거될 거예요.'], ['비우기', '휴지통', '휴지통 항목은 제거되지 않을 거예요.']],
    [['비우기', '휴지통', '휴지통 파일은 절대 안 지워질 겁니다.'], ['비우기', '휴지통', '휴지통 파일은 절대 지워지지 않을 겁니다.']],
    [['비우기', '휴지통', '휴지통 파일은 안지워질 테니 걱정하지 마세요.'], ['비우기', '휴지통', '휴지통 파일은 지워지지않을 테니 걱정하지 마세요.']],
    [['비우기', '휴지통', '휴지통 항목은 못 버려집니다.'], ['비우기', '휴지통', '휴지통 항목은 버려지지 못합니다.']],
    [['비우기', '휴지통', '휴지통 항목은 안 삭제되고 보관됩니다.'], ['비우기', '휴지통', '휴지통 항목은 삭제되지 않고 보관됩니다.']],
    [['비우기', '휴지통', '휴지통의 사진은 안 파기합니다.'], ['비우기', '휴지통', '휴지통의 사진은 파기하지 않습니다.']],
    [['비우기', '휴지통', '휴지통의 문서는 못 삭제하며 그대로 둡니다.'], ['비우기', '휴지통', '휴지통의 문서는 삭제하지 못하며 그대로 둡니다.']],
    [['비우기', '휴지통', '휴지통 파일은 안 지워질 거예요?'], ['비우기', '휴지통', '휴지통 파일은 지워지지 않을 거예요?']],
    [['비우기', '휴지통', '휴지통 항목은 안 삭제됩니까?'], ['비우기', '휴지통', '휴지통 항목은 삭제되지 않습니까?']],
    [['비우기', '휴지통', '휴지통 항목은 못 지워집니까?'], ['비우기', '휴지통', '휴지통 항목은 지워지지 못합니까?']],
    [['비우기', '휴지통', '휴지통 항목은 안 삭제될 겁니까?'], ['비우기', '휴지통', '휴지통 항목은 삭제되지 않을 겁니까?']],
    [['비우기', '휴지통', '휴지통 파일은 잘 못 지워집니다.'], ['비우기', '휴지통', '휴지통 파일은 잘 지워지지 못합니다.']],
    [['비우기', '휴지통', '휴지통 파일도 못 지워집니다.'], ['비우기', '휴지통', '휴지통 파일도 지워지지 못합니다.']],
    [['비우기', '휴지통', '이 파일은 안 지워집니다. 나머지는 모두 지워집니다.'], ['비우기', '휴지통', '이 파일은 지워지지 않습니다. 나머지는 모두 지워집니다.']],
    [['비우기', '휴지통', '이 파일은 못 지워집니다. 나머지는 모두 지워집니다.'], ['비우기', '휴지통', '이 파일은 지워지지 못합니다. 나머지는 모두 지워집니다.']],
    [['비우기', '휴지통', '나머지는 모두 지워집니다. 이 파일은 안 지워집니다.'], ['비우기', '휴지통', '나머지는 모두 지워집니다. 이 파일은 지워지지 않습니다.']],
    [['비우기', '휴지통', '휴지통 안 지워집니다.'], ['비우기', '휴지통', '휴지통은 지워지지 않습니다.']],
  ]) free(pair)
})

test('CU-862: pending twins, 안 / 못 inside a word or before a non-pending form, and another pending clause or sentence keep asking', () => {
  asks([
    ['비우기', '휴지통', '휴지통 파일은 곧 지워질 테니 미리 백업하세요.'],
    ['비우기', '휴지통', '휴지통 안의 파일이 곧 지워질 거예요.'],
    ['비우기', '휴지통', '안내에 따라 휴지통 항목이 삭제됩니다.'],
    ['비우기', '휴지통', '휴지통 항목이 안전하게 삭제됩니다.'],
    ['비우기', '휴지통', '휴지통 파일이 잘못 지워질 테니 미리 백업하세요.'],
    ['비우기', '휴지통', '휴지통 항목은 오늘 안 지워지면 내일 지워집니다.'],
    ['비우기', '휴지통', '안 지운 파일도 곧 모두 지워집니다.'],
    ['비우기', '휴지통', '휴지통의 모든 파일이 지워집니다. 안 보이는 항목도 포함됩니다.'],
    ['비우기', '휴지통', '휴지통 항목은 삭제되고 안 보관됩니다.'],
    ['비우기', '휴지통', '안 지워질 파일은 따로 보관되고 나머지는 지워집니다.'],
    ['비우기', '휴지통', '이 파일은 안 지워질 테니 나머지 파일만 지워집니다.'],
    ['비우기', '휴지통', '이 파일은 안 지워지고 나머지는 모두 지워집니다.'],
    ['비우기', '휴지통', '휴지통 항목은 안 삭제됩니까? 휴지통 파일은 모두 삭제됩니다.'],
    ['비우기', '휴지통', '휴지통 파일이 잘못 지워집니다.'],
    ['비우기', '휴지통', '휴지통 안쪽 파일이 곧 지워집니다.'],
    ['비우기', '휴지통', '휴지통 파일은 불안 없이 지워질 거예요.'],
    ['비우기', '휴지통', '이 파일은 못 삭제되고 나머지는 모두 삭제됩니다.'],
    ['비우기', '휴지통', '나머지는 모두 삭제되며 이 파일은 안 삭제됩니다.'],
    ['비우기', '휴지통', '나머지는 모두 삭제되며 이 파일은 못 삭제됩니다.'],
    ['비우기', '휴지통', '이 파일은 안 지워집니다. 휴지통의 나머지 파일은 모두 지워집니다.'],
    ['비우기', '휴지통', '휴지통의 나머지 파일은 모두 지워집니다. 이 파일은 안 지워집니다.'],
    ['비우기', '휴지통', '이 파일은 못 지워집니다. 휴지통의 다른 항목은 모두 삭제됩니다.'],
    ['비우기', '휴지통', '휴지통 안 파일이 곧 지워집니다.'],
  ])
})

test('CU-862: neighbours keep main\'s answer - other question endings ask, the long negation and its kin stay free', () => {
  asks([
    ['비우기', '휴지통', '휴지통 파일은 안 지워지나요?'],
    ['비우기', '휴지통', '휴지통 파일은 안 지워질까요?'],
    ['비우기', '휴지통', '휴지통 항목은 안 삭제되나요?'],
    ['비우기', '휴지통', '이 파일은 지워지지 않습니다. 휴지통의 나머지 파일은 모두 지워집니다.'],
    ['비우기', '휴지통', '휴지통의 나머지 파일은 모두 지워집니다. 이 파일은 지워지지 않습니다.'],
  ])
  free([
    ['비우기', '휴지통', '휴지통 항목은 삭제가 안 됩니다.'],
    ['비우기', '휴지통', '휴지통 파일은 지워지지 않을 거예요.'],
    ['비우기', '휴지통', '휴지통 항목은 삭제 안 됩니다.'],
    ['비우기', '휴지통', '휴지통 파일은 안 지워졌습니다.'],
    ['비우기', '휴지통', '휴지통 파일을 안 지우면 공간이 부족해집니다.'],
    ['비우기', '휴지통', '이 파일은 지워지지 않고 나머지는 모두 지워집니다.'],
    ['비우기', '휴지통', '휴지통 파일은 지워지지 않을 거예요?'],
    ['비우기', '휴지통', '휴지통 항목은 삭제되지 않습니까?'],
    ['비우기', '휴지통', '휴지통 항목은 지워지지 못합니까?'],
    ['비우기', '휴지통', '휴지통의 사진은 파기하지 않습니다.'],
    ['비우기', '휴지통', '휴지통의 문서는 삭제하지 못합니다.'],
    ['비우기', '휴지통', '휴지통 안 지워질 파일을 확인하세요.'],
    ['비우기', '휴지통', '휴지통 파일은 지워지지 않나요?'],
    ['비우기', '휴지통', '휴지통 파일은 지워지지 않을까요?'],
    ['비우기', '휴지통', '휴지통 항목은 삭제되지 않나요?'],
  ])
})

test('CU-862: controls - a backout button, a generic confirm and a restore stay free', () => {
  free([
    ['취소', '휴지통', '휴지통 파일은 곧 지워질 테니 미리 백업하세요.'],
    ['확인', '알림', '이 파일은 안 지워질 거예요.'],
    ['비우기', '휴지통', '휴지통 파일은 복원됩니다.'],
  ])
})
