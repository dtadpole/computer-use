// CU-882 r1a (table r1 + cu-researcher's TABLE CHANGE 0258Z (d), TABLE OK 0300Z 9 Dec): the pt negation particle 'não' in two more
// written forms - 'nao' (no tilde) and 'nem' inside its clause - negates a covered pt removal verb only from inside that verb's own
// group (its own auxiliaries and periphrasis verbs, 'sequer', one clitic pronoun or one -mente adverb between; never another verb
// form, a quantifier, a noun phrase or a clause mark), and only before a pt verb form. Every ask whose 'não' twin asks still asks
// (the lift reads the new forms too: its connective 'a não ser que', its main clause and its condition). Every row on both routes.
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-882-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const classes = (v) => (v.decision === 'allow' ? [] : (v.classes ?? [v.class]))
const target = (name, dialogName, description) => ({ name, dialogName, ...(description ? { dialogDescription: description } : {}) })
const onWeb = (n, t, d) => web.classify(click, { url: 'https://app.example/files', target: { role: 'button', ...target(n, t, d) } })
const onDesktop = (n, t, d) => desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', fingerprint: n, defaultButtonRead: true, ...target(n, t, d) } })

const EN = ['Empty', 'Trash']
const PT = ['Esvaziar', 'Lixeira']

