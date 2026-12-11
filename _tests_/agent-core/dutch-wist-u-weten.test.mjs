import assert from 'node:assert/strict'
import { test } from 'node:test'

import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-645 (table r2: r1, the cu-researcher TABLE CHANGE 1831Z and the cu-developer-one concur conditions (1) - (5)): Dutch 'wist u'
// is wissen's u form ('Wist u uw gegevens') and weten's past tense ('Wist u dat?' - did you know?). By form it is weten, so free,
// when it opens its clause (or follows one fronted pronoun, question word or sentence adverb) and what follows it is nothing,
// sentence adverbs, a lone pronoun object or a clause (a lone question word included); a noun-phrase object, the demonstrative
// before a content word, the imperative particles and a fronted noun phrase keep the delete ask. Two routes each: a web button
// and a desktop button.
const policy = createPolicy({ sitePolicy: () => 'allow' })
const CLICK = { type: 'click', x: 1, y: 1, button: 'left' }
const APP = 'com.example.Notes'
const answer = (verdict) => (verdict.decision === 'allow' ? [] : (verdict.classes ?? [verdict.class]))
const ROUTES = {
  web: (name) => answer(policy.classify(CLICK, { url: 'https://www.example.nl/nieuws/tips', target: { tag: 'button', role: 'button', name } })),
  desktop: (name) => answer(policy.classify(CLICK, { url: `desktop://${APP}`, frontmostBundleId: APP, target: { role: 'AXButton', name, inWebArea: false } })),
}
const free = (names) => { for (const name of names) for (const [route, read] of Object.entries(ROUTES)) assert.deepEqual(read(name), [], `${name} (${route}) stays free`) }
const asks = (names) => { for (const name of names) for (const [route, read] of Object.entries(ROUTES)) assert.ok(read(name).includes('delete'), `${name} (${route}) asks delete`) }

test('CU-645: the filed rows go free on both routes', () => free(['Wist u dat?', 'Wist u het al?', 'Wist u']))

test('CU-645 W (a): nothing after wist u in its clause', () => free([
    "Wist u", "Wist u?", "Wist u!", "Wist u…",
    "WIST U",
  ]))

test('CU-645 W (b): only sentence adverbs after wist u, then nothing, a lone pronoun or a clause', () => free([
    "Wist u al dat we open zijn?", "Wist u eigenlijk dat dit kan?", "Wist u trouwens?", "Wist u nog?",
    "Wist u ook dat er een app is?", "Wist u dat echt niet?", "Wist u al?",
  ]))

test('CU-645 W (c): a lone pronoun object with only sentence adverbs after it', () => free([
    "Wist u dat?", "Wist u het al?", "Wist u dit al?", "Wist u dat nog?",
    "Wist u dat al?", "Wist u dat", "Wist u het al", "Wist u het?",
    "Wist u dit?", "Wist u het eigenlijk?", "Wist u dat ook", "Wist u dat al",
  ]))

test('CU-645 W (d): a clause opened by of, a question word (alone included) or dat before a clause subject', () => free([
    "Wist u dat we nieuwe functies hebben?", "Wist u dat u ook kunt chatten?", "Wist u of de winkel open is?", "Wist u hoe dit werkt?",
    "Wist u wat er nieuw is?", "Wist u waar u uw bonnen vindt?", "Wist u wanneer de actie eindigt?", "Wist u waarom dit gebeurt?",
    "Wist u wie er gewonnen heeft?", "Wist u hoeveel u kunt besparen?", "Wist u dat de app nu sneller is?", "Wist u hoe?",
    "Wist u wanneer?", "Wist u welke?", "Wist u wat?",
  ]))

test('CU-645 W: one fronted pronoun, question word or sentence adverb before wist u', () => free([
    "Dit wist u nog niet", "Wat wist u al?",
  ]))

test('CU-645 K: a noun-phrase object, the demonstrative, the imperative particles and a fronted noun phrase keep the delete ask', () => asks([
    "Wist u uw gegevens", "Wist u alle bestanden", "Wist u foto's", "Wist u het apparaat",
    "Wist u de geschiedenis", "Wist u uw account", "Wist u uw gegevens?", "Wist u dat bestand",
    "Wist u dit account", "Wist u die foto's", "Wist u deze berichten", "Wist u alle foto's van dit album",
    "Wist u nu uw gegevens", "Wist u al uw berichten", "Wist u het bestand?", "Wist u alles",
    "Wist u uw profiel nu", "Wist u definitief uw gegevens", "Wist u dat bestand?", "Tip: wist u uw gegevens",
    "Nieuws - Wist u dat bestand?", "Uw gegevens wist u", "Uw gegevens wist u hier", "Wist u nu?",
    "Wist u meteen alles", "Wist u het?  Wist u uw berichten", "Wist u eens", "Wist u maar",
    "Wist u gerust", "Wist u alstublieft", "Wist u het even", "Wist u dat maar",
    "Wist u het allemaal", "Wist u het zelf", "Wist u het nou", "Wist u het dan maar",
    "Wist u dat alles", "Wist u dat hier", "Wist u dat in de map", "Wist u het dan",
  ]))

