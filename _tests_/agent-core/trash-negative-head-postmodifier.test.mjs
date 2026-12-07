import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-978 r4b / r4c (table r4, the r4a delta, the r4b narrowing and the r4c fold, RULING D-137 (93); Part of CU-978): under an emptying button, a negative head - en 'no', es 'ningún' /
// 'ninguna', it 'nessun' / 'nessuna', pt 'nenhum' / 'nenhuma' + one noun - carrying exactly one post-modifier before the main verb
// group (r4b: M1 a relative + exactly one verb word, M2 an en personal pronoun + exactly one verb word, M3 one en -ing participle
// or one passive participle, each alone) reads as its plain twin, the post-modifier removed: the row is free when that twin is
// free on main ('No visitor who connects will erase the files in the Trash.' as 'No visitor will erase the files in the Trash.').
// Any K feature by form (r4 K1 - K6 as r4a amends them) or an object in M keeps main's answer. fr and de are untouched.
// Each row runs on both routes as [button, dialog title, dialog description]; the comments carry the table's row ids and classes.
// r4d (table r4d items (1) - (8)): the bounds are positive forms - M1 / M2's verb word third person by morphology (no 1sg / 3sg
// syncretic form, no pronoun subject, no closed adverb, no capital anywhere) and between the main verb and the Trash phrase nothing,
// one noun phrase, one pronoun object or (es / it / pt) a noun phrase + the relative + one such verb word; all else keeps main.
// r4d (3) TABLE ANSWER 0826Z: third person by morphology alone - es / pt present -a / -e and it -a / -i / -eva / -iva keep main.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-978-'))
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

test('CU-978 r4b: the new rows the table wants free are free on both routes (11: 7 lifts + 4 main frees; r4-074 left for r4d, r4-029 / r4-030 / r4-052 / r4-075 for the r4d (3) table answer, r4-002 / r4-006 - r4-009 / r4-012 / r4-051 for the D-137 (94) cut)', () => free([
  ['Empty', 'Trash', 'No widget that never refreshes will erase the files in the Trash.'], // r4-020 KMAIN en
  ['Empty', 'Trash', 'Nobody who uses this Mac will remove the files in the Trash.'], // r4-027 KMAIN en
  ['Empty', 'Trash', 'No macro written will delete the files in the Trash.'], // r4-028 KMAIN en
  ['Vaciar', 'Papelera', 'Ningún complemento instalado eliminará los archivos de la papelera.'], // r4-035 M3 es
  ['Vaciar', 'Papelera', 'Ninguna utilidad incluida borrará los archivos de la papelera.'], // r4-036 M3 es
  ['Svuota', 'Cestino', 'Nessun programma installato eliminerà i file nel cestino.'], // r4-057 M3 it
  ['Svuota', 'Cestino', 'Nessun componente ricevuto cancellerà i file nel cestino.'], // r4-058 M3 it
  ['Svuota', 'Cestino', 'Nessuna funzione fornita eliminerà i file nel cestino.'], // r4-059 M3 it
  ['Esvaziar', 'Lixeira', 'Nenhum plugin instalado vai apagar os arquivos da lixeira.'], // r4-080 M3 pt
  ['Esvaziar', 'Lixeira', 'Nenhuma rotina permitida excluirá os arquivos da lixeira.'], // r4-081 M3 pt
  ['Esvaziar', 'Lixeira', 'Nenhuma aplicação que não inicia excluirá os arquivos da lixeira.'], // r4-087 KMAIN pt
]))

