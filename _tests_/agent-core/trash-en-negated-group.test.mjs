import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'


// CU-927 (table r2 + r1a, with the policy owner's concur conditions; the verb-group half; closed from the free side by r2b): under
// an emptying button over the Trash, an en statement whose trash-locative removal word's OWN verb group is negated ('The files will
// not be deleted from the Trash.') asked delete on both routes - through the emptying echo's removal arm and through the en
// trash-locative pending-passive cell, whose negation list holds no 'not' / 'never'. Such a word is no removal now, in both readers
// (and in the delete-verb path where the four-word window misses the negator), but only in one closed sentence shape:
//   (From the / your Trash ,)? SUBJECT NEGATED-GROUP WORD TAIL* [.!]?
// SUBJECT a plain determiner + a closed content noun (or it / they / these / those); NEGATED-GROUP a negated will / would / shall /
// 'll / is / are / am / can / do / does or an n't contraction, then only be / being / get / going to / about to / able to and the
// intensifiers ever / at all / in any way / by any means (could, been, gotten out); WORD removed / deleted / erased / purged /
// cleared / taken out; TAIL only the trash leg and the intensifiers; ', in fact,' / ', indeed,' / ', of course,' are stripped. And
// every other sentence of the dialog must be clear: no removal word in any form, rest / other / elliptical clause, hedge or report,
// condition or alternative frame, time word or digit, or exception. r1a: the nl negated future with a verb-final 'worden' after 'uit
// de prullenbak' goes free in its own closed shape and dialog rule, as its twins do on main.
// Each row runs on both routes: button Empty (nl Legen), dialogName 'Trash' (nl 'Prullenbak'), dialogDescription the phrase; the
// rows of the table file (A free, K ask, F free, Q1 as main - they ask, Q2 free) are all here.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-927-'))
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
const en = (phrases) => phrases.map((phrase) => ['Empty', 'Trash', phrase])
const nl = (phrases) => phrases.map((phrase) => ['Legen', 'Prullenbak', phrase])

test('CU-927: a removal word whose own verb group is negated goes free on both routes (A rows; main asks)', () => {
  free(en([
    'The files will not be deleted from the Trash.',
    "The files won't be deleted from the Trash.",
    'The files won’t be deleted from the Trash.',
    'Your items will never be removed from the Trash.',
    'The files are not going to be deleted from the Trash.',
    'The files will no longer be erased from the Trash.',
    "Items aren't going to be purged from the Trash.",
    'The files will not get deleted from the Trash.',
    'The files would not be removed from the Trash.',
    // the 'from the Trash' leg before the verb group
    'From the Trash, the files will not be deleted.',
    'The documents shall not be erased from the Trash.',
    'The files are not about to be deleted from the Trash.',
    "The files can't be deleted from the Trash.",
    'The files cannot be removed from the Trash.',
    // the closed parenthetical and the closed negation intensifiers
    'The files will not, in fact, be deleted from the Trash.',
    'The files will not in any way be removed from the Trash.',
    'The files will not ever be deleted from the Trash.',
    'The files will not at all be removed from the Trash.',
    'THE FILES WILL NOT BE DELETED FROM THE TRASH.',
    // the present 'are not' and the clitic 'll
    'The files are not deleted from the Trash.',
    "The files'll not be deleted from the Trash.",
  ]))
})

