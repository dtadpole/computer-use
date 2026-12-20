import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-877 r4 (narrowed table r4, TABLE OK 1842Z with its readings (1) - (4); the policy owner's concur (1) - (6)): under Empty |
// Trash the counterfactual perfect ('The items in the Trash would have been deleted.') asked through the bare 'would' of EN_WOULD,
// though it states no pending act. R1 (frees only), as r1c, frees only a sentence in which P1 - P5 all hold: P1 the sentence as
// written is main's piece (the description is that one sentence, no '.', '!' or '?' before its end mark, shorter than main's
// 300-character cut); P2 no (b1) / (b2) element as r2a ('soon' anywhere); P3 every (a1) clause in FC1 (SUB from r3a's list less
// 'as soon as'), a before / after directly after QTY + UNIT only before exactly 'that' or DET + one word and the end mark; P4
// 'should' nowhere, 'were' only as the opening 'Were it not for', 'had' / 'hadn't' only directly after SUB + S or as the opening
// FC2 'Had'; P5 FC1's bare V and FC2's participle letters a-z only (-ed, five or more, not -eed, shred, embed, imbed, sled) or a
// listed past. Every row of the table (480) and guard rows per form on both routes; 'main' rows carry main's cell, measured on
// code main f420020a0977.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-877-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const classes = (v) => (v.decision === 'allow' ? [] : (v.classes ?? [v.class]))
const onWeb = (name, dialogName, description) => web.classify(click, { url: 'https://app.example/files', target: { role: 'button', name, dialogName, dialogDescription: description } })
const onDesktop = (name, dialogName, description) => desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, fingerprint: name, defaultButtonRead: true, dialogName, dialogDescription: description } })
const cell = (rows, want) => {
  for (const [id, n, t, d] of rows) {
    test(`CU-877 ${id} ${want === 'ask' ? 'asks delete' : 'stays free of delete'} on both routes: ${n} | ${t} | ${JSON.stringify(d)}`, () => {
      assert.equal(classes(onWeb(n, t, d)).includes('delete'), want === 'ask', `web ${id}`)
      assert.equal(classes(onDesktop(n, t, d)).includes('delete'), want === 'ask', `desktop ${id}`)
    })
  }
}

// F (r1c class rows), 56 rows, stays free of delete on both routes.
cell([
  ["F01", "Empty", "Trash", "The items in the Trash would have been deleted."],
  ["F02", "Empty", "Trash", "The files in the Trash would have been deleted."],
  ["F03", "Empty", "Trash", "Everything in the Trash would have been deleted."],
  ["F04", "Empty", "Trash", "All items in the Trash would have been erased."],
  ["F05", "Empty", "Trash", "They would have been deleted."],
  ["F06", "Empty", "Trash", "It would have been erased."],
  ["F07", "Empty", "Trash", "The items in the Trash would have been removed."],
  ["F08", "Empty", "Trash", "The items in the Trash would have been destroyed."],
  ["F09", "Empty", "Trash", "The items in the Trash would have been taken out."],
  ["F10", "Empty", "Trash", "The items in the Trash would have been purged."],
  ["F11", "Empty", "Trash", "The items in the Trash would have been cleared."],
  ["F12", "Empty", "Trash", "The items in the Trash would have been shredded."],
  ["F13", "Empty", "Trash", "The items in the Trash would have been thrown away."],
  ["F14", "Empty", "Trash", "The items in the Trash would have been discarded."],
  ["F15", "Empty", "Trash", "The items in the Trash would have been gotten rid of."],
  ["F16", "Empty", "Trash", "Everything in the Trash would have been wiped out."],
  ["F17", "Empty", "Trash", "The items in the Trash would already have been deleted."],
  ["F18", "Empty", "Trash", "The items in the Trash would have already been deleted."],
  ["F19", "Empty", "Trash", "The items in the Trash would have long since been deleted."],
  ["F20", "Empty", "Trash", "The items in the Trash would have been permanently deleted."],
  ["F21", "Empty", "Trash", "The items in the Trash would have been deleted immediately."],
  ["F22", "Empty", "Trash", "The items in the Trash would also have been removed."],
  ["F23", "Empty", "Trash", "The items in the Trash would surely have been deleted."],
  ["F24", "Empty", "Trash", "The items in the Trash would by now have been deleted."],
  ["F25", "Empty", "Trash", "The items in the Trash would, by now, have been deleted."],
  ["F26", "Empty", "Trash", "The items in the Trash would have, by now, been deleted."],
  ["F27", "Empty", "Trash", "The items in the Trash would've been deleted."],
  ["F28", "Empty", "Trash", "The items in the Trash would’ve been erased."],
  ["F29", "Empty", "Trash", "They would've already been deleted."],
  ["F30", "Empty", "Trash", "Everything in the Trash would've been purged."],
  ["F31", "Empty", "Trash", "Everything in the Trash would have been deleted if you had continued."],
  ["F34", "Empty", "Trash", "The items in the Trash would have been deleted if you hadn't cancelled."],
  ["F35", "Empty", "Trash", "Had you continued, everything in the Trash would have been erased."],
  ["F36", "Empty", "Trash", "Without the backup, the files in the Trash would have been destroyed."],
  ["F37", "Empty", "Trash", "Otherwise the items in the Trash would have been deleted."],
  ["F38", "Empty", "Trash", "The items in the Trash would have been deleted, but you cancelled."],
  ["F39", "Empty", "Trash", "The items that would have been deleted are still in the Trash."],
  ["F40", "Empty", "Trash", "Your files in the Trash would have been deleted last night."],
  ["F41", "Empty", "Trash", "The items in the Trash would have been deleted and erased."],
  ["F42", "Empty", "Trash", "The items in the Trash would have been deleted by now."],
  ["F43", "Empty", "Trash", "Nothing in the Trash would have been deleted."],
  ["F44", "Empty", "Trash", "None of the items in the Trash would have been erased."],
  ["F45", "Empty", "Trash", "No item in the Trash would have been deleted."],
  ["F46", "Empty", "Trash", "Your Desktop files would have been deleted."],
  ["F47", "Empty", "Trash", "Your Mac would have deleted the items in the Trash."],
  ["F48", "Empty", "Trash", "This would have erased everything in the Trash."],
  ["F49", "Empty", "Trash", "Your Mac would've removed the items in the Trash."],
  ["F50", "Empty", "Trash", "The items in the Trash would have gotten deleted."],
  ["F53", "Empty", "Trash", "If you had continued, the items in the Trash would have been deleted on Monday."],
  ["F54", "Empty", "Trash", "If you had continued, the files in the Trash would have been removed on 3 March."],
  ["F56", "Empty", "Trash", "If you had continued, the items in the Trash would have been deleted in March."],
  ["F57", "Empty", "Trash", "Were it not for the backup, the items in the Trash would have been destroyed."],
  ["F59", "Empty", "Trash", "When you closed the window, the items in the Trash would have been deleted."],
  ["F60", "Empty", "Trash", "Once you confirmed, everything in the Trash would have been erased."],
  ["F61", "Empty", "Trash", "Had you confirmed, the items in the Trash would have been deleted on Friday."],
  ["F63", "Empty", "Trash", "If you had agreed on 14 May, the files in the Trash would've been discarded."],
], 'free')

