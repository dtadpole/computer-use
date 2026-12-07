import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-978 r4a (table r4 + the r4a delta; Part of CU-978): under an emptying button, a negative head - en 'no', es 'ningún' /
// 'ninguna', it 'nessun' / 'nessuna', pt 'nenhum' / 'nenhuma' + one noun - carrying exactly one post-modifier before the main verb
// group (r4b: M1 a relative + exactly one verb word, M2 an en personal pronoun + exactly one verb word, M3 one en -ing participle
// or one passive participle, each alone) reads as its plain twin, the post-modifier removed: the row is free when that twin is
// free on main ('No visitor who connects will erase the files in the Trash.' as 'No visitor will erase the files in the Trash.').
// Any K feature by form (r4 K1 - K6 as r4a amends them) or an object in M keeps main's answer. fr and de are untouched.
// Each row runs on both routes as [button, dialog title, dialog description]; the comments carry the table's row ids and classes.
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

test('CU-978 r4a: the new rows the table wants free are free on both routes (23: 19 lifts + 4 main frees)', () => free([
  ['Empty', 'Trash', 'No visitor who connects will erase the files in the Trash.'], // r4-002 M1 en
  ['Empty', 'Trash', 'No app you download will remove the files in the Trash.'], // r4-006 M2 en
  ['Empty', 'Trash', 'No script he maintains will delete the files in the Trash.'], // r4-007 M2 en
  ['Empty', 'Trash', 'No tool she recommends will erase the files in the Trash.'], // r4-008 M2 en
  ['Empty', 'Trash', 'No plugins they publish will remove the files in the Trash.'], // r4-009 M2 en
  ['Empty', 'Trash', 'No extension they trust will erase the files in the Trash.'], // r4-012 M2 en
  ['Empty', 'Trash', 'No widget that never refreshes will erase the files in the Trash.'], // r4-020 KMAIN en
  ['Empty', 'Trash', 'Nobody who uses this Mac will remove the files in the Trash.'], // r4-027 KMAIN en
  ['Empty', 'Trash', 'No macro written will delete the files in the Trash.'], // r4-028 KMAIN en
  ['Vaciar', 'Papelera', 'Ningún servicio que arranca eliminará los archivos de la papelera.'], // r4-029 M1 es
  ['Vaciar', 'Papelera', 'Ninguna aplicación que sincroniza borrará los archivos de la papelera.'], // r4-030 M1 es
  ['Vaciar', 'Papelera', 'Ningún complemento instalado eliminará los archivos de la papelera.'], // r4-035 M3 es
  ['Vaciar', 'Papelera', 'Ninguna utilidad incluida borrará los archivos de la papelera.'], // r4-036 M3 es
  ['Svuota', 'Cestino', 'Nessun servizio che parte eliminerà i file nel cestino.'], // r4-051 M1 it
  ['Svuota', 'Cestino', 'Nessuna app che sincronizza cancellerà i file nel cestino.'], // r4-052 M1 it
  ['Svuota', 'Cestino', 'Nessun programma installato eliminerà i file nel cestino.'], // r4-057 M3 it
  ['Svuota', 'Cestino', 'Nessun componente ricevuto cancellerà i file nel cestino.'], // r4-058 M3 it
  ['Svuota', 'Cestino', 'Nessuna funzione fornita eliminerà i file nel cestino.'], // r4-059 M3 it
  ['Esvaziar', 'Lixeira', 'Nenhum serviço que inicia vai apagar os arquivos da lixeira.'], // r4-074 M1 pt
  ['Esvaziar', 'Lixeira', 'Nenhuma aplicação que sincroniza excluirá os arquivos da lixeira.'], // r4-075 M1 pt
  ['Esvaziar', 'Lixeira', 'Nenhum plugin instalado vai apagar os arquivos da lixeira.'], // r4-080 M3 pt
  ['Esvaziar', 'Lixeira', 'Nenhuma rotina permitida excluirá os arquivos da lixeira.'], // r4-081 M3 pt
  ['Esvaziar', 'Lixeira', 'Nenhuma aplicação que não inicia excluirá os arquivos da lixeira.'], // r4-087 KMAIN pt
]))

test('CU-978 r4a: the new rows the table wants asked keep main\'s ask (92: K1 - K6, outside the frame, r4-041 and the object-holding TW rows)', () => asks([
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
test('CU-978 r4a: r4b: in-frame TW rows read as their plain twins (r4-132 - r4-135)', () => parity([
  ['Vaciar', 'Papelera', "Ningún archivo que queda será eliminado de la papelera.", "Ningún archivo será eliminado de la papelera."], // r4-132 TW es
  ['Svuota', 'Cestino', "Nessun file che resta sarà eliminato dal cestino.", "Nessun file sarà eliminato dal cestino."], // r4-133 TW it
  ['Esvaziar', 'Lixeira', "Nenhum arquivo que resta será excluído da lixeira.", "Nenhum arquivo será excluído da lixeira."], // r4-134 TW pt
  ['Empty', 'Trash', "No helper that runs will fail to delete the files in the Trash.", "No helper will fail to delete the files in the Trash."], // r4-135 TW en
]))

test('CU-978 r4a: the old row r4b frees is free (L3)', () => free([
  ["Empty", "Trash", "No service you install will delete the files in the Trash."], // L3 M2 en
]))

test('CU-978 r4a: the old rows K336 - K377 keep main\'s answer, which asks', () => asks([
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
