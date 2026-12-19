import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-1061 (under-ask; table r1a, TABLE OK 2356Z; policy owner concur (1)-(7)): in the pt arms of the active imminent cell
// (TRASH_ACTIVE_IMMINENT_ALL: está / estão / estás / estamos + prestes a / a ponto de / para within the cell's gap, or 'por' + an
// object) a covered removal verb in the PERSONAL infinitive went free while its plain and clitic twins asked delete: the verb list
// held only the plain infinitives and the -lo(s) / -la(s) clitics, closed by a letter stop. The twin rule: inside those two arms a
// covered verb (excluir, deletar, apagar, remover, eliminar, destruir) in the personal infinitive (-es / -mos / -des / -em, standard
// spelling, letter-stopped; with its enclitic -mo-lo(s), -re-lo(s), -rde-lo(s), -em-no(s)) answers as its plain twin in the same
// slot, and the plain twin is what the negation window and the cut reader read; 'esvaziar' likewise, only where 'esvaziar' asks.
// Unaccented spellings, the frame's negations, other frames and other cells keep main's answer. Each row is pressed on both routes
// (web createPolicy classify, desktop createAppPolicy classify of an always-granted fixture app), under 'Esvaziar' | 'Lixeira'.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-1061-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const classes = (v) => (v.decision === 'allow' ? [] : (v.classes ?? [v.class]))
const onWeb = (name, dialogName, description) => web.classify(click, { url: 'https://app.example/files', target: { role: 'button', name, dialogName, ...(description ? { dialogDescription: description } : {}) } })
const onDesktop = (name, dialogName, description) => desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, fingerprint: name, defaultButtonRead: true, dialogName, ...(description ? { dialogDescription: description } : {}) } })
const deletes = (v) => v.decision !== 'allow' && classes(v).includes('delete')
const asks = (texts) => { for (const d of texts) { assert.ok(deletes(onWeb('Esvaziar', 'Lixeira', d)), `web ${d}`); assert.ok(deletes(onDesktop('Esvaziar', 'Lixeira', d)), `desktop ${d}`) } }
const free = (texts) => { for (const d of texts) { assert.ok(!classes(onWeb('Esvaziar', 'Lixeira', d)).includes('delete'), `web ${d}`); assert.ok(!classes(onDesktop('Esvaziar', 'Lixeira', d)).includes('delete'), `desktop ${d}`) } }
// [personal row, its plain twin in the same slot]: the row answers as the twin on each route.
const twins = (pairs) => {
  for (const [a, b] of pairs) {
    assert.equal(deletes(onWeb('Esvaziar', 'Lixeira', a)), deletes(onWeb('Esvaziar', 'Lixeira', b)), `web ${a} / ${b}`)
    assert.equal(deletes(onDesktop('Esvaziar', 'Lixeira', a)), deletes(onDesktop('Esvaziar', 'Lixeira', b)), `desktop ${a} / ${b}`)
  }
}
// both ask delete on both routes (so the row answers as its twin); a twin shared by several rows is pressed once
const askAsTwin = (pairs) => asks([...new Set(pairs.flat())])

test('CU-1061: table rows C01 - C13 - a personal infinitive in the imminent frame asks delete, as its plain twin does', () => {
  askAsTwin([
    ['Os administradores estão prestes a apagarem os arquivos da lixeira.', 'Os administradores estão prestes a apagar os arquivos da lixeira.'],
    ['Os administradores estão a ponto de excluírem os arquivos da lixeira.', 'Os administradores estão a ponto de excluir os arquivos da lixeira.'],
    ['Os administradores estão para removerem os arquivos da lixeira.', 'Os administradores estão para remover os arquivos da lixeira.'],
    ['Os administradores estão por apagarem os itens da lixeira.', 'Os administradores estão por apagar os itens da lixeira.'],
    ['Nós estamos prestes a eliminarmos os arquivos da lixeira.', 'Nós estamos prestes a eliminar os arquivos da lixeira.'],
    ['Tu estás a ponto de destruíres os arquivos da lixeira.', 'Tu estás a ponto de destruir os arquivos da lixeira.'],
    ['Estamos para deletarmos os itens da lixeira.', 'Estamos para deletar os itens da lixeira.'],
    ['Estás por excluíres os arquivos da lixeira.', 'Estás por excluir os arquivos da lixeira.'],
    ['Os técnicos estão prestes a finalmente apagarem os arquivos da lixeira.', 'Os técnicos estão prestes a finalmente apagar os arquivos da lixeira.'],
    ['Os administradores estão a ponto de deletarem os itens da lixeira.', 'Os administradores estão a ponto de deletar os itens da lixeira.'],
    ['Os administradores estão para eliminarem os arquivos da lixeira.', 'Os administradores estão para eliminar os arquivos da lixeira.'],
    ['Os administradores estão prestes a destruírem os arquivos da lixeira.', 'Os administradores estão prestes a destruir os arquivos da lixeira.'],
    // C13: the auxiliary's person is not read (a mismatch still states a pending deletion)
    ['Os administradores estão prestes a apagarmos os arquivos da lixeira.', 'Os administradores estão prestes a apagar os arquivos da lixeira.'],
  ])
})

