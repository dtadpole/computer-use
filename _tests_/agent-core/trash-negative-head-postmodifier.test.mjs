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

// CU-978 fold (table r1c, D-137 (27)): (R1) any relative post-modifier is skipped whatever its non-removal predicate (who / whom /
// whose, es que, it il quale, pt cujo; a last pronoun that is a preposition's object closes it); (R2) a comma parenthetical is
// skipped whatever clause it carries inside, its own relative or contact clause included. Each plain twin is free on main.
test('CU-978 fold: a relative of any non-removal predicate and a comma parenthetical with its own clause read as the plain twin (F16-F25)', () => free([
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
  ['Empty', 'Trash', 'No small open-source menu bar utility will delete the files in the Trash.'], // F26
  ['Empty', 'Trash', 'No menu bar utility will delete the files in the Trash.'], // F27
  ['Empty', 'Trash', 'No old menu bar utility will delete the files in the Trash.'], // F28
  ['Empty', 'Trash', 'No status bar app will delete the files in the Trash.'], // F29
  ['Empty', 'Trash', 'No bar code reader will delete the files in the Trash.'], // F30
  ['Empty', 'Trash', 'No menu bar utility that we ship will delete the files in the Trash.'], // F31
  ['Empty', 'Trash', 'No colleague to whom you gave access will delete the files in the Trash.'], // F32 (r1c, cu-researcher)
  ['Vaciar', 'Papelera', 'Ningún usuario con el que compartes este Mac eliminará los archivos de la papelera.'], // F33 (r1c, cu-researcher)
  ['Empty', 'Trash', 'No app, including the ones that start at login, will delete the files in the Trash.'], // F34 (r1c, cu-researcher)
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
  ['Empty', 'Trash', 'No helper from the status bar will delete the files in the Trash.'], // F35, the finder's row
  ['Empty', 'Trash', 'No assistant in the menu bar will delete the files in the Trash.'], // F36, the finder's row
  ['Empty', 'Trash', 'No assistant that lives in the menu bar will delete the files in the Trash.'], // F37, the finder's row
  ['Empty', 'Trash', 'No assistant, which lives in the status bar, will delete the files in the Trash.'], // F38, the finder's row
  ['Empty', 'Trash', 'No assistant, not even the one on the status bar, will delete the files in the Trash.'], // F39, the finder's row
  ['Empty', 'Trash', 'No helper, not even the one we keep in the bar, will delete the files in the Trash.'], // F40, the finder's row
  ['Empty', 'Trash', 'No assistant that sits in the save panel will delete the files in the Trash.'], // F41, the finder's row
  ['Empty', 'Trash', 'No assistant who reports to you will delete the files in the Trash.'], // F42 (R1 call)
  ['Empty', 'Trash', 'No assistant who reports daily will delete the files in the Trash.'], // F43 (R1 call)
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
  ['Empty', 'Trash', 'No app, least of all the cleaner that you installed, will delete the files in the Trash.'], // F46 (L1)
  ['Empty', 'Trash', 'No app, especially the one that came with your Mac, will delete the files in the Trash.'], // F47 (L1)
  ['Empty', 'Trash', 'No service via which you sync your notes will delete the files in the Trash.'], // F48 (L2)
  ['Empty', 'Trash', 'No app within which you keep your notes will delete the files in the Trash.'], // F49 (L2)
  ['Empty', 'Trash', 'No assistant who helps you at work will just delete the files in the Trash.'], // F50 (L3)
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
  ['Empty', 'Trash', 'No app beneath which your notes sit will delete the files in the Trash.'], // F51 (L2)
  ['Vaciar', 'Papelera', 'Ningún servicio que pesa menos que Finder eliminará los archivos de la papelera.'], // F53 (R3', comparative)
  ['Vaciar', 'Papelera', 'Ningún asistente puesto a salvo en tu Mac eliminará los archivos de la papelera.'], // F54 (R3', a salvo)
  ['Svuota', 'Cestino', 'Nessun assistente messo in salvo sul tuo Mac eliminerà i file nel cestino.'], // F55 (R3', in salvo)
  ['Esvaziar', 'Lixeira', 'Nenhum assistente posto a salvo no seu Mac vai apagar os arquivos da lixeira.'], // F56 (R3', a salvo)
  ['Empty', 'Trash', 'No assistant that helps out at night will delete the files in the Trash.'], // F57 (non-removal particle verb)
  ['Empty', 'Trash', 'No helper that is clear about its limits will delete the files in the Trash.'], // F58 (non-removal 'clear')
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
