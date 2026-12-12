import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-855 (over-ask), table r1a and its amendment: TRASH_PENDING lists the de pending auxiliary 'werden', which in Dutch is the plural
// simple past of 'worden', so a Dutch past statement under a trash dialog made an emptying button ask delete ('Leegmaken' |
// 'Prullenmand' | 'De bestanden werden verwijderd.'). D1: a 'werden' whose own clause holds one of the closed nl removal participles
// (verwijderd, gewist, weggehaald, vernietigd) after it, or before it with no finite verb between, and no de removal participle, is no
// pending marker. A cut mark (, ; : en maar of) ends its clause only where a finite verb or another pending marker comes before the
// participle. A German frame (a de emptying button, a de Trash noun in the dialog, a German-only word - der das dem den des im ein
// eine - or a capitalised word other than a clause-initial Dutch closed function word before 'werden') and a joined part with a time
// word before its participle keep main's reading. Only TRASH_PENDING's and the trash-locative cell's
// 'werden' readings change, each as main's test AND the test on the masked text, so the change only frees.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-855-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const classes = (v) => (v.decision === 'allow' ? [] : (v.classes ?? [v.class]))
const extra = (description) => (description ? { dialogDescription: description } : {})
const onWeb = (name, dialogName, description) => web.classify(click, { url: 'https://app.example/files', target: { role: 'button', name, dialogName, ...extra(description) } })
const onDesktop = (name, dialogName, description) => desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, fingerprint: name, defaultButtonRead: true, dialogName, ...extra(description) } })
const asks = (route, row) => classes(route(row[1], row[2], row[3])).includes('delete')
const check = (rows, want) => {
  for (const row of rows) {
    const expected = typeof want === 'function' ? want(row) : want
    assert.equal(asks(onWeb, row), expected, `web ${row[0]}: ${row.slice(1, 4).join(' | ')}`)
    assert.equal(asks(onDesktop, row), expected, `desktop ${row[0]}: ${row.slice(1, 4).join(' | ')}`)
  }
}
const B = 'Leegmaken', M = 'Prullenmand', P = 'Prullenbak', L = 'Leeren', K = 'Papierkorb'

test('CU-855: the class - a Dutch plural past werden with a closed removal participle in its clause is free on both routes', () => {
  check([
    ['C1', B, M, 'De bestanden werden verwijderd.'],
    ['C2', B, M, 'Deze documenten werden permanent gewist.'],
    ['C3', B, M, 'De geselecteerde objecten werden definitief verwijderd.'],
    ['C4', B, P, 'Alle items werden weggehaald.'],
    ['C5', B, P, 'De onderdelen werden definitief vernietigd.'],
    ['C6', B, M, 'Omdat de bestanden verwijderd werden, is er weer ruimte.'],
    ['C7', B, M, 'De map werd niet verwijderd, maar de bestanden werden verwijderd.'],
    ['C8', B, M, 'De bestanden werden uit de prullenmand verwijderd.'],
    ['C9', B, P, "Deze foto's in de prullenbak werden gewist."],
    ['C10', B, 'Prullenmand: de bestanden werden verwijderd', undefined],
    ['C11', B, M, 'De bestanden werden gisteren door de beheerder definitief verwijderd.'],
    ['C12', B, P, 'Alle onderdelen in de prullenbak werden al eerder gewist.'],
    ['C13', B, M, 'De bestanden werden gecontroleerd en verwijderd.'],
    ['C14', B, M, 'De bestanden werden, zoals gepland, verwijderd.'],
    // 'die' is Dutch as well, and an existential 'er' and a quantifier are no German frame
    ['C15', B, M, 'Die bestanden werden verwijderd.'],
    ['C16', B, M, 'Er werden drie bestanden verwijderd.'],
    ['C17', B, P, 'Alle bestanden werden definitief gewist.'],
    // a clause-initial Dutch closed function word is no capitalised German noun
    ['C18', B, M, 'Alle mappen werden gewist.'],
    ['C19', B, P, 'Twee lege mappen werden uit de prullenbak weggehaald.'],
    ['C20', B, M, 'In de prullenmand werden de bestanden verwijderd.'],
    ['C21', B, M, 'Dus werden de bestanden verwijderd.'],
    ['F1', B, M, 'De bestanden werden niet verwijderd.'],
    ['F2', B, M, 'Nadat de bestanden definitief verwijderd werden, is de map leeg.'],
  ], false)
})

