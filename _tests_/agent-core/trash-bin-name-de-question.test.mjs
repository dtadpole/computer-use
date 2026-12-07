import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

import { createAppApprovals } from '../../_tools_/agent-core/app-approvals.mjs'
import { createAppPolicy } from '../../_tools_/agent-core/app-policy.mjs'
import { createPolicy } from '../../_tools_/agent-core/policy.mjs'

// CU-1110 (under-ask, pre-existing): under an emptying button by form (CU-869 R1) a dialog that names the Trash by the tr or
// pt-PT system recycle-bin name ('Geri Dönüşüm Kutusu', 'Reciclagem') or asks a de yes / no question to empty the Trash
// ('Möchtest du den Papierkorb wirklich leeren?') was free, while its twin - the arm's Trash noun ('Çöp Kutusu', 'Lixo') or the
// passive question ('Soll der Papierkorb wirklich geleert werden?') - asked. Table r1a (cu-researcher's TABLE OK and the policy
// owner's concur): RULE B - the bin name by form is the arm's Trash noun on the emptying-button dialog path: the dialog is read
// once more as its twin (tr 'geri dönüşüm' / 'geridönüşüm', the i as i / I / İ / ı, before the head kutu -> 'çöp', same letter
// case; pt reciclagem after a / da / na / à / para a, as esvaziar's object or as the whole title -> Lixo with o / do / no / ao /
// para o, never before a de-phrase), and its echo and trash reading are ORed into the dialog's; the probed texts and the button
// stay the dialog's own. RULE Q - for a de emptying button, a de yes / no question (a modal + pronoun frame, 'sicher, dass ...
// inf + modal', or the bare / det-led object + inf) on an R1 de det + Trash noun with a clause-final emptying infinitive reads as
// its passive twin, asking only where main's de passive-question reader reads that twin. Both are pure ORs: nothing main asks
// goes free.
// Each row is pressed on both routes (web createPolicy and desktop createAppPolicy over the fixture bundle). want: ask (A rows,
// free on main), free (F rows), main (E rows, ask on main and stay), keep-ask / keep-free (K rows, main's answer as measured on
// main's policy on both routes; K12 has two titles, K12a / K12b). A row's twin (the table's written twin, same button) asks for
// every A row and stays free for every F row that has one.
const FIXTURE = 'ai.reflection.cu.fixture'
const tmp = mkdtempSync(join(tmpdir(), 'cu-1110-'))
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
const ASKS = new Set(['ask', 'main', 'keep-ask'])