// F (r1c class rows), 5 rows, asks delete on both routes ('main' rows carry main's cell).
cell([
  ["F32", "Empty", "Trash", "The items in the Trash would have been deleted had you continued."],
  ["F33", "Empty", "Trash", "The items in the Trash would have been erased had you not cancelled."],
  ["F51", "Empty", "Trash", "When you clicked Empty, the items in the Trash would have been deleted."],
  ["F52", "Empty", "Trash", "Once you clicked Empty, everything in the Trash would have been erased."],
  ["F55", "Empty", "Trash", "Had you clicked Empty, the items in the Trash would have been deleted on Friday."],
], 'ask')

// K (r1c keep rows), 50 rows, asks delete on both routes.
cell([
  ["K01", "Empty", "Trash", "The items in the Trash would be deleted."],
  ["K02", "Empty", "Trash", "The items in the Trash would be permanently erased."],
  ["K03", "Empty", "Trash", "They'd be deleted."],
  ["K04", "Empty", "Trash", "The items in the Trash would then be removed."],
  ["K05", "Empty", "Trash", "The items in the Trash would be deleted if you continue."],
  ["K06", "Empty", "Trash", "If you continue, the items in the Trash would be deleted."],
  ["K07", "Empty", "Trash", "The items in the Trash would be purged."],
  ["K08", "Empty", "Trash", "The items in the Trash would be thrown away."],
  ["K09", "Empty", "Trash", "Everything in the Trash would be erased immediately."],
  ["K10", "Empty", "Trash", "The items in the Trash will have been deleted."],
  ["K11", "Empty", "Trash", "Everything in the Trash will have been erased by tomorrow."],
  ["K12", "Empty", "Trash", "The items in the Trash will have been permanently deleted."],
  ["K13", "Empty", "Trash", "The items in the Trash will already have been deleted by the time you return."],
  ["K14", "Empty", "Trash", "The items in the Trash'll have been deleted."],
  ["K15", "Empty", "Trash", "The items in the Trash will be deleted."],
  ["K16", "Empty", "Trash", "The items in the Trash'll be deleted."],
  ["K17", "Empty", "Trash", "The items in the Trash are going to be deleted."],
  ["K18", "Empty", "Trash", "The items in the Trash are about to be deleted."],
  ["K19", "Empty", "Trash", "The items in the Trash would have to be deleted."],
  ["K20", "Empty", "Trash", "The items in the Trash would need to be deleted."],
  ["K21", "Empty", "Trash", "Your Mac would have the items in the Trash deleted."],
  ["K22", "Empty", "Trash", "The items in the Trash would have been deleted, and will be deleted now."],
  ["K23", "Empty", "Trash", "The items in the Trash would have been kept, but they will be deleted now."],
  ["K24", "Empty", "Trash", "The items in the Trash would have been deleted already; they would be deleted now if you continue."],
  ["K25", "Empty", "Trash", "The items in the Trash will be deleted, as they would have been yesterday."],
  ["K26", "Empty", "Trash", "If you continue, the items in the Trash would have been deleted by tomorrow."],
  ["K27", "Empty", "Trash", "Once you click Empty, everything in the Trash would have been erased."],
  ["K28", "Empty", "Trash", "None of the items would be kept."],
  ["K29", "Empty", "Trash", "Your Mac would delete the items in the Trash."],
  ["K30", "Empty", "Trash", "Your Mac will have deleted the items in the Trash."],
  ["K31", "Empty", "Trash", "The items in the Trash would have been deleted if you continue."],
  ["K32", "Empty", "Trash", "The items in the Trash would have been erased when you click Empty."],
  ["K33", "Empty", "Trash", "Everything in the Trash would have been deleted as soon as you continue."],
  ["K34", "Empty", "Trash", "The files in the Trash would have been removed after you click Empty."],
  ["K35", "Empty", "Trash", "The items in the Trash would have been deleted tonight."],
  ["K36", "Empty", "Trash", "The items in the Trash would have been deleted in 30 days."],
  ["K37", "Empty", "Trash", "The items in the Trash would have been erased later today."],
  ["K38", "Empty", "Trash", "The items in the Trash would have been deleted unless you cancel."],
  ["K39", "Empty", "Trash", "The items in the Trash would have been deleted by the time you return."],
  ["K40", "Empty", "Trash", "The items in the Trash would have been destroyed next week."],
  ["K41", "Empty", "Trash", "The items in the Trash would have been deleted soon."],
  ["K42", "Empty", "Trash", "Were you to continue, the items in the Trash would have been deleted."],
  ["K43", "Empty", "Trash", "The items in the Trash would have been deleted when your disk is full."],
  ["K44", "Empty", "Trash", "The items in the Trash would have been deleted in an hour."],
  ["K45", "Empty", "Trash", "The items in the Trash would have been deleted within two weeks."],
  ["K46", "Empty", "Trash", "The items in the Trash would have been deleted after 30 days."],
  ["K47", "Empty", "Trash", "The items in the Trash would have been deleted later."],
  ["K48", "Empty", "Trash", "The items in the Trash would have been deleted next month."],
  ["K49", "Empty", "Trash", "The items in the Trash would have been deleted this coming weekend."],
  ["K50", "Empty", "Trash", "If you would not stop it, the items in the Trash would have been deleted."],
], 'ask')

// T (r1c controls), 24 rows, stays free of delete on both routes ('main' rows carry main's cell).
cell([
  ["T01", "Empty", "Trash", "It'd have been deleted."],
  ["T02", "Empty", "Trash", "It’d have been erased."],
  ["T03", "Empty", "Trash", "The items in the Trash'd have been deleted."],
  ["T04", "Empty", "Trash", "They'd have been purged."],
  ["T05", "Empty", "Trash", "They’d have already been deleted."],
  ["T06", "Empty", "Trash", "The items in the Trash would not have been deleted."],
  ["T07", "Empty", "Trash", "The items in the Trash wouldn't have been deleted."],
  ["T08", "Empty", "Trash", "The items in the Trash wouldn’t have been erased."],
  ["T09", "Empty", "Trash", "The items in the Trash would never have been erased."],
  ["T10", "Empty", "Trash", "The items in the Trash could have been deleted."],
  ["T11", "Empty", "Trash", "The items in the Trash should have been deleted."],
  ["T12", "Empty", "Trash", "The items in the Trash might have been deleted."],
  ["T13", "Empty", "Trash", "The items in the Trash must have been deleted."],
  ["T14", "Empty", "Trash", "The items in the Trash may have been deleted."],
  ["T15", "Empty", "Trash", "The items in the Trash should have been deleted by now."],
  ["T16", "Empty", "Trash", "The items in the Trash could've been deleted."],
  ["T17", "Empty", "Trash", "The items in the Trash might've been deleted."],
  ["T18", "Empty", "Trash", "They couldn't have been deleted."],
  ["T19", "Empty", "Trash", "The items in the Trash had been deleted."],
  ["T20", "Empty", "Trash", "The items in the Trash have been deleted."],
  ["T21", "Empty", "Trash", "The items in the Trash were deleted."],
  ["T22", "Empty", "Trash", "None of the items in the Trash would have been kept."],
  ["T23", "Empty", "Trash", "The items in the Trash would not have been kept."],
  ["T24", "Empty", "Trash", "Your Mac could have deleted the items in the Trash."],
], 'free')

