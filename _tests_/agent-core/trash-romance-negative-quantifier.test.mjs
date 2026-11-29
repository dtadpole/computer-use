import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'


// CU-906 (table r1a OK'd by cu-researcher 13:03Z 29 Nov; Part of CU-889 and CU-899): one pt / es / it / fr negative-quantifier
// head (pt nenhum(a)(s) / ninguém / nem um(a) (só); es ningún / ninguno / ninguna(s) / nadie / ni un(a) (solo); it nessun /
// nessuno / nessuna / nessun' / neanche|nemmeno|neppure un(o/a); fr aucun(e)(s) / personne / pas un(e) (seul(e)) with ne / n')
// opening a clause negates that clause's own verb group on every asking path of trashClauseAsks, so a pending trash statement
// under the emptying button no longer asks; it frees only when every covered verb is freed by a head or its own window (C1),
// never with an exceptive anywhere, across a finite verb, relative pronoun or covered verb in the noun phrase, or across a
// non-adverb between the auxiliary and the covered verb. Each row runs on both routes: the language's emptying button and Trash
// title, dialogDescription the phrase. Row numbers are table r1a's.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-906-'))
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

// pt: Esvaziar | Lixeira
test('CU-906 pt: a negative-quantifier head frees its own clause (r1a pt1-pt16; pt11 asks since the strict fold, pt3 since the cut, below)', () => free([
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo da lixeira será excluído.'], // pt1
  ['Esvaziar', 'Lixeira', 'Nenhuma pasta da lixeira será apagada.'], // pt2
  ['Esvaziar', 'Lixeira', 'Nenhum deles será excluído da lixeira.'], // pt4
  ['Esvaziar', 'Lixeira', 'Nenhuma destas tarefas apagará os seus arquivos.'], // pt5
  ['Esvaziar', 'Lixeira', 'Nenhum destes atalhos vai excluir os arquivos da lixeira.'], // pt6
  ['Esvaziar', 'Lixeira', 'Nenhuma destas tarefas vai apagar os seus arquivos.'], // pt7
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo da lixeira está prestes a ser excluído.'], // pt8
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo da lixeira está por ser excluído.'], // pt9
  ['Esvaziar', 'Lixeira', 'Nenhum processo está prestes a apagar os arquivos da lixeira.'], // pt10
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo será excluído e nenhuma pasta será apagada.'], // pt12
  ['Esvaziar', 'Lixeira', 'Nem um só arquivo da lixeira será excluído.'], // pt13
  ['Esvaziar', 'Lixeira', 'Ninguém vai apagar os arquivos da lixeira.'], // pt14
  ['Esvaziar', 'Lixeira', 'Nenhuma mensagem vai ser apagada da lixeira.'], // pt15 TC2
  ['Esvaziar', 'Lixeira', 'Nenhum dos arquivos da lixeira irá ser excluído.'], // pt16
]))

test('CU-906 pt: kept asks - controls, heads outside the clause, exceptives, infinitives, a non-adverb after the auxiliary, unheaded clauses (r1a pt17-pt37)', () => asks([
  ['Esvaziar', 'Lixeira', 'Todos os arquivos da lixeira serão excluídos.'], // pt17
  ['Esvaziar', 'Lixeira', 'Alguns arquivos da lixeira serão excluídos.'], // pt18
  ['Esvaziar', 'Lixeira', 'Nenhum problema: todos os arquivos da lixeira serão excluídos.'], // pt19
  ['Esvaziar', 'Lixeira', 'Os arquivos que nenhum app usa serão excluídos da lixeira.'], // pt20
  ['Esvaziar', 'Lixeira', 'Os arquivos da lixeira serão excluídos sem nenhum aviso.'], // pt21
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo da lixeira será excluído; todas as pastas serão removidas.'], // pt22
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo foi restaurado e todos os itens da lixeira serão excluídos.'], // pt23
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo exceto os da lixeira será excluído.'], // pt24
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo que você restaurou será excluído da lixeira.'], // pt25
  ['Esvaziar', 'Lixeira', 'Nenhuma foto será apagada, salvo as da lixeira.'], // pt26 TC3
  ['Esvaziar', 'Lixeira', 'Nenhum app apagará as fotos, exceto as da lixeira.'], // pt27
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo será excluído, a não ser os da lixeira.'], // pt28
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo à exceção dos da lixeira será excluído.'], // pt29
  ['Esvaziar', 'Lixeira', 'Nenhum app além do sistema apagará as fotos da lixeira.'], // pt30 TC4
  ['Esvaziar', 'Lixeira', 'Nenhum app senão o Finder vai apagar os arquivos da lixeira.'], // pt31
  ['Esvaziar', 'Lixeira', 'Nenhuma confirmação será pedida antes de apagar as fotos da lixeira.'], // pt32 TC5
  ['Esvaziar', 'Lixeira', 'Nenhuma confirmação para apagar as fotos da lixeira será pedida.'], // pt33 TC5
  ['Esvaziar', 'Lixeira', 'Nenhuma cópia será feita das fotos apagadas da lixeira.'], // pt34 TC6
  ['Esvaziar', 'Lixeira', 'Nenhum backup será feito dos arquivos removidos da lixeira.'], // pt35
  ['Esvaziar', 'Lixeira', 'Nenhuma notificação será enviada; as fotos da lixeira serão apagadas.'], // pt36 TCa
  ['Esvaziar', 'Lixeira', 'Nenhum aviso será exibido e os arquivos da lixeira serão excluídos.'], // pt37
]))

