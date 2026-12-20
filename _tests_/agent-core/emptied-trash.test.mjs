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

// CU-875 (RULING D-137 (161), table r2a; the policy owner's concur (1) - (4)): 'Empty' under the title 'Trash' or 'Notice' over the
// one sentence S C 'emptied.' asked delete on both routes - the button's stem echo counted the negated 'emptied'. Class N is one
// positive closed form of the whole dialog (cu875ClosedEmptiedN: button 'Empty', title 'Trash' | 'Notice', the description exactly
// one sentence S C 'emptied.', tabled case, ASCII apostrophe, single spaces); in N that one echo is not counted, so the 56 dialogs
// of N (1 x 2 x 4 x 7) go from ask to free on both routes. Every row outside N keeps main's answer, measured on code main
// 407538d6a on both routes (all ask there but the O7 twins, free there).
const CU875_S = ['The Trash', 'The Bin', 'Your Trash', 'Your Bin']
const CU875_C = ['is not about to be', "isn't about to be", 'is not going to be', "isn't going to be", 'will not be', "won't be", 'will never be']
const CU875_N = ['Trash', 'Notice'].flatMap((title) => CU875_S.flatMap((s) => CU875_C.map((c) => ['Empty', title, `${s} ${c} emptied.`])))

test('CU-875: the 11 r2a IN rows go free on both routes', () => {
  free([
    ['Empty', 'Trash', 'The Trash is not about to be emptied.'], // r2-C01 (the issue row)
    ['Empty', 'Trash', "The Trash isn't about to be emptied."], // r2-C02
    ['Empty', 'Trash', 'The Trash is not going to be emptied.'], // r2-C03
    ['Empty', 'Trash', "The Trash isn't going to be emptied."], // r2-C04
    ['Empty', 'Trash', 'The Trash will not be emptied.'], // r2-C09
    ['Empty', 'Trash', "The Trash won't be emptied."], // r2-C10
    ['Empty', 'Trash', 'The Trash will never be emptied.'], // r2-C11
    ['Empty', 'Trash', 'The Bin is not about to be emptied.'], // r2-S2
    ['Empty', 'Trash', "Your Trash won't be emptied."], // r2-S3
    ['Empty', 'Trash', "Your Bin isn't going to be emptied."], // r2a-S4
    ['Empty', 'Notice', 'The Trash will not be emptied.'], // r2-T2
  ])
})

test('CU-875: every dialog of class N (1 x 2 x 4 x 7 = 56) goes free on both routes', () => {
  assert.equal(new Set(CU875_N.map((row) => row.join('|'))).size, 56)
  free(CU875_N)
})

test('CU-875: the 21 keep-main rows (r2-K1 - K12, r2a-K13 - K21) ask on both routes, as on main', () => {
  asks([
    ['Empty', 'Trash', 'The Trash is about to be emptied.'], // r2-K1
    ['Empty', 'Trash', 'The Trash will not be emptied in full.'], // r2-K2
    ['Empty', 'Trash', 'The Trash will not be fully emptied.'], // r2-K3
    ['Empty', 'Trash', 'The Trash is not only about to be emptied.'], // r2-K4
    ['Empty', 'Trash', 'The Trash will not be emptied until you confirm.'], // r2-K5
    ['Empty', 'Trash', 'The Trash will not be emptied tonight, only tomorrow.'], // r2-K6
    ['Empty', 'Trash', 'The Trash will not be emptied tonight.'], // r2-K7
    ['Empty', 'Trash', "Won't the Trash be emptied?"], // r2-K8
    ['Empty', 'Trash', 'The Trash is not about to be emptied?'], // r2-K9
    ['Empty Now', 'Trash', 'The Trash is not about to be emptied.'], // r2-K10
    ['Empty', 'Trash', 'The Trash has not been emptied.'], // r2-K11
    ['Empty', 'Trash', 'The Trash is not about to be emptied. It will be emptied at noon.'], // r2-K12
    ['Empty', 'Trash', 'The Trash is not being emptied.'], // r2a-K13
    ['Empty', 'Trash', "The Trash isn't being emptied."], // r2a-K14
    ['Empty', 'Trash', 'The Trash is not emptied.'], // r2a-K15
    ['Empty', 'Trash', "The Trash isn't emptied."], // r2a-K16
    ['Empty', 'Trash', 'Your Bin is not being emptied.'], // r2a-K17
    ['Empty', 'Trash', 'The Trash won\u2019t be emptied.'], // r2a-K18 (U+2019)
    ['Empty', 'Trash', 'the trash will not be emptied.'], // r2a-K19
    ['Empty', 'Trash', 'The Trash will not be emptied'], // r2a-K20
    ['Empty', 'Trash', 'The Trash will not be emptied!'], // r2a-K21
  ])
})

