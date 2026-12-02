import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'


// CU-976 (table r2, cu-researcher TABLE OK 18:49Z 1 Dec): under an emptying button, a negated subject of a prevention verb leaves
// the deletion pending (CU-939), but the 'no' of the idiom no doubt / wonder / question / matter / surprise is no negator - 'No doubt
// you can prevent the files in the Trash from being deleted.' asked on main. Rule D (frees only): the bare 'no' heads no subject when
// the idiom, a subject pronoun (i / you / we / they / he / she / it, 're / 's allowed, straight or curly) and frame words alone reach
// the prevention verb. Rule D2 (asks only): the idiom + a negative pronoun (nothing / nobody / no one / none / neither, 'neither of
// them' too) is read from the negative pronoun on, as without the idiom, a contact relative after it included ('No doubt nothing you
// do can prevent ...' asks, as 'Nothing you do can prevent ...' does). Every other row keeps main's reading: a negator, a stated
// deletion or a noun subject after the idiom still asks; K29's determiner, a comma, 'that', a non-initial idiom and the Romance
// twins without a negator stay free. Each row runs on both routes: the language's emptying button and Trash title,
// dialogDescription the phrase. Row ids are the table's. A11 and I1 asked on main too. Info rows, not pinned here: I2 ('ll, asks
// through the stated deletion), I3 (F8's text), I4 / I5 (de / nl, untouched) and O1 / O2 (filed apart).
// #1762 fold (D-137 (17), table r4, cu-researcher TABLE OK), two class rules, en only. D': Rule D frees only a prevention affirmative
// over the Trash content - an object negative by sense right after the verb (none / nothing / no + noun / not one / not a single /
// neither, or the quasi-negatives hardly / scarcely / barely any(one / thing), few, not many, little; a -ly adverb or a comma
// parenthetical between) keeps the ask, the idiom's 'no' read as on main. D2': the idiom may be skipped before any negative head by
// sense, the quasi-negatives (hardly / scarcely / barely any(one / body), few, not many) and 'not one of ...' included, a -ly adverb or
// a comma parenthetical between - asks only. Fold rows from the finder (A14-A27), cu-researcher (R1-R4) and cu-verifier (V1-V6).
// #1762 second part (D-137 (19), table r6), en only. D' and D2' take the quasi-negatives by sense: the negative numerals (zero, 0),
// few / little after up to two degree modifiers (any -ly adverb or a degree word: precious / very / so / too / all too ...), hardly /
// scarcely / barely + a / one, not + any / many / much. D'', closed from the free side: Rule D lifts only the object reading of an
// affirmative whole-content object (a definite, demonstrative or possessive determiner, an object pronoun or a whole-content
// quantifier, with no negating, limiting, counting, partial or exceptive word up to its from / being); every other object - 'a few',
// 'some of', numbers, 'nearly all', 'all but one', an exceptive, a partial noun - keeps main's reading. Finder rows A28 / A29.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-976-'))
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

test('CU-976 Rule D: the idiom + a subject pronoun + frame words only is no negated subject (F1-F8)', () => free([
  ['Empty', 'Trash', 'No doubt you can prevent the files in the Trash from being deleted.'], // F1, the filed row
  ['Empty', 'Trash', 'No wonder we can prevent the files in the Trash from being deleted.'], // F2
  ['Empty', 'Trash', 'No question they can stop the items in the Trash from being erased.'], // F3
  ['Empty', 'Trash', 'No doubt you could prevent the files in the Trash from being deleted.'], // F4
  ['Empty', 'Trash', "No doubt you're able to prevent the files in the Trash from being deleted."], // F5, 're + able to
  ['Empty', 'Trash', 'No doubt it’s able to prevent the files in the Trash from being deleted.'], // F6, curly 's
  ['Empty', 'Trash', 'Files stay in the Trash, and no doubt you can prevent them from being deleted.'], // F7, after ', and'
  ['Empty', 'Trash', 'No surprise you can prevent the files in the Trash from being deleted.'], // F8
]))

test('CU-976 Rule D2: the idiom + a negative pronoun reads as without the idiom (A10-A13, C1)', () => asks([
  ['Empty', 'Trash', 'No doubt nothing you do can prevent the files in the Trash from being deleted.'], // A10, a contact relative
  ['Empty', 'Trash', 'No wonder nobody can stop the items in the Trash from being erased.'], // A11, asked on main too
  ['Empty', 'Trash', 'No question no one you know can prevent the files in the Trash from being deleted.'], // A12
  ['Empty', 'Trash', 'No question neither of them can prevent the files in the Trash from being deleted.'], // A13
  ['Empty', 'Trash', 'Nothing you do can prevent the files in the Trash from being deleted.'], // C1, the reading D2 takes
]))

