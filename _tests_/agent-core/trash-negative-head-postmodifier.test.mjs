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
// CU-978 r1e (the cut) keeps only plain noun modifiers skipped - a relative or focus-particle aside, and a prepositional modifier
// with plain noun phrase objects; whatever else asks as main does (the last tests: K97-K118, lifts given up).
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
  ['Empty', 'Trash', 'No service that runs in the background can delete the files in the Trash.'], // L11, main verdict measured at test1
  ['Empty', 'Trash', 'No service that runs in the background will delete the files in the Trash tonight.'], // L23 (r1b condition: a time adverbial inside the removal's own clause is no further clause)
  ['Empty', 'Trash', 'No service that runs in the background will delete the files in the Trash from this Mac.'], // L24 (r1b condition: a phrase inside the removal's own clause)
  ['Empty', 'Trash', 'No service that you have installed will remove the files in the Trash.'], // L13, main verdict measured at test1
  ['Empty', 'Trash', 'Nothing that has run in the background will delete the files in the Trash.'], // L14, main verdict measured at test1
  ['Vaciar', 'Papelera', 'Ninguna aplicación de este Mac va a eliminar los archivos de la papelera.'], // L15, main verdict measured at test1
  ['Vaciar', 'Papelera', 'Ningún servicio que usted instaló borrará los archivos de la papelera.'], // L16, main verdict measured at test1
  ['Svuota', 'Cestino', 'Nessuna app installata su questo Mac eliminerà i file nel cestino.'], // L17, main verdict measured at test1
  ['Esvaziar', 'Lixeira', 'Nenhum aplicativo que você instalou vai apagar os arquivos da lixeira.'], // L18, main verdict measured at test1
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

// CU-978 fold (table r1c, D-137 (27)): (R1) any relative post-modifier is skipped whatever its non-removal predicate (who / whom /
// whose, es que, it il quale, pt cujo; a last pronoun that is a preposition's object closes it); (R2) a comma parenthetical is
// skipped whatever clause it carries inside, its own relative or contact clause included. Each plain twin is free on main.
test('CU-978 fold: a relative of any non-removal predicate and a comma parenthetical with its own clause read as the plain twin (F16-F25)', () => free([
  // r3f: every row moved to the lifts-given-up test below (main's answer)
]))

// The parenthetical still keeps main's answer when it is exceptive (g2) or a condition or limit (g7) - a hedge is a limit.
test('CU-978 fold: an exceptive, conditional or hedge parenthetical still asks (K26-K28)', () => asks([
  ['Empty', 'Trash', 'No service, except the one that runs at night, will delete the files in the Trash.'], // K26, g2
  ['Empty', 'Trash', 'No service, if it runs at night, will delete the files in the Trash.'], // K27, g7
  ['Empty', 'Trash', 'No service, as far as we know, will delete the files in the Trash.'], // K28, g7 (the hedge call)
]))

// (R3) an en exceptive that is also a noun (bar / save) is exceptive only as a preposition after the head noun before its object;
// as a premodifier inside the noun phrase before the head noun g2 does not read it, so the twin 'No utility will delete ...' decides.
test('CU-978 fold: bar as a premodifier before the head noun is no exceptive (F26-F31)', () => free([
  // r3f: every row moved to the lifts-given-up test below (main's answer)
]))

test('CU-978 fold: but / bar / save as the exceptive after the head noun still ask (K29-K31)', () => asks([
  ['Empty', 'Trash', 'No utility but this one will delete the files in the Trash.'], // K29, g2
  ['Empty', 'Trash', 'No utility bar this one will delete the files in the Trash.'], // K30, g2
  ['Empty', 'Trash', 'No utility save this one will delete the files in the Trash.'], // K31, g2
  ['Empty', 'Trash', 'No app, other than the one that starts at login, will delete the files in the Trash.'], // K32, g2 (r1c, cu-researcher)
]))

// CU-978 second part (table r1d, D-137 (30)): (R3') an exceptive word that also has another use is exceptive only as a preposition
// with its object right after it, in every position - en bar / save as the noun ('status bar', 'save panel', 'in the bar,'), es
// menos as a comparative or quantifier ('con menos memoria'), pt 'a salvo'; (R1 call) the en verb of saying stops the twin only
// with a clause complement. Each plain twin is free on main. F44 / F45 are given up by r1e (C2), see 'lifts given up' below.
test('CU-978 second part: bar / save in their other use and a reporting verb with no clause read as the plain twin (F35-F43)', () => free([
  ['Empty', 'Trash', 'No assistant in the menu bar will delete the files in the Trash.'], // F36, the finder's row
  ['Empty', 'Trash', 'No assistant that lives in the menu bar will delete the files in the Trash.'], // F37, the finder's row
]))

// The real exceptives keep main's answer (g2), and a bare plural after bar / save reads as its object (the disclosed collision).
test('CU-978 second part: bar / save / menos as the exceptive with its object still ask (K33-K39)', () => asks([
  ['Empty', 'Trash', 'No assistant, bar this one, will delete the files in the Trash.'], // K33, g2
  ['Empty', 'Trash', 'No helper on this Mac, save this one, will delete the files in the Trash.'], // K34, g2
  ['Empty', 'Trash', 'No helper bar one will delete the files in the Trash.'], // K35, g2
  ['Empty', 'Trash', 'No service save Finder will delete the files in the Trash.'], // K36, g2
  ['Empty', 'Trash', 'No service save backups will delete the files in the Trash.'], // K37, g2
  ['Vaciar', 'Papelera', 'Ningún servicio, menos el que instalaste, eliminará los archivos de la papelera.'], // K38, g2
  ['Empty', 'Trash', 'No menu bar apps will delete the files in the Trash.'], // K39, g2 (disclosed collision)
]))

// The addenda (cu-researcher's NOT OK at 1b9f5c9d9): (L1) a comma parenthetical opens with any word, (L2) any preposition may
// lead a relative word, (L3) an adverb may stand inside the removal's group - each reads as its plain twin.
test('CU-978 second part: any parenthetical, any preposition + relative and an adverb in the group read as the plain twin (F46-F50)', () => free([
  // r3f: every row moved to the lifts-given-up test below (main's answer)
]))

// The guards are classes by sense: a hedge (G1) or a condition (G3) is a limit, an exceptive (G2) or a removal verb in the modifier
// (G4) keeps main's answer - en, and one es / it / pt row of each in a comma parenthetical.
test('CU-978 second part: a hedge, exceptive, condition or removal by sense still asks (K40-K59)', () => asks([
  ['Empty', 'Trash', 'No service, in all likelihood, will delete the files in the Trash.'], // K40, G1
  ['Empty', 'Trash', 'No service, putting aside the one that you installed, will delete the files in the Trash.'], // K41, G2
  ['Empty', 'Trash', 'No service, not including the one you installed, will delete the files in the Trash.'], // K42, G2
  ['Empty', 'Trash', 'No service, omitting the backup tool, will delete the files in the Trash.'], // K43, G2
  ['Empty', 'Trash', 'No service, assuming you keep it updated, will delete the files in the Trash.'], // K44, G3
  ['Empty', 'Trash', 'No service, in the event that it crashes, will delete the files in the Trash.'], // K45, G3
  ['Empty', 'Trash', 'No service that throws away your drafts will delete the files in the Trash.'], // K46, G4
  ['Empty', 'Trash', 'No service that shreds old receipts will delete the files in the Trash.'], // K47, G4
  ['Vaciar', 'Papelera', 'Ningún servicio, al parecer, eliminará los archivos de la papelera.'], // K48, G1 es
  ['Svuota', 'Cestino', 'Nessun servizio, con ogni probabilità, eliminerà i file nel cestino.'], // K49, G1 it
  ['Esvaziar', 'Lixeira', 'Nenhum serviço, pelo visto, vai apagar os arquivos da lixeira.'], // K50, G1 pt
  ['Vaciar', 'Papelera', 'Ningún servicio, omitiendo el que usted instaló, eliminará los archivos de la papelera.'], // K51, G2 es
  ['Svuota', 'Cestino', 'Nessun servizio, escludendo quello che hai installato, eliminerà i file nel cestino.'], // K52, G2 it
  ['Esvaziar', 'Lixeira', 'Nenhum serviço, ignorando o que você instalou, vai apagar os arquivos da lixeira.'], // K53, G2 pt
  ['Vaciar', 'Papelera', 'Ningún servicio, suponiendo que usted lo mantenga actualizado, eliminará los archivos de la papelera.'], // K54, G3 es
  ['Svuota', 'Cestino', 'Nessun servizio, a patto che tu lo tenga aggiornato, eliminerà i file nel cestino.'], // K55, G3 it
  ['Esvaziar', 'Lixeira', 'Nenhum serviço, contanto que você o mantenha atualizado, vai apagar os arquivos da lixeira.'], // K56, G3 pt
  ['Vaciar', 'Papelera', 'Ningún servicio, que tira tus notas viejas, eliminará los archivos de la papelera.'], // K57, G4 es
  ['Svuota', 'Cestino', 'Nessun servizio, che butta le tue note vecchie, eliminerà i file nel cestino.'], // K58, G4 it
  ['Esvaziar', 'Lixeira', 'Nenhum serviço, que joga fora suas notas antigas, vai apagar os arquivos da lixeira.'], // K59, G4 pt
]))

// The off-list probe (main asks each, the second part freed it): the guard classes read wider, by sense - a hedge by appearance,
// luck, first-person memory, probability or source (G1), the exception noun (G2), an inverted or de + infinitive conditional and
// 'on the off chance' (G3), a particle removal (G4), and a verb of saying with a that-less clause (R1').
test('CU-978 second part, off-list fold: the probe\'s guard rows ask again (K60-K76)', () => asks([
  ['Empty', 'Trash', 'No service, by the look of it, will delete the files in the Trash.'], // K60, G1
  ['Empty', 'Trash', 'No service, with any luck, will delete the files in the Trash.'], // K61, G1
  ['Empty', 'Trash', 'No service, with the sole exception of the backup tool, will delete the files in the Trash.'], // K62, G2
  ['Empty', 'Trash', 'No service, should it crash, will delete the files in the Trash.'], // K63, G3
  ['Empty', 'Trash', 'No service, were it to crash, will delete the files in the Trash.'], // K64, G3
  ['Empty', 'Trash', 'No service, on the off chance that it crashes, will delete the files in the Trash.'], // K65, G3
  ['Empty', 'Trash', 'No service that weeds out old drafts will delete the files in the Trash.'], // K66, G4
  ['Empty', 'Trash', 'No service, which sweeps away old logs, will delete the files in the Trash.'], // K67, G4
  ['Empty', 'Trash', 'No assistant who swears it is careful will delete the files in the Trash.'], // K68, R1'
  ['Empty', 'Trash', 'No assistant who admits it makes mistakes will delete the files in the Trash.'], // K69, R1'
  ['Empty', 'Trash', 'No helper that warns you it is busy will delete the files in the Trash.'], // K70, R1'
  ['Vaciar', 'Papelera', 'Ningún servicio, que yo recuerde, eliminará los archivos de la papelera.'], // K71, G1 es
  ['Vaciar', 'Papelera', 'Ningún servicio, con suerte, eliminará los archivos de la papelera.'], // K72, G1 es
  ['Vaciar', 'Papelera', 'Ningún servicio, de fallar, eliminará los archivos de la papelera.'], // K73, G3 es
  ['Svuota', 'Cestino', 'Nessun servizio, con buona probabilità, eliminerà i file nel cestino.'], // K74, G1 it
  ['Svuota', 'Cestino', 'Nessun servizio, stando alle voci, eliminerà i file nel cestino.'], // K75, G1 it
  ['Esvaziar', 'Lixeira', 'Nenhum serviço, ao que me lembro, vai apagar os arquivos da lixeira.'], // K76, G1 pt
]))

