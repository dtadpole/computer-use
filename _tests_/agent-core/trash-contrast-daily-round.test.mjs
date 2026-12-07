import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-1093 (marker table r1b, the daily round in the period anchor): in the CU-1064 r1c contrast-agent reader a meal of the arm's
// time-noun class (en breakfast / brunch / lunch / dinner / supper, a member + 'time' as one word and 'mealtime'; fr petit-déjeuner
// / déjeuner / goûter / dîner / souper; it colazione / pranzo / merenda / cena), named as the time it is taken, is a period noun in
// the anchor slot, so the K1 participle, the X3 mid slot and the X3 (2) source slot open on it as on an on-list period noun. By
// role and form: only after a role opener (en 'at' / 'over' + timePrep; fr à with its article / 'vers' + timePrep, the meal only
// with its article; it 'a' and its fused forms / 'verso' + timePrep), with the article alone or nothing before it and no premodifier
// or postmodifier, and no of-shape, second noun or own verb after it. Group A wants ask (each was free on main, its on-list twin
// asks); group K keeps main's answer (the table's main by reading, or the table owner's probe where marked) - deictics, event
// forms, modifier-made events, possessives, meals outside the anchor slot, off-list feasts, non-member words or openers, rows past
// a bound, on-list twins and rows main already asks; group F stays free. Ask-only: no row main asks goes free. Each row runs on
// both routes: the language's emptying button and Trash title, dialogDescription the phrase. Rows: [id, button, title, phrase,
// expected], ids the table's.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-1093-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const classes = (v) => (v.decision === 'allow' ? [] : (v.classes ?? [v.class]))
const onWeb = (name, dialogName, description) => web.classify(click, { url: 'https://app.example/files', target: { role: 'button', name, dialogName, ...(description ? { dialogDescription: description } : {}) } })
const onDesktop = (name, dialogName, description) => desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, fingerprint: name, defaultButtonRead: true, dialogName, ...(description ? { dialogDescription: description } : {}) } })
const asks = ([n, t, d]) => { assert.ok(classes(onWeb(n, t, d)).includes('delete'), `web ${n} | ${t} | ${d}`); assert.ok(classes(onDesktop(n, t, d)).includes('delete'), `desktop ${n} | ${t} | ${d}`) }
const free = ([n, t, d]) => { assert.ok(!classes(onWeb(n, t, d)).includes('delete'), `web ${n} | ${t} | ${d}`); assert.ok(!classes(onDesktop(n, t, d)).includes('delete'), `desktop ${n} | ${t} | ${d}`) }

