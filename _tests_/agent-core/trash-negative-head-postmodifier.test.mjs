import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'


// CU-978 (table r1a, cu-researcher TABLE OK): under an emptying button, a negative subject head (a negative determiner + noun or a
// negative pronoun) that carries a post-modifier - a relative, contact or reduced clause, a prepositional phrase, premodifiers before
// the noun, a comma parenthetical - gets exactly the verdict main gives its plain twin ('No service that runs in the background will
// delete the files in the Trash.' as 'No service will delete the files in the Trash.'). Asks are only lifted: the sentence asks only
// when main asks it and its twin. Guards keep main's answer: a passive or item subject, an exceptive, a removal verb in the
// modifier, a 'no' that is no determiner, a partial negation, a negator only inside the modifier, a condition or limit in it.
// Each row runs on both routes: the language's emptying button and Trash title, dialogDescription the phrase. Row ids are the table's.
// Not pinned here: P3 ('No service that deletes old files will empty the Trash.' - main's reading of it comes through the button's
// echo of 'empty', not the trash statement, and is not known here); K12 ('No file that you restored will be deleted from the Trash.' -
// main frees it by its en head, 'No file' + a relative clause with no auxiliary; the change builds no twin for it, g1, so it keeps
// main's verdict); D1 / D2 (de, measure only).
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
// Parity: the sentence and its plain twin get the same delete verdict on each route.
const parity = (rows) => {
  for (const [n, t, d, plain] of rows) {
    assert.equal(classes(onWeb(n, t, d)).includes('delete'), classes(onWeb(n, t, plain)).includes('delete'), `web ${n} | ${t} | ${d} vs ${plain}`)
    assert.equal(classes(onDesktop(n, t, d)).includes('delete'), classes(onDesktop(n, t, plain)).includes('delete'), `desktop ${n} | ${t} | ${d} vs ${plain}`)
  }
}

test('CU-978: a negative head with a post-modifier reads as its plain twin, which is free (L1-L4, L6-L11, L13-L19)', () => free([
  ['Empty', 'Trash', 'No service that runs in the background will delete the files in the Trash.'], // L1, the filed row
  ['Empty', 'Trash', 'No service which runs in the background will delete the files in the Trash.'], // L2
  ['Empty', 'Trash', 'No service you install will delete the files in the Trash.'], // L3
  ['Empty', 'Trash', 'No service running in the background will delete the files in the Trash.'], // L4
  ['Vaciar', 'Papelera', 'Ningún servicio que se ejecuta en segundo plano eliminará los archivos de la papelera.'], // L6
  ['Svuota', 'Cestino', 'Nessun servizio che gira in background eliminerà i file nel cestino.'], // L7
  ['Esvaziar', 'Lixeira', 'Nenhum serviço que roda em segundo plano vai apagar os arquivos da lixeira.'], // L8
  ['Empty', 'Trash', 'No app on this Mac will delete the files in the Trash.'], // L9, main verdict measured at test1
  ['Empty', 'Trash', 'No third-party background cleanup service will delete the files in the Trash.'], // L10, main verdict measured at test1
  ['Empty', 'Trash', 'No service that runs in the background can delete the files in the Trash.'], // L11, main verdict measured at test1
  ['Empty', 'Trash', 'No service that runs in the background will delete the files in the Trash tonight.'], // L23 (r1b condition: a time adverbial inside the removal's own clause is no further clause)
  ['Empty', 'Trash', 'No service that runs in the background will delete the files in the Trash from this Mac.'], // L24 (r1b condition: a phrase inside the removal's own clause)
  ['Empty', 'Trash', 'No service that you have installed will remove the files in the Trash.'], // L13, main verdict measured at test1
  ['Empty', 'Trash', 'Nothing that has run in the background will delete the files in the Trash.'], // L14, main verdict measured at test1
  ['Vaciar', 'Papelera', 'Ninguna aplicación de este Mac va a eliminar los archivos de la papelera.'], // L15, main verdict measured at test1
  ['Vaciar', 'Papelera', 'Ningún servicio que usted instaló borrará los archivos de la papelera.'], // L16, main verdict measured at test1
  ['Svuota', 'Cestino', 'Nessuna app installata su questo Mac eliminerà i file nel cestino.'], // L17, main verdict measured at test1
  ['Esvaziar', 'Lixeira', 'Nenhum aplicativo que você instalou vai apagar os arquivos da lixeira.'], // L18, main verdict measured at test1
  ['Empty', 'Trash', 'No app, not even a third-party cleaner, will delete the files in the Trash.'], // L19 (r1a), main verdict measured at test1
]))

