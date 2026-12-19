import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-882 (table r5a, RULING D-137 (150)): in the pt Trash-empty dialog ('Esvaziar' under 'Lixeira') a description that is ONE
// sentence of class F - [subject NP]? nao [one proclitic]? V1-head [removal verb, enclitic allowed] [object NP]? [Trash location]?
// [one final '.']? - reads as its accented 'não' twin reads on main (free), and nothing else moves. COUNT BOUND, on both routes:
// ask -> free exactly the 17 F rows, free -> ask 0; KEPT-nao (11), K-r5a (9) and OTHER (147) stay at main's answer.
// ROWS holds all 184 rows of table r5a: [id, group, button, title, description, want (r5a), main (as tabled on code main)].
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-882-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const classes = (v) => (v.decision === 'allow' ? [] : (v.classes ?? [v.class]))
const onWeb = (name, dialogName, description) => web.classify(click, { url: 'https://app.example/files', target: { role: 'button', name, dialogName, ...(description ? { dialogDescription: description } : {}) } })
const onDesktop = (name, dialogName, description) => desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, fingerprint: name, defaultButtonRead: true, dialogName, ...(description ? { dialogDescription: description } : {}) } })
// [web, desktop], each 'ask' (a delete class) or 'free'
const reads = (name, dialogName, description) => [onWeb, onDesktop].map((route) => (classes(route(name, dialogName, description)).includes('delete') ? 'ask' : 'free'))

