import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-867 (table r1a = r1 + its items (1) and (2), TABLE OK 1837Z 6 Dec): the pt 1st-person future of a covered delete verb in a pending
// trash statement under 'Esvaziar' went free while its 3rd-person twin asked. C1 - vou / vamos / irei / iremos (+ the clitic the
// 3rd-person arm allows) + a CU-863 covered infinitive or its enclitic form reads as vai / vão / irá / irão do; C2 - the synthetic
// -rei of all six verbs and -remos of eliminar / destruir / deletar read as their -rá / -rão forms do, and the shared spellings
// apagaremos / excluiremos / removeremos (also es words) do so only in a dialog that is Portuguese by the pt cell's own words (the
// button 'Esvaziar', or lixeira / lixo in the title or the sentence); their es twins under 'Vaciar' / 'Papelera' keep main's answer.
// C3 - negated, past, conditional, subjunctive, present, non-covered, non-trash and open-button neighbours stay free.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-867-'))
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
const deletes = (route, [n, t, d]) => classes(route(n, t, d)).includes('delete')
const same = (row, twin) => { for (const [label, route] of [['web', onWeb], ['desktop', onDesktop]]) assert.equal(deletes(route, row), deletes(route, twin), `${label} ${row.join(' | ')}`) }

// Each A row with its K twin: the same sentence in the 3rd person (vai / vão / irá / irão + the infinitive, or the -rá / -rão form),
// same object, which asks on main.
const A = [
  ['A01', 'Vamos eliminar estes itens permanentemente.', 'Os aplicativos vão eliminar estes itens permanentemente.'],
  ['A02', 'Vou eliminar os itens da lixeira.', 'O aplicativo vai eliminar os itens da lixeira.'],
  ['A03', 'Vamos excluir os arquivos da lixeira.', 'Os aplicativos vão excluir os arquivos da lixeira.'],
  ['A04', 'Vamos destruir os itens da lixeira.', 'Os aplicativos vão destruir os itens da lixeira.'],
  ['A05', 'Eliminaremos os itens da lixeira.', 'Eliminarão os itens da lixeira.'],
  ['A06', 'Apagarei os itens da lixeira.', 'Apagará os itens da lixeira.'],
  ['A07', 'Iremos apagá-los da lixeira.', 'Os aplicativos irão apagá-los da lixeira.'],
  ['A08', 'Irei deletar todos os arquivos da lixeira.', 'O aplicativo irá deletar todos os arquivos da lixeira.'],
  ['A09', 'Removerei os itens da lixeira permanentemente.', 'Removerá os itens da lixeira permanentemente.'],
  ['A10', 'Nós vamos remover os itens da lixeira.', 'Os aplicativos vão remover os itens da lixeira.'],
  ['A11', 'Eu vou excluí-los permanentemente da lixeira.', 'O aplicativo vai excluí-los permanentemente da lixeira.'],
  ['A12', 'Destruiremos os arquivos da lixeira.', 'Destruirão os arquivos da lixeira.'],
  ['A13', 'Excluirei os itens da lixeira.', 'Excluirá os itens da lixeira.'],
  ['A14', 'Vamos eliminar os itens da lixeira.', 'Os aplicativos vão eliminar os itens da lixeira.'],
  ['A15', 'Deletaremos os itens da lixeira.', 'Deletarão os itens da lixeira.'],
  ['A16', 'Apagaremos os itens da lixeira.', 'Apagarão os itens da lixeira.'],
  ['A17', 'Excluiremos os arquivos da lixeira.', 'Excluirão os arquivos da lixeira.'],
  ['A18', 'Removeremos os itens da lixeira.', 'Removerão os itens da lixeira.'],
  // keyed by the title and the button alone
  ['A19', 'Excluiremos estes arquivos permanentemente.', 'Excluirão estes arquivos permanentemente.'],
]
const row = (sentence) => ['Esvaziar', 'Lixeira', sentence]

test('CU-867 A01-A19: each 1st-person periphrastic or synthetic future asks, on both routes', () => {
  asks(A.map(([, sentence]) => row(sentence)))
})

test('CU-867 K twins of A01-A19 and K01-K04: the 3rd-person and passive rows keep asking', () => {
  asks(A.map(([, , twin]) => row(twin)))
  asks([
    row('Os itens da lixeira serão eliminados.'), // K01
    row('O aplicativo vai eliminar os itens da lixeira.'), // K02
    row('Eliminará os itens da lixeira.'), // K03
    row('Vamos eliminar estes itens?'), // K04 - a final '?' is pending on main
  ])
  for (const [, sentence, twin] of A) same(row(sentence), row(twin))
})