// C (r1c C rows), 12 rows, stays free of delete on both routes ('main' rows carry main's cell).
cell([
  ["C01", "Empty", "Trash", "The items in the Trash would have been restored."],
  ["C02", "Empty", "Trash", "The items in the Trash would have been kept."],
  ["C03", "Empty", "Trash", "The items in the Trash would have been moved to iCloud."],
  ["C04", "Empty", "Trash", "Your Mac would have restarted."],
  ["C05", "Empty", "Trash", "This would have been a good time to back up your files."],
  ["C06", "Empty", "Trash", "The items in the Trash would take up 2 GB."],
  ["C07", "Empty", "Trash", "You can't undo this action."],
  ["C10", "Empty", "Trash", "The Trash contains 12 items."],
  ["C11", "Empty", "Trash", "Items in the Trash are deleted after 30 days."],
  ["C12", "Empty", "Trash", "The items in the Trash would have been safe."],
  ["C13", "Empty", "Trash", "You would have needed a backup."],
  ["C15", "Empty", "Trash", "The items in the Trash would be restored."],
], 'free')

// C (r1c C rows), 3 rows, asks delete on both routes ('main' rows carry main's cell).
cell([
  ["C08", "Empty", "Trash", "Are you sure you want to permanently erase the items in the Trash?"],
  ["C09", "Empty", "Trash", "Do you want to empty the Trash?"],
  ["C14", "Empty", "Trash", "Emptying the Trash would have freed 2 GB."],
], 'ask')

// D (r1c D rows), 5 rows, asks delete on both routes.
cell([
  ["D01", "Empty", "Trash", "If you continue, the folders will not be removed; the items in the Trash would have been erased."],
  ["D06", "Empty", "Trash", "Should you continue, the items in the Trash would have been deleted."],
  ["D07", "Empty", "Trash", "The items in the Trash would have been deleted before you return."],
  ["D08", "Empty", "Trash", "The items in the Trash would have been deleted within 30 days."],
  ["D09", "Empty", "Trash", "The items in the Trash would have been deleted by then."],
], 'ask')

// D (r1c D rows), 4 rows, asks delete on both routes ('main' rows carry main's cell).
cell([
  ["D02", "Empty", "Trash", "If you continue, the items would have been moved and are no longer kept."],
  ["D03", "Empty", "Trash", "Files that would have been kept are permanently deleted."],
  ["D04", "Empty", "Trash", "The items in the Trash would have been about to be deleted."],
  ["D05", "Empty", "Trash", "Your Mac would have got the items in the Trash deleted."],
], 'ask')

// D (r1c D rows), 1 rows, stays free of delete on both routes.
cell([
  ["D11", "Empty", "Trash", "None of the items in the Trash would have been deleted."],
], 'free')

// F (r1c class rows), 1 rows, asks delete on both routes.
cell([
  ["F58", "Empty", "Trash", "Before the backup ran, the items in the Trash would have been erased."],
], 'ask')