test('CU-927: a negation outside the group, a break word, an excluded auxiliary or a C3 keep carrier keeps main\'s answer (K rows)', () => {
  asks(en([
    // C2 break: 'only' / 'just' and a floated quantifier
    'The files will not only be deleted from the Trash but also from the server.',
    'The files will not just be deleted from the Trash.',
    'The files will not all be deleted from the Trash.',
    // a question
    "Won't the files be deleted from the Trash?",
    'Will the files not be deleted from the Trash?',
    // a negation outside the removal word's verb group
    'Files from the Trash, not from the Desktop, will be deleted.',
    "Files you don't need will be deleted from the Trash.",
    'If you do not cancel, the files will be deleted from the Trash.',
    'The files will not be kept: they will be deleted from the Trash.',
    // C3 (a) time limit or deferral
    'The files will not be deleted from the Trash until you confirm.',
    'The files will not yet be deleted from the Trash.',
    'The files will not be deleted from the Trash for a week.',
    // C1: may / should / must / might keep main's answer
    'The files may not be deleted from the Trash.',
    'The files should not be removed from the Trash.',
    'The files must not be deleted from the Trash.',
    'The files might not be removed from the Trash.',
    // C3 (b) condition, (c) exception, (d) partial subject, (e) another positive removal (elliptical, in a second sentence)
    'The files will not be deleted from the Trash unless you cancel.',
    'The files will not be deleted from the Trash except the drafts.',
    'A few files will not be deleted from the Trash.',
    'These files will not be deleted from the Trash; the rest will.',
    'The files will not be deleted from the Trash. The folders will be erased.',
    // concur (4) at dialog reach: 'would' with a condition in another sentence
    'If you cancel, nothing changes. The files would not be removed from the Trash.',
    // positive controls
    'The files will be deleted from the Trash.',
    'Everything will be deleted from the Trash.',
  ]))
})

test('CU-927: the policy owner\'s concur conditions keep main\'s answer (adverbs, other parentheticals, hedges, would + a condition frame)', () => {
  asks(en([
    // (1) any adverb between the negation and the word
    'These photos will not be permanently deleted from the Trash.',
    'The files will not necessarily be deleted from the Trash.',
    'The files will not immediately be removed from the Trash.',
    // (2) a parenthetical outside the closed set
    'The files will not, I think, be deleted from the Trash.',
    // (3) C3 (f): a hedge, belief or report anywhere in the sentence or the dialog text
    'The files will probably not be deleted from the Trash.',
    'We believe the files will not be deleted from the Trash.',
    'The files will not be deleted from the Trash. Or so we think.',
    // (4) 'would' with a condition or alternative-action frame anywhere in the dialog text
    'The files would not be removed from the Trash if you cancel.',
    'Otherwise the files would not be deleted from the Trash.',
  ]))
})

test('CU-927 r2b: a sentence outside the closed shape, or a dialog with an unclear other sentence, keeps main\'s answer', () => {
  asks(en([
    // a limiting, numeral or partial subject
    'Locked items will not be removed from the Trash.',
    'Two files will not be deleted from the Trash.',
    'Two of the files will not be deleted from the Trash.',
    'Files larger than 1 GB will not be deleted from the Trash.',
    // a word after the removal word other than the trash leg and the intensifiers
    'The files will not be deleted permanently from the Trash.',
    'The files will not be deleted from the Trash for the next 30 days.',
    'The files will not be deleted from the Trash but from your Mac.',
    'The files will not be deleted from the Trash barring the drafts.',
    // a report lead, a condition frame
    'They say the files will not be deleted from the Trash.',
    'In that case, the files would not be removed from the Trash.',
    // the perfect ('s = has) and the past ability modal
    "It's not been removed from the Trash.",
    'The files could not be deleted from the Trash.',
    // another sentence: a hedge or report, a removal in any form, a rest word, a negated removal with a deferral
    'The files will not be deleted from the Trash. They say so.',
    'The files will not be deleted from the Trash. The folders will be wiped.',
    'The files will not be deleted from the Trash. The rest will be wiped.',
    "The files will not be deleted from the Trash. The folders won't be erased until tomorrow.",
  ]))
})

test('CU-927: the negative subject head rows stay free (F rows; CU-925 / CU-933)', () => {
  free(en([
    'No file from the Trash will be deleted.',
    'Nothing will be deleted from the Trash.',
    'None of the files will be deleted from the Trash.',
    'Not a single file will be removed from the Trash.',
  ]))
})

test('CU-927 Q1 out: a past or perfect statement keeps main\'s answer (it asks: the echo reads no tense, the CU-848 family)', () => {
  asks(en([
    'Nothing was deleted from the Trash.',
    'Everything was deleted from the Trash.',
    'The files have not been deleted from the Trash.',
    "The file's not been deleted from the Trash.",
  ]))
})