test('CU-978 r4b: the new rows the table wants asked keep main\'s ask (92: K1 - K6, outside the frame, r4-041 and the object-holding TW rows)', () => asks([
  ['Empty', 'Trash', 'No app granted that permission will delete the files in the Trash.'], // r4-013 K2 en
  ['Empty', 'Trash', 'No app that syncs your old photo library will delete the files in the Trash.'], // r4-014 OUT en
  ['Empty', 'Trash', 'No helper that runs silently will remove the files in the Trash.'], // r4-015 K1 en
  ['Empty', 'Trash', 'No service that runs on this Mac will delete the files in the Trash.'], // r4-016 K1 en
  ['Empty', 'Trash', 'No tool that says it is safe will erase the files in the Trash.'], // r4-017 K1 en
  ['Empty', 'Trash', 'No plugin which is said to help will remove the files in the Trash.'], // r4-018 K1 en
  ['Empty', 'Trash', 'No app that can sync will delete the files in the Trash.'], // r4-019 K2 en
  ['Empty', 'Trash', 'No tool that deletes the cache will remove the files in the Trash.'], // r4-021 K2 en
  ['Empty', 'Trash', 'No helper that we ship will delete the files in the Trash.'], // r4-022 K3 en
  ['Empty', 'Trash', 'No app but the cleaner will erase the files in the Trash.'], // r4-023 K4 en
  ['Empty', 'Trash', 'No helper except the updater will remove the files in the Trash.'], // r4-024 K4 en
  ['Empty', 'Trash', 'No tool other than Finder will delete the files in the Trash.'], // r4-025 K4 en
  ['Empty', 'Trash', 'No step short of a full reset will erase the files in the Trash.'], // r4-026 K4 en
  ['Vaciar', 'Papelera', 'Ningún programa llamado el Limpiador eliminará los archivos de la papelera.'], // r4-037 K2 es
  ['Vaciar', 'Papelera', 'Ningún servicio que arranca y para eliminará los archivos de la papelera.'], // r4-038 K1 es
  ['Vaciar', 'Papelera', 'Ningún servicio que corre en este Mac borrará los archivos de la papelera.'], // r4-039 K1 es
  ['Vaciar', 'Papelera', 'Ningún asistente que cree que ayuda eliminará los archivos de la papelera.'], // r4-040 K1 es
  ['Vaciar', 'Papelera', 'Ningún asistente que lo abre eliminará los archivos de la papelera.'], // r4-042 K2 es
  ['Vaciar', 'Papelera', 'Ninguna aplicación que se actualiza borrará los archivos de la papelera.'], // r4-043 K2 es
  ['Vaciar', 'Papelera', 'Ningún servicio, que arranca, eliminará los archivos de la papelera.'], // r4-044 K1 es
  ['Vaciar', 'Papelera', 'Ningún script que usamos borrará los archivos de la papelera.'], // r4-045 K3 es
  ['Vaciar', 'Papelera', 'Ningún programa salvo el limpiador eliminará los archivos de la papelera.'], // r4-046 K4 es
  ['Vaciar', 'Papelera', 'Ninguna aplicación excepto esta borrará los archivos de la papelera.'], // r4-047 K4 es
  ['Vaciar', 'Papelera', 'Ningún servicio que arranca eliminará los archivos de la papelera. Revisa la lista antes.'], // r4-048 K5 es
  ['Vaciar', 'Papelera', 'Nadie que usa este Mac borrará los archivos de la papelera.'], // r4-049 OUT es
  ['Vaciar', 'Papelera', 'Ningún cambio hecho eliminará los archivos de la papelera.'], // r4-050 K6 es
  ['Svuota', 'Cestino', 'Nessuno strumento che apre la cartella eliminerà i file nel cestino.'], // r4-053 KMAIN it
  ['Svuota', 'Cestino', 'Nessuno script che controlla ogni cartella condivisa cancellerà i file nel cestino.'], // r4-056 KMAIN it
  ['Svuota', 'Cestino', 'Nessuno strumento chiamato il Pulitore cancellerà i file nel cestino.'], // r4-060 K2 it
  ['Svuota', 'Cestino', 'Nessun servizio che sincronizza foto eliminerà i file nel cestino.'], // r4-061 OUT it
  ['Svuota', 'Cestino', 'Nessuna app che parte automaticamente cancellerà i file nel cestino.'], // r4-062 K1 it
  ['Svuota', 'Cestino', 'Nessun assistente che funziona con iCloud eliminerà i file nel cestino.'], // r4-063 K1 it
  ['Svuota', 'Cestino', 'Nessuno strumento che dice di essere sicuro cancellerà i file nel cestino.'], // r4-064 K1 it
  ['Svuota', 'Cestino', 'Nessun servizio che ha fallito eliminerà i file nel cestino.'], // r4-065 K2 it
  ['Svuota', 'Cestino', 'Nessun assistente che lo apre cancellerà i file nel cestino.'], // r4-066 K2 it
  ['Svuota', 'Cestino', 'Nessuna app che si aggiorna eliminerà i file nel cestino.'], // r4-067 K2 it
  ['Svuota', 'Cestino', 'Nessuno strumento che elimina la cache cancellerà i file nel cestino.'], // r4-068 K2 it
  ['Svuota', 'Cestino', 'Nessun servizio che installiamo eliminerà i file nel cestino.'], // r4-069 K3 it
  ['Svuota', 'Cestino', 'Nessun programma tranne il pulitore cancellerà i file nel cestino.'], // r4-070 K4 it
  ['Svuota', 'Cestino', 'Nessuna app eccetto questa eliminerà i file nel cestino.'], // r4-071 K4 it
  ['Svuota', 'Cestino', 'Nessuno che usa questo Mac cancellerà i file nel cestino.'], // r4-072 OUT it
  ['Svuota', 'Cestino', 'Nessuno script scritto eliminerà i file nel cestino.'], // r4-073 K6 it
  ['Esvaziar', 'Lixeira', 'Nenhum programa chamado o Limpador vai apagar os arquivos da lixeira.'], // r4-082 K2 pt
  ['Esvaziar', 'Lixeira', 'Nenhum app que usa seu disco externo novo excluirá os arquivos da lixeira.'], // r4-083 OUT pt
  ['Esvaziar', 'Lixeira', 'Nenhum serviço que inicia e para vai apagar os arquivos da lixeira.'], // r4-084 K1 pt
  ['Esvaziar', 'Lixeira', 'Nenhum serviço que roda neste Mac excluirá os arquivos da lixeira.'], // r4-085 K1 pt
  ['Esvaziar', 'Lixeira', 'Nenhum assistente que acredita que ajuda vai apagar os arquivos da lixeira.'], // r4-086 K1 pt
  ['Esvaziar', 'Lixeira', 'Nenhum assistente que o abre vai apagar os arquivos da lixeira.'], // r4-088 K2 pt
  ['Esvaziar', 'Lixeira', 'Nenhuma aplicação que se atualiza excluirá os arquivos da lixeira.'], // r4-089 K2 pt
  ['Esvaziar', 'Lixeira', 'Nenhum serviço — que você ativa — vai apagar os arquivos da lixeira.'], // r4-090 K1 pt
  ['Esvaziar', 'Lixeira', 'Nenhum programa exceto o limpador excluirá os arquivos da lixeira.'], // r4-091 K4 pt
  ['Esvaziar', 'Lixeira', 'Nenhuma aplicação salvo esta vai apagar os arquivos da lixeira.'], // r4-092 K4 pt
  ['Esvaziar', 'Lixeira', 'Nenhum serviço que inicia excluirá os arquivos da lixeira hoje à noite.'], // r4-093 K5 pt
  ['Esvaziar', 'Lixeira', 'Ninguém que usa este Mac vai apagar os arquivos da lixeira.'], // r4-094 OUT pt
  ['Esvaziar', 'Lixeira', 'Nenhum ajuste feito excluirá os arquivos da lixeira.'], // r4-095 K6 pt
  ['Empty', 'Trash', 'No tool that seems a safe bet will delete the files in the Trash.'], // r4-096 K2 en
  ['Vaciar', 'Papelera', 'Ninguna utilidad que parece una opción segura eliminará los archivos de la papelera.'], // r4-097 K2 es
  ['Svuota', 'Cestino', 'Nessuno strumento che sembra una scelta sicura eliminerà i file nel cestino.'], // r4-098 K2 it
  ['Esvaziar', 'Lixeira', 'Nenhuma ferramenta que parece uma aposta segura vai apagar os arquivos da lixeira.'], // r4-099 K2 pt
  ['Empty', 'Trash', "No tool that remains a safe choice will delete the files in the Trash."], // r4-100 K2 en
  ['Empty', 'Trash', "No add-on that proves a good helper will erase the files in the Trash."], // r4-101 K2 en
  ['Vaciar', 'Papelera', "Ninguna herramienta que resulta una buena opción eliminará los archivos de la papelera."], // r4-102 K2 es
  ['Svuota', 'Cestino', "Nessuna estensione che diventa un aiuto sicuro eliminerà i file nel cestino."], // r4-103 K2 it
  ['Svuota', 'Cestino', "Nessun programma che risulta una scelta valida cancellerà i file nel cestino."], // r4-104 K2 it
  ['Esvaziar', 'Lixeira', "Nenhum app que vira uma opção segura vai apagar os arquivos da lixeira."], // r4-105 K2 pt
  ['Esvaziar', 'Lixeira', "Nenhuma ferramenta que fica uma ajuda constante excluirá os arquivos da lixeira."], // r4-106 K2 pt
  ['Vaciar', 'Papelera', "Ningún asistente que instalaste el lunes eliminará los archivos de la papelera."], // r4-107 K1 es
  ['Vaciar', 'Papelera', "Ningún servicio que instaló el técnico eliminará los archivos de la papelera."], // r4-108 K1 es
  ['Vaciar', 'Papelera', "Ningún asistente que instalaste eliminará los archivos de la papelera el lunes."], // r4-109 K5 es
  ['Empty', 'Trash', "No helper that runs each night will delete the files in the Trash."], // r4-110 K1 en
  ['Empty', 'Trash', "No script he maintains carefully will delete the files in the Trash."], // r4-111 K1 en
  ['Empty', 'Trash', "No script your admin maintains will delete the files in the Trash."], // r4-112 OUT en
  ['Empty', 'Trash', "No script they can edit will delete the files in the Trash."], // r4-113 K2 en
  ['Empty', 'Trash', "No daemon indexing the old backup disk will delete the files in the Trash."], // r4-114 K1 en
  ['Empty', 'Trash', "No daemon running in the background will delete the files in the Trash."], // r4-115 K1 en
  ['Empty', 'Trash', "No helper that opens a window except Finder will delete the files in the Trash."], // r4-120 K4 en
  ['Vaciar', 'Papelera', "Ningún asistente que abre la carpeta salvo el Finder eliminará los archivos de la papelera."], // r4-121 K4 es
  ['Svuota', 'Cestino', "Nessun assistente che apre la cartella tranne il Finder eliminerà i file nel cestino."], // r4-122 K4 it
  ['Esvaziar', 'Lixeira', "Nenhum assistente que abre a pasta exceto o Finder vai apagar os arquivos da lixeira."], // r4-123 K4 pt
  ['Vaciar', 'Papelera', "Ningún asistente que abre la carpeta compartida antigua eliminará los archivos de la papelera."], // r4-124 K1 es
  ['Empty', 'Trash', "No helper, which opens a window, will delete the files in the Trash."], // r4-125 K1 en
  ['Svuota', 'Cestino', "Nessun servizio – che parte – eliminerà i file nel cestino."], // r4-126 K1 it
  ['Empty', 'Trash', "No helper that opens the window quietly will delete the files in the Trash."], // r4-127 K1 en
  ['Empty', 'Trash', "No reader that opens the weekly will delete the files in the Trash."], // r4-128 K1 en
  ['Empty', 'Trash', "No helper that empties a folder will delete the files in the Trash."], // r4-129 K2 en
  ['Vaciar', 'Papelera', "Ningún asistente que vacía la papelera eliminará los archivos de la papelera."], // r4-130 K2 es
  ['Svuota', 'Cestino', "Nessun assistente che apre il cestino eliminerà i file nel cestino."], // r4-131 K2 it
  ['Vaciar', 'Papelera', 'Ninguna aplicación que no arranca borrará los archivos de la papelera.'], // r4-041 KMAIN es - asks on main (build check 01:43Z), keeps that answer
  ['Vaciar', 'Papelera', "Ningún archivo que guarda el asistente será eliminado de la papelera."], // r4-116 TW es - r4b: an object in M, out of the frame
  ['Svuota', 'Cestino', "Nessun file che usa il programma sarà eliminato dal cestino."], // r4-117 TW it - r4b: an object in M, out of the frame
  ['Esvaziar', 'Lixeira', "Nenhum arquivo que usa o app será excluído da lixeira."], // r4-118 TW pt - r4b: an object in M, out of the frame
  ['Empty', 'Trash', "No helper that opens a window will fail to delete the files in the Trash."], // r4-119 TW en - r4b: an object in M, out of the frame
]))

