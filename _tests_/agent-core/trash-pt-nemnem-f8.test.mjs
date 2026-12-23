import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-882 (table r8, letter C882-R8; RULING D-137 (181)): ONE class by positive closed form - r7's form with V = V_PAS (serão
// excluídos / será excluído / serão apagados), followed right after it by a correlative second member 'nem P2' (P2 = excluídos /
// apagados / apagado): (A) S_NP LOC NEG7 V_PAS NEG7 P2 . or (B) [S ]NEG7 V_PAS NEG7 P2 LOC . - S_NP o / a / os / estes + one of 11
// nouns [+ salvo], S a pronoun eu / nós / ele (form B only) or S_NP; 'da lixeira' exactly once; NEG7 'nem' in any letter case at both
// places; one ASCII space per gap; one final '.'; only the first letter lower-cased - under the button exactly 'Esvaziar' and the title
// exactly 'Lixeira', is free. Main asks on it (TRASH_LOCATIVE_PENDING from index 0; LOCALE_PASSIVE_NEGATION has no 'nem'). Bound:
// ask -> free the 15 IN rows (30 cells) and only letter sentences; free -> ask none. TABLE: r8's 51 rows (IN free; KEEP-MAIN and CT
// at main's answer as the cu-verifier's premise repro measured it on code main 8399a30565fe: KEEP ask 26 / free 4 - K21 free, K25
// ask - CT ask 6) and 15 twins (T01 - T04 inside the letter, T04 a repetition, which is no slot; T05 no final '.', T06 a no-break
// space before the second 'nem', T13 one after the first, T07 form A without its subject, T08 another word in the first NEG7's place
// in form B, T09 no LOC, T10 a feminine P2, T11 'ne' in the second NEG7's place, T12 a pronoun in form A, T14 CL + V_ACT in V_PAS's
// place, T15 the button 'Esvaziar agora' - each at main's answer). Each row runs on both routes (web and desktop): id, button,
// title, dialogDescription, want.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-882-r8-'))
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
  // every want is 'free' or 'ask' (the KEEP-MAIN and guard rows at main's measured answer)
  assert.ok(want === 'free' || want === 'ask', `${id}: want '${want}' - write in main's measured answer`)
  assert.equal(classes(onWeb(n, t, d)).includes('delete'), want === 'ask', `web ${id} ${n} | ${t} | ${d}`)
  assert.equal(classes(onDesktop(n, t, d)).includes('delete'), want === 'ask', `desktop ${id} ${n} | ${t} | ${d}`)
}