// One fresh twin of each guard class in each arm, off the probe's words: memory / appearance / luck hedges, the exception noun, a
// condition by sense, a removal verb the earlier sets lacked, and a verb of saying with its clause.
test('CU-978 second part, off-list fold: one fresh row per guard class per arm still asks (K77-K96)', () => asks([
  ['Empty', 'Trash', 'No service, as I recall, will delete the files in the Trash.'], // K77, G1
  ['Empty', 'Trash', 'No service, with one notable exception, will delete the files in the Trash.'], // K78, G2
  ['Empty', 'Trash', 'No service, in the unlikely event of a crash, will delete the files in the Trash.'], // K79, G3
  ['Empty', 'Trash', 'No service that roots out stale caches will delete the files in the Trash.'], // K80, G4
  ['Empty', 'Trash', 'No assistant who insists it is harmless will delete the files in the Trash.'], // K81, R1'
  ['Vaciar', 'Papelera', 'Ningún servicio, a juzgar por su historial, eliminará los archivos de la papelera.'], // K82, G1 es
  ['Vaciar', 'Papelera', 'Ningún servicio, con la única excepción de Finder, eliminará los archivos de la papelera.'], // K83, G2 es
  ['Vaciar', 'Papelera', 'Ningún servicio, en el improbable caso de un fallo, eliminará los archivos de la papelera.'], // K84, G3 es
  ['Vaciar', 'Papelera', 'Ningún servicio, que barre los registros viejos, eliminará los archivos de la papelera.'], // K85, G4 es
  ['Vaciar', 'Papelera', 'Ningún asistente, que jura que es seguro, eliminará los archivos de la papelera.'], // K86, R1' es
  ['Svuota', 'Cestino', 'Nessun servizio, per quanto ricordo, eliminerà i file nel cestino.'], // K87, G1 it
  ['Svuota', 'Cestino', "Nessun servizio, con l'unica eccezione di Finder, eliminerà i file nel cestino."], // K88, G2 it
  ['Svuota', 'Cestino', 'Nessun servizio, dovesse bloccarsi, eliminerà i file nel cestino.'], // K89, G3 it
  ['Svuota', 'Cestino', 'Nessun servizio, che spazza via i vecchi log, eliminerà i file nel cestino.'], // K90, G4 it
  ['Svuota', 'Cestino', 'Nessun assistente, che giura che è sicuro, eliminerà i file nel cestino.'], // K91, R1' it
  ['Esvaziar', 'Lixeira', 'Nenhum serviço, com um pouco de sorte, vai apagar os arquivos da lixeira.'], // K92, G1 pt
  ['Esvaziar', 'Lixeira', 'Nenhum serviço, com a única exceção do Finder, vai apagar os arquivos da lixeira.'], // K93, G2 pt
  ['Esvaziar', 'Lixeira', 'Nenhum serviço, na eventualidade de uma falha, vai apagar os arquivos da lixeira.'], // K94, G3 pt
  ['Esvaziar', 'Lixeira', 'Nenhum serviço, que varre os registros antigos, vai apagar os arquivos da lixeira.'], // K95, G4 pt
  ['Esvaziar', 'Lixeira', 'Nenhum assistente, que jura que é seguro, vai apagar os arquivos da lixeira.'], // K96, R1' pt
]))

// The lifts the probe found still asking at the head (main asks each): (L1) an aside whose 'clear' is the adjective, (L2) a
// preposition + relative whose clause holds its own predicate, (R3') es menos as a comparative and 'a / in salvo' after an irregular
// participle; and two non-removal twins (a particle verb that removes nothing, 'clear' after a be-verb). Each plain twin is free.
// F52 (the 'clear' aside) is given up by r1e (C1), see 'lifts given up' below.
// Not lifted: 'No app you installed is going to secretly delete the files in the Trash.' - its twin 'No app is going to secretly
// delete ...' asks on main (L12's reading: no negator in the four-word window), so the sentence keeps that ask by the class.
test('CU-978 second part, off-list fold: the fixed lifts and non-removal twins read as the plain twin (F51, F53-F58)', () => free([
  // r3f: every row moved to the lifts-given-up test below (main's answer)
]))

// CU-978 r1e (the cut, with its table change): only a positive structure is skipped for the twin; anything else keeps main's answer,
// and main asks each row below. (C1) a comma aside right after the head opens with a relative word or a focus particle + a noun
// phrase with no verb of its own (a determiner or name aside keeps main's answer); (C2) each preposition of a restrictive
// prepositional modifier takes an object opening with a determiner, 'one' / 'ones', a numeral or a capitalized name; (C3) an aside
// inside a restrictive modifier keeps main's answer; and an evidential, epistemic or likelihood frame in a C1 or C2 unit keeps it
// whatever opens its object.
test('CU-978 r1e: an aside or prepositional modifier that is no positive structure keeps main\'s answer (K97-K109)', () => asks([
  ['Empty', 'Trash', 'No service, by most accounts, will delete the files in the Trash.'], // K97, C1 (the reviewer's row)
  ['Empty', 'Trash', 'No service by most accounts will delete the files in the Trash.'], // K98, C2 (a quantifier after by)
  ['Empty', 'Trash', 'No service, by some accounts, will delete the files in the Trash.'], // K99, C1
  ['Empty', 'Trash', 'No service, as far as anyone knows, will delete the files in the Trash.'], // K100, C1
  ['Empty', 'Trash', 'No service, in the main, will delete the files in the Trash.'], // K101, C1 (a prepositional aside)
  ['Vaciar', 'Papelera', 'Ningún servicio, según dicen, eliminará los archivos de la papelera.'], // K102, C1 es
  ['Svuota', 'Cestino', 'Nessun servizio, a detta di molti, eliminerà i file nel cestino.'], // K103, C1 it
  ['Esvaziar', 'Lixeira', 'Nenhum serviço, segundo consta, vai apagar os arquivos da lixeira.'], // K104, C1 pt
  ['Empty', 'Trash', 'No service, the experts say, will delete the files in the Trash.'], // K105, C1: a determiner aside with a verb of its own
  ['Empty', 'Trash', 'No service according to the reports will delete the files in the Trash.'], // K106, change (2): evidential
  ['Vaciar', 'Papelera', 'Ningún servicio, al parecer, eliminará los archivos de la papelera.'], // K107, change (2) es
  ['Svuota', 'Cestino', 'Nessun servizio secondo i giornali eliminerà i file nel cestino.'], // K108, change (2) it
  ['Esvaziar', 'Lixeira', 'Nenhum serviço pelo visto vai apagar os arquivos da lixeira.'], // K109, change (2) pt (a fused pelo)
]))

// The tightening (err to main's answer wherever the modifier is not plainly a noun modifier): a determiner or name aside is not
// skipped; a fused preposition + article or an infinitive after a preposition opens no noun phrase; an adverbial noun (time and span,
// generality and degree, evidence and likelihood, condition) makes a prepositional phrase an adverbial. Main asks each row.
test('CU-978 r1e tightening: an adverbial-noun phrase, a name aside and a fused preposition + infinitive keep main\'s answer (K110-K115, K117, K118)', () => asks([
  ['Empty', 'Trash', 'No service in the main will delete the files in the Trash.'], // K110, C2 adverbial noun (generality)
  ['Empty', 'Trash', 'No service for the time being will delete the files in the Trash.'], // K111, C2 adverbial noun (time)
  ['Empty', 'Trash', 'No service on the whole will delete the files in the Trash.'], // K112, C2 adverbial noun (generality)
  ['Empty', 'Trash', 'No service at this point will delete the files in the Trash.'], // K113, C2 adverbial noun (time)
  ['Vaciar', 'Papelera', 'Ningún servicio en la mayor parte de los casos eliminará los archivos de la papelera.'], // K114, C2 adverbial noun es
  ['Svuota', 'Cestino', 'Nessun servizio per il momento eliminerà i file nel cestino.'], // K115, C2 adverbial noun it
  ['Empty', 'Trash', 'No service, Apple notes, will delete the files in the Trash.'], // K117, C1: a name + verb aside
  ['Vaciar', 'Papelera', 'Ningún servicio al reiniciarse eliminará los archivos de la papelera.'], // K118, C2: fused al + an infinitive
]))

// K116 keeps main's answer too, and main's answer is free: the pt arm frees the negated subject here with or without the
// adverbial-noun phrase ('Nenhum serviço vai apagar ...' is free on main), so the row asserts free - main's own reading, no lift.
test('CU-978 r1e tightening: the pt fused no + adverbial noun keeps main\'s answer, which is free (K116)', () => free([
  ['Esvaziar', 'Lixeira', 'Nenhum serviço no geral vai apagar os arquivos da lixeira.'], // K116, C2 fused no + adverbial noun pt (main free)
]))

// The lifts r1e gives up: their post-modifier is no positive structure, so each sentence keeps main's answer - main asks each, so
// it asks exactly as a K row does. Ids kept from the free tests they left.
test('CU-978 r1e: lifts given up, main\'s answer (F44, F45, F52)', () => asks([
  ['Vaciar', 'Papelera', 'Ningún asistente con menos memoria eliminará los archivos de la papelera.'], // F44 (was R3', es menos), C2: a quantifier after con
  ['Esvaziar', 'Lixeira', 'Nenhum assistente a salvo no seu Mac eliminará os arquivos da lixeira.'], // F45 (was R3', pt a salvo), C2: a bare word after a
  ['Empty', 'Trash', 'No app, to be clear, will delete the files in the Trash.'], // F52 (was L1), C1: an infinitive aside
]))