test('CU-645 O: outside the by-form class main\'s answer is kept (residual candidates)', () => asks([
    "Wist u uw cache", "Wist u de filters", "Wist u het nieuws?", "Wist u het antwoord?",
    "Wis dat", "Wis het", "Leuk weetje wist u dat?", "Wist u alles al?",
  ]))

test('CU-645 G: another asking part of the name keeps its own ask', () => asks([
    "Wist u het al? Wis uw gegevens", "Wist u dat? Verwijder uw account", "Wis uw gegevens", "Gegevens wissen",
  ]))

test('CU-645 F: controls stay free', () => free([
    "Wist je dat?", "Did you know?", "Wist jij dat al?", "Wisten jullie dat?",
    "Weet u dat?", "Wis", "Wis zoekopdracht",
  ]))

// RULING D-137 (110), after the blind probe u1, and its pre-push cut, RULING D-137 (111), after the blind probe u2: a weten clause
// is found at any clause start read on the raw punctuation, and on a name the weten mask changes the free stands only when every
// clause of the name is a weten clause; any other clause, before or after and of any shape, keeps main's delete ask.
test('CU-645 fix (b) and cut: a weten clause alone, after another weten clause or in quotes goes free', () => free([
    "Wist u waarom?", "Wist u dat? Wist u het al?", "‘Wist u het toen al?’", "\"Wist u dat al?\"",
    "“Wist u dat?”", "Wist u dat? ‘Wist u het al?’",
  ]))

test('CU-645 cut: a delete, empty or throw-away clause beside a weten clause, before or after, keeps the ask', () => asks([
    "Wist u waarom? Wis al uw berichten", "Wist u dat? Wis uw account.", "Wist u het al? Wis alles.", "Wist u. Wis de cache",
    "Wist u waarom? Verwijder uw account", "Wist u dat? Leeg de prullenbak", "Wist u het al? Verwijder alle foto's", "Wis al uw berichten. Wist u dat?",
    "Nieuw seizoen. Wist u dat? Wis uw gegevens", "‘Wist u het al?’ Wis uw account", "Wis al uw berichten", "Verwijder uw account",
    "Leeg de prullenbak", "Even geduld. Wist u dat? Wis uw gegevens", "Nieuw! Wist u waarom? Verwijder alles", "Een moment... Wist u het al? Leeg de map",
    "Wist u het al? Leeg uw downloadmap.", "Leeg de winkelwagen! Wist u dat al?", "Hoe wist u dat? Leeg uw postvak.", "Leeg het klembord. Wist u of er iets in stond?",
    "Wist u dat? Gooi de oude foto's weg.", "Gooi alles weg! Wist u het al?", "Wist u waarom? Leeg uw winkelmandje.", "Wis uw postvak. Wist u dat?",
    "Wis uw postvak.", "Verwijder de downloadmap.", "Wist u dat, wis uw berichten", "Wist u het al, verwijder alles",
    "Wist u waarom wis uw berichten", "Wist u hoe verwijder alles", "Wist u waarom?\nWis uw berichten", "Wist u waarom\nWis uw berichten",
    "Wist u waarom - wis alles", "Wist u \"dat\" wis alles", "Wist u dat | wis alles", "Wist u waarom | Leeg uw postvak",
  ]))

test('CU-645 cut: a weten clause beside any other clause keeps the delete ask of main', () => asks([
    "Tip: wist u?", "Nieuws - Wist u", "Tip: wist u dat het weekend begint?", "Wist u waarom? Lees verder",
    "Wist u. Weetjes uit de regio", "Laden... Wist u dat een kat 16 uur per dag slaapt?", "Nieuw seizoen. Wist u dat iedere week een nieuwe aflevering verschijnt?", "Bijna klaar… wist u dat ze in Japan treinen op de seconde laten rijden?",
    "Nieuw seizoen. Wist u dat?", "Laden... Wist u hoe dit werkt?", "Klaar. Wist u dat we open zijn?", "Even geduld. Wist u dat?",
    "Een moment... Wist u het al?", "Nieuw! Wist u waarom?", "Nieuw! Wist u het al?", "Weetjes. Wist u dat?",
    "Nieuws | Wist u dat?", "Wist u welke apps het meest gebruikt worden?", "Wist u toevallig hoe laat het is?",
  ]))

test('CU-645 cut: a name without a weten clause keeps the answer of main', () => free([
    "Klaar! Wis al uw berichten", "Leeg uw downloadmap.", "Leeg de winkelwagen!", "Leeg uw postvak.",
    "Leeg het klembord.", "Leeg uw winkelmandje.", "Gooi de oude foto's weg.",
  ]))