test('CU-1061: table r1a rows D03 - D06, Q1a and K10 (G1 dropped) ask delete as their plain twins', () => {
  askAsTwin([
    ['Os técnicos estão prestes a apagarem os arquivos da lixeira?', 'Os técnicos estão prestes a apagar os arquivos da lixeira?'],
    // D04, Q1a: the negative head's auxiliary gap is main's own, a residual filed apart; the row takes its twin's answer
    ['Nenhum dos técnicos está prestes a finalmente apagarem os arquivos da lixeira.', 'Nenhum dos técnicos está prestes a finalmente apagar os arquivos da lixeira.'],
    ['Nenhum de nós estamos prestes a apagarmos os arquivos da lixeira.', 'Nenhum de nós estamos prestes a apagar os arquivos da lixeira.'],
    // D05, K10: the cell's gap reads across 'sair se' and 'sair;' as on main for the twin (disclosed, safe side)
    ['Os técnicos estão para sair se apagarem os arquivos da lixeira.', 'Os técnicos estão para sair se apagar os arquivos da lixeira.'],
    ['Os administradores estão para sair; se apagarem os arquivos da lixeira, avisem.', 'Os administradores estão para sair; se apagar os arquivos da lixeira, avisem.'],
    ['Estamos prestes a todos apagarmos os arquivos da lixeira.', 'Estamos prestes a todos apagar os arquivos da lixeira.'],
  ])
})

test('CU-1061: the hand-on - the negation window reads the plain twin, so a bare \'No\' before the auxiliary is read as for the twin', () => {
  // D02: 'deletar' is pt-only (TRASH_PT_ONLY_VERB), so 'No fim' is no negation before it - nor before 'deletarem'
  askAsTwin([
    ['No fim, os técnicos estão prestes a deletarem os arquivos da lixeira.', 'No fim, os técnicos estão prestes a deletar os arquivos da lixeira.'],
    // the enclitic hands on its clitic twin ('apagarem-nos' -> 'apagá-los'), read whole, not as 'apagarem' + '-nos'
    ['No fim, os técnicos estão prestes a apagarem-nos da lixeira.', 'No fim, os técnicos estão prestes a apagá-los da lixeira.'],
  ])
  // 'apagar' is shared with es, so 'No fim' stays a negation before it, and before 'apagarem' (both free, as on main)
  free(['No fim, os técnicos estão prestes a apagarem os arquivos da lixeira.', 'No fim, os técnicos estão prestes a apagar os arquivos da lixeira.'])
  twins([['No fim, os técnicos estão prestes a apagarem os arquivos da lixeira.', 'No fim, os técnicos estão prestes a apagar os arquivos da lixeira.']])
})

test('CU-1061: the cut reader - a contrast clause after a negation reads the personal form as its plain twin', () => {
  askAsTwin([
    // D01
    ['Os técnicos não restauraram nada, mas estão prestes a apagarem os arquivos da lixeira.', 'Os técnicos não restauraram nada, mas estão prestes a apagar os arquivos da lixeira.'],
    ['Os técnicos não restauraram nada, mas no fim estão prestes a deletarem os arquivos da lixeira.', 'Os técnicos não restauraram nada, mas no fim estão prestes a deletar os arquivos da lixeira.'],
    ['Os técnicos não restauraram nada, mas no fim estão prestes a apagarem-nos da lixeira.', 'Os técnicos não restauraram nada, mas no fim estão prestes a apagá-los da lixeira.'],
    // after a shared negator only (nunca / jamais) the clause is not fixed as pt (CU-929), so its first bare 'no' is masked only
    // before a pt-only verb (cutClauseSharesNegation): the clause reads the twin 'deletar' / 'apagá-los', not 'deletarem' / 'apagarem-nos'
    ['Os técnicos diziam que nunca, mas no fim estão prestes a deletarem os arquivos da lixeira.', 'Os técnicos diziam que nunca, mas no fim estão prestes a deletar os arquivos da lixeira.'],
    ['Os técnicos diziam que nunca, mas no fim estão prestes a apagarem-nos da lixeira.', 'Os técnicos diziam que nunca, mas no fim estão prestes a apagá-los da lixeira.'],
    ['Eles diziam jamais, mas no fim estão por deletarem os arquivos da lixeira.', 'Eles diziam jamais, mas no fim estão por deletar os arquivos da lixeira.'],
  ])
  // 'apagar' is shared with es: there the 'no' stays a negator before the twin and before the personal form (both free, as on main)
  free(['Os técnicos diziam que nunca, mas no fim estão prestes a apagarem os arquivos da lixeira.', 'Os técnicos diziam que nunca, mas no fim estão prestes a apagar os arquivos da lixeira.'])
})

