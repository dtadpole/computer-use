import assert from 'node:assert/strict'
import { after, test } from 'node:test'

import { createRunControl } from '../../_tools_/agent-core/control.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'
import { fakeLauncher, logged, scratchLocks, stopFake } from './harness.mjs'

/**
 * CU-448's driver half: a native row in an approved app - an AXRow or AXCell, or an AXGroup directly under an AXList, AXTable
 * or AXOutline - whose bounded descendant AXLink carries a dial scheme (tel, sip, sips, callto, facetime, facetime-audio) places
 * a call when clicked. The helper reports a boolean dialHref on the hit element, read from a verb-less hit up to three levels;
 * the driver passes it with inRow: true, so CU-443's existing gate asks submit on an app: context, like the browser's dial-row
 * rule. Boolean only (D-107): a string 'true' carries neither key. Outside the fingerprint. On the fake helper.
 */

const FIXTURE = 'ai.reflection.cu.fixture'
const locks = scratchLocks()
after(() => locks.remove())
const launchOnFake = fakeLauncher(locks, { apps: [FIXTURE] })
const at = (y) => ({ x: 100, y, width: 200, height: 20 })
// ROW is D1 without the helper's read: the same element, for the fingerprint check.
const ROW = { bundleId: FIXTURE, pid: 601, role: 'AXRow', subrole: null, title: 'Alex Kim', frame: at(100), secure: false }
const D1 = { ...ROW, dialHref: true }
const D2 = { ...ROW, role: 'AXCell', title: 'Mobile', frame: at(200), dialHref: true }
const D3 = { ...ROW, frame: at(300) }
const D4 = { ...ROW, frame: at(400), dialHref: 'true' }
// The helper's walk-up case: a verb-less text hit inside a dial row - the driver passes what the helper reports.
const D5 = { ...ROW, role: 'AXStaticText', frame: at(500), dialHref: true }

/** The targets the driver builds for `entries`, each inspected at its frame, on one fresh fake helper. */
async function targetsOn(entries) {
  const control = createRunControl()
  const elements = entries.map((element) => ({ rect: element.frame, element }))
  const { env, child } = await launchOnFake({
    displays: [{ id: 1, main: true, originPt: { x: 0, y: 0 }, sizePt: { width: 800, height: 600 }, scale: 1 }],
    apps: [{ bundleId: FIXTURE, pid: 601, title: 'Fixture', rect: { x: 0, y: 0, width: 800, height: 600 } }],
    frontmost: FIXTURE,
    elements,
  }, { control })
  await logged(child, 3)
  try {
    await env.addApp(FIXTURE)
    const targets = []
    for (const element of entries) targets.push(await env.inspectPoint({ x: 150, y: element.frame.y + 10 }))
    return targets
  } finally {
    await env.close()
    await stopFake(child)
  }
}

const policy = createPolicy({ sitePolicy: () => 'allow' })
const press = (target) => {
  const v = policy.classify({ type: 'click', x: 1, y: 1, button: 'left' }, { url: `app:${FIXTURE}`, target })
  return v.decision === 'allow' ? 'allow' : v.class
}

test('CU-448 driver: a row the helper reports dialHref on carries dialHref and inRow; no read or a non-boolean carries neither', async () => {
  const [d1, d2, d3, d4, d5] = await targetsOn([D1, D2, D3, D4, D5])
  for (const [label, target, role] of [['D1 AXRow', d1, 'AXRow'], ['D2 AXCell', d2, 'AXCell'], ['D5 AXStaticText in a row', d5, 'AXStaticText']]) {
    assert.equal(target.role, role, label)
    assert.equal(target.dialHref, true, `${label}: dialHref`)
    assert.equal(target.inRow, true, `${label}: inRow`)
  }
  for (const [label, target] of [['D3 no dialHref', d3], ['D4 dialHref as a string', d4]]) {
    assert.equal(target.role, 'AXRow', label)
    assert.equal('dialHref' in target, false, `${label}: no dialHref key`)
    assert.equal('inRow' in target, false, `${label}: no inRow key`)
  }
})

test('CU-448 policy: the dial row asks submit on an app: context; the row without the read and inRow alone stay free', async () => {
  const [d1, d3] = await targetsOn([D1, D3])
  assert.equal(press(d1), 'submit', 'D1: CU-443 (b) through inRow')
  assert.equal(press(d3), 'allow', 'D3: no dialHref')
  assert.equal(press({ role: 'AXRow', name: 'Alex Kim', inRow: true }), 'allow', 'inRow alone is no signal on an app: context')
})

test('CU-448 driver: dialHref stays outside the fingerprint', async () => {
  const [withRead] = await targetsOn([D1])
  const [withoutRead] = await targetsOn([ROW])
  assert.equal(withRead.dialHref, true)
  assert.equal('dialHref' in withoutRead, false)
  assert.equal(typeof withRead.fingerprint, 'string')
  assert.equal(withRead.fingerprint, withoutRead.fingerprint, 'the same row with or without the read is one target')
})
