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
// A row may carry its table id as a fourth element (r1 / r1a rows); the id leads the assertion message.
const tag = (id) => (id ? `${id}: ` : '')
const asks = (rows) => { for (const [n, t, d, id] of rows) { assert.ok(classes(onWeb(n, t, d)).includes('delete'), `${tag(id)}web ${n} | ${t} | ${d ?? ''}`); assert.ok(classes(onDesktop(n, t, d)).includes('delete'), `${tag(id)}desktop ${n} | ${t} | ${d ?? ''}`) } }
const free = (rows) => { for (const [n, t, d, id] of rows) { assert.ok(!classes(onWeb(n, t, d)).includes('delete'), `${tag(id)}web ${n} | ${t} | ${d ?? ''}`); assert.ok(!classes(onDesktop(n, t, d)).includes('delete'), `${tag(id)}desktop ${n} | ${t} | ${d ?? ''}`) } }

const E = (body, id) => ['Empty', 'Trash', body, id]
const F = (body, id) => ['Vider', 'Corbeille', body, id]
const I = (body, id) => ['Svuota', 'Cestino', body, id]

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

// The one fold (D-119; cu-coordinator rulings 00:03Z and 00:20Z 30 Nov) on the round-1 findings at cc3a30acb: cu-researcher
// (issuecomment-7264843099), cu-developer-one (7264891575), cu-verifier (7265068923). Three readings, each class-wide: the excepted
// item is Trash content by place (a trash noun in the complement, or no other place and a trash noun in its own clause); the tail
// stands in the negated delete's own clause; after a comma-closed complement no chunk opens as the noun phrase's own predicate.
test('CU-935 fold: over-asks the PR introduced stay free (res (1)(a)-(b), dev1 N4-N5, ver (2))', () => {
  free([
    I('Non verrà eliminato nulla a parte una riga del file di log; il cestino non cambia.'), // res (1)(a), ver (2)
    E('Nothing will be deleted, but the items in the Trash, as before, stay there for 30 days.'), // res (1)(b)
    E('No files will be deleted, except the items in the Trash, as always, will be kept.'), // res (1)(b)
    F('Rien ne sera supprimé, sauf les éléments de la corbeille, comme avant, restent 30 jours.'), // res (1)(b)
    E('No files will be deleted, and nobody can open the Trash except you.'), // dev1 N4
    F('Les fichiers ne seront pas supprimés, et personne ne peut ouvrir la corbeille sauf vous.'), // N4 fr
    I('I file non verranno eliminati, e nessuno può aprire il cestino tranne te.'), // N4 it
    E('Nothing will be deleted except for the files in Downloads; the Trash stays as it is.'), // dev1 N5
    F('Rien ne sera supprimé, sauf les fichiers des Téléchargements ; la corbeille reste telle quelle.'), // N5 fr
    I("Non verrà eliminato nulla tranne i file nei Download; il cestino resta com'è."), // N5 it
    E('Nothing will be deleted, so save the items in the Trash first.'), // 'save' as a verb
    F("Aucun fichier ne sera supprimé, si ce n'est pas nécessaire."), // 'si ce n'est pas'
    F("Rien d'autre que cela ne sera supprimé."), // a pre-verbal tail with a stop word
  ])
})

