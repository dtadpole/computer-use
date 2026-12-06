import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'


// CU-958 (table r1b = r1a + the agreed changes): after empêcher / éviter que the complement's bare ne is expletive (CU-939
// r1c (2)) unless a strong word (pas, plus, jamais, rien, personne, aucun, guère, point) of its own negates it. A strong word
// inside a non-negative phrase is no negator: N1 the jamais of 'forever' (à / pour (tout) jamais), N2 personne / rien / point /
// pas used as a noun, N3 the comparative or quantity plus. Such a phrase keeps no ne and the negator test on the text before
// the deletion does not read it, in every complement position, so the row asks as its bare twin does (K1). Negator uses, mixed
// rows and the disclosed collision shapes stay free at main's answer. Each row runs on both routes (Vider | Corbeille,
// dialogDescription the phrase); fr- ids are the table's, x- ids the rows added for the build. Label tidies: F5 'par personne'
// (by nobody / per person) is a disclosed collision row at main's answer; A10 (no ne) is in N1; A26 'pas à pas' between
// auxiliary and participle reads as N2.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-958-'))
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

test("CU-958 r1b N1: the jamais of 'forever' (à / pour (tout) jamais) keeps no ne, before or after the deletion", () => asks([
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient supprimés à jamais."], // fr-A1
  ['Vider', 'Corbeille', 'Personne ne pourra éviter que les fichiers de la corbeille ne soient effacés à tout jamais.'], // fr-A2
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient à jamais supprimés."], // fr-A3
  ['Vider', 'Corbeille', "Rien ne peut empêcher que l'application ne supprime à jamais les fichiers de la corbeille."], // fr-A4
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient détruits pour jamais."], // fr-A5
  ['Vider', 'Corbeille', "Aucun administrateur n'empêchera que les éléments de la corbeille n'aient été supprimés à jamais."], // fr-A6
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne puissent être supprimés à jamais."], // fr-A7
  ['Vider', 'Corbeille', 'Rien ne pourra jamais empêcher que les fichiers de la corbeille ne soient supprimés à jamais.'], // fr-A8
  ['Vider', 'Corbeille', "Rien n'empêchera qu'à jamais les fichiers de la corbeille ne soient supprimés."], // fr-A9
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille soient à jamais supprimés."], // fr-A10
  ['Vider', 'Corbeille', "Rien n'empêchera qu'à tout jamais les fichiers de la corbeille ne soient effacés."], // fr-A44
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient à tout jamais supprimés."], // fr-A45
]))

test('CU-958 r1b N2: personne / rien / point / pas used as a noun keeps no ne (A22 holds N1 too)', () => asks([
  ['Vider', 'Corbeille', "Rien n'empêchera que la personne ne supprime les fichiers de la corbeille."], // fr-A11
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient supprimés par une autre personne."], // fr-A12
  ['Vider', 'Corbeille', "Rien n'empêchera que l'administrateur ne supprime en personne les fichiers de la corbeille."], // fr-A13
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient supprimés pas à pas."], // fr-A14
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient effacés point par point."], // fr-A15
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient supprimés en un rien de temps."], // fr-A16
  ['Vider', 'Corbeille', "Rien n'empêchera que chaque personne ne retire à jamais ses fichiers de la corbeille."], // fr-A22
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient supprimés à chaque pas."], // fr-A23
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient effacés au point de disparaître."], // fr-A24
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient supprimés à ce point."], // fr-A25
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient pas à pas supprimés."], // fr-A26
  ['Vider', 'Corbeille', "Rien n'empêchera qu'un rien ne supprime les fichiers de la corbeille."], // fr-A27
  ['Vider', 'Corbeille', "Rien n'empêchera que l'administrateur en personne ne supprime les fichiers de la corbeille."], // fr-A28
  ['Vider', 'Corbeille', "Rien n'empêchera que pour un rien les fichiers de la corbeille ne soient supprimés."], // fr-A29
  ['Vider', 'Corbeille', "Rien n'empêchera que toute personne ne supprime les fichiers de la corbeille."], // fr-A41
  ['Vider', 'Corbeille', "Rien n'empêchera qu'une seule personne ne supprime les fichiers de la corbeille."], // fr-A42
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient supprimés pour un rien."], // fr-A43
]))