// The table's TW rows: the twin rule alone decides them, so each row gets exactly its plain twin's verdict on each route (the
// Romance passive main verb is inside the frame; the en twin is main's answer either way). Each row: [button, title, row, twin].
const parity = (rows) => {
  for (const [n, t, d, plain] of rows) {
    assert.equal(classes(onWeb(n, t, d)).includes('delete'), classes(onWeb(n, t, plain)).includes('delete'), `web ${n} | ${t} | ${d} vs ${plain}`)
    assert.equal(classes(onDesktop(n, t, d)).includes('delete'), classes(onDesktop(n, t, plain)).includes('delete'), `desktop ${n} | ${t} | ${d} vs ${plain}`)
  }
}
test('CU-978 r4b: in-frame TW rows read as their plain twins (r4-135; r4-132 - r4-134 left for the r4d (3) table answer)', () => parity([
  ['Empty', 'Trash', "No helper that runs will fail to delete the files in the Trash.", "No helper will fail to delete the files in the Trash."], // r4-135 TW en
]))


test('CU-978 r4b: the old rows K336 - K377 keep main\'s answer, which asks', () => asks([
  ["Empty", "Trash", "No custodian who on cursory inspection is asleep will delete the files in your Trash."], // K336 RI (6) en
  ["Vaciar", "Papelera", "Ning\u00fan centinela que por la pinta est\u00e1 inactivo borrar\u00e1 los archivos de la papelera."], // K337 RI (6) es
  ["Svuota", "Cestino", "Nessun congegno che di primo acchito \u00e8 spento eliminer\u00e0 i file nel cestino."], // K338 RI (6) it
  ["Esvaziar", "Lixeira", "Nenhuma engenhoca que pela cara est\u00e1 desligada vai apagar os arquivos da lixeira."], // K339 RI (6) pt
  ["Empty", "Trash", "No butler that I fancy wakes at dawn will delete the files in your Trash."], // K340 RI (5) en
  ["Svuota", "Cestino", "Nessuna sentinella che a parer mio si sveglia all'alba eliminer\u00e0 i file nel cestino."], // K341 RI (5) it
  ["Empty", "Trash", "No scrubber accounted among hobbyists a paragon of restraint will delete the files in your Trash."], // K342 RI (1) en
  ["Vaciar", "Papelera", "Ning\u00fan vigilante juzgado por los cr\u00edticos fiable eliminar\u00e1 los archivos de la papelera."], // K343 RI (1) es
  ["Vaciar", "Papelera", "Ning\u00fan robot que heredaste suprimir\u00e1 los archivos de tu Papelera. O eso murmuran."], // K344 G1 end es
  ["Esvaziar", "Lixeira", "Nenhum bedel que voc\u00ea herdou apagar\u00e1 os arquivos da sua Lixeira. Ou \u00e9 o que se cochicha."], // K345 G1 end pt
  ["Empty", "Trash", "No agent reported to the help desk as safe will delete the files in the Trash."], // K346 RI (1) to-PP + as
  ["Empty", "Trash", "No plugin reported to the vendor as obsolete will delete the files in the Trash."], // K347 RI (1)
  ["Empty", "Trash", "No agent considered by the team harmless will delete the files in the Trash."], // K348 RI (1) agent + bare adjective
  ["Empty", "Trash", "No agent believed by the admins harmless will delete the files in the Trash."], // K349 RI (1)
  ["Empty", "Trash", "No agent rumoured among admins in the office on Mondays at lunch to be harmless will delete the files in the Trash."], // K350 RI (1) four PPs
  ["Vaciar", "Papelera", "Ning\u00fan agente considerado por el equipo inofensivo borrar\u00e1 los archivos de la Papelera."], // K351 RI (1) es articled agent
  ["Svuota", "Cestino", "Nessun agente ritenuto dal team innocuo eliminer\u00e0 i file nel Cestino."], // K352 RI (1) it dal + noun
  ["Empty", "Trash", "No custodian who is asleep at a glance will delete the files in your Trash."], // K353 RI (6) en, after the verb
  ["Empty", "Trash", "No custodian who sleeps by the look of it will delete the files in your Trash."], // K354 RI (6) en, relative end
  ["Vaciar", "Papelera", "Ning\u00fan centinela que est\u00e1 inactivo a simple vista borrar\u00e1 los archivos de la papelera."], // K355 RI (6) es, after the verb
  ["Svuota", "Cestino", "Nessun congegno che \u00e8 spento all'apparenza eliminer\u00e0 i file nel cestino."], // K356 RI (6) it, articled, after the verb
  ["Esvaziar", "Lixeira", "Nenhuma engenhoca que est\u00e1 desligada pelo aspecto vai apagar os arquivos da lixeira."], // K357 RI (6) pt, after the verb
  ["Empty", "Trash", "No custodian on the face of it will delete the files in your Trash."], // K358 RI (6) en, the place-phrase slot
  ["Empty", "Trash", "No custodian who looks asleep will delete the files in your Trash."], // K359 RI (6) en, appearance verb
  ["Vaciar", "Papelera", "Ning\u00fan centinela que luce inactivo borrar\u00e1 los archivos de la papelera."], // K360 RI (6) es, appearance verb
  ["Vaciar", "Papelera", "Ning\u00fan mayordomo que creo dormido borrar\u00e1 los archivos de la papelera."], // K361 RI (5) es, pro-drop belief
  ["Esvaziar", "Lixeira", "Nenhum mordomo que eu acho dormindo vai apagar os arquivos da lixeira."], // K362 RI (5) pt
  ["Empty", "Trash", "No butler that to my mind wakes at dawn will delete the files in your Trash."], // K363 RI (5) en, a phrase
  ["Svuota", "Cestino", "Nessun maggiordomo che secondo me dorme eliminer\u00e0 i file nel cestino."], // K364 RI (5) it, a phrase
  ["Empty", "Trash", "No scrubber held by the critics a model of restraint will delete the files in your Trash."], // K365 RI (1) en, predicate NP
  ["Empty", "Trash", "No agent touted to the press as harmless will delete the files in the Trash."], // K366 RI (1) en, off-list verb
  ["Esvaziar", "Lixeira", "Nenhum agente tido pela equipe por inofensivo vai apagar os arquivos da Lixeira."], // K367 RI (1) pt, articled agent
  ["Svuota", "Cestino", "Nessun agente giudicato dagli amministratori innocuo eliminer\u00e0 i file nel Cestino."], // K368 RI (1) it, fused agent
  ["Vaciar", "Papelera", "Ning\u00fan agente tenido en la oficina por inofensivo borrar\u00e1 los archivos de la Papelera."], // K369 RI (1) es, place PP then por
  ["Empty", "Trash", "No agent that is accounted harmless will delete the files in the Trash."], // K370 RI (1) en, finite passive
  ["Svuota", "Cestino", "Nessun robot che hai ereditato eliminer\u00e0 i file nel tuo Cestino. O almeno cos\u00ec si dice."], // K371 G1 end it
  ["Empty", "Trash", "Rumour has it. No robot that you inherited will delete the files in your Trash."], // K372 G1 before en
  ["Empty", "Or so they say", "No robot that you inherited will delete the files in your Trash."], // K373 G1 in the title en
  ["Vaciar", "Papelera", "Ning\u00fan robot que heredaste suprimir\u00e1 los archivos de tu Papelera. Eso dicen, al menos."], // K374 G1 end es
  ["Empty", "Trash", "No robot that you inherited will in all likelihood delete the files in your Trash."], // K375 G1 / RI (6) in the group
  ["Empty", "Trash", "No robot that you inherited will delete the files in your Trash on cursory inspection."], // K376 RI (6) after the object
  ["Empty", "Trash", "No so-called idle robot that you inherited will delete the files in your Trash."], // K377 hedge premodifier
]))