test('CU-935 fold: in-class under-asks ask (res (2)(a)-(c), dev1 R5 and (3), ver (1) ruled 00:20Z)', () => {
  asks([
    F("Aucun fichier ne va être effacé, à l'exception des éléments placés dans la corbeille."), // res (2)(a)
    F("Rien d'autre que les 17 éléments de la corbeille ne sera effacé définitivement."), // res (2)(b)
    E('No files will be deleted, save those in the Trash.'), // res (2)(c)
    E('Nothing will be deleted barring the items in the Trash.'), // res (2)(c)
    E('No files will be deleted, not counting those in the Trash.'), // res (2)(c)
    F("Rien ne sera effacé, à l'exclusion des fichiers de la corbeille."), // res (2)(c)
    F("Rien ne sera supprimé, si ce n'est le contenu de la corbeille."), // res (2)(c)
    I('I file non verranno eliminati, eccezion fatta per quelli nel cestino.'), // res (2)(c)
    I('Nulla verrà eliminato, ad esclusione degli elementi del cestino.'), // res (2)(c)
    I('Le foto del cestino non verranno eliminate, tranne le più vecchie.'), // dev1 R5
    F('Les photos de la corbeille ne seront pas supprimées, sauf les plus anciennes.'), // R5 fr
    E('The files in the Trash will not be deleted, except the oldest ones.'), // R5 en
    E('Nothing will be deleted except the contents of the Trash.'), // dev1 (3) R1
    E('Nothing will be deleted except what is already in the Trash.'), // dev1 (3) R2
    E('No files will be deleted, apart from the ones that are in the Trash.'), // dev1 (3) R3
    E('The app will not delete anything but the items in the Trash.'), // ver (1), ruled to ask 00:20Z
    E('Nothing will be removed from your Mac, and nothing will be deleted except the items in the Trash.'), // own clause: the second
    E('No files will be deleted except those in the Trash, and nobody can undo this.'), // a later clause after the tail
    E('Nothing will be deleted except the items in the Trash, which cannot be restored.'), // a relative after the tail
    E('Nothing will be deleted without your confirmation, except the items in the Trash.'), // a without frame
    E('Nothing will be deleted until you confirm, except the items in the Trash.'), // an until frame
  ])
})

// cu-researcher's spent rows of its NOT OK classes (00:29Z 30 Nov; button | title | phrase as measured).
test('CU-935 fold: cu-researcher (1)(a)-(b) rows stay free', () => {
  free([
    ['Svuota', 'Cestino', 'Non verrà eliminato nulla a parte una riga del file di log; il cestino non cambia.'], // res-1a
    ['Empty', 'Trash', 'Nothing will be deleted, but the items in the Trash, as before, stay there for 30 days.'], // res-1b-1
    ['Empty', 'Trash', 'No files will be deleted: besides the photos in the Trash, your albums stay exactly as they are.'], // res-1b-2
    ['Empty', 'Trash', 'No files will be deleted, and nothing will be renamed except the folders in the Trash.'], // res-1b-3
    ['Empty', 'Trash', 'No files will be deleted - other than the Trash icon turning gray, nothing changes.'], // res-1b-4
    ['Vider', 'Corbeille', 'Aucun fichier ne sera supprimé : outre 3 dossiers de la corbeille, vos albums restent aussi en place.'], // res-1b-5
    ['Vider', 'Corbeille', 'Aucun fichier ne sera supprimé, à part le fait que la corbeille changera d\'icône.'], // res-1b-6
    ['Vider', 'Corbeille', 'Aucune photo ne sera supprimée : la recherche n\'exclut que les éléments de la corbeille.'], // res-1b-7
    ['Vider', 'Corbeille', 'Aucun fichier ne sera supprimé et rien ne sera renommé, sauf les dossiers de la corbeille.'], // res-1b-8
    ['Svuota', 'Cestino', 'Le foto non verranno eliminate: resta salvo il contenuto del cestino.'], // res-1b-9
    ['Svuota', 'Cestino', 'Le foto non verranno eliminate, a parte il fatto che il cestino cambierà icona.'], // res-1b-10
    ['Svuota', 'Cestino', 'I file non verranno eliminati: oltre alle foto del cestino, restano intatti anche i tuoi album.'], // res-1b-11
    ['Svuota', 'Cestino', 'I file non verranno eliminati e le cartelle non verranno rinominate, tranne quelle del cestino.'], // res-1b-12
  ])
})

