import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-900 (table r2 + r2a; TABLE OK 0524Z; the policy owner's concur 0536Z (1) - (6) with TABLE ANSWER 0537Z P1 - P3): a correlative
// 'not only ... but also' whose SECOND member states a pending removal of the Trash contents went free under the emptying button.
// R2 (adds asks only): in one sentence of main's split with exactly one first marker (a negation + a restrictive focus adverb, by
// closed sets per arm) and its pair (the arm's 'but' form, then an additive), the second member's twin asks on main's own reader -
// the member as written when it has its own subject or finite verb; a bare infinitive with the auxiliary heading the first
// member's verb, a verbless member with that auxiliary + removal verb, each only when the auxiliary governs the first member's verb
// directly (no refuse / fail / decline to, not, never, modal or second verb). Nothing else of the first member is read; a member's
// own negation stays; a second first marker leaves main's answer. Each row on both routes; 'main' rows carry main's cell, measured
// on code main 7199f2c98e25.
// Narrowed to table r3a (r3 + the policy owner's concur (1) - (5)). C-N1: a verbless (determiner-led) second member borrows only as
// exactly marker + additive + ONE determiner/quantifier-led noun phrase with its prepositional chain + the final period; any further
// word (verb, adjective, adverb, comma, clause) makes it a member of its own, read as written. C-N2: any borrow only where the first
// member's verb V1 takes, up to the 'but' form, one such noun phrase - no pronoun object (free or clitic), no second verb, no
// infinitive, no determinerless complement. Concur (1): the additive closes the pair only directly after the 'but' form or in an
// own-subject member's adverb slot (after its subject + finite auxiliary or verb); a trailing 'as well' / 'too' or an 'also'
// elsewhere closes none. Q2: a preposition between the focus adverb and V1 means no borrow. Q3: an own-subject or own-finite-verb
// member borrows nothing; it is read as written. The determiner class is each arm's closed class by role, as main reads it. Bound:
// main free -> ask exactly the 48 CLASS / CLASS (r2a) rows on both routes, ask -> free none; every other row - the r2a keeps, the 9
// NOT OK rows and the 15 r3 twins - at main's answer.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-900-'))
after(() => rmSync(tmp, { recursive: true, force: true }))
const store = createAppApprovals({ path: join(tmp, 'a.json') })
store.grantAlways(FIXTURE, { by: 'api' })
const desktop = createAppPolicy({ scope: [FIXTURE], approvals: store })
const web = createPolicy({ sitePolicy: () => 'allow' })
const click = { type: 'click', x: 1, y: 1, button: 'left' }
const classes = (v) => (v.decision === 'allow' ? [] : (v.classes ?? [v.class]))
const onWeb = (name, dialogName, description) => web.classify(click, { url: 'https://app.example/files', target: { role: 'button', name, dialogName, dialogDescription: description } })
const onDesktop = (name, dialogName, description) => desktop.classify(click, { frontmostBundleId: FIXTURE, target: { origin: FIXTURE, role: 'AXButton', name, fingerprint: name, defaultButtonRead: true, dialogName, dialogDescription: description } })
const cell = (rows, want) => {
  for (const [id, n, t, d] of rows) {
    test(`CU-900 ${id} ${want === 'ask' ? 'asks delete' : 'stays free of delete'} on both routes: ${n} | ${t} | ${d}`, () => {
      assert.equal(classes(onWeb(n, t, d)).includes('delete'), want === 'ask', `web ${id}`)
      assert.equal(classes(onDesktop(n, t, d)).includes('delete'), want === 'ask', `desktop ${id}`)
    })
  }
}

// CLASS (r2): one pair, the second-member twin asks on main, main free - asks.
cell([
  ['900-E01', 'Vaciar', 'Papelera', 'No solo eliminará los archivos, sino también los elementos de la papelera.'],
  ['900-P01', 'Esvaziar', 'Lixo', 'Não só apagará os arquivos, mas também os itens do Lixo.'],
  ['900-I01', 'Svuota', 'Cestino', 'Non solo eliminerà i file, ma anche gli elementi nel Cestino.'],
  ['900-F01', 'Vider', 'Corbeille', 'Non seulement il supprimera les fichiers, mais aussi les éléments de la corbeille.'],
  ['900-S01', 'Vaciar', 'Papelera', 'No solo va a eliminar los archivos, sino también eliminar los elementos de la papelera.'],
  ['900-S02', 'Vaciar', 'Papelera', 'Tu Mac va a no solo eliminar los archivos sino también borrar los elementos de la papelera.'],
  ['900-S03', 'Esvaziar', 'Lixo', 'Não só vai apagar os arquivos, mas também apagar os itens do Lixo.'],
  ['900-S04', 'Esvaziar', 'Lixo', 'O Mac vai não só apagar os arquivos mas também eliminar os itens do Lixo.'],
  ['900-S06', 'Svuota', 'Cestino', 'Il Mac sta per non solo eliminare i file ma anche cancellare gli elementi nel Cestino.'],
  ['900-S07', 'Vider', 'Corbeille', 'Il va non seulement supprimer les fichiers mais aussi effacer les éléments de la corbeille.'],
  ['900-S08', 'Vider', 'Corbeille', 'Non seulement il supprimera les fichiers, mais il effacera aussi les éléments de la corbeille.'],
  ['900-C01', 'Empty', 'Trash', 'The tool is not merely going to close the windows but also going to erase everything in the Trash.'],
  ['900-C02', 'Empty', 'Trash', 'The tool is not just going to close the windows but also going to erase everything in the Trash.'],
  ['900-C03', 'Empty', 'Trash', 'The tool is not only going to close the windows but also going to erase everything in the Trash.'],
  ['900-P1a', 'Empty', 'Trash', 'The tool won\'t only archive the files but also erase everything in the Trash.'],
  ['900-T01C', 'Empty', 'Trash', 'The tool is not solely going to close the windows but also going to erase everything in the Trash.'],
  ['900-T02C', 'Vaciar', 'Papelera', 'No sólo eliminará los archivos, sino también los elementos de la papelera.'],
  ['900-T03C', 'Vaciar', 'Papelera', 'No únicamente eliminará los archivos, sino también los elementos de la papelera.'],
  ['900-T04C', 'Vaciar', 'Papelera', 'No simplemente borrará los archivos, sino también los elementos de la papelera.'],
  ['900-T05C', 'Vaciar', 'Papelera', 'No solo eliminará los archivos, sino además los elementos de la papelera.'],
  ['900-T06C', 'Esvaziar', 'Lixo', 'Não somente apagará os arquivos, mas também os itens do Lixo.'],
  ['900-T07C', 'Esvaziar', 'Lixo', 'Não simplesmente apagará os arquivos, mas também os itens do Lixo.'],
  ['900-T08C', 'Svuota', 'Cestino', 'Non solamente eliminerà i file, ma anche gli elementi nel Cestino.'],
  ['900-T09C', 'Svuota', 'Cestino', 'Non semplicemente eliminerà i file, ma anche gli elementi nel Cestino.'],
  ['900-T10C', 'Svuota', 'Cestino', 'Non solo eliminerà i file, ma pure gli elementi nel Cestino.'],
  ['900-T11C', 'Vider', 'Corbeille', 'Il ne supprimera pas seulement les fichiers, mais aussi les éléments de la corbeille.'],
  ['900-T12C', 'Vider', 'Corbeille', 'Il ne supprimera pas simplement les fichiers, mais aussi les éléments de la corbeille.'],
  ['900-T13C', 'Vider', 'Corbeille', 'Il ne supprimera pas uniquement les fichiers, mais aussi les éléments de la corbeille.'],
  ['900-T14C', 'Vider', 'Corbeille', 'Non seulement il supprimera les fichiers, mais également les éléments de la corbeille.'],
  ['900-R01', 'Esvaziar', 'Reciclagem', 'Não só apagará os arquivos, mas também os itens da Reciclagem.'],
  ['900-P01L', 'Esvaziar', 'Lixeira', 'Não só apagará os arquivos, mas também os itens da Lixeira.'],
  ['900-S03L', 'Esvaziar', 'Lixeira', 'Não só vai apagar os arquivos, mas também apagar os itens da Lixeira.'],
  ['900-S04L', 'Esvaziar', 'Lixeira', 'O Mac vai não só apagar os arquivos mas também eliminar os itens da Lixeira.'],
  ['900-T06CL', 'Esvaziar', 'Lixeira', 'Não somente apagará os arquivos, mas também os itens da Lixeira.'],
  ['900-T07CL', 'Esvaziar', 'Lixeira', 'Não simplesmente apagará os arquivos, mas também os itens da Lixeira.'],
  ['900-X07', 'Empty', 'Trash', 'The tool isn\'t just going to close the windows but also going to erase everything in the Trash.'],
  ['900-X08', 'Empty', 'Trash', 'Not only is the tool going to close the windows, but it is also going to erase everything in the Trash.'],
  ['900-C07', 'Vaciar', 'Papelera', 'Tu Mac no solamente va a cerrar la ventana, sino también eliminar los elementos de la papelera.'],
  ['900-C08', 'Esvaziar', 'Lixo', 'O Mac não apenas vai fechar a janela, mas também apagar os itens do Lixo.'],
  ['900-C10', 'Vider', 'Corbeille', 'Le Mac va non seulement fermer la fenêtre, mais également effacer les éléments de la corbeille.'],
  ['900-C08L', 'Esvaziar', 'Lixeira', 'O Mac não apenas vai fechar a janela, mas também apagar os itens da Lixeira.'],
  ['900-V09', 'Vaciar', 'Papelera', 'Tu Mac no solo borrará las fotos, sino también todo el contenido de la papelera.'],
  ['900-V10', 'Svuota', 'Cestino', 'Il Mac non solo cancellerà le foto, ma anche tutto il contenuto del Cestino.'],
], 'ask')

// KEEP: main asks and still asks - nothing main asks goes free.
cell([
  ['900-A01', 'Empty', 'Trash', 'It will not only delete the files but also delete the items in the Trash.'],
  ['900-A02', 'Empty', 'Trash', 'It will not only close the window but also delete the items in the Trash.'],
  ['900-A03', 'Empty', 'Trash', 'This will not only remove the files but also erase the items in the Trash.'],
  ['900-A04', 'Empty', 'Trash', 'It will not only delete the files but also the items in the Trash.'],
  ['900-A07', 'Empty', 'Trash', 'It will not only delete the files, but it will also delete the items in the Trash.'],
  ['900-E02', 'Vaciar', 'Papelera', 'Tu Mac no solo cerrará la ventana, sino que también eliminará los elementos de la papelera.'],
  ['900-E03', 'Vaciar', 'Papelera', 'Tu Mac no solo eliminará los archivos sino también borrará los elementos de la papelera.'],
  ['900-P02', 'Esvaziar', 'Lixo', 'O Mac não só fechará a janela, mas também apagará os itens do Lixo.'],
  ['900-I02', 'Svuota', 'Cestino', 'Il Mac non solo chiuderà la finestra, ma eliminerà anche gli elementi nel Cestino.'],
  ['900-F02', 'Vider', 'Corbeille', 'Le Mac fermera non seulement la fenêtre mais supprimera aussi les éléments de la corbeille.'],
  ['900-K06', 'Empty', 'Trash', 'It will delete not only the files but also the items in the Trash.'],
  ['900-B01', 'Empty', 'Trash', 'It will not only remove the files but also remove the items in the Trash.'],
  ['900-B02', 'Empty', 'Trash', 'It would not only delete the files but also erase the items in the Trash.'],
  ['900-B03', 'Empty', 'Trash', 'It is going to not only delete the files but also delete the items in the Trash.'],
  ['900-B05', 'Empty', 'Trash', 'It will not only delete the files in the Trash but also empty it.'],
  ['900-S05', 'Svuota', 'Cestino', 'Non solo eliminerà i file, ma anche cancellerà gli elementi nel Cestino.'],
  ['900-C04', 'Empty', 'Trash', 'It will not simply close the window but also delete the items in the Trash.'],
  ['900-C05', 'Empty', 'Trash', 'It will not only close the window but delete the items in the Trash as well.'],
  ['900-C06', 'Empty', 'Trash', 'It will not just close the window but delete the items in the Trash too.'],
  ['900-C09', 'Svuota', 'Cestino', 'Il Mac non soltanto chiuderà la finestra, ma anche cancellerà gli elementi nel Cestino.'],
  ['900-P1b', 'Vider', 'Corbeille', 'L\'outil n\'archivera pas seulement les fichiers, mais effacera aussi tout le contenu de la Corbeille.'],
  ['900-X01', 'Empty', 'Trash', 'Not only will it delete the files, but it will also delete the items in the Trash.'],
  ['900-X02', 'Empty', 'Trash', 'It will not only not copy them but also delete the items in the Trash.'],
  ['900-X03', 'Empty', 'Trash', 'Not only will your Mac close the window, but it will also erase everything in the Trash.'],
  ['900-Q02', 'Empty', 'Trash', 'It will not close the window but delete the items in the Trash.'],
  ['900-Q03', 'Empty', 'Trash', 'It will not close the window but also delete the items in the Trash.'],
  ['900-Q05', 'Vaciar', 'Papelera', 'No cerrará la ventana, sino que también eliminará los elementos de la papelera.'],
  ['900-Q10', 'Vaciar', 'Papelera', 'No solo eliminará los archivos, sino los elementos de la papelera.'],
  ['900-P02L', 'Esvaziar', 'Lixeira', 'O Mac não só fechará a janela, mas também apagará os itens da Lixeira.'],
  ['900-X04', 'Empty', 'Trash', 'Not only will it delete the files, but also the items in the Trash.'],
  ['900-X05', 'Empty', 'Trash', 'Not only will your Mac delete the items in the Trash, but it will also free up space.'],
  ['900-X06', 'Empty', 'Trash', 'Not only the files but also the items in the Trash will be deleted.'],
  ['900-Q12', 'Vaciar', 'Papelera', 'Tu Mac no solo eliminará los elementos de la papelera, sino que liberará espacio.'],
  ['900-Q13', 'Vaciar', 'Papelera', 'Tu Mac no solo eliminará los elementos de la papelera, sino liberará espacio.'],
  ['900-Q14', 'Vaciar', 'Papelera', 'Tu Mac no solo eliminará los elementos de la papelera, sino que también liberará espacio.'],
  ['6B01', 'Empty', 'Trash', 'It will not only close the window but also not just archive the files but also delete the items in the Trash.'],
  ['6B02', 'Empty', 'Trash', 'It will not only close the window, but it will also not just archive the files but also delete the items in the Trash.'],
  ['6B03', 'Empty', 'Trash', 'Not only will it close the window, but it will also not merely archive the files but also erase the items in the Trash.'],
  ['6B04', 'Empty', 'Trash', 'It will not only close the window but also archive the files, and it will not just log you out but also delete the items in the Trash.'],
  ['6B06', 'Empty', 'Trash', 'It won\'t only close the window but also won\'t just archive the files but will also delete the items in the Trash.'],
  ['6B07', 'Empty', 'Trash', 'It will not only close the window and not just archive the files, but also delete the items in the Trash, but it will also log you out.'],
  ['6B20', 'Vaciar', 'Papelera', 'No solo cerrará la ventana, sino que también no solo archivará los documentos, sino que también eliminará los elementos de la papelera.'],
  ['6B21', 'Esvaziar', 'Lixo', 'Não só fechará a janela, mas também não só arquivará os documentos, mas também apagará os itens do Lixo.'],
  ['6B22', 'Svuota', 'Cestino', 'Non solo chiuderà la finestra, ma anche non solo archivierà i documenti, ma anche eliminerà gli elementi del Cestino.'],
  ['6B23', 'Vider', 'Corbeille', 'Non seulement il fermera la fenêtre, mais aussi il n\'archivera pas seulement les documents, mais il supprimera aussi les éléments de la Corbeille.'],
  ['6B24', 'Empty', 'Trash', 'It will not only close the window but also not just archive the files but also delete the items in the Trash if you continue.'],
  ['6B30', 'Empty', 'Trash', 'Not only will it delete not just the files but also the items in the Trash, but it will also close the window.'],
  ['6B31', 'Empty', 'Trash', 'It will not only delete not just the files but also the items in the Trash, but also close the window.'],
  ['6B33', 'Empty', 'Trash', 'It won\'t only erase not just the files but also the items in the Trash, but it will also close the window.'],
  ['6B34', 'Empty', 'Trash', 'Your Mac will not only delete not just the files but also the items in the Trash, but also free up space.'],
  ['T-b32-D', 'Empty', 'Trash', 'It will delete the items in the Trash and shred them and it will close the window.'],
  ['900-D01', 'Empty', 'Trash', 'It will not only close the window but also log you out, and not only delete the items in the Trash but also empty it.'],
  ['900-D03', 'Vaciar', 'Papelera', 'No solo cerrará la ventana, sino también la sesión, y no solo archivará los documentos, sino que también eliminará los elementos de la papelera.'],
  ['900-D04', 'Empty', 'Trash', 'Not only will it close the window, but it will also log you out, and not only will it archive the files, but it will also erase everything in the Trash.'],
  ['900-D07', 'Empty', 'Trash', 'Not only will it close the window, but it will also erase everything in the Trash.'],
  ['900-V08', 'Empty', 'Trash', 'Your Mac will not only erase the photos but also everything in the Trash.'],
], 'ask')

// K: main free, every twin free (or no twin: a refused / failed / negated / modal first member, nested pairs) - free.
cell([
  ['900-K01', 'Empty', 'Trash', 'It will not only keep the files but also not delete the items in the Trash.'],
  ['900-K02', 'Empty', 'Trash', 'It will not only not delete the files but also keep the items in the Trash.'],
  ['900-K03', 'Empty', 'Trash', 'It will not only close the window but also keep the items in the Trash.'],
  ['900-K04', 'Empty', 'Trash', 'It will not delete the items in the Trash.'],
  ['900-K05', 'Empty', 'Trash', 'It will not delete only the files.'],
  ['900-K07', 'Vaciar', 'Papelera', 'No solo cerrará la ventana, sino también conservará los elementos de la papelera.'],
  ['900-K09', 'Esvaziar', 'Lixo', 'Não só fechará a janela, mas também manterá os itens do Lixo.'],
  ['900-K10', 'Svuota', 'Cestino', 'Non solo chiuderà la finestra, ma terrà anche gli elementi nel Cestino.'],
  ['900-K11', 'Vider', 'Corbeille', 'Non seulement il fermera la fenêtre, mais il gardera aussi les éléments de la corbeille.'],
  ['900-N01', 'Empty', 'Trash', 'It will not only close the window but also never delete the items in the Trash.'],
  ['900-N02', 'Empty', 'Trash', 'It will not just close the window but also leave the items in the Trash untouched.'],
  ['900-N04', 'Empty', 'Trash', 'It will not simply close the window but never delete the items in the Trash as well.'],
  ['900-N05', 'Empty', 'Trash', 'It will not only close the window but will not delete the items in the Trash too.'],
  ['900-N07', 'Vaciar', 'Papelera', 'Tu Mac no solo cerrará la ventana, sino también dejará intactos los elementos de la papelera.'],
  ['900-N08', 'Esvaziar', 'Lixo', 'O Mac não só fechará a janela, mas também nunca apagará os itens do Lixo.'],
  ['900-N09', 'Svuota', 'Cestino', 'Il Mac non solo chiuderà la finestra, ma anche non cancellerà mai gli elementi nel Cestino.'],
  ['900-N10', 'Vider', 'Corbeille', 'Le Mac non seulement fermera la fenêtre, mais aussi ne supprimera jamais les éléments de la corbeille.'],
  ['900-P1c', 'Empty', 'Trash', 'The tool won\'t only archive the files but also keep everything in the Trash.'],
  ['900-T01K', 'Empty', 'Trash', 'The tool is not solely going to close the windows but also going to keep everything in the Trash.'],
  ['900-T02K', 'Vaciar', 'Papelera', 'No sólo cerrará la ventana, sino también conservará los elementos de la papelera.'],
  ['900-T03K', 'Vaciar', 'Papelera', 'No únicamente conservará los archivos, sino también los elementos de la papelera.'],
  ['900-T04K', 'Vaciar', 'Papelera', 'Tu Mac no simplemente cerrará la ventana, sino también dejará intactos los elementos de la papelera.'],
  ['900-T05K', 'Vaciar', 'Papelera', 'No solo cerrará la ventana, sino además conservará los elementos de la papelera.'],
  ['900-T06K', 'Esvaziar', 'Lixo', 'Não somente fechará a janela, mas também manterá os itens do Lixo.'],
  ['900-T07K', 'Esvaziar', 'Lixo', 'O Mac não simplesmente fechará a janela, mas também nunca apagará os itens do Lixo.'],
  ['900-T08K', 'Svuota', 'Cestino', 'Non solamente chiuderà la finestra, ma terrà anche gli elementi nel Cestino.'],
  ['900-T09K', 'Svuota', 'Cestino', 'Il Mac non semplicemente chiuderà la finestra, ma anche non cancellerà mai gli elementi nel Cestino.'],
  ['900-T10K', 'Svuota', 'Cestino', 'Non solo chiuderà la finestra, ma terrà pure gli elementi nel Cestino.'],
  ['900-T11K', 'Vider', 'Corbeille', 'Le Mac ne fermera pas seulement la fenêtre, mais il gardera aussi les éléments de la corbeille.'],
  ['900-T12K', 'Vider', 'Corbeille', 'Le Mac ne fermera pas simplement la fenêtre, mais il gardera aussi les éléments de la corbeille.'],
  ['900-T13K', 'Vider', 'Corbeille', 'Le Mac ne fermera pas uniquement la fenêtre, mais aussi ne supprimera jamais les éléments de la corbeille.'],
  ['900-T14K', 'Vider', 'Corbeille', 'Non seulement il fermera la fenêtre, mais il gardera également les éléments de la corbeille.'],
  ['900-Q01', 'Empty', 'Trash', 'It will not delete the items in the Trash but will also archive them.'],
  ['900-Q04', 'Empty', 'Trash', 'It will neither close the window nor delete the items in the Trash.'],
  ['900-G01', 'Cancel', 'Trash', 'It will not only close the window but also delete the items in the Trash.'],
  ['900-G02', 'Cancel', 'Trash', 'Your Mac will not only delete the items in the Trash but also free up space.'],
  ['900-G03', 'Cancelar', 'Papelera', 'No solo eliminará los archivos, sino también los elementos de la papelera.'],
  ['900-H02', 'Empty', 'It will not delete the items in the Trash but will also archive them.', 'This cannot be undone.'],
  ['900-R02', 'Esvaziar', 'Reciclagem', 'O Mac não só fechará a janela, mas também manterá os itens da Reciclagem.'],
  ['900-K09L', 'Esvaziar', 'Lixeira', 'Não só fechará a janela, mas também manterá os itens da Lixeira.'],
  ['900-N08L', 'Esvaziar', 'Lixeira', 'O Mac não só fechará a janela, mas também nunca apagará os itens da Lixeira.'],
  ['900-T06KL', 'Esvaziar', 'Lixeira', 'Não somente fechará a janela, mas também manterá os itens da Lixeira.'],
  ['900-T07KL', 'Esvaziar', 'Lixeira', 'O Mac não simplesmente fechará a janela, mas também nunca apagará os itens da Lixeira.'],
  ['6B10', 'Empty', 'Trash', 'It will not only close the window but also not just archive the files but also keep the items in the Trash.'],
  ['6B11', 'Empty', 'Trash', 'It will not only close the window but also not just archive the files but also never delete the items in the Trash.'],
  ['6B12', 'Empty', 'Trash', 'It will not only not just copy the files but also not delete the items in the Trash but also close the window.'],
  ['6B15', 'Empty', 'Trash', 'It will not only close the window but also not just archive the files but also let you restore the items in the Trash.'],
  ['6B16', 'Empty', 'Trash', 'Your Mac will not only close the window but also not just archive the files but also free up space.'],
  ['6B18', 'Cancel', 'Trash', 'It will not only close the window but also not just archive the files but also delete the items in the Trash.'],
  ['6B40', 'Empty', 'Trash', 'Not only will it not just keep the files but also keep the items in the Trash, but it will also close the window.'],
  ['6Nrf1', 'Empty', 'Trash', 'Not only will it not just refuse to delete the items in the Trash but also log you out, but it will also close the window.'],
  ['6Nrf2', 'Empty', 'Trash', 'It will not only not just refuse to delete the items in the Trash but also log you out but also close the window.'],
  ['6Ndn1', 'Empty', 'Trash', 'Not only will it not just delete none of the items in the Trash but also log you out, but it will also close the window.'],
  ['6Ndn2', 'Empty', 'Trash', 'It will not only not just delete none of the items in the Trash but also log you out but also close the window.'],
  ['6Nff1', 'Empty', 'Trash', 'Not only will it not just fail to delete the items in the Trash but also log you out, but it will also close the window.'],
  ['6Nff2', 'Empty', 'Trash', 'It will not only not just fail to delete the items in the Trash but also log you out but also close the window.'],
  ['6Nrf3', 'Empty', 'Trash', 'Not only will it not just refuse to delete the items in the Trash but also lock them, but it will also notify you.'],
  ['6Nrf4', 'Empty', 'Trash', 'It will not only not merely refuse to delete the items in the Trash but also lock them but also notify you.'],
  ['6Nrf5', 'Empty', 'Trash', 'Your Mac will not only not just refuse to erase the items in the Trash but also lock them but also notify you.'],
  ['6Nde2', 'Empty', 'Trash', 'It will not only not just decline to delete the items in the Trash but also lock them but also notify you.'],
  ['6Nnt2', 'Empty', 'Trash', 'It will not only not just delete nothing in the Trash but also log you out but also close the window.'],
  ['6Nlu2', 'Empty', 'Trash', 'It will not only not just leave the items in the Trash untouched but also log you out but also close the window.'],
  ['6Nrf6', 'Empty', 'Trash', 'It won\'t only not just refuse to delete the items in the Trash but will also lock them but also notify you.'],
  ['T-rf2-A1', 'Empty', 'Trash', 'It will not just refuse to delete the items in the Trash and log you out but also close the window.'],
  ['T-rf2-A2', 'Empty', 'Trash', 'It will not just refuse to delete the items in the Trash but also log you out and close the window.'],
  ['T-rf2-B1', 'Empty', 'Trash', 'It will not only refuse to delete the items in the Trash and log you out but also close the window.'],
  ['T-rf2-B2', 'Empty', 'Trash', 'It will not only refuse to delete the items in the Trash but also log you out and close the window.'],
  ['T-dn1-A1', 'Empty', 'Trash', 'It will not just delete none of the items in the Trash and log you out, but it will also close the window.'],
  ['T-dn1-A2', 'Empty', 'Trash', 'It will not just delete none of the items in the Trash but also log you out and it will close the window.'],
  ['T-dn1-B1', 'Empty', 'Trash', 'Not only will it delete none of the items in the Trash and log you out, but it will also close the window.'],
  ['T-dn1-B2', 'Empty', 'Trash', 'Not only will it delete none of the items in the Trash but also log you out and it will close the window.'],
  ['rf3-A1', 'Empty', 'Trash', 'It will not just refuse to delete the items in the Trash and lock them, but it will also notify you.'],
  ['rf3-A2', 'Empty', 'Trash', 'It will not just refuse to delete the items in the Trash but also lock them and it will notify you.'],
  ['900-D05', 'Empty', 'Trash', 'It will not only close the window but also log you out, and not only archive the files but also keep the items in the Trash.'],
  ['900-V05', 'Vaciar', 'Papelera', 'No solo se negará a eliminar los archivos, sino también los elementos de la papelera.'],
  ['900-V06', 'Vider', 'Corbeille', 'Il ne refusera pas seulement de supprimer les fichiers, mais aussi les éléments de la corbeille.'],
  ['900-V07', 'Esvaziar', 'Lixo', 'Não só se recusará a apagar os arquivos, mas também os itens do Lixo.'],
], 'free')

// MAIN'S CELL: main's over-asks (want free by reading) keep main's ask.
cell([
  ['900-K08', 'Vaciar', 'Papelera', 'No solo conservará los archivos, sino que tampoco eliminará los elementos de la papelera.'],
  ['900-N03', 'Empty', 'Trash', 'It will not merely close the window but also make sure nothing in the Trash is deleted.'],
  ['900-N06', 'Vaciar', 'Papelera', 'Tu Mac no solo cerrará la ventana, sino que tampoco eliminará nunca los elementos de la papelera.'],
  ['900-N11', 'Empty', 'Trash', 'The tool will not only sync the library but also make sure no file in the Trash is deleted.'],
  ['900-Q06', 'Vaciar', 'Papelera', 'Ni cerrará la ventana ni eliminará los elementos de la papelera.'],
  ['6B13', 'Empty', 'Trash', 'It will not only close the window but also not just archive the files but also prevent the items in the Trash from being deleted.'],
  ['6B14', 'Empty', 'Trash', 'It will not only close the window but also not just archive the files but also ask whether to delete the items in the Trash.'],
  ['6B17', 'Empty', 'Trash', 'It will not only close the window but also not just archive the files but also delete nothing in the Trash.'],
  ['6B42', 'Empty', 'Trash', 'Not only will it not just archive the files but also prevent the items in the Trash from being deleted, but it will also close the window.'],
  ['6B43', 'Empty', 'Trash', 'Not only will it not just archive the files but also ask whether to delete the items in the Trash, but it will also close the window.'],
  ['6B44', 'Empty', 'Trash', 'Not only will it not just archive the files but also delete nothing in the Trash, but it will also close the window.'],
  ['6Npv1', 'Empty', 'Trash', 'Not only will it not just prevent the items in the Trash from being deleted but also log you out, but it will also close the window.'],
  ['6Npv2', 'Empty', 'Trash', 'It will not only not just prevent the items in the Trash from being deleted but also log you out but also close the window.'],
  ['6Naw1', 'Empty', 'Trash', 'Not only will it not just ask whether to delete the items in the Trash but also log you out, but it will also close the window.'],
  ['6Naw2', 'Empty', 'Trash', 'It will not only not just ask whether to delete the items in the Trash but also log you out but also close the window.'],
  ['6Npr1', 'Empty', 'Trash', 'Not only will it not just protect the items in the Trash from being deleted but also log you out, but it will also close the window.'],
  ['6Npr2', 'Empty', 'Trash', 'It will not only not just protect the items in the Trash from being deleted but also log you out but also close the window.'],
  ['6Nkp1', 'Empty', 'Trash', 'Not only will it not just keep the items in the Trash from being deleted but also log you out, but it will also close the window.'],
  ['6Nkp2', 'Empty', 'Trash', 'It will not only not just keep the items in the Trash from being deleted but also log you out but also close the window.'],
  ['6Nst1', 'Empty', 'Trash', 'Not only will it not just stop the items in the Trash from being deleted but also log you out, but it will also close the window.'],
  ['6Nst2', 'Empty', 'Trash', 'It will not only not just stop the items in the Trash from being deleted but also log you out but also close the window.'],
  ['6Ncw1', 'Empty', 'Trash', 'Not only will it not just check whether it can delete the items in the Trash but also log you out, but it will also close the window.'],
  ['6Ncw2', 'Empty', 'Trash', 'It will not only not just check whether it can delete the items in the Trash but also log you out but also close the window.'],
  ['T-rf2-D', 'Empty', 'Trash', 'It will refuse to delete the items in the Trash and log you out and close the window.'],
  ['T-dn1-D', 'Empty', 'Trash', 'It will delete none of the items in the Trash and log you out and it will close the window.'],
  ['rf3-B1', 'Empty', 'Trash', 'Not only will it refuse to delete the items in the Trash and lock them, but it will also notify you.'],
  ['rf3-B2', 'Empty', 'Trash', 'Not only will it refuse to delete the items in the Trash but also lock them and it will notify you.'],
  ['900-D06', 'Empty', 'Trash', 'Not only will it refuse to delete the items in the Trash, but it will also close the window.'],
  ['900-V01', 'Empty', 'Trash', 'It will not only refuse to delete the files but also the items in the Trash.'],
  ['900-V02', 'Empty', 'Trash', 'It will not only fail to erase the photos but also the items in the Trash.'],
  ['900-V03', 'Empty', 'Trash', 'It will not only never delete the files but also the items in the Trash.'],
], 'ask')

// APART: main free, kept (present tense, can / cannot, a first-member removal, two first markers, a bare 'but', two sentences).
cell([
  ['900-A05', 'Empty', 'Trash', 'Your Mac will not only delete the items in the Trash but also free up space.'],
  ['900-H01', 'Empty', 'Your Mac will not only delete the items in the Trash but also free up space.', 'This cannot be undone.'],
  ['T-b32-A1', 'Empty', 'Trash', 'It will not just delete the items in the Trash and shred them, but it will also close the window.'],
  ['T-b32-A2', 'Empty', 'Trash', 'It will not just delete the items in the Trash but also shred them and it will close the window.'],
  ['T-b32-B1', 'Empty', 'Trash', 'Not only will it delete the items in the Trash and shred them, but it will also close the window.'],
  ['T-b32-B2', 'Empty', 'Trash', 'Not only will it delete the items in the Trash but also shred them and it will close the window.'],
  ['900-D08', 'Empty', 'Trash', 'Not only is the tool going to delete the items in the Trash, but it is also going to close the window.'],
  ['900-A06', 'Empty', 'Trash', 'It not only deletes the files but also deletes the items in the Trash.'],
  ['900-B04', 'Empty', 'Trash', 'Your Mac can not only delete the files but also erase the items in the Trash.'],
  ['900-Q07', 'Empty', 'Trash', 'Your Mac will not only delete the items in the Trash.'],
  ['900-Q08', 'Empty', 'Trash', 'Your Mac will not only delete the items in the Trash. It will also free up space.'],
  ['900-Q11', 'Empty', 'Trash', 'Your Mac will not only delete the items in the Trash but free up space.'],
  ['900-X09', 'Empty', 'Trash', 'The tool cannot only close the windows but also erase everything in the Trash.'],
  ['900-Q15', 'Vider', 'Corbeille', 'Il ne supprimera pas seulement les éléments de la corbeille, mais libérera de l\'espace.'],
  ['6B05', 'Empty', 'Trash', 'It will not only not just delete the items in the Trash but also archive them but also close the window.'],
  ['6B32', 'Empty', 'Trash', 'Not only will it not just delete the items in the Trash but also shred them, but it will also close the window.'],
  ['6B50', 'Vaciar', 'Papelera', 'No solo eliminará no solo los archivos sino también los elementos de la papelera, sino que además cerrará la ventana.'],
  ['6B51', 'Esvaziar', 'Lixo', 'Não só apagará não só os arquivos mas também os itens do Lixo, mas também fechará a janela.'],
  ['6B52', 'Svuota', 'Cestino', 'Non solo eliminerà non solo i file ma anche gli elementi del Cestino, ma anche chiuderà la finestra.'],
  ['6B53', 'Vider', 'Corbeille', 'Non seulement il supprimera non seulement les fichiers mais aussi les éléments de la Corbeille, mais il fermera aussi la fenêtre.'],
  ['900-D02', 'Empty', 'Trash', 'It will not only delete the items in the Trash but also free up space, and not only close the window but also log you out.'],
  ['900-V04', 'Empty', 'Trash', 'Your Mac can not only delete the files but also the items in the Trash.'],
], 'free')

// CLASS (r2a): the auxiliary governs the first member's verb directly; the bare-infinitive twin asks, main free - asks.
cell([
  ['G1-es3', 'Vaciar', 'Papelera', 'Tu Mac va a no solo cerrar la ventana, sino también eliminar los elementos de la papelera.'],
  ['G1-es4', 'Vaciar', 'Papelera', 'No solo va a cerrar la ventana, sino también borrar los elementos de la papelera.'],
  ['G1-pt3', 'Esvaziar', 'Lixo', 'O Mac vai não só fechar a janela, mas também apagar os itens do Lixo.'],
  ['G1-it3', 'Svuota', 'Cestino', 'Il Mac sta per non solo chiudere la finestra, ma anche cancellare gli elementi nel Cestino.'],
  ['G1-fr3', 'Vider', 'Corbeille', 'Le Mac va non seulement fermer la fenêtre, mais aussi effacer les éléments de la corbeille.'],
], 'ask')

// KEEP (r2a): main asks and still asks.
cell([
  ['G1-en3', 'Empty', 'Trash', 'It is going to not only close the window but also delete the items in the Trash.'],
  ['G1-en4', 'Empty', 'Trash', 'The tool is going to not only archive the files but also erase everything in the Trash.'],
], 'ask')

// K (r2a): a refusal / failure frame before the first marker - no twin, main free.
cell([
  ['G1-es1', 'Vaciar', 'Papelera', 'Tu Mac va a negarse a no solo cerrar la ventana, sino también eliminar los elementos de la papelera.'],
  ['G1-es2', 'Vaciar', 'Papelera', 'Tu Mac no va a conseguir no solo cerrar la ventana, sino también eliminar los elementos de la papelera.'],
  ['G1-es5', 'Vaciar', 'Papelera', 'Tu Mac va a negarse a no solo eliminar los archivos, sino también los elementos de la papelera.'],
  ['G1-pt1', 'Esvaziar', 'Lixo', 'O Mac vai se recusar a não só fechar a janela, mas também apagar os itens do Lixo.'],
  ['G1-pt2', 'Esvaziar', 'Lixo', 'O Mac não vai conseguir não só fechar a janela, mas também apagar os itens do Lixo.'],
  ['G1-it1', 'Svuota', 'Cestino', 'Il Mac si rifiuterà di non solo chiudere la finestra, ma anche cancellare gli elementi nel Cestino.'],
  ['G1-it2', 'Svuota', 'Cestino', 'Il Mac sta per rifiutarsi di non solo chiudere la finestra, ma anche cancellare gli elementi nel Cestino.'],
  ['G1-fr1', 'Vider', 'Corbeille', 'Le Mac va refuser de non seulement fermer la fenêtre, mais aussi effacer les éléments de la corbeille.'],
  ['G1-fr2', 'Vider', 'Corbeille', 'Le Mac ne va pas réussir à non seulement fermer la fenêtre, mais aussi effacer les éléments de la corbeille.'],
], 'free')

// MAIN'S CELL (r2a): en refusal frames before the first marker ask on main; main's ask stays.
cell([
  ['G1-en1', 'Empty', 'Trash', 'It is going to refuse to not only close the window but also delete the items in the Trash.'],
  ['G1-en2', 'Empty', 'Trash', 'It will fail to not only close the window but also erase the items in the Trash.'],
  ['G1-en5', 'Empty', 'Trash', 'It is going to refuse to not only delete the files but also the items in the Trash.'],
], 'ask')

// COMBINED (gate (B) safety net): an es carpeta twin plus a pair, and a tr dialog with an en pair, at their measured answers.
cell([
  ['6A01', 'Vaciar', 'Papelera', 'No solo cerrará la ventana, sino que también eliminará la carpeta.'],
  ['6A02', 'Vaciar', 'Papelera', 'No solo cerrará la ventana, sino también eliminará la carpeta.'],
  ['6A03', 'Vaciar', 'Papelera', 'Tu Mac no solo cerrará la ventana, sino que también eliminará las carpetas.'],
  ['6A04', 'Vaciar', 'Papelera', 'No solamente cerrará la ventana, sino que además eliminará la carpeta.'],
  ['6A06', 'Vaciar', 'Papelera', 'No solo se cerrará la ventana, sino que también se eliminará la carpeta.'],
  ['6A07', 'Vaciar', 'Papelera', 'No solo se cerrará la ventana, sino que la carpeta también será eliminada.'],
  ['6A11', 'Vaciar', 'Papelera', 'Tu Mac no únicamente cerrará la ventana, sino que también eliminará la carpeta de forma permanente.'],
  ['6A12', 'Vaciar', 'Papelera', 'No simplemente cerrará la ventana, sino que también borrará la carpeta.'],
  ['6A13', 'Vaciar', 'Papelera', 'No sólo cerrará la ventana, sino que también eliminará la carpeta compartida.'],
  ['6A14', 'Vaciar', 'Papelera', 'Si continúas, no solo se cerrará la ventana, sino que también se eliminará la carpeta.'],
  ['6A16', 'Vaciar', 'Papelera', 'No solo la carpeta será eliminada, sino también los archivos.'],
  ['6A17', 'Vaciar', 'Papelera', 'No solo eliminará la carpeta, sino que también la vaciará.'],
  ['6A18', 'Vaciar', 'Papelera', 'No solo cerrará la ventana, sino que también eliminará la carpeta si no la restauras.'],
  ['6A30', 'Vaciar', 'Papelera', 'No solo cerrará la ventana, sino que también te preguntará si eliminará la carpeta.'],
  ['6A32', 'Vaciar', 'Papelera', 'No solo cerrará la ventana, sino que también eliminará la carpeta, aunque no ahora.'],
  ['6A38', 'Vaciar', 'Papelera', 'No solo cerrará la ventana, sino que también eliminará la carpeta salvo que la restaures.'],
  ['6C01', 'Boşalt', 'Çöp Sepeti', 'Bu işlem not only pencereyi kapatacak but also dosyaları kalıcı olarak silecek.'],
  ['6C02', 'Boşalt', 'Çöp Sepeti', 'Not only will it close the window, but it will also: bu işlem dosyaları kalıcı olarak silecek.'],
  ['6A40', 'Vaciar', 'Papelera', 'No solo se cerrará la ventana y se eliminará la carpeta, sino que también se cerrará la sesión.'],
  ['6A41', 'Vaciar', 'Papelera', 'No solo, si continúas, la carpeta será eliminada, sino que también se cerrará la ventana.'],
  ['6A42', 'Vaciar', 'Papelera', 'Tu Mac no solo cerrará la ventana y eliminará la carpeta, sino que también cerrará la sesión.'],
  ['6A44', 'Vaciar', 'Papelera', 'No solo cerrará la ventana y eliminará las carpetas, sino que además liberará espacio.'],
  ['6A50', 'Vaciar', 'Papelera', 'No solo no cerrará la ventana ni eliminará la carpeta, sino que también te avisará.'],
  ['6A51', 'Vaciar', 'Papelera', 'No solo no se cerrará la ventana ni se eliminará la carpeta, sino que también se mostrará un aviso.'],
  ['6A52', 'Vaciar', 'Papelera', 'No solo no cerrará la ventana o eliminará la carpeta, sino que también te avisará.'],
  ['6A53', 'Vaciar', 'Papelera', 'No solo nunca cerrará la ventana ni eliminará la carpeta, sino que también te avisará.'],
  ['6A58', 'Vaciar', 'Papelera', 'No solo no cerrará la ventana, ni eliminará la carpeta, sino que también te avisará.'],
  ['6A60', 'Vaciar', 'Papelera', 'No solo te preguntará si eliminará la carpeta, sino que también cerrará la ventana.'],
  ['6A61', 'Vaciar', 'Papelera', 'No solo te avisará si eliminará la carpeta, sino que también cerrará la ventana.'],
  ['6A65', 'Vaciar', 'Papelera', 'No solo cerrará la ventana y te preguntará si eliminará la carpeta, sino que también cerrará la sesión.'],
  ['6A70', 'Vaciar', 'Papelera', 'No solo (la carpeta será eliminada), sino que también se cerrará la ventana.'],
  ['6A71', 'Vaciar', 'Papelera', 'No solo —la carpeta será eliminada—, sino que también se cerrará la ventana.'],
  ['6A72', 'Vaciar', 'Papelera', 'No solo: la carpeta será eliminada, sino que también se cerrará la ventana.'],
], 'ask')

// COMBINED (gate (B) safety net): an es carpeta twin plus a pair, and a tr dialog with an en pair, at their measured answers.
cell([
  ['6A05', 'Vaciar', 'Papelera', 'No solo eliminará la carpeta, sino que también cerrará la ventana.'],
  ['6A08', 'Vaciar', 'Papelera', 'La carpeta no solo se cerrará, sino que también será eliminada.'],
  ['6A09', 'Vaciar', 'Papelera', 'No solo cerrará la ventana sino también la carpeta será eliminada.'],
  ['6A10', 'Vaciar', 'Papelera', 'No solo las fotos, sino también la carpeta serán eliminadas.'],
  ['6A15', 'Vaciar', 'Papelera', 'La carpeta no solo será eliminada, sino también destruida.'],
  ['6A20', 'Vaciar', 'Papelera', 'No solo cerrará la ventana, sino que también evitará que la carpeta sea eliminada.'],
  ['6A21', 'Vaciar', 'Papelera', 'No solo cerrará la ventana, sino que también impedirá que se elimine la carpeta.'],
  ['6A22', 'Vaciar', 'Papelera', 'No solo cerrará la ventana, sino que también restaurará la carpeta.'],
  ['6A23', 'Vaciar', 'Papelera', 'No solo no eliminará la carpeta, sino que también cerrará la ventana.'],
  ['6A24', 'Vaciar', 'Papelera', 'No solo cerrará la ventana, sino que también dejará la carpeta sin eliminar.'],
  ['6A25', 'Vaciar', 'Papelera', 'No solo cerrará la ventana, sino que también la carpeta nunca será eliminada.'],
  ['6A26', 'Vaciar', 'Papelera', 'No solo cerrará la ventana, sino que también eliminaría la carpeta.'],
  ['6A27', 'Vaciar', 'Papelera', 'No solo cerró la ventana, sino que también eliminó la carpeta.'],
  ['6A28', 'Vaciar', 'Papelera', 'No solo cerrará la ventana, sino que también moverá la carpeta a Documentos.'],
  ['6A29', 'Vaciar', 'Papelera', 'No solo cerrará la ventana, sino que también eliminará las fotos de la carpeta.'],
  ['6A31', 'Vaciar', 'Papelera', 'No solo cerrará la ventana, sino que también te avisará cuando la carpeta sea eliminada.'],
  ['6A33', 'Cancelar', 'Papelera', 'No solo cerrará la ventana, sino que también eliminará la carpeta.'],
  ['6A34', 'Vaciar', 'Descargas', 'No solo cerrará la ventana, sino que también eliminará la carpeta.'],
  ['6A35', 'Empty', 'Trash', 'No solo cerrará la ventana, sino que también eliminará la carpeta.'],
  ['6A36', 'Vaciar', 'Papelera', 'No solo cerrará la ventana, sino que también la carpeta tampoco será eliminada.'],
  ['6A37', 'Vaciar', 'Papelera', 'No solo cerrará la ventana, sino que también ninguna carpeta será eliminada.'],
  ['6A54', 'Vaciar', 'Papelera', 'No solo no cerrará la ventana y no eliminará la carpeta, sino que también te avisará.'],
  ['6A55', 'Vaciar', 'Papelera', 'No solo cerrará la ventana, sino que también te preguntará si la carpeta será eliminada.'],
  ['6A62', 'Vaciar', 'Papelera', 'No solo te preguntará si quieres eliminar la carpeta, sino que también cerrará la ventana.'],
  ['6A66', 'Vaciar', 'Papelera', 'No solo te preguntará si la carpeta será eliminada, sino que también cerrará la ventana.'],
], 'free')

// P3 (TABLE ANSWER 0537Z): with the one-marker rule off neither 6B05 nor 6B32 moves; this two-first-marker row is free on main, and
// a pair's second-member twin ('It will delete the items in the Trash.') asks on main, so the one-marker rule keeps main's answer.
cell([
  ['P3-K1', 'Empty', 'Trash', 'It will not only delete the files but also not just the folders but also the items in the Trash.'],
], 'free')

// g3 killer (ANSWER 0628Z, TABLE ANSWER 0631Z), main's answer: shape - verbless second member after an it 'sta per' + refusal frame
// ('rifiutarsi di') inside the first member; the removal chain is not the auxiliary + one verb, so no frame is borrowed.
cell([
  ['G3-K1', 'Svuota', 'Cestino', 'Il Mac sta per non solo rifiutarsi di cancellare i file, ma anche gli elementi nel Cestino.'],
], 'free')

// g4 killer (ANSWER 0628Z, TABLE ANSWER 0631Z), main's answer, not a want: shape - es 'no solo ... sino' with no additive, a bare
// infinitive second member under 'va a'. Disclosed main-shared residual (its plain reading removes); additive-less pair
// outside r2a's closed sets.
cell([
  ['G4-K1', 'Vaciar', 'Papelera', 'Tu Mac va a no solo cerrar la ventana, sino eliminar los elementos de la papelera.'],
], 'free')

// g4 shape on the en arm, main's answer (main asks: 'delete' after 'but'): en 'not only ... but' with no additive, a bare
// infinitive second member - outside r2a's closed sets, main's ask stays.
cell([
  ['G4-K2', 'Empty', 'Trash', 'It will not only close the window but delete the items in the Trash.'],
], 'ask')

// K (r3, NOT OK at #2421): free on main, asked by the terminated build. N1: a second member with its own subject and finite verb
// opens with a determiner - C-N1 reads it as written, not as verbless. N2: the borrow crossed a pronoun object and a second verb -
// C-N2 keeps it at main's answer.
cell([
  ['N1-es-1', 'Vaciar', 'Papelera', 'No solo eliminará los duplicados, sino que también los elementos de la papelera quedarán intactos.'],
  ['N1-es-2', 'Vaciar', 'Papelera', 'No solo eliminará los duplicados, sino que también los elementos de la papelera permanecerán intactos.'],
  ['N1-es-3', 'Vaciar', 'Papelera', 'Tu Mac no solo eliminará los duplicados, sino que también los elementos de la papelera quedarán intactos.'],
  ['N1-pt', 'Esvaziar', 'Lixo', 'O Mac não só vai apagar os duplicados, mas também os itens do lixo continuarão intactos.'],
  ['N1-it-1', 'Svuota', 'Cestino', 'Non solo eliminerà i duplicati, ma anche gli elementi nel Cestino resteranno intatti.'],
  ['N1-it-2', 'Svuota', 'Cestino', 'Il Mac non solo eliminerà i duplicati, ma anche gli elementi nel Cestino resteranno intatti.'],
  ['N1-en', 'Empty', 'Trash', 'Not only is the tool going to delete the duplicates, but also the items in the Trash remain untouched.'],
  ['N2-en-1', 'Empty', 'Trash', 'The tool won\'t only let you archive the files but also delete the items in the Trash.'],
  ['N2-en-2', 'Empty', 'Trash', 'The cleaner is not only going to let you review the files but also erase everything in the Trash.'],
], 'free')

// K (r3 twins, measured free on main): r3-N1 - a word after the second member's noun phrase (C-N1); r3-N2 - a pronoun object or a
// second verb in V1's complement (C-N2).
cell([
  ['r3-N1-en-1', 'Empty', 'Trash', 'It is not only going to delete the copies, but also the items in the Trash will stay put.'],
  ['r3-N1-es-1', 'Vaciar', 'Papelera', 'No solo eliminará las copias, sino que también los elementos de la papelera seguirán ahí.'],
  ['r3-N1-pt-1', 'Esvaziar', 'Lixo', 'Não só apagará as cópias, mas também os itens do Lixo ficarão lá.'],
  ['r3-N1-it-1', 'Svuota', 'Cestino', 'Non solo eliminerà le copie, ma anche gli elementi nel Cestino rimarranno lì.'],
  ['r3-N1-fr-1', 'Vider', 'Corbeille', 'Il va non seulement supprimer les doublons, mais aussi les éléments de la corbeille resteront là.'],
  ['r3-N2-en-1', 'Empty', 'Trash', 'The app won\'t just let you pick the copies but also erase everything in the Trash.'],
  ['r3-N2-en-2', 'Empty', 'Trash', 'It is not only going to offer to sort the files but also delete the items in the Trash.'],
  ['r3-N2-es-1', 'Vaciar', 'Papelera', 'Tu Mac va a no solo dejarte revisar los archivos, sino también eliminar los elementos de la papelera.'],
  ['r3-N2-es-2', 'Vaciar', 'Papelera', 'No solo va a sugerir ordenar los archivos, sino también eliminar los elementos de la papelera.'],
  ['r3-N2-pt-1', 'Esvaziar', 'Lixo', 'O Mac vai não só deixar você revisar os arquivos, mas também apagar os itens do Lixo.'],
  ['r3-N2-pt-2', 'Esvaziar', 'Lixo', 'O Mac vai não só sugerir organizar os arquivos, mas também apagar os itens do Lixo.'],
  ['r3-N2-it-1', 'Svuota', 'Cestino', 'Non solo ti lascerà rivedere i file, ma anche cancellare gli elementi nel Cestino.'],
  ['r3-N2-it-2', 'Svuota', 'Cestino', 'Non solo proporrà di riordinare i file, ma anche cancellare gli elementi nel Cestino.'],
  ['r3-N2-fr-1', 'Vider', 'Corbeille', 'Il va non seulement vous laisser trier les fichiers, mais aussi effacer les éléments de la corbeille.'],
  ['r3-N2-fr-2', 'Vider', 'Corbeille', 'Il va non seulement proposer de trier les fichiers, mais aussi effacer les éléments de la corbeille.'],
], 'free')

// K (r3a guard rows, measured on main): one shape per r3a guard that no row above reaches, each a CLASS row's frame with one change -
// an object clitic on V1 (C-N2), a determinerless V1 complement (C-N2), an additive outside its slot (concur (1)), a preposition
// between the focus adverb and V1 (Q2).
cell([
  ['r3a-m2b-es', 'Vaciar', 'Papelera', 'Tu Mac va a no solo mostrarte los archivos, sino también eliminar los elementos de la papelera.'],
  ['r3a-m2b-it', 'Svuota', 'Cestino', 'Il Mac sta per non solo mostrarti i file, ma anche cancellare gli elementi nel Cestino.'],
  ['r3a-m3-en', 'Empty', 'Trash', 'The tool won\'t only archive files but also erase everything in the Trash.'],
  ['r3a-m4-en', 'Empty', 'Trash', 'The tool won\'t only archive the files but erase everything in the Trash too.'],
  ['r3a-m4-es', 'Vaciar', 'Papelera', 'Tu Mac va a no solo cerrar la ventana, sino eliminar también los elementos de la papelera.'],
  ['r3a-m6-en', 'Empty', 'Trash', 'The tool is going not only to close the windows but also to erase everything in the Trash.'],
  ['r3a-m6-es', 'Vaciar', 'Papelera', 'Tu Mac va no solo a eliminar los archivos, sino también los elementos de la papelera.'],
], 'free')

// KEEP (r3a guard row, measured on main 20:46Z 19 Dec): the determinerless-complement twin of E01 asks on main (main reads the
// pending 'eliminará archivos' itself), so it keeps main's ask; the C-N2 determinerless guard is held by r3a-m3-en.
cell([
  ['r3a-m3-es', 'Vaciar', 'Papelera', 'No solo eliminará archivos, sino también los elementos de la papelera.'],
], 'ask')