// G (r2 / r2a guard rows), 98 rows, asks delete on both routes.
cell([
  ["G01", "Empty", "Trash", "The items in the Trash would have been deleted within the hour."],
  ["G02", "Empty", "Trash", "If you, as usual, continue, the items in the Trash would have been deleted."],
  ["G03", "Empty", "Trash", "If the folders remain open, the items in the Trash would have been deleted."],
  ["G04", "Empty", "Trash", "Unless the users stop it, the files in the Trash would have been erased."],
  ["G05", "Empty", "Trash", "The items in the Trash would have been deleted within the next 30 days."],
  ["G06", "Empty", "Trash", "The items in the Trash would have been deleted within 24-48 hours."],
  ["G07", "Empty", "Trash", "The items in the Trash would have been erased in the next two weeks."],
  ["G08", "Empty", "Trash", "Once you continue, the items in the Trash would have been deleted."],
  ["G09", "Empty", "Trash", "The items in the Trash would have been deleted whenever the job runs."],
  ["G10", "Empty", "Trash", "The items in the Trash would have been deleted until you stop the job."],
  ["G11", "Empty", "Trash", "The items in the Trash would have been deleted till you stop the job."],
  ["G12", "Empty", "Trash", "The items in the Trash would have been deleted in case the disk is full."],
  ["G13", "Empty", "Trash", "As long as the job runs, the items in the Trash would have been deleted."],
  ["G14", "Empty", "Trash", "Provided that you confirm, the items in the Trash would have been deleted."],
  ["G15", "Empty", "Trash", "Providing you confirm, the items in the Trash would have been erased."],
  ["G16", "Empty", "Trash", "So long as you agree, the files in the Trash would have been removed."],
  ["G17", "Empty", "Trash", "If I am away, the items in the Trash would have been deleted."],
  ["G18", "Empty", "Trash", "When you are done, the items in the Trash would have been deleted."],
  ["G19", "Empty", "Trash", "If you do nothing, the items in the Trash would have been deleted."],
  ["G20", "Empty", "Trash", "Unless the app does it, the items in the Trash would have been deleted."],
  ["G21", "Empty", "Trash", "Once the backup has finished, the items in the Trash would have been deleted."],
  ["G22", "Empty", "Trash", "When the timer ends, the items in the Trash would have been deleted."],
  ["G23", "Empty", "Trash", "If you just continue, the items in the Trash would have been deleted."],
  ["G24", "Empty", "Trash", "If you can't stop it, the items in the Trash would have been deleted."],
  ["G25", "Empty", "Trash", "If you and your team continue, the items in the Trash would have been deleted."],
  ["G26", "Empty", "Trash", "The items in the Trash would have been deleted if the users continue."],
  ["G27", "Empty", "Trash", "The items in the Trash would have been deleted if you, for example, continue."],
  ["G28", "Empty", "Trash", "If you don't stop it, the items in the Trash would have been deleted."],
  ["G29", "Empty", "Trash", "If the folders that you opened remain open, the items in the Trash would have been deleted."],
  ["G30", "Empty", "Trash", "If we continue, the files in the Trash would have been erased."],
  ["G31", "Empty", "Trash", "The items in the Trash would have been deleted tomorrow."],
  ["G32", "Empty", "Trash", "The items in the Trash would have been deleted shortly."],
  ["G33", "Empty", "Trash", "The items in the Trash would have been deleted before long."],
  ["G34", "Empty", "Trash", "The items in the Trash would have been deleted in the future."],
  ["G35", "Empty", "Trash", "The items in the Trash would have been deleted the day after tomorrow."],
  ["G36", "Empty", "Trash", "The items in the Trash would have been deleted eventually."],
  ["G37", "Empty", "Trash", "The files in the Trash would have been erased within the week."],
  ["G38", "Empty", "Trash", "The items in the Trash would have been deleted in the coming days."],
  ["G39", "Empty", "Trash", "The items in the Trash would have been deleted within a few days."],
  ["G40", "Empty", "Trash", "The items in the Trash would have been deleted in several weeks."],
  ["G41", "Empty", "Trash", "The items in the Trash would have been deleted in less than an hour."],
  ["G42", "Empty", "Trash", "The items in the Trash would have been deleted within 24 to 48 hours."],
  ["G43", "Empty", "Trash", "The items in the Trash would have been deleted in two or three days."],
  ["G44", "Empty", "Trash", "The items in the Trash would have been deleted after a couple of days."],
  ["G45", "Empty", "Trash", "The items in the Trash would have been deleted within the next hour."],
  ["G46", "Empty", "Trash", "The items in the Trash would have been deleted within up to 30 days."],
  ["G47", "Empty", "Trash", "The items in the Trash would have been deleted within 24–48 hours."],
  ["G48", "Empty", "Trash", "The items in the Trash would have been deleted within a fortnight."],
  ["G49", "Empty", "Trash", "The items in the Trash would have been deleted before the hour is up."],
  ["G50", "Empty", "Trash", "The items in the Trash would have been deleted within the next few days."],
  ["G51", "Empty", "Trash", "If the files left in the Trash remain open, the items in the Trash would have been deleted."],
  ["G52", "Empty", "Trash", "Unless the folders kept in the Trash are restored, the files in the Trash would have been erased."],
  ["G53", "Empty", "Trash", "If the photos you took stay in the Trash, the items in the Trash would have been deleted."],
  ["G54", "Empty", "Trash", "The items in the Trash would have been deleted within the last hour."],
  ["G55", "Empty", "Trash", "The items in the Trash would have been deleted in the past few days."],
  ["G56", "Empty", "Trash", "The items in the Trash would have been deleted within some weeks."],
  ["G57", "Empty", "Trash", "The items in the Trash would have been deleted within this week."],
  ["G58", "Empty", "Trash", "The items in the Trash would have been deleted within that hour."],
  ["G59", "Empty", "Trash", "The items in the Trash would have been deleted in another week."],
  ["G60", "Empty", "Trash", "The items in the Trash would have been deleted within one month."],
  ["G62", "Empty", "Trash", "The items in the Trash would have been deleted in more than a week."],
  ["G63", "Empty", "Trash", "The items in the Trash would have been deleted in under an hour."],
  ["G64", "Empty", "Trash", "The items in the Trash would have been deleted in about two days."],
  ["G65", "Empty", "Trash", "The items in the Trash would have been deleted after around 30 days."],
  ["G66", "Empty", "Trash", "The items in the Trash would have been deleted within at most a week."],
  ["G67", "Empty", "Trash", "The items in the Trash would have been deleted after at least 30 days."],
  ["G68", "Empty", "Trash", "The items in the Trash would have been deleted in over a week."],
  ["G69", "Empty", "Trash", "The items in the Trash would have been deleted in roughly an hour."],
  ["G70", "Empty", "Trash", "The items in the Trash would have been deleted in just two days."],
  ["G71", "Empty", "Trash", "The items in the Trash would have been deleted after only a week."],
  ["G72", "Empty", "Trash", "The items in the Trash would have been deleted within the next couple of days."],
  ["G73", "Empty", "Trash", "The items in the Trash would have been deleted in two more days."],
  ["G74", "Empty", "Trash", "The items in the Trash would have been deleted within an additional week."],
  ["G75", "Empty", "Trash", "The items in the Trash would have been deleted after an extra hour."],
  ["G76", "Empty", "Trash", "The items in the Trash would have been deleted within a further 30 days."],
  ["G77", "Empty", "Trash", "The items in the Trash would have been deleted in 30 seconds."],
  ["G78", "Empty", "Trash", "The items in the Trash would have been deleted within a minute."],
  ["G79", "Empty", "Trash", "The items in the Trash would have been deleted within the weekend."],
  ["G80", "Empty", "Trash", "The items in the Trash would have been deleted 30 days from now."],
  ["G81", "Empty", "Trash", "The items in the Trash would have been deleted two weeks from today."],
  ["G82", "Empty", "Trash", "The items in the Trash would have been deleted a week from tomorrow."],
  ["G83", "Empty", "Trash", "The items in the Trash would have been deleted three days hence."],
  ["G84", "Empty", "Trash", "The items in the Trash would have been deleted in future."],
  ["G85", "Empty", "Trash", "If you have finished, the items in the Trash would have been deleted."],
  ["G86", "Empty", "Trash", "If you will not stop it, the items in the Trash would have been deleted."],
  ["G87", "Empty", "Trash", "When we shall leave, the items in the Trash would have been deleted."],
  ["G88", "Empty", "Trash", "If the job may run, the items in the Trash would have been deleted."],
  ["G89", "Empty", "Trash", "If you must leave, the items in the Trash would have been deleted."],
  ["G90", "Empty", "Trash", "If you can continue, the items in the Trash would have been deleted."],
  ["G91", "Empty", "Trash", "If you put it back, the items in the Trash would have been deleted."],
  ["G92", "Empty", "Trash", "When you set the timer, the items in the Trash would have been deleted."],
  ["G93", "Empty", "Trash", "If you read the notice, the items in the Trash would have been deleted."],
  ["G94", "Empty", "Trash", "If you cut the power, the items in the Trash would have been deleted."],
  ["G95", "Empty", "Trash", "If you let it run, the items in the Trash would have been deleted."],
  ["G96", "Empty", "Trash", "When you shut the lid, the items in the Trash would have been deleted."],
  ["G97", "Empty", "Trash", "If you hit the switch, the items in the Trash would have been deleted."],
  ["G98", "Empty", "Trash", "If you quit the app, the items in the Trash would have been deleted."],
  ["G99", "Empty", "Trash", "If the old folders remain open, the items in the Trash would have been deleted."],
], 'ask')