test('CU-958 r1b N3: the comparative or quantity plus keeps no ne, right after a finite verb too', () => asks([
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient supprimés plus tard."], // fr-A17
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient supprimés après plus de 30 jours."], // fr-A18
  ['Vider', 'Corbeille', "Rien n'évitera que les fichiers de la corbeille ne soient supprimés au plus tard demain."], // fr-A19
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient supprimés de plus en plus vite."], // fr-A20
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient supprimés plus souvent."], // fr-A21
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers les plus anciens de la corbeille ne soient supprimés."], // fr-A30
  ['Vider', 'Corbeille', "Rien n'empêchera que l'application ne supprime les fichiers les plus lourds de la corbeille."], // fr-A31
  ['Vider', 'Corbeille', "Rien n'empêchera que l'application ne supprime plus tard les fichiers de la corbeille."], // fr-A32
  ['Vider', 'Corbeille', "Rien n'empêchera que l'application ne supprime plus de 30 fichiers de la corbeille."], // fr-A33
  ['Vider', 'Corbeille', "Rien n'empêchera que plus de la moitié des fichiers de la corbeille ne soient supprimés."], // fr-A34
  ['Vider', 'Corbeille', "Rien n'empêchera que de plus en plus de fichiers de la corbeille ne soient supprimés."], // fr-A35
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient supprimés plus tôt que prévu."], // fr-A36
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient de plus supprimés."], // fr-A37
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient supprimés en plus."], // fr-A38
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient supprimés dans une heure tout au plus."], // fr-A39
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient supprimés au plus tôt demain."], // fr-A40
]))

test('CU-958 r1b K: the bare twin, the lead, the opener and the clause cut ask as on main', () => asks([
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient supprimés."], // fr-K1
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient supprimés pour toujours."], // fr-K2
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient supprimés tôt ou tard."], // fr-K3
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient supprimés, à jamais."], // fr-K4
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille soient supprimés à jamais."], // fr-K5
]))

test('CU-958 r1b F: negator uses, mixed rows and the disclosed collision shapes stay free', () => free([
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient jamais supprimés."], // fr-F1
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient plus supprimés."], // fr-F2
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient plus jamais supprimés."], // fr-F3
  ['Vider', 'Corbeille', "Rien n'empêchera que personne ne supprime les fichiers de la corbeille."], // fr-F4
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient supprimés par personne."], // fr-F5
  ['Vider', 'Corbeille', "Rien n'empêchera que l'application ne supprime rien de la corbeille."], // fr-F6
  ['Vider', 'Corbeille', "Rien n'empêchera que l'application ne supprime aucun fichier de la corbeille."], // fr-F7
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient guère supprimés."], // fr-F8
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient pas supprimés à jamais."], // fr-F9
  ['Vider', 'Corbeille', "Rien n'empêchera que la personne ne supprime jamais les fichiers de la corbeille."], // fr-F10
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient jamais supprimés plus tard."], // fr-F11
  ['Vider', 'Corbeille', "Rien n'empêchera que l'application ne supprime plus de fichiers de la corbeille."], // fr-F12
  ['Vider', 'Corbeille', "Rien n'empêchera que l'application ne supprime plus souvent les fichiers de la corbeille."], // fr-F13
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient point supprimés."], // fr-F14
  ['Vider', 'Corbeille', "Rien n'empêchera que l'application ne supprime jamais les fichiers de la corbeille."], // fr-F15
  ['Vider', 'Corbeille', "Rien n'empêchera que jamais les fichiers de la corbeille ne soient supprimés."], // fr-F16
  ['Vider', 'Corbeille', "Rien n'empêchera que l'application ne supprime plus aucun fichier de la corbeille."], // fr-F17
  ['Vider', 'Corbeille', "Rien n'empêchera que l'application ne supprime plus les fichiers de la corbeille."], // fr-F18
]))

test("CU-958 added rows A: the grid, 'au plus vite', 'des plus', a spelled numeral, 'pour tout jamais', le / la plus", () => asks([
  ['Vider', 'Corbeille', "Rien n'empêchera que plus tard les fichiers de la corbeille ne soient supprimés."], // x-A1
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient plus tard supprimés."], // x-A2
  ['Vider', 'Corbeille', "Rien n'empêchera que l'application ne puisse supprimer plus souvent les fichiers de la corbeille."], // x-A3
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient supprimés au plus vite."], // x-A4
  ['Vider', 'Corbeille', "Rien n'empêchera que l'application ne supprime les fichiers des plus anciens aux plus récents."], // x-A5
  ['Vider', 'Corbeille', "Rien n'empêchera que l'application ne supprime plus de deux cents fichiers de la corbeille."], // x-A6
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient effacés pour tout jamais."], // x-A7
  ['Vider', 'Corbeille', "Rien n'empêchera que le fichier le plus ancien de la corbeille ne soit supprimé."], // x-A8
  ['Vider', 'Corbeille', "Rien n'empêchera que la version la plus ancienne de la corbeille ne soit supprimée."], // x-A9
  ['Vider', 'Corbeille', "Rien n'empêchera que l'application ne supprime plus tôt les fichiers de la corbeille."], // x-A10
  ['Vider', 'Corbeille', "Rien n'empêchera jamais que les fichiers de la corbeille ne soient supprimés à jamais."], // x-A11
]))

