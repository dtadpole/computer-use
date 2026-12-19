import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-633 (narrowing half; table r1a = r1 + the policy owner's concur (1) - (6); the D-108 rule-1 call of the coordinator's run decision
// 13:05Z): a bare English 'Cancel now' - the whole label, one optional final '.' or '!' - off a billing context is free, as bare 'Cancel',
// on an http(s) page whose URL (host, path, query, hash) holds no billing / subscribe / subscription(s) / membership(s) / plan(s) word
// starting at a word edge (a longer word so started keeps main, K26). Named limits: the desktop route keeps main's purchase (concur (2));
// a URL word keeps main (concur (3)); the locale twins and every billing-page answer are unchanged. Each row is a button click on the web
// route (W-bill: a billing page, W-off: a page with no billing word) and on the desktop route (D: createAppPolicy over an always-granted
// fixture app); the decision kind and its class.
const web = createPolicy({ sitePolicy: () => 'allow' })
const FIXTURE = 'ai.reflection.cu.fixture'
const dir = mkdtempSync(join(tmpdir(), 'cu-633n-'))
after(() => rmSync(dir, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(dir, 'approvals.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const W_BILL = 'https://shop.example.test/billing/plan'
const W_OFF = 'https://app.example.test/tasks/export'
const judged = (v) => [v.decision, v.class ?? null]
const onWeb = (name, url) => judged(web.classify(click, { url, target: { tag: 'button', role: 'button', name } }))
const onDesktop = (name) => judged(desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, fingerprint: name } }))
const FREE = ['allow', null]
const PURCHASE = ['confirm', 'purchase']
const DELETE = ['confirm', 'delete']
// One row on the routes it names: { wOff, d, wBill } -> the expected [decision, class] of each.
const row = (id, name, want) => {
  if (want.wOff) assert.deepEqual(onWeb(name, W_OFF), want.wOff, `${id} '${name}' W-off`)
  if (want.d) assert.deepEqual(onDesktop(name), want.d, `${id} '${name}' D`)
  if (want.wBill) assert.deepEqual(onWeb(name, W_BILL), want.wBill, `${id} '${name}' W-bill`)
}

test('CU-633 F1 - F5: the bare English Cancel now is free off a billing page; D keeps purchase, W-bill keeps delete', () => {
  for (const [id, name] of [['F1', 'Cancel now'], ['F2', 'Cancel now.'], ['F3', 'CANCEL NOW'], ['F4', 'cancel now!'], ['F5', 'Cancel   now ']]) {
    row(id, name, { wOff: FREE, d: PURCHASE, wBill: DELETE })
  }
})

test('CU-633 K1 - K4: another word or mark in or around the pair keeps main', () => {
  row('K1', 'Cancel now?', { wOff: PURCHASE, d: PURCHASE, wBill: DELETE })
  row('K2', 'Cancel it now', { wOff: PURCHASE, d: PURCHASE })
  row('K3', 'Cancel for now', { wOff: PURCHASE, d: PURCHASE })
  // K4 (TABLE NOTE 13:03:21Z): on a billing page 'Please cancel now' reads delete on main - a kept cell.
  row('K4', 'Please cancel now', { wOff: PURCHASE, d: PURCHASE, wBill: DELETE })
})

test('CU-633 K5 - K9: Cancel <noun> now keeps its class on every route', () => {
  for (const [id, name] of [['K5', 'Cancel order now'], ['K6', 'Cancel plan now'], ['K7', 'Cancel membership now']]) {
    row(id, name, { wOff: PURCHASE, d: PURCHASE, wBill: PURCHASE })
  }
  for (const [id, name] of [['K8', 'Cancel subscription now'], ['K9', 'Cancel my subscription now']]) {
    row(id, name, { wOff: DELETE, d: DELETE, wBill: DELETE })
  }
})

test('CU-633 K10: the eight locale twins are unchanged - delete on a billing page, free off it and on D', () => {
  for (const name of ['Jetzt kündigen', 'Annuler maintenant', 'Cancelar ahora', 'Nu opzeggen', 'Annulla ora', 'Cancelar agora', 'Şimdi iptal et', '立即取消']) {
    row('K10', name, { wOff: FREE, d: FREE, wBill: DELETE })
  }
})

test('CU-633 K11 - K18: the near misses stay free and the pay verbs keep purchase, on every route', () => {
  for (const [id, name] of [['K11', 'Cancel'], ['K12', 'Cancel immediately'], ['K13', 'Cancel right now'], ['K14', 'Cancel upload now'],
    ['K15', 'Cancel changes'], ['K16', 'Cancel now please']]) {
    row(id, name, { wOff: FREE, d: FREE, wBill: FREE })
  }
  for (const [id, name] of [['K17', 'Pay now'], ['K18', 'Buy now']]) row(id, name, { wOff: PURCHASE, d: PURCHASE, wBill: PURCHASE })
})

test('CU-633 K19: a billing host label is a billing page - delete', () => {
  assert.deepEqual(onWeb('Cancel now', 'https://billing.example.test/'), DELETE, "K19 'Cancel now' @ https://billing.example.test/")
})

test('CU-633 K20 - K25: a billing / subscription / plan word anywhere in the URL keeps main\'s purchase (concur (3))', () => {
  for (const [id, url] of [['K20', 'https://app.example.test/account/plan'], ['K21', 'https://app.example.test/settings?tab=billing'],
    ['K22', 'https://app.example.test/settings#subscription'], ['K23', 'https://app.example.test/manage-subscription'],
    ['K24', 'https://app.example.test/account/subscription-settings'], ['K25', 'https://app.example.test/billing-portal/home']]) {
    for (const name of ['Cancel now', 'Cancel now.']) assert.deepEqual(onWeb(name, url), PURCHASE, `${id} '${name}' @ ${url}`)
  }
})

test('CU-633 K26: a longer word starting at an edge with a URL word keeps main\'s purchase (D-136 (3), the safe side)', () => {
  assert.deepEqual(onWeb('Cancel now', 'https://app.example.test/billingsupport'), PURCHASE, "K26 'Cancel now' @ https://app.example.test/billingsupport")
})