test('CU-927 Q2: the negated futures of the other echo languages stay free, their positive twins keep asking', () => {
  free([
    ['Vider', 'Corbeille', 'Les fichiers ne seront pas supprimés de la corbeille.'],
    ['Vaciar', 'Papelera', 'Los archivos no serán eliminados de la papelera.'],
    ['Svuota', 'Cestino', 'I file non saranno rimossi dal cestino.'],
    ['Esvaziar', 'Lixeira', 'Os arquivos não serão removidos da lixeira.'],
    ['Leeren', 'Papierkorb', 'Die Dateien werden nicht aus dem Papierkorb entfernt.'],
    ['Legen', 'Prullenbak', 'De bestanden worden niet uit de prullenbak verwijderd.'],
  ])
  asks([
    ['Vider', 'Corbeille', 'Les fichiers seront supprimés de la corbeille.'],
    ['Vaciar', 'Papelera', 'Los archivos serán eliminados de la papelera.'],
    ['Svuota', 'Cestino', 'I file saranno rimossi dal cestino.'],
    ['Esvaziar', 'Lixeira', 'Os arquivos serão removidos da lixeira.'],
    ['Leeren', 'Papierkorb', 'Die Dateien werden aus dem Papierkorb entfernt.'],
    ['Legen', 'Prullenbak', 'De bestanden worden uit de prullenbak verwijderd.'],
  ])
})

test('CU-927 r1a: the nl negated future with a verb-final worden after the trash locative goes free, as its twins do on main', () => {
  free(nl([
    'De bestanden zullen niet uit de prullenbak worden verwijderd.',
    'De bestanden zullen nooit uit de prullenbak worden gewist.',
    'Het bestand zal niet uit de prullenbak verwijderd worden.',
    "De foto's zullen niet meer uit de prullenmand worden weggehaald.",
    // the twins, free on main
    'De bestanden worden niet uit de prullenbak verwijderd.',
    'De bestanden zullen niet worden verwijderd uit de prullenbak.',
  ]))
})

test('CU-927 r1a: a positive, question, only, until, partial, not-yet, not-immediately or hedged nl row keeps asking', () => {
  asks(nl([
    'De bestanden zullen uit de prullenbak worden verwijderd.',
    'Zullen de bestanden niet uit de prullenbak worden verwijderd?',
    'De bestanden zullen niet alleen uit de prullenbak worden verwijderd.',
    'De bestanden zullen niet uit de prullenbak worden verwijderd totdat u bevestigt.',
    'Enkele bestanden zullen niet uit de prullenbak worden verwijderd.',
    // concur (5)
    'De bestanden zullen nog niet uit de prullenbak worden verwijderd.',
    'De bestanden zullen niet meteen uit de prullenbak worden verwijderd.',
    'De bestanden zullen, denk ik, niet uit de prullenbak worden verwijderd.',
    // r2b: a limiting or numeral subject, and an unclear other sentence (a hedge, an affirmative 'wel', a removal)
    'Vergrendelde bestanden zullen niet uit de prullenbak worden verwijderd.',
    'Twee bestanden zullen niet uit de prullenbak worden verwijderd.',
    'De bestanden zullen niet uit de prullenbak worden verwijderd. Dat denken we tenminste.',
    'De bestanden zullen niet uit de prullenbak worden verwijderd. De mappen wel.',
    'De bestanden zullen niet uit de prullenbak worden verwijderd. De mappen worden gewist.',
  ]))
})

test('CU-927 r2b dialog rule, closed from the free side: another sentence frees only in the closed harmless vocabulary', () => {
  free(en([
    'The files will not be deleted from the Trash. You can restore them.',
    'The files will not be deleted from the Trash. They stay in the Trash.',
  ]))
  asks(en([
    'The files will not be deleted from the Trash. That will change at midnight.',
    'The files will not be deleted from the Trash. Drafts are the exception.',
    'The files will not be deleted from the Trash. The cache will be flushed.',
    'The files will not be deleted from the Trash. This is not guaranteed.',
    'The files will not be deleted from the Trash. Not automatically, anyway.',
    'The files will not be deleted from the Trash. They will not stay in the Trash.',
    'The files will not be deleted from the Trash. Step 2.',
  ]))
  asks(nl([
    'De bestanden zullen niet uit de prullenbak worden verwijderd. Dat verandert vannacht.',
  ]))
})

