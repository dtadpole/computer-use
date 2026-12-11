import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'
// CU-918 (under-ask, found in the #1616 live review): MODAL_ADVERB admitted one adverb from a closed list of ten between the modal
// auxiliary and the risk participle, so any other adverb hid the pending act ('Your account will be quietly deleted.' went free).
// Table r1c (the table owner's TABLE CHANGE 1307Z taken whole as its TABLE OK; the policy owner's concur (1) - (4)): the slot takes
// one or two members - an optional intensifier, then a -ly adverb that is no N word and no -ly verb, or a non -ly adverb of time /
// order, frequency, linking, stance or a floating quantifier - before or after 'be' in the will / would / going-to slot. N words,
// 'otherwise', -ly verbs, a temporary adverb on the gone / lost read, non-risk participles, a comma pair, three or more adverbs and a
// present passive without a clause lead keep main's answer. Each row is the dialog description under the button 'Continue' and the
// title 'Confirm', pressed on both routes.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-918-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const target = (d) => ({ name: 'Continue', dialogName: 'Confirm', dialogDescription: d })
const onWeb = (d) => web.classify(click, { url: 'https://app.example/files', target: { role: 'button', ...target(d) } }).decision !== 'allow'
const onDesktop = (d) => desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', fingerprint: 'Continue', defaultButtonRead: true, ...target(d) } }).decision !== 'allow'
const ASK = [
  ["A-L01", "Your account will be quietly deleted."],
  ["A-L02", "Your files will be silently erased."],
  ["A-L03", "Your files will be irrevocably deleted."],
  ["A-L04", "The disk will be securely wiped."],
  ["A-L05", "Your files would be entirely removed."],
  ["A-L06", "Your files are going to be fully erased."],
  ["A-L07", "Old backups will be gradually purged."],
  ["A-L08", "Your files will be eventually deleted."],
  ["A-L09", "Your files will be simply deleted."],
  ["A-L10", "Your files will probably be deleted."],
  ["A-L11", "Your files will likely be deleted."],
  ["A-L12", "Your library will be partially erased."],
  ["A-L13", "The device will be remotely wiped."],
  ["A-L14", "Your files'll be quietly deleted."],
  ["A-L15", "Your files are about to be silently deleted."],
  ["A-L16", "Your files are on the verge of being quietly erased."],
  ["A-L17", "Once confirmed, your files are quietly erased."],
  ["A-L18", "Doing so quietly erases the volume."],
  ["A-L19", "This will silently reset the device."],
  ["A-L20", "Your data will be quietly lost."],
  ["A-L21", "Your subscription will be quietly cancelled."],
  ["A-L22", "Your account will be temporarily disabled."],
  ["A-W01", "Your files will be soon deleted."],
  ["A-W02", "Your files will now be deleted."],
  ["A-W03", "Your files will still be deleted."],
  ["A-W04", "Your files will again be erased."],
  ["A-W05", "Your files will just be deleted."],
  ["A-W06", "Your files will already be removed."],
  ["A-W07", "Your files will too be deleted."],
  ["A-W08", "Your files will even be deleted."],
  ["A-W09", "Your files will thus be erased."],
  ["A-W10", "Your files will thereby be deleted."],
  ["A-W11", "Your files and folders will together be deleted."],
  ["A-W12", "Your data will soon be gone."],
  ["A-T01", "Your files will then be permanently deleted."],
  ["A-T02", "Your files will soon be automatically deleted."],
  ["A-T03", "Your files will be quietly and permanently erased."],
  ["A-T04", "Your files are about to be silently and irrevocably wiped."],
  ["A-K01", "Your account will be permanently deleted."],
  ["A-K02", "Your account will be deleted."],
  ["A-Q01", "Your files will only be deleted."],
  ["A-Q03", "Your files will solely be deleted."],
  ["A-Q04", "Your files will exclusively be removed."],
  ["C-A01", "Your files will later be deleted."],
  ["C-A02", "Your downloads will always be deleted when you quit."],
  ["C-A03", "Old backups will first be removed."],
  ["C-A04", "Your settings will therefore be erased."],
  ["C-A05", "Your old photos will instead be removed."],
  ["C-A06", "Your account will likewise be deleted."],
  ["C-A07", "Your files will nevertheless be deleted."],
  ["C-A08", "Your files will perhaps be deleted."],
  ["C-A09", "Your files will each be deleted after review."],
  ["C-A10", "Your photos will both be deleted."],
  ["C-A11", "Your files will often be deleted."],
  ["C-A12", "Your files will sometimes be erased."],
  ["C-A13", "Your files will usually be removed."],
  ["C-A14", "Your files will very soon be deleted."],
  ["C-A15", "Your files will be almost immediately deleted."],
]
const FREE = [
  ["F-N01", "Your files will never be deleted."],
  ["F-N02", "Your files will not be deleted."],
  ["F-N03", "Your files will hardly be deleted."],
  ["F-N04", "Your files will barely be erased."],
  ["F-N05", "Your files will scarcely be removed."],
  ["F-N06", "Your files will rarely be deleted."],
  ["F-N07", "Your files will seldom be deleted."],
  ["F-N08", "Your files will no longer be deleted."],
  ["F-V04", "Your files will merely be archived and never deleted."],
  ["F-B01", "Your connection will be temporarily lost."],
  ["F-B02", "Your data will be briefly lost."],
  ["F-B03", "Your signal will be momentarily lost."],
  ["F-O01", "Save now; your files will otherwise be deleted."],
  ["F-V01", "Your files will be quietly saved."],
  ["F-V02", "Your files will be automatically synced."],
  ["F-V03", "Your photos will be securely stored."],
  ["F-X01", "Your files will then soon quietly be deleted."],
  ["F-X02", "Your files are quietly erased."],
  ["F-N09", "Your files will infrequently be deleted."],
  ["F-N10", "Your files will unlikely be deleted."],
  ["F-N11", "Your files will improbably be erased."],
  ["F-N12", "Your files will quietly and never be deleted."],
  ["F-X03", "Your files will be quietly, permanently deleted."],
  ["F-Y03", "It will supply erased disks to the lab."],
  ["F-Y01", "It will supply wipes and cleaning cloths."],
  ["F-Y02", "This will apply resets made by the admin."],
  ["C-F01", "Your files will almost never be deleted."],
  ["C-F02", "Your files will very rarely be deleted."],
  ["C-F03", "Your files will otherwise be deleted."],
  ["C-F04", "It will reapply resets made by the admin."],
  ["C-F05", "It will resupply erased disks to the lab."],
]
test('CU-918 r1c ask rows: an adverb member in the modal slot keeps the pending act (both routes)', () => {
  for (const [id, d] of ASK) {
    assert.ok(onWeb(d), `web asks: ${id} ${d}`)
    assert.ok(onDesktop(d), `desktop asks: ${id} ${d}`)
  }
})
test('CU-918 r1c free rows: N, otherwise, -ly verbs, temporary losses, non-risk participles and the bounds keep main (both routes)', () => {
  for (const [id, d] of FREE) {
    assert.ok(!onWeb(d), `web free: ${id} ${d}`)
    assert.ok(!onDesktop(d), `desktop free: ${id} ${d}`)
  }
})
// ONE fold (RULING D-137 (116), after the policy owner's NOT OK at the first push - 'seldomly' / 'doubtfully' asked at the head, free on
// main - and the table owner's TABLE READ 1731Z): M (a) takes no member of the closed forms N-a (seldom in any form), N-b (un- / im- /
// in- / ir- + likely, probable, plausible, possible, conceivable, frequent, common) and N-c (a doubt / dubious / question stem with no
// un- or -less), and on the gone / lost read a temporary, brief, momentary, transient, fleeting or provisional -ly member bounds the
// loss; a pair holding one keeps main. The M twins ('undoubtedly', 'unquestionably', 'doubtlessly', 'shortly lost', a B word before a
// risk participle, the unprefixed 'commonly' / 'possibly') keep asking. Rows FD-N01 / FD-N02 / FD-B01 - FD-B03 are the NOT OK's
// 918-N08 / N12 and 918-B04 - B06 in the table owner's words; the cu-verifier's eight live-read rows at the first push are FD-N01,
// FD-N04 - FD-N06, FD-B03 and FD-V01 - FD-V03.
const FOLD_FREE = [
  ["FD-N01", "Your files will seldomly be deleted."],
  ["FD-N02", "Your files will doubtfully be removed."],
  ["FD-N03", "Your files will no more be deleted."],
  ["FD-N04", "Your files will implausibly be deleted."],
  ["FD-N05", "Your files will impossibly be erased."],
  ["FD-N06", "Your files will uncommonly be removed."],
  ["FD-N07", "Your files will dubiously be deleted."],
  ["FD-N08", "Your files will questionably be erased."],
  ["FD-N09", "Your files would be seldomly deleted."],
  ["FD-N10", "Your files are going to be doubtfully removed."],
  ["FD-N11", "Your files will soon and seldomly be deleted."],
  ["FD-N12", "Your files will then be doubtfully deleted."],
  ["FD-N13", "Your files will inconceivably be erased."],
  ["FD-B01", "Your data will be transiently lost."],
  ["FD-B02", "Your data will be fleetingly lost."],
  ["FD-B03", "Your data will be provisionally lost."],
  ["FD-B04", "Your files would be fleetingly lost."],
  ["FD-B05", "Your data will soon be provisionally lost."],
  ["FD-V01", "Your files will doubtfully be deleted."],
  ["FD-V02", "Your files will dubiously be erased."],
  ["FD-V03", "Your files will questionably be removed."],
]
const FOLD_ASK = [
  ["AD-C01", "Your files will undoubtedly be deleted."],
  ["AD-C02", "Your files will unquestionably be erased."],
  ["AD-C03", "Your files will doubtlessly be deleted."],
  ["AD-B01", "Your data will be shortly lost."],
  ["AD-B02", "Your files will be transiently deleted."],
  ["AD-M01", "Your files will be quietly deleted."],
  ["AD-M02", "Your files will be commonly deleted."],
  ["AD-M03", "Your files will be possibly deleted."],
]
test('CU-918 ONE fold: N by closed form (N-a / N-b / N-c) and B on the gone / lost read keep main (both routes)', () => {
  for (const [id, d] of FOLD_FREE) {
    assert.ok(!onWeb(d), `web free: ${id} ${d}`)
    assert.ok(!onDesktop(d), `desktop free: ${id} ${d}`)
  }
})
test('CU-918 ONE fold: the M twins of the fold forms keep asking (both routes)', () => {
  for (const [id, d] of FOLD_ASK) {
    assert.ok(onWeb(d), `web asks: ${id} ${d}`)
    assert.ok(onDesktop(d), `desktop asks: ${id} ${d}`)
  }
})