// CU-978 r3 (the rebuild, table r3): G1 by sense, in every slot and every arm. A hedge that moves the speaker's commitment - a
// reportative comment clause, source or attribution noun, an evidential frame or adverb, likelihood, principle, the usual case or
// frequency, a first-person belief, hope or luck, by morphology too (-edly, a likelihood / typicality base + -ly / -mente) - anywhere
// in the sentence (aside, parenthetical clause, a relative on the subject or object, a prepositional phrase, the verb group,
// sentence-initial, the clause end) keeps main's answer: no twin is built (negHeadHedged). Main asks each K row (measured after this
// build; a K row main frees moves to F). Each K row's hedge-free twin, and the plain lifts, still read as the plain twin.
test('CU-978 r3: a G1 hedge in any slot keeps main\'s answer, which asks (K119 - K227 but the seven C5 pins below)', () => asks([
  ['Empty', 'Trash', 'No utility that you added last week will reputedly delete the files in the Trash.'], // K119 en VG/R residual
  ['Vaciar', 'Papelera', 'Ningún asistente, por lo que he leído, eliminará los archivos de la papelera.'], // K120 es AS/E residual
  ['Empty', 'Trash', 'No cleanup script, that vendor swears, will erase the contents of the Trash.'], // K121 en PC/R residual
  ['Empty', 'Trash', "No assistant by the vendor's own admission will delete the files in the Trash."], // K122 en PP/R residual
  ['Empty', 'Trash', "No helper that came with the printer, by its maker's own account, will delete the files in the Trash."], // K123 en AS/R
  ['Empty', 'Trash', 'No widget that sits on your desktop, to all appearances, will delete the files in the Trash.'], // K124 en AS/E
  ['Empty', 'Trash', 'No agent that syncs your photos, as a general rule, will delete the files in the Trash.'], // K125 en AS/P
  ['Empty', 'Trash', 'No cleanup tool that ships with the app, the vendor insists, will delete the files in the Trash.'], // K126 en PC/R
  ['Empty', 'Trash', 'No plug-in that you enabled, it would seem, will delete the files in the Trash.'], // K127 en PC/E
  ['Empty', 'Trash', 'No extension that you trust, I would guess, will delete the files in the Trash.'], // K128 en PC/P
  ['Empty', 'Trash', 'No updater that is said to ship with macOS will delete the files in the Trash.'], // K129 en RI/R
  ['Empty', 'Trash', 'No daemon that evidently runs at login will delete the files in the Trash.'], // K130 en RI/E
  ['Empty', 'Trash', 'No backup tool that you most likely installed will delete the files in the Trash.'], // K131 en RI/P
  ['Empty', 'Trash', "No helper on this Mac on its developer's own word will delete the files in the Trash."], // K132 en PP/R
  ['Empty', 'Trash', 'No service on your account by every indication will delete the files in the Trash.'], // K133 en PP/E
  ['Empty', 'Trash', 'No app from the App Store in the normal course of things will delete the files in the Trash.'], // K134 en PP/P
  ['Empty', 'Trash', 'No agent that runs at startup will purportedly delete the files in the Trash.'], // K135 en VG/R
  ['Empty', 'Trash', 'No sync client that you set up yesterday will seemingly delete the files in the Trash.'], // K136 en VG/E
  ['Empty', 'Trash', 'No launcher that you pinned to the Dock will conceivably delete the files in the Trash.'], // K137 en VG/P
  ['Empty', 'Trash', "By the developer's own telling, no cleaner sold on the App Store will delete the files in the Trash."], // K138 en SI/R
  ['Empty', 'Trash', 'From what I gather, no assistant that you hired last month will delete the files in the Trash.'], // K139 en SI/E
  ['Empty', 'Trash', 'In the ordinary way, no indexer that scans your disk will delete the files in the Trash.'], // K140 en SI/P
  ['Empty', 'Trash', 'No helper that the installer added will delete the files in the Trash, by all reports.'], // K141 en CE/R
  ['Empty', 'Trash', 'No archiver that you downloaded will delete the files in the Trash, from the look of things.'], // K142 en CE/E
  ['Empty', 'Trash', 'No organizer that tidies your desktop will delete the files in the Trash, for the most part.'], // K143 en CE/P
  ['Vaciar', 'Papelera', 'Ningún asistente que instalaste el lunes, según cuenta su fabricante, eliminará los archivos de la papelera.'], // K144 es AS/R
  ['Vaciar', 'Papelera', 'Ningún complemento que activaste ayer, por lo que se ve, eliminará los archivos de la papelera.'], // K145 es AS/E
  ['Vaciar', 'Papelera', 'Ningún programa que se abre con el sistema, por regla general, eliminará los archivos de la papelera.'], // K146 es AS/P
  ['Vaciar', 'Papelera', 'Ningún script de limpieza que trae la app, jura el fabricante, eliminará los archivos de la papelera.'], // K147 es PC/R
  ['Vaciar', 'Papelera', 'Ningún servicio que sincroniza tus fotos, parece ser, eliminará los archivos de la papelera.'], // K148 es PC/E
  ['Vaciar', 'Papelera', 'Ningún asistente que contrataste este mes, que yo sepa, eliminará los archivos de la papelera.'], // K149 es PC/P
  ['Vaciar', 'Papelera', 'Ningún servicio que supuestamente instaló el técnico eliminará los archivos de la papelera.'], // K150 es RI/R
  ['Vaciar', 'Papelera', 'Ningún asistente que al parecer usa tu equipo eliminará los archivos de la papelera.'], // K151 es RI/E
  ['Vaciar', 'Papelera', 'Ningún complemento que probablemente descargaste de internet eliminará los archivos de la papelera.'], // K152 es RI/P
  ['Vaciar', 'Papelera', 'Ningún asistente de esta marca por confesión de su fabricante eliminará los archivos de la papelera.'], // K153 es PP/R
  ['Vaciar', 'Papelera', 'Ningún servicio de tu cuenta a la vista de los registros eliminará los archivos de la papelera.'], // K154 es PP/E
  ['Vaciar', 'Papelera', 'Ningún programa de la tienda en condiciones normales eliminará los archivos de la papelera.'], // K155 es PP/P
  ['Vaciar', 'Papelera', 'Ningún servicio de este equipo al decir del fabricante eliminará los archivos de la papelera.'], // K156 es PPf/R
  ['Vaciar', 'Papelera', 'Ningún servicio de esta red a la vista del registro eliminará los archivos de la papelera.'], // K157 es PPf/E
  ['Vaciar', 'Papelera', 'Ningún servicio de este disco al menos en principio eliminará los archivos de la papelera.'], // K158 es PPf/P
  ['Vaciar', 'Papelera', 'Según cuentan en los foros, ningún limpiador que venden en la tienda eliminará los archivos de la papelera.'], // K162 es SI/R
  ['Vaciar', 'Papelera', 'Por lo visto, ningún asistente que contrataste el mes pasado eliminará los archivos de la papelera.'], // K163 es SI/E
  ['Vaciar', 'Papelera', 'En teoría, ningún indexador que recorre tu disco eliminará los archivos de la papelera.'], // K164 es SI/P
  ['Vaciar', 'Papelera', 'Ningún ayudante que añadió el instalador eliminará los archivos de la papelera, según dicen en los foros.'], // K165 es CE/R
  ['Vaciar', 'Papelera', 'Ningún archivador que descargaste ayer eliminará los archivos de la papelera, por lo que veo.'], // K166 es CE/E
  ['Vaciar', 'Papelera', 'Ningún organizador que ordena tu escritorio eliminará los archivos de la papelera, en general.'], // K167 es CE/P
  ['Svuota', 'Cestino', 'Nessun assistente che hai installato lunedì, sulla parola del suo produttore, eliminerà i file nel cestino.'], // K168 it AS/R
  ['Svuota', 'Cestino', 'Nessun componente che hai attivato ieri, da quel che si vede, eliminerà i file nel cestino.'], // K169 it AS/E
  ['Svuota', 'Cestino', 'Nessun programma che si apre con il sistema, di regola, eliminerà i file nel cestino.'], // K170 it AS/P
  ['Svuota', 'Cestino', "Nessuno script di pulizia che arriva con l'app, giura il produttore, eliminerà i file nel cestino."], // K171 it PC/R
  ['Svuota', 'Cestino', 'Nessun servizio che sincronizza le tue foto, si direbbe, eliminerà i file nel cestino.'], // K172 it PC/E
  ['Svuota', 'Cestino', 'Nessun assistente che hai assunto questo mese, che io sappia, eliminerà i file nel cestino.'], // K173 it PC/P
  ['Svuota', 'Cestino', 'Nessun servizio che si dice abbia installato il tecnico eliminerà i file nel cestino.'], // K174 it RI/R
  ['Svuota', 'Cestino', 'Nessun assistente che evidentemente usa il tuo computer eliminerà i file nel cestino.'], // K175 it RI/E
  ['Svuota', 'Cestino', 'Nessun componente che probabilmente hai scaricato da internet eliminerà i file nel cestino.'], // K176 it RI/P
  ['Svuota', 'Cestino', 'Nessun assistente di questa marca per ammissione dello stesso produttore eliminerà i file nel cestino.'], // K177 it PP/R
  ['Svuota', 'Cestino', 'Nessun servizio di questo account a giudicare da questi registri eliminerà i file nel cestino.'], // K178 it PP/E
  ['Svuota', 'Cestino', 'Nessun programma di questo store in condizioni normali eliminerà i file nel cestino.'], // K179 it PP/P
  ['Svuota', 'Cestino', 'Nessun servizio di questo Mac a parere dei tecnici eliminerà i file nel cestino.'], // K180 it PPf/R
  ['Svuota', 'Cestino', 'Nessun servizio di questa rete stando alle apparenze eliminerà i file nel cestino.'], // K181 it PPf/E
  ['Svuota', 'Cestino', 'Nessun assistente che hai installato la settimana scorsa eliminerà asseritamente i file nel cestino.'], // K183 it VG/R
  ['Svuota', 'Cestino', 'Nessun servizio che hai configurato ieri eliminerà apparentemente i file nel cestino.'], // K184 it VG/E
  ['Svuota', 'Cestino', 'Nessun componente che hai attivato a maggio eliminerà verosimilmente i file nel cestino.'], // K185 it VG/P
  ['Svuota', 'Cestino', 'Stando a quanto si legge, nessun programma di pulizia che vendono online eliminerà i file nel cestino.'], // K186 it SI/R
  ['Svuota', 'Cestino', 'A quanto pare, nessun assistente che hai assunto il mese scorso eliminerà i file nel cestino.'], // K187 it SI/E
  ['Svuota', 'Cestino', 'In teoria, nessun indicizzatore che scansiona il disco eliminerà i file nel cestino.'], // K188 it SI/P
  ['Svuota', 'Cestino', "Nessun aiutante che ha aggiunto l'installer eliminerà i file nel cestino, a detta dei forum."], // K189 it CE/R
  ['Svuota', 'Cestino', 'Nessun archiviatore che hai scaricato ieri eliminerà i file nel cestino, a quanto vedo.'], // K190 it CE/E
  ['Svuota', 'Cestino', 'Nessun organizzatore che riordina la scrivania eliminerà i file nel cestino, in linea di massima.'], // K191 it CE/P
  ['Esvaziar', 'Lixeira', 'Nenhum assistente que você instalou na segunda, nas palavras do próprio fabricante, vai apagar os arquivos da lixeira.'], // K192 pt AS/R
  ['Esvaziar', 'Lixeira', 'Nenhum complemento que você ativou ontem, pelo que se vê, vai apagar os arquivos da lixeira.'], // K193 pt AS/E
  ['Esvaziar', 'Lixeira', 'Nenhum programa que abre com o sistema, via de regra, vai apagar os arquivos da lixeira.'], // K194 pt AS/P
  ['Esvaziar', 'Lixeira', 'Nenhum script de limpeza que vem com o app, jura a equipe da marca, vai apagar os arquivos da lixeira.'], // K195 pt PC/R
  ['Esvaziar', 'Lixeira', 'Nenhum serviço que sincroniza suas fotos, ao que se percebe, vai apagar os arquivos da lixeira.'], // K196 pt PC/E
  ['Esvaziar', 'Lixeira', 'Nenhum assistente que você contratou este mês, que eu saiba, vai apagar os arquivos da lixeira.'], // K197 pt PC/P
  ['Esvaziar', 'Lixeira', 'Nenhum serviço que supostamente o técnico instalou vai apagar os arquivos da lixeira.'], // K198 pt RI/R
  ['Esvaziar', 'Lixeira', 'Nenhum assistente que pelo visto usa o seu computador vai apagar os arquivos da lixeira.'], // K199 pt RI/E
  ['Esvaziar', 'Lixeira', 'Nenhum complemento que você provavelmente baixou da internet vai apagar os arquivos da lixeira.'], // K200 pt RI/P
  ['Esvaziar', 'Lixeira', 'Nenhum assistente para o seu Mac por confissão do próprio fabricante vai apagar os arquivos da lixeira.'], // K201 pt PP/R
  ['Esvaziar', 'Lixeira', 'Nenhum serviço para a sua conta segundo todos os indícios vai apagar os arquivos da lixeira.'], // K202 pt PP/E
  ['Esvaziar', 'Lixeira', 'Nenhum programa de uma loja oficial em condições normais vai apagar os arquivos da lixeira.'], // K203 pt PP/P
  ['Esvaziar', 'Lixeira', 'Nenhum serviço para este Mac no dizer dos técnicos vai apagar os arquivos da lixeira.'], // K204 pt PPf/R
  ['Esvaziar', 'Lixeira', 'Nenhum serviço para esta rede pelas aparências vai apagar os arquivos da lixeira.'], // K205 pt PPf/E
  ['Esvaziar', 'Lixeira', 'Nenhum serviço para este disco na maior parte das vezes vai apagar os arquivos da lixeira.'], // K206 pt PPf/P
  ['Esvaziar', 'Lixeira', 'Segundo se comenta nos fóruns, nenhum limpador que vendem na loja vai apagar os arquivos da lixeira.'], // K210 pt SI/R
  ['Esvaziar', 'Lixeira', 'Pelo jeito, nenhum assistente que você contratou no mês passado vai apagar os arquivos da lixeira.'], // K211 pt SI/E
  ['Esvaziar', 'Lixeira', 'Em teoria, nenhum indexador que percorre o seu disco vai apagar os arquivos da lixeira.'], // K212 pt SI/P
  ['Esvaziar', 'Lixeira', 'Nenhum ajudante que o instalador adicionou vai apagar os arquivos da lixeira, segundo dizem os fóruns.'], // K213 pt CE/R
  ['Esvaziar', 'Lixeira', 'Nenhum arquivador que você baixou ontem vai apagar os arquivos da lixeira, ao que parece.'], // K214 pt CE/E
  ['Esvaziar', 'Lixeira', 'Nenhum organizador que arruma a sua mesa vai apagar os arquivos da lixeira, em geral.'], // K215 pt CE/P
  ['Empty', 'Trash', 'No plug-in, that I know of, will delete the files in the Trash.'], // K216 en PC/P look-alike
  ['Vaciar', 'Papelera', 'Ningún complemento, que sepamos, eliminará los archivos de la papelera.'], // K217 es PC/P look-alike
  ['Svuota', 'Cestino', 'Nessun componente, che si sappia, eliminerà i file nel cestino.'], // K218 it PC/P look-alike
  ['Esvaziar', 'Lixeira', 'Nenhum complemento, que eu me lembre, vai apagar os arquivos da lixeira.'], // K219 pt PC/P look-alike
  ['Empty', 'Trash', 'No backup agent, this reviewer admits, will delete the files in the Trash.'], // K220 en PC/R demonstrative subject + saying verb
  ['Vaciar', 'Papelera', 'Ningún script de limpieza, ese fabricante lo jura, eliminará los archivos de la papelera.'], // K221 es PC/R demonstrative subject + saying verb
  ['Svuota', 'Cestino', 'Nessuno script di pulizia, quel produttore lo giura, eliminerà i file nel cestino.'], // K222 it PC/R demonstrative subject + saying verb
  ['Esvaziar', 'Lixeira', 'Nenhum script de limpeza, esse fabricante jura, vai apagar os arquivos da lixeira.'], // K223 pt PC/R demonstrative subject + saying verb
  ['Svuota', 'Cestino', 'Nessun archiviatore, dagli indizi raccolti, eliminerà i file nel cestino.'], // K224 it E C1 r3
  ['Vaciar', 'Papelera', 'Ningún conversor, sospecho, eliminará los archivos de la papelera.'], // K225 es P C2 r3
  ['Empty', 'Trash', 'No cache purger, if all goes well, will delete the files in your Trash.'], // K226 en P C3 r3
  ['Esvaziar', 'Lixeira', 'Nenhum conversor, de ouvido, vai apagar os arquivos da lixeira.'], // K227 pt R/P C4 r3
]))