test('CU-1061: table rows Q2a - Q2d - the personal enclitic asks as its clitic twin, in the marker arm and after \'por\'', () => {
  askAsTwin([
    ['Os administradores estão prestes a apagarem-nos da lixeira.', 'Os administradores estão prestes a apagá-los da lixeira.'],
    ['Estamos prestes a apagarmo-los da lixeira.', 'Estamos prestes a apagá-los da lixeira.'],
    ['Estás a ponto de excluíre-los da lixeira.', 'Estás a ponto de excluí-los da lixeira.'],
    ['Os administradores estão por apagarem-nos da lixeira.', 'Os administradores estão por apagá-los da lixeira.'],
    ['Estamos prestes a apagarde-los da lixeira.', 'Estamos prestes a apagá-los da lixeira.'],
    ['Estamos por excluirmo-los da lixeira.', 'Estamos por excluí-los da lixeira.'],
  ])
})

test('CU-1061: every ending and enclitic of each covered verb asks as its twin, in the \'prestes a\' arm and the \'por\' arm', () => {
  const plains = { deletar: 'deletá', apagar: 'apagá', remover: 'removê', eliminar: 'eliminá', excluir: 'excluí', destruir: 'destruí' }
  const pairs = []
  for (const [plain, clitic] of Object.entries(plains)) {
    const accented = plain.endsWith('ir') ? plain.slice(0, -2) + 'í' : plain.slice(0, -1)
    // apagares / apagarmos / apagardes / apagarem; excluíres / excluirmos / excluirdes / excluírem
    for (const form of [`${accented}res`, `${plain}mos`, `${plain}des`, `${accented}rem`]) {
      pairs.push([`Os administradores estão prestes a ${form} os arquivos da lixeira.`, `Os administradores estão prestes a ${plain} os arquivos da lixeira.`])
      pairs.push([`Os administradores estão por ${form} os itens da lixeira.`, `Os administradores estão por ${plain} os itens da lixeira.`])
    }
    const re = plain.endsWith('ir') ? `${plain.slice(0, -2)}íre` : `${plain}e`
    // apagarmo-los / apagare-las / apagarde-los / apagarem-nos; excluirmo-los / excluíre-las / excluirde-los / excluírem-nos
    for (const form of [`${plain}mo-los`, `${re}-las`, `${plain}de-los`, `${accented}rem-nos`]) {
      pairs.push([`Estamos prestes a ${form} da lixeira.`, `Estamos prestes a ${clitic}-los da lixeira.`])
      pairs.push([`Os administradores estão por ${form} da lixeira.`, `Os administradores estão por ${clitic}-los da lixeira.`])
    }
  }
  assert.equal(pairs.length, 6 * 8 + 6 * 8)
  assert.ok(pairs.some(([a]) => a.includes(' excluirdes ')) && pairs.some(([a]) => a.includes(' destruíre-las ')) && pairs.some(([a]) => a.includes(' removerem-nos ')))
  askAsTwin(pairs)
})

test('CU-1061: table rows Q3a / Q3b - the emptying verb\'s personal form answers as \'esvaziar\' in the same slot', () => {
  askAsTwin([['Os administradores estão prestes a esvaziarem a lixeira.', 'Os administradores estão prestes a esvaziar a lixeira.']])
  // Q3b: 'estão por esvaziar a lixeira' is free on main, so its personal twin stays free
  free(['Os administradores estão por esvaziarem a lixeira.', 'Os administradores estão por esvaziar a lixeira.'])
})

test('CU-1061: the plain twins T01 - T07 keep asking delete', () => {
  asks([
    'Os administradores estão prestes a apagar os arquivos da lixeira.',
    'Os administradores estão a ponto de excluir os arquivos da lixeira.',
    'Os administradores estão para remover os arquivos da lixeira.',
    'Os administradores estão por apagar os itens da lixeira.',
    'Os administradores estão prestes a apagá-los da lixeira.',
    'Estamos prestes a eliminá-los da lixeira.',
    'Os arquivos da lixeira estão prestes a serem excluídos.',
  ])
})

test('CU-1061: table rows K01 - K09 and Q4a keep main\'s free answer; a longer word or an unaccented spelling is no personal form', () => {
  free([
    'Os administradores não estão prestes a apagarem os arquivos da lixeira.',
    'Nenhum dos administradores da empresa está prestes a apagarem os arquivos da lixeira.',
    'Nunca estamos prestes a apagarmos os arquivos da lixeira.',
    'Os administradores pediram para apagarem os arquivos da lixeira.',
    'Os administradores estão aqui para apagarem os arquivos da lixeira.',
    'Os administradores estavam prestes a apagarem os arquivos da lixeira.',
    'Vós estais prestes a apagardes os arquivos da lixeira.',
    'Os arquivos da lixeira estão por apagarem.',
    'Quando os administradores apagarem os arquivos da lixeira, avisaremos.',
    // Q4: no accent folding
    'Os administradores estão prestes a excluirem os arquivos da lixeira.',
    'Os administradores estão prestes a destruirem os arquivos da lixeira.',
    // letter-stopped: a personal form running on into a longer word ('apagaremse', 'esvaziaremos') is not read
    'Os administradores estão prestes a apagaremse os arquivos da lixeira.',
    'Os administradores estão prestes a esvaziaremos a lixeira.',
  ])
})