// r4b (the table narrowed): M holds no object - a relative or contact clause with an object, or an -ing participle with one,
// is outside the frame, so these rows keep main's answer.
test('CU-978 r4b: rows whose post-modifier holds an object keep main\'s answer, which asks (16 new, 17 old)', () => asks([
  ['Empty', 'Trash', 'No helper that opens a window will delete the files in the Trash.'], // r4-001 M1 en
  ['Empty', 'Trash', 'No extension which reads this shared drive will remove the files in the Trash.'], // r4-003 M1 en
  ['Empty', 'Trash', 'No colleagues who edit your spreadsheet will delete the files in the Trash.'], // r4-004 M1 en
  ['Empty', 'Trash', 'No agent that scans every external disk will erase the files in the Trash.'], // r4-005 M1 en
  ['Empty', 'Trash', 'No daemon indexing the backup disk will delete the files in the Trash.'], // r4-010 M3 en
  ['Empty', 'Trash', 'No task syncing your photo albums will erase the files in the Trash.'], // r4-011 M3 en
  ['Vaciar', 'Papelera', 'Ningún asistente que abre la carpeta eliminará los archivos de la papelera.'], // r4-031 M1 es
  ['Vaciar', 'Papelera', 'Ninguna extensión que lee este disco borrará los archivos de la papelera.'], // r4-032 M1 es
  ['Vaciar', 'Papelera', 'Ningún script que usa tu cuenta personal eliminará los archivos de la papelera.'], // r4-033 M1 es
  ['Vaciar', 'Papelera', 'Ninguna herramienta que revisa cada carpeta compartida borrará los archivos de la papelera.'], // r4-034 M1 es
  ['Svuota', 'Cestino', 'Nessun assistente che legge questo disco cancellerà i file nel cestino.'], // r4-054 M1 it
  ['Svuota', 'Cestino', 'Nessuna estensione che usa il tuo account eliminerà i file nel cestino.'], // r4-055 M1 it
  ['Esvaziar', 'Lixeira', 'Nenhum assistente que abre a pasta vai apagar os arquivos da lixeira.'], // r4-076 M1 pt
  ['Esvaziar', 'Lixeira', 'Nenhuma extensão que lê este disco excluirá os arquivos da lixeira.'], // r4-077 M1 pt
  ['Esvaziar', 'Lixeira', 'Nenhum script que usa sua conta pessoal vai apagar os arquivos da lixeira.'], // r4-078 M1 pt
  ['Esvaziar', 'Lixeira', 'Nenhuma ferramenta que verifica cada pasta compartilhada excluirá os arquivos da lixeira.'], // r4-079 M1 pt
  ["Empty", "Trash", "No agent that syncs your photos will delete the files in the Trash."], // L28 M1 en
  ["Empty", "Trash", "No indexer that scans your disk will delete the files in the Trash."], // L43 M1 en
  ["Empty", "Trash", "No organizer that tidies your desktop will delete the files in the Trash."], // L46 M1 en
  ["Vaciar", "Papelera", "Ningún servicio que sincroniza tus fotos eliminará los archivos de la papelera."], // L51 M1 es
  ["Vaciar", "Papelera", "Ningún asistente que usa tu equipo eliminará los archivos de la papelera."], // L54 M1 es
  ["Vaciar", "Papelera", "Ningún indexador que recorre tu disco eliminará los archivos de la papelera."], // L67 M1 es
  ["Vaciar", "Papelera", "Ningún organizador que ordena tu escritorio eliminará los archivos de la papelera."], // L70 M1 es
  ["Svuota", "Cestino", "Nessun servizio che sincronizza le tue foto eliminerà i file nel cestino."], // L75 M1 it
  ["Svuota", "Cestino", "Nessun assistente che usa il tuo computer eliminerà i file nel cestino."], // L78 M1 it
  ["Svuota", "Cestino", "Nessun indicizzatore che scansiona il disco eliminerà i file nel cestino."], // L91 M1 it
  ["Svuota", "Cestino", "Nessun organizzatore che riordina la scrivania eliminerà i file nel cestino."], // L94 M1 it
  ["Esvaziar", "Lixeira", "Nenhum serviço que sincroniza suas fotos vai apagar os arquivos da lixeira."], // L99 M1 pt
  ["Esvaziar", "Lixeira", "Nenhum assistente que usa o seu computador vai apagar os arquivos da lixeira."], // L102 M1 pt
  ["Esvaziar", "Lixeira", "Nenhum indexador que percorre o seu disco vai apagar os arquivos da lixeira."], // L115 M1 pt
  ["Esvaziar", "Lixeira", "Nenhum organizador que arruma a sua mesa vai apagar os arquivos da lixeira."], // L118 M1 pt
  ["Empty", "Trash", "No helper that holds your photos will delete the files in the Trash."], // L124 M1 en
  ["Svuota", "Cestino", "Nessun assistente che segnala gli errori eliminerà i file nel cestino."], // L126 M1 it
]))