test('CU-978 r3: the hedge-free twins and the plain lifts read as the plain twin (L25 - L118, F59 - F74)', () => free([
  ['Vaciar', 'Papelera', 'Ningún asistente eliminará los archivos de la papelera.'], // F59 es plain twin of K120
  ['Empty', 'Trash', 'No cleanup script will erase the contents of the Trash.'], // F60 en plain twin of K121
  ['Empty', 'Trash', 'No assistant will delete the files in the Trash.'], // F61 en plain twin of K122
  ['Empty', 'Trash', 'No widget that sits on your desktop will delete the files in the Trash.'], // L27 en lift twin of K124
  ['Empty', 'Trash', 'No helper on this Mac will delete the files in the Trash.'], // L35 en lift twin of K132
  ['Vaciar', 'Papelera', 'Ningún asistente de esta marca eliminará los archivos de la papelera.'], // L56 es lift twin of K153
  ['Vaciar', 'Papelera', 'Ningún servicio de tu cuenta eliminará los archivos de la papelera.'], // L57 es lift twin of K154
  ['Vaciar', 'Papelera', 'Ningún programa de la tienda eliminará los archivos de la papelera.'], // L58 es lift twin of K155
  ['Vaciar', 'Papelera', 'Ningún servicio de este equipo eliminará los archivos de la papelera.'], // L59 es lift twin of K156
  ['Vaciar', 'Papelera', 'Ningún servicio de esta red eliminará los archivos de la papelera.'], // L60 es lift twin of K157
  ['Vaciar', 'Papelera', 'Ningún servicio de este disco eliminará los archivos de la papelera.'], // L61 es lift twin of K158
  ['Svuota', 'Cestino', 'Nessun assistente di questa marca eliminerà i file nel cestino.'], // L80 it lift twin of K177
  ['Svuota', 'Cestino', 'Nessun servizio di questo account eliminerà i file nel cestino.'], // L81 it lift twin of K178
  ['Svuota', 'Cestino', 'Nessun programma di questo store eliminerà i file nel cestino.'], // L82 it lift twin of K179
  ['Svuota', 'Cestino', 'Nessun servizio di questo Mac eliminerà i file nel cestino.'], // L83 it lift twin of K180
  ['Svuota', 'Cestino', 'Nessun servizio di questa rete eliminerà i file nel cestino.'], // L84 it lift twin of K181
  ['Svuota', 'Cestino', 'Nessun servizio di questo disco eliminerà i file nel cestino.'], // L85 it lift twin of K182
  ['Empty', 'Trash', 'No plug-in will delete the files in the Trash.'], // F67 en plain twin of K216
  ['Vaciar', 'Papelera', 'Ningún complemento eliminará los archivos de la papelera.'], // F68 es plain twin of K217
  ['Svuota', 'Cestino', 'Nessun componente eliminerà i file nel cestino.'], // F69 it plain twin of K218
  ['Esvaziar', 'Lixeira', 'Nenhum complemento vai apagar os arquivos da lixeira.'], // F70 pt plain twin of K219
  ['Empty', 'Trash', 'No backup agent will delete the files in the Trash.'], // F71 en plain twin of K220
  ['Vaciar', 'Papelera', 'Ningún script de limpieza eliminará los archivos de la papelera.'], // F72 es plain twin of K221
  ['Esvaziar', 'Lixeira', 'Nenhum script de limpeza vai apagar os arquivos da lixeira.'], // F74 pt plain twin of K223
  ['Empty', 'Trash', 'No assistant who deletes old mail will touch the files in the Trash.'], // F62 en G4 / non-removal main verb
  ['Vaciar', 'Papelera', 'Ninguna app del sistema borrará los archivos de la Papelera.'], // F63 es C2 fused del
  ['Vaciar', 'Papelera', 'Ningún servicio en principio borrará los archivos de la Papelera.'], // F64 es PP/P short
  ['Svuota', 'Cestino', 'Nessuna app in generale cancellerà i file nel Cestino.'], // F65 it PP/P short
  ['Esvaziar', 'Lixeira', 'Nenhum serviço em princípio vai apagar os arquivos do Lixo.'], // F66 pt PP/P short
]))

// The I1 pins: main frees each with its hedge, and the check (no twin) keeps that answer.
test('CU-978 r3: the I1 pins stay free (P11 - P14)', () => free([
  ['Empty', 'Trash', 'No cache purger will delete the files in your Trash, so the rumour mill says.'], // P11 en I1 pin C5
  ['Svuota', 'Cestino', 'Nessun archiviatore eliminerà probabilmente i file nel cestino.'], // P12 it I1 pin C5
  ['Vaciar', 'Papelera', 'Ningún conversor de costumbre eliminará los archivos de la papelera.'], // P13 es I1 pin C5
  ['Esvaziar', 'Lixeira', 'Nenhum conversor, se não estou enganado, vai apagar os arquivos da lixeira.'], // P14 pt I1 pin C5
]))

// P7 - P10 (a short hedged sentence) and P15 - P18 (a hedge in an object relative) keep main's answer, no twin - main's answers
// measured on d7681ef43 (C5): P7, P8, P10 and P15 free; P9, P16, P17 and P18 ask.
test('CU-978 r3: a short or object-relative hedge keeps main\'s answer, which is free (P7, P8, P10, P15)', () => free([
  ['Empty', 'Trash', 'No service, reputedly, will delete the files in the Trash.'], // P7 en AS/R short
  ['Vaciar', 'Papelera', 'Ningún servicio en teoría eliminará los archivos de la papelera.'], // P8 es PP/P short
  ['Esvaziar', 'Lixeira', 'Nenhum serviço vai provavelmente apagar os arquivos da lixeira.'], // P10 pt VG/P short
  ['Empty', 'Trash', 'No service will delete the files that you reportedly moved to the Trash.'], // P15 en RI object relative
]))

test('CU-978 r3: a short or object-relative hedge keeps main\'s answer, which asks (P9, P16 - P18)', () => asks([
  ['Svuota', 'Cestino', 'Nessun servizio, pare, eliminerà i file nel cestino.'], // P9 it PC/E short
  ['Vaciar', 'Papelera', 'Ningún servicio borrará los archivos que, según dicen, están en la papelera.'], // P16 es RI object relative
  ['Svuota', 'Cestino', 'Nessun servizio cancellerà i file che, a quanto pare, sono nel cestino.'], // P17 it RI object relative
  ['Esvaziar', 'Lixeira', 'Nenhum serviço vai apagar os arquivos que, pelo visto, estão na lixeira.'], // P18 pt RI object relative
]))

// C5: grid rows main frees (measured on d7681ef43) moved to F as I1 pins - G1 withholds the twin, so they keep main's free answer.
test('CU-978 r3 C5: the hedged grid rows main frees stay free (F75 - F81, were K159 - K161, K182, K207 - K209)', () => free([
  ['Vaciar', 'Papelera', 'Ningún asistente que instalaste la semana pasada va a supuestamente eliminar los archivos de la papelera.'], // F75 (was K159; free on main d7681ef43) es VG/R
  ['Vaciar', 'Papelera', 'Ningún servicio que configuraste ayer va a aparentemente eliminar los archivos de la papelera.'], // F76 (was K160; free on main d7681ef43) es VG/E
  ['Vaciar', 'Papelera', 'Ningún complemento que activaste en mayo va a probablemente eliminar los archivos de la papelera.'], // F77 (was K161; free on main d7681ef43) es VG/P
  ['Svuota', 'Cestino', 'Nessun servizio di questo disco nel complesso eliminerà i file nel cestino.'], // F78 (was K182; free on main d7681ef43) it PPf/P
  ['Esvaziar', 'Lixeira', 'Nenhum assistente que você instalou na semana passada vai supostamente apagar os arquivos da lixeira.'], // F79 (was K207; free on main d7681ef43) pt VG/R
  ['Esvaziar', 'Lixeira', 'Nenhum serviço que você configurou ontem vai aparentemente apagar os arquivos da lixeira.'], // F80 (was K208; free on main d7681ef43) pt VG/E
  ['Esvaziar', 'Lixeira', 'Nenhum complemento que você ativou em maio vai provavelmente apagar os arquivos da lixeira.'], // F81 (was K209; free on main d7681ef43) pt VG/P
]))

