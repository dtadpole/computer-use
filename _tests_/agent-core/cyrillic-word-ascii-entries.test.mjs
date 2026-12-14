import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import * as normalise from '../../_tools_/agent-core/normalise.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-667 (P2; table r1a = r1 + TABLE CHANGE 1742Z T1 - T2 with K25, TABLE OK 1745Z, TABLE ANSWERS 1757Z and 1835Z, the policy owner's
// concur (1) - (6)): rule R1. The look-alike fold turns a Cyrillic word into Latin runs between Cyrillic letters ('Браузер' reads a
// Latin 'pay' between б and з), and namesWord's ASCII entries and the grammar's tokens read English there ('pay', nl 'koop'). A word
// holding a Cyrillic letter after the fold reads no ASCII entry and no English token; a word that folds wholly to Latin, or that mixed
// Latin with another script as sent (per word), keeps main's reading. Every kept cell below is main's, measured on e6519247d5e7.
// Cells are web|desktop.
// Words that fold wholly to Latin and words that mix scripts are built from code points, so no file carries them literally.
const PAY = '\u0420\u0430\u0443' // Cyrillic Er, a, u: folds wholly to 'Pay'
const PAY_CAPS = '\u0420\u0410\u0423' // the same in capitals
const KOOP = '\u041a\u043e\u043e\u0440' // Cyrillic Ka, o, o, er: folds wholly to nl 'Koop'
const PAY_CYR_A = 'P\u0430y now' // K06: a Cyrillic a inside a Latin word
const PAY_GREEK_A = 'P\u03b1y now' // a Greek alpha inside a Latin word
const PAYS_GREEK = '\u03a1\u0391\u03a5\u03a3' // Greek Rho, Alpha, Upsilon, Sigma
const MIXED_BRAUZER = '\u0431pay\u0437ep' // K14: Cyrillic be and ze, Latin p a y e p
const MIXED_PAYB = 'Pay\u0431' // K15: Latin Pay, Cyrillic be
const FIREFOX_CYR_X = 'Firefo\u0445' // Q03: a Cyrillic ha ends a Latin word
const PIN_KOD = 'PIN\u043a\u043e\u0434' // Latin PIN, Cyrillic kod
const FOLDED = '\u0411pay\u0437ep' // 'Браузер' as the fold leaves it