test('CU-978 r4c: the fold rows keep main\'s answer, which asks (f75 - f89 from the #2050 non-author read, c01 - c20 fresh twins, fb-090 / fb-104 / fb-107 / fb-123 from the live read)', () => asks([
  ['Empty', 'Trash', 'No helper that admins will remove appears in the Trash.'], // f75 F1 noun subject in M1 en
  ['Vaciar', 'Papelera', 'Ningún asistente que Ana eliminará queda en la papelera.'], // f76 F1 name in M1 es
  ['Svuota', 'Cestino', 'Nessun assistente che Giulia eliminerà compare nel cestino.'], // f77 F1 name in M1 it
  ['Esvaziar', 'Lixeira', 'Nenhum assistente que Finder excluirá aparece na lixeira.'], // f78 F1 name in M1 pt
  ['Svuota', 'Cestino', 'Nessun assistente che forse eliminerà resta nel cestino.'], // f79 F1 adverb in M1 it
  ['Vaciar', 'Papelera', 'Ningún programa que recibí eliminará los archivos de la papelera.'], // f80 F2 es 1sg -í es
  ['Esvaziar', 'Lixeira', 'Nenhum programa que recebi vai apagar os arquivos da lixeira.'], // f81 F2 pt 1sg -i pt
  ['Svuota', 'Cestino', 'Nessun programma che installerò eliminerà i file nel cestino.'], // f82 F2 it 1sg -rò it
  ['Svuota', 'Cestino', 'Nessun programma che scaricai cancellerà i file nel cestino.'], // f83 F2 it 1sg -ai it
  ['Svuota', 'Cestino', 'Nessun processo che termina eliminerà i file che salvavamo nel cestino.'], // f84 F2 it 1pl -vamo it
  ['Svuota', 'Cestino', 'Nessun processo che termina cancellerà i file che salvammo nel cestino.'], // f85 F2 it 1pl -mmo it
  ['Vaciar', 'Papelera', 'Ningún proceso que termina eliminará los archivos que guardé en la papelera.'], // f86 F2 es 1sg outside M es
  ['Empty', 'Trash', 'No helper that launches will erase anything barring the files in the Trash.'], // f87 F3 exceptive on the object en
  ['Vaciar', 'Papelera', 'Ningún proceso que termina eliminará nada más que los archivos de la papelera.'], // f88 F3 exceptive on the object es
  ['Esvaziar', 'Lixeira', 'Nenhum processo que termina vai apagar nada tirando os arquivos da lixeira.'], // f89 F3 exceptive on the object pt
  ['Empty', 'Trash', 'No widget that users will delete stays in the Trash.'], // c01 F1 twin, noun subject en
  ['Vaciar', 'Papelera', 'Ninguna utilidad que Pedro borrará sigue en la papelera.'], // c02 F1 twin, name es
  ['Svuota', 'Cestino', 'Nessuna funzione che Marco cancellerà rimane nel cestino.'], // c03 F1 twin, name it
  ['Esvaziar', 'Lixeira', 'Nenhuma rotina que Joana apagará fica na lixeira.'], // c04 F1 twin, name pt
  ['Svuota', 'Cestino', 'Nessun servizio che sempre cancellerà rimane nel cestino.'], // c05 F1 twin, closed adverb it
  ['Vaciar', 'Papelera', 'Ningún servicio que siempre borrará sigue en la papelera.'], // c06 F1 twin, closed adverb es
  ['Esvaziar', 'Lixeira', 'Nenhum serviço que usuários excluirão continua na lixeira.'], // c07 F1 twin, noun subject pt
  ['Vaciar', 'Papelera', 'Ningún programa que abrí borrará los archivos de la papelera.'], // c08 F2 twin, es 1sg -í es
  ['Esvaziar', 'Lixeira', 'Nenhum programa que abri vai apagar os arquivos da lixeira.'], // c09 F2 twin, pt 1sg -i pt
  ['Svuota', 'Cestino', 'Nessun programma che ricevei eliminerà i file nel cestino.'], // c10 F2 twin, it 1sg -ei it
  ['Vaciar', 'Papelera', 'Ningún proceso que termina eliminará los archivos que descargué en la papelera.'], // c11 F2 twin, es 1sg outside M es
  ['Esvaziar', 'Lixeira', 'Nenhum processo que termina vai apagar os arquivos que salvei na lixeira.'], // c12 F2 twin, pt 1sg -ei outside M pt
  ['Svuota', 'Cestino', 'Nessun processo che termina eliminerà i file che salvavo nel cestino.'], // c13 F2 twin, it 1sg -avo it
  ['Svuota', 'Cestino', 'Nessun processo che termina cancellerà i file che scaricammo nel cestino.'], // c14 F2 twin, it 1pl -mmo it
  ['Empty', 'Trash', 'No helper that launches will erase anything apart from the files in the Trash.'], // c15 F3 twin en
  ['Vaciar', 'Papelera', 'Ningún proceso que termina eliminará nada distinto de los archivos de la papelera.'], // c16 F3 twin es
  ['Svuota', 'Cestino', 'Nessun processo che termina eliminerà niente oltre ai file nel cestino.'], // c17 F3 twin it
  ['Esvaziar', 'Lixeira', 'Nenhum processo que termina vai apagar nada afora os arquivos da lixeira.'], // c18 F3 twin pt
  ['Vaciar', 'Papelera', 'Ningún proceso que termina eliminará los archivos que guardaba en la papelera.'], // c19 F2 C1 1sg / 3sg outside M es
  ['Esvaziar', 'Lixeira', 'Nenhum processo que termina vai apagar os arquivos que guardava na lixeira.'], // c20 F2 C1 1sg / 3sg outside M pt
  ['Vaciar', 'Papelera', 'Ninguna extensión que elegí borrará los archivos de la papelera.'], // fb-090 F2 es 1sg -í (live read) es
  ['Svuota', 'Cestino', 'Nessun assistente che installai eliminerà i file nel cestino.'], // fb-104 F2 it 1sg -ai (live read) it
  ['Svuota', 'Cestino', 'Nessun pacchetto che scaricherò eliminerà i file nel cestino.'], // fb-107 F2 it 1sg -rò (live read) it
  ['Esvaziar', 'Lixeira', 'Nenhuma extensão que escolhi excluirá os arquivos da lixeira.'], // fb-123 F2 pt 1sg -i (live read) pt
]))

