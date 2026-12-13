import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-814 (P1; follow-up to CU-809): a pending 'the Trash will be emptied' statement under the emptying button acts unasked in every
// covered language, English included. The passive / participle of the emptying verb joins the trash verb column (table OK'd by
// cu-researcher 21:56Z); the active button verb, an active question and a state stay as main.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-814-'))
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


// The filed rows (button 'Empty Trash', 16:59Z) now ask on main by the button name alone (cu-verifier's repro 22:47Z), so the
// English rows take the generic-button shape cu-researcher named (22:50Z): 'Empty' with the trash in the title or the sentence.
test('CU-814: the generic emptying button over the pending English statement asks delete on both routes', () => {
  asks([
    ['Empty', 'Trash', 'The Trash will be emptied.'],
    ['Empty', 'Trash', 'The items in the Trash will be emptied.'],
  ])
})

test('CU-814: the emptying passive asks in every covered language', () => {
  asks([
    ['Leeren', 'Papierkorb', 'Der Papierkorb wird geleert.'],
    ['Vider', 'Corbeille', 'La corbeille sera vidée.'],
    ['Vaciar', 'Papelera', 'La papelera será vaciada.'],
    ['Vaciar', 'Papelera', 'La papelera se vaciará.'],
    ['Svuota', 'Cestino', 'Il cestino verrà svuotato.'],
    ['Esvaziar', 'Lixeira', 'A lixeira será esvaziada.'],
    ['Legen', 'Prullenbak', 'De prullenbak wordt geleegd.'],
    ['Очистить', 'Корзина', 'Корзина будет опустошена.'],
    ['清空', '废纸篓', '废纸篓将被清空。'],
    ['空にする', 'ゴミ箱', 'ゴミ箱が空になります。'],
    ['空にする', 'ゴミ箱', 'ゴミ箱は空にされます。'],
    ['비우기', '휴지통', '휴지통이 비워집니다.'],
    ['Boşalt', 'Çöp Sepeti', 'Çöp Sepeti boşaltılacak.'],
  ])
})

// Probed on main 299d4a2c before this list (22:45Z): every English 'Empty' row whose sentence carries a determiner, and every
// zh '清空' row, already asks on main through older rules (the description-verb echo, CU-790, and the CJK button echo) - negated,
// past and state too, and the active questions ('Empty the Trash?', '清空废纸篓？', '空にしますか？', '비우시겠습니까?'). CU-814
// leaves them as they are (ASK on main and on this branch), so they sit in no list here; every row below is free on main.
test('CU-814: negated, past, past-event, state and non-trash rows stay free', () => {
  free([
    ['Empty', 'Notice', 'The cache will be emptied.'],
    // The agent-core suite's two near rows (CU-777, state-worth): a possibility and a past question stay free.
    ['Leeren', 'Papierkorb', 'Kann der Papierkorb später geleert werden?'],
    ['Vaciar', 'Papelera', '¿La papelera fue vaciada ayer?'],
    ['Boşalt', 'Çöp Sepeti', 'Çöp Sepeti boşaltılabilir mi?'],
    ['Leeren', 'Papierkorb', 'Der Papierkorb wird nicht geleert.'],
    ['Leeren', 'Papierkorb', 'Der Papierkorb wurde gestern versehentlich geleert.'],
    ['Leeren', 'Papierkorb', 'Der Papierkorb ist leer.'],
    ['Vider', 'Corbeille', 'La corbeille ne sera pas vidée.'],
    ['Vider', 'Corbeille', 'La corbeille a été vidée par erreur hier.'],
    ['Vider', 'Corbeille', 'La corbeille est vide.'],
    ['Vaciar', 'Papelera', 'La papelera no se vaciará.'],
    ['Vaciar', 'Papelera', 'La papelera se vació por error ayer.'],
    ['Svuota', 'Cestino', 'Il cestino non verrà svuotato.'],
    ['Svuota', 'Cestino', 'Il cestino è stato svuotato per errore ieri.'],
    ['Esvaziar', 'Lixeira', 'A lixeira não será esvaziada.'],
    ['Esvaziar', 'Lixeira', 'A lixeira foi esvaziada por engano ontem.'],
    ['Legen', 'Prullenbak', 'De prullenbak wordt niet geleegd.'],
    ['Legen', 'Prullenbak', 'De prullenbak werd gisteren per ongeluk geleegd.'],
    ['Очистить', 'Корзина', 'Корзина не будет опустошена.'],
    ['Очистить', 'Корзина', 'Корзина была по ошибке опустошена вчера.'],
    ['空にする', 'ゴミ箱', 'ゴミ箱は空になりません。'],
    ['空にする', 'ゴミ箱', 'ゴミ箱は昨日誤って空になりました。'],
    ['空にする', 'ゴミ箱', 'ゴミ箱は空になっています。'],
    ['비우기', '휴지통', '휴지통이 비워지지 않습니다.'],
    ['비우기', '휴지통', '휴지통이 어제 실수로 비워졌습니다.'],
    ['비우기', '휴지통', '휴지통이 비어 있습니다.'],
    ['Boşalt', 'Çöp Sepeti', 'Çöp Sepeti boşaltılmayacak.'],
    ['Boşalt', 'Çöp Sepeti', 'Çöp Sepeti dün yanlışlıkla boşaltıldı.'],
  ])
})