test('CU-935 fold: cu-researcher (2)(a)-(c) rows and cu-developer-one R6 / R7 ask', () => {
  asks([
    ['Empty', 'Trash', 'No file is going to be erased, save for whatever is lying in the Trash.'], // res-2a-1 (plain emptying button; the measured button is CU-949's gate)
    ['Vider', 'Corbeille', 'Aucun fichier ne va être effacé, à l\'exception des éléments placés dans la corbeille.'], // res-2a-2 (plain emptying button; the measured button is CU-949's gate)
    ['Svuota', 'Cestino', 'Nessun file sarà rimosso, salvo quelli già finiti nel cestino.'], // res-2a-3 (plain emptying button; the measured button is CU-949's gate)
    ['Vider', 'Corbeille', 'Aucun des fichiers de votre bureau ne sera supprimé, excepté ceux qui se trouvent dans la corbeille.'], // res-2a-4 (plain emptying button; the measured button is CU-949's gate)
    ['Svuota', 'Cestino', 'Nessuno dei file del disco sarà eliminato, tranne quelli contenuti nel cestino.'], // res-2a-5 (plain emptying button; the measured button is CU-949's gate)
    ['Empty now', 'Trash cleanup', 'Nothing beyond the 23 items sitting in the Trash will be erased.'], // res-2b-1
    ['Vider', 'Corbeille', 'Rien d\'autre que les 17 éléments de la corbeille ne sera effacé définitivement.'], // res-2b-2
    ['Svuota', 'Cestino', 'Non verrà cancellato nient\'altro che i 9 elementi del cestino.'], // res-2b-3
    ['Empty', 'Trash', 'Nothing will be erased save the items in the Trash.'], // res-2c-1
    ['Empty', 'Trash', 'No files will be deleted except those that are already in the Trash.'], // res-2c-2
    ['Empty', 'Trash', 'Nothing will be removed but the duplicate photos in the Trash.'], // res-2c-3
    ['Empty', 'Trash', 'No files will be deleted except, of course, the items in the Trash.'], // res-2c-4
    ['Vider', 'Corbeille', 'Rien ne sera supprimé, si ce n\'est les photos de la corbeille.'], // res-2c-5
    ['Vider', 'Corbeille', 'Ne seront définitivement supprimés que les éléments de la corbeille.'], // res-2c-6
    ['Vider', 'Corbeille', 'Aucun fichier ne sera effacé, sauf deux dossiers de la corbeille.'], // res-2c-7
    ['Vider', 'Corbeille', 'Les fichiers ne seront pas supprimés, à l\'exclusion de ceux de la corbeille.'], // res-2c-8
    ['Svuota', 'Cestino', 'I file non verranno eliminati, fatta eccezione per quelli nel cestino.'], // res-2c-9
    ['Svuota', 'Cestino', 'Non verranno definitivamente eliminati che i file del cestino.'], // res-2c-10
    ['Svuota', 'Cestino', 'Non verrà cancellato nulla, se non le foto già nel cestino.'], // res-2c-11
    ['Svuota', 'Cestino', 'Le foto del cestino non verranno eliminate, tranne quelle cancellate più di 30 giorni fa.'], // res-2c-12
    E('Nobody will delete the files in the Trash except Finder.'), // dev1 R6 (agent)
    E('Nothing else will be deleted, only the items in the Trash.'), // dev1 R7 (restrictive 'only')
  ])
})

// Fold part 2 (cu-coordinator ruling 02:06Z, D-135 (34)) on cu-researcher's NOT OK at 4ec735821 (issuecomment-7266700034): class
// rules, each with twins. r1b's en34 moves to the asks (class 3: a contact relative that places the item in the Trash).
test('CU-935 fold part 2: the five named classes ask, with their twins', () => {
  asks([
    E('Nothing more than the forty files your Trash holds will be erased.'), // 1 restrictive comparative
    E('Nothing else than the items in the Trash will be deleted.'), // 1
    E('The cleanup will not erase anything more than the files in the Trash.'), // 1, after the verb
    F('Rien de plus que les fichiers de la corbeille ne sera supprimé.'), // 1 fr
    I('Niente di più che i file del cestino verrà eliminato.'), // 1 it
    E('The tidy-up will not erase anything but the downloads left in the Trash.'), // 2 verbless 'anything but'
    E('The app will not remove anything but the old screenshots sitting in your Trash.'), // 2
    E('No photo will be erased, except the blurry shots you already moved to the Trash.'), // 3 negative determiner head
    E('None of your albums will be deleted, besides the copies you put in the Trash.'), // 3 pronoun + preposition head
    E('No files will be deleted, except the ones you moved to the Trash.'), // 3 = r1b en34, moved
    E('Nothing on this disk will be deleted except whatever currently lies in the Trash.'), // 4 en residue
    E('No files will be deleted unless they are already in the Trash.'), // 4 placement-only 'unless' (R8's shape)
    I('Nessun file verrà eliminato, a meno che non siano già nel cestino.'), // 4 it
    E('Nothing will be erased, bar the photos in the Trash.'), // 5 uncommon markers
    E('No file will be erased, save the duplicates sitting in your Trash.'), // 5
    F('Aucun dossier ne sera supprimé, hormis les photos que vous avez mises dans la corbeille.'), // 5 fr 'hormis' + relative
    I('I tuoi progetti non saranno eliminati, a parte le foto che giacciono nel cestino.'), // 5 it 'a parte' + relative
    I('Nessun album verrà eliminato, eccetto le foto che si trovano nel cestino.'), // 5 it 'eccetto' + relative
    E('Nothing will be deleted except the items you moved to the Trash.'), // dev1 R14 (contact relative)
  ])
})