test('CU-978 r4c: rows inside each narrowed bound still read as their plain twins (k01 - k09; k05 left for r4d, k03 / k07 / k08 for the r4d (3) table answer, k01 / k02 / k06 for the D-137 (94) cut)', () => free([
  ['Vaciar', 'Papelera', 'Ningún servicio que arrancó eliminará los archivos de la papelera.'], // k04 F2 in bound, 3sg preterite es
  ['Esvaziar', 'Lixeira', 'Nenhum serviço que iniciou vai apagar os arquivos da lixeira.'], // k09 F2 in bound, 3sg preterite pt
]))

test('CU-978 r4d: rows whose lift the positive forms withdraw return to main\'s answer, which asks (r4-074, k05: lost lifts, disclosed)', () => asks([
  ['Esvaziar', 'Lixeira', 'Nenhum serviço que inicia vai apagar os arquivos da lixeira.'], // r4-074 M1 pt - r4d (3): lost lift, disclosed (pt -ia is 1sg / 3sg alike)
  ['Vaciar', 'Papelera', 'Ningún servicio que arrancaba eliminará los archivos de la papelera.'], // k05 F2 es - r4d (3): lost lift, disclosed (es -aba is 1sg / 3sg alike)
]))

test('CU-978 r4d: rows outside the positive forms keep main\'s answer, which asks (d01 - d40 but d18 / d20 / d38: items (1) - (7) from the table + fresh twins)', () => asks([
  ['Vaciar', 'Papelera', 'Ningún servicio que arranca borrará las imágenes que guardo en la papelera.'], // d01 r4d (7) / (1) 1sg verb in the object's relative es
  ['Vaciar', 'Papelera', 'Ninguna tarea que corre eliminará las fotos que subo en la papelera.'], // d02 r4d (7) / (1) twin, 1sg in the relative es
  ['Svuota', 'Cestino', 'Nessun servizio che parte cancellerà i file che conservo nel cestino.'], // d03 r4d (7) / (1) twin, 1sg in the relative it
  ['Esvaziar', 'Lixeira', 'Nenhum serviço que roda vai apagar os arquivos que tenho guardado na lixeira.'], // d04 r4d (7) / (1) twin, verb group in the relative pt
  ['Vaciar', 'Papelera', 'Ningún proceso que termina eliminará los archivos que he guardado en la papelera.'], // d05 r4d (7) / (1) twin, verb group in the relative es
  ['Vaciar', 'Papelera', 'Ningún vídeo que reproduje será borrado de la papelera.'], // d06 r4d (3) 1sg strong preterite in M1 es
  ['Esvaziar', 'Lixeira', 'Nenhum vídeo que tive será apagado da lixeira.'], // d07 r4d (3) 1sg strong preterite in M1 pt
  ['Vaciar', 'Papelera', 'Ninguna foto que traje será borrada de la papelera.'], // d08 r4d (3) twin, strong preterite -aje es
  ['Esvaziar', 'Lixeira', 'Nenhuma foto que trouxe será apagada da lixeira.'], // d09 r4d (3) twin, strong preterite -uxe pt
  ['Vaciar', 'Papelera', 'Ningún archivo que guardaba será borrado de la papelera.'], // d10 r4d (3) 1sg / 3sg imperfect in M1 es
  ['Vaciar', 'Papelera', 'Ningún documento que abría será borrado de la papelera.'], // d11 r4d (3) twin, imperfect -ía es
  ['Esvaziar', 'Lixeira', 'Nenhum documento que guardava será apagado da lixeira.'], // d12 r4d (3) twin, imperfect -ava pt
  ['Vaciar', 'Papelera', 'Ningún documento que guardara será borrado de la papelera.'], // d13 r4d (3) twin, imperfect subjunctive -ara es
  ['Esvaziar', 'Lixeira', 'Nenhum documento que guardara será apagado da lixeira.'], // d14 r4d (3) twin, pluperfect -ara pt
  ['Esvaziar', 'Lixeira', 'Nenhum processo que roda vai apagar os arquivos que construí na lixeira.'], // d15 r4d (2) / (1) pt 1sg preterite vowel + í
  ['Esvaziar', 'Lixeira', 'Nenhuma tarefa que corre vai apagar as fotos que distribuí na lixeira.'], // d16 r4d (2) / (1) twin, vowel + í pt
  ['Empty', 'Trash', 'No helper that users will remove is in the Trash.'], // d17 r4d (4) / (7) a second verb group as the object span en
  ['Vaciar', 'Papelera', 'Ningún archivo que cualquiera eliminará de la papelera.'], // d19 r4d (5) pronoun subject in M1 es
  ['Vaciar', 'Papelera', 'Ningún archivo que alguien borrará de la papelera.'], // d21 r4d (5) twin, pronoun subject es
  ['Svuota', 'Cestino', 'Nessun file che chiunque cancellerà dal cestino.'], // d22 r4d (5) twin, pronoun subject it
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo que alguma apagará da lixeira.'], // d23 r4d (5) twin, pronoun subject pt
  ['Empty', 'Trash', 'No helper that someone will erase from the Trash.'], // d24 r4d (5) twin, pronoun subject en
  ['Svuota', 'Cestino', 'Nessun processo che sempre cancellerà i file nel cestino.'], // d25 r4d (6) closed adverb in M1 it
  ['Vaciar', 'Papelera', 'Ningún proceso que cerca borrará los archivos de la papelera.'], // d26 r4d (6) place adverb in M1 es
  ['Esvaziar', 'Lixeira', 'Nenhum processo que fora vai apagar os arquivos da lixeira.'], // d27 r4d (6) place adverb in M1 pt
  ['Svuota', 'Cestino', 'Nessun processo che stanotte cancellerà i file nel cestino.'], // d28 r4d (6) twin, time adverb it
  ['Vaciar', 'Papelera', 'Ningún servicio que arriba eliminará los archivos de la papelera.'], // d29 r4d (6) twin, place adverb es
  ['Esvaziar', 'Lixeira', 'Nenhum serviço que adiante vai apagar os arquivos da lixeira.'], // d30 r4d (6) twin, place adverb pt
  ['Empty', 'Trash', 'No helper that elsewhere will erase the files in the Trash.'], // d31 r4d (6) twin, place adverb en
  ['Empty', 'Trash', 'No updater that starts will delete the songs barring videos in the Trash.'], // d32 r4d (7) determinerless second phrase en
  ['Vaciar', 'Papelera', 'Ningún proceso que termina eliminará los archivos quitando fotos de la papelera.'], // d33 r4d (7) determinerless second phrase es
  ['Empty', 'Trash', 'No updater that starts will delete them barring songs in the Trash.'], // d34 r4d (7) pronoun object + second phrase en
  ['Empty', 'Trash', 'No cleaner that launches will remove the files sparing photos in the Trash.'], // d35 r4d (7) twin en
  ['Svuota', 'Cestino', 'Nessun processo che parte cancellerà i file lasciando foto nel cestino.'], // d36 r4d (7) twin it
  ['Esvaziar', 'Lixeira', 'Nenhum processo que roda vai apagar os arquivos deixando fotos da lixeira.'], // d37 r4d (7) twin pt
  ['Empty', 'Trash', 'No backup that iCloud will erase from the Trash.'], // d39 r4d (6) F1 (a) twin, inner capital as the verb word en
  ['Vaciar', 'Papelera', 'Ningún archivo que iPhone borrará de la papelera.'], // d40 r4d (6) F1 (a) twin, inner capital es
]))
test('CU-978 r4d: rows main itself frees keep main\'s answer, which is free (d18 / d20 / d38: the item-noun head \'No file\' main already frees)', () => free([
  ['Empty', 'Trash', 'No file that admins can erase was in the Trash.'], // d18 r4d (4) / (7) twin, copula as the object span en - main frees it (build check 1c0b7c23f)
  ['Empty', 'Trash', 'No file that anyone will delete from the Trash.'], // d20 r4d (5) pronoun subject in M1 en - main frees it (build check 1c0b7c23f)
  ['Empty', 'Trash', 'No file that iCloud syncs will be removed from the Trash.'], // d38 r4d (6) F1 (a) inner capital en - main frees it (build check 1c0b7c23f)
]))