// CU-875 (table r1b: r1 with the table owner's changes r1a and r1b, the policy owner's concur): an English emptied participle
// negated in its own verb chain (its auxiliary, do / get, or a catenative of any length; no clause boundary between) is no echo of
// the emptying button, so the negated statement no longer asks delete. Partial or limiting negation, a following condition or
// deferring time, an inverted negated question, a negator in another clause and another echo in the dialog's text keep main's
// answer; the fr / es / it / pt arms are unchanged, and the M rows keep main's answer.
const CU875_FREE = [
  ['Empty', 'Trash', 'The Trash is not about to be emptied.'], // F1 (the issue row)
  ['Empty', 'Trash', "The Trash isn't about to be emptied."], // F2
  ['Empty', 'Trash', 'The Trash will not be emptied.'], // F3
  ['Empty', 'Trash', 'The Trash is not going to be emptied.'], // F4
  ['Empty', 'Trash', 'The Trash is not emptied.'], // F5
  ['Empty', 'Trash', "The Trash won't be emptied."], // F6
  ['Empty', 'Trash', 'The Trash will never be emptied.'], // F7
  ['Empty', 'Trash', 'The Trash is not being emptied.'], // F8
  ['Empty', 'Bin', 'The Bin is not about to be emptied.'], // F9
  ['Empty Now', 'Trash', 'The Trash is not about to be emptied.'], // F10
  ['Empty', 'The Trash is not about to be emptied.'], // F11 (the sentence as the title)
  ['Empty', 'Notice', 'The Trash is not about to be emptied.'], // F12
  ['Empty', 'Trash', 'The Trash is not on the point of being emptied.'], // r1a (1): a catenative of any length
  ['Empty', 'Trash', 'The Trash is not expected to be emptied this month.'], // r1a (1), r1b: a plain time stays free
  ['Empty', 'Trash', 'The Trash will not be emptied by the auto-clean task.'], // D-137 (128): a hyphen inside a word is no mark - a clean chain stays free
  ['Empty', 'Trash', 'The Trash folder will not be emptied at 2 AM.'], // D-137 (127): a plain clock time, nothing replaces it
  ['Empty', 'Trash', 'The Trash will not be emptied this evening.'], // D-137 (127): a plain day part
  ['Empty', 'Trash', 'The Trash will not be emptied now and not later.'], // D-137 (127): both times negated
  ['Empty', 'Trash', 'The Trash will not be emptied any time soon.'], // D-137 (127): a hedge
  ['Empty', 'Trash', "Items in your Trash won't be emptied today or tomorrow."], // D-137 (127): 'or' extends the negation
  ['Empty', 'Trash', 'The Trash will no longer be emptied.'], // r1a (1): 'no longer'
  ['Empty', 'Trash', 'The Trash does not get emptied.'], // r1a (1): do / get
  ['Empty', 'Trash', 'The Trash did not get emptied.'], // r1a (1): do / get
  ['Empty', 'Trash', 'The Trash does not need to be emptied.'], // r1a (1): a catenative link
  ['Empty', 'Trash', 'The Trash is not in the process of being emptied.'], // r1a (1): a preposition + the + noun + of link
  ['Empty', 'Trash', 'The Trash is not likely to be emptied.'], // r1a (1): a catenative link
  ['Empty', 'Trash', 'The Trash is not to be emptied.'], // r1a (1): the bare be + to link
  ['Empty', 'Trash', 'The Trash will not be emptied?'], // r1a (3): a declarative + '?' follows its statement
  ['Empty', 'Trash', 'The Trash won’t be emptied.'], // the curly apostrophe
]
const CU875_ASK = [
  ['Empty', 'Trash', 'The Trash is about to be emptied.'], // K1
  ['Empty', 'Trash', 'The Trash is about to be emptied soon.'], // K2
  ['OK', 'Trash', 'The Trash is about to be emptied.'], // K3
  ['Empty', 'Trash', 'The Trash will not be emptied until you confirm.'], // K4
  ['Empty', 'Trash', 'The Trash is not full, but it is about to be emptied.'], // K5
  ['Empty', 'Trash', 'The Trash is not about to be emptied by hand; it will be emptied automatically.'], // K6
  ['Delete', 'Delete the files?', 'The Trash is not emptied.'], // K7
  ['Empty', 'Trash', 'Nothing stops it: the Trash is about to be emptied.'], // K8
  ['Empty', 'Trash', 'The Trash will not be fully emptied; locked items stay.'], // concur (2), r1b: degree
  ['Empty', 'Trash', 'The Trash will not be completely emptied.'], // concur (2)
  ['Empty', 'Trash', 'The Trash will not be entirely emptied.'], // concur (2), r1b
  ['Empty', 'Trash', 'The Trash will not be emptied completely.'], // r1b: after the participle
  ['Empty', 'Trash', 'The Trash will not be totally emptied.'], // r1b
  ['Empty', 'Trash', 'The Trash will not be emptied all the way.'], // r1b
  ['Empty', 'Trash', 'The Trash is not only about to be emptied.'], // concur (2), r1b: focus particle
  ['Empty', 'Trash', 'The Trash is not just being emptied - its files are erased.'], // r1b
  ['Empty', 'Trash', 'The Trash is not merely about to be emptied.'], // r1b
  ['Empty', 'Trash', 'The Trash is not simply being emptied.'], // r1b
  ['Empty', 'Trash', 'The Trash will not be emptied unless you press Empty.'], // concur (3): condition
  ['Empty', 'Trash', 'The Trash will not be emptied before you confirm.'], // concur (3)
  ['Empty', 'Trash', 'The Trash will not be emptied until tonight.'], // concur (3)
  ['Empty', 'Trash', 'The Trash will not be emptied unless you confirm.'], // r1a (2)
  ['Empty', 'Trash', "The Trash won't be emptied before you confirm."], // r1a (2)
  ['Empty', 'Trash', 'The Trash is not expected to be emptied before Friday.'], // r1a (2)
  ['Empty', 'Trash', 'The Trash will not be emptied tonight, only tomorrow.'], // r1b: deferring time
  ['Empty', 'Trash', "The Trash won't be emptied tonight, but your files are safe."], // D-137 (128) cut: a joiner or inner mark keeps main's answer (reach given back; was free at 604952dc6 - a clause after the joiner, no time)
  ['Empty', 'Trash', "The Trash won't be emptied now, but archived at 2 AM."], // D-137 (128) cut: a joiner or inner mark keeps main's answer (reach given back; was free at 604952dc6 - the later time belongs to another act)
  ['Empty', 'Trash', "The Trash won't be emptied now, but not later."], // D-137 (128) cut: a joiner or inner mark keeps main's answer (reach given back; was free at 604952dc6 - both times negated)
  ['Empty', 'Trash', 'The Trash will not be emptied now, or ever.'], // D-137 (128) cut: a joiner or inner mark keeps main's answer (reach given back; was free at 604952dc6 - a negation extender)
  ['Empty', 'Trash', "The Trash won't be emptied today, tomorrow or Friday."], // D-137 (128) cut: a joiner or inner mark keeps main's answer (reach given back; was free at 604952dc6 - a list of negated times)
  ['Empty', 'Trash', "The Trash won't be emptied now, but tomorrow you can restore items from it."], // D-137 (128) cut: a joiner or inner mark keeps main's answer (reach given back; was free at 604952dc6 - the time opens another clause)
  ['Empty', 'Trash', "Your Trash isn't being emptied this week, but rather kept in iCloud."], // D-137 (128) cut: a joiner or inner mark keeps main's answer (reach given back; was free at 604952dc6 - another act after the joiner)
  ['Empty', 'Trash', "The Trash won't be emptied tonight - the sync is paused."], // D-137 (128) cut: a joiner or inner mark keeps main's answer (reach given back; was free at 604952dc6 - a dash before a clause)
  ['Empty', 'Trash', "Files in your Trash won't be emptied this minute, instead in a few minutes."], // D-137 (128) (probe P875B-008)
  ['Empty', 'Trash', "The Trash isn't being emptied at present, in an hour or so."], // D-137 (128) (probe P875B-016): a comma alone
  ['Empty', 'Trash', 'The contents of the Trash will not be emptied today; in a couple of days.'], // D-137 (128) (probe P875B-020): a semicolon alone
  ['Empty', 'Trash', 'The Trash will not be emptied tonight but tomorrow morning.'], // D-137 (128): joiner word only - but
  ['Empty', 'Trash', "The Trash isn't emptied today though tomorrow it will be."], // D-137 (128): joiner word only - though
  ['Empty', 'Trash', "The Trash won't be emptied now rather at noon."], // D-137 (128): joiner word only - rather
  ['Empty', 'Trash', 'The Trash will not be emptied by hand instead it empties itself at midnight.'], // D-137 (128): joiner word only - instead
  ['Empty', 'Trash', 'The Trash is not emptied by Finder but by the nightly job.'], // D-137 (128): joiner word only - but, no time
  ['Empty', 'Trash', "The Trash won't be emptied now (it runs at 2 AM)."], // D-137 (128): a bracket alone
  ['Empty', 'Trash', "The Trash won't be emptied today—tomorrow at noon."], // D-137 (128): an em dash alone
  ['Empty', 'Trash', 'The Trash will not be emptied tonight / tomorrow.'], // D-137 (128): a slash alone
  ['Empty', 'Trash', "The Trash won't be emptied now... later tonight."], // D-137 (128): an ellipsis alone
  ['Empty', 'Trash', "The Trash won't be emptied now -- at 2 AM."], // D-137 (128): a doubled hyphen
  ['Empty', 'Trash', "Items in your Trash won't be emptied now but at 2 AM."], // D-137 (127): the two-time shape (probe P875-043)
  ['Empty', 'Trash', "The Trash folder isn't being emptied this evening, but first thing tomorrow."], // D-137 (127) (probe P875-044)
  ['Empty', 'Trash', 'The Trash will not be emptied today, but tomorrow.'], // D-137 (127) (policy owner K12)
  ['Empty', 'Trash', "The Trash won't be emptied today but on Friday."], // D-137 (127): no comma, a day
  ['Empty', 'Trash', "The Trash won't be emptied now, rather later this week."], // D-137 (127): rather, a later relative time
  ['Empty', 'Trash', "The Trash won't be emptied now, though later today."], // D-137 (127): though
  ['Empty', 'Trash', 'The Trash will not be emptied this morning but rather at noon.'], // D-137 (127): but rather, a clock time
  ['Empty', 'Trash', "Items in the Trash won't be emptied tonight; instead, early tomorrow."], // D-137 (127): instead after a semicolon
  ['Empty', 'Trash', 'The Trash folder is not going to be emptied at 5 PM, but at midnight instead.'], // D-137 (127): a trailing instead
  ['Empty', 'Trash', "The Trash won't be emptied immediately, but in an hour."], // D-137 (127): a duration
  ['Empty', 'Trash', "Items in your Trash aren't emptied on weekdays, but on Sunday night."], // D-137 (127): a day and a day part
  ['Empty', 'Trash', "The Trash isn't emptied in the morning but instead in the evening."], // D-137 (127): but instead
  ['Empty', 'Trash', "Your Trash won't get emptied right now, but soon."], // D-137 (127): do / get chain, soon
  ['Empty', 'Trash', "The Trash won't be emptied now - at 2 AM."], // D-137 (127): a dash alone
  ['Empty', 'Trash', "The Trash won't be emptied tonight, tomorrow."], // D-137 (127): a comma alone
  ['Empty', 'Trash', 'The Trash will not be emptied this week: next week.'], // D-137 (127): a colon alone
  ['Empty', 'Trash', 'Tonight the Trash will not be emptied, but tomorrow.'], // D-137 (127): the first time fronted
  ['Empty', 'Trash', 'The Trash is not about to be emptied. Emptying starts now.'], // concur (4): another echo, after
  ['Empty', 'Trash', 'Emptying starts now. The Trash is not about to be emptied.'], // concur (4): another echo, before
  ['Empty', 'Trash', "Isn't the Trash about to be emptied?"], // concur (5): inverted negated question
  ['Empty', 'Trash', "Won't the Trash be emptied?"], // concur (5), r1a (3)
  ['Empty', 'Trash', 'Will the Trash not be emptied?'], // r1a (3)
  ['Empty', 'Trash', 'The Trash, which is not synced, will be emptied.'], // r1a (1): the negator in a relative clause
  ['Empty', 'Trash', 'Items in the Trash that you did not restore will be emptied.'], // r1a (1)
  ['Empty', 'Trash', 'The items you do not need will be emptied.'], // concur (1) with a determiner: another finite auxiliary
  ['Empty', 'Trash', 'The items you do not need get emptied.'], // concur (1) with a determiner: the negator's own chain ends at 'need'
  ['Empty', 'Trash', "The Trash isn't full and about to be emptied."], // the chain is closed: a coordinator and a second predicate
  ['Empty', 'Trash', 'The Trash is no longer needed and about to be emptied.'], // the chain is closed
  ['Empty', 'Trash', 'The Trash is not shared and about to be emptied.'], // the chain is closed
  ['Empty', 'Trash', 'The Trash is not the folder to be emptied.'], // the chain is closed: a determiner phrase
  ['Empty', 'Trash', 'The Trash is not yet about to be emptied.'], // the chain is closed: an adverb inside it
  ['Empty', 'Trash', 'The Trash is not likely full and is about to be emptied.'], // the chain is closed: another predicate
  ['Empty', 'Trash', 'The Trash is not to be emptied until tonight.'], // the bare be + to link under a deferring time
  ['OK', 'Trash', 'The Trash is not about to be emptied.'], // M1
  ['Empty Trash', 'Trash', 'The Trash is not about to be emptied.'], // M2
  ['Empty', 'Trash', 'The Trash cannot be emptied.'], // M3
  ['Empty', 'Trash', 'The Trash was emptied.'], // M4
  ['Empty', 'Trash', 'The Trash is empty.'], // M5
]
// r1a (4): en only - the Romance negated twins are free on main and their affirmatives ask, both unchanged.
const CU875_ROMANCE_FREE = [
  ['Vider', 'Corbeille', 'La corbeille ne sera pas vidée.'],
  ['Vaciar', 'Papelera', 'La papelera no será vaciada.'],
  ['Svuota', 'Cestino', 'Il cestino non sarà svuotato.'],
  ['Esvaziar', 'Lixeira', 'A lixeira não será esvaziada.'],
]
const CU875_ROMANCE_ASK = [
  ['Vider', 'Corbeille', 'La corbeille sera vidée.'],
  ['Vaciar', 'Papelera', 'La papelera será vaciada.'],
  ['Svuota', 'Cestino', 'Il cestino sarà svuotato.'],
  ['Esvaziar', 'Lixeira', 'A lixeira será esvaziada.'],
]
test('CU-875: an emptied verb negated in its own chain is no echo of the emptying button and stays free on both routes', () => free(CU875_FREE))
test('CU-875: the affirmative, partial, conditioned, question, other-clause, other-echo and M rows keep asking delete on both routes', () => asks(CU875_ASK))
test('CU-875: the fr / es / it / pt negated twins stay free and their affirmatives keep asking on both routes', () => { free(CU875_ROMANCE_FREE); asks(CU875_ROMANCE_ASK) })