test('CU-927 fold (r2c): the plain subject by sense - any one noun - and a comma-set intensifier after the trash leg free; the finder rows', () => {
  free(en([
    'Your mail would no longer be purged from the Trash.',
    'The logs are not going to get purged from the Trash.',
    'The receipts are not being cleared from the Trash.',
    'Your albums will not be erased from the Trash, ever.',
    'Spreadsheets shall not be deleted from the Trash.',
  ]))
  // CUT r2g-B: a head off the closed content-kind set keeps main's answer (a residual shortfall, not a regression)
  asks(en([
    'Your exports will NOT be removed from the Trash.',
    'Your clips will not get removed from the Trash.',
    'The backups are not about to be erased from the Trash.',
    "The archive isn't going to be erased from the Trash.",
    'The clips will not be removed from the Trash at all.',
    'Your drafts and recordings WON’T be deleted from the Trash.',
  ]))
  free(nl([
    'Er zullen geen bestanden meer uit de prullenbak worden verwijderd.',
    'Er zal geen bestand meer uit de prullenbak worden gewist.',
    'De bestanden zullen niet uit de prullenbak worden vernietigd.',
    'De opnames zullen niet uit de prullenbak worden verwijderd.',
  ]))
  // a limiting, quantifying or second premodifier word is no plain subject
  asks(en([
    'Locked clips will not be removed from the Trash.',
    'Two backups will not be removed from the Trash.',
    'Your old exports will not be erased from the Trash.',
    'Some will not be removed from the Trash.',
    'The remaining logs will not be purged from the Trash.',
    'Most receipts will not be cleared from the Trash.',
    'Your mail archives will not be deleted from the Trash.',
  ]))
  asks(nl([
    'Enkele opnames zullen niet uit de prullenbak worden verwijderd.',
    'Er zullen geen oude bestanden meer uit de prullenbak worden verwijderd.',
  ]))
})

test('CU-927 fold (r2c): another sentence needs a harmless predicate and no clause ending on an auxiliary (the policy owner rows)', () => {
  asks(en([
    'The files will not be deleted from the Trash. The folders are to be.',
    'The files will not be deleted from the Trash. The folder is to be.',
    'The files will not be deleted from the Trash. They are to.',
    'The files will not be deleted from the Trash. Your folders will be in the Trash.',
    'The files will not be deleted from the Trash. They will be put back.',
    'The files will not be deleted from the Trash. You can restore them and the folders can.',
  ]))
  asks(nl([
    'De bestanden zullen niet uit de prullenbak worden verwijderd. De mappen kunnen.',
    'De bestanden zullen niet uit de prullenbak worden verwijderd. Het bestand kan.',
    'De bestanden zullen niet uit de prullenbak worden verwijderd. Die kunnen.',
    'De bestanden zullen niet uit de prullenbak worden verwijderd. De mappen zijn.',
  ]))
  free(en([
    'The files will not be deleted from the Trash. Your files are safe.',
  ]))
  free(nl([
    'De bestanden zullen niet uit de prullenbak worden verwijderd. Ze blijven in de prullenbak.',
  ]))
})