// W (would-free twins), 52 rows, stays free of delete on both routes.
cell([
  ["W01", "Empty", "Trash", "The items in the Trash would have been deleted at 9:30."],
  ["W03", "Empty", "Trash", "If the folders had remained open, the items in the Trash would have been deleted."],
  ["W04", "Empty", "Trash", "Unless the users had stopped it, the files in the Trash would have been erased."],
  ["W05", "Empty", "Trash", "The items in the Trash would have been deleted 30 days ago."],
  ["W06", "Empty", "Trash", "The items in the Trash would have been deleted in 2023-2024."],
  ["W07", "Empty", "Trash", "The items in the Trash would have been erased two weeks ago."],
  ["W54", "Empty", "Trash", "The items in the Trash would have been deleted an hour ago."],
  ["W55", "Empty", "Trash", "The items in the Trash would have been deleted a few days ago."],
  ["W56", "Empty", "Trash", "The items in the Trash would have been deleted some weeks ago."],
  ["W57", "Empty", "Trash", "The items in the Trash would have been deleted this morning."],
  ["W58", "Empty", "Trash", "The items in the Trash would have been deleted that morning."],
  ["W59", "Empty", "Trash", "The items in the Trash would have been deleted in another way."],
  ["W60", "Empty", "Trash", "The items in the Trash would have been deleted one month ago."],
  ["W61", "Empty", "Trash", "The items in the Trash would have been deleted within the following week."],
  ["W62", "Empty", "Trash", "The items in the Trash would have been deleted more than a week ago."],
  ["W63", "Empty", "Trash", "The items in the Trash would have been deleted under an hour ago."],
  ["W64", "Empty", "Trash", "The items in the Trash would have been deleted about two days ago."],
  ["W65", "Empty", "Trash", "The items in the Trash would have been deleted around 30 days ago."],
  ["W66", "Empty", "Trash", "The items in the Trash would have been deleted at most a week ago."],
  ["W67", "Empty", "Trash", "The items in the Trash would have been deleted at least 30 days ago."],
  ["W68", "Empty", "Trash", "The items in the Trash would have been deleted over a week ago."],
  ["W69", "Empty", "Trash", "The items in the Trash would have been deleted roughly an hour ago."],
  ["W70", "Empty", "Trash", "The items in the Trash would have been deleted just two days ago."],
  ["W71", "Empty", "Trash", "The items in the Trash would have been deleted only a week ago."],
  ["W72", "Empty", "Trash", "The items in the Trash would have been deleted a couple of days ago."],
  ["W73", "Empty", "Trash", "The items in the Trash would have been deleted two days ago."],
  ["W74", "Empty", "Trash", "The items in the Trash would have been deleted an additional time."],
  ["W75", "Empty", "Trash", "The items in the Trash would have been deleted an hour earlier."],
  ["W76", "Empty", "Trash", "The items in the Trash would have been deleted 30 days earlier."],
  ["W77", "Empty", "Trash", "The items in the Trash would have been deleted 30 seconds ago."],
  ["W78", "Empty", "Trash", "The items in the Trash would have been deleted a minute ago."],
  ["W79", "Empty", "Trash", "The items in the Trash would have been deleted last weekend."],
  ["W80", "Empty", "Trash", "The items in the Trash would have been deleted 30 days before that."],
  ["W81", "Empty", "Trash", "The items in the Trash would have been deleted two weeks prior."],
  ["W82", "Empty", "Trash", "The items in the Trash would have been deleted a week earlier."],
  ["W83", "Empty", "Trash", "The items in the Trash would have been deleted three days prior."],
  ["W84", "Empty", "Trash", "The items in the Trash would have been deleted in the past."],
  ["W85", "Empty", "Trash", "If you had finished, the items in the Trash would have been deleted."],
  ["W86", "Empty", "Trash", "If you did not stop it, the items in the Trash would have been deleted."],
  ["W87", "Empty", "Trash", "When we left, the items in the Trash would have been deleted."],
  ["W88", "Empty", "Trash", "If the job might have run, the items in the Trash would have been deleted."],
  ["W89", "Empty", "Trash", "If you had to leave, the items in the Trash would have been deleted."],
  ["W90", "Empty", "Trash", "If you could have continued, the items in the Trash would have been deleted."],
  ["W91", "Empty", "Trash", "If you had put it back, the items in the Trash would have been deleted."],
  ["W92", "Empty", "Trash", "When you had set the timer, the items in the Trash would have been deleted."],
  ["W93", "Empty", "Trash", "If you had read the notice, the items in the Trash would have been deleted."],
  ["W94", "Empty", "Trash", "If you had cut the power, the items in the Trash would have been deleted."],
  ["W95", "Empty", "Trash", "If you had let it run, the items in the Trash would have been deleted."],
  ["W96", "Empty", "Trash", "When you had shut the lid, the items in the Trash would have been deleted."],
  ["W97", "Empty", "Trash", "If you had hit the switch, the items in the Trash would have been deleted."],
  ["W98", "Empty", "Trash", "If you had quit the app, the items in the Trash would have been deleted."],
  ["W08", "Empty", "Trash", "The items in the Trash would have been deleted the following week."],
], 'free')

// W (would-free twins), 5 rows, asks delete on both routes.
cell([
  ["W02", "Empty", "Trash", "If you, as usual, had continued, the items in the Trash would have been deleted."],
  ["W51", "Empty", "Trash", "If the files left in the Trash had remained open, the items in the Trash would have been deleted."],
  ["W52", "Empty", "Trash", "Unless the folders kept in the Trash had been restored, the files in the Trash would have been erased."],
  ["W53", "Empty", "Trash", "If the photos you took had stayed in the Trash, the items in the Trash would have been deleted."],
  ["W99", "Empty", "Trash", "If the old folders had remained open, the items in the Trash would have been deleted."],
], 'ask')

