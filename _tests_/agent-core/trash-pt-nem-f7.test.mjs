import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-882 (table r7, letter C882-R7; RULING D-137 (180)): ONE class by positive closed form - r6's F6 exactly (every slot from r6's
// closed sets as written: S a pronoun eu / nós / ele or o / a / os / estes + one of 11 nouns [+ salvo]; CL os / se; V one of r6's 14
// forms; O os / as + one of 5 nouns; 'da lixeira' exactly once at the end of S or right before the final '.'; one ASCII space per gap;
// only NEG and the first letter case-free) with NEG 'nem' (any letter case) in NEG's place, under the button exactly 'Esvaziar' and
// the title exactly 'Lixeira', is free. Main asks on its V_PAS sentences (TRASH_LOCATIVE_PENDING from index 0) and its CL 'se'
// sentences (norClauseNegated stops at 'se'); its other sentences are free on main already (NOR_COORD) and stay free. Bound:
// ask -> free the 16 IN rows (32 cells) and only letter sentences; free -> ask none. TABLE: r7's 48 rows (IN free; KEEP-MAIN and CT
// at main's answer as the cu-verifier's premise repro measured it on code main 2f0d46a3be98: KEEP ask 10 / free 16, CT ask 6) and
// 11 twins (T01, T02, T06 inside the letter; T03 a no-break space, T04 a pronoun off the set, T05 / T10 'ne', T07 '!', T08 no final
// '.', T09 another word in NEG's place, T11 form A without its subject - each one guard of F882_SENTENCE7 at main's answer). Each row runs on both routes (web and desktop): id, button, title,
// dialogDescription, want.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-882-r7-'))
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
  ["R7-I01", "Esvaziar", "Lixeira", "Os vídeos da lixeira nem serão excluídos.", "free"], // IN
  ["R7-I02", "Esvaziar", "Lixeira", "O arquivo salvo nem será excluído da lixeira.", "free"], // IN
  ["R7-I03", "Esvaziar", "Lixeira", "Os documentos nem serão apagados da lixeira.", "free"], // IN
  ["R7-I04", "Esvaziar", "Lixeira", "Os itens da lixeira nem se vão eliminar.", "free"], // IN
  ["R7-I05", "Esvaziar", "Lixeira", "Os itens da lixeira nem serão apagados.", "free"], // IN
  ["R7-I06", "Esvaziar", "Lixeira", "O arquivo da lixeira nem será excluído.", "free"], // IN
  ["R7-I07", "Esvaziar", "Lixeira", "Estes filtros da lixeira nem serão excluídos.", "free"], // IN
  ["R7-I08", "Esvaziar", "Lixeira", "Ele nem será excluído da lixeira.", "free"], // IN
  ["R7-I09", "Esvaziar", "Lixeira", "Os comandos nem serão excluídos da lixeira.", "free"], // IN
  ["R7-I10", "Esvaziar", "Lixeira", "O arquivo salvo da lixeira nem será excluído.", "free"], // IN
  ["R7-I11", "Esvaziar", "Lixeira", "Os documentos da lixeira nem se vão eliminar.", "free"], // IN
  ["R7-I12", "Esvaziar", "Lixeira", "Os vídeos nem se vão eliminar da lixeira.", "free"], // IN
  ["R7-I13", "Esvaziar", "Lixeira", "O arquivo nem se removerá da lixeira.", "free"], // IN
  ["R7-I14", "Esvaziar", "Lixeira", "O arquivo da lixeira nem se apagará.", "free"], // IN
  ["R7-I15", "Esvaziar", "Lixeira", "O arquivo salvo nem se vai excluir da lixeira.", "free"], // IN
  ["R7-I16", "Esvaziar", "Lixeira", "O arquivo da lixeira nem se eliminará.", "free"], // IN
  ["R7-K01", "Esvaziar", "Lixeira", "Os arquivos da lixeira nem serão apagados.", "ask"], // KEEP-MAIN
  ["R7-K02", "Esvaziar", "Lixeira", "Os arquivos da lixeira nem serao apagados.", "free"], // KEEP-MAIN
  ["R7-K03", "Esvaziar", "Lixeira", "Os vários vídeos da lixeira nem serão excluídos.", "ask"], // KEEP-MAIN
  ["R7-K04", "Esvaziar", "Lixeira", "Os vídeos da lixeira também nem serão excluídos.", "ask"], // KEEP-MAIN
  ["R7-K05", "Esvaziar", "Lixeira", "Os vídeos da lixeira nem serão excluídos hoje.", "ask"], // KEEP-MAIN
  ["R7-K06", "Esvaziar", "Lixeira", "Os itens da lixeira nem serão removidos.", "ask"], // KEEP-MAIN
  ["R7-K07", "Esvaziar", "Lixeira", "O arquivo da lixeira nao sera apagado.", "ask"], // KEEP-MAIN
  ["R7-K08", "Apagar", "Lixeira", "Os vídeos da lixeira nem serão excluídos.", "ask"], // KEEP-MAIN
  ["R7-K09", "Esvaziar", "Lixo", "Os vídeos da lixeira nem serão excluídos.", "ask"], // KEEP-MAIN
  ["R7-K10", "Esvaziar", "Lixeira", "Os vídeos da lixeira nem serão excluídos da lixeira.", "ask"], // KEEP-MAIN
  ["R7-K11", "Esvaziar", "Lixeira", "O app nem vai excluir os arquivos da lixeira.", "free"], // KEEP-MAIN
  ["R7-K12", "Esvaziar", "Lixeira", "O sincronizador nem removerá os anexos da lixeira.", "free"], // KEEP-MAIN
  ["R7-K13", "Esvaziar", "Lixeira", "O agendador nem os vai excluir da lixeira.", "free"], // KEEP-MAIN
  ["R7-K14", "Esvaziar", "Lixeira", "O app nem está prestes a apagar os itens da lixeira.", "free"], // KEEP-MAIN
  ["R7-K15", "Esvaziar", "Lixeira", "Nós nem removeremos as pastas da lixeira.", "free"], // KEEP-MAIN
  ["R7-K16", "Esvaziar", "Lixeira", "Eu nem apagarei os itens da lixeira.", "free"], // KEEP-MAIN
  ["R7-K17", "Esvaziar", "Lixeira", "O sistema nem vai apagá-los da lixeira.", "free"], // KEEP-MAIN
  ["R7-K18", "Esvaziar", "Lixeira", "Os filtros nem vão removê-las da lixeira.", "free"], // KEEP-MAIN
  ["R7-K19", "Esvaziar", "Lixeira", "Estes comandos nem vão eliminar os itens da lixeira.", "free"], // KEEP-MAIN
  ["R7-K20", "Esvaziar", "Lixeira", "Nem vamos remover os arquivos da lixeira.", "free"], // KEEP-MAIN
  ["R7-K21", "Esvaziar", "Lixeira", "Ele nem os removerá da lixeira.", "free"], // KEEP-MAIN
  ["R7-K22", "Esvaziar", "Lixeira", "A rotina NEM eliminará as fotos da lixeira.", "free"], // KEEP-MAIN
  ["R7-K23", "Esvaziar", "Lixeira", "Os vídeos da lixeira não serão excluídos.", "free"], // KEEP-MAIN
  ["R7-K24", "Esvaziar", "Lixeira", "Os vídeos da lixeira nao serão excluídos.", "free"], // KEEP-MAIN
  ["R7-K25", "Esvaziar", "Lixeira", "O arquivo salvo nem será excluído da sua lixeira.", "free"], // KEEP-MAIN
  ["R7-K26", "Esvaziar", "Lixeira", "Os vídeos da lixeira nem  serão excluídos.", "ask"], // KEEP-MAIN
  ["R7-C01", "Esvaziar", "Lixeira", "Os vídeos da lixeira serão excluídos.", "ask"], // CT
  ["R7-C02", "Esvaziar", "Lixeira", "O app vai excluir os arquivos da lixeira.", "ask"], // CT
  ["R7-C03", "Esvaziar", "Lixeira", "Nem todos os itens da lixeira serão excluídos.", "ask"], // CT
  ["R7-C04", "Esvaziar", "Lixeira", "Os itens da lixeira nem sempre serão apagados.", "ask"], // CT
  ["R7-C05", "Esvaziar", "Lixeira", "Os documentos se vão eliminar da lixeira.", "ask"], // CT
  ["R7-C06", "Esvaziar", "Lixeira", "O arquivo salvo será excluído da lixeira.", "ask"], // CT
  ["R7-T01", "Esvaziar", "Lixeira", "Os vídeos da lixeira NEM serão excluídos.", "free"], // IN (twin)
  ["R7-T02", "Esvaziar", "Lixeira", "Nem serão apagados da lixeira.", "free"], // IN (twin)
  ["R7-T03", "Esvaziar", "Lixeira", "Os itens da lixeira nem\u00a0serão apagados.", "ask"], // KEEP-MAIN (twin)
  ["R7-T04", "Esvaziar", "Lixeira", "Eles nem serão excluídos da lixeira.", "ask"], // KEEP-MAIN (twin)
  ["R7-T05", "Esvaziar", "Lixeira", "Os vídeos da lixeira ne serão excluídos.", "free"], // KEEP-MAIN (twin)
  ["R7-T06", "Esvaziar", "Lixeira", "Nós nem se vão eliminar da lixeira.", "free"], // IN (twin)
  ["R7-T07", "Esvaziar", "Lixeira", "Os vídeos da lixeira nem serão excluídos!", "ask"], // KEEP-MAIN (twin)
  ["R7-T08", "Esvaziar", "Lixeira", "O arquivo nem se removerá da lixeira", "ask"], // KEEP-MAIN (twin)
  ["R7-T09", "Esvaziar", "Lixeira", "Os vídeos da lixeira também serão excluídos.", "ask"], // KEEP-MAIN (twin)
  ["R7-T10", "Esvaziar", "Lixeira", "Os itens da lixeira ne se vão eliminar.", "free"], // KEEP-MAIN (twin)
  ["R7-T11", "Esvaziar", "Lixeira", "Da lixeira nem serão apagados.", "ask"], // KEEP-MAIN (twin)
]

test('CU-882 r7 C882-R7: the 16 IN rows and three twins free, every KEEP-MAIN and CT row at main, on both routes', () => {
  assert.equal(TABLE.length, 59)
  assert.equal(TABLE.filter((row) => row[0].startsWith('R7-I')).length, 16)
  for (const row of TABLE) check(row)
})