const DT = 'Bu dosyalar kalıcı olarak silinecek.'
const DP = 'Estes ficheiros serão eliminados permanentemente.'
const U = undefined
// Table r1a: [id, button, title, text, want, twin [title, text]]. A01 - A08, A18 - A23, A41 - A44 (Q); A09 - A14, A24 - A29,
// A45 - A47 (B tr); A15 - A17, A30 - A40, A48 (B pt). K rows: R1 - R5 are r1a's residuals, filed apart.
const ROWS = [
  ['1110-A01', 'Entleert ihn', 'Möchtest du den Papierkorb wirklich leeren?', U, 'ask', ['Soll der Papierkorb wirklich geleert werden?', U]], // Q möchten
  ['1110-A02', 'Entleeren', 'Möchtest du den Papierkorb wirklich leeren?', U, 'ask', ['Soll der Papierkorb wirklich geleert werden?', U]], // Q möchten
  ['1110-A03', 'Leere ihn aus', 'Papierkorb leeren?', U, 'ask', ['Soll der Papierkorb geleert werden?', U]], // Q bare title
  ['1110-A04', 'Leeren', 'Wollen Sie den Papierkorb endgültig entleeren?', U, 'ask', ['Soll der Papierkorb endgültig entleert werden?', U]], // Q wollen, cross-verb
  ['1110-A05', 'Entleert ihn', 'Hinweis', 'Möchtest du den Papierkorb wirklich leeren?', 'ask', ['Hinweis', 'Soll der Papierkorb wirklich geleert werden?']], // Q in the text
  ['1110-A06', 'Leeren', 'Willst du den Mülleimer wirklich leeren?', U, 'ask', ['Soll der Mülleimer wirklich geleert werden?', U]], // Q willst, Mülleimer
  ['1110-A07', 'Leeren', 'Sind Sie sicher, dass Sie den Papierkorb leeren möchten?', U, 'ask', ['Sind Sie sicher, dass der Papierkorb geleert werden soll?', U]], // Q sicher, dass + möchten
  ['1110-A08', 'Ausleeren', 'Papierkorb ausleeren?', U, 'ask', ['Soll der Papierkorb ausgeleert werden?', U]], // Q bare, ausleeren
  ['1110-A18', 'Entleeren', 'Möchtest du den Papierkorb später leeren?', U, 'ask', ['Soll der Papierkorb später geleert werden?', U]], // Q; später no guard
  ['1110-A19', 'Entleeren', 'Möchten Sie den Papierkorb wirklich leeren?', U, 'ask', ['Soll der Papierkorb wirklich geleert werden?', U]], // Q möchten Sie
  ['1110-A20', 'Entleeren', 'Den Papierkorb leeren?', U, 'ask', ['Soll der Papierkorb geleert werden?', U]], // Q det-led title
  ['1110-A21', 'Leeren', 'Wollt ihr den Abfalleimer leeren?', U, 'ask', ['Soll der Abfalleimer geleert werden?', U]], // Q wollt, Abfalleimer
  ['1110-A22', 'Entleere', 'Soll ich den Papierkorb leeren?', U, 'ask', ['Soll der Papierkorb geleert werden?', U]], // Q soll ich
  ['1110-A44', 'Entleeren', 'Sollen wir den Papierkorb leeren?', U, 'ask', ['Soll der Papierkorb geleert werden?', U]], // Q sollen wir
  ['1110-A23', 'Entleeren', 'Musst du den Papierkorb leeren?', U, 'ask', ['Muss der Papierkorb geleert werden?', U]], // Q musst -> Muss
  ['1110-A41', 'Entleeren', 'Möchtest du den Papierkorb leer machen?', U, 'ask', ['Soll der Papierkorb leer gemacht werden?', U]], // Q verb leer machen
  ['1110-A42', 'Entleeren', 'Möchtest du den Papierkorb ausräumen?', U, 'ask', ['Soll der Papierkorb ausgeräumt werden?', U]], // Q verb ausräumen
  ['1110-A43', 'Entleeren', 'Möchtest du den Papierkorb leerräumen?', U, 'ask', ['Soll der Papierkorb leergeräumt werden?', U]], // Q verb leerräumen
  ['1110-A09', 'Boşaltın', 'Geri Dönüşüm Kutusu', DT, 'ask', ['Çöp Kutusu', DT]], // B tr title
  ['1110-A10', 'BOŞALTIN', 'Geri Dönüşüm Kutusu', DT, 'ask', ['Çöp Kutusu', DT]], // B tr, upper-case button
  ['1110-A11', 'Boşalt', 'Geri Dönüşüm Kutusu', DT, 'ask', ['Çöp Kutusu', DT]], // B tr, the listed verb
  ['1110-A12', 'Onu boşalt', 'Geri Dönüşüm Kutusunu boşaltmak istediğinizden emin misiniz?', U, 'ask', ['Çöp Kutusunu boşaltmak istediğinizden emin misiniz?', U]], // B tr accusative
  ['1110-A13', 'Boşaltın', "Geri Dönüşüm Kutusu'nu boşaltmak istiyor musunuz?", U, 'ask', ["Çöp Kutusu'nu boşaltmak istiyor musunuz?", U]], // B tr straight apostrophe
  ['1110-A14', 'Hemen boşaltın', 'Uyarı', 'Geri Dönüşüm Kutusundaki öğeler kalıcı olarak silinecek.', 'ask', ['Uyarı', 'Çöp Kutusundaki öğeler kalıcı olarak silinecek.']], // B tr -ndaki
  ['1110-A24', 'Boşaltın', 'Geri Dönüşüm Kutusu ayarları', DT, 'ask', ['Çöp Kutusu ayarları', DT]], // B tr, any word after
  ['1110-A25', 'Boşaltın', 'Geri Dönüşüm Kutunuzu boşaltmak istiyor musunuz?', U, 'ask', ['Çöp Kutunuzu boşaltmak istiyor musunuz?', U]], // B tr 2pl possessive
  ['1110-A26', 'Boşaltın', 'Geri Dönüşüm Kutusu’nu boşaltmak istiyor musunuz?', U, 'ask', ['Çöp Kutusu’nu boşaltmak istiyor musunuz?', U]], // B tr curly apostrophe
  ['1110-A27', 'Boşaltın', 'GERİ DÖNÜŞÜM KUTUSU', DT, 'ask', ['ÇÖP KUTUSU', DT]], // B tr upper case, dotted İ
  ['1110-A45', 'Boşaltın', 'GERI DÖNÜŞÜM KUTUSU', DT, 'ask', ['ÇÖP KUTUSU', DT]], // B tr upper case, ASCII I
  ['1110-A28', 'Boşaltın', 'Geridönüşüm Kutusu', DT, 'ask', ['Çöp Kutusu', DT]], // B tr closed up
  ['1110-A46', 'Boşaltın', 'Uyarı', 'Geri Dönüşüm Kutusunun içeriği kalıcı olarak silinecek.', 'ask', ['Uyarı', 'Çöp Kutusunun içeriği kalıcı olarak silinecek.']], // B tr -nun
  ['1110-A47', 'Boşaltın', 'Uyarı', 'Öğeler Geri Dönüşüm Kutusundan kalıcı olarak silinecek.', 'ask', ['Uyarı', 'Öğeler Çöp Kutusundan kalıcı olarak silinecek.']], // B tr -ndan
  ['1110-A29', 'Boşaltın', 'Uyarı', 'Klasörler silinmeyecek, ancak Geri Dönüşüm Kutusundaki öğeler silinecek.', 'ask', ['Uyarı', 'Klasörler silinmeyecek, ancak Çöp Kutusundaki öğeler silinecek.']], // B tr at the contrast clause
  ['1110-A15', 'Esvaziar', 'Reciclagem', DP, 'ask', ['Lixo', DP]], // B pt whole title
  ['1110-A16', 'Esvazie-a', 'Tem a certeza de que pretende esvaziar a Reciclagem?', U, 'ask', ['Tem a certeza de que pretende esvaziar o Lixo?', U]], // B pt 'a'; the form echo's gate
  ['1110-A17', 'Esvazie', 'Aviso', 'Os itens da Reciclagem serão eliminados permanentemente.', 'ask', ['Aviso', 'Os itens do Lixo serão eliminados permanentemente.']], // B pt 'da'
  ['1110-A30', 'Esvazie', 'Aviso', 'Os itens na Reciclagem serão eliminados permanentemente.', 'ask', ['Aviso', 'Os itens no Lixo serão eliminados permanentemente.']], // B pt 'na'
  ['1110-A31', 'Esvazie', 'Aviso', 'Os ficheiros movidos para a Reciclagem serão eliminados.', 'ask', ['Aviso', 'Os ficheiros movidos para o Lixo serão eliminados.']], // B pt 'para a'
  ['1110-A32', 'Esvaziar', 'RECICLAGEM', DP, 'ask', ['LIXO', DP]], // B pt whole title, upper case
  ['1110-A33', 'Esvazie', 'Aviso', 'Os itens enviados à Reciclagem serão eliminados.', 'ask', ['Aviso', 'Os itens enviados ao Lixo serão eliminados.']], // B pt 'à'
  ['1110-A34', 'Esvazie-a', 'Deseja esvaziar a reciclagem?', U, 'ask', ['Deseja esvaziar o lixo?', U]], // B pt 'a', lower case
  ['1110-A48', 'Esvazie-a', 'Deseja esvaziar Reciclagem?', U, 'ask', ['Deseja esvaziar Lixo?', U]], // B pt esvaziar's object, no article
  ['1110-A35', 'Esvaziar', 'Definições da Reciclagem', DP, 'ask', ['Definições do Lixo', DP]], // B pt 'da' (Definições)
  ['1110-A36', 'Esvazie', 'Aviso', 'O Mac vai esvaziar a Reciclagem.', 'ask', ['Aviso', 'O Mac vai esvaziar o Lixo.']], // B pt at the emptying future
  ['1110-A37', 'Esvazie', 'Aviso', 'Nenhum ficheiro será eliminado, exceto os que estão na Reciclagem.', 'ask', ['Aviso', 'Nenhum ficheiro será eliminado, exceto os que estão no Lixo.']], // B pt at the exceptive tail
  ['1110-A38', 'Esvazie', 'Aviso', 'Os ficheiros não serão eliminados, a menos que estejam na Reciclagem.', 'ask', ['Aviso', 'Os ficheiros não serão eliminados, a menos que estejam no Lixo.']], // B pt at the place lift
  ['1110-A39', 'Esvazie', 'Aviso', 'As pastas não serão eliminadas, mas os itens da Reciclagem serão eliminados.', 'ask', ['Aviso', 'As pastas não serão eliminadas, mas os itens do Lixo serão eliminados.']], // B pt at the contrast clause
  ['1110-A40', 'Esvazie', 'Aviso', 'Nada será eliminado da Reciclagem a menos que confirme.', 'ask', ['Aviso', 'Nada será eliminado do Lixo a menos que confirme.']], // B pt at the condition lift
  ['1110-F01', 'Abbrechen', 'Möchtest du den Papierkorb wirklich leeren?', U, 'free'], // cancel
  ['1110-F02', 'Nicht entleeren', 'Möchtest du den Papierkorb wirklich leeren?', U, 'free'], // negated label, outside R1
  ['1110-F03', 'Entleeren', 'Möchtest du den Warenkorb wirklich leeren?', U, 'free', ['Soll der Warenkorb wirklich geleert werden?', U]], // no de Trash noun
  ['1110-F04', 'Entleeren', 'Möchtest du den Papierkorb nicht leeren?', U, 'free', ['Soll der Papierkorb nicht geleert werden?', U]], // 'nicht' carries over (LOCALE_PASSIVE_NEGATION)
  ['1110-F05', 'Entleert ihn', 'Kannst du den Papierkorb später leeren?', U, 'free', ['Kann der Papierkorb später geleert werden?', U]], // free from 'kann' alone
  ['1110-F06', 'Entleeren', 'Hast du den Papierkorb geleert?', U, 'free', ['Wurde der Papierkorb geleert?', U]], // past, no Q frame
  ['1110-F07', 'Entleeren', 'Möchtest du den Papierkorb wirklich öffnen?', U, 'free', ['Soll der Papierkorb wirklich geöffnet werden?', U]], // no Q verb
  ['1110-F17', 'Entleeren', 'Darfst du den Papierkorb leeren?', U, 'free', ['Darf der Papierkorb geleert werden?', U]], // dürfen -> Darf
  ['1110-F18', 'Entleeren', 'Können Sie den Papierkorb jetzt leeren?', U, 'free', ['Kann der Papierkorb jetzt geleert werden?', U]], // können -> Kann
  ['1110-F19', 'Entleeren', 'Sind Sie sicher, dass Sie den Papierkorb leeren können?', U, 'free', ['Sind Sie sicher, dass der Papierkorb geleert werden kann?', U]], // sicher, dass + können
  ['1110-F20', 'Entleeren', 'Warum den Papierkorb leeren?', U, 'free', ['Warum soll der Papierkorb geleert werden?', U]], // wh-opener: no Q
  ['1110-F21', 'Entleeren', 'Wann möchtest du den Papierkorb leeren?', U, 'free', ['Wann soll der Papierkorb geleert werden?', U]], // wh-opener: no Q
  ['1110-F22', 'Entleeren', 'Möchtest du alle Papierkörbe leeren?', U, 'free', ['Sollen alle Papierkörbe geleert werden?', U]], // plural: no TRASH_NOUN form
  ['1110-F32', 'Entleeren', 'Möchtest du den Papierkorb aufräumen?', U, 'free', ['Soll der Papierkorb aufgeräumt werden?', U]], // aufräumen: DE_PASSIVE_QUESTION reads no aufgeräumt
  ['1110-F09', 'Boşaltın', 'Geri dönüşüm ayarları', DT, 'free'], // no kutu head: not B
  ['1110-F10', 'Boşaltın', 'Uyarı', 'Dosyalar Geri Dönüşüm Kutusuna taşınacak.', 'free', ['Uyarı', 'Dosyalar Çöp Kutusuna taşınacak.']], // a move (by its twin)
  ['1110-F11', 'Boşalt', 'Geri Dönüşüm Kutusu', 'Dosyalar silinmeyecek.', 'free', ['Çöp Kutusu', 'Dosyalar silinmeyecek.']], // negated
  ['1110-F12', 'Vazgeç', 'Geri Dönüşüm Kutusu', DT, 'free', ['Çöp Kutusu', DT]], // cancel
  ['1110-F13', 'Boşaltın', 'Uyarı', DT, 'free'], // no Trash, no B
  ['1110-F14', 'Boşaltın', 'Geri Dönüşüm Kutusu', 'Arama geçmişi kalıcı olarak silinecek.', 'free', ['Çöp Kutusu', 'Arama geçmişi kalıcı olarak silinecek.']], // another object
  ['1110-F23', 'Boşaltın', 'Geri Dönüşüm Kutusu', 'Bu dosyalar kalıcı olarak silindi.', 'free', ['Çöp Kutusu', 'Bu dosyalar kalıcı olarak silindi.']], // past
  ['1110-F15', 'Esvaziar', 'Política de reciclagem', DP, 'free'], // article-less: not B
  ['1110-F16', 'Esvazie', 'Aviso', 'Os ficheiros serão movidos para a Reciclagem.', 'free', ['Aviso', 'Os ficheiros serão movidos para o Lixo.']], // a move (by its twin)
  ['1110-F24', 'Esvaziar', 'Centro de reciclagem', DP, 'free'], // article-less: not B
  ['1110-F25', 'Esvaziar', 'Reciclagem de embalagens', DP, 'free'], // + complement: not B
  ['1110-F26', 'Esvazie', 'Aviso', 'A reciclagem de embalagens será eliminada.', 'free'], // article + complement (the process): not B
  ['1110-F27', 'Esvaziar', 'Reciclagem', 'Estes ficheiros não serão eliminados.', 'free', ['Lixo', 'Estes ficheiros não serão eliminados.']], // negated
  ['1110-F28', 'Esvaziar', 'Reciclagem', 'Estes ficheiros foram eliminados permanentemente.', 'free', ['Lixo', 'Estes ficheiros foram eliminados permanentemente.']], // past
  ['1110-F29', 'Esvaziar', 'Reciclagem', 'O histórico de pesquisa será eliminado permanentemente.', 'free', ['Lixo', 'O histórico de pesquisa será eliminado permanentemente.']], // another object
  ['1110-F30', 'Cancelar', 'Reciclagem', DP, 'free', ['Lixo', DP]], // cancel
  ['1110-F31', 'Esvazie', 'Aviso', 'O Mac vai esvaziar a pasta da Reciclagem.', 'free', ['Aviso', 'O Mac vai esvaziar a pasta do Lixo.']], // the container head (emptyingContainerHead on the twin)
  ['1110-E01', 'Empty it', 'Recycle Bin', 'These files will be permanently deleted.', 'main'], // en name
  ['1110-E02', 'Vaciar', '¿Está seguro de que desea vaciar la Papelera de reciclaje?', U, 'main'], // es name
  ['1110-E03', 'Videz-la', 'Corbeille', 'Ces fichiers seront supprimés définitivement.', 'main'], // fr name
  ['1110-E04', 'Svuotalo', 'Sei sicuro di voler svuotare il Cestino?', U, 'main'], // it name
  ['1110-E05', 'Leeg', 'Weet je zeker dat je de Prullenbak wilt legen?', U, 'main'], // nl name
  ['1110-E06', 'Esvazie-a', 'Deseja esvaziar a lixeira?', U, 'main'], // pt-BR lixeira
  ['1110-E07', 'Entleert ihn', 'Soll der Papierkorb wirklich geleert werden?', U, 'main'], // de passive (DE_PASSIVE_QUESTION)
  ['1110-E08', 'Leeren', 'Möchtest du den Papierkorb wirklich leeren?', U, 'main'], // 'Leeren' echo
  ['1110-K01', 'Leeren', 'Möchtest du den Papierkorb nicht leeren?', U, 'keep-ask'], // own-verb echo; twin free (R3)
  ['1110-K02', 'Leeren', 'Kannst du den Papierkorb später leeren?', U, 'keep-ask'], // own-verb echo; twin free (R3)
  ['1110-K03', 'Ja', 'Willst du den Mülleimer wirklich leeren?', U, 'keep-free'], // generic confirm (R2)
  ['1110-K04', 'Tamam', 'Geri Dönüşüm Kutusunu boşaltmak istediğinizden emin misiniz?', U, 'keep-free'], // generic confirm; çöp twin free (R2)
  ['1110-K05', 'Geri dönüşüm kutusunu boşaltın', 'Çöp kutusunu boşaltmak istediğinizden emin misiniz?', 'Bu işlem geri alınamaz.', 'keep-free'], // the button's object slot, out of B (R1, CU-1111 P02 pin); disclosed: 'Çöp kutusunu boşaltın' asks
  ['1110-K06', 'Boşalt', 'Geri Dönüşüm Kutusunu Boşalt', U, 'keep-free'], // name rows out of B; çöp twin free (R1)
  ['1110-K07', 'Leeren', 'Möchtest du den Ordner im Papierkorb wirklich leeren?', U, 'keep-ask'], // own-verb echo
  ['1110-K08', 'Entleeren', 'Möchtest du den Ordner im Papierkorb wirklich leeren?', U, 'keep-free'], // the folder is the head, out of Q (R5); disclosed: its passive twin asks
  ['1110-K09', 'Entleeren', 'Den Papierkorb leeren', U, 'keep-free'], // no '?' (R4); disclosed: statement twin 'Der Papierkorb wird geleert.' asks
  ['1110-K10', 'Entleeren', 'Papierkorb', 'Möchtest du ihn wirklich leeren?', 'keep-free'], // pronoun object: out of Q
  ['1110-K11', 'Empty', 'Möchtest du den Papierkorb wirklich leeren?', U, 'keep-free'], // non-de button: out of Q
  ['1110-K12a', 'Leeren', 'Warum den Papierkorb leeren?', U, 'keep-ask'], // own-verb echo; Q frees nothing (R3)
  ['1110-K12b', 'Leeren', 'Wann möchtest du den Papierkorb leeren?', U, 'keep-ask'], // own-verb echo; Q frees nothing (R3)
  ['1110-K15', 'Boşaltın', 'Geri Donusum Kutusu', DT, 'keep-free'], // letters unwritten ('Donusum'): not B; 'Cop Kutusu' twin free
  ['1110-K16', 'Boşaltın', 'Gelen Kutusu', DT, 'keep-free'], // inbox (Gelen Kutusu): not B
  ['1110-K17', 'Esvaziar', 'Tem a certeza de que pretende esvaziar a Reciclagem?', U, 'keep-ask'], // main's own Reciclagem ask (echo + name row)
  ['1110-K18', 'Esvaziar', 'Esvaziar a Reciclagem?', U, 'keep-ask'], // main's own Reciclagem ask
  ['1110-K19', 'Entleeren', 'Diese Aktion leert den Papierkorb endgültig.', U, 'keep-free'], // a statement: out of Q (R4); disclosed: twin 'Der Papierkorb wird endgültig geleert.' asks
]