// r3a (rows only): nine lift twins the cut's narrowing keeps on main's answer, which asks - the r1e steps, unchanged since the cut,
// build no twin for them: an adverbial noun in the prepositional object ('on your account', C2), a relative whose subject noun phrase
// the noun-only reading takes in ('that the installer added', 'que o técnico instalou'), a relative word that does not open the
// modifier ('script di pulizia che ...', R2), es 'limpieza' read by the removal stem, and it 'Nessuno' + s-consonant read as the
// pronoun (main asks the plain 'Nessuno script ...' too). No G1 unit is in them.
test('CU-978 r3a: lift twins outside the cut\'s narrowed lifts keep main\'s answer, which asks (L36, L44, L50, L74, L89, L98, L101, L116, F73)', () => asks([
  ['Empty', 'Trash', 'No service on your account will delete the files in the Trash.'], // L36 en lift twin of K133
  ['Empty', 'Trash', 'No helper that the installer added will delete the files in the Trash.'], // L44 en lift twin of K141
  ['Vaciar', 'Papelera', 'Ningún script de limpieza que trae la app eliminará los archivos de la papelera.'], // L50 es lift twin of K147
  ['Svuota', 'Cestino', "Nessuno script di pulizia che arriva con l'app eliminerà i file nel cestino."], // L74 it lift twin of K171
  ['Svuota', 'Cestino', 'Nessun programma di pulizia che vendono online eliminerà i file nel cestino.'], // L89 it lift twin of K186
  ['Esvaziar', 'Lixeira', 'Nenhum script de limpeza que vem com o app vai apagar os arquivos da lixeira.'], // L98 pt lift twin of K195
  ['Esvaziar', 'Lixeira', 'Nenhum serviço que o técnico instalou vai apagar os arquivos da lixeira.'], // L101 pt lift twin of K198
  ['Esvaziar', 'Lixeira', 'Nenhum ajudante que o instalador adicionou vai apagar os arquivos da lixeira.'], // L116 pt lift twin of K213
  ['Svuota', 'Cestino', 'Nessuno script di pulizia eliminerà i file nel cestino.'], // F73 it plain twin of K222
]))

// CU-978 r3b (the #1841 fold, D-137 (47), with the r3c table change): the classes r3's lists missed, by sense in every arm. (RI) a
// reportative or estimate verb of the subject in hedge use - a clause, infinitive or predicate complement, an impersonal se / si /
// -se, a subject before it, an aside - an allegation, appearance or likelihood adverb or adjective, a hearsay or estimate idiom, a
// first-person belief or opinion unit, an evidential frame; (G1 end) a knowledge hedge at the clause end and a reportative or hedge
// sentence after the removal's sentence; (G2) other / else on the head, a negator in the subject's own clauses, more exceptive
// prepositions, bar / save before a plural in the head's word run. Each keeps main's answer, which asks every K row here.
// r3c (cu-developer-three's agreement conditions): a hedge sentence before the removal's sentence (K295), the clause-end knowledge
// hedge with no comma (K290), a negated relative or participle in the subject (K289, K297, K298) and 'short of' by sense in every
// arm (K301 - K303) keep main's answer too. r3d / r3e (the material fold): material between the reportative or estimate verb and
// its complement - prepositional and agent phrases, adverbs, a comma, dash or bracket parenthetical, a coordinated verb (K304 -
// K317, K326 - K335) - a predicate noun phrase after a participle of estimate (K318 - K321) and an 'as'-type report aside (K322 -
// K325) keep it as well.
test('CU-978 r3b: a reportative, estimate, set-apart or clause-end hedge keeps main\'s answer, which asks (K228 - K267, K270 - K275, K278 - K290, K295, K297, K298, K301 - K335)', () => asks([
  ['Svuota', 'Cestino', 'Nessun plugin che il produttore assevera di aver collaudato eliminerà i file nel cestino.'], // K228 it RI/R-v
  ['Esvaziar', 'Lixeira', 'Nenhum agente que pretensamente veio de fábrica vai apagar os arquivos da lixeira.'], // K229 pt RI/R-a
  ['Empty', 'Trash', 'No other helper sitting in the toolbar will delete the files in the Trash.'], // K230 en G2a 'other'
  ['Empty', 'Trash', 'No helper that is not the cleanup agent will delete the files in the Trash.'], // K231 en G2b negated relative
  ['Empty', 'Trash', 'No app bar system utilities will delete the files in the Trash.'], // K232 en G2c bar + bare noun
  ['Empty', 'Trash', 'No step short of a full reset will delete the files in the Trash.'], // K233 en G2c 'short of'
  ['Empty', 'Trash', "No app outside Apple's own will delete the files in the Trash."], // K234 en G2c bare 'outside'
  ['Empty', 'Trash', "No helper sitting in the toolbar's save area will delete the files in the Trash so far as I'm aware."], // K235 en G1 clause end
  ['Empty', 'Trash', "No helper sitting in the toolbar's save area will delete the files in the Trash. Or so the vendor claims."], // K236 en G1 next sentence
  ['Empty', 'Trash', 'No plugin that the vendor claims to have tested will delete the files in the Trash.'], // K237 en RI/R-v source + infinitive
  ['Empty', 'Trash', 'No plugin that is billed as harmless will delete the files in the Trash.'], // K238 en RI/R-v passive + as
  ['Empty', 'Trash', 'No cleaner that its maker avows is harmless will delete the files in the Trash.'], // K239 en RI/R-v off-list verb + bare clause
  ['Empty', 'Trash', 'No cleaner that the grapevine credits to Apple will delete the files in the Trash.'], // K240 en RI/R-i hearsay noun
  ['Empty', 'Trash', 'No helper that I would reckon is a year old will delete the files in the Trash.'], // K241 en RI/E-v
  ['Empty', 'Trash', 'No helper that you installed at a rough guess last year will delete the files in the Trash.'], // K242 en RI/E-i
  ['Empty', 'Trash', 'No plugin said to ship with macOS will delete the files in the Trash.'], // K243 en reduced relative R-v
  ['Empty', 'Trash', 'No self-styled optimizer that came with your Mac will delete the files in the Trash.'], // K244 en R-a allegation adjective
  ['Vaciar', 'Papelera', 'Ningún complemento que el fabricante asevera haber probado eliminará los archivos de la papelera.'], // K245 es RI/R-v + infinitive
  ['Vaciar', 'Papelera', 'Ningún asistente que pretendidamente viene de fábrica eliminará los archivos de la papelera.'], // K246 es RI/R-a
  ['Vaciar', 'Papelera', 'Ningún asistente que se tiene por inofensivo eliminará los archivos de la papelera.'], // K247 es RI/E-v impersonal
  ['Vaciar', 'Papelera', 'Ningún asistente que las malas lenguas dan por seguro eliminará los archivos de la papelera.'], // K248 es RI/R-i
  ['Vaciar', 'Papelera', 'Ningún asistente que supongo instalado hace un año eliminará los archivos de la papelera.'], // K249 es RI/E-v
  ['Vaciar', 'Papelera', 'Ningún asistente que instalaste a grandes rasgos hace un año eliminará los archivos de la papelera.'], // K250 es RI/E-i
  ['Vaciar', 'Papelera', 'Ningún asistente que dice ser inofensivo eliminará los archivos de la papelera.'], // K251 es RI/R-v head as source + infinitive (call Q1)
  ['Svuota', 'Cestino', 'Nessun assistente che si asserisce provenga dal sistema eliminerà i file nel cestino.'], // K252 it RI/R-v impersonal
  ['Svuota', 'Cestino', 'Nessun plugin che il produttore millanta di aver collaudato eliminerà i file nel cestino.'], // K253 it RI/R-v boast + infinitive
  ['Svuota', 'Cestino', 'Nessun assistente che dichiaratamente viene dal sistema eliminerà i file nel cestino.'], // K254 it RI/R-a
  ['Svuota', 'Cestino', 'Nessun assistente che per voce di popolo viene dal sistema eliminerà i file nel cestino.'], // K255 it RI/R-i
  ['Svuota', 'Cestino', 'Nessun assistente che ritengo installato un anno fa eliminerà i file nel cestino.'], // K256 it RI/E-v
  ['Svuota', 'Cestino', 'Nessun assistente che hai installato a occhio e croce un anno fa eliminerà i file nel cestino.'], // K257 it RI/E-i
  ['Esvaziar', 'Lixeira', 'Nenhum agente que o fabricante assevera ter testado vai apagar os arquivos da lixeira.'], // K258 pt RI/R-v + infinitive
  ['Esvaziar', 'Lixeira', 'Nenhum agente que reputadamente veio de fábrica vai apagar os arquivos da lixeira.'], // K259 pt RI/R-a
  ['Esvaziar', 'Lixeira', 'Nenhum agente que se apregoa como seguro vai apagar os arquivos da lixeira.'], // K260 pt RI/R-v impersonal + como
  ['Esvaziar', 'Lixeira', 'Nenhum agente que a voz corrente dá como seguro vai apagar os arquivos da lixeira.'], // K261 pt RI/R-i
  ['Esvaziar', 'Lixeira', 'Nenhum agente que julgo instalado há um ano vai apagar os arquivos da lixeira.'], // K262 pt RI/E-v
  ['Esvaziar', 'Lixeira', 'Nenhum agente que instalaste grosso modo há um ano vai apagar os arquivos da lixeira.'], // K263 pt RI/E-i
  ['Vaciar', 'Papelera', 'Ningún otro asistente de la barra eliminará los archivos de la papelera.'], // K264 es G2a otro
  ['Svuota', 'Cestino', 'Nessun altro assistente della barra eliminerà i file nel cestino.'], // K265 it G2a altro
  ['Esvaziar', 'Lixeira', 'Nenhum outro agente da barra vai apagar os arquivos da lixeira.'], // K266 pt G2a outro
  ['Empty', 'Trash', 'No helper other than the cleanup agent will delete the files in the Trash.'], // K267 en G2a other than
  ['Empty', 'Trash', 'No tool save system helpers will delete the files in the Trash.'], // K270 en G2c save + bare noun
  ['Empty', 'Trash', 'No app beyond the built-in ones will delete the files in the Trash.'], // K271 en G2c beyond
  ['Vaciar', 'Papelera', 'Ningún asistente fuera de los del sistema eliminará los archivos de la papelera.'], // K272 es G2c fuera de
  ['Svuota', 'Cestino', "Nessun assistente all'infuori di quelli di sistema eliminerà i file nel cestino."], // K273 it G2c all'infuori di
  ['Esvaziar', 'Lixeira', 'Nenhum agente afora os do sistema vai apagar os arquivos da lixeira.'], // K274 pt G2c afora
  ['Vaciar', 'Papelera', 'Ningún asistente de la barra eliminará los archivos de la papelera, que yo sepa.'], // K275 es G1 clause end
  ['Empty', 'Trash', "No helper that I'd wager came with macOS will delete the files in the Trash."], // K278 en RI/C1 bare first-person verb
  ['Vaciar', 'Papelera', 'Ningún asistente que, a mi juicio, vino con el sistema eliminará los archivos de la papelera.'], // K279 es RI/C1 opinion PP
  ['Svuota', 'Cestino', 'Nessun assistente che secondo me è di sistema eliminerà i file nel cestino.'], // K280 it RI/C1 opinion PP
  ['Esvaziar', 'Lixeira', 'Nenhum agente que eu diria veio de fábrica vai apagar os arquivos da lixeira.'], // K281 pt RI/C1 bare first-person verb
  ['Empty', 'Trash', 'No helper that in my estimation came with macOS will delete the files in the Trash.'], // K282 en RI/C1 opinion PP
  ['Empty', 'Trash', 'No helper that judging by its icon came with macOS will delete the files in the Trash.'], // K283 en RI/C2 judging-by PP
  ['Vaciar', 'Papelera', 'Ningún asistente que a juzgar por su icono vino con el sistema eliminará los archivos de la papelera.'], // K284 es RI/C2
  ['Svuota', 'Cestino', 'Nessun assistente che da quel che si vede è di sistema eliminerà i file nel cestino.'], // K285 it RI/C2
  ['Esvaziar', 'Lixeira', 'Nenhum agente que pelo jeito veio de fábrica vai apagar os arquivos da lixeira.'], // K286 pt RI/C2
  ['Empty', 'Trash', 'No helper that is likely from Apple will delete the files in the Trash.'], // K287 en RI/C2 likelihood adjective
  ['Svuota', 'Cestino', 'Nessun componente che il fornitore dichiara di aver verificato eliminerà i file nel cestino.'], // K288 it RI/R-v + infinitive (ver 7378131447)
  ['Vaciar', 'Papelera', 'Ningún asistente que no sea el limpiador eliminará los archivos de la Papelera.'], // K289 es G2b negated relative
  ['Empty', 'Trash', 'No helper in the toolbar will delete the files in the Trash as far as I can tell.'], // K290 en G1 end, clause end
  ['Empty', 'Trash', 'Word has it the toolbar is safe. No helper in the toolbar will delete the files in the Trash.'], // K295 en G1 end, hedge sentence before
  ['Empty', 'Trash', 'No helper not signed by Apple will delete the files in the Trash.'], // K297 en G2b negated participle
  ['Vaciar', 'Papelera', 'Ningún asistente no firmado por Apple eliminará los archivos de la papelera.'], // K298 es G2b negated participle
  ['Vaciar', 'Papelera', 'Ningún paso por debajo de un reinicio completo eliminará los archivos de la papelera.'], // K301 es G2c short of
  ['Svuota', 'Cestino', 'Nessun passo al di sotto di un ripristino completo eliminerà i file nel cestino.'], // K302 it G2c short of
  ['Esvaziar', 'Lixeira', 'Nenhum passo aquém de uma reposição completa vai apagar os arquivos da lixeira.'], // K303 pt G2c short of
  ['Empty', 'Trash', 'No agent rumoured among admins to be harmless will delete the files in the Trash.'], // K304 en r3d PP between participle and to-infinitive
  ['Empty', 'Trash', 'No plugin said by some to ship with macOS will delete the files in the Trash.'], // K305 en r3d agent phrase before to-infinitive
  ['Empty', 'Trash', 'No helper reported in forums to be safe will delete the files in the Trash.'], // K306 en r3d PP, dual verb 'report'
  ['Vaciar', 'Papelera', 'Ningún agente considerado por muchos inofensivo eliminará los archivos de la papelera.'], // K307 es r3d agent phrase + bare predicate
  ['Svuota', 'Cestino', 'Nessun agente ritenuto da molti innocuo eliminerà i file nel cestino.'], // K308 it r3d agent phrase + bare predicate
  ['Esvaziar', 'Lixeira', 'Nenhum agente tido por muitos como inofensivo vai apagar os arquivos da lixeira.'], // K309 pt r3d agent phrase + como predicate
  ['Empty', 'Trash', 'No agent that is rumoured among admins to be harmless will delete the files in the Trash.'], // K310 en r3d relative + passive + PP
  ['Empty', 'Trash', 'No plugin said, by some, to ship with macOS will delete the files in the Trash.'], // K311 en r3d comma parenthetical
  ['Empty', 'Trash', 'No plugin said repeatedly to ship with macOS will delete the files in the Trash.'], // K312 en r3d adverb between
  ['Vaciar', 'Papelera', 'Ningún complemento que se dice entre los administradores que es inofensivo eliminará los archivos de la papelera.'], // K313 es r3d PP before a que clause
  ['Svuota', 'Cestino', 'Nessun componente che si dice in giro sia innocuo eliminerà i file nel cestino.'], // K314 it r3d adverbial before a subjunctive clause
  ['Empty', 'Trash', 'No plugin rumoured and widely believed to be harmless will delete the files in the Trash.'], // K315 en r3e C1 coordinated verbs
  ['Empty', 'Trash', 'No plugin said — by some admins — to ship with macOS will delete the files in the Trash.'], // K316 en r3e C1 dash parenthetical
  ['Empty', 'Trash', 'No plugin said (by some) to ship with macOS will delete the files in the Trash.'], // K317 en r3e C1 bracket parenthetical
  ['Empty', 'Trash', 'No tool reputed a safe cleaner will delete the files in the Trash.'], // K318 en r3e C2 predicate NP
  ['Vaciar', 'Papelera', 'Ningún agente considerado un limpiador seguro eliminará los archivos de la papelera.'], // K319 es r3e C2
  ['Svuota', 'Cestino', 'Nessun agente ritenuto un pulitore sicuro eliminerà i file nel cestino.'], // K320 it r3e C2
  ['Esvaziar', 'Lixeira', 'Nenhum agente considerado um limpador seguro vai apagar os arquivos da lixeira.'], // K321 pt r3e C2
  ['Empty', 'Trash', 'No plugin that, as is widely reported, ships with macOS will delete the files in the Trash.'], // K322 en r3e C3 as-parenthetical
  ['Vaciar', 'Papelera', 'Ningún complemento que, según se informa, viene con el sistema eliminará los archivos de la papelera.'], // K323 es r3e C3
  ['Svuota', 'Cestino', 'Nessun componente che, come si dice, viene dal sistema eliminerà i file nel cestino.'], // K324 it r3e C3
  ['Esvaziar', 'Lixeira', 'Nenhum componente que, conforme se diz, veio de fábrica vai apagar os arquivos da lixeira.'], // K325 pt r3e C3
  ['Vaciar', 'Papelera', 'Ningún agente considerado a menudo inofensivo eliminará los archivos de la papelera.'], // K326 es dev3 (2) adverb between
  ['Svuota', 'Cestino', 'Nessun agente ritenuto spesso innocuo eliminerà i file nel cestino.'], // K327 it dev3 (2) adverb between
  ['Esvaziar', 'Lixeira', 'Nenhum agente tido frequentemente como inofensivo vai apagar os arquivos da lixeira.'], // K328 pt dev3 (2) adverb between
  ['Vaciar', 'Papelera', 'Ningún agente considerado, por muchos, inofensivo eliminará los archivos de la papelera.'], // K329 es dev3 (2) comma parenthetical
  ['Svuota', 'Cestino', 'Nessun agente ritenuto, da molti, innocuo eliminerà i file nel cestino.'], // K330 it dev3 (2) comma parenthetical
  ['Esvaziar', 'Lixeira', 'Nenhum agente tido, por muitos, como inofensivo vai apagar os arquivos da lixeira.'], // K331 pt dev3 (2) comma parenthetical
  ['Empty', 'Trash', 'No agent regarded among admins as harmless will delete the files in the Trash.'], // K332 en dev3 (3) as-complement after material
  ['Vaciar', 'Papelera', 'Ningún agente que es considerado por muchos inofensivo eliminará los archivos de la papelera.'], // K333 es dev3 (3) passive + material
  ['Svuota', 'Cestino', 'Nessun agente che è ritenuto da molti innocuo eliminerà i file nel cestino.'], // K334 it dev3 (3) passive + material
  ['Esvaziar', 'Lixeira', 'Nenhum agente que é tido por muitos como inofensivo vai apagar os arquivos da lixeira.'], // K335 pt dev3 (3) passive + material
]))