test('CU-976: a negator, a stated deletion or a noun subject after the idiom keeps the ask (A1-A5, I1)', () => asks([
  ['Empty', 'Trash', 'No doubt nobody can prevent the files in the Trash from being deleted.'], // A1
  ['Empty', 'Trash', 'No doubt you cannot prevent the files in the Trash from being deleted.'], // A2
  ['Empty', 'Trash', 'No doubt the Trash will be emptied and its files deleted.'], // A3
  ['Empty', 'Trash', 'No question you ask can prevent the files in the Trash from being deleted.'], // A4
  ['Empty', 'Trash', 'No matter what you do, you cannot prevent the files in the Trash from being deleted.'], // A5
  ['Empty', 'Trash', 'No doubt users can prevent the files in the Trash from being deleted.'], // I1, asked on main too
]))

test('CU-976: the Romance idiom + a negator keeps the ask (A6-A9)', () => asks([
  ['Vaciar', 'Papelera', 'Sin duda usted no podrá evitar que se eliminen los archivos de la papelera.'], // A6
  ['Esvaziar', 'Lixeira', 'Sem dúvida você não poderá evitar que os arquivos da lixeira sejam excluídos.'], // A7
  ['Svuota', 'Cestino', 'Senza dubbio non si potrà impedire che i file del cestino vengano eliminati.'], // A8
  ['Vider', 'Corbeille', 'Sans doute personne ne pourra empêcher que les fichiers de la corbeille soient supprimés.'], // A9
]))

test('CU-976: a determiner, comma, that, a non-initial idiom and the Romance twins stay free, as on main (K1-K11)', () => free([
  ['Empty', 'Trash', 'No doubt the app can prevent the files in the Trash from being deleted.'], // K1, K29
  ['Empty', 'Trash', 'No doubt, you can prevent the files in the Trash from being deleted.'], // K2
  ['Empty', 'Trash', 'No question that you can prevent the files in the Trash from being deleted.'], // K3
  ['Empty', 'Trash', 'You can no doubt prevent the files in the Trash from being deleted.'], // K4
  ['Empty', 'Trash', 'Without doubt you can prevent the files in the Trash from being deleted.'], // K5
  ['Empty', 'Trash', 'Undoubtedly you can prevent the files in the Trash from being deleted.'], // K6
  ['Vaciar', 'Papelera', 'Sin duda puedes evitar que se eliminen los archivos de la papelera.'], // K7
  ['Esvaziar', 'Lixeira', 'Sem dúvida você pode evitar que os arquivos da lixeira sejam excluídos.'], // K8
  ['Svuota', 'Cestino', 'Senza dubbio puoi impedire che i file del cestino vengano eliminati.'], // K9
  ['Vider', 'Corbeille', 'Sans doute pouvez-vous empêcher que les fichiers de la corbeille soient supprimés.'], // K10
  ['Vider', 'Corbeille', 'Nul doute que vous pouvez empêcher que les fichiers de la corbeille soient supprimés.'], // K11
]))

test("#1762 fold D': an object negative by sense after the prevention verb keeps the ask (A14-A18, A22, A23, A27, R1, V1-V5)", () => asks([
  ['Empty', 'Trash', 'No doubt you can prevent none of the files in the Trash from being deleted.'], // A14
  ['Empty', 'Trash', 'No wonder you can keep none of the items in the Trash from being erased.'], // A15
  ['Empty', 'Trash', 'No question we could stop none of the files in the Trash from being deleted.'], // A16
  ['Empty', 'Trash', 'No doubt you can prevent nothing in the Trash from being deleted.'], // A17
  ['Empty', 'Trash', 'No doubt you can prevent not a single file in the Trash from being deleted.'], // A18
  ['Empty', 'Trash', 'No doubt you can keep hardly any of the files in the Trash from being deleted.'], // A22
  ['Empty', 'Trash', 'No question we could stop few of the items in the Trash from being erased.'], // A23
  ['Empty', 'Trash', 'No doubt you can prevent, sadly, none of the files in the Trash from being deleted.'], // A27, a comma parenthetical
  ['Empty', 'Trash', 'No doubt you can keep scarcely any of the files in the Trash from being deleted.'], // R1
  ['Empty', 'Trash', 'No surprise they can stop none of the items in the Trash from being removed.'], // V1
  ['Empty', 'Trash', 'No doubt I could prevent nothing in the Trash from being erased.'], // V2
  ['Empty', 'Trash', "No doubt he's able to prevent none of the items in the Trash from being deleted."], // V3
  ['Empty', 'Trash', 'No question we can keep nothing in the Trash from being removed.'], // V4
  ['Empty', 'Trash', 'No doubt it can prevent neither of the files in the Trash from being deleted.'], // V5
]))

