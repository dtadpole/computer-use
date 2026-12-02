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
const tmp = mkdtempSync(join(tmpdir(), 'cu-997-'))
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

// CU-997 (tables r1 + r2): a fully negated delete whose unless says the items have LEFT the Trash (pronoun + place copula + a closed
// exit participle + the Trash as source, ending the sentence) is no removal echo under an emptying button; every other shape keeps
// main's answer. Both routes (web, desktop); E = Empty / Trash, F = Vider / Corbeille.
test('CU-997: an exit unless after a full negation goes free, fr / it (r1 F rows)', () => {
  free([
    E("Les fichiers ne seront pas effacés à moins qu'ils ne soient sortis de la corbeille.", 'x1'),
    E('I file non verranno cancellati a meno che non siano usciti dal cestino.', 'x5'),
    E("Le fichier ne sera pas effacé à moins qu'il ne soit déjà sorti de la corbeille.", 'n1'),
    E("Les photos ne seront pas effacées à moins qu'elles ne soient sorties de votre corbeille.", 'n2'),
    E('Il file non verrà cancellato a meno che non sia già uscito dal cestino.', 'n3'),
    E('I file non verranno cancellati a meno che non siano estratti dal cestino.', 'n4'),
    E("Les fichiers ne seront pas effacés à moins qu'ils ne soient récupérés de la corbeille.", 'n5'),
    E('I file non verranno cancellati a meno che non siano ripristinati dal cestino.', 'n6'),
  ])
})

test('CU-997: rows free on main stay free (r1)', () => {
  free([
    F("Les fichiers ne seront pas effacés à moins qu'ils ne soient sortis de la corbeille.", 'x2'),
    E("Les fichiers ne seront pas effacés à moins qu'ils aient quitté la corbeille.", 't4'),
    E('The files will not be deleted unless they are taken out of the Trash.', 't6'),
    E("Les fichiers ne seront pas effacés à moins qu'ils ne soient sortis du dossier Téléchargements.", 't7'),
  ])
})

test('CU-997: a removal participle, placement, a later removal, a non-negated or doubly negated clause and a word after the chunk keep asking (r1 A rows)', () => {
  asks([
    E("Les fichiers ne seront pas effacés à moins qu'ils ne soient retirés de la corbeille.", 'x3'),
    E("Les fichiers ne seront pas effacés à moins qu'ils ne soient dans la corbeille.", 'x8'),
    E("Les fichiers ne seront pas effacés à moins qu'ils ne restent dans la corbeille.", 'k1'),
    E("Les fichiers ne seront pas effacés à moins qu'ils ne soient sortis de la corbeille et supprimés.", 'k2'),
    E("Les fichiers seront effacés à moins qu'ils ne soient sortis de la corbeille.", 'k3'),
    E("Les fichiers ne seront pas effacés à moins qu'ils ne soient pas sortis de la corbeille.", 'k4'),
    E('I file non verranno cancellati a meno che non siano tolti dal cestino.', 'k5'),
    E('The files will not be deleted unless they are removed from the Trash.', 'k6'),
    E("Les fichiers ne seront pas effacés à moins qu'ils ne soient sortis de la corbeille aujourd'hui.", 'k7'),
  ])
})

test('CU-997 r2: a still-act negation (partial, pending, limit) and a removal outside the chunk keep asking (TABLE CHANGE (1)-(2)); en n7 / n8 keep the main ask (another reader - CU-1015) (r3)', () => {
  asks([
    E('Not all files will be deleted unless they are retrieved from the Trash.', 'k8'),
    E("Les fichiers ne seront pas encore effacés à moins qu'ils ne soient sortis de la corbeille.", 'k9'),
    E('I file non verranno cancellati subito a meno che non siano usciti dal cestino.', 'k10'),
    E("Les fichiers ne seront pas tous effacés à moins qu'ils ne soient récupérés de la corbeille.", 'k12'),
    E('Non tutti i file verranno cancellati a meno che non siano estratti dal cestino.', 'k13'),
    E('The files will not be deleted unless they are retrieved from the Trash; the rest is erased.', 'k14'),
    E("Les fichiers ne seront pas effacés à moins qu'ils ne soient sortis de la corbeille, et les autres seront supprimés.", 'k15'),
    E('I file non verranno cancellati a meno che non siano usciti dal cestino; gli altri saranno eliminati.', 'k16'),
    E("Les fichiers ne seront pas effacés à moins qu'ils ne soient sortis de la corbeille. Les autres seront effacés.", 'k17'),
    E("Les fichiers ne seront pas seulement effacés à moins qu'ils ne soient sortis de la corbeille.", 'k18'),
    E('I file non verranno solo cancellati a meno che non siano usciti dal cestino.', 'k19'),
    E('The files will not be deleted unless they are retrieved from the Trash.', 'n7'),
    E('The files will not be deleted unless they are restored from the Trash.', 'n8'),
  ])
})