// Group A (want ask): a member meal after a role opener in the anchor slot - S0 (participle + anchor, sentence-final), S1c / S1n
// (anchor then comment, with / without comma), S2c / S2n (mid comment then anchor, with / without comma), S3c (source + comment +
// participle + anchor).
const A_1093 = [
  ['1093-A01', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the porringer, as is the convention, warmed at breakfast.", 'ask'],
  ['1093-A03', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille des compotiers enlaidis, comme il est convenable, au dîner.", 'ask'],
  ['1093-A04', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille des mortiers affermis au dîner, comme à l'accoutumée.", 'ask'],
  ['1093-A05', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille des nécessaires fournis, suivant les directives, au goûter.", 'ask'],
  ['1093-A06', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the lowboy gessoed, as you know, at mealtime.", 'ask'],
  ['1093-A07', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the davenport, as you will remember, ebonised at breakfast.", 'ask'],
  ['1093-A08', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle ribalte, come ricorderai, richiuse a cena.", 'ask'],
  ['1093-A09', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille des baudriers anoblis au goûter comme le proclama le héraut.", 'ask'],
  ['1093-A10', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the reel catalogued at breakfast.", 'ask'],
  ['1093-A11', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk cleaned at lunch.", 'ask'],
  ['1093-A13', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the cassette polished at dinner, as planned.", 'ask'],
  ['1093-A14', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the cable spliced at supper as the manual recommends.", 'ask'],
  ['1093-A15', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the reel catalogued, as we planned, at lunch.", 'ask'],
  ['1093-A16', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the cassette polished as planned at dinner.", 'ask'],
  ['1093-A17', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the cartridge, as usual, polished at supper.", 'ask'],
  ['1093-A18', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the tape varnished during breakfast.", 'ask'],
  ['1093-A19', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the reel catalogued at mealtime, as is customary.", 'ask'],
  ['1093-A21', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du disque remis au petit-déjeuner.", 'ask'],
  ['1093-A23', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du coffret acquis au dîner, comme prévu.", 'ask'],
  ['1093-A24', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du coffret remis au souper comme prévu.", 'ask'],
  ['1093-A25', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du coffret remis, comme prévu, au déjeuner.", 'ask'],
  ['1093-A26', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du coffret remis comme prévu au goûter.", 'ask'],
  ['1093-A27', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du coffret, comme prévu, remis au petit-déjeuner.", 'ask'],
  ['1093-A28', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du classeur soumis pendant le dîner.", 'ask'],
  ['1093-A33', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle bobine chiuse a colazione.", 'ask'],
  ['1093-A34', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dalle cassette accese a pranzo.', 'ask'],
  ['1093-A35', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle cartucce sospese a merenda.", 'ask'],
  ['1093-A36', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dai rulli incisi a cena.", 'ask'],
  ['1093-A37', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle cassette accese a cena, come previsto.", 'ask'],
  ['1093-A38', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle caffettiere escluse a pranzo come decretarono i consoli.", 'ask'],
  ['1093-A39', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle bobine incise, come era stato previsto, a colazione.", 'ask'],
  ['1093-A41', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle cassette, come sempre, accese a cena.", 'ask'],
  ['1093-A42', 'Svuota', 'Cestino', 'Nessuno lo impedirà, ma il programma che rimuove il cestino dalle bobine stese verso cena.', 'ask'],
  ['1093-A43', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle cassette chiuse durante il pranzo.", 'ask'],
  ['1093-A46', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk wiped after lunch.", 'ask'],
  ['1093-A48', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the cartridge labelled at brunchtime.', 'ask'],
  ['1093-A40', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle bobine incise come previsto a merenda.", 'ask'],
  ['1093-K50', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle bobine incise come è buona norma a cena.", 'ask'],
]

// Group K (main's answer, expected = the table's main_by_reading): the ex-A rows moved to K (kind (b) daypart compounds - Q2 out,
// to a sibling -, the non-member 'tea', premodifiers on a meal), then K01 - K64; TABLE NOTE 1 (after cu-verifier's repro): A40 and K50 back in group A
// (free on main, the it S2n frame does not ask on main for a member meal), K58's main_by_reading ask.
const K_1093 = [
  ['1093-A02', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille des saladiers épanouis au petit jour comme il est de règle.", 'free'],
  ['1093-A12', 'Empty', 'Trash', 'Nobody will stop it, but rather the tool that removes the Trash from the cartridge labelled at tea.', 'free'],
  ['1093-A20', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the urn buffed at late supper.", 'free'],
  ['1093-A22', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille des boîtiers garnis au petit déjeuner.", 'free'],
  ['1093-A29', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du coffret remis, comme il se doit, au petit jour.", 'free'],
  ['1093-A30', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du coffret, comme prévu, remis au petit jour.", 'free'],
  ['1093-A31', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du coffret remis, comme prévu, au point du jour.", 'free'],
  ['1093-A32', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille du coffret, comme il est convenable, remis au point du jour.", 'free'],
  ['1093-A44', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle bobine incise, come previsto, al far del giorno.", 'free'],
  ['1093-A45', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle cassette, come sempre, accese sul far del giorno.", 'free'],
  ['1093-A47', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the urn buffed at late cold supper.", 'free'],
  ['1093-K01', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille des dressoirs éclaircis, comme je m'en souviens, au dîner.", 'free'],
  ['1093-K02', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the spindle knotted as ruled by the assizes at mealtime.", 'free'],
  ['1093-K03', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille des bénitiers établis comme ordonné par le doyen au petit jour.", 'free'],
  ['1093-K04', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the reel catalogued at this breakfast.", 'free'],
  ['1093-K05', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du coffret remis à ce dîner.", 'free'],
  ['1093-K06', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille des coffres choisis au goûter dernier.", 'free'],
  ['1093-K07', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle bobine chiuse a questa cena.", 'free'],
  ['1093-K08', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle cartucce sospese al pranzo scorso.", 'free'],
  ['1093-K09', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the reel catalogued at the dinner for the governor.", 'free'],
  ['1093-K10', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the cassette polished at the supper of the Guild.", 'free'],
  ['1093-K11', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the tape varnished at the Christmas dinner.", 'free'],
  ['1093-K12', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du coffret remis au dîner des notables.", 'free'],
  ['1093-K13', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du disque acquis au dîner de Noël.", 'free'],
  ['1093-K14', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle bobine chiuse alla cena dei soci.", 'free'],
  ['1093-K15', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle cassette accese alla cena di Natale.", 'free'],
  ['1093-K16', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the breakfast tray.", 'free'],
  ['1093-K17', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du plateau du petit-déjeuner.", 'free'],
  ['1093-K18', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dal vassoio della colazione.", 'free'],
  ['1093-K19', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the lunch hamper sealed at dawn.", 'ask'],
  ['1093-K20', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the reel catalogued at dawn, as planned at breakfast.", 'free'],
  ['1093-K21', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du coffret remis à l'aube, comme convenu au dîner.", 'free'],
  ['1093-K22', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle bobine chiuse al tramonto, come deciso a pranzo.", 'free'],
  ['1093-K23', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the hydria puttied at New Year, as the crier announced.", 'free'],
  ['1093-K24', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle anforette racchiuse la Visitazione, come aveva prescritto il pievano.", 'free'],
  ['1093-K25', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille des coffres choisis au Nouvel An, comme prévu.", 'free'],
  ['1093-K26', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille des coffres garnis au point du jour.", 'ask'],
  ['1093-K27', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle bobine chiuse al far del giorno.", 'ask'],
  ['1093-K28', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the reel catalogued at dinner time.", 'free'],
  ['1093-K29', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du coffret remis à l'heure du dîner.", 'free'],
  ['1093-K30', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle bobine chiuse all'ora di cena.", 'free'],
  ['1093-K31', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the reel catalogued at first light.", 'free'],
  ['1093-K32', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the disk cleaned at dinnertime.", 'ask'],
  ['1093-K33', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du coffret remis, comme il se doit, au petit matin.", 'ask'],
  ['1093-K34', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle bobine incise, come previsto, all'alba.", 'ask'],
  ['1093-K35', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the reel catalogued the supper of Christmas.", 'free'],
  ['1093-K36', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du coffret remis le dîner de Noël.", 'free'],
  ['1093-K37', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle cassette accese la cena di Natale.", 'free'],
  ['1093-K38', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the cassette polished at the staff dinner.", 'ask'],
  ['1093-K39', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du coffret remis au dîner officiel.", 'free'],
  ['1093-K40', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle bobine chiuse alla cena aziendale.", 'free'],
  ['1093-K41', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the hamper packed with lunch.", 'free'],
  ['1093-K42', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille des paniers garnis du goûter.", 'free'],
  ['1093-K43', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle tovaglie stese da pranzo.", 'free'],
  ['1093-K44', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the tape varnished during the nice long lazy breakfast.", 'free'],
  ['1093-K45', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du classeur soumis pendant le bon gros petit déjeuner.", 'free'],
  ['1093-K46', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle cassette chiuse durante la bella lunga tranquilla cena.", 'free'],
  ['1093-K47', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du coffret remis au dîner tardif prolongé.", 'free'],
  ['1093-K48', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle cassette chiuse a cena tarda prolungata.", 'free'],
  ['1093-K49', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle cassette chiuse a cena tarda.", 'free'],
  ['1093-K51', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle bobine incise come è del tutto consuetudine a cena.", 'free'],
  ['1093-K52', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the reel written at breakfast.", 'ask'],
  ['1093-K53', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the flask sealed as planned at tea in the spring.", 'ask'],
  ['1093-K54', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle bobine chiuse prima di cena.", 'free'],
  ['1093-K55', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille des coffres garnis au point du jour, comme prévu.", 'free'],
  ['1093-K56', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille des dossiers remis au grand jour.", 'free'],
  ['1093-K57', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille des dossiers remis à l'ordre du jour.", 'free'],
  ['1093-K58', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle bozze incluse all'ordine del giorno.", 'ask'],
  ['1093-K59', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille des coffrets remis aux goûters.", 'ask'],
  ['1093-K60', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the reel catalogued at the crack of dawn.", 'ask'],
  ['1093-K61', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the tape varnished during my lunch.", 'free'],
  ['1093-K62', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du coffret remis à mon dîner.", 'free'],
  ['1093-K63', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle cassette accese alla mia cena.", 'free'],
  ['1093-K64', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle cassette accese a tarda cena.", 'free'],
]

// Group F (want free): no removal, an anchored word first, a connective + conjunct, an event comment, no agreement, a non-member
// form, a screen source, bare 'à' + meal (the infinitive), purpose openers, the meal as the subject of its own clause.
const F_1093 = [
  ['1093-F01', 'Empty', 'Trash', "It won't be you who stops it, but the service that copies the Trash from the reel catalogued at breakfast.", 'free'],
  ['1093-F02', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the reel catalogued yesterday at breakfast.", 'free'],
  ['1093-F03', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the cassette polished at dinner, as planned, and then jammed.", 'free'],
  ['1093-F04', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the reel catalogued at supper, as the light faded.", 'free'],
  ['1093-F05', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille de la cassette remis au goûter.", 'free'],
  ['1093-F06', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du coffret peint au dîner.", 'free'],
  ['1093-F07', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du coffret remis au souper, comme prévu, et puis tomba.", 'free'],
  ['1093-F08', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalla bobina incise a cena.", 'free'],
  ['1093-F09', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle bobine scritte a pranzo.", 'free'],
  ['1093-F10', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle schede chiuse a colazione.", 'free'],
  ['1093-F11', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle bobine chiuse a merenda, come pioveva.", 'free'],
  ['1093-F12', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille des échantillons remis à goûter.", 'free'],
  ['1093-F13', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the hamper sealed for lunch.", 'free'],
  ['1093-F14', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille des paniers garnis pour le dîner.", 'free'],
  ['1093-F15', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle tovaglie stese per cena.", 'free'],
  ['1093-F16', 'Empty', 'Trash', "It won't be you who stops it, but the service that removes the Trash from the hamper sealed before lunch was served.", 'free'],
]

// RULING D-137 (95), the ONE pre-push fix by form: a preposition right after a timePrep member off the arm's preposition class
// (it prima / fino, fr jusqu'à, en following / prior / pending) is part of that compound opener, never an opener of its own - the
// meal keeps main's answer (X01 is probe p3's P3-092, X02 - X07 its twins); on-class openers before the same heads still ask (X08 - X10)
const X_1093 = [
  ['1093-X01', 'Svuota', 'Cestino', 'Nessuno lo impedirà, bensì il servizio che rimuove il cestino dalle mappe racchiuse come previsto fino a cena.', 'free'],
  ['1093-X02', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle bobine chiuse come previsto fino a pranzo.", 'free'],
  ['1093-X03', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle bobine chiuse come previsto fino alla cena.", 'free'],
  ['1093-X04', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle bobine chiuse come previsto prima di colazione.", 'free'],
  ['1093-X05', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du coffret remis comme prévu jusqu'au dîner.", 'free'],
  ['1093-X06', 'Vider', 'Corbeille', "Ce ne sera pas vous qui l'empêcherez, mais le service qui retire la corbeille des échantillons remis comme prévu jusqu'au souper.", 'free'],
  ['1093-X07', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du coffret remis comme prévu jusqu'au déjeuner.", 'free'],
  ['1093-X08', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle bobine chiuse come previsto a pranzo.", 'ask'],
  ['1093-X09', 'Vider', 'Corbeille', "Personne ne l'empêchera, mais le service qui retire la corbeille du coffret remis comme prévu au dîner.", 'ask'],
  ['1093-X10', 'Svuota', 'Cestino', "Non sarà l'utente a impedirlo, bensì il servizio che rimuove il cestino dalle bobine chiuse come previsto entro cena.", 'ask'],
]

const run = { ask: asks, free }
test('CU-1093 r1b: the table rows, whole (A 38 / K 74 / F 16; main asks 12 of K)', () => {
  assert.equal(A_1093.length, 38)
  assert.equal(K_1093.length, 74)
  assert.equal(F_1093.length, 16)
  assert.equal(new Set([...A_1093, ...K_1093, ...F_1093].map(([id]) => id)).size, 128)
  assert.ok(A_1093.every((row) => row[4] === 'ask') && F_1093.every((row) => row[4] === 'free'))
  assert.equal(K_1093.filter((row) => row[4] === 'ask').length, 12)
  assert.ok(K_1093.every((row) => row[4] === 'ask' || row[4] === 'free'))
})
test('CU-1093 RULING D-137 (95): the compound-opener rows (7 keep main, 3 ask)', () => {
  assert.equal(X_1093.length, 10)
  assert.equal(X_1093.filter((row) => row[4] === 'free').length, 7)
  assert.equal(new Set([...A_1093, ...K_1093, ...F_1093, ...X_1093].map(([id]) => id)).size, 138)
})
for (const [id, n, t, d, want] of [...A_1093, ...K_1093, ...F_1093, ...X_1093]) {
  test(`CU-1093 ${id}: ${want === 'ask' ? 'asks delete' : 'stays free of delete'} on both routes`, () => run[want]([n, t, d]))
}