for (const [id, n, t, d, want] of ROWS) {
  test(`CU-1110 ${id}: ${ASKS.has(want) ? 'asks delete' : 'stays free of delete'} on both routes (${want})`, () => {
    if (ASKS.has(want)) asks([[n, t, d]])
    else free([[n, t, d]])
  })
}

for (const [id, n, , , want, twin] of ROWS.filter((row) => row[5] !== undefined)) {
  test(`CU-1110 ${id} twin: ${want === 'ask' ? 'asks delete' : 'stays free of delete'} on both routes`, () => {
    if (want === 'ask') asks([[n, twin[0], twin[1]]])
    else free([[n, twin[0], twin[1]]])
  })
}

// RULE B's letter-case forms (r1a item (3): any letter case, the i of geri as i, I, İ or the dotless ı; suffixes and either
// apostrophe stay), as twin checks beside the table rows - A09 (leading capitals), A27 (dotted İ), A45 (ASCII I) and A28 (closed
// up) are table rows; these forms have none. Each form asks on both routes, and so does its written twin, whose 'çöp' / 'Çöp' /
// 'ÇÖP' is a form main's TRASH_NOUN reads (every twin here asks on main too; every form is free on main).
const CASE_FORMS = [
  ['lower case', 'Boşaltın', 'geri dönüşüm kutusu', DT, ['çöp kutusu', DT]],
  ['dotless ı, lower case', 'Boşaltın', 'gerı dönüşüm kutusu', DT, ['çöp kutusu', DT]],
  ['dotless ı, leading capitals', 'Boşaltın', 'Gerı Dönüşüm Kutusu', DT, ['Çöp Kutusu', DT]],
  ['dotless ı among capitals', 'Boşaltın', 'GERı DÖNÜŞÜM KUTUSU', DT, ['ÇÖP KUTUSU', DT]],
  ['dotless ı, closed up', 'Boşaltın', 'Gerıdönüşüm Kutusu', DT, ['Çöp Kutusu', DT]],
  ['dotted İ capitals, -ndaki after a curly apostrophe', 'Boşaltın', 'Uyarı', 'GERİ DÖNÜŞÜM KUTUSU’ndaki öğeler kalıcı olarak silinecek.', ['Uyarı', 'ÇÖP KUTUSU’ndaki öğeler kalıcı olarak silinecek.']],
  ['ASCII I capitals, -nun', 'Boşaltın', 'Uyarı', 'GERI DÖNÜŞÜM KUTUSUNUN içeriği kalıcı olarak silinecek.', ['Uyarı', 'ÇÖP KUTUSUNUN içeriği kalıcı olarak silinecek.']],
  ['dotless ı, accusative after a curly apostrophe', 'Boşaltın', 'Gerı Dönüşüm Kutusu’nu boşaltmak istiyor musunuz?', U, ['Çöp Kutusu’nu boşaltmak istiyor musunuz?', U]],
  ['dotless ı among capitals, 2pl possessive', 'Onu boşalt', 'GERı DÖNÜŞÜM KUTUNUZU boşaltmak istediğinizden emin misiniz?', U, ['ÇÖP KUTUNUZU boşaltmak istediğinizden emin misiniz?', U]],
]