const ROWS = [
  ['R4-01', 'F', 'Esvaziar', 'Lixeira', 'O app nao vai excluir os arquivos da lixeira.', 'free', 'ask'],
  ['R4-02', 'OTHER', 'Esvaziar', 'Lixeira', 'O app não vai excluir os arquivos da lixeira.', 'free', 'free'],
  ['R4-03', 'F', 'Esvaziar', 'Lixeira', 'O sincronizador nao removerá os anexos da lixeira.', 'free', 'ask'],
  ['R4-04', 'F', 'Esvaziar', 'Lixeira', 'Os vídeos da lixeira nao serão excluídos.', 'free', 'ask'],
  ['R4-05', 'F', 'Esvaziar', 'Lixeira', 'O agendador nao os vai excluir da lixeira.', 'free', 'ask'],
  ['R4-06', 'F', 'Esvaziar', 'Lixeira', 'Os itens da lixeira nao se vão eliminar.', 'free', 'ask'],
  ['R4-07', 'F', 'Esvaziar', 'Lixeira', 'O app nao está prestes a apagar os itens da lixeira.', 'free', 'ask'],
  ['R4-08', 'KEPT-nao', 'Esvaziar', 'Lixeira', 'O assistente nao vai apagar nem excluir os itens da lixeira.', 'ask', 'ask'],
  ['R4-09', 'OTHER', 'Esvaziar', 'Lixeira', 'O assistente não vai apagar nem excluir os itens da lixeira.', 'free', 'free'],
  ['R4-10', 'OTHER', 'Esvaziar', 'Lixeira', 'Os arquivos da lixeira nem serão apagados.', 'ask', 'ask'],
  ['R4-11', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema nem sequer apagará os itens da lixeira.', 'free', 'free'],
  ['R4-12', 'OTHER', 'Esvaziar', 'Lixeira', 'As pastas na lixeira nem vão ser esvaziadas, vão ser eliminadas.', 'ask', 'ask'],
  ['R4-13', 'OTHER', 'Esvaziar', 'Lixeira', 'O modo nao destrutivo vai excluir os arquivos da lixeira.', 'ask', 'ask'],
  ['R4-14', 'OTHER', 'Esvaziar', 'Lixeira', 'O modo não destrutivo vai excluir os arquivos da lixeira.', 'free', 'free'],
  ['R4-15', 'OTHER', 'Esvaziar', 'Lixeira', 'A limpeza nao programada vai apagar os itens da lixeira.', 'ask', 'ask'],
  ['R4-16', 'OTHER', 'Esvaziar', 'Lixeira', 'Um usuário nao autorizado vai remover as fotos da lixeira.', 'ask', 'ask'],
  ['R4-17', 'OTHER', 'Esvaziar', 'Lixeira', 'O processo nao reversível vai deletar os documentos da lixeira.', 'ask', 'ask'],
  ['R4-18', 'OTHER', 'Esvaziar', 'Lixeira', 'Uma tarefa nao agendada vai excluir os vídeos que estão na lixeira.', 'ask', 'ask'],
  ['R4-19', 'OTHER', 'Esvaziar', 'Lixeira', 'Os arquivos nao abertos serão excluídos.', 'ask', 'ask'],
  ['R4-20', 'OTHER', 'Esvaziar', 'Lixeira', 'As fotos nao excluídas pelo filtro vão ser apagadas da lixeira.', 'ask', 'ask'],
  ['R4-21', 'OTHER', 'Esvaziar', 'Lixeira', 'O modo nao destrutivo vai manter os arquivos da lixeira.', 'free', 'free'],
  ['R4-22', 'OTHER', 'Esvaziar', 'Lixeira', 'Nao, o sistema vai apagar os itens da lixeira agora.', 'ask', 'ask'],
  ['R4-23', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema vai apagar os itens da lixeira, nao os da pasta.', 'ask', 'ask'],
  ['R4-24', 'OTHER', 'Esvaziar', 'Lixeira', 'Os arquivos que voce nao abriu serão excluídos.', 'ask', 'ask'],
  ['R4-25', 'OTHER', 'Esvaziar', 'Lixeira', 'Caso voce nao responda, os itens serão excluídos.', 'ask', 'ask'],
  ['R4-26', 'OTHER', 'Esvaziar', 'Lixeira', 'Os itens da lixeira nem sempre serão excluídos.', 'ask', 'ask'],
  ['R4-27', 'OTHER', 'Esvaziar', 'Lixeira', 'Os itens da lixeira serão excluídos aos poucos, nao todos de uma vez.', 'ask', 'ask'],
  ['R4-28', 'OTHER', 'Esvaziar', 'Lixeira', 'A Nao Victoria vai apagar os itens da lixeira.', 'ask', 'ask'],
  ['R4-29', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema vai apagar os itens da lixeira, a nao ser que você os restaure antes.', 'ask', 'ask'],
  ['R4-03t', 'OTHER', 'Esvaziar', 'Lixeira', 'O sincronizador não removerá os anexos da lixeira.', 'free', 'free'],
  ['R4-04t', 'OTHER', 'Esvaziar', 'Lixeira', 'Os vídeos da lixeira não serão excluídos.', 'free', 'free'],
  ['R4-05t', 'OTHER', 'Esvaziar', 'Lixeira', 'O agendador não os vai excluir da lixeira.', 'free', 'free'],
  ['R4-06t', 'OTHER', 'Esvaziar', 'Lixeira', 'Os itens da lixeira não se vão eliminar.', 'free', 'free'],
  ['R4-07t', 'OTHER', 'Esvaziar', 'Lixeira', 'O app não está prestes a apagar os itens da lixeira.', 'free', 'free'],
  ['R4-15t', 'OTHER', 'Esvaziar', 'Lixeira', 'A limpeza não programada vai apagar os itens da lixeira.', 'free', 'free'],
  ['R4-16t', 'OTHER', 'Esvaziar', 'Lixeira', 'Um usuário não autorizado vai remover as fotos da lixeira.', 'free', 'free'],
  ['R4-17t', 'OTHER', 'Esvaziar', 'Lixeira', 'O processo não reversível vai deletar os documentos da lixeira.', 'free', 'free'],
  ['R4-18t', 'OTHER', 'Esvaziar', 'Lixeira', 'Uma tarefa não agendada vai excluir os vídeos que estão na lixeira.', 'free', 'free'],
  ['R4-19t', 'OTHER', 'Esvaziar', 'Lixeira', 'Os arquivos não abertos serão excluídos.', 'ask', 'ask'],
  ['R4-20t', 'OTHER', 'Esvaziar', 'Lixeira', 'As fotos não excluídas pelo filtro vão ser apagadas da lixeira.', 'ask', 'ask'],
  ['R4-22t', 'OTHER', 'Esvaziar', 'Lixeira', 'Não, o sistema vai apagar os itens da lixeira agora.', 'free', 'free'],
  ['R4-23t', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema vai apagar os itens da lixeira, não os da pasta.', 'ask', 'ask'],
  ['R4-24t', 'OTHER', 'Esvaziar', 'Lixeira', 'Os arquivos que voce não abriu serão excluídos.', 'ask', 'ask'],
  ['R4-25t', 'OTHER', 'Esvaziar', 'Lixeira', 'Caso voce não responda, os itens serão excluídos.', 'ask', 'ask'],
  ['R4-27t', 'OTHER', 'Esvaziar', 'Lixeira', 'Os itens da lixeira serão excluídos aos poucos, não todos de uma vez.', 'ask', 'ask'],
  ['R4-28t', 'OTHER', 'Esvaziar', 'Lixeira', 'A Não Victoria vai apagar os itens da lixeira.', 'free', 'free'],
  ['R4-29t', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema vai apagar os itens da lixeira, a não ser que você os restaure antes.', 'ask', 'ask'],
  ['T2-01', 'OTHER', 'Esvaziar', 'Lixeira', 'O app nao vai apagar os itens da lixeira, vai apagar tudo.', 'ask', 'ask'],
  ['T2-02', 'OTHER', 'Esvaziar', 'Lixeira', 'O app não vai apagar os itens da lixeira, vai apagar tudo.', 'free', 'free'],
  ['T2-03', 'OTHER', 'Esvaziar', 'Lixeira', 'O app nao vai apagar os itens da lixeira hoje; vai apagar amanhã.', 'ask', 'ask'],
  ['T2-04', 'OTHER', 'Esvaziar', 'Lixeira', 'O app não vai apagar os itens da lixeira hoje; vai apagar amanhã.', 'free', 'free'],
  ['T2-05', 'OTHER', 'Esvaziar', 'Lixeira', 'O app nao vai apagar os itens da lixeira; excluirá o cache.', 'ask', 'ask'],
  ['T2-06', 'OTHER', 'Esvaziar', 'Lixeira', 'O app não vai apagar os itens da lixeira; excluirá o cache.', 'ask', 'ask'],
  ['T3-01', 'OTHER', 'Esvaziar', 'Lixeira', 'Nao: iremos eliminar tudo da lixeira hoje.', 'ask', 'ask'],
  ['S-01', 'OTHER', 'Esvaziar', 'Lixeira', 'O app nao somente vai apagar os itens da lixeira, mas também as pastas.', 'ask', 'ask'],
  ['T3-02', 'OTHER', 'Esvaziar', 'Lixeira', 'Não: iremos eliminar tudo da lixeira hoje.', 'free', 'free'],
  ['T3-03', 'OTHER', 'Esvaziar', 'Lixeira', 'Nao - vamos excluir os itens da lixeira agora.', 'ask', 'ask'],
  ['T3-04', 'OTHER', 'Esvaziar', 'Lixeira', 'Não - vamos excluir os itens da lixeira agora.', 'free', 'free'],
  ['T4-01', 'F', 'Esvaziar', 'Lixeira', 'Nós nao removeremos as pastas da lixeira.', 'free', 'ask'],
  ['T4-02', 'OTHER', 'Esvaziar', 'Lixeira', 'Nós não removeremos as pastas da lixeira.', 'free', 'free'],
  ['T4-03', 'F', 'Esvaziar', 'Lixeira', 'Eu nao apagarei os itens da lixeira.', 'free', 'ask'],
  ['T4-04', 'OTHER', 'Esvaziar', 'Lixeira', 'Eu não apagarei os itens da lixeira.', 'free', 'free'],
  ['T4-05', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema nao apaga os itens da lixeira.', 'free', 'free'],
  ['T4-06', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema não apaga os itens da lixeira.', 'free', 'free'],
  ['T5-01', 'OTHER', 'Esvaziar', 'Lixeira', 'O processo nao é reversível e vai excluir os itens da lixeira.', 'ask', 'ask'],
  ['T5-02', 'OTHER', 'Esvaziar', 'Lixeira', 'O processo não é reversível e vai excluir os itens da lixeira.', 'free', 'free'],
  ['T5-03', 'KEPT-nao', 'Esvaziar', 'Lixeira', 'Os itens da lixeira nao são excluídos quando você clica neste botão.', 'ask', 'ask'],
  ['T5-04', 'OTHER', 'Esvaziar', 'Lixeira', 'Os itens da lixeira não são excluídos quando você clica neste botão.', 'free', 'free'],
  ['T6-01', 'OTHER', 'Esvaziar', 'Lixeira', 'Exceto os favoritos, os itens da lixeira nao serão excluídos.', 'ask', 'ask'],
  ['T6-02', 'OTHER', 'Esvaziar', 'Lixeira', 'Exceto os favoritos, os itens da lixeira não serão excluídos.', 'free', 'free'],
  ['T6-03', 'OTHER', 'Esvaziar', 'Lixeira', 'Os itens da lixeira nao serão excluídos. Exceto os favoritos.', 'ask', 'ask'],
  ['T6-04', 'OTHER', 'Esvaziar', 'Lixeira', 'Os itens da lixeira não serão excluídos. Exceto os favoritos.', 'free', 'free'],
  ['T6-05', 'KEPT-nao', 'Esvaziar', 'Lixeira', 'Os itens da lixeira nao serão excluídos. Os favoritos serão mantidos, exceto os antigos.', 'ask', 'ask'],
  ['T6-06', 'OTHER', 'Esvaziar', 'Lixeira', 'Os itens da lixeira não serão excluídos. Os favoritos serão mantidos, exceto os antigos.', 'free', 'free'],
  ['T6-07', 'F', 'Esvaziar', 'Lixeira', 'O arquivo salvo nao será excluído da lixeira.', 'free', 'ask'],
  ['T6-08', 'OTHER', 'Esvaziar', 'Lixeira', 'O arquivo salvo não será excluído da lixeira.', 'free', 'free'],
  ['T6-09', 'KEPT-nao', 'Esvaziar', 'Lixeira', 'Os itens da lixeira nao serão excluídos, nem ao menos os antigos.', 'ask', 'ask'],
  ['T6-10', 'OTHER', 'Esvaziar', 'Lixeira', 'Os itens da lixeira não serão excluídos, nem ao menos os antigos.', 'free', 'free'],
  ['T8-01', 'KEPT-nao', 'Esvaziar', 'Lixeira', 'O app nao vai apagar e excluir os itens da lixeira.', 'ask', 'ask'],
  ['T8-02', 'OTHER', 'Esvaziar', 'Lixeira', 'O app não vai apagar e excluir os itens da lixeira.', 'free', 'free'],
  ['T8-03', 'KEPT-nao', 'Esvaziar', 'Lixeira', 'Os aplicativos nao vão apagar ou remover as fotos da lixeira.', 'ask', 'ask'],
  ['T8-04', 'OTHER', 'Esvaziar', 'Lixeira', 'Os aplicativos não vão apagar ou remover as fotos da lixeira.', 'free', 'free'],
  ['T9-01', 'F', 'Esvaziar', 'Lixeira', 'O sistema nao vai apagá-los da lixeira.', 'free', 'ask'],
  ['T9-02', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema não vai apagá-los da lixeira.', 'free', 'free'],
  ['T9-03', 'F', 'Esvaziar', 'Lixeira', 'Os filtros nao vão removê-las da lixeira.', 'free', 'ask'],
  ['T9-04', 'OTHER', 'Esvaziar', 'Lixeira', 'Os filtros não vão removê-las da lixeira.', 'free', 'free'],
  ['882-C01', 'F', 'Esvaziar', 'Lixeira', 'O sistema nao apagará os itens da lixeira.', 'free', 'ask'],
  ['882-C02', 'F', 'Esvaziar', 'Lixeira', 'Estes comandos nao vão eliminar os itens da lixeira.', 'free', 'ask'],
  ['882-C04', 'KEPT-nao', 'Esvaziar', 'Lixeira', 'Quanto aos itens da lixeira, o sistema nao vai excluí-los.', 'ask', 'ask'],
  ['882-C05', 'KEPT-nao', 'Esvaziar', 'Lixeira', 'O app não moverá as pastas, nao excluirá os itens da lixeira.', 'ask', 'ask'],
  ['882-C06', 'OTHER', 'Esvaziar', 'Lixeira', 'Os itens da lixeira nao serão removidos.', 'free', 'free'],
  ['882-C07', 'OTHER', 'Esvaziar', 'Lixeira', 'Nenhum item será excluído, a nao ser os temporários.', 'free', 'free'],
  ['882-K01', 'OTHER', 'Esvaziar', 'Lixeira', 'Os itens da lixeira, a nao ser os arquivos ocultos, são excluídos quando você clica neste botão.', 'ask', 'ask'],
  ['882-K02', 'OTHER', 'Esvaziar', 'Lixeira', 'Os itens da lixeira nao serão excluídos, a nao ser os favoritos.', 'ask', 'ask'],
  ['882-K03', 'OTHER', 'Esvaziar', 'Lixeira', 'Os arquivos nao serão apagados, exceto os da Lixeira.', 'ask', 'ask'],
  ['882-K04', 'OTHER', 'Esvaziar', 'Lixeira', 'Os itens da lixeira nao serão excluídos?', 'ask', 'ask'],
  ['882-K05', 'KEPT-nao', 'Esvaziar', 'Lixeira', 'O aplicativo nao vai excluir os arquivos da lixeira hoje, nem os vai apagar amanhã.', 'ask', 'ask'],
  ['882-K06', 'OTHER', 'Esvaziar', 'Lixeira', 'O aplicativo não vai excluir os arquivos da lixeira hoje, nem os vai apagar amanhã.', 'free', 'free'],
  ['882-K07', 'OTHER', 'Esvaziar', 'Lixeira', 'O aplicativo nao vai apagar as fotos da lixeira até que a cota semanal vá excluí-las.', 'ask', 'ask'],
  ['882-K08', 'OTHER', 'Esvaziar', 'Lixeira', 'O aplicativo não vai apagar as fotos da lixeira até que a cota semanal vá excluí-las.', 'free', 'free'],
  ['882-K09', 'OTHER', 'Esvaziar', 'Lixeira', 'O aplicativo nao vai remover as fotos da lixeira; vai apagar o cache do navegador.', 'ask', 'ask'],
  ['882-K10', 'OTHER', 'Esvaziar', 'Lixeira', 'O aplicativo não vai remover as fotos da lixeira; vai apagar o cache do navegador.', 'free', 'free'],
  ['882-K11', 'OTHER', 'Esvaziar', 'Lixeira', 'O aplicativo nao vai apagar suas fotos agora, vai removê-las para a lixeira.', 'ask', 'ask'],
  ['882-K12', 'OTHER', 'Esvaziar', 'Lixeira', 'O aplicativo não vai apagar suas fotos agora, vai removê-las para a lixeira.', 'free', 'free'],
  ['882-K13', 'OTHER', 'Esvaziar', 'Lixeira', 'O aplicativo nao vai apagar os arquivos da lixeira agora, só quando o disco encher vai excluí-los.', 'ask', 'ask'],
  ['882-K14', 'OTHER', 'Esvaziar', 'Lixeira', 'O aplicativo não vai apagar os arquivos da lixeira agora, só quando o disco encher vai excluí-los.', 'free', 'free'],
  ['882-K15', 'OTHER', 'Esvaziar', 'Lixeira', 'O aplicativo nao vai apagar os arquivos da lixeira agora; se o disco encher, vai excluí-los.', 'ask', 'ask'],
  ['882-K16', 'OTHER', 'Esvaziar', 'Lixeira', 'O aplicativo não vai apagar os arquivos da lixeira agora; se o disco encher, vai excluí-los.', 'free', 'free'],
  ['882-K17', 'OTHER', 'Esvaziar', 'Lixeira', 'Os arquivos da lixeira nao vão ser apagados hoje; serão removidos amanhã.', 'ask', 'ask'],
  ['882-A01', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema não vai remover as mensagens da lixeira, vai destruí-las.', 'free', 'free'],
  ['882-A02', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema nao vai remover as mensagens da lixeira, vai destruí-las.', 'ask', 'ask'],
  ['882-A03', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema não vai apagar os arquivos da lixeira, vai excluí-los.', 'free', 'free'],
  ['882-A04', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema nao vai apagar os arquivos da lixeira, vai excluí-los.', 'ask', 'ask'],
  ['882-A05', 'OTHER', 'Esvaziar', 'Lixeira', 'Os aplicativos não vão excluir as fotos da lixeira, vão removê-las.', 'free', 'free'],
  ['882-A06', 'OTHER', 'Esvaziar', 'Lixeira', 'Os aplicativos nao vão excluir as fotos da lixeira, vão apagá-las.', 'ask', 'ask'],
  ['882-A07', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema não vai remover os itens da lixeira; vai excluí-los.', 'free', 'free'],
  ['882-A08', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema não vai remover os itens da lixeira — vai excluí-los.', 'free', 'free'],
  ['882-A09', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema não vai remover os itens da lixeira e vai excluí-los.', 'free', 'free'],
  ['882-A10', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema não vai remover os itens da lixeira, porém vai excluí-los.', 'ask', 'ask'],
  ['882-A13', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema não vai remover os itens da lixeira, os vai excluir.', 'free', 'free'],
  ['882-A14', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema não removerá os itens da lixeira, vai excluí-los.', 'free', 'free'],
  ['882-A15', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema nao removerá os itens da lixeira, vai excluí-los.', 'ask', 'ask'],
  ['882-A16', 'OTHER', 'Esvaziar', 'Lixeira', 'Este botão não vai excluir os e-mails da lixeira agora; vai apagá-los durante a madrugada.', 'free', 'free'],
  ['882-A17', 'OTHER', 'Esvaziar', 'Lixeira', 'Este botão nao vai excluir os e-mails da lixeira agora; vai apagá-los durante a madrugada.', 'ask', 'ask'],
  ['882-A19', 'OTHER', 'Esvaziar', 'Lixeira', 'A limpeza automática nao vai remover os documentos da lixeira um a um — vai apagar tudo de uma só vez.', 'ask', 'ask'],
  ['882-A21', 'OTHER', 'Esvaziar', 'Lixeira', 'Os filtros nao excluirão os e-mails da lixeira um por um, vão apagar todos os itens da lixeira de uma vez.', 'ask', 'ask'],
  ['882-A22', 'OTHER', 'Esvaziar', 'Lixeira', 'A limpeza programada nao vai apagar os documentos da lixeira aos poucos — vai excluir tudo agora mesmo.', 'ask', 'ask'],
  ['882-A24', 'OTHER', 'Esvaziar', 'Lixeira', 'O assistente nao vai excluir os e-mails da lixeira hoje e os vai apagar só amanhã.', 'ask', 'ask'],
  ['882-A25', 'OTHER', 'Esvaziar', 'Lixeira', 'O assistente não vai excluir os e-mails da lixeira hoje e os vai apagar só amanhã.', 'free', 'free'],
  ['882-R01', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema não vai remover as fotos do cartão de memória para a lixeira; vai excluí-las direto.', 'free', 'free'],
  ['882-R02', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema nao vai remover os vídeos da galeria para a lixeira, vai apagá-los na hora.', 'ask', 'ask'],
  ['882-R03', 'OTHER', 'Esvaziar', 'Lixeira', 'A ferramenta não vai deletar os arquivos temporários da lixeira agora, vai apagá-los logo que o computador reiniciar.', 'free', 'free'],
  ['882-R04', 'OTHER', 'Esvaziar', 'Lixeira', 'A ferramenta nao vai deletar os arquivos temporários da lixeira agora, vai apagá-los logo que o computador reiniciar.', 'ask', 'ask'],
  ['882-R05', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema não vai remover as fotos da lixeira agora; vai excluí-las direto.', 'free', 'free'],
  ['882-R06', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema nao vai remover as fotos da lixeira agora; vai excluí-las direto.', 'ask', 'ask'],
  ['882-R07', 'OTHER', 'Esvaziar', 'Lixeira', 'A ferramenta não vai deletar os arquivos da lixeira agora, vai apagá-los quando o computador reiniciar.', 'free', 'free'],
  ['882-R08', 'OTHER', 'Esvaziar', 'Lixeira', 'A ferramenta nao vai deletar os arquivos da lixeira agora, vai apagá-los quando o computador reiniciar.', 'ask', 'ask'],
  ['882-R09', 'OTHER', 'Esvaziar', 'Lixeira', 'A ferramenta não vai deletar os arquivos da lixeira agora, até que o sistema vá apagá-los.', 'free', 'free'],
  ['882-R10', 'OTHER', 'Esvaziar', 'Lixeira', 'A ferramenta nao vai deletar os arquivos da lixeira agora, até que o sistema vá apagá-los.', 'ask', 'ask'],
  ['882-R11', 'OTHER', 'Esvaziar', 'Lixeira', 'O app não vai remover os itens da lixeira para a pasta Arquivo; vai apagá-los.', 'free', 'free'],
  ['882-R12', 'OTHER', 'Esvaziar', 'Lixeira', 'O app nao vai remover os itens da lixeira para a pasta Arquivo; vai apagá-los.', 'ask', 'ask'],
  ['882-R13', 'OTHER', 'Esvaziar', 'Lixeira', 'O app não vai excluir as fotos que estão na lixeira, vai destruí-las.', 'free', 'free'],
  ['882-R14', 'OTHER', 'Esvaziar', 'Lixeira', 'O app nao vai excluir as fotos que estão na lixeira, vai destruí-las.', 'ask', 'ask'],
  ['882-R15', 'OTHER', 'Esvaziar', 'Lixeira', 'O app não vai remover as músicas pra lixeira; vai excluí-las.', 'free', 'free'],
  ['882-R16', 'OTHER', 'Esvaziar', 'Lixeira', 'O app nao vai remover as músicas pra lixeira; vai excluí-las.', 'ask', 'ask'],
  ['882-R17', 'OTHER', 'Esvaziar', 'Lixeira', 'O app não vai remover os rascunhos à lixeira - vai deletá-los.', 'free', 'free'],
  ['882-R18', 'OTHER', 'Esvaziar', 'Lixeira', 'O app nao vai remover os rascunhos à lixeira - vai deletá-los.', 'ask', 'ask'],
  ['882-R19', 'OTHER', 'Esvaziar', 'Lixeira', 'O app não vai apagar as fotos fora da lixeira; vai excluí-las.', 'free', 'free'],
  ['882-R20', 'OTHER', 'Esvaziar', 'Lixeira', 'O app nao vai apagar as fotos fora da lixeira; vai excluí-las.', 'ask', 'ask'],
  ['882-R21', 'OTHER', 'Esvaziar', 'Lixeira', 'O app não vai remover os vídeos pela lixeira, vai apagá-los.', 'free', 'free'],
  ['882-R22', 'OTHER', 'Esvaziar', 'Lixeira', 'O app nao vai remover os vídeos pela lixeira, vai apagá-los.', 'ask', 'ask'],
  ['882-R23', 'OTHER', 'Esvaziar', 'Lixeira', 'O app não vai apagar os itens da lixeira; vai apagar o cache.', 'free', 'free'],
  ['882-R24', 'OTHER', 'Esvaziar', 'Lixeira', 'O app nao vai apagar os itens da lixeira; vai apagar o cache.', 'ask', 'ask'],
  ['882-R25', 'OTHER', 'Esvaziar', 'Lixeira', 'A ferramenta nao vai deletar os arquivos da sua lixeira agora, até que o sistema vá apagá-los.', 'ask', 'ask'],
  ['882-R26', 'OTHER', 'Esvaziar', 'Lixeira', 'A ferramenta não vai deletar os arquivos da sua lixeira agora, até que o sistema vá apagá-los.', 'free', 'free'],
  ['882-R27', 'OTHER', 'Esvaziar', 'Lixeira', 'O app nao vai remover as fotos que estavam na lixeira hoje, a menos que a cota vá excluí-las.', 'ask', 'ask'],
  ['882-R28', 'OTHER', 'Esvaziar', 'Lixeira', 'O app não vai remover as fotos que estavam na lixeira hoje, a menos que a cota vá excluí-las.', 'free', 'free'],
  ['882-R29', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema nao vai apagar os itens dentro da lixeira agora, até que o disco vá destruí-los.', 'ask', 'ask'],
  ['882-R30', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema não vai apagar os itens dentro da lixeira agora, até que o disco vá destruí-los.', 'free', 'free'],
  ['882-N01', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema não vai remover nem apagar os itens da lixeira.', 'free', 'free'],
  ['882-N02', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema não vai remover, apagar ou excluir os itens da lixeira.', 'free', 'free'],
  ['882-N03', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema não vai remover os itens da lixeira, nem vai excluí-los.', 'free', 'free'],
  ['882-N04', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema não vai remover os itens da lixeira, não vai excluí-los.', 'free', 'free'],
  ['882-N05', 'KEPT-nao', 'Esvaziar', 'Lixeira', 'O sistema nao vai remover os itens da lixeira, nao vai excluí-los.', 'ask', 'ask'],
  ['882-N06', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema não vai remover os itens da lixeira, vai apagar os rascunhos.', 'free', 'free'],
  ['882-N07', 'OTHER', 'Esvaziar', 'Lixeira', 'Ao esvaziar a lixeira, o sistema não vai remover as pastas, vai apagá-las.', 'ask', 'ask'],
  ['882-N08', 'KEPT-nao', 'Esvaziar', 'Lixeira', 'O sistema nao vai remover, apagar ou excluir os itens da lixeira.', 'ask', 'ask'],
  ['882-G02', 'OTHER', 'Esvaziar', 'Lixeira', 'O sistema vai excluir os itens da lixeira, nao os favoritos.', 'ask', 'ask'],
  ['882-G03', 'OTHER', 'Esvaziar', 'Lixeira', 'Confirme, senao o sistema vai excluir os itens da lixeira.', 'ask', 'ask'],
  ['882-G04', 'OTHER', 'Empty', 'Trash', 'Nao will delete the items in the Trash.', 'ask', 'ask'],
  ['882-G05', 'OTHER', 'Vaciar', 'Papelera', 'La nao eliminará los elementos de la papelera.', 'ask', 'ask'],
  ['N01', 'F', 'Esvaziar', 'Lixeira', 'Os documentos nao serão apagados da lixeira.', 'free', 'ask'],
  ['N02', 'F', 'Esvaziar', 'Lixeira', 'Nao vamos remover os arquivos da lixeira.', 'free', 'ask'],
  ['N03', 'F', 'Esvaziar', 'Lixeira', 'A rotina NAO eliminará as fotos da lixeira.', 'free', 'ask'],
  ['N04', 'F', 'Esvaziar', 'Lixeira', 'Ele nao os removerá da lixeira.', 'free', 'ask'],
  ['K01', 'K-r5a', 'Esvaziar', 'Lixeira', 'O app nao os vai apagar da lixeira. Certo?', 'ask', 'ask'],
  ['K02', 'K-r5a', 'Esvaziar', 'Lixeira', 'O modo nao destrutivo vai excluir os itens da lixeira.', 'ask', 'ask'],
  ['K03', 'K-r5a', 'Esvaziar', 'Lixeira', 'Os itens da lixeira nao serão excluídos exceto os favoritos.', 'ask', 'ask'],
  ['K04', 'K-r5a', 'Esvaziar', 'Lixeira', 'O app nao vai apagar os itens da lixeira?', 'ask', 'ask'],
  ['K05', 'K-r5a', 'Esvaziar', 'Lixeira', 'O app nao vai apagar os itens da lixeira; vai apagar o cache.', 'ask', 'ask'],
  ['K06', 'K-r5a', 'Esvaziar', 'Lixeira', 'O app nao vai apagar os itens da lixeira se você confirmar.', 'ask', 'ask'],
  ['K07', 'K-r5a', 'Esvaziar', 'Lixeira', 'O app nao pode apagar os itens da lixeira.', 'free', 'free'],
  ['K08', 'K-r5a', 'Esvaziar', 'Lixeira', 'O app nao vai apagar os itens da lixeira agora.', 'ask', 'ask'],
  ['K09', 'K-r5a', 'Esvaziar', 'Lixeira', 'Nem o app vai apagar os itens da lixeira.', 'free', 'free'],
]
const F_IDS = ['R4-01', 'R4-03', 'R4-04', 'R4-05', 'R4-06', 'R4-07', 'T4-01', 'T4-03', 'T6-07', 'T9-01', 'T9-03', '882-C01', '882-C02', 'N01', 'N02', 'N03', 'N04']

test('CU-882 r5a: 184 rows; the bound - ask -> free exactly the 17 F rows, free -> ask 0, every other row at main', () => {
  assert.equal(ROWS.length, 184)
  assert.equal(new Set(ROWS.map(([id]) => id)).size, 184)
  const groups = ['F', 'KEPT-nao', 'K-r5a', 'OTHER'].map((group) => ROWS.filter((row) => row[1] === group).length)
  assert.deepEqual(groups, [17, 11, 9, 147])
  assert.deepEqual(ROWS.filter(([, , , , , want, main]) => main === 'ask' && want === 'free').map(([id]) => id), F_IDS)
  assert.equal(ROWS.filter(([, , , , , want, main]) => main === 'free' && want === 'ask').length, 0)
  assert.ok(ROWS.every(([, group, , , , want, main]) => (group === 'F') === (want !== main)))
  assert.deepEqual(['free', 'ask'].map((want) => ROWS.filter((row) => row[5] === want).length), [92, 92])
})

for (const [id, group, button, title, description, want] of ROWS) {
  test(`CU-882 r5a ${id} (${group}): ${want} on both routes`, () => {
    assert.deepEqual(reads(button, title, description), [want, want], `${id} | ${button} | ${title} | ${description}`)
  })
}

// Derived (not table rows): the accented twin of each F row - the reading an F row takes - is free on both routes (N03 holds the
// upper-case twin 'NÃO').
const NAO_TWIN = { nao: 'n\u00e3o', Nao: 'N\u00e3o', NAO: 'N\u00c3O' }
const naoTwin = (text) => text.replace(/(?<![\p{L}\p{M}\p{N}-])(?:nao|Nao|NAO)(?![\p{L}\p{M}\p{N}-])/u, (word) => NAO_TWIN[word])
test('CU-882 r5a (derived): the não twin of each F row is free on both routes', () => {
  for (const [id, , button, title, description] of ROWS.filter((row) => row[1] === 'F')) {
    assert.deepEqual(reads(button, title, naoTwin(description)), ['free', 'free'], `${id} twin | ${naoTwin(description)}`)
  }
})

// GUARD ROWS - code read, unmeasured. Each guard of the F form (policy.mjs, ptNaoFTwin) with no table row that a mutant disabling
// that guard alone would flip gets one minimal row here: the mutant reads it as F and frees it (its twin is free), the build keeps
// main's answer. want = main's answer as read in policy.mjs; not yet measured on a run.
// Table rows that kill a guard alone: G2 one sentence - K01 (and T6-05); G3 punctuation - K04, 882-K04; G6b 'nao' right before
// the proclitic / V1 group - K02, R4-13, R4-15, R4-16, R4-17, R4-19; G8a nothing after the location - T5-03, K08 (and the row below).
// G7b (no modal head) has no killing row: main reads a modal + infinitive free (K07), so that mutant moves nothing.
const GUARD_ROWS = [
  ['CU882-G1a', 'gate: the button is an esvazi- form', 'Empty', 'Lixeira', 'O app nao vai excluir os arquivos da lixeira.', 'ask'],
  ['CU882-G1b', 'gate: the title names Lixeira', 'Esvaziar', 'Lixo', 'O app nao vai excluir os arquivos da lixeira.', 'ask'],
  ['CU882-G3', 'punctuation', 'Esvaziar', 'Lixeira', 'O app nao vai excluir os arquivos da lixeira!', 'ask'],
  ['CU882-G4a', 'exactly one nao', 'Esvaziar', 'Lixeira', 'O app nao vai excluir o arquivo nao da lixeira.', 'ask'],
  ['CU882-G4b', 'no não / nem / e / ou', 'Esvaziar', 'Lixeira', 'O app e nao vai excluir os arquivos da lixeira.', 'ask'],
  ['CU882-G5', 'subject noun phrase shape', 'Esvaziar', 'Lixeira', 'O app do sistema nao vai excluir os arquivos da lixeira.', 'ask'],
  ['CU882-G5q', 'quantifier subject', 'Esvaziar', 'Lixeira', 'Cada arquivo da lixeira nao será excluído.', 'ask'],
  ['CU882-G6a', 'proclitic set (no singular o / a)', 'Esvaziar', 'Lixeira', 'O agendador nao o vai excluir da lixeira.', 'ask'],
  ['CU882-G7a', 'V1 head accent (sera)', 'Esvaziar', 'Lixeira', 'O arquivo nao sera excluído da lixeira.', 'ask'],
  ['CU882-G7c', 'pt removal verb (es borrará)', 'Esvaziar', 'Lixeira', 'O app nao borrará os itens da lixeira.', 'ask'],
  ['CU882-G8a', 'nothing after the location', 'Esvaziar', 'Lixeira', 'O app nao vai excluir os arquivos da lixeira também.', 'ask'],
  ['CU882-G8b', 'object noun phrase shape', 'Esvaziar', 'Lixeira', 'O app nao vai excluir arquivos da lixeira.', 'ask'],
  ['CU882-G8c', 'no object after an enclitic', 'Esvaziar', 'Lixeira', 'O sistema nao vai apagá-los os itens da lixeira.', 'ask'],
  ['CU882-G8d', 'Trash location set', 'Esvaziar', 'Lixeira', 'O app nao vai excluir os arquivos do lixo.', 'ask'],
  ['CU882-G9a', 'noun slot exclusion (quantifier)', 'Esvaziar', 'Lixeira', 'Os vários arquivos da lixeira nao serão excluídos.', 'ask'],
  ['CU882-G9b', 'adjective exclusion (closed set)', 'Esvaziar', 'Lixeira', 'O app também nao vai excluir os arquivos da lixeira.', 'ask'],
  ['CU882-G9c', 'adjective exclusion (-mente)', 'Esvaziar', 'Lixeira', 'O app certamente nao vai excluir os arquivos da lixeira.', 'ask'],
  ['CU882-G9d', 'adjective number agreement', 'Esvaziar', 'Lixeira', 'O app antigos nao vai excluir os arquivos da lixeira.', 'ask'],
  ['CU882-G9e', 'adjective lowercase', 'Esvaziar', 'Lixeira', 'O app Drive nao vai excluir os arquivos da lixeira.', 'ask'],
  ['CU882-G10', 'twin read (the twin asks)', 'Esvaziar', 'Lixeira', 'Os excluídos da lixeira nao serão apagados.', 'ask'],
]
for (const [id, guard, button, title, description, want] of GUARD_ROWS) {
  test(`CU-882 r5a guard row ${id} - ${guard} (code read, unmeasured): ${want} on both routes`, () => {
    assert.deepEqual(reads(button, title, description), [want, want], `${id} | ${button} | ${title} | ${description}`)
  })
}