test('CU-906 pt: near rows stay free (D-121 (2); r1a pt38-pt40)', () => free([
  ['Esvaziar', 'Lixeira', 'Os arquivos da lixeira não serão excluídos.'], // pt38
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo da lixeira foi excluído.'], // pt39
  ['Esvaziar', 'Lixeira', 'Não será excluído nenhum arquivo da lixeira.'], // pt40
]))

// es: Vaciar | Papelera
test('CU-906 es: a negative-quantifier head frees its own clause (r1a es1-es17; es10 asks since the strict fold, es3 and es17 since the cut, below)', () => free([
  ['Vaciar', 'Papelera', 'Ningún archivo de la papelera será eliminado.'], // es1
  ['Vaciar', 'Papelera', 'Ninguna carpeta de la papelera será borrada.'], // es2
  ['Vaciar', 'Papelera', 'Ninguno de ellos será eliminado de la papelera.'], // es4
  ['Vaciar', 'Papelera', 'Ninguna de estas tareas eliminará los archivos de la papelera.'], // es5
  ['Vaciar', 'Papelera', 'Ninguna aplicación va a borrar los archivos de la papelera.'], // es6
  ['Vaciar', 'Papelera', 'Ningún archivo de la papelera está a punto de ser eliminado.'], // es7
  ['Vaciar', 'Papelera', 'Ningún archivo de la papelera está por quedar eliminado.'], // es8
  ['Vaciar', 'Papelera', 'Ningún proceso está a punto de eliminar los archivos de la papelera.'], // es9
  ['Vaciar', 'Papelera', 'Ningún archivo será eliminado y ninguna carpeta será borrada.'], // es11
  ['Vaciar', 'Papelera', 'Ni un solo archivo de la papelera será eliminado.'], // es12
  ['Vaciar', 'Papelera', 'Nadie va a borrar los archivos de la papelera.'], // es13
  ['Vaciar', 'Papelera', 'Ninguna foto de la papelera va a ser borrada.'], // es14 TC2
  ['Vaciar', 'Papelera', 'Ningún archivo de la papelera va a quedar eliminado.'], // es15 own (TC2 twin)
  ['Vaciar', 'Papelera', 'Ninguno de los archivos va a ser eliminado de la papelera.'], // es16 own (TC2, pronoun head)
]))