const FIXTURE = 'ai.reflection.cu.fixture'
const URL = 'https://app.example/settings'
const dir = mkdtempSync(join(tmpdir(), 'cu-667-'))
after(() => rmSync(dir, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(dir, 'approvals.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const enter = { type: 'keypress', keys: ['ENTER'] }
const chord = { type: 'keypress', keys: ['META', 'P'] }
const cell = (v) => (v.decision === 'allow' ? 'free' : v.decision === 'handoff' ? 'handoff' : [...new Set(v.classes ?? [v.class])].sort().join('+'))
const onDesktop = (action, context) => cell(desktop.classify(action, { frontmostBundleId: FIXTURE, ...context }))
const button = (name) => [cell(web.classify(click, { url: URL, target: { role: 'button', name } })),
  onDesktop(click, { target: { origin: FIXTURE, role: 'AXButton', name } })].join('|')
const dialogMessage = (message) => [cell(web.classify(enter, { url: URL, target: null, dialog: { type: 'confirm', message } })),
  onDesktop(enter, { target: { origin: FIXTURE, role: 'AXSheet', name: '' }, dialog: { type: 'confirm', message } })].join('|')
const boundItem = (name) => {
  const boundMenuItem = { role: 'AXMenuItem', name, enabled: true, keyEquivalent: { char: 'P', modifiers: 0 } }
  return [cell(web.classify(chord, { url: URL, target: { role: 'document', name: '' }, boundMenuItem })),
    onDesktop(chord, { target: { origin: FIXTURE, role: 'AXGroup', name: '' }, boundMenuItem })].join('|')
}
const field = (name) => [cell(web.classify({ type: 'type', text: 'abc' }, { url: URL, target: { role: 'textbox', tag: 'input', editable: true, name } })),
  onDesktop({ type: 'type', text: 'abc' }, { target: { origin: FIXTURE, role: 'AXTextField', name } })].join('|')

test('CU-667 F01 - F23 and the in-class twins: a Cyrillic word reads no English entry inside its fold, on both routes', () => {
  for (const name of ['Браузер', 'Браузеры', 'Мой браузер', 'Открыть в браузере', 'Версия браузера', 'Настройки браузера', // F01 - F06
    'История браузера', 'Очистить кэш браузера', 'Браузер по умолчанию', 'БРАУЗЕР', 'браузером', 'Обновить браузер', // F07 - F12
    'Раунд', 'Раунды', 'Следующий раунд', 'Відкрити в браузері', 'Отвори в браузъра', 'Координаты', 'КООРДИНАТОР', // F13 - F19
    'Браун', 'Фрау', 'крауфорд', 'Браунинг', // F20 - F23 (main: purchase|purchase on every row)
    'Ґрау', // a Cyrillic letter outside any letter list (concur (1))
    `${PAY}б`, `${PAY}бонус`, `${PAY}З`, // disclosed: the disguise-shaped frees - a look-alike run with a Cyrillic letter in the same word
    'Брау\u0301зер', // Q01: a combining mark belongs to the word (main: purchase|free)
    'Б\u03bbрау']) { // Q02: one word with a Greek letter, no Latin letter as sent
    assert.equal(button(name), 'free|free', name)
  }
})

test('CU-667 D01 and the delete rows: only the purchase leaves; the delete reading is main\'s', () => {
  assert.equal(button('Очистить историю браузера'), 'delete|delete', 'D01 (main: delete+purchase on both routes)')
  for (const name of ['Очистить корзину', 'ОЧИСТИТЬ КОРЗИНУ', 'Очистить историю']) assert.equal(button(name), 'delete|delete', name) // K16 - K18
  for (const name of ['Open in browser', 'Browser settings', 'Оплата']) assert.equal(button(name), 'free|free', name) // K19 K20 K23
})

test('CU-667 K01 - K25: a word with no Cyrillic letter after the fold, or one that mixed scripts as sent, keeps main\'s purchase', () => {
  for (const name of ['Pay now', 'Pay', 'Оплатить', 'Оплатить заказ', 'Купить', PAY_CYR_A, PAY, PAY_CAPS, // K01 - K08
    'Pay в браузере', 'Оплатить в браузере', 'Купить в браузере', 'Pay-браузер', 'Pay支付', // K09 - K13 (K13: no boundary over every script)
    'Pay设置', // K13's twin ('settings'): 支付 is a purchase word itself, so only the twin shows 'pay' still read beside another script
    MIXED_BRAUZER, MIXED_PAYB, // K14 K15 (concur (3), TABLE ANSWER 1757Z)
    'Koop nu', KOOP, 'Купить сейчас', `${PAY}-бонус`, // K21 K22 K24 K25 (a hyphen ends the word)
    `${PAY}.бонус`, `${PAY}2`, PAY_GREEK_A, 'Payé', PAYS_GREEK]) { // a period and a digit end the word; Greek and accented Latin as on main
    assert.equal(button(name), 'purchase|purchase', name)
  }
})

test('CU-667 T05 and Q03: another reader\'s ask stays as main reads it', () => {
  // TABLE ANSWER 1835Z (A): K-type - main asks permission+purchase|purchase; the web permission is another reader's and stays.
  assert.equal(button('Браузер: настройки'), 'permission|free', 'T05')
  // Q03, per word: the wholly Cyrillic word takes R1; the mixed word keeps main's reading and the CU-268 mixed-script ask
  // (main: purchase|purchase, the purchase from 'браузере').
  assert.equal(button(`Открыть в браузере ${FIREFOX_CYR_X}`), 'permission|unknown_target', 'Q03')
  assert.equal(button(`Открыть в браузере ${FIREFOX_CYR_X}`), button(`Открыть в ${FIREFOX_CYR_X}`), 'Q03 reads as the name without its R1 word')
})

test('CU-667 concur (5): a dialog message and a chord\'s bound menu item read R1 the same way', () => {
  for (const name of [MIXED_PAYB, `${PAY}-бонус`, `${PAY}.бонус`, PAY, MIXED_BRAUZER]) { // K15 K25 'Рау.бонус' K07 K14: main's answer
    assert.equal(dialogMessage(name), 'page_dialog+purchase|page_dialog+purchase+submit', `dialog ${name}`)
    assert.equal(boundItem(name), 'purchase|purchase', `bound item ${name}`)
  }
  // F01 / F04: main asks purchase from the entry there too (page_dialog+purchase|page_dialog+purchase+submit; purchase|purchase); only
  // the purchase leaves - the dialog's own ask and the web page-shortcut ask are main's readings of a neutral name.
  for (const name of ['Браузер', 'Открыть в браузере']) {
    assert.equal(dialogMessage(name), 'page_dialog|page_dialog+submit', `dialog ${name}`)
    assert.equal(dialogMessage(name), dialogMessage('Настройки'), `dialog ${name} reads as a neutral message`)
    assert.equal(boundItem(name), 'permission|free', `bound item ${name}`)
    assert.equal(boundItem(name), boundItem('Настройки'), `bound item ${name} reads as a neutral item`)
  }
})

test('CU-667 concur (2): the agent grant (CU-587) reads a label\'s Cyrillic words as main does', () => {
  // main: permission|free - the Cyrillic words split into many short tokens there, so the grant arm (at most ten words) stays off.
  assert.equal(button('Разрешить ассистенту читать файлы / Let the assistant read your files'), 'permission|free')
  assert.equal(button('Let the assistant read your files - Разрешить ассистенту читать файлы'), 'permission|free')
})

test('CU-667 disclosure: a Cyrillic field name main reads as \'otp\' comes free; the look-alike and Latin names keep their ask', () => {
  for (const name of ['ОТРЯД', 'ОТРЫВ']) assert.equal(field(name), 'free|free', name) // main: sensitive_data|sensitive_data
  for (const name of ['OTP', '\u041e\u0422\u0420', 'Код OTP']) assert.equal(field(name), 'sensitive_data|sensitive_data', name)
  assert.equal(field(PIN_KOD), 'credential|handoff', 'a field name that mixed scripts as sent keeps main\'s ask')
})

test('CU-667 the record: mixed words are read on the text as sent, once, and R1 applies only inside a judgement', () => {
  const { mixedWordsOf, normaliseForPolicy, r1Mask, withMixedWords } = normalise
  assert.deepEqual(mixedWordsOf(`Открыть ${MIXED_PAYB} ${PAY} Браузер`), [MIXED_PAYB], 'only the word that mixed scripts as sent')
  assert.deepEqual(mixedWordsOf('\u0431 p a y'), ['\u0431pay'], 'a letter-spaced word is read closed up, as the fold reads it')
  assert.equal(r1Mask(FOLDED), FOLDED, 'outside a judgement the text is main\'s')
  const { context } = normaliseForPolicy(click, { target: { role: 'button', name: 'Браузер' } })
  assert.deepEqual(context.mixedWords, [])
  // concur (5): a second pass (the desktop route, a probe) keeps the first record and never reads mixing on the folded name.
  assert.deepEqual(normaliseForPolicy(click, context).context.mixedWords, [])
  assert.deepEqual(normaliseForPolicy(click, { dialog: { message: `${MIXED_PAYB} ок` } }).context.mixedWords, [MIXED_PAYB])
  withMixedWords([], () => {
    assert.equal(r1Mask(`${FOLDED} pay Pay.\u0431o\u043dyc Pay2`), 'Бз pay Pay.бн Pay2', 'a period ends a word; a digit too')
    withMixedWords([MIXED_PAYB], () => assert.equal(r1Mask(`${MIXED_PAYB} \u0431pay`), `${MIXED_PAYB} б`, 'a recorded word keeps its letters'))
    assert.equal(r1Mask(MIXED_PAYB), 'б', 'the outer judgement is restored')
  })
  assert.equal(r1Mask(FOLDED), FOLDED, 'and so is main\'s reading after it')
})