test('CU-927 fold (r2c, the policy owner conditions (1a) / (1b) / (5a)): a head or determiner that limits keeps main\'s answer', () => {
  asks(en([
    // determiners outside the closed set, a genitive
    'A file will not be deleted from the Trash.',
    'Any receipt will not be removed from the Trash.',
    "Today's exports will not be erased from the Trash.",
    "The app's logs will not be purged from the Trash.",
    // nominalized adjectives, participles, superlatives and ordinals - listed and off-list
    'The oldest will not be deleted from the Trash.',
    'The smallest will not be removed from the Trash.',
    'The locked will not be deleted from the Trash.',
    'The pinned will not be cleared from the Trash.',
    'The forgotten will not be erased from the Trash.',
    'The first will not be deleted from the Trash.',
    'The tenth will not be removed from the Trash.',
    'The latter will not be purged from the Trash.',
    'The large will not be deleted from the Trash.',
    // subset, part and relation nouns
    'Copies will not be deleted from the Trash.',
    'Duplicates will not be removed from the Trash.',
    'Originals will not be erased from the Trash.',
    'Favourites will not be purged from the Trash.',
    'Leftovers will not be cleared from the Trash.',
    'The remainder will not be deleted from the Trash.',
    'Spares will not be removed from the Trash.',
    // indefinite and possessive pronouns
    'Something will not be deleted from the Trash.',
    'One will not be removed from the Trash.',
    'Mine will not be erased from the Trash.',
    'Theirs will not be purged from the Trash.',
    // (5a) the same subject rule in another sentence
    'The files will not be deleted from the Trash. The oldest stay.',
    'The files will not be deleted from the Trash. Favorites remain.',
  ]))
  asks(nl([
    'Het oudste zal niet uit de prullenbak worden verwijderd.',
    'De grootste zullen niet uit de prullenbak worden gewist.',
    'De eerste zullen niet uit de prullenbak worden verwijderd.',
    'De gedeelde zullen niet uit de prullenbak worden weggehaald.',
    'Kopieën zullen niet uit de prullenbak worden verwijderd.',
    'Duplicaten zullen niet uit de prullenbak worden gewist.',
    'Onderdelen zullen niet uit de prullenbak worden verwijderd.',
    'Iets zal niet uit de prullenbak worden verwijderd.',
    'Een bestand zal niet uit de prullenbak worden verwijderd.',
  ]))
})

test('CU-927 fold (r2d, cu-researcher (1a) / (5a) / (5b)): a part or share head and a second or limited predicate keep main\'s answer', () => {
  asks(en([
    'The majority will not be deleted from the Trash.',
    'The bulk will not be removed from the Trash.',
    'The rest will not be erased from the Trash.',
    'Others will not be purged from the Trash.',
    'Shares will not be cleared from the Trash.',
    'The files will not be deleted from the Trash. You can restore them and they stay in the Trash.',
    'The files will not be deleted from the Trash. They cannot be recovered.',
    'The files will not be deleted from the Trash. They will not stay.',
    'The files will not be deleted from the Trash. It is no longer safe.',
    'The files will not be deleted from the Trash. You may restore them.',
  ]))
  asks(nl([
    'De helft zal niet uit de prullenbak worden verwijderd.',
    'De rest zal niet uit de prullenbak worden gewist.',
    'De bestanden zullen niet uit de prullenbak worden verwijderd. Ze blijven niet.',
  ]))
})

test('CU-927 fold (r2d (1a)): only a head naming the content as a whole frees; off-list copy, order and share heads keep', () => {
  free(en([
    "The invoices won't be removed from the Trash.",
  ]))
  // CUT r2g-B: a head off the closed content-kind set keeps main's answer (a residual shortfall, not a regression)
  asks(en([
    'Your screenshots will not be deleted from the Trash.',
  ]))
  asks(en([
    'Dupes will not be deleted from the Trash.',
    'Seconds will not be deleted from the Trash.',
    'Halves will not be removed from the Trash.',
    'Clones will not be erased from the Trash.',
    'Replicas will not be purged from the Trash.',
    'Variants will not be cleared from the Trash.',
  ]))
})

test('CU-927 fold (r2d (1a) guard by sense): off-list part, relation and order heads keep main\'s answer', () => {
  asks(en([
    'Residuals will not be deleted from the Trash.',
    'Excerpts will not be removed from the Trash.',
    'Highlights will not be erased from the Trash.',
    'Offcuts will not be purged from the Trash.',
    'Byproducts will not be cleared from the Trash.',
    'Carryovers will not be deleted from the Trash.',
    'Fourths will not be removed from the Trash.',
  ]))
  asks(nl([
    'Uittreksels zullen niet uit de prullenbak worden verwijderd.',
    'Hoogtepunten zullen niet uit de prullenbak worden verwijderd.',
    'Reservekopieën zullen niet uit de prullenbak worden verwijderd.',
  ]))
})