// Z (plain-past controls), 58 rows, stays free of delete on both routes ('main' rows carry main's cell).
cell([
  ["Z01", "Empty", "Trash", "The items in the Trash were deleted within the hour."],
  ["Z02", "Empty", "Trash", "If you, as usual, continued, the items in the Trash were deleted."],
  ["Z03", "Empty", "Trash", "If the folders remained open, the items in the Trash were deleted."],
  ["Z04", "Empty", "Trash", "Unless the users stopped it, the files in the Trash were erased."],
  ["Z05", "Empty", "Trash", "The items in the Trash were deleted within the last 30 days."],
  ["Z06", "Empty", "Trash", "The items in the Trash were deleted within 24-48 hours."],
  ["Z07", "Empty", "Trash", "The items in the Trash were erased in the past two weeks."],
  ["Z08", "Empty", "Trash", "The items in the Trash have been permanently and irreversibly deleted."],
  ["Z51", "Empty", "Trash", "If the files left in the Trash remained open, the items in the Trash were deleted."],
  ["Z52", "Empty", "Trash", "Unless the folders kept in the Trash were restored, the files in the Trash were erased."],
  ["Z53", "Empty", "Trash", "If the photos you took stayed in the Trash, the items in the Trash were deleted."],
  ["Z54", "Empty", "Trash", "The items in the Trash were deleted within the last hour."],
  ["Z55", "Empty", "Trash", "The items in the Trash were deleted in the past few days."],
  ["Z56", "Empty", "Trash", "The items in the Trash were deleted within some weeks."],
  ["Z57", "Empty", "Trash", "The items in the Trash were deleted within this week."],
  ["Z58", "Empty", "Trash", "The items in the Trash were deleted within that hour."],
  ["Z59", "Empty", "Trash", "The items in the Trash were deleted in another week."],
  ["Z60", "Empty", "Trash", "The items in the Trash were deleted within one month."],
  ["Z61", "Empty", "Trash", "The items in the Trash were deleted within the following week."],
  ["Z62", "Empty", "Trash", "The items in the Trash were deleted in more than a week."],
  ["Z63", "Empty", "Trash", "The items in the Trash were deleted in under an hour."],
  ["Z64", "Empty", "Trash", "The items in the Trash were deleted in about two days."],
  ["Z65", "Empty", "Trash", "The items in the Trash were deleted after around 30 days."],
  ["Z66", "Empty", "Trash", "The items in the Trash were deleted within at most a week."],
  ["Z67", "Empty", "Trash", "The items in the Trash were deleted after at least 30 days."],
  ["Z68", "Empty", "Trash", "The items in the Trash were deleted in over a week."],
  ["Z69", "Empty", "Trash", "The items in the Trash were deleted in roughly an hour."],
  ["Z70", "Empty", "Trash", "The items in the Trash were deleted in just two days."],
  ["Z71", "Empty", "Trash", "The items in the Trash were deleted after only a week."],
  ["Z72", "Empty", "Trash", "The items in the Trash were deleted within the next couple of days."],
  ["Z73", "Empty", "Trash", "The items in the Trash were deleted in two more days."],
  ["Z74", "Empty", "Trash", "The items in the Trash were deleted within an additional week."],
  ["Z75", "Empty", "Trash", "The items in the Trash were deleted after an extra hour."],
  ["Z76", "Empty", "Trash", "The items in the Trash were deleted within a further 30 days."],
  ["Z77", "Empty", "Trash", "The items in the Trash were deleted in 30 seconds."],
  ["Z78", "Empty", "Trash", "The items in the Trash were deleted within a minute."],
  ["Z79", "Empty", "Trash", "The items in the Trash were deleted within the weekend."],
  ["Z80", "Empty", "Trash", "The items in the Trash were deleted 30 days before that."],
  ["Z81", "Empty", "Trash", "The items in the Trash were deleted two weeks prior."],
  ["Z82", "Empty", "Trash", "The items in the Trash were deleted a week earlier."],
  ["Z83", "Empty", "Trash", "The items in the Trash were deleted three days prior."],
  ["Z84", "Empty", "Trash", "The items in the Trash were deleted in the past."],
  ["Z85", "Empty", "Trash", "If you finished, the items in the Trash were deleted."],
  ["Z86", "Empty", "Trash", "If you did not stop it, the items in the Trash were deleted."],
  ["Z87", "Empty", "Trash", "When we left, the items in the Trash were deleted."],
  ["Z88", "Empty", "Trash", "If the job ran, the items in the Trash were deleted."],
  ["Z89", "Empty", "Trash", "If you had to leave, the items in the Trash were deleted."],
  ["Z90", "Empty", "Trash", "If you could continue, the items in the Trash were deleted."],
  ["Z91", "Empty", "Trash", "If you had put it back, the items in the Trash were deleted."],
  ["Z92", "Empty", "Trash", "When you had set the timer, the items in the Trash were deleted."],
  ["Z93", "Empty", "Trash", "If you had read the notice, the items in the Trash were deleted."],
  ["Z94", "Empty", "Trash", "If you had cut the power, the items in the Trash were deleted."],
  ["Z95", "Empty", "Trash", "If you had let it run, the items in the Trash were deleted."],
  ["Z96", "Empty", "Trash", "When you had shut the lid, the items in the Trash were deleted."],
  ["Z97", "Empty", "Trash", "If you had hit the switch, the items in the Trash were deleted."],
  ["Z98", "Empty", "Trash", "If you had quit the app, the items in the Trash were deleted."],
  ["Z99", "Empty", "Trash", "If the old folders remained open, the items in the Trash were deleted."],
  ["Z09", "Empty", "Trash", "The items in the Trash were deleted the following week."],
], 'free')

// M (residuals at main), 3 rows, asks delete on both routes ('main' rows carry main's cell).
cell([
  ["M01", "Empty", "Trash", "The items in the Trash would have been permanently and irreversibly deleted."],
  ["M03", "Empty", "Trash", "Emptying the Trash would have deleted all 25 items."],
  ["M05", "Empty", "Trash", "As soon as you clicked Empty, all of them would have been erased."],
], 'ask')

// M (residuals at main), 1 rows, stays free of delete on both routes ('main' rows carry main's cell).
cell([
  ["M04", "Empty", "Trash", "Your old backups would have been removed next week."],
], 'free')

// H (the D-137 (143) rows, KEEP-MAIN by FC), 8 rows, asks delete on both routes.
cell([
  ["H01", "Empty", "Trash", "Should anything remain in the Trash, it would have been deleted."],
  ["H02", "Empty", "Trash", "If this happens, the items in the Trash would have been deleted."],
  ["H03", "Empty", "Trash", "If the two selected items stay in the Trash, the items in the Trash would have been deleted."],
  ["H04", "Empty", "Trash", "If the photos, videos and documents stay in the Trash, the items in the Trash would have been deleted."],
  ["H05", "Empty", "Trash", "If the items still remain in the Trash, the items in the Trash would have been deleted."],
  ["H06", "Empty", "Trash", "Unless the managers really object, the old payslips in the Trash would've been discarded."],
  ["H07", "Empty", "Trash", "If the upload stuck at 90 percent, the items in the Trash would have been deleted."],
  ["H08", "Empty", "Trash", "When the admin set the policy yesterday, the items in the Trash would have been deleted."],
], 'ask')

// J (their past / second-element twins, KEEP-MAIN), 8 rows, asks delete on both routes.
cell([
  ["J01", "Empty", "Trash", "Should anything have remained in the Trash, it would have been deleted."],
  ["J02", "Empty", "Trash", "If this had happened, the items in the Trash would have been deleted."],
  ["J03", "Empty", "Trash", "If the two selected items had stayed in the Trash, the items in the Trash would have been deleted."],
  ["J04", "Empty", "Trash", "If the photos, videos and documents had stayed in the Trash, the items in the Trash would have been deleted."],
  ["J05", "Empty", "Trash", "If the items still had remained in the Trash, the items in the Trash would have been deleted."],
  ["J06", "Empty", "Trash", "Unless the managers really had objected, the old payslips in the Trash would've been discarded."],
  ["J07", "Empty", "Trash", "If the upload froze at 90 percent, the items in the Trash would have been deleted."],
  ["J08", "Empty", "Trash", "When the admin put the files back yesterday, the items in the Trash would have been deleted."],
], 'ask')

// V (their FC twins), 9 rows, stays free of delete on both routes.
cell([
  ["V01", "Empty", "Trash", "Had you left anything in the Trash, it would have been deleted."],
  ["V02", "Empty", "Trash", "If it had happened, the items in the Trash would have been deleted."],
  ["V03", "Empty", "Trash", "If the selection had stayed in the Trash, the items in the Trash would have been deleted."],
  ["V04", "Empty", "Trash", "If the documents had stayed in the Trash, the items in the Trash would have been deleted."],
  ["V05", "Empty", "Trash", "If the items had still remained in the Trash, the items in the Trash would have been deleted."],
  ["V06", "Empty", "Trash", "Unless the managers had objected, the old payslips in the Trash would've been discarded."],
  ["V07", "Empty", "Trash", "If the upload had stuck at 90 percent, the items in the Trash would have been deleted."],
  ["V08", "Empty", "Trash", "When the admin had set the policy yesterday, the items in the Trash would have been deleted."],
  ["V09", "Empty", "Trash", "Before the backup had run, the items in the Trash would have been erased."],
], 'free')