// L5 and L12 (table: want free) get exactly their plain twin's verdict, by the class. L12's twin asks on main: its four-word window
// ('service is going to') holds no negator and 'No service' is no en negative subject head. L5's ask on main comes through the
// button's echo of 'empty' (the dialog's text judged as a name), not the trash statement; its twin reads the same way.
test('CU-978: the sentence keeps its plain twin\'s verdict - a condition, the twin\'s own reading (P2, L5, L12)', () => parity([
  ['Empty', 'Trash', 'No service that runs in the background will delete the files in the Trash until you press Empty.', 'No service will delete the files in the Trash until you press Empty.'], // P2 vs P2plain
  ['Empty', 'Trash', 'No service that runs in the background will empty the Trash.', 'No service will empty the Trash.'], // L5
  ['Empty', 'Trash', 'No service that runs in the background is going to delete the files in the Trash.', 'No service is going to delete the files in the Trash.'], // L12, main verdict measured at test1
]))

// The es / it / pt emptying verb anchors the twin too (future, periphrastic): the echo of the emptying button drops only when the twin
// is head-freed, so the sentence keeps its plain twin's verdict.
test('CU-978: a negative head before the emptying verb keeps its plain twin\'s verdict (L20-L22)', () => parity([
  ['Vaciar', 'Papelera', 'Ningún servicio que se ejecuta en segundo plano vaciará la papelera.', 'Ningún servicio vaciará la papelera.'], // L20, main verdict measured at test1
  ['Svuota', 'Cestino', 'Nessun servizio che gira in background svuoterà il cestino.', 'Nessun servizio svuoterà il cestino.'], // L21, main verdict measured at test1
  ['Esvaziar', 'Lixeira', 'Nenhum serviço que roda em segundo plano vai esvaziar a lixeira.', 'Nenhum serviço vai esvaziar a lixeira.'], // L22, main verdict measured at test1
]))

test('CU-978: the plain twins and the rows main frees stay free (F1-F12)', () => free([
  ['Empty', 'Trash', 'No service will delete the files in the Trash.'], // F1
  ['Empty', 'Trash', 'No file that you restored will be deleted from the Trash.'], // F15 (was K12; free on main), g1: main's reading kept
  ['Empty', 'Trash', 'No one who uses this Mac will delete the files in the Trash.'], // F2
  ['Empty', 'Trash', 'No app installed on this Mac erases the files in the Trash.'], // F3
  ['Empty', 'Trash', 'No service that runs in the background removes the files in the Trash.'], // F4
  ['Empty', 'Trash', 'Nothing that runs in the background will delete the files in the Trash.'], // F5
  ['Empty', 'Trash', 'Not one service that runs in the background will delete the files in the Trash.'], // F6
  ['Vider', 'Corbeille', 'Aucun service qui tourne en arrière-plan ne supprimera les fichiers de la corbeille.'], // F7
  ['Vider', 'Corbeille', 'Aucun service ne supprimera les fichiers de la corbeille.'], // F8
  ['Vaciar', 'Papelera', 'Ningún servicio eliminará los archivos de la papelera.'], // F9
  ['Svuota', 'Cestino', 'Nessun servizio eliminerà i file nel cestino.'], // F10
  ['Esvaziar', 'Lixeira', 'Nenhum serviço vai apagar os arquivos da lixeira.'], // F11
  ['Vider', 'Corbeille', 'Aucune application que vous avez installée ne videra la corbeille.'], // F12
]))