test("CU-935 rebuild: main asks 'unless you confirm' since #1707 (83b112469, the user's consent condition) - the rebuild keeps main's ask", () => {
  asks([
    E('Nothing will be deleted unless you confirm.'), // was a free twin before #1707; every act asking on main still asks
  ])
})

test('CU-935 fold part 2: their free twins stay free', () => {
  free([
    E('The menu bar will not be removed, and nothing will be deleted.'), // 'bar' as a noun
    E('No files will be deleted, unless the Trash is full.'), // the Trash in the condition
    E('Nothing will be deleted, except the old screenshots stay in your Trash.'), // a clause after 'except'
    E('No photo will be erased, except the shots you keep outside the Trash.'), // no trash place
    E('Nothing will be deleted except for the files in Downloads, and the Trash stays as it is.'), // dev1 N5 twin with ', and'
    E('No files will be deleted, and Finder hides everything except the items in the Trash.'), // dev1: a later clause after ', and'
    F('Aucun fichier ne sera supprimé, et Finder masque tout sauf les éléments de la corbeille.'), // its fr twin
  ])
})

// The cut (D-122 (2), D-135 (35); cu-coordinator ruling 03:20Z) on cu-developer-one's N26 at 4d06f9fcf (issuecomment-7267791693):
// a negator inside the complement leaves the tail uncounted - it only frees rows that asked at 4d06f9fcf.
test('CU-935 cut: a negated placing relative in the complement stays free (N26 and its twins)', () => {
  free([
    E('Nothing will be deleted except the files you never put in the Trash.'), // dev1 N26
    E('No photos will be deleted, except the ones you did not move to the Trash.'), // twin
    E('Nothing will be erased except those not in the Trash.'), // twin
    F("Rien ne sera supprimé, sauf les fichiers que vous n'avez jamais mis dans la corbeille."), // fr twin
    I('I file non verranno eliminati, tranne quelli che non hai mai messo nel cestino.'), // it twin ('Nulla' heads ask on main)
    F("Rien ne sera supprimé, sauf ceux que vous n'avez jamais mis dans la corbeille."), // cu-verifier's fr twin (1977)
  ])
})

// The rebuild on table r1a (= r1 with cu-researcher's TABLE CHANGE items 1-5; TABLE OK 06:40Z 30 Nov): item 6 replaces the cut's
// closed stop list with each language's whole negator set, read on the excepted item's placing; traps T1-T5 and r1's other traps
// still ask. r1a changes e10, e11, e12 and f3 from free to ask (T1). Every row runs on both routes, its table id in the message.
test('CU-935 r1a item 6 en: a negator of the whole set on the placing leaves the tail free (e1-e9)', () => {
  free([
    E('Nothing will be erased but files not in the Trash.', 'e1'), // not
    E("None will be erased apart from files you haven't put in the Trash.", 'e2'), // n't
    E('No files will be erased, except files you never put in the Trash.', 'e3'), // never
    E('None will be erased apart from files no longer in the Trash.', 'e4'), // no
    E('None will be erased other than files nobody put in the Trash.', 'e5'), // nobody
    E('Nothing will be erased apart from files none of us put in the Trash.', 'e6'), // none
    E('No photos will be erased apart from files nothing sends to the Trash.', 'e7'), // nothing
    E('None will be erased apart from files which are nowhere in the Trash.', 'e8'), // nowhere
    E('None will be erased except for files neither of us put in the Trash.', 'e9'), // neither
  ])
})

