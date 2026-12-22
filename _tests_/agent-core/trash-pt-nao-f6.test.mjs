import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-882 (table r6, class F6; RULING D-137 (176)): ONE class by positive closed form. Under the button exactly 'Esvaziar' and the
// title exactly 'Lixeira', a description that is ONE sentence 'S? NEG CL? V O? .' with 'da lixeira' exactly once (at the end of S or
// right before the final '.'), every slot filled from r6's closed sets as written (S a pronoun eu / nós / ele or o / a / os / estes +
// one of 11 nouns [+ salvo]; NEG 'nao' in any case; CL os / se; V one of 14 forms - active, enclitic or passive; O os / as + one of 5
// nouns; one ASCII space per gap; only NEG and the first letter case-free), is free - main asks. Nothing else moves: ask -> free
// exactly the 18 cited rows, free -> ask none. TABLE: the 18 cited rows (free); the X rows a1, a2, a6, b1 - b4, c1 - c3 (ask, main's
// measured answer; a3 - a5 are not written here); GUARD rows, each one slot of a cited row outside F6, so that dropping that guard
// of f882Dialog / F882_SENTENCE fails the test where main asks - each at main's answer measured on code main 08b6ecaaefbb (G07 and
// 882-C06 are free on main and stay free).
// Each row runs on both routes (web and desktop): id, button, title, dialogDescription, want.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-882-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const classes = (v) => (v.decision === 'allow' ? [] : (v.classes ?? [v.class]))
const onWeb = (name, dialogName, description) => web.classify(click, { url: 'https://app.example/files', target: { role: 'button', name, dialogName, dialogDescription: description } })
const onDesktop = (name, dialogName, description) => desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, fingerprint: name, defaultButtonRead: true, dialogName, dialogDescription: description } })
const check = ([id, n, t, d, want]) => {
  // every want is 'free' or 'ask' (the X and guard rows at main's measured answer)
  assert.ok(want === 'free' || want === 'ask', `${id}: want '${want}' - write in main's measured answer`)
  assert.equal(classes(onWeb(n, t, d)).includes('delete'), want === 'ask', `web ${id} ${n} | ${t} | ${d}`)
  assert.equal(classes(onDesktop(n, t, d)).includes('delete'), want === 'ask', `desktop ${id} ${n} | ${t} | ${d}`)
}