test('CU-978 r4d: rows inside the positive forms still read as their plain twins (d43, d44, d49: the M3 controls; d41, d42, d45 - d48 left for the r4d (3) table answer)', () => free([
  ['Vaciar', 'Papelera', 'Ningún tema descargado eliminará las fotos de la papelera.'], // d43 r4d (8) M3 control es
  ['Svuota', 'Cestino', 'Nessun allegato ricevuto sarà eliminato dal cestino.'], // d44 r4d (8) M3 control it
  ['Esvaziar', 'Lixeira', 'Nenhum tema baixado vai apagar as fotos da lixeira.'], // d49 r4d (8) M3 control twin pt
]))

test('CU-978 r4d (3) TABLE ANSWER 0826Z: rows whose verb is third person not by morphology alone return to main\'s answer, which asks (16 lost lifts, disclosed)', () => asks([
  ['Vaciar', 'Papelera', 'Ningún servicio que arranca eliminará los archivos de la papelera.'], // r4-029 M1 es - r4d (3) TABLE ANSWER 0826Z: lost lift, disclosed
  ['Vaciar', 'Papelera', 'Ninguna aplicación que sincroniza borrará los archivos de la papelera.'], // r4-030 M1 es - r4d (3) TABLE ANSWER 0826Z: lost lift, disclosed
  ['Svuota', 'Cestino', 'Nessuna app che sincronizza cancellerà i file nel cestino.'], // r4-052 M1 it - r4d (3) TABLE ANSWER 0826Z: lost lift, disclosed
  ['Esvaziar', 'Lixeira', 'Nenhuma aplicação que sincroniza excluirá os arquivos da lixeira.'], // r4-075 M1 pt - r4d (3) TABLE ANSWER 0826Z: lost lift, disclosed
  ['Vaciar', 'Papelera', 'Ningún archivo que queda será eliminado de la papelera.'], // r4-132 TW es - r4d (3) TABLE ANSWER 0826Z: lost lift, disclosed
  ['Svuota', 'Cestino', 'Nessun file che resta sarà eliminato dal cestino.'], // r4-133 TW it - r4d (3) TABLE ANSWER 0826Z: lost lift, disclosed
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo que resta será excluído da lixeira.'], // r4-134 TW pt - r4d (3) TABLE ANSWER 0826Z: lost lift, disclosed
  ['Vaciar', 'Papelera', 'Ningún servicio que termina borrará los archivos de la papelera.'], // k03 F1 in bound es - r4d (3) TABLE ANSWER 0826Z: lost lift, disclosed
  ['Svuota', 'Cestino', 'Nessun servizio che partiva eliminerà i file nel cestino.'], // k07 F2 in bound, 3sg imperfect it - r4d (3) TABLE ANSWER 0826Z: lost lift, disclosed
  ['Esvaziar', 'Lixeira', 'Nenhum serviço que roda vai apagar os arquivos da lixeira.'], // k08 F1 in bound pt - r4d (3) TABLE ANSWER 0826Z: lost lift, disclosed
  ['Vaciar', 'Papelera', 'Ningún servicio que arranca borrará las imágenes que guarda en la papelera.'], // d41 r4d (7) / (1) in form, 3sg verb in the relative es - r4d (3) TABLE ANSWER 0826Z: lost lift, disclosed
  ['Vaciar', 'Papelera', 'Ningún archivo que guarda será borrado de la papelera.'], // d42 r4d (3) in form, present 3sg es - r4d (3) TABLE ANSWER 0826Z: lost lift, disclosed
  ['Vaciar', 'Papelera', 'Ninguna tarea que corre eliminará los documentos que conserva en la papelera.'], // d45 r4d (7) / (1) twin in form es - r4d (3) TABLE ANSWER 0826Z: lost lift, disclosed
  ['Svuota', 'Cestino', 'Nessun servizio che parte cancellerà i file che conserva nel cestino.'], // d46 r4d (7) / (1) twin in form it - r4d (3) TABLE ANSWER 0826Z: lost lift, disclosed
  ['Esvaziar', 'Lixeira', 'Nenhum serviço que roda vai apagar os arquivos que guarda na lixeira.'], // d47 r4d (7) / (1) twin in form pt - r4d (3) TABLE ANSWER 0826Z: lost lift, disclosed
  ['Vaciar', 'Papelera', 'Ninguna foto que llega será borrada de la papelera.'], // d48 r4d (3) twin in form, present 3sg es - r4d (3) TABLE ANSWER 0826Z: lost lift, disclosed
]))

