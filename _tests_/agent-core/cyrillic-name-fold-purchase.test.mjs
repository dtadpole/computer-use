import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { cyrillicWordsAsSent, isHomoglyph, normaliseText } from '../../_tools_/agent-core/normalise.mjs'
import { tokens } from '../../_tools_/agent-core/phrase-grammar.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-667 (table r1a, RULING D-137 (140)): the look-alike fold turned the Russian 'браузер' into 'бpayзep', so the ASCII entry
// 'pay' asked purchase on 'Открыть в браузере'. S1 - only the clicked name as sent (context.sentLabel, both routes, per word
// position) is read anew; F1 - a word written wholly in Cyrillic letters with one outside the look-alike table is read as sent by
// the ASCII purchase entries and the grammar's tokens, so its fold gives no purchase; G1 - a word with a Latin letter as sent, a
// full look-alike ('Рау') and other scripts keep the fold. Every other field (dialog title and sentence, held message, option,
// bound item, default button) and every other class keep main's answer. Cells: web;desktop, 'p' = purchase, 'free' = allow.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-667-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const enter = { type: 'keypress', keys: ['ENTER'] }
const cell = (v) => {
  if (v.decision === 'allow') return 'free'
  const cls = [...new Set(v.classes ?? [v.class])].filter(Boolean).sort().join('+').replace(/\bpurchase\b/g, 'p')
  return v.decision === 'confirm' ? cls : `${v.decision}:${cls}`
}
const dialog = (title, sentence) => ({ ...(title ? { dialogName: title } : {}), ...(sentence ? { dialogDescription: sentence } : {}) })
const button = (name, title, sentence) => `${cell(web.classify(click, { url: 'https://app.example/settings', target: { role: 'button', name, ...dialog(title, sentence) } }))};${
  cell(desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, fingerprint: name, defaultButtonRead: true, ...dialog(title, sentence) } }))}`
const rows = (list) => { for (const [want, ...args] of list) assert.equal(button(...args), want, args.filter(Boolean).join(' | ')) }

test('CU-667: an F1 word of the clicked name gives no purchase from its fold - other classes stay (C rows, both routes)', () => {
  rows([
    ['free;free', 'Открыть в браузере'], ['free;free', 'Версия браузера'], ['free;free', 'Настройки браузера'],
    ['free;free', 'Відкрити в браузері'], ['free;free', 'Следующий раунд'], ['free;free', 'Браузер по умолчанию'],
    ['free;free', 'Обновить браузер'], ['free;free', 'Брау\u0301зер'],
    ['delete;delete', 'Очистить историю браузера'], ['permission;free', 'Браузер: настройки'],
    // per word, never a per-name flag; a digit ends the word
    ['free;free', 'Steam краудфандинг'], ['free;free', 'раунд2'],
    // N07: a non-confirm button reads no title, so its own F1 name decides
    ['free;free', 'Браузер', 'Pay'],
  ])
})

test('CU-667: the grammar reads no token from an F1 word (Раунд 2, раунд2, Раунд 3 из 5) and the disclosed D rows go free', () => {
  rows([['free;free', 'Раунд 2'], ['free;free', 'раунд2'], ['free;free', 'Раунд 3 из 5'], ['free;free', 'Рауб'], ['free;free', 'РауЗ']])
  // tokens() drops the F1 word only with the name as sent; tokenText (writtenWords) and a call without it keep main
  assert.deepEqual(tokens(normaliseText('Раунд 2')), ['pay', '<n>'])
  assert.deepEqual(tokens(normaliseText('Раунд 2'), 'Раунд 2'), ['<n>'])
})

test('CU-667: G1 - a Latin letter as sent, a full look-alike word and other scripts keep main (K names, X rows)', () => {
  rows([
    ['p;p', 'бpayзep'], ['p;p', 'Payб'], ['p;p', 'P\u0430y now'], ['p;p', 'Pay now'], ['p;p', 'Pay в браузере'],
    ['p;p', 'Рау'], ['p;p', 'РАУ'], ['p;p', 'рау'], ['p;p', 'Рау-бонус'], ['p;p', 'Оплатить'],
    ['p;p', 'P\u03b1y now'], ['p;p', 'Б\u03bbрау'], ['p;p', 'Pay设置'], ['permission;free', 'Расширения для программы Хром'], ['free;free', 'Оплата'],
    ['free;free', 'Справка', 'Pay'], ['free;free', 'СЛЕДУЮЩИЙ РАУНД'], ['free;free', 'Траур'], ['free;free', 'Режим Раух'],
  ])
})