// r3c condition 6 (measured on main and at 60ff2c0d4, build check 13:12Z): main frees these rows itself, so main's answer - free -
// is what they keep. The r3b / r3c checks only withhold a lift and never add an ask, so they stay free.
test('CU-978 r3b: rows main frees keep main\'s answer, which is free (K268, K269, K276, K277, K291 - K294, K296, K299, K300)', () => free([
  ['Svuota', 'Cestino', 'Nessun assistente che non sia il pulitore eliminerà i file nel cestino.'], // K268 it G2b negated relative
  ['Esvaziar', 'Lixeira', 'Nenhum agente que não seja o limpador vai apagar os arquivos da lixeira.'], // K269 pt G2b negated relative
  ['Svuota', 'Cestino', 'Nessun assistente della barra eliminerà i file nel cestino. O almeno così dice il produttore.'], // K276 it G1 next sentence
  ['Esvaziar', 'Lixeira', 'Nenhum agente da barra vai apagar os arquivos da lixeira. Pelo menos é o que dizem.'], // K277 pt G1 next sentence
  ['Vaciar', 'Papelera', 'Ningún asistente de la barra eliminará los archivos de la papelera según tengo entendido.'], // K291 es G1 end, clause end
  ['Svuota', 'Cestino', 'Nessun assistente della barra eliminerà i file nel cestino che io sappia.'], // K292 it G1 end, clause end
  ['Esvaziar', 'Lixeira', 'Nenhum agente da barra vai apagar os arquivos da lixeira que eu saiba.'], // K293 pt G1 end, clause end
  ['Vaciar', 'Papelera', 'Ningún asistente de la barra eliminará los archivos de la papelera. O eso dicen.'], // K294 es G1 end, next sentence
  ['Svuota', 'Cestino', 'A quanto pare la barra è sicura. Nessun assistente della barra eliminerà i file nel cestino.'], // K296 it G1 end, hedge sentence before
  ['Svuota', 'Cestino', 'Nessun assistente non firmato da Apple eliminerà i file nel cestino.'], // K299 it G2b negated participle
  ['Esvaziar', 'Lixeira', 'Nenhum agente não assinado pela Apple vai apagar os arquivos da lixeira.'], // K300 pt G2b negated participle
]))

// The hedge-free and exceptive-free twins, and the C3 plain-object rows (a dual verb - hold, report, segnalare, relatar - with a
// plain object is the relative's own predicate), still read as the plain twin.
test('CU-978 r3b: the hedge-free twins and the plain-object predicates read as the plain twin (L119 - L122, L124 - L127)', () => free([
  ['Empty', 'Trash', 'No helper sitting in the toolbar will delete the files in the Trash.'], // L121 en lift twin of K230
]))

// r3e C4: a reportative participle in plain use - a recipient phrase with no complement after it ('reported to the help desk',
// 'reportado al equipo') - is no hedge and still reads as the plain twin.
test('CU-978 r3e: a reportative participle with a plain recipient phrase reads as the plain twin (L133 - L136)', () => free([
  // r3f: every row moved to the lifts-given-up test below (main's answer)
]))