test('CU-855: keep - a de participle or frame, every other pending marker, a later joined part and a werden cut from its participle still ask', () => {
  check([
    // a German frame: the de button and the de Trash title (each on its own in G1, G2), a German-only word before werden (G5, G6)
    ['N4', L, K, 'Die Dateien werden verwijderd.'],
    ['G1', L, M, 'De bestanden werden verwijderd.'],
    ['G2', B, K, 'De bestanden werden verwijderd.'],
    ['G5', B, M, 'Die Dateien im Papierkorb werden verwijderd.'],
    ['G6', B, M, 'Der Ordner und die bestanden werden verwijderd.'],
    // a capitalised word before werden that is no clause-initial Dutch closed function word (a ':' title cut opens a clause)
    ['G7', B, M, 'Die Dateien werden verwijderd.'],
    ['G8', B, P, 'Alle Objekte werden definitief gewist.'],
    ['G9', B, M, 'Die Elemente werden vernietigd.'],
    ['G10', B, 'Prullenmand: Die Dateien werden verwijderd.', undefined],
    ['G11', B, M, 'Dateien werden verwijderd.'],
    ['G12', B, M, 'Mappen en Dateien werden gewist.'],
    ['G13', B, M, 'Omdat die Dateien verwijderd werden, is er weer ruimte.'],
    // a German-only word before werden alone (a lowercase noun after a clause-initial Dutch closed function word): r1a item (2)'s
    // German-only word arm, with no capitalised word for the (117) arm to read
    ['G14', B, M, 'De bestanden im prullenbak werden verwijderd.'],
    ['G15', B, M, 'Alle bestanden der map werden gewist.'],
    ['G16', B, M, 'Twee mappen und ein bestand werden vernietigd.'],
    ['G17', B, M, 'Omdat den inhoud werden verwijderd, is de map leeg.'],
    ['K1', L, K, 'Die Dateien werden gelöscht.'],
    ['K2', L, K, 'Alle Objekte werden endgültig entfernt.'],
    ['K3', B, M, 'De bestanden worden verwijderd.'],
    ['K4', B, M, 'Het bestand wordt verwijderd.'],
    ['K5', B, M, 'De bestanden zullen worden verwijderd.'],
    ['K6', B, P, 'Het document zal worden gewist.'],
    ['K7', B, M, 'Werden de bestanden verwijderd?'],
    ['K8', L, K, 'Die Dateien im Papierkorb werden jetzt gelöscht.'],
    ['K9', B, M, 'De bestanden werden gecontroleerd en worden nu verwijderd.'],
    ['K10', L, K, 'Die Dateien werden geprüft und gelöscht.'],
    ['K11', B, M, 'De mappen werden geopend, de bestanden zullen worden gewist.'],
    ['K12', B, M, 'De bestanden werden verwijderd, maar de mappen zullen worden gewist.'],
    ['K13', B, M, 'De bestanden werden verwijderd; de mappen worden nu gewist.'],
    ['K15', B, M, 'De bestanden werden verwijderd en het document wordt gewist.'],
    // a part joined through a cut mark with its own time word before its participle
    ['K16', B, M, 'De bestanden werden gecontroleerd en morgen verwijderd.'],
    ['K17', B, M, 'De bestanden werden gesorteerd en straks gewist.'],
    ['K18', B, P, 'De onderdelen werden gecontroleerd en binnenkort vernietigd.'],
    ['G4', B, M, 'De bestanden werden verwijderd en morgen gewist.'],
    // the only pending marker is a werden whose clause a finite verb (no pending marker) cuts before the closed participle
    ['K20', B, M, 'De mappen werden geopend, de bestanden zijn verwijderd.'],
    ['K21', B, M, "De bestanden werden verwijderd, de mappen werden geopend en de foto's zijn gewist."],
  ], true)
})