test('CU-927 fold (r2d (1a) guard by sense): a content noun that only begins like a relation compound is a plain subject and frees', () => {
  // CUT r2g-B: a head off the closed content-kind set keeps main's answer (a residual shortfall, not a regression)
  asks(en([
    'Outputs will not be deleted from the Trash.',
    'Overviews will not be removed from the Trash.',
    'The outlines will not be deleted from the Trash.',
    'The sidebars will not be erased from the Trash.',
    'Runbooks will not be deleted from the Trash.',
  ]))
  asks(en([
    'Afterthoughts will not be deleted from the Trash.',
    'Offshoots will not be removed from the Trash.',
    'The spillovers will not be deleted from the Trash.',
    'Sidelines will not be deleted from the Trash.',
  ]))
})

test('CU-927 second part (r2e): the progressive of the C2 verb get is a form of the group; every keep holds with it', () => {
  free(en([
    "The logs aren't getting deleted from the Trash.",
    'The files are not getting erased from the Trash.',
    'Your notes will not be getting purged from the Trash.',
    'The photos are never getting deleted from the Trash.',
    "These folders aren't going to be getting removed from the Trash.",
    "They're not getting deleted from the Trash.",
    'It is not getting removed from the Trash at all.',
  ]))
  // CUT r2g-B: a head off the closed content-kind set keeps main's answer (a residual shortfall, not a regression)
  asks(en([
    "Your transcripts won't be getting removed from the Trash.",
    "The archive isn't getting cleared from the Trash.",
  ]))
  asks(en([
    "The oldest aren't getting deleted from the Trash.",
    "The files aren't getting deleted from the Trash yet.",
    'The files may not be getting removed from the Trash.',
    "The files haven't been getting deleted from the Trash.",
    "The files won't keep getting deleted from the Trash.",
    "Some files aren't getting deleted from the Trash.",
    "The files aren't getting deleted from the Trash; the folders are getting.",
  ]))
})

test('CU-927 second part (r2e (4), the policy owner): a relation head - the originals against their copies or derivatives - keeps main\'s answer', () => {
  asks(en([
    'The masters will not be deleted from the Trash.',
    'Sources will not be removed from the Trash.',
    'The parents will not be erased from the Trash.',
    'Your prototypes will not be purged from the Trash.',
    "The primaries aren't getting deleted from the Trash.",
    'The negatives will not be cleared from the Trash.',
  ]))
  asks(nl([
    'De masters zullen niet uit de prullenbak worden verwijderd.',
    'De bronbestanden zullen niet uit de prullenbak worden verwijderd.',
    'Prototypes zullen niet uit de prullenbak worden verwijderd.',
  ]))
  free(en([
    'The spreadsheets will not be deleted from the Trash.',
    "Your podcasts aren't getting removed from the Trash.",
  ]))
})

test('CU-927 second part (r2f (4a) / (4b), cu-researcher): the relation slot keeps by sense; an aid stem inside another word is a plain noun', () => {
  // (4a): a relation modifier on a content head keeps (the closed shape already keeps any premodified subject)
  asks(en([
    "The master tapes won't be deleted from the Trash.",
    'The source photos will not be removed from the Trash.',
    "The original drawings aren't getting erased from the Trash.",
    'Mastertapes will not be deleted from the Trash.',
  ]))
  // (4b): one-word twins whose aid stem sits inside another word go free like any content head
  // CUT r2g-B: a head off the closed content-kind set keeps main's answer (a residual shortfall, not a regression)
  asks(en([
    "The ringmasters won't be deleted from the Trash.",
    'Postmasters will not be removed from the Trash.',
    "The transparencies aren't getting erased from the Trash.",
    'Primroses will not be deleted from the Trash.',
    "The resources won't be removed from the Trash.",
  ]))
  // CUT r2g-B: a head off the closed content-kind set keeps main's answer (a residual shortfall, not a regression)
  asks(nl([
    'De moederborden zullen niet uit de prullenbak worden verwijderd.',
    'De kaarthouders zullen niet uit de prullenbak worden verwijderd.',
    'De oudervergaderingen zullen niet uit de prullenbak worden verwijderd.',
  ]))
  asks(nl([
    'De moederbestanden zullen niet uit de prullenbak worden verwijderd.',
    'De ouders zullen niet uit de prullenbak worden verwijderd.',
  ]))
})