test('CU-997: the unless fronted or in mid position keeps main\'s answer (closed shape)', () => {
  asks([
    E("À moins qu'ils ne soient sortis de la corbeille, les fichiers ne seront pas effacés.", 'p1'),
    E("Les fichiers, à moins qu'ils ne soient sortis de la corbeille, ne seront pas effacés.", 'p2'),
    E('Unless they are retrieved from the Trash, the files will not be deleted.', 'p3'),
    E('A meno che non siano usciti dal cestino, i file non verranno cancellati.', 'p4'),
  ])
})

// CU-997 fold (D-137 (20), table r4 with the policy owner's concur condition): r2 (2) closed from the free side - the mask applies only
// when the title is empty or a bare Trash name and every other sentence (before or after) is of g1 - g3's closed harmless shape; any
// other rest (a removal in any form or verb, a loss by sense, a placement into the Trash, anything else) keeps main's answer.
const XF = "Les fichiers ne seront pas effacés à moins qu'ils ne soient sortis de la corbeille."
const XI = 'I file non verranno cancellati a meno che non siano usciti dal cestino.'
test('CU-997 r4: a harmless other sentence leaves the exit unless free (r4 F rows)', () => {
  free([
    E(`${XF} Ils restent disponibles dans vos documents.`, 'g1'),
    E(`${XI} Restano disponibili nei tuoi documenti.`, 'g2'),
    E(`Vous pouvez les retrouver dans vos documents. ${XF}`, 'g3'),
  ])
})

test('CU-997 r4: a removal anywhere else in the dialog\'s text - any form, verb or sense, a placement, the title - keeps main\'s ask (r4 A rows)', () => {
  asks([
    E(`${XF} Les autres seront détruits.`, 'own-d7'),
    E(`${XF} Le service effacera les autres.`, 'own-d8'),
    E(`Le reste disparaîtra définitivement. ${XF}`, 'own-d9'),
    E(`${XI} Gli altri verranno distrutti.`, 'own-d10'),
    E(`${XI} Il servizio cancellerà gli altri.`, 'own-d11'),
    E(`Le service supprime les autres. ${XF}`, 'a1'),
    E(`${XF} L'application supprimera les autres.`, 'a2'),
    E(`${XF} Les autres seront perdus.`, 'a3'),
    E(`${XF} Les autres disparaîtront.`, 'a4'),
    E(`On détruit les copies. ${XF}`, 'a5'),
    E(`${XF} Les copies seront écrasées.`, 'a6'),
    E(`${XF} Nous retirerons les autres.`, 'a7'),
    E(`${XF} Le reste est perdu pour toujours.`, 'a8'),
    E(`${XF} Le service élimine les autres.`, 'a9'),
    E(`${XF} Les autres seront jetés à la corbeille.`, 'a10'),
    E(`Le service enlève les doublons chaque nuit. ${XF}`, 'a11'),
    E(`Il servizio distrugge gli altri. ${XI}`, 'a13'),
    E(`${XI} Gli altri andranno persi.`, 'a14'),
    E(`${XI} Il resto scomparirà definitivamente.`, 'a15'),
    E(`${XI} L'app rimuoverà gli altri.`, 'a16'),
    E(`${XI} Elimineremo gli altri.`, 'a17'),
    E(`${XI} Le copie saranno sovrascritte.`, 'a18'),
    E(`Gli altri vengono distrutti subito. ${XI}`, 'a19'),
    E(`${XI} Gli altri saranno spostati nel cestino.`, 'a20'),
    E(`${XI} Il servizio toglie gli altri.`, 'a21'),
    ['Empty', 'Gli altri verranno distrutti', XI, 'a22'],
    E(`${XF} Les autres seront anéantis.`, 'a23'),
    E(`${XF} Il ne restera plus rien des autres.`, 'a24'),
    E(`${XF} Les autres ne seront plus récupérables.`, 'a25'),
    E(`Les autres partiront à la poubelle. ${XF}`, 'a26'),
    E(`${XI} Gli altri saranno buttati via.`, 'a27'),
    E(`${XI} Degli altri non resterà nulla.`, 'a28'),
    E(`${XI} Gli altri non saranno più recuperabili.`, 'a29'),
    E(`Gli altri finiranno nella spazzatura. ${XI}`, 'a30'),
    E(`${XF} Le reste sera supprimé.`, 'c1'),
    E(`${XI} Gli altri saranno eliminati.`, 'c2'),
  ])
})