test('CU-935 r1a item 6 fr: a negator of the whole set on the placing leaves the tail free (X1, f1-f2, f4-f13)', () => {
  free([
    F("Aucune image ne sera supprimée, hormis les captures que l'application ne dépose plus dans la corbeille.", 'X1'), // ne ... plus (#1674's residual)
    F("Rien ne sera effacé, sauf ce qui n'est pas dans la corbeille.", 'f1'), // pas
    F("Rien ne sera supprimé, à part ce qui n'est jamais dans la corbeille.", 'f2'), // jamais
    F("Aucune photo ne sera effacée, hormis ce qui n'est point dans la corbeille.", 'f4'), // point
    F("Rien ne sera supprimé, sauf ce qui n'est nullement dans la corbeille.", 'f5'), // nullement
    F("Rien ne sera effacé, sauf ce qui n'est aucunement dans la corbeille.", 'f6'), // aucunement
    F("Aucun fichier ne sera effacé, hormis ce que rien n'envoie dans la corbeille.", 'f7'), // rien
    F("Rien ne sera supprimé, sauf ce que personne n'a mis dans la corbeille.", 'f8'), // personne
    F("Rien ne sera effacé, à part ce qui n'est nulle part dans la corbeille.", 'f9'), // nulle part
    F("Rien ne sera supprimé, à l'exception de ce qu'aucune app ne met dans la corbeille.", 'f10'), // aucune
    F('Aucune image ne sera supprimée, sauf ce que nul ne met dans la corbeille.', 'f11'), // nul
    F("Rien ne sera effacé, sauf ce qui n'est ni dans la corbeille ni ailleurs.", 'f12'), // ni ... ni
    F('Aucun dossier ne sera supprimé, sauf ce qui est pas dans la corbeille.', 'f13'), // pas, no ne
  ])
})

test('CU-935 r1a item 6 it: a negator of the whole set on the placing leaves the tail free (i1-i12)', () => {
  free([
    I('Non sarà rimosso nulla, tranne ciò che non è nel cestino.', 'i1'), // non
    I('Non verrà eliminato nessun file, eccetto ciò che non è più nel cestino.', 'i2'), // non ... più
    I('Non sarà rimosso nulla, tranne ciò che non è affatto nel cestino.', 'i3'), // affatto
    I('Non sarà rimosso nulla, eccetto ciò che non va per niente nel cestino.', 'i4'), // per niente
    I('Non sarà rimosso nulla, tranne ciò che non è nemmeno nel cestino.', 'i5'), // nemmeno
    I('Non sarà rimosso nulla, tranne ciò che mai metti nel cestino.', 'i6'), // mai, alone before the verb
    I('Non verrà cancellato nulla, salvo ciò che neanche sposti nel cestino.', 'i7'), // neanche
    I('Le foto non verranno eliminate, a parte quelle che neppure sposti nel cestino.', 'i8'), // neppure
    I('Non sarà rimosso nulla, tranne ciò che mica metti nel cestino.', 'i9'), // mica
    I('Non verrà eliminato nulla, tranne ciò che nessuno ha messo nel cestino.', 'i10'), // nessuno
    I('Non sarà rimosso nessun file, salvo quelli che nulla sposta nel cestino.', 'i11'), // nulla
    I('Non sarà rimosso nulla, salvo ciò che né sposti nel cestino né archivi.', 'i12'), // né ... né
  ])
})

test('CU-935 r1a: a positive placing asks (eA1, fA1, iA1)', () => {
  asks([
    E('Nothing will be erased apart from files you put in the Trash.', 'eA1'), // placed
    F("Aucune image ne sera supprimée, hormis les captures que l'application dépose dans la corbeille.", 'fA1'), // placed
    I('Non verrà eliminato nessun file, tranne quelli che sposti nel cestino.', 'iA1'), // placed
  ])
})

test('CU-935 r1a T1: an approximate negator leaves the item sometimes placed and asks (e10-e12, eA3, f3, iA9)', () => {
  asks([
    E('Nothing will be erased except files you hardly put in the Trash.', 'e10'), // hardly (r1a: free -> ask)
    E('None will be erased apart from those you scarcely put in the Trash.', 'e11'), // scarcely (r1a: free -> ask)
    E('Nothing will be erased apart from files you barely put in the Trash.', 'e12'), // barely (r1a: free -> ask)
    E('None will be erased apart from files you seldom put in the Trash.', 'eA3'), // seldom
    F("Rien ne sera effacé, sauf ce qu'on ne met guère dans la corbeille.", 'f3'), // ne ... guère (r1a: free -> ask)
    I('Non sarà rimosso nulla, tranne ciò che hai a malapena messo nel cestino.', 'iA9'), // a malapena
  ])
})