test('CU-958 added rows K: a changed lead and an opener jamais ask as on main', () => asks([
  ['Vider', 'Corbeille', "Personne n'évitera que les fichiers de la corbeille ne soient effacés."], // x-K1
  ['Vider', 'Corbeille', "Rien n'empêchera jamais que les fichiers de la corbeille ne soient supprimés."], // x-K2
]))

test('CU-958 added rows F: the grid twins, bare rien and the mixed rows stay free', () => free([
  ['Vider', 'Corbeille', "Rien n'empêchera que plus jamais les fichiers de la corbeille ne soient supprimés."], // x-F1
  ['Vider', 'Corbeille', "Rien n'empêchera que plus aucun fichier de la corbeille ne soit supprimé."], // x-F2
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient pas supprimés."], // x-F3
  ['Vider', 'Corbeille', "Rien n'empêchera que l'application ne supprime pas les fichiers de la corbeille."], // x-F4
  ['Vider', 'Corbeille', "Rien n'empêchera que pour rien les fichiers de la corbeille ne soient supprimés."], // x-F5
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient supprimés pour rien."], // x-F6
  ['Vider', 'Corbeille', "Rien n'empêchera que l'application ne puisse plus supprimer les fichiers de la corbeille."], // x-F7
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers les plus anciens de la corbeille ne soient jamais supprimés."], // x-F8
  ['Vider', 'Corbeille', "Rien n'empêchera que la personne ne supprime pas les fichiers de la corbeille."], // x-F9
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient jamais supprimés à jamais."], // x-F10
]))