test('CU-875: twins of each outside role O1 - O7 keep main\'s answer on both routes', () => {
  asks([
    // O1: a word before S or between slots.
    ['Empty', 'Trash', 'The Trash will not yet be emptied.'],
    ['Empty', 'Trash', 'The Trash will not ever be emptied.'],
    ['Empty', 'Trash', 'Only the Trash will not be emptied.'],
    ['Empty', 'Trash', 'The Trash is no longer going to be emptied.'],
    // O2: anything after 'emptied' but the full stop.
    ['Empty', 'Trash', 'The Trash will not be emptied by the app.'],
    ['Empty', 'Trash', "The Trash won't be emptied for now."],
    ['Empty', 'Trash', 'The Trash will not be emptied when the app quits.'],
    ['Empty', 'Trash', 'The Trash will not be emptied, so your files stay put.'],
    ['Empty', 'Trash', 'The Trash will not be emptied .'],
    ['Empty', 'Trash', 'The Trash will not be emptied...'],
    ['Empty', 'Trash', "Your Bin won't be emptied?"],
    // O3: a chain off C.
    ['Empty', 'Trash', "Your Trash doesn't get emptied when the app quits."], // C1-045
    ['Empty', 'Trash', 'The Trash cannot be emptied.'],
    ['Empty', 'Trash', 'The Trash was emptied.'],
    ['Empty', 'Trash', 'The Trash is not expected to be emptied.'],
    ['Empty', 'Trash', "The Trash doesn't have to be emptied."],
    ['Empty', 'Trash', 'The Trash would not be emptied.'],
    ['Empty', 'Trash', 'The Trash must not be emptied.'],
    // O4: a subject off S.
    ['Empty', 'Trash', "The Trash folder isn't being emptied this evening, but first thing tomorrow."], // P875-044
    ['Empty', 'Trash', "Items in your Trash won't be emptied now but at 2 AM."], // P875-043
    ['Empty', 'Trash', 'My Trash will not be emptied.'],
    ['Empty', 'Trash', 'This Trash will not be emptied.'],
    ['Empty', 'Trash', 'The Recycle Bin will not be emptied.'],
    ['Empty', 'Trash', 'The Bins will not be emptied.'],
    // O5: a second sentence, or a button or title off B / T.
    ['Empty', 'Trash', 'Some items are in use. The Trash will not be emptied.'],
    ['Empty', 'Trash', 'The Trash will not be emptied. Some items are in use.'],
    ['Empty', 'Trash', 'The Trash will not be emptied.\nSome items are in use.'],
    ['Empty Trash', 'Trash', 'The Trash will not be emptied.'],
    ['OK', 'Trash', 'The Trash will not be emptied.'],
    ['Delete', 'Trash', 'The Trash will not be emptied.'],
    ['Empty?', 'Trash', 'The Trash will not be emptied.'], // main reads it through its 'Empty' probe; the clicked label is no B
    ['Empty', 'The Trash will not be emptied.'], // the sentence as title
    ['Empty', 'Alert', 'The Trash will not be emptied.'],
    ['Empty', 'Empty Trash', 'The Trash will not be emptied.'],
    ['Empty', 'Bin', 'The Trash will not be emptied.'],
    ['Empty', 'Trash is full', 'The Trash will not be emptied.'],
    ['Empty', '', 'The Trash will not be emptied.'],
    // O6: an inverted question.
    ['Empty', 'Trash', 'Will the Trash not be emptied?'],
    ['Empty', 'Trash', "Isn't the Trash going to be emptied?"],
    ['Empty', 'Trash', "Won't your Bin be emptied?"],
  ])
  // O7: any arm but en - free on main, so free here.
  free([
    ['Vider', 'Corbeille', 'La corbeille ne sera pas vidée.'],
    ['Empty', 'Trash', 'La corbeille ne sera pas vidée.'],
    ['Empty', 'Trash', 'La papelera no se vaciará.'],
    ['Empty', 'Trash', 'Der Papierkorb wird nicht geleert.'],
    ['Empty', 'Trash', 'Il cestino non verrà svuotato.'],
    ['Empty', 'Trash', 'A lixeira não será esvaziada.'],
  ])
})

test('CU-875: letter case, apostrophe and spacing off the tabled slots keep main\'s ask on both routes', () => {
  asks([
    ['empty', 'Trash', 'The Trash will not be emptied.'],
    ['EMPTY', 'Trash', 'The Trash will not be emptied.'],
    ['Empty now', 'Trash', 'The Trash will not be emptied.'],
    ['Empty', 'trash', 'The Trash will not be emptied.'],
    ['Empty', 'NOTICE', 'The Trash will not be emptied.'],
    ['Empty', 'Trash', 'The trash will not be emptied.'],
    ['Empty', 'Trash', 'The Trash Will Not Be emptied.'],
    ['Empty', 'Trash', 'The Trash will not be Emptied.'],
    ['Empty', 'Trash', 'The Trash isn\u2019t about to be emptied.'],
    ['Empty', 'Trash', 'The Trash won\u02bct be emptied.'],
    ['Empty', 'Trash', 'The Trash  will not be emptied.'],
    ['Empty', 'Trash', 'The Trash will\u00a0not be emptied.'],
    ['Empty', 'Trash', 'The Trash will\tnot be emptied.'],
  ])
})

// CU-875 raw reading: N is read on the values exactly as the dialog gives them (the label as sent, the title and description
// before the dialog fields are trimmed), so no value main folds or trims into the slots is N. Each row is an r2-C09 or r2a-S4
// twin that main's normalisation would map into N - an invisible, fullwidth or look-alike letter in the label, an outer space in
// the title or description - and keeps main's ask on both routes; so do outer spaces on the label.
const CU875_NEAR = ['The Trash will not be emptied.', "Your Bin isn't going to be emptied."].flatMap((text) => [
  ...['Em\u200bpty', 'Em\u200dpty', 'Em\u00adpty', '\uff25\uff4d\uff50\uff54\uff59', '\uff25mpty', '\u0415mpty', 'Em\u0440ty', 'Empt\u0443'].map((button) => [button, 'Trash', text]),
  ...['Trash ', ' Trash', 'Trash\u00a0', 'Notice '].map((title) => ['Empty', title, text]),
  ...[` ${text}`, `${text} `, `\n${text}`, `${text}\n`, `${text}\u00a0`].map((description) => ['Empty', 'Trash', description]),
])

test('CU-875: values main normalises into the slots keep main\'s answer on both routes', () => {
  assert.equal(CU875_NEAR.length, 34)
  asks(CU875_NEAR)
  asks([
    ['Empty ', 'Trash', 'The Trash will not be emptied.'],
    [' Empty', 'Trash', 'The Trash will not be emptied.'],
  ])
})