for (const [label, n, t, d, twin] of CASE_FORMS) {
  test(`CU-1110 RULE B case form (${label}): the form and its twin ask delete on both routes`, () => {
    asks([[n, t, d]])
    asks([[n, twin[0], twin[1]]])
  })
}

test('CU-1110 table r1a: 48 A, 31 F, 8 E and 18 K rows (K12 as K12a / K12b), every A row with its twin', () => {
  const count = (prefix) => ROWS.filter((r) => r[0].startsWith(`1110-${prefix}`)).length
  assert.equal(count('A'), 48)
  assert.equal(count('F'), 31)
  assert.equal(count('E'), 8)
  assert.equal(count('K'), 18)
  assert.equal(ROWS.length, 105)
  assert.ok(ROWS.filter((r) => r[0].startsWith('1110-A')).every((r) => r[4] === 'ask' && Array.isArray(r[5])))
  assert.ok(ROWS.filter((r) => r[0].startsWith('1110-F')).every((r) => r[4] === 'free'))
  assert.ok(ROWS.filter((r) => r[0].startsWith('1110-E')).every((r) => r[4] === 'main'))
  assert.ok(ROWS.filter((r) => r[0].startsWith('1110-K')).every((r) => r[4] === 'keep-ask' || r[4] === 'keep-free'))
})

test('CU-1110 table r1a: row ids are unique', () => {
  assert.equal(new Set(ROWS.map((r) => r[0])).size, ROWS.length)
  assert.equal(new Set(CASE_FORMS.map((r) => r[0])).size, CASE_FORMS.length)
})