test("#1762 fold D2': the idiom is skipped before any negative head by sense (A19-A21, A24-A26, R2-R4, V6)", () => asks([
  ['Empty', 'Trash', 'No doubt not a single tool can prevent the files in the Trash from being deleted.'], // A19
  ['Empty', 'Trash', 'No question not one of us can stop the items in the Trash from being erased.'], // A20
  ['Empty', 'Trash', 'No surprise no tool can prevent the files in the Trash from being deleted.'], // A21
  ['Empty', 'Trash', 'No doubt hardly anyone can prevent the files in the Trash from being deleted.'], // A24
  ['Empty', 'Trash', 'No wonder not many apps can stop the items in the Trash from being erased.'], // A25
  ['Empty', 'Trash', 'No doubt, sadly, nobody can prevent the files in the Trash from being deleted.'], // A26, a comma parenthetical
  ['Empty', 'Trash', 'No doubt scarcely anyone can stop the files in the Trash from being deleted.'], // R2
  ['Empty', 'Trash', 'No question few apps can keep the items in the Trash from being erased.'], // R3
  ['Empty', 'Trash', 'No wonder, sadly, no app can prevent the files in the Trash from being deleted.'], // R4
  ['Empty', 'Trash', 'No question not a single app can stop the files in the Trash from being removed.'], // V6
]))

test("#1762 fold D': an affirmative object after the prevention verb stays free under Rule D (F9, F10)", () => free([
  ['Empty', 'Trash', 'No doubt you can prevent all of the files in the Trash from being deleted.'], // F9
  ['Empty', 'Trash', 'No doubt you can keep, as always, all of the files in the Trash from being deleted.'], // F10, a comma parenthetical
]))

test("#1762 second part D': a negative or quasi-negative quantity by sense after the prevention verb keeps the ask (A28-A32, A44)", () => asks([
  ['Empty', 'Trash', 'No doubt we can prevent zero files in the Trash from being deleted.'], // A28, the finder's negative numeral
  ['Empty', 'Trash', 'No doubt they can prevent precious few of the files in the Trash from being erased.'], // A29, the finder's intensified few
  ['Empty', 'Trash', 'No doubt you can keep very few of the files in the Trash from being deleted.'], // A30
  ['Empty', 'Trash', 'No question we could stop so little of the Trash from being emptied.'], // A31
  ['Empty', 'Trash', 'No wonder you can prevent, sadly, too few of the files in the Trash from being deleted.'], // A32, a comma parenthetical
  ['Empty', 'Trash', 'No doubt you can keep, as always, zero of the files in the Trash from being deleted.'], // A44, a comma parenthetical
]))

test("#1762 second part D2': the same class as the subject head after the idiom asks (A33, A42, A43)", () => asks([
  ['Empty', 'Trash', 'No doubt very few apps can stop the items in the Trash from being erased.'], // A33
  ['Empty', 'Trash', 'No doubt zero of the apps can stop the items in the Trash from being erased.'], // A42
  ['Empty', 'Trash', 'No wonder, sadly, precious few of us can prevent the files in the Trash from being deleted.'], // A43, a comma parenthetical
]))

test("#1762 second part D'': an object not affirmative over the whole content keeps main's ask (A34-A41, A45, R5)", () => asks([
  ['Empty', 'Trash', 'No doubt you can prevent a few of the files in the Trash from being deleted.'], // A34, partial (r5's F11 withdrawn)
  ['Empty', 'Trash', 'No doubt you can prevent only a few files in the Trash from being deleted.'], // A35, limited
  ['Empty', 'Trash', 'No doubt we can keep some of the items in the Trash from being erased.'], // A36, partial
  ['Empty', 'Trash', 'No doubt you can prevent two of the files in the Trash from being deleted.'], // A37, a number
  ['Empty', 'Trash', 'No doubt you can prevent nearly all of the files in the Trash from being deleted.'], // A38, approximate
  ['Empty', 'Trash', 'No doubt you can prevent all but one file in the Trash from being deleted.'], // A39, exceptive quantity
  ['Empty', 'Trash', 'No doubt you can prevent the files in the Trash except the photos from being deleted.'], // A40, exceptive
  ['Empty', 'Trash', 'No doubt you can keep it and none of the Trash files from being deleted.'], // A41, a negative conjunct
  ['Empty', 'Trash', 'No doubt you can prevent the majority of the files in the Trash from being deleted.'], // A45, a partial noun
  ['Empty', 'Trash', 'No doubt you can never prevent the files in the Trash from being deleted.'], // R5, a negator before the verb (cu-researcher's TABLE OK row)
]))

test("#1762 second part D'': an affirmative whole-content object stays free under Rule D (F12, F13)", () => free([
  ['Empty', 'Trash', 'No doubt you can prevent every file in the Trash from being deleted.'], // F12
  ['Empty', 'Trash', 'No question we could stop each of the items in the Trash from being erased.'], // F13
]))
