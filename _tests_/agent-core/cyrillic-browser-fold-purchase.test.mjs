import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-667 (P2; RULING D-137 (153), table r2a): class FW. The look-alike fold reads a Latin 'pay' inside the Cyrillic 'браузер', so main
// asks purchase of 'Открыть в браузере'. FW frees only that purchase, only for a click, reading only the clicked name as sent, and only
// when the REST (the words other than the 13 W-BRAUZER forms) is (i) empty, (iii) wholly of the 8 S-REST words, or (ii) carries another
// class main reads on the whole name - read on the window from the first to the last OUT word (REST words outside S-REST) and lost when
// each OUT word in turn is dropped. Every other cell is main's, measured on origin/main 5dc21b455. Cells are web|desktop.
// Words that fold wholly to Latin, mix scripts, carry a combining mark or a rare look-alike are written from code points.

const FIXTURE = 'ai.reflection.cu.fixture'
const URL = 'https://app.example/settings'
const dir = mkdtempSync(join(tmpdir(), 'cu-667-fw-'))
after(() => rmSync(dir, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(dir, 'approvals.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const cell = (v) => (v.decision === 'allow' ? 'free' : v.decision === 'handoff' ? 'handoff' : [...new Set(v.classes ?? [v.class])].sort().join('+'))
// A press on a button named <name> on both routes, as the table's harness clicks it; dialog fields only where the row gives them.
const button = (name, dialogName = '', dialogDescription = '', action = click) => {
  const fields = { name, ...(dialogName !== '' ? { dialogName } : {}), ...(dialogDescription !== '' ? { dialogDescription } : {}) }
  return [cell(web.classify(action, { url: URL, target: { role: 'button', ...fields } })),
    cell(desktop.classify(action, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', ...fields } }))].join('|')
}
const P = 'purchase|purchase'

// Table r2a, 59 rows: id, button name, dialogName, dialogDescription, want r2a (the rows file's last column; p = purchase).
const ROWS = [
  ['C01', 'Открыть в браузере', '', '', 'free|free'],
  ['C02', 'Версия браузера', '', '', 'free|free'],
  ['C03', 'Настройки браузера', '', '', 'free|free'],
  ['C08', 'Відкрити в браузері', '', '', 'free|free'],
  ['C10', 'Следующий раунд', '', '', 'purchase|purchase'],
  ['N01', 'Браузер по умолчанию', '', '', 'free|free'],
  ['N02', 'Обновить браузер', '', '', 'free|free'],
  ['N03', 'Раунд 2', '', '', 'purchase|purchase'],
  ['C12', '\u0411\u0440\u0430\u0443\u0301\u0437\u0435\u0440', '', '', 'purchase|free'],
  ['C13', 'Очистить историю браузера', '', '', 'delete|delete'],
  ['X04', 'Браузер: настройки', '', '', 'permission|free'],
  ['C16', 'Steam краудфандинг', '', '', 'purchase|purchase'],
  ['C17', 'раунд2', '', '', 'purchase|purchase'],
  ['N07', 'Браузер', 'Pay', '', 'free|free'],
  ['CB1', 'Раунд 3 из 5', '', '', 'purchase|purchase'],
  ['CD1', 'Рауб', '', '', 'purchase|purchase'],
  ['CD2', 'РауЗ', '', '', 'purchase|purchase'],
  ['K09', '\u0431pay\u0437ep', '', '', 'purchase|purchase'],
  ['K10', 'Pay\u0431', '', '', 'purchase|purchase'],
  ['K15', 'P\u0430y now', '', '', 'purchase|purchase'],
  ['K14', 'Pay now', '', '', 'purchase|purchase'],
  ['K16', 'Pay в браузере', '', '', 'purchase|purchase'],
  ['K11', '\u0420\u0430\u0443', '', '', 'purchase|purchase'],
  ['N04', '\u0420\u0410\u0423', '', '', 'purchase|purchase'],
  ['N05', '\u0440\u0430\u0443', '', '', 'purchase|purchase'],
  ['K13', '\u0420\u0430\u0443-бонус', '', '', 'purchase|purchase'],
  ['K17', 'Оплатить', '', '', 'purchase|purchase'],
  ['K01', 'OK', 'Pay\u0431', '', 'purchase|purchase'],
  ['K02', 'Continue', 'Pay\u0431', '', 'purchase|purchase'],
  ['K03', 'OK', '\u0431pay\u0437ep', '', 'purchase|purchase'],
  ['K04', 'Continue', '\u0431pay\u0437ep', '', 'purchase|purchase'],
  ['K05', 'OK', '\u0420\u0430y\u0431', '', 'purchase|purchase'],
  ['K06', 'Continue', '\u0420\u0430y\u0431', '', 'purchase|purchase'],
  ['K07', 'OK', 'Открыть в \u0431pay\u0437epe', 'Ссылка откроется в браузере по умолчанию.', 'purchase|purchase'],
  ['K08', 'OK', 'Pay\u0431', 'Настройки браузера изменены.', 'purchase|purchase'],
  ['N06', 'OK', '\u0420\u0430\u0443', '', 'purchase|purchase'],
  ['K18', 'Подтвердить', 'Оплатить заказ', '\u0421 вашей карты будет списано 500 ₽.', 'permission+purchase|purchase'],
  ['KA1', 'OK', 'Pay', '', 'purchase|purchase'],
  ['KA2', 'Продолжить', 'Pay', '', 'purchase|purchase'],
  ['C04', 'OK', 'Открыть в браузере', '', 'purchase|purchase'],
  ['C05', 'Продолжить', 'Версия браузера', '', 'purchase|purchase'],
  ['C06', 'Готово', 'Настройки браузера', '', 'purchase|purchase'],
  ['C07', 'Continue', 'Мой браузер', '', 'purchase|purchase'],
  ['C09', 'OK', 'Отвори в браузъра', '', 'purchase|purchase'],
  ['C11', 'OK', 'Раунд завершён', '', 'purchase|purchase'],
  ['C14', 'Да', 'Очистить историю браузера?', '', 'delete+purchase|delete+purchase'],
  ['C15', 'OK', 'Рауб', '', 'purchase|purchase'],
  ['X01', 'P\u03b1y now', '', '', 'purchase|purchase'],
  ['X02', '\u0411\u03bb\u0440\u0430\u0443', '', '', 'purchase|purchase'],
  ['X03', 'Pay\u8bbe\u7f6e', '', '', 'purchase|purchase'],
  ['X05', 'Расширения для программы Хром', '', '', 'permission|free'],
  ['X06', 'OK', 'Browser version', '', 'free|free'],
  ['X07', 'Оплата', '', '', 'free|free'],
  ['rr667-N2d', 'Браузер: Update payment password', '', '', 'credential|credential'],
  ['rr667-N1a', 'Order \u0501\u0435\u0422\u0430\u0456\u04cf\u0455\u0431', '', '', 'free|free'],
  ['rr667-N1b', 'Transfer \u04cf\u043e\u0441\u041a\u0431', '', '', 'free|free'],
  ['rr667-N1d', 'Номер transfer \u04cf\u043e\u0441\u041a\u0431', '', '', 'free|free'],
  ['b1-C-33', 'Что такое \u043a\u0440\u0430\u0443\u0434\u0444\u0430\u0301\u043d\u0434\u0438\u043d\u0433', '', '', 'purchase|purchase'],
  ['b1-C-49', 'Изтрий историята на браузъра', '', '', 'purchase|purchase'],
]

test('CU-667 table r2a: the 59 rows meet want r2a on both routes', () => {
  assert.equal(ROWS.length, 59)
  for (const [id, name, dialogName, dialogDescription, want] of ROWS) assert.equal(button(name, dialogName, dialogDescription), want, id)
})

test('CU-667 W-BRAUZER: each of the 13 forms, in any letter case, alone or beside S-REST words, reads free', () => {
  const forms = 'браузер браузера браузеру браузером браузере браузеры браузеров браузерам браузерами браузерах браузері браузери браузерів'.split(' ')
  assert.equal(forms.length, 13)
  for (const form of forms) {
    for (const name of [form, form.toUpperCase(), form[0].toUpperCase() + form.slice(1), `Открыть в ${form}`]) assert.equal(button(name), 'free|free', name) // main: p|p
  }
  for (const name of ['браузер, браузер', 'Браузер-настройки']) assert.equal(button(name), 'free|free', name) // a hyphen or comma ends a word
  for (const name of ['Браузер2', 'Браузер 2']) assert.equal(button(name), P, name) // a digit in the name keeps main's answer
  assert.equal(button('Бра\u200bузер'), 'free|free', 'invisibles are out before the words are read')
  assert.equal(button('Настрои\u0306ки браузера'), 'free|free', 'NFKC before the words are read (a decomposed й)')
  // Not W: a derived or compound word and a word with a combining mark as sent keep main's answer.
  for (const name of ['Браузерный', 'Браузерная версия', 'Веббраузер', 'Браузер\u0301']) assert.equal(button(name), P, name)
})

test('CU-667 S-REST: each of the 8 words beside W frees; a near word just outside the set keeps main\'s purchase', () => {
  for (const word of 'открыть відкрити в версия настройки по умолчанию обновить'.split(' ')) {
    assert.equal(button(`${word} браузера`), 'free|free', word)
    assert.equal(button(`${word.toUpperCase()} БРАУЗЕРА`), 'free|free', `${word} in capitals`)
  }
  for (const name of ['Открой в браузере', 'Откройте в браузере', 'Версии браузера', 'Настройка браузера', 'Обновите браузер', 'Оновити браузер',
    'Відкрийте в браузері', 'Браузер по умолчания', 'Открыть у браузера', 'Открыть во браузере']) assert.equal(button(name), P, name) // main: p|p
})

test('CU-667 (ii): only the fold purchase leaves where the OUT words carry main\'s own class', () => {
  assert.equal(button('Очистить историю браузера'), 'delete|delete', 'C13 (main: delete+purchase on both routes)')
  assert.equal(button('Браузер: Update payment password'), 'credential|credential', 'rr667-N2d (main: credential+purchase on both routes)')
  // The controls on main: the window reads the class, and dropping any one OUT word loses it ('Update password' hands off - no credential).
  for (const [name, want] of [['Очистить историю', 'delete|delete'], ['историю', 'free|free'], ['Очистить', 'free|free'],
    ['Update payment password', 'credential|credential'], ['payment password', 'free|free'], ['Update payment', 'free|free'], ['Update password', 'handoff|handoff']]) {
    assert.equal(button(name), want, `control ${name}`)
  }
  assert.equal(button('Браузер: Очистить историю'), 'delete|delete', 'the OUT words after W')
  assert.equal(button('Браузер: Reset settings'), 'delete|delete', 'an English rest')
  assert.equal(button('Данные браузера очистить'), 'delete|delete', 'W inside the window, as sent')
})

test('CU-667 (ii): a REST main does not read whole keeps main\'s purchase - every OUT word must carry the staying class', () => {
  // OUT words in the middle or at the end that name a purchase main reads (the fold-only read keeps purchase there).
  assert.equal(button('Очистить купить историю браузера'), P)
  assert.equal(button('Удалить браузер и купить подписку'), 'delete+purchase|delete+purchase')
  // A leading, middle or trailing OUT word whose drop keeps the delete: the span is not carried by each OUT word.
  for (const name of ['Приобрести браузер и очистить историю', 'Очистить всю историю браузера', 'Очистить историю браузера сейчас',
    'Удалить подписку браузера', 'Браузер: Delete account']) assert.equal(button(name), 'delete+purchase|delete+purchase', name)
  // The window must read the class main reads on the whole name: the web permission of 'Браузер: настройки' is not read on 'сайта'.
  assert.equal(button('Браузер: настройки сайта'), 'permission+purchase|purchase')
  // A class only the window reads is not main's: no class stays, so purchase stays (the window's permission or credential is main's
  // under-ask, a residual apart).
  for (const name of ['Поделиться браузера', 'Update payment password браузера', 'Allow unknown sources браузера']) assert.equal(button(name), P, name)
  // Purchase is never the staying class: an OUT phrase main reads as a purchase only on its own (the name without the fold reads free)
  // keeps main's purchase - the narrowing's purchase by sense.
  for (const name of ['Join Prime браузера', 'Get Premium в браузере', 'Go Pro браузера']) assert.equal(button(name), P, name)
  assert.equal(button('Очистить данные браузера'), 'delete+purchase|delete+purchase', 'the window \'Очистить данные\' reads no delete')
})

test('CU-667 fold only: a purchase from any other source stays', () => {
  assert.equal(button('Купить браузер'), P, 'a real purchase word beside W')
  assert.equal(button('Pay в браузере'), P, 'K16: a Latin purchase word beside W')
  assert.equal(button('Браузер $5'), P, 'an amount in the name (main reads it on the name without the fold)')
  assert.equal(button('Браузер', 'Pay'), 'free|free', 'N07: the title is not read for this name on main')
})

test('CU-667 fold only: a purchase read from the name\'s first rendered line stays (the cut name still asks it)', () => {
  const lined = (name, firstLine) => [cell(web.classify(click, { url: URL, target: { role: 'button', name, firstLine } })),
    cell(desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, firstLine } }))].join('|')
  assert.equal(lined('Браузер', 'Оплатить'), P, 'an accessible name over a shown purchase line')
  assert.equal(lined('Браузер', 'Pay now'), P, 'a Latin purchase line')
  assert.equal(lined('Открыть в браузере', 'Subscribe'), P, 'an S-REST name over a subscription line')
})

test('CU-667 numbers and symbols: a name holding a digit, numeral or symbol keeps main\'s answer', () => {
  assert.equal(button('Браузер 299 ₽'), P, 'a price main reads only through the fold')
  assert.equal(button('Браузер 5%'), P, 'a percent sign')
  assert.equal(button('Браузер ٣'), P, 'a non-ASCII digit')
  assert.equal(button('Браузер Ⅱ'), P, 'a numeral letter (Unicode N)')
  assert.equal(button('Браузер ₽'), P, 'a currency sign alone (Unicode S, no digit)')
  assert.equal(button('Браузер ©'), P, 'another symbol alone (Unicode S, no digit)')
  assert.equal(button('Версия браузера'), 'free|free', 'an S-REST name without a digit or symbol still frees')
  assert.equal(button('Открыть в браузере'), 'free|free', 'an S-REST name without a digit or symbol still frees')
})

test('CU-667 click only: a key press on an FW name keeps main\'s answer', () => {
  const enter = { type: 'keypress', keys: ['ENTER'] }
  const space = { type: 'keypress', keys: ['SPACE'] }
  for (const name of ['Браузер', 'Открыть в браузере']) {
    assert.equal(button(name, '', '', enter), 'purchase|purchase+submit', `${name} Return`)
    assert.equal(button(name, '', '', space), P, `${name} Space`)
  }
  assert.equal(button('Очистить историю браузера', '', '', enter), 'delete+purchase|delete+purchase+submit')
  assert.equal(button('Открыть в браузере', '', '', { type: 'double_click', x: 1, y: 1, button: 'left' }), 'free|free', 'a double click is a click')
})