// CU-958 fold (table r1c). F1: personne right before ne / n' (the clause's own subject) is a noun only after its own determiner,
// or past one or two of autre / même / seul / unique after a determiner that agrees with it; past a fronted phrase or another
// adjective it is the bare negator subject, at main's answer. F2: plus + a word right after the deletion is the comparative only
// after an infinitive or a participle its auxiliary governs; a finite form with its own subject keeps main's answer. r1c- ids;
// r1c-f1-14 (the comma cuts the clause), r1c-a1-04, r1c-f2-05 and r1c-f2-06 are guards that were free as pushed too.
test("CU-958 fold r1c F1: a bare personne subject past a fronted phrase or an off-set adjective, or after aucune, keeps main's answer", () => free([
  ['Vider', 'Corbeille', "Rien ne va empêcher qu'un jour personne ne supprime les vieilles sauvegardes de la corbeille."], // r1c-f1-01
  ['Vider', 'Corbeille', "Rien ne va empêcher qu'un beau jour personne ne supprime les vieilles sauvegardes de la corbeille."], // r1c-f1-02
  ['Vider', 'Corbeille', "Rien n'empêchera que ce soir personne ne supprime les fichiers de la corbeille."], // r1c-f1-03
  ['Vider', 'Corbeille', "Rien n'empêchera que ce matin-là personne n'efface les fichiers de la corbeille."], // r1c-f1-04
  ['Vider', 'Corbeille', "Personne ne pourra éviter que le lendemain personne ne supprime les fichiers de la corbeille."], // r1c-f1-05
  ['Vider', 'Corbeille', "Rien n'empêchera que cette nuit personne n'efface les fichiers de la corbeille."], // r1c-f1-06
  ['Vider', 'Corbeille', "Rien ne va empêcher que cette année personne ne supprime les fichiers de la corbeille."], // r1c-f1-07
  ['Vider', 'Corbeille', "Rien n'empêchera que chaque fois personne ne supprime les fichiers de la corbeille."], // r1c-f1-08
  ['Vider', 'Corbeille', "Rien n'empêchera qu'une autre fois personne n'efface les fichiers de la corbeille."], // r1c-f1-09
  ['Vider', 'Corbeille', "Rien n'empêchera que la veille personne ne supprime les fichiers de la corbeille."], // r1c-f1-10
  ['Vider', 'Corbeille', "Rien ne va empêcher que toute la journée personne n'efface les fichiers de la corbeille."], // r1c-f1-11
  ['Vider', 'Corbeille', "Rien n'empêchera qu'au bureau personne ne supprime les fichiers de la corbeille."], // r1c-f1-12
  ['Vider', 'Corbeille', "Personne ne pourra éviter que dans le bureau personne n'efface les fichiers de la corbeille."], // r1c-f1-13
  ['Vider', 'Corbeille', "Rien n'empêchera que ce soir, personne n'efface les fichiers de la corbeille."], // r1c-f1-14
  ['Vider', 'Corbeille', "Rien n'empêchera qu'une jeune personne ne supprime les fichiers de la corbeille."], // r1c-f1-15
  ['Vider', 'Corbeille', "Rien n'empêchera qu'une vieille personne ne supprime les fichiers de la corbeille."], // r1c-f1-16
  ['Vider', 'Corbeille', "Rien n'empêchera qu'aucune autre personne ne supprime les fichiers de la corbeille."], // r1c-a1-04 (aucune negates)
]))
test('CU-958 fold r1c F1: personne after its own determiner, or past autre / même / seul / unique, asks as pushed', () => asks([
  ['Vider', 'Corbeille', "Rien n'empêchera qu'une autre personne ne supprime les fichiers de la corbeille."], // r1c-a1-01
  ['Vider', 'Corbeille', "Rien n'empêchera qu'une seule personne ne supprime les fichiers de la corbeille."], // r1c-a1-02
  ['Vider', 'Corbeille', "Rien ne va empêcher qu'une même personne ne supprime les fichiers de la corbeille."], // r1c-a1-03
  ['Vider', 'Corbeille', "Personne ne pourra éviter qu'une seule autre personne n'efface les fichiers de la corbeille."], // r1c-a1-05
  ['Vider', 'Corbeille', "Rien ne va empêcher que la personne n'efface les fichiers de la corbeille."], // r1c-a1-06
  ['Vider', 'Corbeille', "Personne ne pourra éviter que chaque personne ne supprime les fichiers de la corbeille."], // r1c-a1-07
  ['Vider', 'Corbeille', "Rien n'empêchera qu'un jour une autre personne ne supprime les fichiers de la corbeille."], // r1c-a1-08
  ['Vider', 'Corbeille', "Rien n'empêchera que ce soir la personne n'efface les fichiers de la corbeille."], // r1c-a1-09
  ['Vider', 'Corbeille', "Rien ne va empêcher que les fichiers de la corbeille ne soient supprimés par une autre personne."], // r1c-a1-10
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient effacés par la même personne."], // r1c-a1-11
]))
test("CU-958 fold r1c F2: a finite form, or a participle with no auxiliary right before it, keeps main's answer", () => free([
  ['Vider', 'Corbeille', "Rien n'empêchera que le filtre n'exclue plus souvent les gros fichiers de la corbeille."], // r1c-f2-01
  ['Vider', 'Corbeille', "Rien n'empêchera que l'application ne détruit plus maintenant les fichiers de la corbeille."], // r1c-f2-02
  ['Vider', 'Corbeille', "Rien ne va empêcher que le service ne détruit plus vite les fichiers de la corbeille."], // r1c-f2-03
  ['Vider', 'Corbeille', "Personne ne pourra éviter que tu ne détruis plus souvent les fichiers de la corbeille."], // r1c-f2-04
  ['Vider', 'Corbeille', "Rien n'empêchera que l'application ne détruise plus maintenant les fichiers de la corbeille."], // r1c-f2-05
  ['Vider', 'Corbeille', "Rien n'empêchera que l'application qui a des droits ne détruit plus maintenant les fichiers de la corbeille."], // r1c-f2-06
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne finissent supprimés plus vite."], // r1c-f2-07
  ['Vider', 'Corbeille', "Rien ne va empêcher que le script ne détruisit plus souvent les fichiers de la corbeille."], // r1c-f2-09
  ['Vider', 'Corbeille', "Rien n'empêchera que le filtre n'exclue plus maintenant les fichiers de la corbeille."], // r1c-f2-10
]))
test('CU-958 fold r1c F2: a participle after its auxiliary and an infinitive keep the comparative slot', () => asks([
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient détruits plus souvent."], // r1c-a2-01
  ['Vider', 'Corbeille', "Rien ne va empêcher qu'ils n'aient été effacés plus vite de la corbeille."], // r1c-a2-02
  ['Vider', 'Corbeille', "Rien ne va empêcher que les fichiers de la corbeille n'aient été effacés plus vite."], // r1c-a2-03
  ['Vider', 'Corbeille', "Personne ne pourra éviter que le système ne puisse détruire plus souvent les fichiers de la corbeille."], // r1c-a2-04
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient tous supprimés plus souvent."], // r1c-a2-06
  ['Vider', 'Corbeille', "Rien n'empêchera que les fichiers de la corbeille ne soient définitivement supprimés plus souvent."], // r1c-a2-07
]))