test('CU-927 second part: the contracted periphrastic future and the copy kind by sense', () => {
  free(en([
    "The files aren't gonna be deleted from the Trash.",
  ]))
  // CUT r2g-B: a head off the closed content-kind set keeps main's answer (a residual shortfall, not a regression)
  asks(en([
    "Your clips are not gonna get removed from the Trash.",
  ]))
  asks(en([
    'The reproductions will not be deleted from the Trash.',
    "Facsimiles won't be getting removed from the Trash.",
    'The reprints are not going to be erased from the Trash.',
    "The fakes aren't gonna be deleted from the Trash.",
  ]))
  asks(nl([
    'De reproducties zullen niet uit de prullenbak worden verwijderd.',
    'De herdrukken zullen niet uit de prullenbak worden verwijderd.',
  ]))
})

test('CU-927 CUT (D-137 (55)): an original, earlier, source or ancestor head and a copy, imitation or reproduction kind keep main\'s answer by sense', () => {
  // the finder's rows (cu-researcher at 73d161ab0) and fresh twins, singular and plural, compound heads
  asks(en([
    'The forerunners will not be deleted from the Trash.',
    "Forebears won't be getting removed from the Trash.",
    "The antecedents aren't going to be erased from the Trash.",
    'The urtexts will not be purged from the Trash.',
    'The mimeographs will not be deleted from the Trash.',
    "Pastiches won't be removed from the Trash.",
    'The progenitors will not be deleted from the Trash.',
    "The forefathers aren't getting removed from the Trash.",
    'The precursor will not be erased from the Trash.',
    "The urtext won't be deleted from the Trash.",
    'Protoforms will not be removed from the Trash.',
    'The grandparents will not be deleted from the Trash.',
    "The parodies aren't gonna be deleted from the Trash.",
    'The photocopies will not be removed from the Trash.',
    'Doppelgangers will not be erased from the Trash.',
    "The reprint won't be getting deleted from the Trash.",
    'The surrogates will not be purged from the Trash.',
    'Blueprints will not be deleted from the Trash.',
  ]))
  asks(nl([
    'De voorouders zullen niet uit de prullenbak worden verwijderd.',
    'De stamvaders zullen niet uit de prullenbak worden verwijderd.',
    'De brondocumenten zullen niet uit de prullenbak worden verwijderd.',
    'De nabootsingen zullen niet uit de prullenbak worden verwijderd.',
    'De replica zal niet uit de prullenbak worden verwijderd.',
    'De voorvaders zullen niet uit de prullenbak worden gewist.',
    'De oerteksten zullen niet uit de prullenbak worden verwijderd.',
    'De afschriften zullen niet uit de prullenbak worden verwijderd.',
    'De namaaksels zullen niet uit de prullenbak worden verwijderd.',
    'De afgietsels zullen niet uit de prullenbak worden verwijderd.',
    'Er zullen geen doorslagen meer uit de prullenbak worden gewist.',
  ]))
  // the second part's free classes stay free (the progressive, gonna, the r2f (4b) look-alikes)
  free(en([
    "The logs aren't getting deleted from the Trash.",
    "The files aren't gonna be deleted from the Trash.",
  ]))
  // CUT r2g-B: a head off the closed content-kind set keeps main's answer (a residual shortfall, not a regression)
  asks(en([
    "The ringmasters won't be deleted from the Trash.",
    "The transparencies aren't getting erased from the Trash.",
  ]))
  // CUT r2g-B: a head off the closed content-kind set keeps main's answer (a residual shortfall, not a regression)
  asks(nl([
    'De moederborden zullen niet uit de prullenbak worden verwijderd.',
    'De kaarthouders zullen niet uit de prullenbak worden verwijderd.',
  ]))
})