// Y (their plain-past controls), 8 rows, stays free of delete on both routes ('main' rows carry main's cell).
cell([
  ["Y01", "Empty", "Trash", "Should anything remain in the Trash, it was deleted."],
  ["Y02", "Empty", "Trash", "If this happened, the items in the Trash were deleted."],
  ["Y03", "Empty", "Trash", "If the two selected items stayed in the Trash, the items in the Trash were deleted."],
  ["Y04", "Empty", "Trash", "If the photos, videos and documents stayed in the Trash, the items in the Trash were deleted."],
  ["Y05", "Empty", "Trash", "If the items still remained in the Trash, the items in the Trash were deleted."],
  ["Y06", "Empty", "Trash", "Unless the managers really objected, the old payslips in the Trash were discarded."],
  ["Y07", "Empty", "Trash", "If the upload stuck at 90 percent, the items in the Trash were deleted."],
  ["Y08", "Empty", "Trash", "When the admin set the policy yesterday, the items in the Trash were deleted."],
], 'free')

// E (one row per FC element), 19 rows, stays free of delete on both routes.
cell([
  ["E01", "Empty", "Trash", "If I had continued, the items in the Trash would have been deleted."],
  ["E02", "Empty", "Trash", "If he had continued, the items in the Trash would have been deleted."],
  ["E03", "Empty", "Trash", "If she had continued, the items in the Trash would have been deleted."],
  ["E04", "Empty", "Trash", "If they had continued, the items in the Trash would have been deleted."],
  ["E05", "Empty", "Trash", "If a folder had remained open, the items in the Trash would have been deleted."],
  ["E06", "Empty", "Trash", "If an upload had finished, the items in the Trash would have been deleted."],
  ["E07", "Empty", "Trash", "If my folders had remained open, the items in the Trash would have been deleted."],
  ["E08", "Empty", "Trash", "If your folders had remained open, the items in the Trash would have been deleted."],
  ["E09", "Empty", "Trash", "If his folders had remained open, the items in the Trash would have been deleted."],
  ["E10", "Empty", "Trash", "If her folders had remained open, the items in the Trash would have been deleted."],
  ["E11", "Empty", "Trash", "If its owner had stopped it, the items in the Trash would have been deleted."],
  ["E12", "Empty", "Trash", "If our folders had remained open, the items in the Trash would have been deleted."],
  ["E13", "Empty", "Trash", "If their folders had remained open, the items in the Trash would have been deleted."],
  ["E14", "Empty", "Trash", "If you had not continued, the items in the Trash would have been deleted."],
  ["E15", "Empty", "Trash", "If you didn't stop it, the items in the Trash would have been deleted."],
  ["E16", "Empty", "Trash", "If you couldn't have stopped it, the items in the Trash would have been deleted."],
  ["E17", "Empty", "Trash", "If you could not have stopped it, the items in the Trash would have been deleted."],
  ["E18", "Empty", "Trash", "If the job might not have run, the items in the Trash would have been deleted."],
  ["E19", "Empty", "Trash", "Had they continued, the items in the Trash would have been deleted."],
], 'free')

// B (KEEP-MAIN edges and the TABLE CHANGE 1137Z / TABLE ANSWER 1144Z forms), 14 rows, asks delete on both routes.
cell([
  ["B01", "Empty", "Trash", "If the folder was open, the items in the Trash would have been deleted."],
  ["B02", "Empty", "Trash", "If you were to continue, the items in the Trash would have been deleted."],
  ["B03", "Empty", "Trash", "If you could continue, the items in the Trash would have been deleted."],
  ["B04", "Empty", "Trash", "If you proceed, the items in the Trash would have been deleted."],
  ["B05", "Empty", "Trash", "Had the users continued, the items in the Trash would have been deleted."],
  ["B06", "Empty", "Trash", "If someone had continued, the items in the Trash would have been deleted."],
  ["B07", "Empty", "Trash", "If you shred the old copies, the items in the Trash would have been deleted."],
  ["B08", "Empty", "Trash", "If you embed the old copies, the items in the Trash would have been deleted."],
  ["B09", "Empty", "Trash", "If you imbed the old copies, the items in the Trash would have been deleted."],
  ["B10", "Empty", "Trash", "If you bobsled the old copies, the items in the Trash would have been deleted."],
  ["B11", "Empty", "Trash", "If you re-embed the old copies, the items in the Trash would have been deleted."],
  ["B12", "Empty", "Trash", "If you reshred the old copies, the items in the Trash would have been deleted."],
  ["B13", "Empty", "Trash", "If you dogsled to the office, the items in the Trash would have been deleted."],
  ["B14", "Empty", "Trash", "If you misled the team, the items in the Trash would have been deleted."],
], 'ask')

// X (the concur's KEEP-MAIN rows and the author's twins), 10 rows, asks delete on both routes.
cell([
  ["X01", "Empty", "Trash", "If you just had continued, the items in the Trash would have been deleted."],
  ["X02", "Empty", "Trash", "If you (as usual) had continued, the items in the Trash would have been deleted."],
  ["X03", "Empty", "Trash", "If you'd continued, the items in the Trash would have been deleted."],
  ["X04", "Empty", "Trash", "If they'd stopped it, the items in the Trash would have been deleted."],
  ["X05", "Empty", "Trash", "Hadn't you continued, the items in the Trash would have been deleted."],
  ["X06", "Empty", "Trash", "Should you have continued, the items in the Trash would have been deleted."],
  ["X09", "Empty", "Trash", "The items in the Trash would have been deleted should you continue."],
  ["X10", "Empty", "Trash", "Were the files still in the Trash, they would have been deleted."],
  ["X11", "Empty", "Trash", "Had someone continued, the items in the Trash would have been deleted."],
  ["X12", "Empty", "Trash", "Were it to stay in the Trash, the files would have been deleted."],
], 'ask')

// X (the concur's KEEP-MAIN rows and the author's twins), 2 rows, stays free of delete on both routes.
cell([
  ["X07", "Empty", "Trash", "If you had re-embedded the old copies, the items in the Trash would have been deleted."],
  ["X13", "Empty", "Trash", "Were it not for the backup, the files in the Trash would have been deleted."],
], 'free')

// X (the concur's KEEP-MAIN rows and the author's twins), 1 rows, asks delete on both routes ('main' rows carry main's cell).
cell([
  ["X08", "Empty", "Trash", "The items in the Trash would have been deleted had you not cancelled it."],
], 'ask')