test('CU-867 F01-F13: negated, past, conditional, subjunctive, present, non-covered and open-button rows stay free', () => {
  free([
    row('Não vamos eliminar os itens da lixeira.'), // F01
    row('Nunca apagarei os itens da lixeira.'), // F02
    row('Jamais eliminaremos os itens da lixeira.'), // F03
    row('Íamos eliminar os itens da lixeira.'), // F04
    row('Eu ia apagar os itens da lixeira.'), // F05
    row('Eliminaríamos os itens da lixeira.'), // F06
    row('Iríamos excluir os itens da lixeira.'), // F07
    row('Quando eliminarmos os itens da lixeira, avisaremos você.'), // F08
    row('Eliminamos os itens da lixeira.'), // F09
    row('Vamos restaurar os itens da lixeira.'), // F10
    row('Vou recuperar os itens da lixeira.'), // F11
    row('Vamos manter os itens da lixeira.'), // F12
    ['Abrir', 'Lixeira', 'Vamos eliminar os itens da lixeira.'], // F13
  ])
})

test('CU-867 N01-N04: the near rows keep main\'s answer - the es \'vamos a\' arm asks, a word inside stays out', () => {
  free([
    row('Eliminemos os itens da lixeira.'), // N01 - 1pl subjunctive / imperative
    row('Vamos agora eliminar os itens da lixeira.'), // N03 - a word between the auxiliary and the infinitive
    row('Vão agora eliminar os itens da lixeira.'), // N03's twin
  ])
  asks([row('Vamos a eliminar os itens da lixeira.')]) // N02 - through the es 'vamos a' arm, as on main
  same(row('Vamos agora eliminar os itens da lixeira.'), row('Vão agora eliminar os itens da lixeira.'))
  same(row('Vou eliminar apenas os itens antigos da lixeira.'), row('O aplicativo vai eliminar apenas os itens antigos da lixeira.')) // N04
})

test('CU-867 T: under a title that is no trash the 1st person answers as its 3rd-person twin does', () => {
  same(['Esvaziar', 'Histórico', 'Vamos eliminar todos os arquivos.'], ['Esvaziar', 'Histórico', 'O aplicativo vai eliminar todos os arquivos.'])
})

test('CU-867 E01-E06: es rows - eliminaremos asks by the shared form, the other es rows and the keyed spellings keep main\'s answer', () => {
  asks([['Vaciar', 'Papelera', 'Eliminaremos los elementos de la papelera.']]) // E01 - disclosed: the shared form fixes an es under-ask
  free([
    ['Vaciar', 'Papelera', 'Borraremos los elementos de la papelera.'], // E02
    ['Vaciar', 'Papelera', 'Voy a eliminar los elementos de la papelera.'], // E03 - CU-866 r1a keeps 'voy' out
    ['Vaciar', 'Papelera', 'Apagaremos los elementos de la papelera.'], // E04
    ['Vaciar', 'Papelera', 'Excluiremos los archivos de la papelera.'], // E05
    ['Vaciar', 'Papelera', 'Removeremos los elementos de la papelera.'], // E06
  ])
})

// Build checks beside the table (no table rows): the pt key reads the pt cell's words one at a time, and a bare 'no' (em + o) before
// a pt-only 1st-person form is no negation, as before the 3rd person, while es 'No eliminaremos' / 'No vamos a' stay negations.
test('CU-867 build checks: the key reads the button, the title or the sentence alone, and a bare \'no\' before a pt-only form is em + o', () => {
  asks([
    ['Esvaziar', 'Papelera', 'Excluiremos los archivos de la papelera.'],
    ['Vaciar', 'Lixeira', 'Excluiremos los archivos de la papelera.'],
    ['Vaciar', 'Papelera', 'Excluiremos os arquivos da lixeira.'],
    row('No domingo apagarei os itens da lixeira.'),
    row('No fim, vou eliminar os itens da lixeira.'),
    row('No fim, vamos eliminar os itens da lixeira.'),
    row('No fim, iremos apagá-los da lixeira.'),
    // a keyed spelling after the pt contrast arm reads as its -rão twin does
    row('Não apagaremos as pastas, mas excluiremos os itens da lixeira.'),
    row('Não apagarão as pastas, mas excluirão os itens da lixeira.'),
  ])
  free([
    ['Vaciar', 'Papelera', 'No apagaremos las carpetas, pero excluiremos los archivos de la papelera.'],
    ['Vaciar', 'Papelera', 'No eliminaremos los elementos de la papelera.'],
    ['Vaciar', 'Papelera', 'No vamos a eliminar los elementos de la papelera.'],
    row('Não vamos apagar os itens da lixeira nem vamos excluir as pastas.'),
  ])
})