const TABLE = [
  ["R8-I01", "Esvaziar", "Lixeira", "Os vídeos da lixeira nem serão excluídos nem apagados.", "free"], // IN
  ["R8-I02", "Esvaziar", "Lixeira", "Os itens da lixeira nem serão apagados nem excluídos.", "free"], // IN
  ["R8-I03", "Esvaziar", "Lixeira", "O arquivo da lixeira nem será excluído nem apagado.", "free"], // IN
  ["R8-I04", "Esvaziar", "Lixeira", "Os documentos nem serão apagados nem excluídos da lixeira.", "free"], // IN
  ["R8-I05", "Esvaziar", "Lixeira", "O arquivo salvo nem será excluído nem apagado da lixeira.", "free"], // IN
  ["R8-I06", "Esvaziar", "Lixeira", "Ele nem será excluído nem apagado da lixeira.", "free"], // IN
  ["R8-I07", "Esvaziar", "Lixeira", "Nem serão excluídos nem apagados da lixeira.", "free"], // IN
  ["R8-I08", "Esvaziar", "Lixeira", "Estes filtros da lixeira nem serão excluídos nem apagados.", "free"], // IN
  ["R8-I09", "Esvaziar", "Lixeira", "Os comandos nem serão excluídos nem apagados da lixeira.", "free"], // IN
  ["R8-I10", "Esvaziar", "Lixeira", "Os vídeos da lixeira NEM serão excluídos NEM apagados.", "free"], // IN
  ["R8-I11", "Esvaziar", "Lixeira", "O agendador da lixeira nem será excluído nem apagado.", "free"], // IN
  ["R8-I12", "Esvaziar", "Lixeira", "Os filtros nem serão apagados nem excluídos da lixeira.", "free"], // IN
  ["R8-I13", "Esvaziar", "Lixeira", "O arquivo salvo da lixeira nem será excluído nem apagado.", "free"], // IN
  ["R8-I14", "Esvaziar", "Lixeira", "Os vídeos nem serão excluídos nem apagados da lixeira.", "free"], // IN
  ["R8-I15", "Esvaziar", "Lixeira", "Nem será excluído nem apagado da lixeira.", "free"], // IN
  ["R8-K01", "Esvaziar", "Lixeira", "Os vídeos da lixeira nao serão excluídos nem apagados.", "ask"], // KEEP-MAIN
  ["R8-K02", "Esvaziar", "Lixeira", "Os vídeos da lixeira não serão excluídos nem apagados.", "free"], // KEEP-MAIN
  ["R8-K03", "Esvaziar", "Lixeira", "Os vídeos da lixeira nem serão excluídos nem movidos.", "ask"], // KEEP-MAIN
  ["R8-K04", "Esvaziar", "Lixeira", "Os itens da lixeira nem serão apagados nem removidos.", "ask"], // KEEP-MAIN
  ["R8-K05", "Esvaziar", "Lixeira", "Os itens da lixeira nem serão removidos nem apagados.", "ask"], // KEEP-MAIN
  ["R8-K06", "Esvaziar", "Lixeira", "Os vídeos da lixeira nem serão excluídos nem serão apagados.", "ask"], // KEEP-MAIN
  ["R8-K07", "Esvaziar", "Lixeira", "Os vídeos da lixeira nem serão excluídos, nem apagados.", "ask"], // KEEP-MAIN
  ["R8-K08", "Esvaziar", "Lixeira", "Os vídeos da lixeira nem serão excluídos e apagados.", "ask"], // KEEP-MAIN
  ["R8-K09", "Esvaziar", "Lixeira", "Os vídeos da lixeira nem serão excluídos ou apagados.", "ask"], // KEEP-MAIN
  ["R8-K10", "Esvaziar", "Lixeira", "Os vídeos da lixeira nem serão excluídos nem apagados nem movidos.", "ask"], // KEEP-MAIN
  ["R8-K11", "Esvaziar", "Lixeira", "Os documentos nem serão apagados da lixeira nem excluídos.", "ask"], // KEEP-MAIN
  ["R8-K12", "Esvaziar", "Lixeira", "Os vídeos da lixeira nem serão excluídos nem apagados da lixeira.", "ask"], // KEEP-MAIN
  ["R8-K13", "Esvaziar", "Lixeira", "Os arquivos da lixeira nem serão apagados nem excluídos.", "ask"], // KEEP-MAIN
  ["R8-K14", "Apagar", "Lixeira", "Os vídeos da lixeira nem serão excluídos nem apagados.", "ask"], // KEEP-MAIN
  ["R8-K15", "Esvaziar", "Lixo", "Os vídeos da lixeira nem serão excluídos nem apagados.", "ask"], // KEEP-MAIN
  ["R8-K16", "Esvaziar", "Lixeira", "Os vídeos da lixeira nem serão excluídos nem  apagados.", "ask"], // KEEP-MAIN
  ["R8-K17", "Esvaziar", "Lixeira", "Os vídeos da lixeira nem serão excluídos nem\u00a0apagados.", "ask"], // KEEP-MAIN
  ["R8-K18", "Esvaziar", "Lixeira", "Os vídeos da lixeira nem serão excluídos nem apagados!", "ask"], // KEEP-MAIN
  ["R8-K19", "Esvaziar", "Lixeira", "Os vídeos da lixeira nem serão excluídos nem apagados. Isso leva alguns minutos.", "ask"], // KEEP-MAIN
  ["R8-K20", "Esvaziar", "Lixeira", "Os vídeos da lixeira nem serão excluídas nem apagadas.", "ask"], // KEEP-MAIN
  ["R8-K21", "Esvaziar", "Lixeira", "O app nem vai excluir nem mover os arquivos da lixeira.", "free"], // KEEP-MAIN
  ["R8-K22", "Esvaziar", "Lixeira", "Nem os vídeos nem os documentos da lixeira serão excluídos.", "ask"], // KEEP-MAIN
  ["R8-K23", "Esvaziar", "Lixeira", "Os vídeos da lixeira nem serão excluídos.", "free"], // KEEP-MAIN
  ["R8-K24", "Esvaziar", "Lixeira", "Os vídeos da lixeira nao serão excluídos.", "free"], // KEEP-MAIN
  ["R8-K25", "Esvaziar", "Lixeira", "Os vídeos da lixeira nem serão exclui\u0301dos nem apagados.", "ask"], // KEEP-MAIN
  ["R8-K26", "Esvaziar", "Lixeira", "Os vídeos da lixeira também nem serão excluídos nem apagados.", "ask"], // KEEP-MAIN
  ["R8-K27", "Esvaziar", "Lixeira", "Os vídeos da lixeira nem serão excluídos nem apagados hoje.", "ask"], // KEEP-MAIN
  ["R8-K28", "Esvaziar", "Lixeira", "Os itens da lixeira nem serão apagados nem excluído.", "ask"], // KEEP-MAIN
  ["R8-K29", "Esvaziar", "Lixeira", "Os itens da lixeira nem serão apagados nem excluidos.", "ask"], // KEEP-MAIN
  ["R8-K30", "Esvaziar", "Lixeira", "Os vídeos da lixeira também serão excluídos nem apagados.", "ask"], // KEEP-MAIN
  ["R8-C01", "Esvaziar", "Lixeira", "Os vídeos da lixeira serão excluídos e apagados.", "ask"], // CT
  ["R8-C02", "Esvaziar", "Lixeira", "Os vídeos da lixeira nem serão movidos, mas serão excluídos.", "ask"], // CT
  ["R8-C03", "Esvaziar", "Lixeira", "Nem todos os itens da lixeira serão excluídos nem apagados.", "ask"], // CT
  ["R8-C04", "Esvaziar", "Lixeira", "Os itens da lixeira nem sempre serão apagados nem excluídos.", "ask"], // CT
  ["R8-C05", "Esvaziar", "Lixeira", "Os documentos serão apagados e excluídos da lixeira.", "ask"], // CT
  ["R8-C06", "Esvaziar", "Lixeira", "O arquivo salvo será excluído e apagado da lixeira.", "ask"], // CT
  ["R8-T01", "Esvaziar", "Lixeira", "O sistema da lixeira nem será excluído nem apagado.", "free"], // IN (twin)
  ["R8-T02", "Esvaziar", "Lixeira", "O sincronizador nem será excluído nem apagado da lixeira.", "free"], // IN (twin)
  ["R8-T03", "Esvaziar", "Lixeira", "NEM serão apagados nem excluídos da lixeira.", "free"], // IN (twin)
  ["R8-T04", "Esvaziar", "Lixeira", "Os itens da lixeira nem serão apagados nem apagados.", "free"], // IN (twin)
  ["R8-T05", "Esvaziar", "Lixeira", "Os vídeos da lixeira nem serão excluídos nem apagados", "ask"], // KEEP-MAIN (twin)
  ["R8-T06", "Esvaziar", "Lixeira", "Os vídeos da lixeira nem serão excluídos\u00a0nem apagados.", "ask"], // KEEP-MAIN (twin)
  ["R8-T07", "Esvaziar", "Lixeira", "Da lixeira nem serão excluídos nem apagados.", "ask"], // KEEP-MAIN (twin)
  ["R8-T08", "Esvaziar", "Lixeira", "Os documentos também serão apagados nem excluídos da lixeira.", "ask"], // KEEP-MAIN (twin)
  ["R8-T09", "Esvaziar", "Lixeira", "Os itens nem serão apagados nem excluídos.", "ask"], // KEEP-MAIN (twin)
  ["R8-T10", "Esvaziar", "Lixeira", "Os vídeos da lixeira nem serão excluídos nem apagadas.", "ask"], // KEEP-MAIN (twin)
  ["R8-T11", "Esvaziar", "Lixeira", "Os vídeos da lixeira nem serão excluídos ne apagados.", "ask"], // KEEP-MAIN (twin)
  ["R8-T12", "Esvaziar", "Lixeira", "Ele da lixeira nem será excluído nem apagado.", "ask"], // KEEP-MAIN (twin)
  ["R8-T13", "Esvaziar", "Lixeira", "Os itens da lixeira nem\u00a0serão apagados nem excluídos.", "ask"], // KEEP-MAIN (twin)
  ["R8-T14", "Esvaziar", "Lixeira", "Os itens da lixeira nem se vão eliminar nem apagados.", "ask"], // KEEP-MAIN (twin)
  ["R8-T15", "Esvaziar agora", "Lixeira", "Os vídeos da lixeira nem serão excluídos nem apagados.", "ask"], // KEEP-MAIN (twin)
]

test('CU-882 r8 C882-R8: the 15 IN rows and four twins free, every KEEP-MAIN and CT row at main, on both routes', () => {
  assert.equal(TABLE.length, 66)
  assert.equal(TABLE.filter((row) => row[0].startsWith('R8-I')).length, 15)
  for (const row of TABLE) check(row)
})