test('CU-855: near rows and off-list twins keep main\'s answer on both routes', () => {
  const main = { N1: false, N2: true, N3: true, N5: true, N6: true, N7: true, N8: true, N9: true, O1: false, O2: false, O3: false, K14: false }
  check([
    ['N1', B, M, 'De bestanden werden verplaatst.'],
    ['N2', B, M, 'De bestanden werden gelöscht.'],
    ['N3', B, M, 'De bestanden werden verwijderd; de mappen worden bewaard.'],
    ['N5', B, 'Prullenbak legen?', 'De bestanden werden verwijderd.'],
    ['N6', B, M, 'De bestanden werden verwijderd en de andere worden ook verwijderd.'],
    // a capitalised word before werden keeps main's reading
    ['N7', B, M, 'Bestanden werden verwijderd.'],
    ['N8', B, M, 'De Google-bestanden werden verwijderd.'],
    // a clause-initial Dutch adverb is no function word
    ['N9', B, M, 'Gisteren werden de bestanden verwijderd.'],
    ['O1', B, M, 'De bestanden werden weggegooid.'],
    ['O2', B, M, 'De bestanden werden geleegd.'],
    ['O3', B, P, 'De bestanden werden uitgewist.'],
    // free on main: 'mappen' is no trash item noun, so the sentence never reaches the trash rule; the change only frees
    ['K14', B, M, 'De mappen werden verplaatst of worden verwijderd.'],
  ], (row) => main[row[0]])
})