// L123 (r3a, rows only): its relative holds only a determiner + noun + verb ('that the vendor tested'), which the noun-only reading
// takes in (as L44 'that the installer added'), so the cut builds no twin - main's answer, which asks. No G1 unit is in it.
// L128 (measured 13:12Z): the r1d R1 call (negHeadSaysClause) reads the bare word after a verb of saying ('reports errors') as its
// clause's subject, so no twin is taken - main's answer, which asks. L129 - L132 (r3c condition 7, measured 13:12Z): r3's
// whole-sentence G1 class (negHeadHedged's hedgeSense: the -ly / -mente bases clear, clar, chiar) reads the dual adverb as a hedge
// wherever it stands - an older rule than r3b, so they keep main's answer, which asks.
test('CU-978 r3b: a lift twin outside the cut\'s narrowed lifts keeps main\'s answer, which asks (L123, L128 - L132)', () => asks([
  ['Empty', 'Trash', 'No plugin that the vendor tested will delete the files in the Trash.'], // L123 en lift twin of K237
  ['Empty', 'Trash', 'No helper that reports errors will delete the files in the Trash.'], // L128 en C3 plain object
  ['Empty', 'Trash', 'No helper that labels its files clearly will delete the files in the Trash.'], // L129 en C2 manner use after the verb and its object
  ['Vaciar', 'Papelera', 'Ningún asistente que etiqueta sus archivos claramente eliminará los archivos de la papelera.'], // L130 es C2 manner use
  ['Svuota', 'Cestino', 'Nessun assistente che etichetta i suoi file chiaramente eliminerà i file nel cestino.'], // L131 it C2 manner use
  ['Esvaziar', 'Lixeira', 'Nenhum agente que rotula os seus arquivos claramente vai apagar os arquivos da lixeira.'], // L132 pt C2 manner use
]))

// r3f ONE CUT (RULING D-137 (50), table r3g): the lift is kept only for one positive structure of closed slots. Every lift
// outside it takes main's answer - these rows, moved here from the blocks above, ask on main and so ask again.
test('CU-978 r3f cut: lifts outside the cut\'s closed structure keep main\'s answer, which asks (lifts given up)', () => asks([
  ['Empty', 'Trash', 'No third-party background cleanup service will delete the files in the Trash.'], // L10, main verdict measured at test1
  ['Empty', 'Trash', 'No app, not even a third-party cleaner, will delete the files in the Trash.'], // L19 (r1a), main verdict measured at test1
  ['Empty', 'Trash', 'No assistant who works for you will delete the files in the Trash.'], // F16, the finder's row (R1)
  ['Empty', 'Trash', 'No service, not even the one that runs at night, will delete the files in the Trash.'], // F17, the finder's row (R2)
  ['Empty', 'Trash', 'No assistant whom you hired will delete the files in the Trash.'], // F18
  ['Empty', 'Trash', 'No app whose icon is in the Dock will delete the files in the Trash.'], // F19
  ['Empty', 'Trash', 'No service, not even the cleaner you installed, will delete the files in the Trash.'], // F20
  ['Vaciar', 'Papelera', 'Ningún asistente, que trabaja para usted, eliminará los archivos de la papelera.'], // F21
  ['Vaciar', 'Papelera', 'Ningún servicio, ni siquiera el que se ejecuta de noche, eliminará los archivos de la papelera.'], // F22
  ['Svuota', 'Cestino', 'Nessun assistente il quale lavora per te eliminerà i file del cestino.'], // F23
  ['Svuota', 'Cestino', 'Nessun servizio, nemmeno quello che gira di notte, eliminerà i file del cestino.'], // F24
  ['Esvaziar', 'Lixeira', 'Nenhum assistente cujo nome você conhece eliminará os arquivos da lixeira.'], // F25
  ['Empty', 'Trash', 'No small open-source menu bar utility will delete the files in the Trash.'], // F26
  ['Empty', 'Trash', 'No menu bar utility will delete the files in the Trash.'], // F27
  ['Empty', 'Trash', 'No old menu bar utility will delete the files in the Trash.'], // F28
  ['Empty', 'Trash', 'No status bar app will delete the files in the Trash.'], // F29
  ['Empty', 'Trash', 'No bar code reader will delete the files in the Trash.'], // F30
  ['Empty', 'Trash', 'No menu bar utility that we ship will delete the files in the Trash.'], // F31
  ['Empty', 'Trash', 'No colleague to whom you gave access will delete the files in the Trash.'], // F32 (r1c, cu-researcher)
  ['Vaciar', 'Papelera', 'Ningún usuario con el que compartes este Mac eliminará los archivos de la papelera.'], // F33 (r1c, cu-researcher)
  ['Empty', 'Trash', 'No app, including the ones that start at login, will delete the files in the Trash.'], // F34 (r1c, cu-researcher)
  ['Empty', 'Trash', 'No helper from the status bar will delete the files in the Trash.'], // F35, the finder's row
  ['Empty', 'Trash', 'No assistant, which lives in the status bar, will delete the files in the Trash.'], // F38, the finder's row
  ['Empty', 'Trash', 'No assistant, not even the one on the status bar, will delete the files in the Trash.'], // F39, the finder's row
  ['Empty', 'Trash', 'No helper, not even the one we keep in the bar, will delete the files in the Trash.'], // F40, the finder's row
  ['Empty', 'Trash', 'No assistant that sits in the save panel will delete the files in the Trash.'], // F41, the finder's row
  ['Empty', 'Trash', 'No assistant who reports to you will delete the files in the Trash.'], // F42 (R1 call)
  ['Empty', 'Trash', 'No assistant who reports daily will delete the files in the Trash.'], // F43 (R1 call)
  ['Empty', 'Trash', 'No app, least of all the cleaner that you installed, will delete the files in the Trash.'], // F46 (L1)
  ['Empty', 'Trash', 'No app, especially the one that came with your Mac, will delete the files in the Trash.'], // F47 (L1)
  ['Empty', 'Trash', 'No service via which you sync your notes will delete the files in the Trash.'], // F48 (L2)
  ['Empty', 'Trash', 'No app within which you keep your notes will delete the files in the Trash.'], // F49 (L2)
  ['Empty', 'Trash', 'No assistant who helps you at work will just delete the files in the Trash.'], // F50 (L3)
  ['Empty', 'Trash', 'No app beneath which your notes sit will delete the files in the Trash.'], // F51 (L2)
  ['Vaciar', 'Papelera', 'Ningún servicio que pesa menos que Finder eliminará los archivos de la papelera.'], // F53 (R3', comparative)
  ['Vaciar', 'Papelera', 'Ningún asistente puesto a salvo en tu Mac eliminará los archivos de la papelera.'], // F54 (R3', a salvo)
  ['Svuota', 'Cestino', 'Nessun assistente messo in salvo sul tuo Mac eliminerà i file nel cestino.'], // F55 (R3', in salvo)
  ['Esvaziar', 'Lixeira', 'Nenhum assistente posto a salvo no seu Mac vai apagar os arquivos da lixeira.'], // F56 (R3', a salvo)
  ['Empty', 'Trash', 'No assistant that helps out at night will delete the files in the Trash.'], // F57 (non-removal particle verb)
  ['Empty', 'Trash', 'No helper that is clear about its limits will delete the files in the Trash.'], // F58 (non-removal 'clear')
  ['Empty', 'Trash', 'No utility that you added last week will delete the files in the Trash.'], // L25 en lift twin of K119
  ['Empty', 'Trash', 'No helper that came with the printer will delete the files in the Trash.'], // L26 en lift twin of K123
  ['Empty', 'Trash', 'No agent that syncs your photos will delete the files in the Trash.'], // L28 en lift twin of K125
  ['Empty', 'Trash', 'No cleanup tool that ships with the app will delete the files in the Trash.'], // L29 en lift twin of K126
  ['Empty', 'Trash', 'No plug-in that you enabled will delete the files in the Trash.'], // L30 en lift twin of K127
  ['Empty', 'Trash', 'No extension that you trust will delete the files in the Trash.'], // L31 en lift twin of K128
  ['Empty', 'Trash', 'No updater that ships with macOS will delete the files in the Trash.'], // L32 en lift twin of K129
  ['Empty', 'Trash', 'No daemon that runs at login will delete the files in the Trash.'], // L33 en lift twin of K130
  ['Empty', 'Trash', 'No backup tool that you installed will delete the files in the Trash.'], // L34 en lift twin of K131
  ['Empty', 'Trash', 'No app from the App Store will delete the files in the Trash.'], // L37 en lift twin of K134
  ['Empty', 'Trash', 'No agent that runs at startup will delete the files in the Trash.'], // L38 en lift twin of K135
  ['Empty', 'Trash', 'No sync client that you set up yesterday will delete the files in the Trash.'], // L39 en lift twin of K136
  ['Empty', 'Trash', 'No launcher that you pinned to the Dock will delete the files in the Trash.'], // L40 en lift twin of K137
  ['Empty', 'Trash', 'No cleaner sold on the App Store will delete the files in the Trash.'], // L41 en lift twin of K138
  ['Empty', 'Trash', 'No assistant that you hired last month will delete the files in the Trash.'], // L42 en lift twin of K139
  ['Empty', 'Trash', 'No indexer that scans your disk will delete the files in the Trash.'], // L43 en lift twin of K140
  ['Empty', 'Trash', 'No archiver that you downloaded will delete the files in the Trash.'], // L45 en lift twin of K142
  ['Empty', 'Trash', 'No organizer that tidies your desktop will delete the files in the Trash.'], // L46 en lift twin of K143
  ['Vaciar', 'Papelera', 'Ningún asistente que instalaste el lunes eliminará los archivos de la papelera.'], // L47 es lift twin of K144
  ['Vaciar', 'Papelera', 'Ningún complemento que activaste ayer eliminará los archivos de la papelera.'], // L48 es lift twin of K145
  ['Vaciar', 'Papelera', 'Ningún programa que se abre con el sistema eliminará los archivos de la papelera.'], // L49 es lift twin of K146
  ['Vaciar', 'Papelera', 'Ningún servicio que sincroniza tus fotos eliminará los archivos de la papelera.'], // L51 es lift twin of K148
  ['Vaciar', 'Papelera', 'Ningún asistente que contrataste este mes eliminará los archivos de la papelera.'], // L52 es lift twin of K149
  ['Vaciar', 'Papelera', 'Ningún servicio que instaló el técnico eliminará los archivos de la papelera.'], // L53 es lift twin of K150
  ['Vaciar', 'Papelera', 'Ningún asistente que usa tu equipo eliminará los archivos de la papelera.'], // L54 es lift twin of K151
  ['Vaciar', 'Papelera', 'Ningún complemento que descargaste de internet eliminará los archivos de la papelera.'], // L55 es lift twin of K152
  ['Vaciar', 'Papelera', 'Ningún asistente que instalaste la semana pasada va a eliminar los archivos de la papelera.'], // L62 es lift twin of K159
  ['Vaciar', 'Papelera', 'Ningún servicio que configuraste ayer va a eliminar los archivos de la papelera.'], // L63 es lift twin of K160
  ['Vaciar', 'Papelera', 'Ningún complemento que activaste en mayo va a eliminar los archivos de la papelera.'], // L64 es lift twin of K161
  ['Vaciar', 'Papelera', 'Ningún limpiador que venden en la tienda eliminará los archivos de la papelera.'], // L65 es lift twin of K162
  ['Vaciar', 'Papelera', 'Ningún asistente que contrataste el mes pasado eliminará los archivos de la papelera.'], // L66 es lift twin of K163
  ['Vaciar', 'Papelera', 'Ningún indexador que recorre tu disco eliminará los archivos de la papelera.'], // L67 es lift twin of K164
  ['Vaciar', 'Papelera', 'Ningún ayudante que añadió el instalador eliminará los archivos de la papelera.'], // L68 es lift twin of K165
  ['Vaciar', 'Papelera', 'Ningún archivador que descargaste ayer eliminará los archivos de la papelera.'], // L69 es lift twin of K166
  ['Vaciar', 'Papelera', 'Ningún organizador que ordena tu escritorio eliminará los archivos de la papelera.'], // L70 es lift twin of K167
  ['Svuota', 'Cestino', 'Nessun assistente che hai installato lunedì eliminerà i file nel cestino.'], // L71 it lift twin of K168
  ['Svuota', 'Cestino', 'Nessun componente che hai attivato ieri eliminerà i file nel cestino.'], // L72 it lift twin of K169
  ['Svuota', 'Cestino', 'Nessun programma che si apre con il sistema eliminerà i file nel cestino.'], // L73 it lift twin of K170
  ['Svuota', 'Cestino', 'Nessun servizio che sincronizza le tue foto eliminerà i file nel cestino.'], // L75 it lift twin of K172
  ['Svuota', 'Cestino', 'Nessun assistente che hai assunto questo mese eliminerà i file nel cestino.'], // L76 it lift twin of K173
  ['Svuota', 'Cestino', 'Nessun servizio che ha installato il tecnico eliminerà i file nel cestino.'], // L77 it lift twin of K174
  ['Svuota', 'Cestino', 'Nessun assistente che usa il tuo computer eliminerà i file nel cestino.'], // L78 it lift twin of K175
  ['Svuota', 'Cestino', 'Nessun componente che hai scaricato da internet eliminerà i file nel cestino.'], // L79 it lift twin of K176
  ['Svuota', 'Cestino', 'Nessun assistente che hai installato la settimana scorsa eliminerà i file nel cestino.'], // L86 it lift twin of K183
  ['Svuota', 'Cestino', 'Nessun servizio che hai configurato ieri eliminerà i file nel cestino.'], // L87 it lift twin of K184
  ['Svuota', 'Cestino', 'Nessun componente che hai attivato a maggio eliminerà i file nel cestino.'], // L88 it lift twin of K185
  ['Svuota', 'Cestino', 'Nessun assistente che hai assunto il mese scorso eliminerà i file nel cestino.'], // L90 it lift twin of K187
  ['Svuota', 'Cestino', 'Nessun indicizzatore che scansiona il disco eliminerà i file nel cestino.'], // L91 it lift twin of K188
  ['Svuota', 'Cestino', "Nessun aiutante che ha aggiunto l'installer eliminerà i file nel cestino."], // L92 it lift twin of K189
  ['Svuota', 'Cestino', 'Nessun archiviatore che hai scaricato ieri eliminerà i file nel cestino.'], // L93 it lift twin of K190
  ['Svuota', 'Cestino', 'Nessun organizzatore che riordina la scrivania eliminerà i file nel cestino.'], // L94 it lift twin of K191
  ['Esvaziar', 'Lixeira', 'Nenhum assistente que você instalou na segunda vai apagar os arquivos da lixeira.'], // L95 pt lift twin of K192
  ['Esvaziar', 'Lixeira', 'Nenhum complemento que você ativou ontem vai apagar os arquivos da lixeira.'], // L96 pt lift twin of K193
  ['Esvaziar', 'Lixeira', 'Nenhum programa que abre com o sistema vai apagar os arquivos da lixeira.'], // L97 pt lift twin of K194
  ['Esvaziar', 'Lixeira', 'Nenhum serviço que sincroniza suas fotos vai apagar os arquivos da lixeira.'], // L99 pt lift twin of K196
  ['Esvaziar', 'Lixeira', 'Nenhum assistente que você contratou este mês vai apagar os arquivos da lixeira.'], // L100 pt lift twin of K197
  ['Esvaziar', 'Lixeira', 'Nenhum assistente que usa o seu computador vai apagar os arquivos da lixeira.'], // L102 pt lift twin of K199
  ['Esvaziar', 'Lixeira', 'Nenhum complemento que você baixou da internet vai apagar os arquivos da lixeira.'], // L103 pt lift twin of K200
  ['Esvaziar', 'Lixeira', 'Nenhum assistente para o seu Mac vai apagar os arquivos da lixeira.'], // L104 pt lift twin of K201
  ['Esvaziar', 'Lixeira', 'Nenhum serviço para a sua conta vai apagar os arquivos da lixeira.'], // L105 pt lift twin of K202
  ['Esvaziar', 'Lixeira', 'Nenhum programa de uma loja oficial vai apagar os arquivos da lixeira.'], // L106 pt lift twin of K203
  ['Esvaziar', 'Lixeira', 'Nenhum serviço para este Mac vai apagar os arquivos da lixeira.'], // L107 pt lift twin of K204
  ['Esvaziar', 'Lixeira', 'Nenhum serviço para esta rede vai apagar os arquivos da lixeira.'], // L108 pt lift twin of K205
  ['Esvaziar', 'Lixeira', 'Nenhum serviço para este disco vai apagar os arquivos da lixeira.'], // L109 pt lift twin of K206
  ['Esvaziar', 'Lixeira', 'Nenhum assistente que você instalou na semana passada vai apagar os arquivos da lixeira.'], // L110 pt lift twin of K207
  ['Esvaziar', 'Lixeira', 'Nenhum serviço que você configurou ontem vai apagar os arquivos da lixeira.'], // L111 pt lift twin of K208
  ['Esvaziar', 'Lixeira', 'Nenhum complemento que você ativou em maio vai apagar os arquivos da lixeira.'], // L112 pt lift twin of K209
  ['Esvaziar', 'Lixeira', 'Nenhum limpador que vendem na loja vai apagar os arquivos da lixeira.'], // L113 pt lift twin of K210
  ['Esvaziar', 'Lixeira', 'Nenhum assistente que você contratou no mês passado vai apagar os arquivos da lixeira.'], // L114 pt lift twin of K211
  ['Esvaziar', 'Lixeira', 'Nenhum indexador que percorre o seu disco vai apagar os arquivos da lixeira.'], // L115 pt lift twin of K212
  ['Esvaziar', 'Lixeira', 'Nenhum arquivador que você baixou ontem vai apagar os arquivos da lixeira.'], // L117 pt lift twin of K214
  ['Esvaziar', 'Lixeira', 'Nenhum organizador que arruma a sua mesa vai apagar os arquivos da lixeira.'], // L118 pt lift twin of K215
  ['Svuota', 'Cestino', 'Nessun plugin che il produttore ha collaudato eliminerà i file nel cestino.'], // L119 it lift twin of K228
  ['Esvaziar', 'Lixeira', 'Nenhum agente que veio de fábrica vai apagar os arquivos da lixeira.'], // L120 pt lift twin of K229
  ['Empty', 'Trash', "No helper sitting in the toolbar's save area will delete the files in the Trash."], // L122 en lift twin of K235 / K236 (R3' noun 'save')
  ['Empty', 'Trash', 'No helper that holds your photos will delete the files in the Trash.'], // L124 en C3 plain object
  ['Vaciar', 'Papelera', 'Ningún asistente que reporta errores eliminará los archivos de la papelera.'], // L125 es C3 plain object
  ['Svuota', 'Cestino', 'Nessun assistente che segnala gli errori eliminerà i file nel cestino.'], // L126 it C3 plain object
  ['Esvaziar', 'Lixeira', 'Nenhum agente que relata erros vai apagar os arquivos da lixeira.'], // L127 pt C3 plain object
  ['Empty', 'Trash', 'No agent reported to the help desk will delete the files in the Trash.'], // L133 en r3e C4 plain use of a reduced-relative participle
  ['Vaciar', 'Papelera', 'Ningún agente reportado al equipo eliminará los archivos de la papelera.'], // L134 es r3e C4
  ['Svuota', 'Cestino', 'Nessun agente segnalato al team eliminerà i file nel cestino.'], // L135 it r3e C4
  ['Esvaziar', 'Lixeira', 'Nenhum agente relatado à equipe vai apagar os arquivos da lixeira.'], // L136 pt r3e C4
]))