const TABLE = [
  ["R4-01", "Esvaziar", "Lixeira", "O app nao vai excluir os arquivos da lixeira.", "free"], // cited
  ["R4-03", "Esvaziar", "Lixeira", "O sincronizador nao removerá os anexos da lixeira.", "free"], // cited
  ["R4-04", "Esvaziar", "Lixeira", "Os vídeos da lixeira nao serão excluídos.", "free"], // cited
  ["R4-05", "Esvaziar", "Lixeira", "O agendador nao os vai excluir da lixeira.", "free"], // cited
  ["R4-06", "Esvaziar", "Lixeira", "Os itens da lixeira nao se vão eliminar.", "free"], // cited
  ["R4-07", "Esvaziar", "Lixeira", "O app nao está prestes a apagar os itens da lixeira.", "free"], // cited
  ["T4-01", "Esvaziar", "Lixeira", "Nós nao removeremos as pastas da lixeira.", "free"], // cited
  ["T4-03", "Esvaziar", "Lixeira", "Eu nao apagarei os itens da lixeira.", "free"], // cited
  ["T6-07", "Esvaziar", "Lixeira", "O arquivo salvo nao será excluído da lixeira.", "free"], // cited
  ["T9-01", "Esvaziar", "Lixeira", "O sistema nao vai apagá-los da lixeira.", "free"], // cited
  ["T9-03", "Esvaziar", "Lixeira", "Os filtros nao vão removê-las da lixeira.", "free"], // cited
  ["882-C01", "Esvaziar", "Lixeira", "O sistema nao apagará os itens da lixeira.", "free"], // cited
  ["882-C02", "Esvaziar", "Lixeira", "Estes comandos nao vão eliminar os itens da lixeira.", "free"], // cited
  ["N01", "Esvaziar", "Lixeira", "Os documentos nao serão apagados da lixeira.", "free"], // cited
  ["N02", "Esvaziar", "Lixeira", "Nao vamos remover os arquivos da lixeira.", "free"], // cited
  ["N03", "Esvaziar", "Lixeira", "A rotina NAO eliminará as fotos da lixeira.", "free"], // cited
  ["N04", "Esvaziar", "Lixeira", "Ele nao os removerá da lixeira.", "free"], // cited
  ["aid882f/04", "Esvaziar", "Lixeira", "Nós nao removeremos os anexos da lixeira.", "free"], // cited
  ["a1", "Esvaziar", "Lixeira", "Os varios arquivos da lixeira nao serão excluídos.", "ask"], // X
  ["a2", "Esvaziar", "Lixeira", "As varias fotos da lixeira nao serão apagadas.", "ask"], // X
  ["a6", "Esvaziar", "Lixeira", "O app nao vai excluir os varios arquivos da lixeira.", "ask"], // X
  ["b1", "Esvaziar", "Lixeira", "O app tambem nao vai excluir os arquivos da lixeira.", "ask"], // X
  ["b2", "Esvaziar", "Lixeira", "O app ja nao vai excluir os arquivos da lixeira.", "ask"], // X
  ["b3", "Esvaziar", "Lixeira", "O app decerto nao vai excluir os arquivos da lixeira.", "ask"], // X
  ["b4", "Esvaziar", "Lixeira", "O app afinal nao vai excluir os arquivos da lixeira.", "ask"], // X
  ["c1", "Esvaziar", "Lixeira", "O app nao vai excluir o arquivo depressa da lixeira.", "ask"], // X
  ["c2", "Esvaziar", "Lixeira", "O app nao vai apagar o item devagar.", "ask"], // X
  ["c3", "Esvaziar", "Lixeira", "O sistema nao vai apagar o arquivo tambem.", "ask"], // X
  ["G01", "Esvaziar Lixeira", "Lixeira", "O app nao vai excluir os arquivos da lixeira.", "ask"], // guard: another button
  ["G02", "esvaziar", "Lixeira", "O app nao vai excluir os arquivos da lixeira.", "ask"], // guard: the button as written (case)
  ["G03", "Esvaziar", "Lixo", "O app nao vai excluir os arquivos da lixeira.", "ask"], // guard: another title
  ["G04", "Esvaziar", "Lixeira", "O app nao vai excluir os arquivos da lixeira. Eu nao apagarei os itens da lixeira.", "ask"], // guard: a second sentence after it
  ["G05", "Esvaziar", "Lixeira", "O app da lixeira nao vai excluir os arquivos da lixeira.", "ask"], // guard: 'da lixeira' twice
  ["G06", "Esvaziar", "Lixeira", "O app nao vai excluir os arquivos.", "ask"], // guard: 'da lixeira' missing
  ["G07", "Esvaziar", "Lixeira", "O sincronizador nao removera os anexos da lixeira.", "free"], // guard: an unaccented V (no folding)
  ["G08", "Esvaziar", "Lixeira", "O APP NAO VAI EXCLUIR OS ARQUIVOS DA LIXEIRA.", "ask"], // guard: all caps (case-sensitive past NEG and the first letter)
  ["G09", "Esvaziar", "Lixeira", "O app nao vai excluir  os arquivos da lixeira.", "ask"], // guard: a double space
  ["G10", "Esvaziar", "Lixeira", "O app nao os vai excluir os arquivos da lixeira.", "ask"], // guard: CL with an object
  ["G11", "Esvaziar", "Lixeira", "O sistema nao os vai apagá-los da lixeira.", "ask"], // guard: CL with an enclitic V
  ["G12", "Esvaziar", "Lixeira", "Os documentos nao se serão apagados da lixeira.", "ask"], // guard: CL with a passive V
  ["G13", "Esvaziar", "Lixeira", "O programa nao vai excluir os arquivos da lixeira.", "ask"], // guard: an off-list noun
  ["G14", "Esvaziar", "Lixeira", "O app nao vai excluir os documentos da lixeira.", "ask"], // guard: an off-list object noun
  ["G15", "Esvaziar", "Lixeira", "Ela nao os removerá da lixeira.", "ask"], // guard: an off-list subject
  ["G16", "Esvaziar", "Lixeira", "Eu da lixeira nao apagarei os itens.", "ask"], // guard: a pronoun with LOC
  ["G17", "Esvaziar", "Lixeira", "O app nao vai excluir os arquivos da lixeira", "ask"], // guard: no final '.'
  ["882-C06", "Esvaziar", "Lixeira", "Os itens da lixeira nao serão removidos.", "free"], // guard: an off-list passive V (r5a's KEEP row)
]

test('CU-882 r6 F6: the 18 cited rows free, the X rows ask and the guard rows at main, on both routes', () => {
  assert.equal(TABLE.length, 46)
  assert.equal(TABLE.filter((row) => row[4] === 'free' && !row[0].startsWith('G') && row[0] !== '882-C06').length, 18) // the cited rows
  for (const row of TABLE) check(row)
})