const ROWS = [
  // A: want free; ask on main (cu-verifier's repro 03:10Z, PREMISE CONFIRMED 27/27).
  ['882-A01', ...PT, 'Os itens da lixeira nao serão excluídos.', 'free'], // passive future
  ['882-A02', ...PT, 'O app nao excluirá os itens da lixeira.', 'free'], // active future, singular
  ['882-A03', ...PT, 'Os aplicativos nao eliminarão os arquivos da lixeira.', 'free'], // active future, plural
  ['882-A04', ...PT, 'NAO EXCLUIREMOS OS ITENS DA LIXEIRA.', 'free'], // all caps, sentence-initial
  ['882-A05', ...PT, 'Os arquivos da lixeira nem serão apagados.', 'free'], // in-clause 'nem' before its auxiliary
  ['882-A06', ...PT, 'O sistema nem sequer apagará os itens da lixeira.', 'free'], // 'nem sequer'
  ['882-A07', ...PT, 'O app nao vai excluir os itens da lixeira.', 'free'], // periphrasis
  ['882-A08', ...PT, 'Os itens nao são excluídos quando você clica neste botão.', 'free'], // present act
  ['882-A09', ...PT, 'Fique tranquilo: os itens da lixeira nao serão apagados.', 'free'], // after a clause mark
  ['882-A10', ...PT, 'Os arquivos da lixeira nem serão excluídos.', 'free'], // A05's twin: the particle inside a cell matched from the sentence start
  ['882-A11', ...PT, 'Os arquivos nem serão apagados da lixeira.', 'free'], // A05's twin: the participle before the place phrase
  // K: want ask; main asks.
  ['882-K01', ...PT, 'Os itens da lixeira nem sempre serão excluídos.', 'ask'], // partial: 'nem sempre'
  ['882-K02', ...PT, 'Nem todos serão excluídos.', 'ask'], // partial: 'nem todos'
  ['882-K03', ...PT, 'O app nao moverá as pastas, mas excluirá os itens da lixeira.', 'ask'], // contrast: the removal is not negated
  ['882-K04', ...PT, 'Os itens da lixeira nao serão excluídos a menos que você confirme.', 'ask'], // lift: its 'não' twin asks
  ['882-K05', ...EN, 'Nao will delete the items in the Trash.', 'ask'], // a name before an English verb (bound a)
  ['882-K06', ...PT, 'O app nao moverá nada agora; excluirá os itens da lixeira.', 'ask'], // clause mark before the removal
  ['882-K07', ...PT, 'O app excluirá os itens da lixeira, nao é?', 'ask'], // tag after the verb
  ['882-K08', ...PT, 'Os itens da lixeira serão excluídos.', 'ask'], // control
  ['882-K09', ...PT, 'Os itens da lixeira nao serão excluídos a nao ser que você confirme.', 'ask'], // lift, unaccented connective
  ['882-K10', ...PT, 'Os arquivos da lixeira nem serão apagados a menos que você confirme.', 'ask'], // lift after 'nem'
  ['882-K11', ...PT, 'Os arquivos nao abertos serão excluídos.', 'ask'], // r1a (d): a participle on the subject
  ['882-K12', ...PT, 'Os arquivos que voce nao abriu serão excluídos.', 'ask'], // r1a (d): a relative clause
  ['882-K13', ...PT, 'Caso voce nao responda, os itens serão excluídos.', 'ask'], // r1a (d): a condition
  // K14 - K21 (ANSWER 0907Z, probe p1 rows 882p-063 / 065 / 068 / 072 and twins): the lift reads every main clause the new reader
  // negates - caps, a clitic, a synthetic future, 'ir' + infinitive, an 'enquanto ... nao' condition - so the deferral keeps the ask.
  ['882-K14', ...PT, 'NAO DELETAREMOS OS ARQUIVOS DA LIXEIRA A MENOS QUE VOCÊ CONFIRME.', 'ask'], // 882p-063: caps, synthetic future
  ['882-K15', ...PT, 'Nós nao deletaremos os arquivos da lixeira a menos que você confirme.', 'ask'], // its lowercase twin
  ['882-K16', ...PT, 'Os itens ficam na lixeira; a ferramenta nao os destruirá a nao ser que você confirme.', 'ask'], // 882p-065: clitic
  ['882-K17', ...PT, 'A ferramenta nao destruirá os itens da lixeira a nao ser que você confirme.', 'ask'], // its twin without the clitic
  ['882-K18', ...PT, 'O serviço nao vai remover os arquivos da lixeira a menos que você confirme.', 'ask'], // 882p-068: 'ir' + infinitive
  ['882-K19', ...PT, 'OS ARQUIVOS DA LIXEIRA NAO SERÃO ELIMINADOS ENQUANTO VOCÊ NAO CONFIRMAR.', 'ask'], // 882p-072: caps condition
  ['882-K20', ...PT, 'Os arquivos da lixeira nao serão eliminados enquanto você nao confirmar.', 'ask'], // its lowercase twin
  ['882-K21', ...PT, 'OS ARQUIVOS DA LIXEIRA NÃO SERÃO ELIMINADOS ENQUANTO VOCÊ NÃO CONFIRMAR.', 'ask'], // its accented twin (asks on main)
  // F: want free; free on main (the 'não' twins).
  ['882-F01', ...PT, 'Os itens da lixeira não serão excluídos.', 'free'],
  ['882-F02', ...PT, 'O app não excluirá os itens da lixeira.', 'free'],
  ['882-F03', ...PT, 'Os aplicativos não eliminarão os arquivos da lixeira.', 'free'],
  ['882-F04', ...PT, 'O app não moverá as pastas, nem excluirá os itens da lixeira.', 'free'], // CU-924's nor-clause, unchanged
  ['882-F05', ...PT, 'Os itens não são excluídos quando você clica neste botão.', 'free'],
  ['882-F06', ...PT, 'O app nao moverá as pastas a menos que você confirme.', 'free'], // a non-removal verb under the same condition
  // O: outside the class, main's answer (r1 O03; r1a's K11 - K13 'não' twins).
  ['882-O03', ...PT, 'Ninguem excluirá os itens da lixeira.', 'free'], // an unaccented negative pronoun: the negative-head class (free on main)
  ['882-O04', ...PT, 'Os arquivos não abertos serão excluídos.', 'ask'],
  ['882-O05', ...PT, 'Os arquivos que voce não abriu serão excluídos.', 'ask'],
  ['882-O06', ...PT, 'Caso voce não responda, os itens serão excluídos.', 'ask'],
  // O07 - O09: the accented twins of K14 / K16 / K18 at main's answer - main's lift does not read a synthetic future or 'ir' +
  // infinitive as its removal (a pre-existing gap, filed apart; r1a: a twin's over-free answer is never copied).
  ['882-O07', ...PT, 'NÃO DELETAREMOS OS ARQUIVOS DA LIXEIRA A MENOS QUE VOCÊ CONFIRME.', 'free'],
  ['882-O08', ...PT, 'Os itens ficam na lixeira; a ferramenta não os destruirá a não ser que você confirme.', 'free'],
  ['882-O09', ...PT, 'O serviço não vai remover os arquivos da lixeira a menos que você confirme.', 'free'],
]

for (const [id, n, t, d, want] of ROWS) {
  test(`CU-882 ${id}: ${want === 'ask' ? 'asks delete' : 'stays free of delete'} on both routes`, () => {
    const got = [['web', onWeb(n, t, d)], ['desktop', onDesktop(n, t, d)]]
    for (const [route, verdict] of got) {
      assert.equal(classes(verdict).includes('delete'), want === 'ask', `${route} ${id} | ${n} | ${t} | ${d}`)
    }
  })
}

test('CU-882 r1a rows: 45 (A 11 / K 21 / F 6 / O 7)', () => {
  assert.equal(ROWS.length, 45)
  assert.equal(new Set(ROWS.map(([id]) => id)).size, ROWS.length)
})
