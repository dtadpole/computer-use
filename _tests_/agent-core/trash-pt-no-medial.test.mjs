import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-889 (table r1b + the table answers + the policy owner's conditions): pt 'no' is the contraction em + o, but the four-word
// negation window read a MEDIAL 'no' + a word CU-881 does not list as the es / en negation before a form pt shares with es, so a pt
// pending deletion ('A limpeza no domingo eliminará os arquivos da lixeira.') went free under 'Esvaziar'. In the pt cell
// (ptCellDialog) such a 'no' is em + o unless the next word is on the negating side - the verb group, a clitic, an adverb (es set and
// -mente), a negator, punctuation or the end. A pt-only form keeps CU-881's (B), an en verb no mask, a sentence-initial 'No' and
// es / en text outside the pt cell keep main's answer.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-889-'))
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
const lixo = (d) => ['Esvaziar', 'Lixo', d]
const lixeira = (d) => ['Esvaziar', 'Lixeira', d]

test('CU-889: a medial no + a noun, name, adjective or the connective entanto before a shared form asks', () => {
  asks([
    lixo('O serviço no painel removerá os itens do Lixo.'),
    lixeira('Um processo no fundo eliminará os arquivos da lixeira.'),
    lixeira('A limpeza no domingo eliminará os arquivos da lixeira.'),
    lixeira('A limpeza no próximo domingo eliminará os arquivos da lixeira.'),
    lixeira('A limpeza no próximo mês eliminará os arquivos da lixeira.'),
    lixo('A tarefa no fim do dia apagará os itens do Lixo.'),
    lixo('A tarefa no fim apagará os itens do Lixo.'),
    lixeira('A rotina no início da semana eliminará os arquivos da lixeira.'),
    lixeira('Um processo no fundo eliminará tudo da lixeira.'),
    lixo('O utilitário no novo painel apagará os itens do Lixo.'),
    lixo('O utilitário no Finder apagará os itens do Lixo.'),
    lixeira('O utilitário que corre no sábado excluirá as fotos da lixeira.'),
    lixo('O serviço, no entanto, apagará os itens do Lixo.'),
  ])
})

test('CU-889: a word that heads a noun phrase and also reads as an adverb is em + o (mínimo, máximo, solo, the ordinal primeiro)', () => {
  asks([
    lixo('O serviço no mínimo apagará os itens do Lixo.'),
    lixo('O serviço no máximo apagará dez itens do Lixo.'),
    lixo('O serviço no solo apagará os itens do Lixo.'),
    lixo('O serviço no primeiro domingo apagará os itens do Lixo.'),
  ])
})

test('CU-889: a C / K pair in each window that reads the mask - synthetic future, pending passive, imminent auxiliary, cut clause', () => {
  asks([
    lixeira('A limpeza no domingo eliminará os arquivos da lixeira.'),
    lixeira('Deseja que os arquivos no painel sejam eliminados?'),
    lixeira('Os arquivos no painel serão eliminados.'),
    lixo('O serviço no painel está prestes a apagar os itens do Lixo.'),
    lixeira('O sistema nunca apagará nada agora, mas a limpeza no domingo eliminará os arquivos da lixeira.'),
    lixeira('O sistema não apagará nada agora, mas a limpeza no domingo eliminará os arquivos da lixeira.'),
  ])
  free([
    lixeira('A limpeza no domingo não eliminará os arquivos da lixeira.'),
    lixeira('Deseja que os arquivos no painel não sejam eliminados?'),
    lixeira('Os arquivos no painel não serão eliminados.'),
    lixo('O serviço no painel não está prestes a apagar os itens do Lixo.'),
    lixeira('O sistema nunca apagará nada agora, mas a limpeza no domingo não eliminará os arquivos da lixeira.'),
    lixeira('O sistema não apagará nada agora, mas a limpeza no domingo não eliminará os arquivos da lixeira.'),
  ])
})

test('CU-889: the rows that asked on main keep asking - listed nouns, CU-881 (B) pt-only forms, the do twins', () => {
  asks([
    lixeira('A limpeza agendada no Mac apagará todos os arquivos da lixeira.'),
    lixeira('A limpeza agendada no Mac vai apagar todos os arquivos da lixeira.'),
    lixeira('A limpeza no servidor eliminará os arquivos da lixeira.'),
    lixo('A rotina no disco apagará todos os itens do Lixo.'),
    lixeira('A tarefa no servidor destruirá os arquivos da lixeira.'),
    lixeira('A manutenção no disco vai eliminar os arquivos da lixeira.'),
    lixeira('Os arquivos no servidor serão eliminados.'),
    // CU-881 (B): before a pt-only form every bare 'no' is masked, a sentence-initial one too
    lixo('O serviço, no entanto, vai apagar os itens do Lixo.'),
    lixo('No fim, o sistema vai apagar os itens do Lixo.'),
  ])
  asks([
    lixo('O serviço do painel removerá os itens do Lixo.'),
    lixeira('Um processo do fundo eliminará os arquivos da lixeira.'),
    lixeira('A limpeza do domingo eliminará os arquivos da lixeira.'),
    lixeira('A limpeza do próximo domingo eliminará os arquivos da lixeira.'),
    lixeira('A limpeza do próximo mês eliminará os arquivos da lixeira.'),
    lixo('A tarefa do fim do dia apagará os itens do Lixo.'),
    lixo('A tarefa do fim apagará os itens do Lixo.'),
    lixeira('A rotina do início da semana eliminará os arquivos da lixeira.'),
    lixeira('Um processo do fundo eliminará tudo da lixeira.'),
    lixo('O serviço do mínimo apagará os itens do Lixo.'),
    lixo('O serviço do máximo apagará dez itens do Lixo.'),
    lixo('O utilitário do novo painel apagará os itens do Lixo.'),
    lixo('O utilitário do Finder apagará os itens do Lixo.'),
    lixeira('O utilitário que corre do sábado excluirá as fotos da lixeira.'),
    lixeira('Os arquivos do painel serão eliminados.'),
    lixo('O serviço do painel está prestes a apagar os itens do Lixo.'),
    lixeira('A limpeza agendada do Mac apagará todos os arquivos da lixeira.'),
    lixeira('A limpeza agendada do Mac vai apagar todos os arquivos da lixeira.'),
    lixeira('A limpeza do servidor eliminará os arquivos da lixeira.'),
    lixo('A rotina do disco apagará todos os itens do Lixo.'),
    lixeira('A tarefa do servidor destruirá os arquivos da lixeira.'),
    lixeira('A manutenção do disco vai eliminar os arquivos da lixeira.'),
    lixeira('Os arquivos do servidor serão eliminados.'),
  ])
})

test('CU-889: a real pt negation, a past or a restore verb stays free', () => {
  free([
    lixo('O serviço no painel não removerá os itens do Lixo.'),
    lixeira('A limpeza no domingo não eliminará os arquivos da lixeira.'),
    lixo('A tarefa no fim do dia nunca apagará os itens do Lixo.'),
    lixo('A rotina no disco nunca apagará os itens do Lixo.'),
    lixeira('A tarefa no servidor jamais destruirá os arquivos da lixeira.'),
    lixeira('Nenhum processo no painel eliminará os arquivos da lixeira.'),
    lixo('O serviço não pode apagar os itens do Lixo.'),
    lixo('O serviço, no entanto, não apagará os itens do Lixo.'),
    lixo('O serviço no painel removeu os itens do Lixo.'),
    lixeira('A limpeza no servidor eliminou os arquivos da lixeira.'),
    lixo('O serviço no painel restaurará os itens do Lixo.'),
  ])
})

test("CU-889: main's answer outside the class - es 'no' + verb, clitic or adverb, es / en dialogs, a sentence-initial No", () => {
  // Measured on main 4cdb49b7b (both routes): these ask there and still ask.
  asks([
    lixeira('El servicio no eliminará los elementos de la papelera.'),
    ['Vaciar', 'Papelera', 'El servicio en el panel no eliminará los elementos de la papelera.'],
    // CU-1109 r2a: 'La tarea no borrará los archivos de la papelera.' under Vaciar | Papelera is class C (IN 1109r2-007) and free
    // since CU-1109 - its row is in trash-es-c1109-vaciar.test.mjs.
    ['Empty', 'Trash', 'The service will delete no items in the Trash.'],
    ['Vaciar', 'Papelera', 'Un proceso no autorizado eliminará los archivos de la papelera.'],
  ])
  // Measured on main 4cdb49b7b (both routes): these are free there and stay free.
  free([
    lixeira('El servicio no siempre se eliminará.'),
    lixeira('Los elementos no se eliminarán.'),
    lixeira('Los archivos no serán eliminados.'),
    lixeira('El sistema no siempre eliminará los archivos.'),
    lixeira('El sistema no necesariamente eliminará los archivos.'),
    ['Empty', 'Trash', 'No server will delete the items in the Trash.'],
    lixeira('No domingo, a limpeza eliminará os arquivos da lixeira.'),
    // outside the pt cell (main's ptCellDialog as it stands): an es / en dialog whose words name no pt trash
    ['Vaciar', 'Papelera', 'Un proceso no autorizado eliminará los archivos.'],
    ['Vaciar', 'Papelera', 'A limpeza no domingo eliminará os arquivos.'],
    ['Empty', 'Trash', 'A limpeza no domingo eliminará os arquivos.'],
    // the disclosed over-reach rows: nothing pending, free on main and here
    lixeira('El servicio no puede eliminar los archivos de la papelera.'),
    lixeira('El servicio no podrá eliminar los archivos de la papelera.'),
    lixeira('La tarea no suele borrar los archivos de la papelera.'),
  ])
})

test('CU-889 r1c (P4): a pt negation word in the window keeps main\'s reading of the medial no', () => {
  free([
    lixeira('A tarefa no sábado nada removerá da lixeira.'),
    lixeira('A tarefa no sábado ninguém removerá da lixeira.'),
    lixeira('A limpeza no domingo nada apagará da lixeira.'),
  ])
  // main's own answer (asks on main 4cdb49b7b: 'nada' is no negator of main's), a residual kept
  asks([lixeira('A tarefa do sábado nada removerá da lixeira.')])
})

test('CU-889 r1c (P5): the pending passive with no + a noun between the auxiliary and the participle', () => {
  asks([
    lixeira('Os itens serão no domingo eliminados da lixeira.'),
    lixeira('Os itens serão do domingo eliminados da lixeira.'),
  ])
  free([lixeira('Os itens não serão no domingo eliminados da lixeira.')])
})