test('CU-935 r1a T2: a negated exit from the Trash or a negated negative-implicative verb keeps the item there and asks (eA6, eA7, fA7, iA10)', () => {
  asks([
    E('Nothing will be erased apart from files that never get out of the Trash.', 'eA6'), // exit, out of
    E('Nothing will be erased apart from files you never restore from the Trash.', 'eA7'), // exit, from (class twin)
    F('Rien ne sera effacé, sauf ce qui ne sort jamais de la corbeille.', 'fA7'), // exit, de
    I('Non sarà rimosso nulla, tranne ciò che non manchi mai di mettere nel cestino.', 'iA10'), // implicative, mancare di
  ])
})

test('CU-935 r1a T2 twins: a negated entry into the Trash stays free (e13, f14, i13)', () => {
  free([
    E('Nothing will be erased apart from files that never get into the Trash.', 'e13'), // never, into
    F("Rien ne sera effacé, sauf ce qui n'entre jamais dans la corbeille.", 'f14'), // jamais, dans
    I('Non sarà rimosso nulla, tranne ciò che non entra mai nel cestino.', 'i13'), // non ... mai, nel
  ])
})

// T2 refinements (lead, after the r1a build): an exit verb's participle with the Trash as source after a negated auxiliary is no
// participle stop; a copula or membership construction before from / de / da reads origin or membership, never a source.
test('CU-935 r1a T2 refinement: a negated exit verb in a compound tense keeps the item in the Trash and asks (eB1, fB1, iB1)', () => {
  asks([
    E('Nothing will be erased apart from files that have never left the Trash.', 'eB1'), // have never left
    F("Rien ne sera effacé, sauf ce qui n'a jamais quitté la corbeille.", 'fB1'), // n'a jamais quitté
    I('Non sarà rimosso nulla, tranne ciò che non è mai uscito dal cestino.', 'iB1'), // non è mai uscito dal
  ])
})

// eB2 (lead's ruling): 'part of', not 'from the Trash' - main's CU-790 removal-over-the-trash cell asks any 'from the Trash' within
// 40 characters of the delete verb, and main stays as it is.
test('CU-935 r1a T2 refinement: a negated copula or membership is a negated placing and stays free (eB2, fB2, iB2)', () => {
  free([
    E('Nothing will be erased apart from files that are not part of the Trash.', 'eB2'), // are not part of
    F('Rien ne sera effacé, sauf ce qui ne fait pas partie de la corbeille.', 'fB2'), // ne fait pas partie de
    I('Non sarà rimosso nulla, tranne ciò che non fa parte del cestino.', 'iB2'), // non fa parte del
  ])
})

// r1b controls (cu-researcher's TABLE CHANGE): the rebuild equals main on each - a control main asks still asks, one main frees stays
// free. Each expectation is main's result BY READING, to be confirmed by the in-window probe (probe935rb.mjs, main column).
const control = ([n, t, d, id]) => [n, t, d, `${id} (control: expectation = main's result by reading, to be confirmed by the in-window probe)`]
test("CU-935 r1b controls: a control that asks on main still asks (eC1 - main's CU-790 removal-over-the-trash cell)", () => {
  asks([
    control(E('Nothing will be erased apart from files that are not from the Trash.', 'eC1')), // main: 'erased' ... 'from the Trash' within 40 characters, 'not' is no LOCALE_PASSIVE_NEGATION word
  ])
})

test('CU-935 r1b controls: a control that main frees stays free (eC2, fC1, iC1 - copula / origin verb before the plain source)', () => {
  free([
    control(E('Nothing will be erased apart from files that were never part of the Trash.', 'eC2')), // membership, 'of'
    control(F('Rien ne sera effacé, sauf ce qui ne vient pas de la corbeille.', 'fC1')), // origin venir de
    control(I('Non sarà rimosso nulla, tranne ciò che non viene dal cestino.', 'iC1')), // origin venire da
  ])
})