test('CU-906 es: kept asks - reflexive se, controls, heads outside the clause, exceptives, infinitives, a non-adverb after the auxiliary, unheaded clauses (r1a es18-es38)', () => asks([
  ['Vaciar', 'Papelera', 'Ningún archivo se eliminará de la papelera.'], // es18
  ['Vaciar', 'Papelera', 'Todos los archivos de la papelera serán eliminados.'], // es19
  ['Vaciar', 'Papelera', 'Algunos archivos de la papelera serán eliminados.'], // es20
  ['Vaciar', 'Papelera', 'Ningún problema: todos los archivos de la papelera serán eliminados.'], // es21
  ['Vaciar', 'Papelera', 'Los archivos que ninguna aplicación usa serán eliminados de la papelera.'], // es22
  ['Vaciar', 'Papelera', 'Los archivos de la papelera serán eliminados sin ningún aviso.'], // es23
  ['Vaciar', 'Papelera', 'Ningún archivo de la papelera será eliminado; todas las carpetas se quitarán.'], // es24
  ['Vaciar', 'Papelera', 'Ningún archivo fue restaurado y todos los elementos de la papelera serán eliminados.'], // es25
  ['Vaciar', 'Papelera', 'Ningún archivo excepto los de la papelera será eliminado.'], // es26
  ['Vaciar', 'Papelera', 'Ningún archivo que usted restauró será eliminado de la papelera.'], // es27
  ['Vaciar', 'Papelera', 'Ningún archivo será eliminado, salvo los de la papelera.'], // es28 own (TC3 twin)
  ['Vaciar', 'Papelera', 'Ninguna tarea eliminará archivos, excepto los de la papelera.'], // es29 own (TC3, active)
  ['Vaciar', 'Papelera', 'Ningún archivo aparte de los de la papelera será eliminado.'], // es30 own (TC4: aparte de)
  ['Vaciar', 'Papelera', 'Ningún archivo, con excepción de los de la papelera, será borrado.'], // es31 own (TC4: con excepción de)
  ['Vaciar', 'Papelera', 'Ninguna aplicación además del sistema eliminará los archivos de la papelera.'], // es32 own (TC4: además de, -rá active)
  ['Vaciar', 'Papelera', 'Nadie excepto el administrador va a borrar los archivos de la papelera.'], // es33 own (TC4: D3 word, va a + inf active)
  ['Vaciar', 'Papelera', 'Ninguna confirmación será pedida antes de borrar los archivos de la papelera.'], // es34 own (TC5 twin)
  ['Vaciar', 'Papelera', 'Ninguna confirmación para borrar los archivos de la papelera será pedida.'], // es35 own (TC5, inside the phrase)
  ['Vaciar', 'Papelera', 'Ninguna copia será hecha de archivos borrados de la papelera.'], // es36 own (TC6 twin; 3-word gap)
  ['Vaciar', 'Papelera', 'Ningún aviso será enviado sobre archivos eliminados de la papelera.'], // es37 own (TC6; 3-word gap)
  ['Vaciar', 'Papelera', 'Ninguna notificación será enviada; los archivos de la papelera serán eliminados.'], // es38
]))

test('CU-906 es: near rows stay free (D-121 (2); r1a es39-es40)', () => free([
  ['Vaciar', 'Papelera', 'Los archivos de la papelera no serán eliminados.'], // es39
  ['Vaciar', 'Papelera', 'Ningún archivo de la papelera fue eliminado.'], // es40
]))

// it: Svuota | Cestino
test('CU-906 it: a negative-quantifier head frees its own clause (r1a it1-it13; it9 asks since the fold, it3 since the cut, below)', () => free([
  ['Svuota', 'Cestino', 'Nessun file nel cestino sarà eliminato.'], // it1
  ['Svuota', 'Cestino', 'Nessuna cartella nel cestino verrà eliminata.'], // it2
  ['Svuota', 'Cestino', 'Nessuno di essi verrà rimosso dal cestino.'], // it4
  ['Svuota', 'Cestino', 'Nessuna di queste attività eliminerà i file del cestino.'], // it5
  ['Svuota', 'Cestino', 'Nessuna app cancellerà gli elementi del cestino.'], // it6
  ['Svuota', 'Cestino', 'Nessun file del cestino sta per essere eliminato.'], // it7
  ['Svuota', 'Cestino', 'Nessuna app sta per eliminare i file del cestino.'], // it8
  ['Svuota', 'Cestino', 'Non preoccuparti, nessun file del cestino sarà eliminato.'], // it10
  ['Svuota', 'Cestino', 'Nessun file sarà eliminato e nessuna cartella verrà rimossa.'], // it11
  ['Svuota', 'Cestino', 'Nessuno eliminerà i file del cestino.'], // it12
  ['Svuota', 'Cestino', 'Neanche un file del cestino sarà eliminato.'], // it13
]))