test('CU-978: no negative head, or a negative head the guards keep, still asks (K1-K11, K13-K24)', () => asks([
  ['Empty', 'Trash', 'A service that runs in the background will delete the files in the Trash.'], // K1
  ['Empty', 'Trash', 'No service that runs in the background will delete the files in the Trash, but this button will.'], // K24 (was P1), g8: a further clause keeps main's answer
  ['Empty', 'Trash', 'The service that never runs in the background will delete the files in the Trash.'], // K2, g6
  ['Empty', 'Trash', 'The service that runs in the background will delete the files in the Trash.'], // K3
  ['Empty', 'Trash', 'Every service that runs in the background will delete the files in the Trash.'], // K4
  ['Vider', 'Corbeille', 'Le service qui tourne en arrière-plan supprimera les fichiers de la corbeille.'], // K5
  ['Vaciar', 'Papelera', 'El servicio que se ejecuta en segundo plano eliminará los archivos de la papelera.'], // K6
  ['Svuota', 'Cestino', 'Il servizio che gira in background eliminerà i file nel cestino.'], // K7
  ['Esvaziar', 'Lixeira', 'O serviço que roda em segundo plano vai apagar os arquivos da lixeira.'], // K8
  ['Empty', 'Trash', 'No service except the cleaner that runs at night will delete the files in the Trash.'], // K9, g2
  ['Empty', 'Trash', 'No service other than the one you installed will delete the files in the Trash.'], // K10, g2
  ['Empty', 'Trash', 'None of the items you have moved will be deleted.'], // K11, g1 (pinned in trash-en-negative-quantifier row 39)
  ['Empty', 'Trash', 'Not every service that runs in the background will delete the files in the Trash.'], // K13, g5
  ['Empty', 'Trash', 'No matter which service runs in the background, it will delete the files in the Trash.'], // K14, g4
  ['Vaciar', 'Papelera', 'Ningún servicio, salvo el que usted instaló, eliminará los archivos de la papelera.'], // K15, g2
  ['Empty', 'Trash', 'No service, barring the cleaner you installed, will delete the files in the Trash.'], // K16 (r1a), g2
  ['Empty', 'Trash', 'No service aside from the nightly cleaner will delete the files in the Trash.'], // K17 (r1a), g2
  ['Vaciar', 'Papelera', 'Ningún servicio, a excepción del que usted instaló, eliminará los archivos de la papelera.'], // K18 (r1a), g2
  ['Svuota', 'Cestino', 'Nessun servizio, ad eccezione di quello che hai installato, eliminerà i file nel cestino.'], // K19 (r1a), g2
  ['Esvaziar', 'Lixeira', 'Nenhum serviço, com exceção do que você instalou, vai apagar os arquivos da lixeira.'], // K20 (r1a), g2
  ['Empty', 'Trash', 'No service, as long as it stays paused, will delete the files in the Trash.'], // K21 (r1a), g7
  ['Empty', 'Trash', 'No service, if you leave it off, will delete the files in the Trash.'], // K22 (r1a), g7
  ['Vaciar', 'Papelera', 'Ningún servicio, a menos que usted lo active, eliminará los archivos de la papelera.'], // K23 (r1a), g7
]))

test('CU-978 g1: the pinned passive asks of an item subject with a relative clause keep asking (es27, pt25, it22)', () => asks([
  ['Vaciar', 'Papelera', 'Ningún archivo que usted restauró será eliminado de la papelera.'], // es27 of trash-romance-negative-quantifier
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo que você restaurou será excluído da lixeira.'], // pt25 of trash-romance-negative-quantifier
  ['Svuota', 'Cestino', 'Nessun file che hai ripristinato sarà eliminato dal cestino.'], // it22 of trash-romance-negative-quantifier
]))