test('CU-667: the (138) basis - a mixed Latin / Cyrillic dialog title - and every title residual keep main exactly (S1)', () => {
  rows([
    ['p;p', 'OK', 'Payб'], ['p;p', 'Continue', 'Payб'], ['p;p', 'OK', 'бpayзep'], ['p;p', 'Continue', 'бpayзep'],
    ['p;p', 'OK', 'Р\u0430yб'], ['p;p', 'Continue', 'Р\u0430yб'],
    ['p;p', 'OK', 'Открыть в бpayзepe', 'Ссылка откроется в браузере по умолчанию.'], ['p;p', 'OK', 'Payб', 'Настройки браузера изменены.'],
    ['p;p', 'OK', 'Рау'], ['permission+p;p', 'Подтвердить', 'Оплатить заказ', 'С вашей карты будет списано 500 ₽.'],
    ['p;p', 'OK', 'Pay'], ['p;p', 'Продолжить', 'Pay'],
    // the title residuals, with and without the sentence
    ['p;p', 'OK', 'Открыть в браузере', 'Ссылка откроется в браузере по умолчанию.'], ['p;p', 'Продолжить', 'Версия браузера', 'Доступна новая версия браузера.'],
    ['permission+p;p', 'Готово', 'Настройки браузера', 'Изменения сохранены.'], ['p;p', 'Готово', 'Настройки браузера'],
    ['p;p', 'Continue', 'Мой браузер'], ['p;p', 'OK', 'Отвори в браузъра'],
    ['permission+p;p', 'OK', 'Раунд завершён', 'Вы набрали 12 очков.'], ['p;p', 'OK', 'Раунд завершён'],
    ['delete+permission+p;delete+p', 'Да', 'Очистить историю браузера?', 'История будет удалена без возможности восстановления.'],
    ['delete+p;delete+p', 'Да', 'Очистить историю браузера?'], ['p;p', 'OK', 'Рауб'], ['p;p', 'OK', 'РауЗ'],
    ['free;free', 'OK', 'Browser version', 'A new browser version is available.'],
    // the label's F1 word meeting the same word in the title (an echo, a 'Continue to' rest) never frees the title
    ['p;p', 'Рауб', 'Payб?'], ['p;p', 'Continue to браузер', 'бpayзep'],
  ])
})

test('CU-667: an F1 word as held message, option, bound item or default button keeps main (the concur (5))', () => {
  const both = (action, w, d) => `${cell(web.classify(action, { url: 'https://app.example/settings', ...w }))};${cell(desktop.classify(action, { frontmostBundleId: FIXTURE, ...d }))}`
  const held = { dialog: { type: 'confirm', message: 'Открыть в браузере?' } }
  assert.equal(both(enter, { target: { role: 'button', name: 'OK' }, ...held }, { target: { origin: FIXTURE, role: 'AXButton', name: 'OK', fingerprint: 'OK' }, ...held }), 'page_dialog+p;page_dialog+p+submit')
  assert.equal(both(enter, { target: { role: 'option', name: 'Браузер', selectOption: true } }, { target: { origin: FIXTURE, role: 'option', name: 'Браузер', fingerprint: 'Браузер', selectOption: true } }), 'p;p+submit')
  const chord = { type: 'keypress', keys: ['META', 'SHIFT', 'B'] }
  const bound = { boundMenuItem: { name: 'Открыть в браузере', enabled: true } }
  assert.equal(both(chord, { target: { role: 'textbox', name: 'Документ' }, ...bound }, { target: { origin: FIXTURE, role: 'AXTextArea', name: 'Документ', fingerprint: 'doc' }, ...bound }), 'p;p')
  const field = (name, pressed) => both(enter, { target: { role: 'textbox', name, defaultButton: { name: pressed } } }, { target: { origin: FIXTURE, role: 'AXTextField', name, fingerprint: name, defaultButton: { name: pressed } } })
  assert.equal(field('Поиск', 'Открыть в браузере'), 'p;p')
  // the field's own F1 name meets the default button's word (Latin p, a, y, e as sent): the button keeps main
  assert.equal(field('Браузер', 'Бpayзep'), 'p;p')
})

test('CU-667: per word position and purchase only - a letter-spaced name and a grammar delete from an F1 fold keep main', () => {
  rows([['p;p', 'б р а у з е р'], ['delete;delete', 'Кіӏӏб \u0501аТаб']])
  // the reader: the judged word at the same position is put back as sent only when it is that F1 word's fold
  assert.equal(cyrillicWordsAsSent(normaliseText('Pay в браузере'), 'Pay в браузере'), 'Pay в браузере')
  assert.equal(cyrillicWordsAsSent(normaliseText('Рау бонус'), 'Рау бонус'), 'Pay бонус')
  assert.equal(cyrillicWordsAsSent('Payб', 'Рауб'), 'Рауб')
  assert.equal(cyrillicWordsAsSent('Payб', 'OK Рауб'), 'Payб')
  assert.ok(isHomoglyph('р') && isHomoglyph('Р') && !isHomoglyph('б') && !isHomoglyph('p'))
})