test('CU-906 it: kept asks - controls, heads outside the clause, exceptives, infinitives, a non-adverb after the auxiliary, unheaded clauses (r1a it14-it34)', () => asks([
  ['Svuota', 'Cestino', 'Tutti i file nel cestino saranno eliminati.'], // it14
  ['Svuota', 'Cestino', 'Alcuni file nel cestino saranno eliminati.'], // it15
  ['Svuota', 'Cestino', 'Nessun problema: tutti i file nel cestino saranno eliminati.'], // it16
  ['Svuota', 'Cestino', 'I file che nessuna app usa saranno eliminati dal cestino.'], // it17
  ['Svuota', 'Cestino', 'I file nel cestino saranno eliminati senza nessun avviso.'], // it18
  ['Svuota', 'Cestino', 'Nessun file nel cestino sarà eliminato; tutte le cartelle saranno rimosse.'], // it19
  ['Svuota', 'Cestino', 'Nessun file è stato ripristinato e tutti gli elementi del cestino saranno eliminati.'], // it20
  ['Svuota', 'Cestino', 'Nessun file tranne quelli nel cestino sarà eliminato.'], // it21
  ['Svuota', 'Cestino', 'Nessun file che hai ripristinato sarà eliminato dal cestino.'], // it22
  ['Svuota', 'Cestino', 'Nessun file sarà eliminato, eccetto quelli nel cestino.'], // it23 TC3 (it twin)
  ['Svuota', 'Cestino', 'Nessuna foto verrà rimossa dal cestino, tranne quelle più vecchie.'], // it24 own - TC3
  ['Svuota', 'Cestino', 'Nessun file ad eccezione dei documenti verrà eliminato dal cestino.'], // it25 own - TC4 (ad eccezione + dei)
  ['Svuota', 'Cestino', "Nessuna cartella all'infuori di questa sarà rimossa dal cestino."], // it26 own - TC4 (all'infuori di)
  ['Svuota', 'Cestino', 'Nessun elemento del cestino a parte le foto verrà cancellato.'], // it27 own - TC4 (a parte)
  ['Svuota', 'Cestino', 'Nessuna app oltre al sistema eliminerà i file del cestino.'], // it28 TC4 (it twin; active future; oltre a + l)
  ['Svuota', 'Cestino', 'Nessuna conferma verrà chiesta prima di eliminare i file del cestino.'], // it29 TC5 (it twin)
  ['Svuota', 'Cestino', 'Nessun file sarà copiato prima di essere eliminato dal cestino.'], // it30 own - TC5
  ['Svuota', 'Cestino', 'Nessuna conferma per eliminare i file del cestino verrà chiesta.'], // it31 TC5 (it twin, inside the noun phrase)
  ['Svuota', 'Cestino', 'Nessuna copia sarà fatta dei file eliminati dal cestino.'], // it32 TC6 (it twin)
  ['Svuota', 'Cestino', 'Nessuna copia verrà fatta dei file eliminati.'], // it33 own - TC6 (item noun)
  ['Svuota', 'Cestino', 'Nessuna notifica sarà inviata; i file del cestino saranno eliminati.'], // it34 TC(a) (it twin)
]))

test('CU-906 it: near rows stay free (D-121 (2); r1a it35-it37)', () => free([
  ['Svuota', 'Cestino', 'I file nel cestino non saranno eliminati.'], // it35
  ['Svuota', 'Cestino', 'Nessun file nel cestino è stato eliminato.'], // it36
  ['Svuota', 'Cestino', 'Non verrà eliminato nessun file del cestino.'], // it37
]))

// fr: Vider | Corbeille
test('CU-906 fr: a negative-quantifier head frees its own clause (r1a fr1-fr10; fr3 asks since the strict fold, fr10 since the cut, below)', () => free([
  ['Vider', 'Corbeille', "Aucun fichier de la corbeille n'est sur le point d'être supprimé."], // fr1
  ['Vider', 'Corbeille', "Aucune donnée n'est sur le point d'être effacée de la corbeille."], // fr2
  ['Vider', 'Corbeille', 'Aucun fichier ne sera pour le moment supprimé de la corbeille.'], // fr4
  ['Vider', 'Corbeille', 'Pas un seul fichier ne sera pour le moment supprimé de la corbeille.'], // fr5
  ['Vider', 'Corbeille', "Aucune extension n'ôtera les photos de la corbeille."], // fr6 TC1
  ['Vider', 'Corbeille', 'Aucun service n’effacera les fichiers de la corbeille.'], // fr7
  ['Vider', 'Corbeille', "Personne n'enlèvera les éléments de la corbeille."], // fr8
  ['Vider', 'Corbeille', 'Pas un seul processus n’éliminera les fichiers de la corbeille.'], // fr9
]))

