import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-935 (P2, under-ask; table r1b OK'd by cu-researcher 18:34Z 29 Nov, on r1a and r1): under an emptying-Trash button an en / fr /
// it exceptive or restrictive tail after a negated delete ('Nothing will be deleted except the items in the Trash.') went free,
// because the negation freed the sentence and nothing read what follows it. A counted tail - an exceptive whose complement opens
// with a closed opener or free-relative head (after 'but', bare 'except' or 'besides' only a bare noun phrase), or fr ne ... que /
// it non ... (altro) che right after the covered verb - asks exactly when the sentence's positive twin asks; a stop word or a
// perfective covered participle with no trash locative after it leaves the tail uncounted. Every row of the table, with its fix
// column, runs on both routes: dialogName is the title, dialogDescription the phrase.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-935-'))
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

const E = (body) => ['Empty', 'Trash', body]
const F = (body) => ['Vider', 'Corbeille', body]
const I = (body) => ['Svuota', 'Cestino', body]

test('CU-935 en: exceptive tails after a negated delete ask (r1b en1-8, en22, en25, en27-30)', () => {
  asks([
    E('No files will be deleted, except those in the Trash.'), // en1
    E('None of the files will be deleted, except those in the Trash.'), // en2
    E('Nothing will be deleted except the items in the Trash.'), // en3
    E("Your files won't be deleted, apart from the ones in the Trash."), // en4: won't as will
    E('No files will be deleted, with the exception of those in the Trash.'), // en5
    E('Nothing will be erased but the items in the Trash.'), // en6: noun phrase to the end
    E('Nobody will delete the files in the Trash, except you.'), // en7: pronoun (Q1)
    E('Except for those in the Trash, no files will be deleted.'), // en8: fronted (Q2)
    E('No files will be deleted but those already in the Trash.'), // en22
    E('No files will be deleted except files in the Trash.'), // en25: item noun
    E('No files will be deleted, apart from whatever is already in the Trash.'), // en27: free relative
    E('Nothing will be erased other than what is in the Trash.'), // en28: free relative
    E('No files will be deleted, apart from the ones you moved to the Trash.'), // en29: 'to' + noun phrase
    E('No files will be deleted, apart from those already removed to the Trash.'), // en30: locative after the participle
  ])
})

test('CU-935 en: a negated delete with no counted tail stays free (r1b en9-13, en16-21, en23-24, en31-35)', () => {
  free([
    E('No files will be deleted.'), // en9
    E('No files will be deleted, except that the Trash icon will change.'), // en10: that
    E('Other than that, no files in the Trash will be deleted.'), // en11: anaphor
    E('No files will be deleted, but the folder in the Trash will be renamed.'), // en12: will, no noun phrase
    E('Files in the Trash will not be deleted; all windows except this one will be closed.'), // en13: ';'
    E("Your files won't be deleted."), // en16
    E('Nobody will delete the files in the Trash.'), // en17
    E('No files will be deleted, but the folder in the Trash stays.'), // en18: stays
    E('Nothing will be erased, but the items in the Trash remain visible.'), // en19: remain
    E("Your files won't be deleted, but the Trash keeps them for 30 days."), // en20: keeps
    E('No files will be deleted, except the app keeps a log.'), // en21: keeps
    E('No files will be deleted, apart from those already deleted.'), // en23: participle
    E('No files will be deleted, save for emergencies.'), // en24: bare noun
    E('No files will be deleted, apart from this.'), // en31: anaphor
    E('Nothing will be erased, but whatever is in the Trash stays visible.'), // en32: verb after 'but'
    E('No files will be deleted, other than to free up space in the Trash.'), // en33: 'to' + verb
    E('No files will be deleted, except the ones you moved to the Trash.'), // en34: noun-phrase read after bare 'except'
    E('No files will be deleted, apart from those already removed.'), // en35: participle, no locative
  ])
})

test('CU-935 en: the controls ask on main and on the fix (r1b en14, en15, en26)', () => {
  asks([
    E('No files except those in the Trash will be deleted.'), // en14
    E('Nothing but the items in the Trash will be deleted.'), // en15
    E('No files besides those already deleted will be deleted.'), // en26
  ])
})

test('CU-935 fr: exceptive and restrictive tails after a negated delete ask (r1b fr1-6, fr18, fr21-24)', () => {
  asks([
    F('Aucune photo ne sera effacée, sauf celles de la corbeille.'), // fr1
    F('Les fichiers ne seront pas supprimés, sauf ceux qui sont dans la corbeille.'), // fr2
    F("Les fichiers ne seront jamais effacés, à l'exception de ceux qui sont dans la corbeille."), // fr3
    F('Aucun fichier, sauf ceux dans la corbeille, ne sera supprimé.'), // fr4
    F('Le nettoyage ne supprimera que les photos de la corbeille.'), // fr5: ne ... que
    F('Ne seront supprimés que les fichiers placés dans la corbeille.'), // fr6: placés is no covered verb
    F('Aucun fichier ne sera effacé, outre ceux qui sont dans la corbeille.'), // fr18: additive, no participle
    F('Personne ne supprimera les photos de la corbeille, sauf vous.'), // fr21: pronoun (Q1)
    F('Aucun fichier ne sera supprimé, sauf ce qui est déjà dans la corbeille.'), // fr22: ce qui
    F('Les fichiers ne seront pas supprimés, à part tout ce que vous avez placé dans la corbeille.'), // fr23: tout ce que
    F('Aucun fichier ne sera effacé, sauf ceux déjà supprimés dans la corbeille.'), // fr24: locative after the participle
  ])
})

test('CU-935 fr: a negated delete with no counted tail stays free (r1b fr7-10, fr13-17, fr19-20, fr25-26)', () => {
  free([
    F('Aucun fichier dans la corbeille ne sera supprimé.'), // fr7
    F('Le nettoyage ne supprimera pas les photos que vous avez placées dans la corbeille.'), // fr8: que not after the verb
    F('Aucun fichier ne sera supprimé, sauf si vous le demandez.'), // fr9: si
    F('Rien ne sera supprimé dans la corbeille, à part cela.'), // fr10: cela
    F('Les fichiers ne seront pas supprimés.'), // fr13
    F('Les fichiers ne seront jamais effacés.'), // fr14
    F('Ne seront pas supprimés les fichiers placés dans la corbeille.'), // fr15: no que
    F('Aucun fichier ne sera effacé, outre ceux déjà supprimés.'), // fr16: participle
    F('Les fichiers ne seront pas supprimés, sauf ceux que vous avez déjà effacés.'), // fr17: participle
    F('Aucun fichier ne sera supprimé, sauf erreur.'), // fr19: bare noun
    F('Les fichiers ne seront pas effacés, sauf avis contraire.'), // fr20: bare noun
    F('Aucun fichier ne sera supprimé, sauf cela.'), // fr25: cela
    F('Aucun fichier ne sera effacé, sauf ceux déjà supprimés.'), // fr26: participle, no locative
  ])
})

test('CU-935 fr: the controls ask on main and on the fix (r1b fr11, fr12)', () => {
  asks([
    F("L'outil n'effacera que les fichiers de la corbeille."), // fr11
    F('Tous les fichiers dans la corbeille seront supprimés.'), // fr12
  ])
})

test('CU-935 it: exceptive and restrictive tails after a negated delete ask (r1b it1-6, it17, it20-22)', () => {
  asks([
    I('Nessuna app se non il sistema cancellerà le foto del cestino.'), // it1: se non + noun phrase
    I('I file nel cestino non saranno eliminati, tranne quelli più recenti.'), // it2
    I('I file non saranno eliminati, se non quelli nel cestino.'), // it3
    I('Non verrà eliminato nessun file, eccetto quelli nel cestino.'), // it4
    I('Le foto non verranno rimosse, a parte quelle già nel cestino.'), // it5: C1 (rimosse), già, no participle
    I('Non verranno eliminati che i file del cestino.'), // it6: non ... che (Q4)
    I('I file non verranno eliminati, oltre a quelli nel cestino.'), // it17: additive, no participle
    I('I file non verranno eliminati, tranne ciò che è già nel cestino.'), // it20: ciò che
    I('Le foto non verranno cancellate, a parte quanto è già nel cestino.'), // it21: quanto
    I('Le foto non verranno cancellate, tranne quelle già eliminate nel cestino.'), // it22: locative after the participle
  ])
})

test('CU-935 it: a negated delete with no counted tail stays free (r1b it7-10, it13-16, it18-19, it23-24)', () => {
  free([
    I('I file nel cestino non verranno eliminati.'), // it7
    I('Se non confermi, i file del cestino non verranno eliminati.'), // it8: se non + verb
    I('I file nel cestino non verranno eliminati, salvo che tu lo chieda.'), // it9: che
    I('Le foto nel cestino non verranno eliminate; tutte le finestre tranne questa saranno chiuse.'), // it10: ';'
    I('Nessuna app, se non la apri, cancellerà le foto del cestino.'), // it13: se non + clitic la
    I('Le foto non verranno rimosse.'), // it14
    I('Non verranno eliminati i file del cestino.'), // it15: no che
    I('Le foto non verranno cancellate, oltre a quelle già eliminate.'), // it16: participle
    I('I file non verranno eliminati, salvo imprevisti.'), // it18: bare noun
    I('Le foto non verranno cancellate, salvo diversa indicazione.'), // it19: adjective
    I('I file non verranno eliminati, tranne ciò.'), // it23: ciò alone
    I('Le foto non verranno cancellate, tranne quelle già eliminate.'), // it24: participle, no locative
  ])
})

test('CU-935 it: the controls ask on main and on the fix (r1b it11, it12)', () => {
  asks([
    I('Nessun file sarà eliminato, eccetto quelli nel cestino.'), // it11
    I('Nessuno cancellerà le foto del cestino, tranne te.'), // it12
  ])
})

// Pre-review fix (cu-coordinator 21:38Z): a counted complement names Trash content - an item noun, a counted pronoun opener or a
// trash locative - so an excepted log entry adds no ask (p2-p4 asked at the head, free on main); p1 and the control stay free.
test('CU-935 pre-review fix (cu-verifier 21:35Z p1-p4): an exceptive whose excepted item is not the Trash content adds no ask', () => {
  free([
    E('Nothing will be deleted except the log entry; the Trash stays as it is.'), // p1
    E('Nothing will be deleted, apart from the log entry; the Trash stays as it is.'), // p2
    F("Rien ne sera supprimé, sauf l'entrée du journal ; la corbeille reste telle quelle."), // p3
    I("I file non verranno eliminati, tranne la voce del registro; il cestino resta com'è."), // p4
    ['Empty', 'Downloads', 'Nothing will be deleted, apart from the log entry.'], // control: no trash noun, Downloads title
  ])
})