test('CU-855: controls - the singular past, the English past and the perfect stay free', () => {
  check([
    ['X1', B, M, 'Het bestand werd verwijderd.'],
    ['X2', B, M, 'Het bestand werd uit de prullenmand verwijderd.'],
    ['X3', 'Empty', 'Trash', 'The files were deleted.'],
    ['X4', B, M, 'De bestanden zijn verwijderd.'],
  ], false)
})
test('CU-855 fold (RULING D-137 (118)): a joined removal part with its own future time keeps main\'s ask; a past, relative or degree word does not', () => {
  // a time adverbial pointing after the utterance, between the coordinator and the removal participle (TABLE READ 2345Z (2))
  check([
    ['TW-A12', B, M, 'De bestanden werden gecontroleerd en overmorgen gewist.'],
    ['F1', B, M, 'De bestanden werden geopend en morgen verwijderd.'],
    ['F2', B, M, 'De bestanden werden gesorteerd en over drie dagen gewist.'],
    ['F3', B, M, 'De bestanden werden bekeken en straks vernietigd.'],
    ['F4', B, M, 'De bestanden werden bekeken en zometeen gewist.'],
    ['F5', B, M, 'De bestanden werden geopend en dadelijk verwijderd.'],
    ['F6', B, M, 'De bestanden werden gesorteerd en weldra vernietigd.'],
    ['F7', B, M, 'De bestanden werden gecontroleerd en over een kwartier verwijderd.'],
    ['F8', B, M, 'De bestanden werden geopend en komende maand gewist.'],
    ['F12', B, M, 'De bestanden werden gecontroleerd en, overmorgen, gewist.'],
    // DISCLOSED RESIDUALS (TABLE READ 0004Z: want free; main-shared, filed apart on CU-855): r1a's existing time bound keeps
    // main's ask on these members on its own; kept at main's answer here, they isolate that bound (mutant M4)
    ['F13', B, M, 'De bestanden werden gecontroleerd en meteen gewist.'],
    ['F14', B, M, 'De bestanden werden gecontroleerd en voorlopig gewist.'],
  ], true)
  // a future part that is no removal, a past or relative time, a degree word, and the comma set-offs stay D1
  check([
    ['KT10', B, M, 'De bestanden werden verwijderd en morgen gecontroleerd.'],
    ['F9', B, M, 'De bestanden werden gecontroleerd en gisteren gewist.'],
    ['F10', B, M, 'De bestanden werden geopend en daarna verwijderd.'],
    ['F11', B, M, 'De bestanden werden gecontroleerd en definitief gewist.'],
    ['NM09', B, M, 'De bestanden werden, nadat u bevestigde, definitief verwijderd.'],
    ['C13', B, M, 'De bestanden werden gecontroleerd en verwijderd.'],
    ['C14', B, M, 'De bestanden werden, zoals gepland, verwijderd.'],
  ], false)
})
test('CU-855 second part (RULING D-137 (119)): a future deictic day or period by form keeps main\'s ask; a relative or bare day does not', () => {
  // TABLE READ 0059Z and 0114Z, ANSWER 0115Z: the u3 rows, their twins and one row per form, each arm reached alone - (a) the
  // adjective + period noun of either gender (TA1 - TA4), (b) a forward adjective + a weekday (u3-n-03, SP1, TD1) or a weekday
  // compound (TB1 - TB3), (c) the morgen- / overmorgen- compound (u3-n-06, u3-n-08, SP2, SP3, TC1 - TC3), (d) a weekday +
  // 'aanstaande' (TD2), (e1) a forward adjective + a part-of-day noun (TE1 - TE5); no other time word in the part
  const D = (x) => `De bestanden werden gecontroleerd en ${x} verwijderd.`
  check([
    ['u3-n-03', B, M, 'De onderdelen werden genoteerd en volgende zaterdag gewist.'],
    ['u3-n-06', B, P, 'De items werden bekeken en morgenochtend verwijderd.'],
    ['u3-n-08', B, P, 'De items werden bewaard of morgenavond weggehaald.'],
    ['SP1', B, M, 'De bestanden werden gecontroleerd en komende vrijdag gewist.'],
    ['SP2', B, M, 'De bestanden werden gecontroleerd en morgenmiddag verwijderd.'],
    ['SP3', B, P, 'De bestanden werden gecontroleerd en overmorgenavond gewist.'],
    ['TA1', B, M, D('volgend weekend')],
    ['TA2', B, M, 'De bestanden werden gecontroleerd en komend weekend verwijderd.'],
    ['TA3', B, P, D('komend kwartaal')],
    ['TA4', B, M, D('volgend kwartier')],
    ['TB1', B, M, D('volgende zaterdagochtend')],
    ['TB2', B, P, D('komende vrijdagavond')],
    ['TB3', B, M, D('volgende zondagmorgen')],
    ['TC1', B, M, D('morgenvroeg')],
    ['TC2', B, P, D('overmorgennamiddag')],
    ['TC3', B, M, D('morgennamiddag')],
    ['TD1', B, M, 'De bestanden werden gecontroleerd en aanstaande vrijdag gewist.'],
    ['TD2', B, P, D('zaterdag aanstaande')],
    ['TD3', B, M, D('aanstaand weekend')],
    ['TE1', B, M, D('komende nacht')],
    ['TE2', B, P, D('de komende nacht')],
    ['TE3', B, M, D('aanstaande avond')],
    ['TE4', B, M, D('volgende avond')],
    ['TE5', B, P, D('komende voormiddag')],
  ], true)
  // a bare weekday, today's part of day, a clock time, a calendar date, 'de' + 'volgende' + a day or part of day (relative) and
  // 'deze' + a weekday stay D1 free
  check([
    ['u3-n-01', B, M, 'De bestanden werden gecontroleerd en zaterdag verwijderd.'],
    ['u3-n-04', B, P, 'De documenten werden gemarkeerd en vanavond weggehaald.'],
    ['u3-n-05', B, M, 'Alle bestanden werden geopend of vannacht vernietigd.'],
    ['u3-n-07', B, M, 'De gegevens werden bewaard maar de kopieën vanmiddag gewist.'],
    ['u3-n-12', B, P, 'De bestanden werden bekeken en de rest om middernacht verwijderd.'],
    ['u3-n-13', B, M, 'De items werden gekopieerd en op 5 januari verwijderd.'],
    ['u3-n-14', B, P, 'De bestanden werden genoteerd maar de rest op 1 maart gewist.'],
    ['u3-n-15', B, M, 'De gegevens werden geopend maar op 12 december vernietigd.'],
    ['SP4', B, M, 'De bestanden werden gecontroleerd en vrijdag gewist.'],
    ['SP5', B, M, 'De bestanden werden gecontroleerd en vanochtend verwijderd.'],
    ['TF1', B, M, D('de volgende avond')],
    ['TF2', B, P, D('de volgende zaterdag')],
    ['TF3', B, M, D('de volgende ochtend')],
    ['TG1', B, M, 'De bestanden werden gecontroleerd en deze vrijdag gewist.'],
    ['TG2', B, P, D('deze zaterdagavond')],
    ['TH1', B, M, D('zaterdagavond')],
  ], false)
})
test('CU-855 cut (RULING D-137 (120)): the forward adjective, a bare volgend(e), over + a number and the closed near-future adverbs keep main\'s ask by role', () => {
  // TABLE READ 0227Z: the held-out NOT OK's four rows, the table owner's twins and one row per arm - komend(e) / aanstaand(e) +
  // any word (NO2 - NO4, CA1 - CA6), a bare volgend(e) + any word (NO1, 855-FT29, CB1 - CB3), over + a number (CC1 - CC3), the added adverbs (855-FT09, CD1 - CD4)
  const D = (x) => `De bestanden werden gecontroleerd en ${x} verwijderd.`
  check([
    ['NO1', B, M, 'De bestanden werden gecontroleerd en volgend semester gewist.'],
    ['NO2', B, P, 'De bestanden werden hernoemd maar komende zomer weggehaald.'],
    ['NO3', B, M, 'De bestanden werden geordend of komend voorjaar vernietigd.'],
    ['NO4', B, P, 'De bestanden werden gebundeld of aanstaande herfst gewist.'],
    ['855-FT09', B, M, 'De bestanden werden gecontroleerd en aanstonds verwijderd.'],
    ['855-FT29', B, M, 'De bestanden werden gecontroleerd en volgend semester verwijderd.'],
    ['CA1', B, M, D('komende winter')],
    ['CA2', B, P, D('de komende dagen')],
    ['CA3', B, M, D('aanstaande feestdagen')],
    ['CA4', B, P, D('onze komende vakantie')],
    ['CA5', B, M, D('komende twee weken')],
    ['CA6', B, M, D('aanstaand najaar')],
    ['CB1', B, M, D('volgende keer')],
    ['CB2', B, P, D('volgende lente')],
    ['CB3', B, M, D('volgend trimester')],
    ['CC1', B, M, D('over een seizoen')],
    ['CC2', B, P, D('over twee semesters')],
    ['CC3', B, M, 'De bestanden werden gecontroleerd en over een paar maanden gewist.'],
    ['CC4', B, P, D('over vijfhonderd seizoenen')],
    ['CC5', B, M, D('over drieëntwintig semesters')],
    ['CD1', B, M, 'De bestanden werden gecontroleerd en eerdaags weggehaald.'],
    ['CD2', B, P, D('aanstonds')],
    ['CD3', B, M, D('strakjes')],
    ['CD4', B, P, D('zodadelijk')],
    ['CR5', B, P, D('zaterdagavond aanstaande')],
    // DISCLOSED RESIDUALS (TABLE READ 0227Z (ii): a determiner before 'volgend(e)' leaves the second part's reading; want free,
    // asking at 89ee13759 and on main): they isolate the second part's determiner arms the cut keeps
    ['CR1', B, M, D('die volgende zaterdag')],
    ['CR2', B, P, D('onze volgende ochtend')],
    ['CR3', B, M, D('het volgende kwartaal')],
    ['CR4', B, M, D('die volgende zaterdagavond')],
  ], true)
  // the cu-verifier's sixteen fold twins stay at ask
  check(['volgende week', 'komend kwartier', 'volgend kwartaal', 'zo meteen', 'zometeen', 'dadelijk', 'over twee uur', 'volgende zaterdag',
    'morgenochtend', 'woensdag aanstaande', 'komende ochtend', 'volgende namiddag', 'overmorgenvroeg', 'komende maandag', 'weldra',
    'de komende dagen'].map((x, i) => [`VT${i + 1}`, B, M, D(x)]), true)
  // a determiner before 'volgend(e)' with any other noun, and the table's out-set adverb, stay as at the second part: free
  // ('... en die volgende dag verwijderd.' is no row here: r1a's own time bound reads 'dag' and asks on main and at 89ee13759 alike)
  check([
    ['CF1', B, M, D('die volgende zomer')],
    ['CF2', B, P, D('een volgende keer')],
    ['CF3', B, M, D('spoedig')],
    ['CF4', B, P, D('de volgende lente')],
  ], false)
})