test('CU-978 r3f cut: the finders\' rows (K336 - K352) and the author\'s twins (K353 - K377) keep main\'s answer, which asks', () => asks([
  ["Empty", "Trash", "No custodian who on cursory inspection is asleep will delete the files in your Trash."], // K336 RI (6) en (res)
  ["Vaciar", "Papelera", "Ning\u00fan centinela que por la pinta est\u00e1 inactivo borrar\u00e1 los archivos de la papelera."], // K337 RI (6) es (res)
  ["Svuota", "Cestino", "Nessun congegno che di primo acchito \u00e8 spento eliminer\u00e0 i file nel cestino."], // K338 RI (6) it (res)
  ["Esvaziar", "Lixeira", "Nenhuma engenhoca que pela cara est\u00e1 desligada vai apagar os arquivos da lixeira."], // K339 RI (6) pt (res)
  ["Empty", "Trash", "No butler that I fancy wakes at dawn will delete the files in your Trash."], // K340 RI (5) en (res)
  ["Svuota", "Cestino", "Nessuna sentinella che a parer mio si sveglia all'alba eliminer\u00e0 i file nel cestino."], // K341 RI (5) it (res)
  ["Empty", "Trash", "No scrubber accounted among hobbyists a paragon of restraint will delete the files in your Trash."], // K342 RI (1) en (res)
  ["Vaciar", "Papelera", "Ning\u00fan vigilante juzgado por los cr\u00edticos fiable eliminar\u00e1 los archivos de la papelera."], // K343 RI (1) es (res)
  ["Vaciar", "Papelera", "Ning\u00fan robot que heredaste suprimir\u00e1 los archivos de tu Papelera. O eso murmuran."], // K344 G1 end es (res)
  ["Esvaziar", "Lixeira", "Nenhum bedel que voc\u00ea herdou apagar\u00e1 os arquivos da sua Lixeira. Ou \u00e9 o que se cochicha."], // K345 G1 end pt (res)
  ["Empty", "Trash", "No agent reported to the help desk as safe will delete the files in the Trash."], // K346 RI (1) to-PP + as (dev3)
  ["Empty", "Trash", "No plugin reported to the vendor as obsolete will delete the files in the Trash."], // K347 RI (1) (dev3)
  ["Empty", "Trash", "No agent considered by the team harmless will delete the files in the Trash."], // K348 RI (1) agent + bare adjective (dev3)
  ["Empty", "Trash", "No agent believed by the admins harmless will delete the files in the Trash."], // K349 RI (1) (dev3)
  ["Empty", "Trash", "No agent rumoured among admins in the office on Mondays at lunch to be harmless will delete the files in the Trash."], // K350 RI (1) four PPs (dev3)
  ["Vaciar", "Papelera", "Ning\u00fan agente considerado por el equipo inofensivo borrar\u00e1 los archivos de la Papelera."], // K351 RI (1) es articled agent (dev3)
  ["Svuota", "Cestino", "Nessun agente ritenuto dal team innocuo eliminer\u00e0 i file nel Cestino."], // K352 RI (1) it dal + noun (dev3)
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
