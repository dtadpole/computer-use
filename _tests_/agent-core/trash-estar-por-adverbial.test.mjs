import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-911 (under-ask): es / pt 'estar por' + a covered infinitive asks over an emptying button only with an object after the verb
// (ES_POR_OBJECT / PT_POR_OBJECT), and that check read ONE next word, so a preposition-led adverbial between the infinitive and its
// object hid the object: 'Esvaziar' | 'Lixeira' | 'O sistema está por apagar para sempre os arquivos da lixeira.' went free while
// its plain twin ('O sistema está por apagar os arquivos da lixeira.') and its 'prestes a' twin asked. The marker table r1.1 (TABLE OK
// by cu-researcher 15:30Z 28 Nov; policy owner concur 15:30Z, shape A) lets ONE adverbial of the class stand before the object check:
// closed heads (pt 'para (todo o) sempre', 'de (uma (só)) vez (só) (por todas)', 'por completo / inteiro', 'em definitivo'; es 'para
// siempre (jamás)', 'de una vez (por todas)', 'por completo', 'del todo'), each read whole, and one open slot X only after a manner
// noun or 'título' (pt 'de / em forma / modo / maneira / caráter X', 'com caráter X', 'a título X'; es 'de / en forma / modo / manera
// / carácter X', 'con carácter X'), X a content word (no preposition, 'que', article or -mente adverb). After the adverbial the next
// word is no conjunction, subordinator or -mente adverb, then the object check is unchanged. Each row is pressed on both routes.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-911-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const classes = (v) => (v.decision === 'allow' ? [] : (v.classes ?? [v.class]))
const onWeb = (name, dialogName, description) => web.classify(click, { url: 'https://app.example/files', target: { role: 'button', name, dialogName, ...(description ? { dialogDescription: description } : {}) } })
const onDesktop = (name, dialogName, description) => desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, fingerprint: name, defaultButtonRead: true, dialogName, ...(description ? { dialogDescription: description } : {}) } })
// [web, desktop]: does the row ask delete on each route
const both = (n, t, d) => [classes(onWeb(n, t, d)).includes('delete'), classes(onDesktop(n, t, d)).includes('delete')]
const label = (n, t, d) => `${n} | ${t} | ${d ?? ''}`
// each row asks delete on both routes, beside each of its twins (same button and title), which ask on main
const twin = (rows) => {
  for (const [n, t, d, ...twins] of rows) {
    for (const dt of twins) assert.deepEqual(both(n, t, dt), [true, true], `twin asks: ${label(n, t, dt)}`)
    assert.deepEqual(both(n, t, d), [true, true], `asks: ${label(n, t, d)}`)
  }
}
// each row reads as its twin (same button and title) on both routes
const parity = (pairs) => {
  for (const [n, t, d, dt] of pairs) assert.deepEqual(both(n, t, d), both(n, t, dt), `parity ${label(n, t, d)} ~ ${dt}`)
}
const free = (rows) => {
  for (const [n, t, d] of rows) assert.deepEqual(both(n, t, d), [false, false], `free ${label(n, t, d)}`)
}

test('CU-911: the filed row, verbatim, asks delete on both routes, beside its plain and its prestes a twins that ask on main', () => {
  twin([
    ['Esvaziar', 'Lixeira', 'O sistema está por apagar para sempre os arquivos da lixeira.',
      'O sistema está por apagar os arquivos da lixeira.', 'O sistema está prestes a apagar para sempre os arquivos da lixeira.'],
  ])
})