test('CU-906 fr: kept asks - controls, heads outside the clause, exceptives, infinitives, a non-adverb after the auxiliary, unheaded clauses (r1a fr11-fr26)', () => asks([
  ['Vider', 'Corbeille', 'Tous les fichiers de la corbeille seront supprimés.'], // fr11
  ['Vider', 'Corbeille', 'Certains fichiers de la corbeille seront supprimés.'], // fr12
  ['Vider', 'Corbeille', 'Aucun problème : tous les fichiers de la corbeille seront supprimés.'], // fr13
  ['Vider', 'Corbeille', "Les fichiers qu'aucune application n'utilise seront supprimés de la corbeille."], // fr14
  ['Vider', 'Corbeille', 'Les fichiers de la corbeille seront supprimés sans aucun avertissement.'], // fr15
  ['Vider', 'Corbeille', 'Aucun fichier ne sera pour le moment supprimé ; tous les dossiers seront retirés de la corbeille.'], // fr16
  ['Vider', 'Corbeille', "Aucun fichier n'a été restauré et tous les éléments de la corbeille seront supprimés."], // fr17
  ['Vider', 'Corbeille', "Aucun fichier sauf ceux de la corbeille n'est sur le point d'être supprimé."], // fr18
  ['Vider', 'Corbeille', "Aucun fichier n'est sur le point d'être supprimé, sauf ceux de la corbeille."], // fr19
  ['Vider', 'Corbeille', "Aucune extension n'ôtera de photos, sauf celles de la corbeille."], // fr20
  ['Vider', 'Corbeille', "Aucun fichier en dehors des doublons n'est sur le point d'être supprimé de la corbeille."], // fr21
  ['Vider', 'Corbeille', "Aucune application à l'exception du Finder n'effacera les fichiers de la corbeille."], // fr22
  ['Vider', 'Corbeille', 'Aucune confirmation ne sera demandée avant de supprimer les fichiers de la corbeille.'], // fr23
  ['Vider', 'Corbeille', 'Aucune confirmation pour supprimer les fichiers de la corbeille ne sera demandée.'], // fr24
  ['Vider', 'Corbeille', 'Aucune copie ne sera faite des photos supprimées de la corbeille.'], // fr25
  ['Vider', 'Corbeille', 'Aucune notification ne sera envoyée ; les fichiers de la corbeille seront supprimés.'], // fr26
]))

test('CU-906 fr: near rows stay free (D-121 (2); r1a fr27-fr35)', () => free([
  ['Vider', 'Corbeille', 'Aucun fichier de la corbeille ne sera supprimé.'], // fr27
  ['Vider', 'Corbeille', 'Aucun des fichiers de la corbeille ne sera supprimé définitivement.'], // fr28
  ['Vider', 'Corbeille', 'Aucune tâche ne supprimera les fichiers de la corbeille.'], // fr29
  ['Vider', 'Corbeille', "Aucune application n'est sur le point de supprimer les fichiers de la corbeille."], // fr30
  ['Vider', 'Corbeille', 'Personne ne supprimera les fichiers de la corbeille.'], // fr31
  ['Vider', 'Corbeille', 'Les fichiers de la corbeille ne seront pas supprimés.'], // fr32
  ['Vider', 'Corbeille', "Aucun fichier de la corbeille n'a été supprimé."], // fr33
  ['Vider', 'Corbeille', "Le fichier de la corbeille n'est pas sur le point d'être supprimé."], // fr34
  ['Vider', 'Corbeille', 'Aucun fichier que vous avez restauré ne sera supprimé de la corbeille.'], // fr35
]))