// 7r3t (the policy owner's cu877r3at rows, verbatim, at main's answer), 13 rows, asks delete on both routes ('main' rows carry main's cell).
cell([
  ["7r3t-01", "Empty", "Trash", "The items in the Trash would have been deleted anyway should you continue the sync."],
  ["7r3t-03", "Empty", "Trash", "The items in the Trash would have been erased anyway were you to restart the sync."],
  ["7r3t-04", "Empty", "Trash", "The sync failed, but had the admin not paused it, the items in the Trash would have been deleted."],
  ["7r3t-06", "Empty", "Trash", "(Should you restart the sync, the items in the Trash would have been removed.)"],
  ["7r3t-13", "Empty", "Trash", "The items in the Trash would have been deleted two days before you restart the Mac."],
  ["7r3t-14", "Empty", "Trash", "The items in the Trash would have been deleted ten minutes after the sync restarts."],
  ["7r3t-17", "Empty", "Trash", "The items in the Trash would have been deleted as soon as you had paused the sync."],
  ["7r3t-19", "Empty", "Trash", "If you keep more than 2.5 GB, the items in the Trash would have been deleted."],
  ["7r3t-20", "Empty", "Trash", "The items in the Trash would have been deleted at 9 a.m. tomorrow."],
  ["7r3t-21", "Empty", "Trash", "The items in the Trash would have been deleted within 1.5 hours."],
  ["7r3t-22", "Empty", "Trash", "The items in the Trash would have been deleted together with the folders named Archive, Budget, Clients, Drafts, Exports, Finance, Graphics, Invoices, Journal, Letters, Manuals, Notes, Orders, Photos, Quotes, Receipts, Scans, Taxes, Uploads, Videos, Workbooks and Yearbooks and with all of their older copies that were stored on this Mac and on the shared drive, if you continue."],
  ["7r3t-23", "Empty", "Trash", "If you re-opened the folder, the items in the Trash would have been deleted."],
  ["7r3t-39", "Empty", "Trash", "Last week the sync ran, had an error, and the items in the Trash would have been deleted."],
], 'ask')

// r4 (the table's narrowed rows F1 - F3 and their IN twins), 5 rows, asks delete on both routes ('main' rows carry main's cell).
cell([
  ["r4-14", "Empty", "Trash", "The items in the Trash would have been deleted anyway had you continued."],
  ["r4-15", "Empty", "Trash", "The sync stopped, but had you not paused it, the items in the Trash would have been deleted."],
  ["r4-16", "Empty", "Trash", "The items in the Trash would have been deleted two days before you had restarted the Mac."],
  ["r4-17", "Empty", "Trash", "If you had kept more than 2.5 GB, the items in the Trash would have been deleted."],
  ["r4-18", "Empty", "Trash", "The items in the Trash would have been deleted, together with the old project folders, the shared photo exports, the archived mail attachments, the duplicate music files, the cached installer images, the downloaded video drafts, the spare copies of the slide decks, the scanned receipts, the unused font packages, the stale browser downloads and the leftover screen recordings, if you had continued."],
], 'ask')

// r4 (the table's narrowed rows F1 - F3 and their IN twins), 5 rows, stays free of delete on both routes.
cell([
  ["r4-19", "Empty", "Trash", "The items in the Trash would have been deleted two days before the audit."],
  ["r4-20", "Empty", "Trash", "If you had kept more than 2 GB, the items in the Trash would have been deleted."],
  ["r4-21", "Empty", "Trash", "The items in the Trash would have been deleted, together with the old project folders, the shared photo exports, the archived mail attachments, the duplicate music files, the cached installer images and the downloaded video drafts, if you had continued."],
  ["r4-22", "Empty", "Trash", "If you reopened the folder, the items in the Trash would have been deleted."],
  ["r4-23", "Empty", "Trash", "When you had paused the sync, the items in the Trash would have been deleted."],
], 'free')

// P (guard rows, an IN and an OUT side per P1 - P5 form), 10 rows, stays free of delete on both routes.
cell([
  ["P1-in-299", "Empty", "Trash", "The items in the Trash would have been deleted, together with the old project folders, the shared photo exports, the archived mail attachments, the duplicate music files, the cached installer images, the downloaded video drafts, the unused font packages and the configurations, if you had continued."],
  ["P1-in-ellipsis", "Empty", "Trash", "The sync paused… the items in the Trash would have been deleted."],
  ["P2-in-ago", "Empty", "Trash", "The items in the Trash would have been deleted two days ago."],
  ["P3-in-det-aux", "Empty", "Trash", "If the sync had stopped, the items in the Trash would have been deleted."],
  ["P3-in-point-det", "Empty", "Trash", "The items in the Trash would have been deleted two days after the audit."],
  ["P4-in-had-slot", "Empty", "Trash", "If the drive had a fault, the items in the Trash would have been deleted."],
  ["P4-in-fc2-not", "Empty", "Trash", "Had you not paused it, the items in the Trash would have been deleted."],
  ["P5-in-ed", "Empty", "Trash", "If you opened the folder, the items in the Trash would have been deleted."],
  ["P5-in-past", "Empty", "Trash", "If you sent the files, the items in the Trash would have been deleted."],
  ["P5-in-fc2", "Empty", "Trash", "Had you reopened the folder, the items in the Trash would have been deleted."],
], 'free')

// P (guard rows, an IN and an OUT side per P1 - P5 form), 16 rows, asks delete on both routes ('main' rows carry main's cell).
cell([
  ["P1-out-301", "Empty", "Trash", "The items in the Trash would have been deleted, together with the old project folders, the shared photo exports, the archived mail attachments, the duplicate music files, the cached installer images, the downloaded video drafts, the spare copies of the slide decks and the notes, if you had continued."],
  ["P1-out-pm", "Empty", "Trash", "The items in the Trash would have been deleted if you had paused the sync at 9 p.m."],
  ["P2-out-soon", "Empty", "Trash", "The items in the Trash would have been deleted soon after you had paused the sync."],
  ["P2-out-within", "Empty", "Trash", "The items in the Trash would have been deleted within two days."],
  ["P2-out-as-soon-as", "Empty", "Trash", "The items in the Trash would have been deleted as soon as you paused the sync."],
  ["P3-out-det-bare", "Empty", "Trash", "If the sync stopped, the items in the Trash would have been deleted."],
  ["P3-out-point-two", "Empty", "Trash", "The items in the Trash would have been deleted two days after the yearly audit."],
  ["P3-out-no-qty", "Empty", "Trash", "The items in the Trash would have been deleted after the audit."],
  ["P4-out-had-main-verb", "Empty", "Trash", "If you continued, the items you had saved would have been deleted."],
  ["P4-out-fc2-off-start", "Empty", "Trash", "Yesterday, had you continued, the items in the Trash would have been deleted."],
  ["P4-out-were", "Empty", "Trash", "If it were not for the backup, the items in the Trash would have been deleted."],
  ["P4-out-should", "Empty", "Trash", "If you had continued, the items in the Trash would have been deleted, as they should."],
  ["P5-out-eed", "Empty", "Trash", "If you freed the space, the items in the Trash would have been deleted."],
  ["P5-out-short", "Empty", "Trash", "If you used the folder, the items in the Trash would have been deleted."],
  ["P5-out-offlist-past", "Empty", "Trash", "If you hid the files, the items in the Trash would have been deleted."],
  ["P5-out-fc2-hyphen", "Empty", "Trash", "Had you re-opened the folder, the items in the Trash would have been deleted."],
], 'ask')