// A1-A5: each beside its plain twin (a row of trash-active-imminent.test.mjs) and its 'prestes a' twin with the same adverbial.
test('CU-911: pt - a closed head or a manner frame with a content word before the object asks, as its plain and prestes a twins do', () => {
  twin([
    ['Esvaziar', 'Lixeira', 'O sistema está por apagar de vez os arquivos da lixeira.',
      'O sistema está por apagar os arquivos da lixeira.', 'O sistema está prestes a apagar de vez os arquivos da lixeira.'],
    ['Esvaziar', 'Lixeira', 'O sistema está por apagar de uma vez os arquivos da lixeira.',
      'O sistema está por apagar os arquivos da lixeira.', 'O sistema está prestes a apagar de uma vez os arquivos da lixeira.'],
    ['Esvaziar', 'Lixeira', 'O sistema está por apagar por completo os arquivos da lixeira.',
      'O sistema está por apagar os arquivos da lixeira.', 'O sistema está prestes a apagar por completo os arquivos da lixeira.'],
    ['Esvaziar', 'Lixeira', 'O sistema está por apagar em definitivo os arquivos da lixeira.',
      'O sistema está por apagar os arquivos da lixeira.', 'O sistema está prestes a apagar em definitivo os arquivos da lixeira.'],
    ['Esvaziar', 'Lixeira', 'O sistema está por apagar de forma irreversível os arquivos da lixeira.',
      'O sistema está por apagar os arquivos da lixeira.', 'O sistema está prestes a apagar de forma irreversível os arquivos da lixeira.'],
    // the plain twin the table names carries the bare adverb 'permanentemente', which the object check reads as a word
    ['Esvaziar', 'Lixeira', 'Você está por deletar de maneira permanente os itens da lixeira.',
      'Você está por deletar permanentemente os itens da lixeira.', 'Você está prestes a deletar de maneira permanente os itens da lixeira.'],
    ['Esvaziar', 'Lixeira', 'Estamos por remover em caráter definitivo todos os arquivos da lixeira.',
      'Estamos por remover todos os arquivos da lixeira.', 'Estamos prestes a remover em caráter definitivo todos os arquivos da lixeira.'],
    ['Esvaziar', 'Lixeira', 'O sistema está por apagar com caráter definitivo os arquivos da lixeira.',
      'O sistema está por apagar os arquivos da lixeira.', 'O sistema está prestes a apagar com caráter definitivo os arquivos da lixeira.'],
  ])
})

// E1-E3: es ES_POR_OBJECT, each beside its plain twin and its 'a punto de' twin with the same adverbial.
test('CU-911: es - a closed head or a manner frame with a content word before the object asks, as its plain and a punto de twins do', () => {
  twin([
    ['Vaciar', 'Papelera', 'Las aplicaciones están por suprimir para siempre todos los archivos de la papelera.',
      'Las aplicaciones están por suprimir todos los archivos de la papelera.', 'Las aplicaciones están a punto de suprimir para siempre todos los archivos de la papelera.'],
    ['Vaciar', 'Papelera', 'Las aplicaciones están por suprimir de una vez todos los archivos de la papelera.',
      'Las aplicaciones están por suprimir todos los archivos de la papelera.', 'Las aplicaciones están a punto de suprimir de una vez todos los archivos de la papelera.'],
    ['Vaciar', 'Papelera', 'Las aplicaciones están por suprimir por completo todos los archivos de la papelera.',
      'Las aplicaciones están por suprimir todos los archivos de la papelera.', 'Las aplicaciones están a punto de suprimir por completo todos los archivos de la papelera.'],
    ['Vaciar', 'Papelera', 'Las aplicaciones están por suprimir de modo irreversible todos los archivos de la papelera.',
      'Las aplicaciones están por suprimir todos los archivos de la papelera.', 'Las aplicaciones están a punto de suprimir de modo irreversible todos los archivos de la papelera.'],
    ['Vaciar', 'Papelera', 'Las aplicaciones están por suprimir con carácter definitivo todos los archivos de la papelera.',
      'Las aplicaciones están por suprimir todos los archivos de la papelera.', 'Las aplicaciones están a punto de suprimir con carácter definitivo todos los archivos de la papelera.'],
  ])
})

// F1 (cu-researcher 13:31Z) and U2 (15:11Z change 1): the open slot is a preposition, 'que' or a -mente adverb, so there is no skip.
test('CU-911: a function word or a -mente adverb in the open slot takes no skip - free, as on main', () => {
  free([
    ['Esvaziar', 'Lixeira', 'Os arquivos da lixeira estão por apagar a título de teste.'],
    ['Esvaziar', 'Lixeira', 'Os arquivos da lixeira estão por apagar de modo a liberar espaço.'],
    ['Vaciar', 'Papelera', 'Los archivos de la papelera están por eliminar de modo que quede espacio.'],
    ['Vaciar', 'Papelera', 'Los archivos de la papelera están por eliminar en forma de lote.'],
    ['Esvaziar', 'Lixeira', 'Os arquivos da lixeira estão por apagar de forma totalmente segura.'],
    ['Vaciar', 'Papelera', 'Los archivos de la papelera están por eliminar de forma totalmente segura.'],
  ])
})