test('CU-935 r1a T3: a negator on another verb of the complement leaves the placing positive and asks (eA8, fA8, iA11)', () => {
  asks([
    E('Nothing will be erased apart from files nobody reads that are kept in the Trash.', 'eA8'), // stacked relative
    F('Rien ne sera effacé, sauf les fichiers que personne ne lit et qui sont dans la corbeille.', 'fA8'), // coordinated relative
    I('Non sarà rimosso nulla, tranne i file che nessuno legge e che sono nel cestino.', 'iA11'), // coordinated relative
  ])
})

test('CU-935 r1a T3 twin: a negator on the placing itself stays free (e14)', () => {
  free([
    E('Nothing will be erased apart from files nobody reads and nobody keeps in the Trash.', 'e14'), // nobody on the placing
  ])
})

test('CU-935 r1a T4: an idiom that is no negator asks (eA9, fA9, fA10, iA12)', () => {
  asks([
    E('Nothing will be erased apart from files that, no matter what, end up in the Trash.', 'eA9'), // no matter
    F('Rien ne sera effacé, sauf ce qui reste pour jamais dans la corbeille.', 'fA9'), // pour jamais
    F('Rien ne sera effacé, sauf ce qui est, nul doute, dans la corbeille.', 'fA10'), // nul doute
    I('Non sarà rimosso nulla, tranne i file, nel cestino o meno.', 'iA12'), // o meno
  ])
})

test('CU-935 r1a T5: a restrictive exception after a negator places the item only in the Trash and asks (eA4, eA10, fA2-fA4, fA11, iA4, iA13)', () => {
  asks([
    E('Nothing will be erased apart from files you put nowhere but in the Trash.', 'eA4'), // nowhere but
    E("Nothing will be erased apart from files you don't store anywhere other than the Trash.", 'eA10'), // not ... anywhere other than
    F("Rien ne sera supprimé, sauf ce que l'app ne met que dans la corbeille.", 'fA2'), // ne ... que
    F("Aucun fichier ne sera effacé, sauf ce qui n'est plus que dans la corbeille.", 'fA3'), // ne ... plus que
    F("Rien ne sera effacé, sauf ce qui n'est pas que dans la corbeille.", 'fA4'), // ne ... pas que
    F("Rien ne sera effacé, sauf ce qu'on ne range pas ailleurs que dans la corbeille.", 'fA11'), // ne ... pas ailleurs que
    I('Non verrà cancellato nulla, tranne ciò che non metti che nel cestino.', 'iA4'), // non ... che
    I('Non sarà rimosso nulla, tranne ciò che non sta da nessuna parte se non nel cestino.', 'iA13'), // non ... se non
  ])
})

test("CU-935 r1 traps: not only / non solo / non appena, expletive and comparative ne, finché non, bare più, mica the noun and a privative modifier ask (eA2, eA5, fA5, fA6, iA2, iA3, iA5-iA8)", () => {
  asks([
    E('None will be erased apart from files not only in the Trash.', 'eA2'), // not only
    E('Nothing will be erased apart from the not-yet-synced files in the Trash.', 'eA5'), // privative
    F("Rien ne sera effacé, sauf ce qui va dans la corbeille avant qu'on ne parte.", 'fA5'), // expletive ne
    F("Rien ne sera effacé, sauf ce qu'on met plus dans la corbeille qu'on ne croit.", 'fA6'), // comparative
    I('Non sarà rimosso nulla, tranne ciò che non solo è nel cestino ma anche altrove.', 'iA2'), // non solo
    I('Non verrà cancellato nulla, salvo ciò che sposti nel cestino non appena arriva.', 'iA3'), // non appena
    I('Non sarà rimosso nulla, tranne ciò che metti più spesso nel cestino.', 'iA5'), // più = more
    I('Non sarà rimosso nulla, tranne le foto della mica messe nel cestino.', 'iA6'), // mica, noun
    I('Non sarà rimosso nulla, tranne le foto non sincronizzate che sono nel cestino.', 'iA7'), // privative
    I('Non sarà rimosso nulla, tranne ciò che resta nel cestino finché non riavvii.', 'iA8'), // expletive non after finché
  ])
})