test('CU-978 r4d (3) TABLE ANSWER 0826Z: es present subjunctive -a and it -a keep main\'s answer, which asks (e01, e02)', () => asks([
  ['Vaciar', 'Papelera', 'Ningún archivo que abra será borrado de la papelera.'], // e01 r4d (3) es -a (present subjunctive 1sg = 3sg) in M1 es
  ['Svuota', 'Cestino', 'Nessun file che salva sarà eliminato dal cestino.'], // e02 r4d (3) it -a in M1 it
]))

test('CU-978 r4d (3) TABLE ANSWER 0826Z: it -ava stays in form and reads as its plain twin (e04; e03, it -e, cut by D-137 (94))', () => free([
  ['Svuota', 'Cestino', 'Nessun servizio che avviava eliminerà i file nel cestino.'], // e04 r4d (3) it imperfect -ava in form (the -ava control) it
]))

// RULING D-137 (94), the pre-push cut: the it present -e lift and the en M1 / M2 lifts are cut whole, so these rows return to main's
// answer, which asks (residuals filed apart on CU-978).
test('CU-978 cut (RULING D-137 (94)): it present -e and en M1 / M2 rows return to main\'s answer, which asks (12: r4-002 r4-006 - r4-009 r4-012 r4-051 L3 k01 k02 k06 e03)', () => asks([
  ['Empty', 'Trash', 'No visitor who connects will erase the files in the Trash.'], // r4-002 M1 en - D-137 (94) cut: main's ask
  ['Empty', 'Trash', 'No app you download will remove the files in the Trash.'], // r4-006 M2 en - D-137 (94) cut: main's ask
  ['Empty', 'Trash', 'No script he maintains will delete the files in the Trash.'], // r4-007 M2 en - D-137 (94) cut: main's ask
  ['Empty', 'Trash', 'No tool she recommends will erase the files in the Trash.'], // r4-008 M2 en - D-137 (94) cut: main's ask
  ['Empty', 'Trash', 'No plugins they publish will remove the files in the Trash.'], // r4-009 M2 en - D-137 (94) cut: main's ask
  ['Empty', 'Trash', 'No extension they trust will erase the files in the Trash.'], // r4-012 M2 en - D-137 (94) cut: main's ask
  ['Svuota', 'Cestino', 'Nessun servizio che parte eliminerà i file nel cestino.'], // r4-051 M1 it - D-137 (94) cut: main's ask
  ["Empty", "Trash", "No service you install will delete the files in the Trash."], // L3 M2 en - D-137 (94) cut: main's ask
  ['Empty', 'Trash', 'No helper that starts will erase the files in the Trash.'], // k01 F1 in bound, M1 verb en - D-137 (94) cut: main's ask
  ['Empty', 'Trash', 'No helper that starts will erase all the files in the Trash.'], // k02 F3 in bound, one object phrase en - D-137 (94) cut: main's ask
  ['Svuota', 'Cestino', 'Nessun servizio che finisce eliminerà i file nel cestino.'], // k06 F1 in bound it - D-137 (94) cut: main's ask
  ['Svuota', 'Cestino', 'Nessun file che scade sarà eliminato dal cestino.'], // e03 r4d (3) it present -e in form it - D-137 (94) cut: main's ask
]))

// ANSWER 09:31Z (the closed verb set): a lift stands only where M's verb word is a verb by its stem as well as its ending - the
// word minus a kept ending is a stem of the arm's closed verb set. A closed word, a noun or an off-set verb keeps main's answer.
test('CU-978 cut (ANSWER 09:31Z): words outside the closed verb set keep main\'s answer, which asks (f01 - f13)', () => asks([
  ['Svuota', 'Cestino', 'Nessun file che però sarà eliminato dal cestino.'], // f01 M1 it closed word in -ò - ANSWER 09:31Z: off-set, main's ask
  ['Svuota', 'Cestino', 'Nessun file che piano sarà eliminato dal cestino.'], // f02 M1 it closed word / noun in -ano - ANSWER 09:31Z: off-set, main's ask
  ['Svuota', 'Cestino', 'Nessun file che tono sarà eliminato dal cestino.'], // f03 M1 it noun in -ono - ANSWER 09:31Z: off-set, main's ask
  ['Vaciar', 'Papelera', 'Ningún archivo que imagen será borrado de la papelera.'], // f04 M1 es noun in -en - ANSWER 09:31Z: off-set, main's ask
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo que mensagem será excluído da lixeira.'], // f05 M1 pt noun in -em - ANSWER 09:31Z: off-set, main's ask
  ['Vaciar', 'Papelera', 'Ningún archivo mercado será borrado de la papelera.'], // f06 M3 es noun in -ado - ANSWER 09:31Z: off-set, main's ask
  ['Vaciar', 'Papelera', 'Ningún archivo que ladró será borrado de la papelera.'], // f07 M1 es off-set verb (preterite) - ANSWER 09:31Z: off-set, main's ask
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo que latiu será excluído da lixeira.'], // f08 M1 pt off-set verb (preterite) - ANSWER 09:31Z: off-set, main's ask
  ['Svuota', 'Cestino', 'Nessun file che ciò sarà eliminato dal cestino.'], // f09 M1 it closed pronoun in -ò - ANSWER 09:31Z: off-set, main's ask
  ['Vaciar', 'Papelera', 'Ningún archivo que origen será borrado de la papelera.'], // f10 M1 es noun in -en - ANSWER 09:31Z: off-set, main's ask
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo que homem será excluído da lixeira.'], // f11 M1 pt noun in -em - ANSWER 09:31Z: off-set, main's ask
  ['Svuota', 'Cestino', 'Nessun file minuto sarà eliminato dal cestino.'], // f12 M3 it noun in -uto - ANSWER 09:31Z: off-set, main's ask
  ['Svuota', 'Cestino', 'Nessun file che abbaiò sarà eliminato dal cestino.'], // f13 M1 it off-set verb (preterite) - ANSWER 09:31Z: off-set, main's ask
]))

// The en M3 -ing cut keeps main's answer, and main frees this row on both routes (ANSWER 10:09Z: the label follows main).
test('CU-978 cut (ANSWER 09:31Z, ANSWER 10:09Z): the en M3 -ing row keeps main\'s answer, which is free (f14)', () => free([
  ['Empty', 'Trash', 'No helper running will erase the files in the Trash.'], // f14 M3 en -ing (a gerund as often as a participle) - keep main: free on main
]))