// F2-F4: the item as subject ('yet to be deleted') with no object after the adverbial, a purpose 'para' + infinitive, an agent.
test('CU-911: no object after the adverbial, a purpose clause and an agent stay free, as their plain twins', () => {
  free([
    ['Esvaziar', 'Lixeira', 'Os arquivos da lixeira estão por apagar de forma irreversível.'],
    ['Esvaziar', 'Lixeira', 'Os arquivos da lixeira estão por apagar de vez.'],
    ['Esvaziar', 'Lixeira', 'Os arquivos da lixeira estão por apagar para sempre.'],
    ['Vaciar', 'Papelera', 'Los archivos de la papelera están por eliminar por completo.'],
    ['Esvaziar', 'Lixeira', 'Os arquivos da lixeira estão por apagar para liberar espaço.'],
    ['Esvaziar', 'Lixeira', 'Os arquivos da lixeira estão por apagar pelo sistema.'],
  ])
  parity([
    ['Esvaziar', 'Lixeira', 'Os arquivos da lixeira estão por apagar de forma irreversível.', 'Os arquivos da lixeira estão por apagar.'],
    ['Esvaziar', 'Lixeira', 'Os arquivos da lixeira estão por apagar de vez.', 'Os arquivos da lixeira estão por apagar.'],
    ['Esvaziar', 'Lixeira', 'Os arquivos da lixeira estão por apagar para sempre.', 'Os arquivos da lixeira estão por apagar.'],
    ['Vaciar', 'Papelera', 'Los archivos de la papelera están por eliminar por completo.', 'Los archivos de la papelera están por eliminar.'],
  ])
})

// F5: the negation window before the auxiliary, the past, the first person and the trash gate are unchanged.
test('CU-911: the negated, past, first-person and non-trash shapes stay free, as their plain twins', () => {
  free([
    ['Esvaziar', 'Lixeira', 'O sistema não está por apagar para sempre os arquivos da lixeira.'],
    ['Esvaziar', 'Lixeira', 'O sistema estava por apagar para sempre os arquivos da lixeira.'],
    ['Esvaziar', 'Lixeira', 'Estou por apagar para sempre os arquivos da lixeira.'],
    ['Esvaziar', 'Notas', 'O sistema está por apagar para sempre todas as notas.'],
  ])
  parity([
    ['Esvaziar', 'Lixeira', 'O sistema não está por apagar para sempre os arquivos da lixeira.', 'O sistema não está por apagar os arquivos da lixeira.'],
    ['Esvaziar', 'Lixeira', 'O sistema estava por apagar para sempre os arquivos da lixeira.', 'O sistema estava por apagar os arquivos da lixeira.'],
    ['Esvaziar', 'Lixeira', 'Estou por apagar para sempre os arquivos da lixeira.', 'Estou por apagar os arquivos da lixeira.'],
    ['Esvaziar', 'Notas', 'O sistema está por apagar para sempre todas as notas.', 'O sistema está por apagar todas as notas.'],
  ])
})

// The policy owner's notes (15:14Z): a conjunction right after the adverbial (U1), no pt 'de todo' head, a head read whole ('de uma
// vez só'), no frame for 'para o' or 'por perto', and es 'de una vez y para siempre'.
test('CU-911: a conjunction after the adverbial, the dropped de todo head, a head read whole and the non-frames stay free, as on main', () => {
  free([
    ['Esvaziar', 'Lixeira', 'Os arquivos da lixeira estão por apagar para sempre e não podem ser recuperados.'],
    ['Esvaziar', 'Lixeira', 'Os ficheiros do lixo estão por apagar de todo o disco.'],
    ['Esvaziar', 'Lixeira', 'Os ficheiros do lixo estão por apagar de todo lado.'],
    ['Esvaziar', 'Lixeira', 'Os arquivos da lixeira estão por apagar de uma vez só.'],
    ['Esvaziar', 'Lixeira', 'Os arquivos da lixeira estão por apagar para o servidor liberar espaço.'],
    ['Esvaziar', 'Lixeira', 'O assistente está por perto para apagar os arquivos da lixeira.'],
    ['Vaciar', 'Papelera', 'Los archivos de la papelera están por eliminar de una vez y para siempre.'],
  ])
})