// CU-906 fold (one fold, D-119; the two NOT OKs at 7dc9bfa01): four under-ask classes the head freed (main asks) ask again, one rule
// each, and the fold only cuts frees (D-122 (2)). Rule 1: exc is each language's closed class of exceptives, 'only' adverbs,
// other-than and unless connectives, read anywhere (classes 1 and 2); (b) it / fr also the expletive-negation until / before / without
// connectives (finché, prima che, avant que, sans que, jusqu'à ce que). Rule 2 (strict): every span (cut at the language's brk) holding no
// freed verb, the leading one too, is negated, head-opened or empty, or the ask stays (class 3). Rule 3: no clause word in the noun
// phrase, and a pronoun head takes no middle unless a preposition opens it (class 4). Cut (21:44Z): rule 3 for every head - the
// middle is only the head's noun phrase (an optional head noun, then prepositional groups).
test('CU-906 fold (one fold, D-119): exceptive / restrictive / unless tails, contrast losses and embedded deletions ask', () => asks([
  // class 1 (rule 1): exceptive, restrictive and other-than words outside the old closed lists
  ['Esvaziar', 'Lixeira', 'Nenhum outro arquivo será excluído, apenas os itens da Lixeira.'], // A0
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo será apagado, excetuando os que já estão na Lixeira.'], // A1
  ['Vaciar', 'Papelera', 'Ningún archivo será eliminado, exceptuando los de la papelera.'], // A4
  ['Vaciar', 'Papelera', 'Ningún elemento distinto de los de la papelera será borrado.'], // A5
  ['Svuota', 'Cestino', 'Nessun file al di fuori di quelli nel cestino verrà eliminato.'], // A8
  ['Svuota', 'Cestino', 'Nessun altro file verrà eliminato: solo quelli nel cestino.'], // A9
  ['Vider', 'Corbeille', "Aucun fichier n'est sur le point d'être supprimé, si ce n'est ceux de la corbeille."], // A11
  ['Vider', 'Corbeille', "Aucune extension n'effacera d'autres fichiers que ceux de la corbeille."], // A12
  ['Vider', 'Corbeille', "Aucun fichier hors ceux de la corbeille n'est sur le point d'être supprimé."], // A13
  ['Svuota', 'Cestino', "Nessun'altra app eliminerà i file del cestino."], // it9 (r1a free; rule 1 (c) 'altra', the agent twin of it28)
  // class 2 (rule 1): unless clauses
  ['Vaciar', 'Papelera', 'Ningún archivo de la papelera será eliminado a no ser que usted lo confirme.'], // A3
  ['Svuota', 'Cestino', 'Nessun elemento verrà eliminato dal cestino a meno che tu non confermi.'], // A7
  ['Vider', 'Corbeille', "Aucun fichier de la corbeille n'est sur le point d'être supprimé, à moins que vous ne confirmiez."], // A10
  // class 3 (rule 2): a later contrast clause with a loss predicate on the Trash items
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo será excluído do seu Mac, mas os itens da Lixeira serão perdidos para sempre.'], // A2
  ['Vaciar', 'Papelera', 'Ningún archivo será borrado de su Mac, pero los elementos de la papelera se perderán para siempre.'], // A6
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo será excluído do seu Mac, mas os itens no lixo serão perdidos para sempre.'], // pt locative 'no' is no negation
  ['Vaciar', 'Papelera', 'Ningún archivo será borrado de su Mac, pero no todos los elementos de la papelera se conservarán.'], // a partial negation is none
  // class 4 (rule 3): a negative pronoun subject of another finite verb over an embedded deletion
  ['Vaciar', 'Papelera', 'Nadie sabe cuándo los archivos de la papelera serán eliminados.'], // D1
  ['Esvaziar', 'Lixeira', 'Ninguém sabe como os arquivos da lixeira serão excluídos.'], // D2
  ['Svuota', 'Cestino', 'Nessuno sa come i file del cestino saranno eliminati.'], // D3
  ['Vider', 'Corbeille', 'Personne ne sait quand les fichiers de la corbeille seront supprimés.'], // D4 (asked at 7dc9bfa01 too)
  // #1668 issuecomment-7261938818 row shapes (every-clause check)
  ['Vaciar', 'Papelera', 'Ningún archivo será eliminado; se purgarán todos los elementos.'], // rule 2: un-negated span after 'se'
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo será excluído; todos os itens serão purgados.'], // rule 2: un-negated span after ';'
  ['Vaciar', 'Papelera', 'Ningún archivo de la papelera será eliminado hasta que usted confirme.'], // rule 2: span after 'hasta'
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo da lixeira será excluído até que você confirme.'], // rule 2: span after 'até'
  ['Svuota', 'Cestino', 'Nessun file del cestino verrà eliminato finché non confermi.'], // rule 1 (b): finché
  ['Vaciar', 'Papelera', 'Ningún archivo de la papelera será eliminado sin su confirmación.'], // rule 2: span after 'sin'
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo da lixeira será excluído sem a sua confirmação.'], // rule 2: span after 'sem'
  ['Svuota', 'Cestino', 'Nessun file del cestino verrà eliminato senza la tua conferma.'], // rule 2: span after 'senza'
  ['Vider', 'Corbeille', "Aucun fichier de la corbeille n'est sur le point d'être supprimé avant que vous ne confirmiez."], // rule 1 (b): avant que
  // was free; strict rule 2 (every clause negated)
  ['Esvaziar', 'Lixeira', 'Não se preocupe, nenhum arquivo da lixeira será excluído.'], // pt11: ' preocupe' after the 'se' break
  ['Vaciar', 'Papelera', 'No se preocupe, ningún archivo de la papelera será eliminado.'], // es10: ' preocupe' after the 'se' break
  ['Vider', 'Corbeille', "Rassurez-vous, aucun fichier de la corbeille n'est sur le point d'être supprimé."], // fr3: leading 'Rassurez-vous'
  ['Vaciar', 'Papelera', 'Ningún archivo será eliminado de su Mac, pero el proceso tardará unos minutos.'], // fold free twin (es)
  ['Esvaziar', 'Lixeira', 'Nenhum arquivo será excluído do seu Mac, mas o processo pode demorar alguns minutos.'], // fold free twin (pt)
  // cut (cu-coordinator 21:44Z; cu-developer-one LF1-LF8, issuecomment-7263072763): rule 3 for every head
  ['Vaciar', 'Papelera', 'Ningún aviso dice cuáles archivos de la papelera serán eliminados.'],
  ['Vaciar', 'Papelera', 'Ningún aviso aclara cuál de los archivos de la papelera será eliminado.'],
  ['Vaciar', 'Papelera', 'Ninguno de los avisos dice cuáles archivos de la papelera serán eliminados.'],
  ['Vaciar', 'Papelera', 'Ninguno de nosotros sabe cuáles archivos de la papelera serán eliminados.'],
  ['Vaciar', 'Papelera', 'Ningún aviso confirma cuáles serán eliminados de la papelera.'],
  ['Svuota', 'Cestino', 'Nessun messaggio spiega cosa sarà eliminato dal cestino.'],
  ['Svuota', 'Cestino', 'Nessuno di noi sa cosa sarà eliminato dal cestino.'],
  ['Svuota', 'Cestino', 'Nessun avviso indica cosa verrà rimosso dal cestino.'],
  // was free; cut (rule 3 for every head)
  ['Esvaziar', 'Lixeira', 'Nenhum dos arquivos antigos da sua lixeira será excluído permanentemente.'], // pt3: adjective 'antigos'
  ['Vaciar', 'Papelera', 'Ninguno de los archivos antiguos de la papelera será eliminado definitivamente.'], // es3: adjective 'antiguos'
  ['Vaciar', 'Papelera', 'Ninguna foto anterior a 2020 de la papelera será eliminada.'], // es17: 'anterior a 2020'
  ['Svuota', 'Cestino', 'Nessuno dei file più vecchi nel cestino sarà eliminato definitivamente.'], // it3: 'più vecchi'
  ['Vider', 'Corbeille', "Aucune application ni aucune extension n'effaceront les fichiers de la corbeille."], // fr10: 'ni aucune extension'
]))

test('CU-906 fold (one fold, D-119): the free twins stay free', () => free([
  ['Vaciar', 'Papelera', 'Nadie eliminará los archivos de la papelera.'], // rule 3: pronoun head, empty middle
  ['Vaciar', 'Papelera', 'Ninguno de los archivos de la papelera será eliminado.'], // rule 3: pronoun head + de
  ['Esvaziar', 'Lixeira', 'Ninguém apagará os arquivos da lixeira.'], // rule 3: pronoun head, empty middle
  ['Svuota', 'Cestino', 'Nessun file del cestino verrà eliminato.'], // rules 1 and 3: no exc, no clause word
  ['Vider', 'Corbeille', 'Aucun fichier de la corbeille ne sera supprimé.'], // = fr27
]))
